package expo.modules.wordcraftengine

internal object WordcraftNativeBridge {
  init {
    System.loadLibrary("wordcraft_android_ffi")
  }

  @JvmStatic
  external fun nativeEngineInfo(): String
}
