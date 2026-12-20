# Results

For the [2027 plan](../PLAN.md), use a fresh directory per build and session,
for example `2027-01-22-baseline/`. Include an index of raw data, commands,
toolchain versions, source revisions, input and binary hashes, test IDs, errors,
skips and memory measurements. Keep [native timings](../../docs/performance-parity.md)
and [application results](../../docs/drop-in-verification.md) separate.
Record incomplete runs explicitly and link the bundle in the weekly note.

## Earlier evidence

Evidence for **task work that is not a code fix**: investigations, orientation
notes, measurements and data sets, e.g. `A01-orientation/` or the
[`xmlconf-crashes-2026-10-14/`](xmlconf-crashes-2026-10-14/) analysis.

**Fixes do not go here.** A change to code, scripts or configuration keeps its
report and logs in `reports/issue-NNNN/` (see
[`reports/README.md`](../../reports/README.md) and
[`VERSIONING.md`](../VERSIONING.md)). If a task here leads to a fix, link this
folder from the fix's report.

The table preserves dated measurements and findings, including failures later
fixed. It is not the current pass/fail status. For current scope and later
evidence, see the [project overview](../../README.md),
[W3C guide](../../docs/w3c-xml-conformance.md) and
[November compiler comparison](../../docs/wsl-benchmarks.md).

## What is here

