# xpact Phase 1

> 🌐 **XPact online:** [xpact.bsharp.se](https://xpact.bsharp.se/) · free [online XML validator](https://xpact.bsharp.se/validator/) · [docs](https://xpact.bsharp.se/docs/) · [W3C conformance and benchmarks](https://xpact.bsharp.se/benchmarks/) <!-- xpact-site-banner -->

Phase 1 is the credible-release track described in the Eiffel.org article. Its
release goals are:

- xpact passes the libexpat test suite.
- Benchmark results are published honestly, including slower paths.
- Contract annotations are visible in the public repository.

The Windows native preview and portable parser benchmarks advance that track;
they do not establish full libexpat replacement compatibility. The repository
provides a contracted parser core:

- `src/xp_parser.e` parses complete input buffers or continues eligible native
  chunks from checkpoints, with explicit preconditions, postconditions, class
  invariants, loop invariants, and loop variants. Full-input retention and
  documented replay fallbacks remain; see [incremental resume](incremental-resume.md).
- `src/xp_event_handler.e` defines the SAX-style callback surface used internally and by tests.
- `include/xpact.h` records the libexpat 2.8.1-compatible public API surface.
- `src/xp_expat_api.e` keeps the public API manifest under the regression
  tests.
- The Eiffel targets enable void safety explicitly with `support="all" use="all"`.
  Windows EiffelStudio targets use the safe Base precompile; Linux benchmarks
  compile Base from source.
- `src/xp_gc_critical_section.e` provides a contract-backed way to suspend
  garbage collection temporarily during critical parser sections and restore
  the previous collection state afterwards.
- `tests/xpact_tests.ecf` defines both `xpact_tests` with Eiffel runtime
  assertions disabled and `xpact_tests_assertions` with all Eiffel assertion
  categories enabled.
- `scripts/run_eiffel_test_matrix.ps1` runs both assertion modes in Windows
  EiffelStudio workbench and finalized builds, retaining requested assertions
  with `-keep` during finalization.
- `benchmarks/xpact_benchmarks.ecf` supplies the EiffelStudio benchmark targets;
  the WSL runner also supports Gobo through `benchmarks/xpact_gobo_benchmarks.ecf`.

## Current Phase 1 Scope

Implemented now:

- Start tags, end tags, and empty-element tags.
- Attribute counting and duplicate-attribute rejection.
- XML 1.0 document structure checks: one root element, whitespace-only misc text outside the root, optional doctype before the root.
- XML 1.0 tokenization for comments, processing instructions, XML declaration callbacks/diagnostics, doctype declarations, internal subsets, CDATA sections, character data, attributes, names, and line-end normalization.
- Predefined entities: `lt`, `gt`, `amp`, `apos`, and `quot`.
- Decimal and hexadecimal character references, emitted as UTF-8 bytes in the current `STRING_8` event surface.
- Internal general entity declarations and recursive expansion in content and attributes.
- Internal parameter entity declarations and parameter-entity expansion inside the internal subset.
- Entity-generated markup in element content.
- Recursive entity detection and entity expansion byte/depth limits.
- A no-event fast path with slice-backed element names, deferred string
  materialization, normalized-input reuse where safe, and lazy position accounting.
- External entity resolver API and loader policy:
  - default policy is `No_external_entities`;
  - the parser core never opens files, URLs, or sockets itself;
  - callers opt in with `set_external_entity_resolver` and `set_external_entity_policy`;
  - external general entities, external parameter entities, and external DTD subsets are separately policy-gated;
  - resolver denial (`Void`) is a parse error;
  - unparsed external entities (`NDATA`) are rejected when referenced as parsed entities.
- Temporary garbage-collection suspension:
  - `XP_GC_CRITICAL_SECTION` wraps Eiffel `MEMORY.collection_off` /
    `collection_on` and preserves the caller's previous collection state;
  - `XP_PARSER.parse_without_garbage_collection` gives Eiffel callers an
    explicit critical-section parse entry point;
  - `XP_NATIVE_PARSER.set_suspend_gc_during_parse` lets the Eiffel-backed
    native parser suspend collection while servicing parse calls;
  - support depends on the runtime: Gobo 26.10's controls were stubs, while
    `26.11.12+ca6541c` passed the bounded collection-state probes. This does not
    establish reclamation behavior or eliminate parsing allocations; see
    [the compiler qualification](gobo-assertions.md).
- Full libexpat 2.8.1 public API compatibility at the header/manifest level, including parser creation, parse-buffer, handler, DTD, namespace, external entity, error, position, memory, feature, attack-protection, hash-salt, and reparse-deferral declarations.
- Adapter for the upstream libexpat test suite:
  - `scripts/run_libexpat_adapter.ps1` extracts a `START_TEST(...)` manifest from an upstream Expat checkout;
  - the same script can run xpact over upstream XML fixture files through `xpact --parse-file`;
  - `adapters/libexpat` contains the CMake overlay and header shims needed to build upstream `runtests` against xpact's native libexpat ABI;
  - `adapters/libexpat/expected-failures.tsv` records specific red expected-failure patterns and no longer allows a suite-wide wildcard;
  - `adapters/libexpat/parity.tsv` records green, red, and blocked parity rows for the Windows-only native release scope and is expanded against the upstream `START_TEST(...)` manifest.
- Published Windows benchmark rows in [benchmarks.md](benchmarks.md), generated
  by `scripts/run_benchmarks.ps1`, with optimization history in
  [performance-analysis.md](performance-analysis.md).
- Direct Linux/WSL parser benchmarks with EiffelStudio, Gobo and libexpat,
  documented in [wsl-benchmarks.md](wsl-benchmarks.md). The 13 November comparison
  used the updated shared Jenkins environment through a local launcher run,
  not a new Jenkins job build; assertion equivalence remains bounded by the probes.
- Opt-in large XML macro-benchmark scaffolding in
  `scripts/run_large_xml_benchmarks.ps1` and `docs/large-xml-benchmarks.md`;
  it requires caller-supplied, pre-decompressed real XML files and keeps those
  corpora outside the repository.
- Native C ABI benchmark harness:
  - `benchmarks/xpact_native_c_benchmark.c` links through `include/xpact.h`;
  - `scripts/run_benchmarks.ps1` publishes measured Windows native C ABI rows by linking with `build/native-eiffel/xpact.lib` and running against the Eiffel-backed `build/native-eiffel/xpact.dll`, including parser-create/free and `XML_ParserReset` reuse rows;
  - the WSL `build/native/libxpact.so` bridge-only path remains a future platform benchmark and is reported separately when attempted.
- Native DLL/SO export layer behind `include/xpact.h`:
  - `native/xpact_native.c` exports the public `XML_*` C symbols without implementing XML parsing in C;
  - `native/xpact_eiffel_bridge.h` defines the private bridge table used to connect those symbols to the Eiffel parser;
  - `native/xpact_eiffel_runtime_bridge.c` and `.h` provide the Eiffel-runtime trampoline that adopts an `XP_NATIVE_BRIDGE_INSTALLER` object and forwards bridge-table calls to Eiffel feature pointers;
  - `src/xp_native_parser.e` owns the Eiffel parser object that the native bridge will call;
  - `src/xp_native_callback_handler.e` adapts Eiffel parser events to Expat-style callback slots;
  - `src/xp_native_bridge_installer.e` owns Eiffel parser handles for the runtime bridge, using Eiffel object ids to keep native handles opaque while resolving them back to `XP_NATIVE_PARSER`;
  - `src/xp_native_bridge_export.e` installs the runtime bridge from Eiffel by passing `$feature` addresses to `XPACT_RegisterEiffelRuntimeBridgePointers`;
  - `src/xp_native_library_root.e` retains the Eiffel bridge object and installs it during native-library startup;
  - `tests/xpact_native_runtime.ecf` and `scripts/run_native_runtime_smoke.ps1` verify the first end-to-end path where `XML_Parse` enters through the C ABI and reaches the Eiffel parser;
  - `scripts/build_native.ps1` builds `build/native/xpact.dll`, `build/native/xpact.lib`, and `build/native/libxpact.so`;
  - `native/xpact_eiffel_dllmain.c`, `tests/xpact_native_library.ecf`, and `scripts/build_native_eiffel.ps1` package the verified bridge path as `build/native-eiffel/xpact.dll` on Windows;
  - `tests/native/xpact_eiffel_dll_smoke.c` links as an external C caller against that DLL import library and verifies `XML_Parse` reaches the Eiffel parser;
  - `scripts/package_windows_release.ps1` creates the Windows x64 preview archive with production and assertion-enabled DLLs/import libraries, `include/xpact.h`, release notes, and smoke-test source.
- ABI/link tests for C callers against the native export layer:
  - `tests/native/xpact_abi_smoke.c` links against the public `include/xpact.h` surface only;
  - `tests/native/xpact_bridge_smoke.c` links against the private bridge header and verifies forwarding to a fake Eiffel bridge;
  - `scripts/run_native_abi_tests.ps1` builds and runs both smoke tests on Windows and WSL.
- Resource contracts for input size, element depth, attribute count, name length, and token length.

## Initial Native Release Scope

The first native-library package is Windows x64 only. It ships the
Eiffel-backed `xpact.dll`, `xpact_assertions.dll` and their MSVC import libraries
produced by `scripts/build_native_eiffel.ps1`. Linux/WSL `libxpact.so` packaging is deferred
platform expansion, not part of this Windows-only release promise.

Windows-only Phase 1 closeout:

- the Windows native package is generated by `scripts/package_windows_release.ps1`;
- the Windows native C ABI benchmark is published in `docs/benchmarks.md` and interpreted in `docs/performance-analysis.md`;
- the upstream libexpat adapter now uses specific expected-failure/parity rows rather than a suite-wide failure wildcard.

Beyond the Windows native package:

- The [14-week roadmap](Xpact-future-plan.md) prioritizes the
  [Windows DLL comparison](performance-parity.md). Profile single-threaded
  parsing before choosing a change to copying, scanning or callback costs.
  Measure parallel experiments separately.
- Eiffel-backed Linux/WSL `libxpact.so` packaging and native ABI benchmark parity
  remain future work; direct Eiffel parser benchmarks already run under WSL.
- Remaining red libexpat parity gaps are tracked in `adapters/libexpat/parity.tsv`.
- The [CPython fork](drop-in-verification.md#cpython-replacement-plan) will
  test the DLL under a real user of Expat. The earlier module trial left
  accelerator coverage and XML test failures unresolved.
- Design reading guidance and BON views are tracked in
  `docs/article-reading-guide.md`, `docs/design-overview.md`, and `docs/bon/`.

## External Entity Policy

The resolver API is deliberately capability-based. The parser stores public/system identifiers from the DTD, but it does not perform I/O. Applications that want external entities must provide an `XP_EXTERNAL_ENTITY_RESOLVER` implementation:

```eiffel
parser.set_external_entity_resolver (resolver)
parser.set_external_entity_policy ({XP_EXTERNAL_ENTITY_POLICY}.All_external_entities)
```

Policies:

- `No_external_entities`: reject external entity use and skip external subsets.
- `External_general_entities`: allow external general entities only.
- `External_parameter_entities`: allow external parameter entities and external DTD subsets only.
- `All_external_entities`: allow both classes.

For nonvalidating document acceptance without resource loading, callers can
explicitly use `parser.set_skip_unread_external_entities (True)`. References to
unread external general entities in content and parameter entities between DTD
declarations then emit `on_skipped_entity`. After an unread parameter entity,
later entity and attribute-list declarations are not used unless the document
is standalone. References in literals, unparsed entities, missing resolvers when
loading is enabled, and resolver denials remain errors. This option defaults to
False, survives parse resets, and releases the completed-DOCTYPE cache when
changed. W3C runs with `--suite-root` instead disable skips and enable the local
external-resource loader; the native wrapper retains its existing callback
policy.

`XP_LOCAL_EXTERNAL_ENTITY_RESOLVER` reads original resource bytes from the local
suite directory. The parser supplies the declaring resource's base through
`resolve_external_entity_from_base`, so nested relative references keep their
own origin. The older resolver callback remains available for application
resolvers. The W3C CLI treats missing, denied or unreadable resources as harness
errors, separately from XML rejection; it never opens NOTATION or unparsed
NDATA identifiers merely because they were declared.

The resolver returns replacement text or `Void`. Replacement text is still parsed under the same contracts, recursion detection, and expansion byte/depth limits as internal entities.

## Local Commands

Compile and run the regression matrix, both with and without Eiffel runtime
assertions:

```powershell
.\scripts\run_eiffel_test_matrix.ps1 -AssertionMode All -BuildMode All
```

Compile and run the benchmark harness:

```powershell
ec -batch -config benchmarks\xpact_benchmarks.ecf -target xpact_benchmarks
.\EIFGENs\xpact_benchmarks\W_code\xpact_benchmarks.exe
```

Generate the published same-machine benchmark table:

```powershell
.\scripts\run_benchmarks.ps1
```

Run the direct Linux compiler comparison after configuring its compiler
environments, as described in [the WSL guide](wsl-benchmarks.md):

```powershell
.\scripts\run_wsl_benchmarks.ps1 -Distribution Ubuntu-24.04
```

Run the opt-in large XML macro-benchmark with pre-decompressed real XML files:

```powershell
.\scripts\run_large_xml_benchmarks.ps1 -XmlFile C:\data\pubmed\pubmed25n0001.xml
```

Build the native export artifacts:

```powershell
.\scripts\build_native.ps1 -Target All
```

Build and run the native ABI/link smoke tests:

```powershell
.\scripts\run_native_abi_tests.ps1 -Target All
```

Build and run the native runtime smoke test where the C ABI calls into Eiffel:

```powershell
.\scripts\run_native_runtime_smoke.ps1
```

Build and run the Windows native DLL backed by the Eiffel parser:

```powershell
.\scripts\build_native_eiffel.ps1
```

Package the Windows-only native release:

```powershell
.\scripts\package_windows_release.ps1
```

Extract an upstream libexpat test manifest and run fixture smoke parsing:

```powershell
.\scripts\run_libexpat_adapter.ps1 -ExpatSourceDir C:\src\libexpat -Mode All
```

Build and run the upstream native C suite with expected-failure gating:

```powershell
.\scripts\run_libexpat_adapter.ps1 -ExpatSourceDir C:\src\libexpat -Mode NativeSuite
```

Expand the Windows Phase 1 parity rows without requiring CMake:

```powershell
.\scripts\run_libexpat_adapter.ps1 -ExpatSourceDir C:\src\libexpat -Mode Manifest
```
