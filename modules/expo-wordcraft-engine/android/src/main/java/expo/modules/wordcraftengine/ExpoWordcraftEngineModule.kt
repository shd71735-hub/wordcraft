package expo.modules.wordcraftengine

import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch

class ExpoWordcraftEngineModule : Module() {
  private val engineScope = CoroutineScope(SupervisorJob() + Dispatchers.Default)

  override fun definition() = ModuleDefinition {
    Name("ExpoWordcraftEngine")

    OnDestroy {
      engineScope.cancel()
    }

    AsyncFunction("getEngineInfoJson") { promise: Promise ->
      engineScope.launch {
        try {
          val json = WordcraftNativeBridge.nativeEngineInfo()
          promise.resolve(json)
        } catch (t: Throwable) {
          promise.reject("ERR_WORDCRAFT_ENGINE", t.message ?: "Native engine invocation failed", t)
        }
      }
    }
  }
}
