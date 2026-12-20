package com.openrung.bridge

import android.os.Build
import android.provider.Settings
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.openrung.BuildConfig

/**
 * Android-only bridge for the fork's login gate (src/fork/deviceInfo.ts).
 *
 * The gate binds one password to one device server-side, so it needs an identifier that survives
 * app updates and a model string the operator can recognise in the Supabase table. Android 10+
 * hides the hardware serial from ordinary apps, so `Settings.Secure.ANDROID_ID` is the strongest
 * per-install identifier available: it is stable across updates and resets only on a factory
 * reset. It is not a secret — it is a stable handle, and the server treats it as one.
 *
 * The installed version code comes from BuildConfig so the version gate compares the real
 * installed build, never a hand-maintained constant.
 */
class ForkDeviceInfoModule(
    private val reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {
    override fun getName(): String = NAME

    @ReactMethod
    fun getDeviceInfo(promise: Promise) {
        try {
            val androidId = Settings.Secure.getString(
                reactContext.contentResolver,
                Settings.Secure.ANDROID_ID,
            ).orEmpty()
            val model = listOf(Build.MANUFACTURER, Build.MODEL)
                .filter { it.isNotBlank() }
                .joinToString(" ")
                .trim()
            val info = Arguments.createMap().apply {
                putString("deviceId", androidId)
                putString("model", model)
                putInt("versionCode", BuildConfig.VERSION_CODE)
                putString("versionName", BuildConfig.VERSION_NAME)
                putInt("sdkInt", Build.VERSION.SDK_INT)
            }
            promise.resolve(info)
        } catch (error: Throwable) {
            promise.reject(ERROR_DEVICE_INFO, "unable to read device info", error)
        }
    }

    companion object {
        const val NAME = "ForkDeviceInfo"
        private const val ERROR_DEVICE_INFO = "E_DEVICE_INFO"
    }
}
