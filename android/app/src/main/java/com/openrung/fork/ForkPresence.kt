package com.openrung.fork

import android.content.Context
import android.content.SharedPreferences
import com.openrung.state.ConnectionStatus
import com.openrung.vpn.OpenRungVpnService
import org.json.JSONObject
import java.lang.ref.WeakReference
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

/**
 * Presence and server-side enforcement for the fork, driven by the tunnel service.
 *
 * The operator's model: a device is online while it is signed in with the password AND the VPN
 * tunnel is up. That cannot be measured from the UI, because the app is allowed to sit in the
 * background (or with the screen locked) while the tunnel keeps running — so the heartbeat lives
 * here and is started/stopped by [OpenRungVpnService], never by a React Native timer. While the
 * tunnel is up this thread keeps posting to `app_heartbeat`, which is also where the server
 * answers with the administrator's verdict:
 *
 *   online   → keep going
 *   blocked  → tear the tunnel down, show the block screen
 *   deleted  → same
 *   revoked  → the password changed; tear down, ask for the new password
 *   relogin  → the session was ended; tear down, ask for the password
 *
 * A network failure is never a verdict: the tunnel stays up and the next tick retries, so a
 * flaky connection can't knock a working VPN offline. Only an answer from the server can.
 *
 * Best effort, stated plainly: the check is server-driven, but it runs in the client, so a
 * modified APK could ignore the answer. What it does enforce is that an unmodified build loses
 * its tunnel within about a minute of a block, and that the server refuses the next sign-in.
 */
object ForkPresence {
    const val PREFS = "openrung_fork_presence"
    private const val KEY_SESSION = "session_id"
    private const val KEY_DEVICE = "device_id"
    private const val KEY_URL = "supabase_url"
    private const val KEY_KEY = "anon_key"
    private const val KEY_BLOCKED = "blocked_kind"      // "" | blocked | deleted
    private const val KEY_MESSAGE = "blocked_message"
    private const val KEY_NEEDS_LOGIN = "needs_login"

    /** How often the tunnel service reports in. The server treats 2 minutes as live. */
    private const val HEARTBEAT_MS = 60_000L
    private const val TICK_MS = 1_000L
    private const val CONNECT_TIMEOUT_MS = 12_000

    /** What the UI needs to know, in one snapshot. */
    data class State(
        val blocked: String,
        val message: String,
        val needsLogin: Boolean,
        val hasSession: Boolean,
    )

    private val observers = java.util.concurrent.CopyOnWriteArrayList<() -> Unit>()
    private var worker: Thread? = null
    @Volatile private var running = false
    private var service = WeakReference<OpenRungVpnService>(null)

    fun prefs(context: Context): SharedPreferences =
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun addObserver(observer: () -> Unit) { observers.add(observer) }
    fun removeObserver(observer: () -> Unit) { observers.remove(observer) }
    private fun notifyObservers() {
        observers.forEach { runCatching { it() } }
    }

    /**
     * Called by the login screen after a successful app_login. Stores everything the tunnel
     * service needs, and clears any block from a previous account state.
     */
    @Synchronized
    fun setSession(context: Context, session: String, deviceId: String, url: String, anonKey: String) {
        prefs(context).edit()
            .putString(KEY_SESSION, session)
            .putString(KEY_DEVICE, deviceId)
            .putString(KEY_URL, url)
            .putString(KEY_KEY, anonKey)
            .remove(KEY_BLOCKED)
            .remove(KEY_MESSAGE)
            .remove(KEY_NEEDS_LOGIN)
            .apply()
        notifyObservers()
    }

