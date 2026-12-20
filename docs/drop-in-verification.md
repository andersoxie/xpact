# Drop-In Replacement Verification

> 🌐 **XPact online:** [xpact.bsharp.se](https://xpact.bsharp.se/) · free [online XML validator](https://xpact.bsharp.se/validator/) · [docs](https://xpact.bsharp.se/docs/) · [W3C conformance and benchmarks](https://xpact.bsharp.se/benchmarks/) <!-- xpact-site-banner -->

The [14-week plan](../student/PLAN.md) for **11 January–18 April 2027**
targets a Windows x64 fork of CPython that can switch between bundled Expat
and the Eiffel-backed xpact DLL. The [performance comparison](performance-parity.md)
measures the native parser separately from the time an application takes to
load XML. Both results need evidence from the same xpact revision.

## Compatibility Levels

| Level | Evidence required | Windows preview |
|---|---|---|
| L0 · Header | C callers compile against `include/xpact.h`. | Covered. |
| L1 · ABI | External callers link `xpact.lib` and parse through `xpact.dll`. | Covered. |
| L2 · Expat suite | Upstream `runtests` finishes with only documented expected failures. | Check the native-suite log for each build. Manifest counts alone cannot qualify it. |
| L3 · Public application | Build a real consumer against xpact and pass its agreed tests with the replacement active. | Open. A module experiment found differences. The maintained CPython fork and CI switch are planned. |
| L4 · Release | Resolve unexplained L2 failures, pass L3, publish benchmarks and reproduce the ABI package. | Open. |

### What the CPython experiment established

The [28 October 2026 experiment](../student/results/AlotOfTests-2026-10-28/10-python-xml-tests/README.md)
linked CPython 3.14.0's unchanged `Modules/pyexpat.c` to xpact. The installed
interpreter's stock XML tests were green. The replacement produced 36 failures
and two errors. The C accelerator would not load, so part of the test suite
exercised Python's fallback implementation.

The [8 November log](../student/results/AlotOfTests-2026-11-08/console/10-xpact.txt)
for xpact `df75792` lists **976 tests, 34 failures, two errors and 43 skips**.
The per-module reports include two `test_encoding` errors omitted from the
failure count in the final summary. Nineteen skips say `requires _elementtree`.
Use the individual outcomes when comparing runs. The old totals cannot tell
us which cases still fail on a new build.

## Current Windows Verification Commands

From the xpact repository root on Windows x64, run the Eiffel regression
matrix with and without runtime assertions.

```powershell
.\scripts\run_eiffel_test_matrix.ps1 -AssertionMode All -BuildMode All
```

For a fresh build, run the next two commands before freezing the DLLs. If
you already built and froze both DLLs using the [timing guide](performance-parity.md),
skip both commands and continue with the ABI checks.

Build and smoke-test the production DLL.

```powershell
.\scripts\build_native_eiffel.ps1 -BuildTier Production
```

Use the optimized assertion DLL for contract checks.

```powershell
.\scripts\build_native_eiffel.ps1 -BuildTier Assertions
```

Check native linking and the public ABI. This exercises the bridge-only build.
Use the chunk tests below to check the Eiffel-backed DLL.

```powershell
.\scripts\run_native_abi_tests.ps1 -Target Windows
```

Compare callback digests for chunked `XML_Parse` and `XML_ParseBuffer`.

```powershell
.\scripts\run_chunked_crc_corpus.ps1 `
  -Target Xpact `
  -ParseMode All `
  -SkipBuild
```

The native chunk adapter resumes the parser from a checkpoint and falls back to
accumulated-buffer replay ([incremental-resume.md](incremental-resume.md)). This
corpus gate is a strict check for callback-stream equivalence across chunk
sizes on plain text, entities, CDATA, namespaces, mixed content, deep nesting,
and a larger catalog document. Use `-AllowMismatches` only while collecting
rows for a newly discovered gap.

Audit the incremental adapter on the same DLL.

```powershell
.\scripts\run_incremental_shim_audit.ps1 -SkipBuild
```

This records the non-final chunk behaviors and bounded input-context behavior
that must remain green while the accumulated-buffer replay internals are
replaced.

Expand the upstream Expat manifest and parity rows.

```powershell
.\scripts\run_libexpat_adapter.ps1 `
  -Mode Manifest `
  -ExpatSourceDir .\build\libexpat-R_2_8_1\libexpat-R_2_8_1\expat `
  -OutputDir .\build\libexpat-adapter-current `
  -XpactLibrary .\build\native-eiffel\xpact.lib `
  -SkipNativeBuild
```

Run the upstream native suite with expected-failure checks.

```powershell
.\scripts\run_libexpat_adapter.ps1 `
  -Mode NativeSuite `
  -ExpatSourceDir .\build\libexpat-R_2_8_1\libexpat-R_2_8_1\expat `
  -OutputDir .\build\libexpat-adapter-current `
  -XpactLibrary .\build\native-eiffel\xpact.lib `
  -SkipNativeBuild
```

Package the same two DLLs and verify their hashes against the tested files.

```powershell
.\scripts\package_windows_release.ps1 -SkipBuild
```

Benchmark publication includes the W3C XML conformance suite for the selected
Eiffel builds. Schedule timing runs on an idle agent.

```powershell
.\scripts\run_benchmarks.ps1 -EiffelBuild Finalized,FinalizedAssertions `
  -UseExistingNativeDll -NoDocsUpdate
```

For an optional macro-benchmark, use the finalized benchmark executable built
above and the [pinned sample](#elementtree-application-workload) under the
10 MiB native input limit. Adjust the file path and verify that the report
includes the Windows DLL rows. A skipped row provides no timing evidence.

```powershell
.\scripts\run_large_xml_benchmarks.ps1 `
  -XmlFile .\build\large-xml-corpus\pubmed26n1380-first-records-512k.xml `
  -Iterations 1 `
  -Repetitions 3 -SkipBuild -NoPublishDocs
```

The separate [WSL compiler benchmark lane](wsl-benchmarks.md) measures direct
Eiffel executables with EiffelStudio and Gobo, plus a libexpat C baseline. Its
November 2026 results used the updated shared Jenkins environment through a
local launcher invocation. Those timings and bounded assertion probes do not
qualify a Linux native-library replacement.

## Jenkins Pipeline

The [all-tests pipeline](../ci/Jenkinsfile.all-tests) covers project regressions.
The [Windows release pipeline](../ci/Jenkinsfile.windows-phase1) also has
optional CPython stages. With `RUN_PUBLIC_APP=true`, a missing checkout marks
the stage unstable. With a checkout, the baseline requests two test names
absent from the selected CPython tag, and the replacement stage explicitly
throws because the patch is missing. **Neither path establishes L3.**

### Agent prerequisites

- Windows x64 agent.
- EiffelStudio command-line tools on `PATH`, including `ec` and
  `finish_freezing`.
- Visual Studio 2022 C++ build tools.
- CMake on `PATH`, or installed at `C:\Program Files\CMake\bin\cmake.exe`.
- Python 3.11 or later on `PATH` for benchmark baselines and the W3C
  conformance runner.
- A prepared Expat 2.8.1 source checkout or release tree.
- Access to the pinned W3C suite download, or an extracted suite directory
  outside the Jenkins workspace for offline agents.
- WSL2 Ubuntu 24.04 with the selected Linux Eiffel compilers, GCC, make, Python
  and libexpat development headers for the default-enabled WSL benchmark lane.
  Set its environment-file parameters or expose the compilers in the Linux
  login environment. Disable that lane on agents without these prerequisites.
- WSL2 with GCC for the separately controlled bridge/ABI smoke tests.
- Optional CPython source checkout for L3 public-application replacement.

### Jenkins parameters

- `EXPAT_SOURCE_DIR`
  Path to the upstream Expat source tree.
- `RUN_BENCHMARKS`
  Run benchmark publication and W3C XML conformance tests. Enabled by default
  in both pipelines, including the [catalog/W3C campaigns and plots](dual-implementation-jenkins.md).
  Disable it for jobs that should omit the benchmark lanes.
- `DUAL_IMPLEMENTATION_OFFLINE`
  Require cached pinned core sources and W3C input for the dual campaigns.
  Leave disabled for fresh all-tests workspaces unless caches are provisioned.
- `W3C_SUITE_DIRECTORY`
  Optional extracted W3C XML suite directory for offline agents. Leave empty
  to download the pinned archive and verify its checksum automatically.
- `RUN_WSL_EIFFEL_BENCHMARKS`
  Enable the separate WSL benchmark stage. It defaults to true independently of
  `RUN_BENCHMARKS`.
- `WSL_EIFFEL_COMPILERS`, `WSL_DISTRIBUTION`, `WSL_EIFFEL_ENVIRONMENT`,
  `WSL_GOBO_ENVIRONMENT`
  Select the compilers, distribution and Linux Bash setup files. Current defaults
  and the shared Gobo nightly selection are documented in the
  [WSL Jenkins configuration](wsl-benchmarks.md#jenkins).
- `RUN_PUBLIC_APP`
  Enable the unfinished CPython stages in `Jenkinsfile.windows-phase1`.
  This defaults to false.
- `CPYTHON_SOURCE_DIR`
  Path to a CPython checkout with `PCbuild\build.bat`.

## CPython replacement plan

### Weeks 1–3 · Pin the source and build both variants

Fork [CPython v3.14.0](https://github.com/python/cpython/tree/ebf955df7a89ed0c7968f79faec1de49f61ed7cb)
at `ebf955df7a89ed0c7968f79faec1de49f61ed7cb` to reproduce the experiment.
Keep an unmodified checkout as the control. Use separate clean source and
output directories, identical MSVC settings and the same cached CPython
build dependencies. Stock CPython at this tag bundles
[Expat 2.7.3](https://github.com/python/cpython/blob/v3.14.0/Modules/expat/expat.h#L1083-L1085).
The native comparison uses Expat 2.8.1. Record both versions in the results.

Keep the fork patch small and reversible. Add an opt-in build setting with
the stock backend as the default. Keep the application and its tests unchanged.

1. In [pyexpat.vcxproj](https://github.com/python/cpython/blob/v3.14.0/PCbuild/pyexpat.vcxproj#L91-L106)
   **and** [_elementtree.vcxproj](https://github.com/python/cpython/blob/v3.14.0/PCbuild/_elementtree.vcxproj#L94-L121),
   exclude bundled `xmlparse.c`, `xmlrole.c` and `xmltok.c` when xpact is
   selected. Remove the stock `XML_STATIC` setting in that configuration.
2. Give both projects the same `expat.h` forwarding header ahead of bundled
   headers. See the [experiment's shim](../student/results/AlotOfTests-2026-10-28/10-python-xml-tests/shim/expat.h)
   for `#include "xpact.h"` and `XML_DTD`. The shipped header is
   [include/xpact.h](../include/xpact.h). Rebuild both extensions because
   [_elementtree checks the pyexpat C API version](https://github.com/python/cpython/blob/v3.14.0/Modules/_elementtree.c#L4437-L4453)
   down to the micro version. Preserve that check.
3. Link `pyexpat` with `build\native-eiffel\xpact.lib`. Copy the matching
   `xpact.dll` beside the fork's `pyexpat.pyd`. Keep the stock installation
   and global `PATH` untouched. Repeat correctness checks in a separate
   output directory with `xpact_assertions.lib` and `xpact_assertions.dll`.

Run this build from each clean CPython root in an x64 MSVC developer shell.
For the fork, first enable the proposed xpact setting and record the exact
invocation with the patch. The command alone builds stock CPython today.
Set `$backend` to `stock`, `xpact.dll` or `xpact_assertions.dll` to check the
expected result. This variable only selects the check.

```powershell
$backend = 'stock'
.\PCbuild\build.bat -p x64 -c Release
if ($LASTEXITCODE -ne 0) { throw 'CPython build failed' }
$python = '.\PCbuild\amd64\python.exe'
dumpbin.exe /imports .\PCbuild\amd64\pyexpat.pyd
if ($LASTEXITCODE -ne 0) { throw 'Cannot inspect pyexpat imports' }
& $python -I -c "import hashlib, pyexpat, sys, _elementtree, xml.etree.ElementTree as ET
from ctypes.util import dllist
from pathlib import Path
print(pyexpat.__file__, pyexpat.EXPAT_VERSION, _elementtree.__file__)
if ET.XMLParser is not _elementtree.XMLParser:
    raise SystemExit('ElementTree C accelerator missing')
loaded = [Path(p).resolve() for p in dllist()
          if Path(p).name.lower() in ('xpact.dll', 'xpact_assertions.dll')]
for path in loaded:
    print(path, hashlib.sha256(path.read_bytes()).hexdigest())
expected = [] if sys.argv[1] == 'stock' else [Path(pyexpat.__file__).resolve().with_name(sys.argv[1])]
if loaded != expected:
    raise SystemExit('Unexpected XML backend')" $backend
if ($LASTEXITCODE -ne 0) { throw 'CPython XML import check failed' }
```

Check both extension paths against the build root, the link map for bundled
objects and the import table for xpact's `XML_*` symbols. Match the printed
SHA-256 to the original build artifact. The stock process must have no xpact dependency.
`_elementtree` uses the `pyexpat` capsule, so it may have no direct DLL import.
A version string alone is ambiguous because
[xpact also reports `expat_2.8.1`](../native/xpact_native.c).
Try the missing-DLL check below before spending time on the full fork suite.

### Weeks 4–9 · Compare results and fix discrepancies

Run the [ten original modules](../student/results/AlotOfTests-2026-10-28/10-python-xml-tests/run-tests.sh)
on stock in week 2, then on both builds from week 4. In each build root,
use its own `$python`. Use `test_minidom` and
`test_sax` in place of Jenkins' current `test_xml_dom_minidom` and `test_xml_sax`.

```powershell
$xmlTests = @(
    'test_pyexpat', 'test_xml_etree', 'test_xml_etree_c', 'test_sax',
    'test_minidom', 'test_pulldom', 'test_xml_dom_minicompat',
    'test_xml_dom_xmlbuilder', 'test_xmlrpc', 'test_plistlib'
)
$report = Join-Path (Get-Location) "xml-results-$([guid]::NewGuid()).xml"
& $python -I -m test -v --timeout 600 --junit-xml $report @xmlTests
if ($LASTEXITCODE -ne 0) { throw 'CPython XML suite failed' }
if (-not (Test-Path -LiteralPath $report -PathType Leaf)) { throw 'Missing XML results' }
```

Fix baseline failures before judging the fork. Compare individual test IDs,
skips and errors. Start with the observed differences in callback boundaries,
entity handling, encodings, error positions and `feed()`/`flush()` timing.
Reduce each difference to a native regression before changing parser behavior.
Keep the upstream tests intact.

Exercise partial input → callback failure → disposal → fresh parse. At the
native boundary also test ordinary parse error → reset → fresh handlers →
valid parse. After an internal Eiffel failure, query the error and free the
parser. Check callback references, native buffers and memory after repeated
cycles separately from the returned events. Run independent parsers on
separate threads with a timeout. The EiffelStudio [runtime lock](../native/README.md)
serializes Eiffel calls, so handlers must never wait for a competing parser.

### ElementTree application workload

Use the [53-article PubMed extract](large-xml-benchmarks.md) to time a small
import job. Stage the decompressed XML outside the cleaned CI workspace.
Check its [recorded hash](../benchmarks/results/parser-profile-2026-10-26.json)
before either run. Keep both runs offline with external DTD fetching disabled.

| Input | Bytes | SHA-256 |
|---|---:|---|
| `pubmed26n1380-first-records-512k.xml` | 504,561 | `d2a410bd3702ad4cfb840bf008e564139f34e48a61bc158a39f05df20c11248c` |

If the exact file is missing, mark that comparison blocked. For a separately
labelled input, use the [local corpus](xml-validation-corpora.md) archive
`pubmed26n1380.xml.gz` with SHA-256
`7af8fcad22a30db27e1ed6436197015c59b85518212c2c69e48a092c8b757aa3`.
Decompress it, copy the original bytes
through the 53rd `</PubmedArticle>` and append `\n</PubmedArticleSet>\n`
using LF. That yields 501,093 bytes with SHA-256
`95135875911ad9d00b42230e78abf779a6c540de5f4159ae858f68bec8ef5e59`.
The historical file has a BOM and some different non-ASCII bytes. Never mix
the two samples in a pair.

Read the file, build the tree, and extract ordered PMIDs and article titles
including inline text. Time that work in a warmed interpreter, then verify
the count and digest outside the timed interval. For example, run this Python
code with the input path as the first argument.

```python
import _elementtree
import hashlib, json, sys, time
import xml.etree.ElementTree as ET

if ET.XMLParser is not _elementtree.XMLParser:
    raise SystemExit("ElementTree C accelerator missing")

def import_articles(path):
    root = ET.parse(path).getroot()
    return [(m.findtext("PMID"), "".join(m.find("Article/ArticleTitle").itertext()))
            for m in root.findall("PubmedArticle/MedlineCitation")]

for phase in ("warmup", "measured"):
    start = time.perf_counter_ns()
    rows = import_articles(sys.argv[1])
    elapsed = time.perf_counter_ns() - start
    payload = json.dumps(rows, ensure_ascii=False, separators=(",", ":")).encode()
    digest = hashlib.sha256(payload).hexdigest()
    print(phase, elapsed, len(rows), digest)
    if len(rows) != 53 or digest != "2b5b0024e78e0c75985e71dc67176a57b00c3d59e5d3239b8935373de8215ee6":
        raise SystemExit("Unexpected PubMed import result")
```

A local stock Python 3.14.0 check returned the 53 rows and digest above for
both files. Recheck against the pinned stock build. Reject differences
in output before comparing time. Follow the [paired timing procedure](performance-parity.md)
and publish application latency and peak memory separately from DLL throughput.

### Weeks 10–14 · Repeat in CI and demonstrate rollback

Replace the Jenkins placeholder with clean builds, identity checks and the
same suite for each backend. Archive evidence even on failure. Reject missing
reports, stale binaries, timeouts and crashes. For a negative control, start
a fresh process in an isolated copy without the staged DLL and require
`import pyexpat` to fail. Restore the exact DLL and repeat the import and
workload. Then disable the fork setting, rebuild in a clean directory, verify
the stock backend and rerun the suite and workload. Include a deliberately
failed stock test and a failed replacement test in the CI checks. The job
must preserve both reports and reject each faulty run.

**L3 passes** when the stock and replacement builds reproduce from pinned
sources, all ten modules finish without failures or errors, no test silently
disappears or gains a skip, the C accelerator runs, the import outputs agree
and the rollback succeeds. Document pre-existing stock skips by ID. Report
any remaining gap against its failing case and keep L3 open. Assess performance
against its own targets. A passing fork qualifies only this consumer and build.

## What Jenkins Should Archive

Keep the following artifacts with the revision and run ID.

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
- `build/benchmarks/benchmarks.md` for the current run. With `-NoDocsUpdate`
  the copy under `docs/` retains earlier measurements.
- `build/benchmarks/w3c-xml-conformance/results.tsv`, `summary.json`,
  `summary.md` and `junit.xml` when benchmarks run. Both pipelines publish
  this JUnit report in the benchmark stage's `post { always { ... } }` block,
  so rejected cases, unsupported cases and unexpected results remain visible
  when the conformance command fails.
- `docs/large-xml-benchmarks.md` only when the run actually published it.
  With `-NoPublishDocs` retain the current results TSV below.
- `docs/performance-analysis.md` when benchmarks run
- `build/wsl-benchmarks/benchmark-results.tsv`, `metadata.json`, `summary.md`
  and build logs when the WSL compiler benchmark stage runs
- `build/large-xml-benchmarks/large-xml-benchmark-results.tsv` when large XML
  benchmarks run
- `dist/*.zip`
- With `RUN_PUBLIC_APP`, retain the CPython revision, fork patch, exact build
  commands, tool versions, link maps, import tables, loaded paths and hashes
  for each variant. Include per-test XML and logs, skip differences, input
  and result hashes, timing and memory samples, negative controls and rollback.

## Native-Suite Gate And Remaining Work

`Assert-NativeSuiteResult` in `scripts/run_libexpat_adapter.ps1` parses the
native-suite failure names, resolves them through the upstream manifest and
checks each against `adapters/libexpat/expected-failures.tsv`. It rejects crashes,
missing or inconsistent summaries, unknown or ambiguous names, unexpected
failures, and setup/teardown failures. A completely passing suite also fails the
gate if the expected-failure list is still nonempty.

When some expected failures remain, the gate does not identify every expected
test that has started passing. That needs explicit per-test outcome accounting
before claiming the expected-failure list exactly describes an executed suite.
The CPython replacement patch and evidence from its real application tests are
also still required for L3.
