package com.openrung.bridge

import android.content.Intent
import androidx.core.content.FileProvider
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

/**
 * In-app updater for the forced-update screen (src/fork/updater.ts).
 *
 * The operator wants the update to behave like his other app: the screen downloads the APK itself,
 * shows real byte progress, and then hands the file straight to Android's installer. Nothing here
 * opens a browser, and nothing here can skip the version floor - the screen stays in front of the
 * password gate until the installed build clears min_supported_version_code.
 *
 * The download goes to filesDir/updates, the one directory the narrow FileProvider in
 * AndroidManifest.xml exposes, so the installer can read the file and nothing else can. A partial
 * download is written to a .part file and only renamed when complete, so an interrupted transfer
 * can never be installed as a truncated APK.
 */
class OpenRungUpdaterModule(
    private val reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = NAME

    private fun emitProgress(received: Long, total: Long) {
        val payload = Arguments.createMap().apply {
            putDouble("received", received.toDouble())
            putDouble("total", total.toDouble())
            putDouble("percent", if (total > 0L) received.toDouble() * 100.0 / total.toDouble() else -1.0)
        }
        reactContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit(PROGRESS_EVENT, payload)
    }

    @ReactMethod
    fun download(url: String, fileName: String, promise: Promise) {
        thread(name = "openrung-updater") {
            var connection: HttpURLConnection? = null
            try {
                val directory = File(reactContext.filesDir, UPDATES_DIRECTORY).apply { mkdirs() }
                val target = File(directory, fileName)
                val temp = File(directory, "$fileName.part")
                temp.delete()
                connection = (URL(url).openConnection() as HttpURLConnection).apply {
                    instanceFollowRedirects = true
                    connectTimeout = 20000
                    readTimeout = 30000
                }
                connection.connect()
                val code = connection.responseCode
                if (code !in 200..299) throw IllegalStateException("HTTP $code")
                val total = connection.contentLengthLong
                var received = 0L
                var lastEmit = 0L
                connection.inputStream.use { input ->
                    temp.outputStream().use { output ->
                        val buffer = ByteArray(64 * 1024)
                        while (true) {
                            val read = input.read(buffer)
                            if (read < 0) break
                            output.write(buffer, 0, read)
                            received += read
                            val now = System.currentTimeMillis()
                            if (now - lastEmit >= 120L) {
                                lastEmit = now
                                emitProgress(received, total)
                            }
                        }
                    }
                }
                if (target.exists()) target.delete()
                if (!temp.renameTo(target)) throw IllegalStateException("could not finalize the download")
                emitProgress(target.length(), target.length())
                promise.resolve(target.absolutePath)
            } catch (error: Throwable) {
                promise.reject(ERROR_DOWNLOAD, error.message ?: "download failed", error)
            } finally {
                connection?.disconnect()
            }
        }
    }

    @ReactMethod
    fun install(filePath: String, promise: Promise) {
        try {
            val file = File(filePath)
            if (!file.isFile) throw IllegalStateException("the downloaded file is gone")
            val uri = FileProvider.getUriForFile(
                reactContext,
                "${reactContext.packageName}.updates",
                file,
            )
            val intent = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(uri, "application/vnd.android.package-archive")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            reactContext.startActivity(intent)
            promise.resolve(true)
        } catch (error: Throwable) {
            promise.reject(ERROR_INSTALL, error.message ?: "installer unavailable", error)
        }
    }

    /** NativeEventEmitter requires both; this module only emits. */
    @ReactMethod
    fun addListener(eventName: String) = Unit

    @ReactMethod
    fun removeListeners(count: Double) = Unit

    companion object {
        const val NAME = "OpenRungUpdater"
        const val PROGRESS_EVENT = "OpenRungUpdaterProgress"
        private const val UPDATES_DIRECTORY = "updates"
        private const val ERROR_DOWNLOAD = "E_UPDATE_DOWNLOAD"
        private const val ERROR_INSTALL = "E_UPDATE_INSTALL"
    }
}