    /**
     * End this device's presence for good: stop heartbeating, tell the server the tunnel is down
     * and close the session, then forget it. Used before an update installs, so the new build
     * starts clean instead of inheriting a session nobody is holding open.
     */
    @Synchronized
    fun clearSession(context: Context) {
        val p = prefs(context)
        val session = p.getString(KEY_SESSION, null).orEmpty()
        stop(context, deliberate = false)
        if (session.isNotEmpty()) {
            val app = context.applicationContext
            thread(name = "openrung-fork-session-end", isDaemon = true) {
                postRpc(app, "app_tunnel_stop", JSONObject().put("p_session", session))
                postRpc(app, "app_logout", JSONObject().put("p_session", session))
            }
        }
        p.edit().remove(KEY_SESSION).apply()
        notifyObservers()
    }

    /** Clears the block banner so the user can try the password again after being unblocked. */
    @Synchronized
    fun clearBlock(context: Context) {
        prefs(context).edit()
            .remove(KEY_BLOCKED)
            .remove(KEY_MESSAGE)
            .apply()
        notifyObservers()
    }

    fun state(context: Context): State {
        val p = prefs(context)
        return State(
            blocked = p.getString(KEY_BLOCKED, "").orEmpty(),
            message = p.getString(KEY_MESSAGE, "").orEmpty(),
            needsLogin = p.getBoolean(KEY_NEEDS_LOGIN, false),
            hasSession = !p.getString(KEY_SESSION, null).isNullOrEmpty(),
        )
    }

    /** The tunnel service reports every status change here. */
    fun onStatus(context: Context, status: ConnectionStatus) {
        if (status == ConnectionStatus.CONNECTED) start(context) else stop(context, deliberate = false)
    }

    /** Begin heartbeating. Safe to call repeatedly: only one thread ever runs. */
    @Synchronized
    fun start(context: Context) {
        if (running) return
        val p = prefs(context)
        if (p.getString(KEY_SESSION, null).isNullOrEmpty() ||
            p.getString(KEY_URL, null).isNullOrEmpty() ||
            p.getString(KEY_KEY, null).isNullOrEmpty()
        ) {
            return
        }
        if (context is OpenRungVpnService) service = WeakReference(context)
        running = true
        val app = context.applicationContext
        worker = thread(name = "openrung-fork-presence", isDaemon = true) { loop(app) }
    }

    /**
     * Stop heartbeating. [deliberate] is true when the user stopped the tunnel themselves, which
     * is reported to the server immediately; an incidental stop (a failed attempt, a reconnect)
     * just lets the two-minute liveness window close the session's presence.
     */
    @Synchronized
    fun stop(context: Context, deliberate: Boolean) {
        val wasRunning = running
        running = false
        worker = null
        if (deliberate && wasRunning) {
            val app = context.applicationContext
            thread(name = "openrung-fork-tunnel-stop", isDaemon = true) { postTunnelStop(app) }
        }
    }

    private fun loop(context: Context) {
        while (running) {
            when (val outcome = heartbeatOnce(context)) {
                is Outcome.Verdict -> when (outcome.state) {
                    "online" -> clearNeedsLogin(context)
                    "blocked" -> {
                        markBlocked(context, "blocked", outcome.message)
                        tearDown(context, "blocked")
                        return
                    }
                    "deleted" -> {
                        markBlocked(context, "deleted", outcome.message)
                        tearDown(context, "deleted")
                        return
                    }
                    "revoked" -> {
                        markNeedsLogin(context)
                        tearDown(context, "revoked")
                        return
                    }
                    "relogin" -> {
                        markNeedsLogin(context)
                        tearDown(context, "relogin")
                        return
                    }
                    else -> Unit // a state this build does not know yet: keep the tunnel
                }
                Outcome.Network -> Unit // retry on the next tick; never a reason to drop the tunnel
            }
            sleepWhileRunning(HEARTBEAT_MS)
        }
    }

    private fun sleepWhileRunning(totalMs: Long) {
        var left = totalMs
        while (running && left > 0) {
            Thread.sleep(TICK_MS.coerceAtMost(left))
            left -= TICK_MS
        }
    }

