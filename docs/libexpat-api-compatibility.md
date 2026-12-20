# libexpat API Compatibility

> 🌐 **XPact online:** [xpact.bsharp.se](https://xpact.bsharp.se/) · free [online XML validator](https://xpact.bsharp.se/validator/) · [docs](https://xpact.bsharp.se/docs/) · [W3C conformance and benchmarks](https://xpact.bsharp.se/benchmarks/) <!-- xpact-site-banner -->

xpact tracks the libexpat 2.8.1 public API surface. The source of truth for
this checkpoint is `include/xpact.h`, with `src/xp_expat_api.e` keeping a
contract-tested manifest of the public names.

## Covered Now

- Expat 2.8.1 version macros: `XML_MAJOR_VERSION`, `XML_MINOR_VERSION`, and
  `XML_MICRO_VERSION`.
- Public scalar types, opaque parser type, status/error enums, content-model
  structs, parsing-status structs, memory-suite structs, feature structs, and
  handler typedefs.
- Public parser creation, parsing, handler-setting, error-reporting,
  position-reporting, memory, feature, attack-protection, hash-salt, and
  reparse-deferral declarations.
- Macro compatibility for `XML_GetUserData`, `XML_GetErrorLineNumber`,
  `XML_GetErrorColumnNumber`, and `XML_GetErrorByteIndex`.
- A native export layer in `native/xpact_native.c`, built with
  `scripts/build_native.ps1`, that exports the public C names and delegates
  parser behavior through a private Eiffel bridge. It intentionally does not
  tokenize, expand entities, or validate XML in C.
- A runtime trampoline in `native/xpact_eiffel_runtime_bridge.c` that adopts an
  Eiffel `XP_NATIVE_BRIDGE_INSTALLER` object, forwards bridge callbacks to
  Eiffel feature pointers, and registers the populated bridge table with
  `XPACT_SetEiffelBridge`.
- Native ABI/link smoke tests in `tests/native`, built by
  `scripts/run_native_abi_tests.ps1`, covering public C callers and bridge
  forwarding.
- Native C ABI benchmark wiring in `benchmarks/xpact_native_c_benchmark.c` and
  `scripts/run_benchmarks.ps1`; the Windows path links with
  `build/native-eiffel/xpact.lib`, runs against the Eiffel-backed
  `build/native-eiffel/xpact.dll`, publishes parser-create/free and
  parser-reuse rows in `docs/benchmarks.md`, and leaves the older WSL
  bridge-only shared object path separate until Linux/WSL packaging exists.
- Eiffel-side bridge classes, `XP_NATIVE_PARSER`,
  `XP_NATIVE_CALLBACK_HANDLER`, `XP_NATIVE_BRIDGE_INSTALLER`, and
  `XP_NATIVE_BRIDGE_EXPORT`, that drive the Eiffel parser, adapt events to
  Expat-style callback slots, map native opaque handles to Eiffel parser
  objects, and install the runtime bridge from Eiffel.
- `tests/xpact_native_runtime.ecf` plus
  `scripts/run_native_runtime_smoke.ps1` build the C bridge objects and verify
  `XML_Parse` entering through the C ABI reaches the Eiffel parser.
- `tests/xpact_native_library.ecf`, `native/xpact_eiffel_dllmain.c`, and
  `scripts/build_native_eiffel.ps1` package that path as
  `build/native-eiffel/xpact.dll` on Windows, with
  `tests/native/xpact_eiffel_dll_smoke.c` verifying an external C caller can
  link against the DLL import library and parse through the Eiffel core.
- `scripts/package_windows_release.ps1` publishes the initial Windows x64
  native package with production and assertion-enabled Eiffel-backed DLLs,
  their MSVC import libraries, the public header,
  release notes, and consumer smoke source.
- The upstream libexpat C-suite adapter can configure, build, and run through
  `scripts/run_libexpat_adapter.ps1 -Mode NativeSuite` with an explicit
  expected-failure list in `adapters/libexpat/expected-failures.tsv`.
- `adapters/libexpat/parity.tsv` records green, red, and blocked Windows Phase
  1 parity rows; the adapter expands those rows into
  `build/libexpat-adapter/libexpat-parity-expanded.tsv`.

## Implemented Behind The Surface

The native parser accepts names up to 512 KiB and tokens up to its existing
10 MiB input budget, including the large upstream DTD and name fixtures. Its
document depth limit of 256, attribute limit of 1,024, and 8 MiB entity expansion
budget remain in place. Entity aliases use an iterative walk with cycle checks;
each link counts toward that budget, and nested body expansion retains its depth
limit of 32. The generic Eiffel parser keeps its 4,096-byte name
ceiling, 1 MiB token ceiling, and XML 1.0 fifth-edition name rules; the native
adapter uses Expat's older name ranges.

The Eiffel parser core currently implements the behavior needed by the covered
event path: parser reset semantics, start/end element callbacks, character
data, XML 1.0 tokenization, XML declaration callbacks/diagnostics, DTD
declaration callbacks, entity expansion, external-entity resolver policy,
external-subset loading, and error reporting.
The direct core entry consumes complete input buffers. The native chunk adapter
also supports [checkpoint resume](incremental-resume.md) for eligible UTF-8 and
UTF-16 input, while retaining the full input and documented replay fallbacks.
This does not establish bounded-memory streaming across every API path.

## Tracked Parity Gaps

- C allocator hook failure-injection semantics. These rows are intentionally
  skipped for the current Eiffel release scope, but a final drop-in claim needs
  a product decision: either emulate the behavior at the C ABI boundary or
  document it as unsupported.
- The native-suite gate already maps reported failures to upstream test names
  and rejects unknown, unexpected, setup/teardown and incomplete results. It
  does not yet detect every expected test that starts passing while other
  expected failures remain; see [drop-in verification](drop-in-verification.md).
- The [CPython experiment](drop-in-verification.md#what-the-cpython-experiment-established)
  linked `pyexpat` but lost the accelerated ElementTree path. The
  [fork plan](drop-in-verification.md#cpython-replacement-plan) covers the two
  extension builds, tests, DLL identity and rollback. The [speed target](performance-parity.md)
  is independent of API compatibility.

Linux/WSL `libxpact.so` packaging is future platform work. It is not part of
the initial Windows-only native release. The existing
[EiffelStudio/Gobo WSL benchmarks](wsl-benchmarks.md) exercise direct Eiffel
executables, not the Linux C ABI. Their compiler qualification does not establish
additional libexpat API parity.
