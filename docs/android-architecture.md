# WordCraft Android Architecture Blueprint

## 1. Repository Audit Summary

WordCraft's Rust workspace (`edition = "2024"`, `resolver = "3"`, `rust-version = "1.95"`) is
already strictly layered and enforced by `cargo xtask layers` (`xtask/src/layers.rs`):

- **L0–L4 Headless Core (`geom`, `doc`, `fonts`, `layout`, `docx`, `docbin`, `formats`, `render`, `pdf`, `engine`)**:
  Zero dependencies on `egui`, `eframe`, `winit`, `rfd`, or `arboard`. All core crates compile
  headlessly with pure-Rust text shaping (`harfrust` + `skrifa`), Unicode BiDi (`unicode-bidi`),
  OOXML WordprocessingML (`wordcraft-docx`), incremental paragraph layout (`wordcraft-layout`),
  CPU rasterization (`wordcraft-render` via `vello_cpu`), and PDF export (`wordcraft-pdf` via `krilla`).
- **Command-Driven Session API (`wordcraft-engine`)**:
  Every user action is a JSON-parameterized command executed through `Session::run(id, params)`
  with automatic `Arc`-backed undo/redo snapshotting, panic isolation, and IME receipt tracking
  (`ImeEditOutcome`).
- **Built-in Dual View Modes (`wordcraft-layout::ViewMode`)**:
  Already supports `ViewMode::Print` (exact paginated print layout with margins, headers/footers,
  footnotes) and `ViewMode::Web` / `ViewMode::Read` (fluid viewport-width reflow without page breaks),
  plus `NumeralMode` for Western and Eastern Arabic-Indic (`٠١٢٣٤٥٦٧٨٩`) digits.
- **Android-Specific Findings Addressed**:
  1. `crates/fonts/src/fontdb/names.rs` lacked an Android branch in `system_font_dirs()`; patched in
     Phase 1 to scan `/system/fonts`, `/system/product/fonts`, `/vendor/fonts`, and `/data/fonts/files`
     so Android's Noto Arabic, Roboto, and Noto Serif faces load natively.
  2. Workspace lint `unsafe_code = "forbid"` applies to all core crates; the new `crates/android-ffi`
     crate (registered at **Layer 5** in `xtask/src/layers.rs`) isolates JNI `#[unsafe(no_mangle)]`
     entry points cleanly while keeping L0–L4 100% safe Rust.

## 2. Monorepo Directory Blueprint

```text
wordcraft/
├── Cargo.toml                         # Root Rust workspace (adds wordcraft-android-ffi + jni)
├── crates/
│   ├── geom/                          # L0: Units, geometry
│   ├── doc/                           # L1: Document model, bidi, IME text, styles, tables
│   ├── fonts/                         # L1: FontDb (+ Android /system/fonts discovery), harfrust
│   ├── layout/                        # L2: Incremental paragraph layout, Print + Web/Reflow modes
│   ├── docx/                          # L2: OOXML .docx reader/writer
│   ├── docbin/                        # L2: Legacy .doc reader
│   ├── formats/                       # L2: RTF, ODT, HTML, Markdown, TXT, LaTeX
│   ├── render/                        # L3: vello_cpu rasterizer (page tiles -> RGBA/PNG)
│   ├── pdf/                           # L3: krilla PDF exporter
│   ├── engine/                        # L4: Session, Command Registry, Undo/Redo, Recovery
│   ├── android-ffi/                   # L5 (NEW): Headless Android JNI/FFI bridge (cdylib + rlib)
│   └── ui-egui/                       # L6: Desktop UI (untouched, excluded from Android builds)
├── modules/
│   └── expo-wordcraft-engine/         # NEW: Local Expo Native Module (Kotlin + JNI + TS types)
│       ├── expo-module.config.json
│       ├── package.json
│       ├── src/
│       └── android/
│           ├── build.gradle
│           └── src/main/
│               ├── java/expo/modules/wordcraftengine/
│               └── jniLibs/{arm64-v8a,armeabi-v7a,x86_64}/libwordcraft_android_ffi.so
├── mobile/                            # NEW: Expo React Native Android application
│   ├── app.json                       # Android package, RTL support, .docx intent filters
│   ├── package.json                   # Expo SDK 52, Router, Reanimated, Gesture Handler
│   ├── plugins/withAbiSplits.js       # Gradle ABI split (lightweight arm64-v8a + universal APK)
│   ├── app/                           # Expo Router screens (Home, Dual-Mode Editor, Settings)
│   └── __tests__/                     # Jest unit & integration test suites
└── .github/workflows/
    ├── apply-patch.yml                # Auto-unpacks update-patch.zip & dispatches Android CI
    └── android-ci-build.yml           # Rust tests -> cargo-ndk -> tsc/lint/jest -> Expo APK
```

## 3. Native Bridge & Threading Architecture

- **Opaque Session Registry**: `crates/android-ffi` maintains a thread-safe `HashMap<u64, Arc<Mutex<Session>>>`
  keyed by monotonic session handles (`jlong`), preventing pointer-lifetime bugs across JNI.
- **Zero-UI-Thread Blocking**: All heavy operations (`.docx` parse/save, `vello_cpu` page tile
  rendering, PDF export, incremental relayout) execute on Kotlin coroutine `Dispatchers.Default` /
  `Dispatchers.IO` inside `ExpoWordcraftEngineModule`, returning typed promises to TypeScript.
- **Crash-Safe Auto-Save Journaling**: Edits append to a lightweight write-ahead journal in
  Android app-private storage (`filesDir/recovery/`) with atomic rename snapshots via WordCraft's
  `recovery` and `safe_save` modules.

## 4. Dual-Mode Mobile Rendering & RTL Strategy

- **Print Layout Mode (`ViewMode::Print`)**: Rust `wordcraft-render` (`vello_cpu`) rasterizes
  visible pages at device DPR into cached RGBA/PNG tile buffers with exact page margins, headers,
  footers, tables, and footnotes; React Native Reanimated + Gesture Handler drives 60/120fps
  pinch-to-zoom, inertial pan, and tap-to-caret hit testing via `wordcraft-layout::hit`.
- **Mobile Reflow Mode (`ViewMode::Web`)**: Layout reflows to the phone's logical viewport width
  with zero horizontal scrolling, native Android IME composition (`ime.commit`, `ime.setComposing`),
  and first-class bidirectional Arabic/English run shaping, RTL paragraph/table alignment, and
  visual caret navigation.

## 5. Phased Execution Plan

1. **Phase 1 (Current)**: Repository audit, architecture blueprint, Android font discovery patch,
   `crates/android-ffi` & `modules/expo-wordcraft-engine` & `mobile/` compiling skeletons, and
   automated CI/Patch workflows.
2. **Phase 2**: Full Rust Android FFI session manager, command dispatcher, page rasterizer, hit
   testing, `.docx`/`.pdf` byte-buffer & URI I/O, WAL auto-save, Kotlin Expo Module async methods,
   and complete TypeScript SDK.
3. **Phase 3**: Flagship Expo Android UI — dual-mode Print/Reflow editor, ergonomic keyboard-docked
   toolbar, Arabic/RTL controls & table editor, search/replace, and Android `content://` file manager.
4. **Phase 4**: Comprehensive Rust + Jest test suite (including Arabic `.docx` round-trip, mixed
   RTL/LTR cursor tests, and hostile-input fuzzing) and final APK verification.
