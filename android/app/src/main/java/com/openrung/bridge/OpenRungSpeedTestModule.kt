package com.openrung.bridge

import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

/**
 * In-app speed test (src/fork/speedTest.ts, src/screens/SpeedTestScreen.tsx).
 *
 * The operator wants the measurement on a screen inside the app, not fast.com in a browser. It
 * runs against Cloudflare's public speed endpoints, which need no account, are reachable through
 * the tunnel and are what most third-party speed tests use underneath.
 *
 * What it measures is the path through this VPN: the requests leave through the running tunnel, so
 * a slow exit node shows as a slow number. That is the honest reading - it is not the phone's raw
 * line speed - and the screen says so.
 */
class OpenRungSpeedTestModule(
    private val reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = NAME

    private fun emit(phase: String, bytes: Long, bytesPerSecond: Double) {
        val payload = Arguments.createMap().apply {
            putString("phase", phase)
            putDouble("bytes", bytes.toDouble())
            putDouble("bytesPerSecond", bytesPerSecond)
            putDouble("mbps", bytesPerSecond * 8.0 / 1_000_000.0)
        }
        reactContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit(PROGRESS_EVENT, payload)
    }

    private fun open(url: String, method: String): HttpURLConnection =
        (URL(url).openConnection() as HttpURLConnection).apply {
            requestMethod = method
            connectTimeout = 15000
            readTimeout = 20000
            useCaches = false
            instanceFollowRedirects = true
            setRequestProperty("Cache-Control", "no-store")
        }

    /** Round-trip latency in milliseconds, averaged over a few small requests. */
    @ReactMethod
    fun ping(url: String, samples: Double, promise: Promise) {
        thread(name = "openrung-speedtest-ping") {
            var connection: HttpURLConnection? = null
            try {
                val times = ArrayList<Double>()
                val count = samples.toInt().coerceIn(1, 10)
                for (index in 0 until count) {
                    connection = open(url, "GET")
                    val started = System.nanoTime()
                    connection.connect()
                    connection.inputStream.use { it.readBytes() }
                    val elapsedMs = (System.nanoTime() - started) / 1_000_000.0
                    times.add(elapsedMs)
                    connection.disconnect()
                }
                val result = Arguments.createMap().apply {
                    putDouble("averageMs", times.average())
                    putDouble("minMs", times.minOrNull() ?: 0.0)
                    putDouble("maxMs", times.maxOrNull() ?: 0.0)
                }
                promise.resolve(result)
            } catch (error: Throwable) {
                promise.reject(ERROR_SPEED_TEST, error.message ?: "ping failed", error)
            } finally {
                connection?.disconnect()
            }
        }
    }

    /** Download throughput in Mbps over a fixed byte count, with live progress. */
    @ReactMethod
    fun download(url: String, promise: Promise) {
        thread(name = "openrung-speedtest-down") {
            var connection: HttpURLConnection? = null
            try {
                connection = open(url, "GET")
                val started = System.nanoTime()
                var received = 0L
                var lastEmit = 0L
                connection.inputStream.use { input ->
                    val buffer = ByteArray(64 * 1024)
                    while (true) {
                        val read = input.read(buffer)
                        if (read < 0) break
                        received += read
                        val now = System.nanoTime()
                        if (now - lastEmit >= 200_000_000L) {
                            lastEmit = now
                            val seconds = (now - started) / 1_000_000_000.0
                            emit("download", received, if (seconds > 0) received / seconds else 0.0)
                        }
                    }
                }
                val seconds = (System.nanoTime() - started) / 1_000_000_000.0
                val mbps = if (seconds > 0) received * 8.0 / 1_000_000.0 / seconds else 0.0
                emit("download", received, if (seconds > 0) received / seconds else 0.0)
                promise.resolve(
                    Arguments.createMap().apply {
                        putDouble("mbps", mbps)
                        putDouble("bytes", received.toDouble())
                        putDouble("seconds", seconds)
                    },
                )
            } catch (error: Throwable) {
                promise.reject(ERROR_SPEED_TEST, error.message ?: "download failed", error)
            } finally {
                connection?.disconnect()
            }
        }
    }

    /** Upload throughput in Mbps, posting a fixed byte count with live progress. */
    @ReactMethod
    fun upload(url: String, bytes: Double, promise: Promise) {
        thread(name = "openrung-speedtest-up") {
            var connection: HttpURLConnection? = null
            try {
                val total = bytes.toLong().coerceAtLeast(1L)
                connection = open(url, "POST").apply {
                    doOutput = true
                    setFixedLengthStreamingMode(total)
                    setRequestProperty("Content-Type", "application/octet-stream")
                }
                val started = System.nanoTime()
                var sent = 0L
                var lastEmit = 0L
                connection.outputStream.use { output ->
                    val buffer = ByteArray(64 * 1024)
                    while (sent < total) {
                        val chunk = minOf(buffer.size.toLong(), total - sent).toInt()
                        output.write(buffer, 0, chunk)
                        sent += chunk
                        val now = System.nanoTime()
                        if (now - lastEmit >= 200_000_000L) {
                            lastEmit = now
                            val seconds = (now - started) / 1_000_000_000.0
                            emit("upload", sent, if (seconds > 0) sent / seconds else 0.0)
                        }
                    }
                }
                connection.responseCode
                connection.inputStream?.use { it.readBytes() }
                val seconds = (System.nanoTime() - started) / 1_000_000_000.0
                val mbps = if (seconds > 0) sent * 8.0 / 1_000_000.0 / seconds else 0.0
                emit("upload", sent, if (seconds > 0) sent / seconds else 0.0)
                promise.resolve(
                    Arguments.createMap().apply {
                        putDouble("mbps", mbps)
                        putDouble("bytes", sent.toDouble())
                        putDouble("seconds", seconds)
                    },
                )
            } catch (error: Throwable) {
                promise.reject(ERROR_SPEED_TEST, error.message ?: "upload failed", error)
            } finally {
                connection?.disconnect()
            }
        }
    }

    /** NativeEventEmitter requires both; this module only emits. */
    @ReactMethod
    fun addListener(eventName: String) = Unit

    @ReactMethod
    fun removeListeners(count: Double) = Unit

    companion object {
        const val NAME = "OpenRungSpeedTest"
        const val PROGRESS_EVENT = "OpenRungSpeedTestProgress"
        private const val ERROR_SPEED_TEST = "E_SPEED_TEST"
    }
}
