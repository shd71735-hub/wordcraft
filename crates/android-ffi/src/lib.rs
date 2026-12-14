//! Headless Android FFI/JNI bridge for the WordCraft core engine.
//!
//! Phase 1 establishes the compiling FFI crate, engine metadata introspection, and JNI entry point
//! verification. Phase 2 expands this crate with the full session registry, command dispatcher,
//! incremental layout/render pipeline, hit testing, and crash-safe WAL recovery.

use serde::Serialize;
use wordcraft_doc::Document;
use wordcraft_engine::Session;

/// Engine metadata reported to the Kotlin/Expo native module.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct EngineInfo {
    pub name: &'static str,
    pub version: &'static str,
    pub command_count: usize,
    pub supports_rtl: bool,
    pub supports_print_layout: bool,
    pub supports_mobile_reflow: bool,
    pub view_modes: [&'static str; 5],
}

/// Returns structured metadata describing the compiled WordCraft core engine.
pub fn engine_info() -> EngineInfo {
    let session = Session::new(Document::new());
    EngineInfo {
        name: "wordcraft-engine",
        version: env!("CARGO_PKG_VERSION"),
        command_count: session.registry.all().len(),
        supports_rtl: true,
        supports_print_layout: true,
        supports_mobile_reflow: true,
        view_modes: ["print", "web", "draft", "read", "outline"],
    }
}

/// Serializes [`engine_info`] as a UTF-8 JSON string for cross-language transport.
pub fn engine_info_json() -> String {
    serde_json::to_string(&engine_info()).unwrap_or_else(|_| {
        r#"{"name":"wordcraft-engine","version":"unknown","commandCount":0}"#.to_string()
    })
}

#[cfg(target_os = "android")]
mod android_jni {
    use jni::JNIEnv;
    use jni::objects::JClass;
    use jni::sys::jstring;

    #[unsafe(no_mangle)]
    pub extern "system" fn Java_expo_modules_wordcraftengine_WordcraftNativeBridge_nativeEngineInfo(
        env: JNIEnv<'_>,
        _class: JClass<'_>,
    ) -> jstring {
        let json = crate::engine_info_json();
        match env.new_string(json) {
            Ok(s) => s.into_raw(),
            Err(_) => std::ptr::null_mut(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn engine_info_reports_commands_and_capabilities() {
        let info = engine_info();
        assert_eq!(info.name, "wordcraft-engine");
        assert!(info.command_count > 50, "expected full WordCraft command registry, got {}", info.command_count);
        assert!(info.supports_rtl);
        assert!(info.supports_print_layout);
        assert!(info.supports_mobile_reflow);
    }

    #[test]
    fn engine_info_json_is_valid_json() {
        let raw = engine_info_json();
        let parsed: serde_json::Value = serde_json::from_str(&raw).expect("valid engine_info JSON");
        assert_eq!(parsed["name"], "wordcraft-engine");
        assert_eq!(parsed["supportsRtl"], true);
    }
}