| Folder | Date | What | Issue |
|---|---|---|---|
| [`xmlconf-crashes-2026-10-14/`](xmlconf-crashes-2026-10-14/README.md) | 2026-10-14 | 53 W3C cases crash `xpact.exe` with contract violations (old PowerShell runner, workbench) | draft [21](../github/issues/21-finding-xmlconf-crashes.md) |
| [`w3c-conformance-2026-10-21/`](w3c-conformance-2026-10-21/README.md) | 2026-10-21 | W3C suite with the Python runner, assertions off and on: 1,491/1,727 passed off; 1,360 crashes on; 9-byte repro of the CR crash | [#29](https://github.com/andersoxie/xpact/issues/29), [#28](https://github.com/andersoxie/xpact/issues/28) |
| [`A02-baseline/`](A02-baseline/README.md) | 2026-10-22 | Week 2 baseline rerun in the git clone at `1799b35`: every step as expected; the assertions-on lanes now stop at the #28 regression test | [#33](https://github.com/andersoxie/xpact/issues/33) |
| [`dll-tests-2026-10-22/`](dll-tests-2026-10-22/README.md) | 2026-10-22 | C02, C03, C10 (part) through the DLL's C API: 3,360 cases on `xpact_assertions.dll` (637 pass, 1,329 crash), the same with only the B03 fix (928 pass, 672 crash) and `xpact.dll` (1,200 pass). Three new findings | [#37](https://github.com/andersoxie/xpact/issues/37) · [#38](https://github.com/andersoxie/xpact/issues/38), [#39](https://github.com/andersoxie/xpact/issues/39), [#40](https://github.com/andersoxie/xpact/issues/40) |
| [`xmlconf-verdicts/`](xmlconf-verdicts/README.md) | 2026-10-26 | The 2026-10-14 xmlconf results re-scored with the runner's rules: 676 of 854 "failures" were wrong rules; the 233 real problems all passed in the 26 October run | [#117](https://github.com/andersoxie/xpact/issues/117) |
| [`expat-2.8.1/`](expat-2.8.1/README.md) | 2026-10-26 | xpact vs Expat 2.8.1 through the C API: 4,308 cases on Expat's `libexpat.dll` and both xpact DLLs; all verdicts the same; 5 findings | [#121](https://github.com/andersoxie/xpact/issues/121) · [#122](https://github.com/andersoxie/xpact/issues/122)-[#126](https://github.com/andersoxie/xpact/issues/126) |
| [`C03-chunks/`](C03-chunks/README.md) | 2026-10-26 | C03: chunking vs Expat; 6 byte-exact fixtures | [#121](https://github.com/andersoxie/xpact/issues/121) |
| [`C10-utf8/`](C10-utf8/README.md) | 2026-10-26 | C10 (part): malformed UTF-8 vs Expat; 42 byte-exact fixtures | [#121](https://github.com/andersoxie/xpact/issues/121) |
| [`C02-final-input/`](C02-final-input/README.md) | 2026-10-26 | C02: the #38-#40 inputs as permanent tests (DLL smoke test, Eiffel suite); proven to fail with the fixes undone | [#128](https://github.com/andersoxie/xpact/issues/128) |
| [`G01-corpus/`](G01-corpus/README.md) | 2026-10-26 | G01: corpus manifest of 93 W3C cases (83 counted, 10 marked), with hashes, dependencies and reviewed expected outcomes; all passed in the recorded run | [#118](https://github.com/andersoxie/xpact/issues/118) |
| [`G03-comparison/`](G03-comparison/README.md) | 2026-10-31 | G03: the 93 G01 cases through xpact and Expat 2.8.1, `XML_Parse` and `XML_ParseBuffer`, whole and in 6 chunk sizes: **the verdict is the same in all 1,302 pairs**; 59 cases identical; 34 differ in error code, position or events (7 findings) | [#169](https://github.com/andersoxie/xpact/issues/169) · [#170](https://github.com/andersoxie/xpact/issues/170)-[#176](https://github.com/andersoxie/xpact/issues/176) |
| [`A04-loaded-library/`](A04-loaded-library/README.md) | 2026-10-31 | A04: 16 runners under a load watcher, every loaded DLL identified by SHA-256: **15 load the expected library**, no stale copy anywhere; Expat's C tests without `-XpactLibrary` link the bridge-only DLL | [#168](https://github.com/andersoxie/xpact/issues/168) · [#179](https://github.com/andersoxie/xpact/issues/179), [#180](https://github.com/andersoxie/xpact/issues/180) |
| [`AlotOfTests-2026-10-28/`](AlotOfTests-2026-10-28/README.md) | 2026-10-28 | 11 extra test areas on `293918f`: W3C output and W3C in pieces (≈ 8 million `XML_Parse` calls), fuzzing (571,839 inputs), differential vs Expat (1,457,486 documents), security, Expat's C tests, libxml2 (1,417 files), encodings, memory, CPython, large files. **0 crashes, 0 hangs, 0 leaks**; 27 problems, 9 fixed since. Sources linked | [#213](https://github.com/andersoxie/xpact/issues/213) · [#154](https://github.com/andersoxie/xpact/issues/154)-[#159](https://github.com/andersoxie/xpact/issues/159), [#165](https://github.com/andersoxie/xpact/issues/165), [#172](https://github.com/andersoxie/xpact/issues/172), [#174](https://github.com/andersoxie/xpact/issues/174), [#209](https://github.com/andersoxie/xpact/issues/209), [#211](https://github.com/andersoxie/xpact/issues/211) |
| [`acceptance-2026-11-05/`](acceptance-2026-11-05/README.md) | 2026-11-05 | Our `student-Mass` (`45d2f53`) against andersoxie `student-Mass` (`253c81e`) on 15 checks with Expat 2.8.1 as referee, incl. fuzzing (80,000 parses) and speed: **as good or better on every check, none worse**; 3 regressions found and fixed | [mass-xpact#67](https://github.com/CodTanium/mass-xpact/issues/67) · [#68](https://github.com/CodTanium/mass-xpact/issues/68), [#69](https://github.com/CodTanium/mass-xpact/issues/69), [#72](https://github.com/CodTanium/mass-xpact/issues/72)-[#77](https://github.com/CodTanium/mass-xpact/issues/77) |
| [`shared-fixtures/`](shared-fixtures/README.md) | 2026-11-06 | Week 8: **247 shared fixtures** (9 sets) through xpact and Expat 2.8.1, 14 ways each; same verdict 245/247; G03 rerun 62/93 identical; C# DLL tests 3,511/4,308 identical | [mass-xpact#81](https://github.com/CodTanium/mass-xpact/issues/81) · [#82](https://github.com/CodTanium/mass-xpact/issues/82) |
| [`kuhn-utf8-2026-11-06/`](kuhn-utf8-2026-11-06/README.md) | 2026-11-06 | Markus Kuhn's UTF-8 stress test, 582 fixtures: **all identical to Expat** | [mass-xpact#85](https://github.com/CodTanium/mass-xpact/issues/85) |
| [`expat-xmltest-2026-11-06/`](expat-xmltest-2026-11-06/README.md) | 2026-11-06 | Expat's own `xmltest.sh` with `xmlwf` on `xpact.lib`: Expat's record except `ibm68i01`-`04` | [mass-xpact#85](https://github.com/CodTanium/mass-xpact/issues/85) · [#82](https://github.com/CodTanium/mass-xpact/issues/82) |
| [`pugixml-encodings-2026-11-06/`](pugixml-encodings-2026-11-06/README.md) | 2026-11-06 | pugixml v1.14 encoding files: 28/28 same verdict; BOM vs ISO-8859-1 differs | [mass-xpact#85](https://github.com/CodTanium/mass-xpact/issues/85) · [#83](https://github.com/CodTanium/mass-xpact/issues/83) |
| [`rub-nds-dtd-attacks-2026-11-06/`](rub-nds-dtd-attacks-2026-11-06/README.md) | 2026-11-06 | RUB-NDS DTD-Attacks, 104 payloads: 104/104 same verdict, no crash or hang | [mass-xpact#85](https://github.com/CodTanium/mass-xpact/issues/85) |
| [`real-world-dtd-2026-11-06/`](real-world-dtd-2026-11-06/README.md) | 2026-11-06 | Mondial (identical) and a 9 MB dblp slice: **ISO-8859-1 in pieces is quadratic** | [mass-xpact#85](https://github.com/CodTanium/mass-xpact/issues/85) · [#84](https://github.com/CodTanium/mass-xpact/issues/84) |
| [`svg11-2026-11-06/`](svg11-2026-11-06/README.md) | 2026-11-06 | W3C SVG 1.1 test suite, 525 files: 525/525 same verdict, 521 identical | [mass-xpact#85](https://github.com/CodTanium/mass-xpact/issues/85) |

Add a row for every new folder.

## A new folder

One folder per task, named after its task ID (e.g. `A01-orientation/`) or after
its topic and date (e.g. `w3c-conformance-2026-10-21/`). Link the folder from
the issue. Each folder starts with a `README.md` like this:

```markdown
# A02 - Reproduce assertions-enabled workbench and finalized builds

Issue: #<n>   Revision: <git rev-parse HEAD>

## Configuration
Build: workbench / finalized (-keep)   Assertions: pre/post/check/invariant on
Compiler: ISE_C_COMPILER=<value>   Callbacks: <which>   Chunks: <sizes>

## Runs
| # | Command | Input (or sha256) | Expected | Actual | Exit |
|---|---|---|---|---|---|
| 1 | `...` | `...` | nonzero | 0 | 0 |

## Observations
Facts only.

## Possible explanations
Clearly marked as not yet confirmed.
```

Put the full logs next to it (`before.log`, `after.log`, ...). Store byte-exact
inputs, such as invalid UTF-8, as files and never as copied text.