    private fun clearNeedsLogin(context: Context) {
        val p = prefs(context)
        if (p.getBoolean(KEY_NEEDS_LOGIN, false)) {
            p.edit().remove(KEY_NEEDS_LOGIN).apply()
            notifyObservers()
        }
    }

    private fun markNeedsLogin(context: Context) {
        prefs(context).edit().putBoolean(KEY_NEEDS_LOGIN, true).apply()
        notifyObservers()
    }

    private fun markBlocked(context: Context, kind: String, message: String) {
        prefs(context).edit()
            .putString(KEY_BLOCKED, kind)
            .putString(KEY_MESSAGE, message)
            .apply()
        notifyObservers()
    }

    /** The server said no: stop the tunnel and tell the user, whether or not the UI is running. */
    private fun tearDown(context: Context, kind: String) {
        running = false
        val owner = service.get()
        if (owner != null) {
            owner.blockAndStop(kind)
        } else {
            runCatching { context.startService(OpenRungVpnService.disconnectIntent(context)) }
        }
        notifyObservers()
    }

    private sealed interface Outcome {
        object Network : Outcome
        class Verdict(val state: String, val message: String) : Outcome
    }

    private fun heartbeatOnce(context: Context): Outcome {
        val p = prefs(context)
        val session = p.getString(KEY_SESSION, null).orEmpty()
        val device = p.getString(KEY_DEVICE, null).orEmpty()
        val url = p.getString(KEY_URL, null).orEmpty().trimEnd('/')
        val key = p.getString(KEY_KEY, null).orEmpty()
        if (session.isEmpty() || url.isEmpty() || key.isEmpty()) return Outcome.Network

        val body = JSONObject()
            .put("p_session", session)
            .put("p_device_id", device)
            .toString()
        return try {
            val connection = (URL("$url/rest/v1/rpc/app_heartbeat").openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = CONNECT_TIMEOUT_MS
                readTimeout = CONNECT_TIMEOUT_MS
                doOutput = true
                useCaches = false
                setRequestProperty("apikey", key)
                setRequestProperty("Authorization", "Bearer $key")
                setRequestProperty("Content-Type", "application/json")
                setRequestProperty("Accept", "application/json")
            }
            connection.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            val code = connection.responseCode
            val text = (if (code in 200..299) connection.inputStream else connection.errorStream)
                ?.bufferedReader()?.use { it.readText() }.orEmpty()
            connection.disconnect()
            if (code !in 200..299) {
                Outcome.Network
            } else {
                val json = JSONObject(text)
                val state = json.optString("state", "")
                if (state.isEmpty()) Outcome.Network
                else Outcome.Verdict(state, json.optString("message", ""))
            }
        } catch (_: Throwable) {
            // Includes the pre-upgrade server that still answers a bare boolean: no verdict.
            Outcome.Network
        }
    }

    private fun postTunnelStop(context: Context) {
        val session = prefs(context).getString(KEY_SESSION, null).orEmpty()
        if (session.isEmpty()) return
        postRpc(context, "app_tunnel_stop", JSONObject().put("p_session", session))
    }

    private fun postRpc(context: Context, path: String, body: JSONObject) {
        val p = prefs(context)
        val url = p.getString(KEY_URL, null).orEmpty().trimEnd('/')
        val key = p.getString(KEY_KEY, null).orEmpty()
        if (url.isEmpty() || key.isEmpty()) return
        runCatching {
            val connection = (URL("$url/rest/v1/rpc/$path").openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = CONNECT_TIMEOUT_MS
                readTimeout = CONNECT_TIMEOUT_MS
                doOutput = true
                useCaches = false
                setRequestProperty("apikey", key)
                setRequestProperty("Authorization", "Bearer $key")
                setRequestProperty("Content-Type", "application/json")
                setRequestProperty("Accept", "application/json")
            }
            connection.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
            connection.responseCode
            connection.disconnect()
        }
    }
}
