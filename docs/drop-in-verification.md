# Drop-In Replacement Verification

> 🌐 **XPact online:** [xpact.bsharp.se](https://xpact.bsharp.se/) · free [online XML validator](https://xpact.bsharp.se/validator/) · [docs](https://xpact.bsharp.se/docs/) · [W3C conformance and benchmarks](https://xpact.bsharp.se/benchmarks/) <!-- xpact-site-banner -->

This document defines how to verify xpact as a libexpat replacement. It is
honest about the current state: xpact is not yet a 100% drop-in replacement,
but the pipeline below makes that claim measurable.

## Compatibility Levels

Use these levels when discussing status:

- L0, header surface:
  C code can include `include/xpact.h` and compile against the expected public
  names.
- L1, ABI smoke:
  C callers can link against `xpact.lib`/`xpact.dll` and execute basic parser
  calls.
- L2, upstream libexpat suite:
  Upstream Expat `runtests` builds against xpact and only known expected
  failures remain.
- L3, public application replacement:
  A real public application that normally builds against libexpat can be built
  and tested against xpact instead.
- L4, release claim:
  L2 has zero unexplained red rows, L3 passes for at least one serious public
  application, benchmarks are published, and ABI packaging is repeatable.

The Windows preview has header/ABI coverage and an upstream-suite gate; the
public-application replacement step remains incomplete:

- L0 and L1 are covered on Windows.
- L2 has a native-suite runner that checks named failures against an explicit
  expected-failure list. A manifest expansion alone is not an executed-suite
  result; assess the archived native-suite log for the build being qualified.
- L3 has optional CPython baseline stages, but the replacement project patch is
  not installed and the replacement stage reports that gap rather than passing.
- L4 is not claimed.

## Current Windows Verification Commands

Run from the repository root.

Eiffel regression matrix, both with and without runtime assertions:

```powershell
.\scripts\run_eiffel_test_matrix.ps1 -AssertionMode All -BuildMode All
```

Windows Eiffel-backed DLL:

```powershell
.\scripts\build_native_eiffel.ps1
```

Optimized assertion DLL for contract-audited validation runs:

```powershell
.\scripts\build_native_eiffel.ps1 -BuildTier Assertions
```

Native ABI/link smoke:

```powershell
.\scripts\run_native_abi_tests.ps1 -Target Windows
```

Chunked `XML_Parse` CRC diagnostics:

```powershell
.\scripts\run_chunked_crc_corpus.ps1 `
  -Target Xpact `
  -ParseMode All
```

The native chunk adapter resumes the parser from a checkpoint and falls back to
accumulated-buffer replay ([incremental-resume.md](incremental-resume.md)); this
corpus gate is a strict check for callback-stream equivalence across chunk
sizes on plain text, entities, CDATA, namespaces, mixed content, deep nesting,
and a larger catalog document. Use `-AllowMismatches` only while collecting
rows for a newly discovered gap.

Current incremental shim audit:

```powershell
.\scripts\run_incremental_shim_audit.ps1 -SkipBuild
```

This records the non-final chunk behaviors and bounded input-context behavior
that must remain green while the accumulated-buffer replay internals are
replaced.

Upstream Expat manifest and parity expansion:

```powershell
.\scripts\run_libexpat_adapter.ps1 `
  -Mode Manifest `
  -ExpatSourceDir .\build\libexpat-R_2_8_1\libexpat-R_2_8_1\expat `
  -OutputDir .\build\libexpat-adapter-current `
  -XpactLibrary .\build\native-eiffel\xpact.lib `
  -SkipNativeBuild
```

Upstream Expat native suite with expected-failure gating:

```powershell
.\scripts\run_libexpat_adapter.ps1 `
  -Mode NativeSuite `
  -ExpatSourceDir .\build\libexpat-R_2_8_1\libexpat-R_2_8_1\expat `
  -OutputDir .\build\libexpat-adapter-current `
  -XpactLibrary .\build\native-eiffel\xpact.lib `
  -SkipNativeBuild
```

Windows package:

```powershell
.\scripts\package_windows_release.ps1
```

Benchmark publication includes the W3C XML conformance suite for the selected
Eiffel builds. Throughput measurements should normally run nightly because
they are sensitive to machine load:

```powershell
.\scripts\run_benchmarks.ps1 -EiffelBuild Finalized,FinalizedAssertions
```

Large XML macro-benchmarks are opt-in and require pre-decompressed real corpus
files prepared outside the workspace. Schedule timing runs on an otherwise idle
agent:

```powershell
.\scripts\run_large_xml_benchmarks.ps1 `
  -XmlFile C:\data\pubmed\pubmed25n0001.xml `
  -Iterations 1 `
  -Repetitions 3
```

The separate [WSL compiler benchmark lane](wsl-benchmarks.md) measures direct
Eiffel executables with EiffelStudio and Gobo, plus a libexpat C baseline. Its
November 2026 results used the updated shared Jenkins environment through a
local launcher invocation, not a new Jenkins build. Those timings and bounded
assertion probes do not qualify a Linux native-library replacement.

## Jenkins Pipeline

The all-tests pipeline is in:

```text
ci/Jenkinsfile.all-tests
```

The Windows Phase 1 release-oriented pipeline is in:

```text
ci/Jenkinsfile.windows-phase1
```

Recommended agent prerequisites:

- Windows x64 agent.
- EiffelStudio command-line tools on `PATH`, including `ec` and
  `finish_freezing`.
- Visual Studio 2022 C++ build tools.
- CMake on `PATH`, or installed at `C:\Program Files\CMake\bin\cmake.exe`.
- Python 3.10 or later on `PATH` for benchmark baselines and the W3C
  conformance runner.
- A prepared Expat 2.8.1 source checkout or release tree.
- Access to the pinned W3C suite download, or an extracted suite directory
  outside the Jenkins workspace for offline agents.
- WSL2 Ubuntu 24.04 with the selected Linux Eiffel compilers, GCC, make, Python
  and libexpat development headers for the default-enabled WSL benchmark lane.
  Set its environment-file parameters or expose the compilers in the Linux
  login environment; disable that lane on agents without these prerequisites.
- WSL2 with GCC for the separately controlled bridge/ABI smoke tests.
- Optional CPython source checkout for L3 public-application replacement.

Recommended Jenkins parameters:

- `EXPAT_SOURCE_DIR`
  Path to the upstream Expat source tree.
- `RUN_BENCHMARKS`
  Run benchmark publication and W3C XML conformance tests. Enabled by default
  in both pipelines, including the [dual catalog/W3C campaigns and plots](dual-implementation-jenkins.md);
  disable it for jobs that should omit the benchmark lanes.
- `DUAL_IMPLEMENTATION_OFFLINE`
  Require cached pinned core sources and W3C input for the dual campaigns.
  Leave disabled for fresh all-tests workspaces unless caches are provisioned.
- `W3C_SUITE_DIRECTORY`
  Optional extracted W3C XML suite directory for offline agents. Leave empty
  to download the pinned archive and verify its checksum automatically.
- `RUN_WSL_EIFFEL_BENCHMARKS`
  Enable the separate WSL benchmark stage; defaults to true independently of
  `RUN_BENCHMARKS`.
- `WSL_EIFFEL_COMPILERS`, `WSL_DISTRIBUTION`, `WSL_EIFFEL_ENVIRONMENT`,
  `WSL_GOBO_ENVIRONMENT`
  Select the compilers, distribution and Linux Bash setup files. Current defaults
  and the shared Gobo nightly selection are documented in the
  [WSL Jenkins configuration](wsl-benchmarks.md#jenkins).
- `RUN_PUBLIC_APP`
  Enable the CPython stages in `Jenkinsfile.windows-phase1`; the replacement
  stage remains blocked until its maintained link patch is installed.
- `CPYTHON_SOURCE_DIR`
  Path to a CPython checkout.

## Public Application Replacement Candidate

Primary candidate: CPython.

Reason:

- CPython is widely used.
- It includes a `pyexpat` module and higher-level XML modules.
- Its own test suite exercises Expat through realistic public APIs.

The replacement verification should have two lanes.

### CPython Baseline Lane

Build CPython normally and run the XML-related tests:

```powershell
cd $env:CPYTHON_SOURCE_DIR
.\PCbuild\build.bat -p x64 -c Release
.\PCbuild\amd64\python.exe -m test `
  test_pyexpat `
  test_xml_etree `
  test_xml_dom_minidom `
  test_xml_sax `
  test_xmlrpc
```

The baseline must pass before xpact replacement results mean anything.

### CPython xpact Lane

Build xpact first:

```powershell
cd $env:XPACT_WORKSPACE
.\scripts\build_native_eiffel.ps1
```

Then modify the CPython `pyexpat` build so that:

- `pyexpat` includes xpact's `include` directory for `expat.h`;
- `pyexpat` links against `build\native-eiffel\xpact.lib`;
- `xpact.dll` is copied beside the CPython test interpreter or placed on
  `PATH`;
- bundled Expat C source objects are not linked into `pyexpat` for this lane.

The exact CPython project-file patch should be kept in CI once selected. On
Windows, expect to inspect `PCbuild\pyexpat.vcxproj` and the Expat-related
property files in `PCbuild`.

Then run the same tests:

```powershell
cd $env:CPYTHON_SOURCE_DIR
$env:PATH = "$env:XPACT_WORKSPACE\build\native-eiffel;$env:PATH"
.\PCbuild\amd64\python.exe -m test `
  test_pyexpat `
  test_xml_etree `
  test_xml_dom_minidom `
  test_xml_sax `
  test_xmlrpc
```

Acceptance rule:

- If the baseline passes and the xpact lane fails, record each failure as a
  drop-in gap.
- If both fail, fix the CPython baseline environment first.
- If the xpact lane passes, archive the CPython commit, patch, xpact commit,
  DLL checksum, and test log as release evidence.

## What Jenkins Should Archive

Archive these artifacts:

- `EIFGENs/**/W_code/*.exe` and `EIFGENs/**/F_code/*.exe` when preserved by
  the CI job configuration
- `build/native-eiffel/xpact.dll`
- `build/native-eiffel/xpact.lib`
- `build/native-eiffel/xpact_assertions.dll`
- `build/native-eiffel/xpact_assertions.lib`
- `build/libexpat-adapter-current/libexpat-runtests-manifest.tsv`
- `build/libexpat-adapter-current/libexpat-expected-failures-expanded.tsv`
- `build/libexpat-adapter-current/libexpat-parity-expanded.tsv`
- `build/libexpat-adapter-current/libexpat-native-suite.log`
- `build/chunked-crc/chunked-crc-results.tsv`
- `build/incremental-shim-audit/incremental-shim-audit.tsv`
- `docs/benchmarks.md` when benchmarks run
- `build/benchmarks/w3c-xml-conformance/results.tsv`, `summary.json`,
  `summary.md` and `junit.xml` when benchmarks run. Both pipelines publish
  this JUnit report in the benchmark stage's `post { always { ... } }` block,
  so rejected cases, unsupported cases and unexpected results remain visible
  when the conformance command fails.
- `docs/large-xml-benchmarks.md` when large XML benchmarks run
- `docs/performance-analysis.md` when benchmarks run
- `build/wsl-benchmarks/benchmark-results.tsv`, `metadata.json`, `summary.md`
  and build logs when the WSL compiler benchmark stage runs
- `build/large-xml-benchmarks/large-xml-benchmark-results.tsv` when large XML
  benchmarks run
- `dist/*.zip`
- CPython baseline and xpact-lane test logs when `RUN_PUBLIC_APP` is enabled

## Native-Suite Gate And Remaining Work

`Assert-NativeSuiteResult` in `scripts/run_libexpat_adapter.ps1` parses the
native-suite failure names, resolves them through the upstream manifest and
checks each against `adapters/libexpat/expected-failures.tsv`. It rejects crashes,
missing or inconsistent summaries, unknown or ambiguous names, unexpected
failures, and setup/teardown failures. A completely passing suite also fails the
gate if the expected-failure list is still nonempty.

The remaining reporting gap is individual unexpected passes in a mixed run:
when some expected failures remain, the gate does not identify every expected
test that has started passing. That needs explicit per-test outcome accounting
before claiming the expected-failure list exactly describes an executed suite.
The CPython replacement patch and evidence from its real application tests are
also still required for L3.
