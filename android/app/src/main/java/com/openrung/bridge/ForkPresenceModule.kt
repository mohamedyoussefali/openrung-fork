package com.openrung.bridge

import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.openrung.fork.ForkPresence

/**
 * Bridge for the tunnel-owned presence (src/fork/presence.ts, android/.../fork/ForkPresence.kt).
 *
 * The gate hands over the session id and the deployment values once the password is accepted;
 * from there the tunnel service owns the heartbeat, so it keeps landing while the app is in the
 * background or the screen is locked. This module only reads the resulting state and relays the
 * "the server said no" event to React so the UI can switch to the block screen immediately when
 * the app happens to be open.
 */
class ForkPresenceModule(
    private val reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = NAME

    private val observer: () -> Unit = { emitState() }

    init {
        ForkPresence.addObserver(observer)
    }

    override fun invalidate() {
        ForkPresence.removeObserver(observer)
        super.invalidate()
    }

    @ReactMethod
    fun setSession(session: String, deviceId: String, supabaseUrl: String, anonKey: String, promise: Promise) {
        try {
            ForkPresence.setSession(reactContext, session, deviceId, supabaseUrl, anonKey)
            promise.resolve(true)
        } catch (error: Throwable) {
            promise.reject(ERROR_PRESENCE, "unable to store the session", error)
        }
    }

    @ReactMethod
    fun clearSession(promise: Promise) {
        ForkPresence.clearSession(reactContext)
        promise.resolve(true)
    }

    @ReactMethod
    fun clearBlock(promise: Promise) {
        ForkPresence.clearBlock(reactContext)
        promise.resolve(true)
    }

    @ReactMethod
    fun getState(promise: Promise) {
        val state = ForkPresence.state(reactContext)
        val map = Arguments.createMap().apply {
            putString("blocked", state.blocked)
            putString("message", state.message)
            putBoolean("needsLogin", state.needsLogin)
            putBoolean("hasSession", state.hasSession)
        }
        promise.resolve(map)
    }

    /** NativeEventEmitter requires both; this module only emits. */
    @ReactMethod
    fun addListener(eventName: String) = Unit

    @ReactMethod
    fun removeListeners(count: Int) = Unit

    private fun emitState() {
        val state = ForkPresence.state(reactContext)
        val payload = Arguments.createMap().apply {
            putString("blocked", state.blocked)
            putString("message", state.message)
            putBoolean("needsLogin", state.needsLogin)
            putBoolean("hasSession", state.hasSession)
        }
        reactContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit(STATE_EVENT, payload)
    }

    companion object {
        const val NAME = "ForkPresence"
        const val STATE_EVENT = "ForkPresenceState"
        private const val ERROR_PRESENCE = "E_FORK_PRESENCE"
    }
}
