# The whole project in plain words

> 🌐 **XPact online:** [xpact.bsharp.se](https://xpact.bsharp.se/) · free [online XML validator](https://xpact.bsharp.se/validator/) · [docs](https://xpact.bsharp.se/docs/) · [W3C conformance and benchmarks](https://xpact.bsharp.se/benchmarks/) <!-- xpact-site-banner -->

The [14-week assignment](PLAN.md) runs from 11 January to 18 April 2027.
Begin with [the setup checklist](CONTINUE-HERE.md). The [2026 plan](PLAN-2026.md)
preserves earlier findings and decisions.

## 1. What this project is

xpact is an XML parser written in **Eiffel**. It aims to provide an
Expat-compatible C interface. Full drop-in compatibility remains work in progress.

```
C program  --XML_Parse()-->  xpact.dll  -->  Eiffel parser
           <--callbacks (start tag, end tag, text, ...)--
```

A parser has two jobs: **accept** correct XML and report the right events,
and **reject** broken XML with an error. libexpat 2.8.1 is the comparison
reference. Expected results still come from the chosen XML/API profile:
agreement with another parser alone is not proof of correctness.

## 2. Your role

Follow one document through both the native caller and CPython. Start with
a valid file and a broken file. Record events, errors and memory before
measuring elapsed time. Reduce the biggest differences to small tests.

- Own the comparison scripts, fixture hashes and results. Pair with a developer
  on parser changes, native memory ownership and the CPython project files.
- Keep an untouched CPython build. Confirm which parser and accelerator the
  fork actually loads, then prove you can switch back.
- Bring timings, correctness results and open risks to the Friday review.
  A faster run with missing callbacks or tests cannot count as a win.

## 3. The one idea behind all the builds

Eiffel code has **contracts** (assertions): checks inside the code, like
"this loop must get closer to its end every round". A failed contract raises an exception.
Keep its trace and check how the runner or native boundary reports the failure.

The Eiffel regression suite runs in four configurations.

| | assertions **off** (checks removed) | assertions **on** (checks run) |
|---|---|---|
| **workbench** (`W_code`, debug-style) | fast to compile | fast to compile |
| **finalized** (`F_code`, optimised) | like a release | release + checks |

- The compiler is `ec`; `ec -finalize` makes a finalized build.
- ⚠️ **Trap:** `ec -finalize` throws the assertions away unless you also give
  `-keep`. So "assertions on + finalized" without `-keep` is secretly off (K2).
- Run correctness tests with assertions on and off. Measure the finalized
  `Production` DLL with assertions off for the native target. Keep the
  `Assertions` DLL and its timings separate.

The 21 October W3C run recorded 0 crashes with assertions off and 1,360 with
assertions on. That is historical evidence of defects exposed by contracts,
not the current result. The [28 October integrated run](../reports/latest-2026-10-28/README.md)
completed both modes without failures or errors, separating checked verdicts
from cases where either verdict is permitted.

## 4. The builds: which file makes which program

An `.ecf` file is a project file; a *target* inside it is one build of it.

| ECF file | Targets | Program, used for |
|---|---|---|
| `tests\xpact_tests.ecf` | `xpact_tests` (off), `xpact_tests_assertions` (on) | `xpact_tests.exe`: **the main test program** (`tests\xp_test_root.e`) |
| `benchmarks\xpact_benchmarks.ecf` | `xpact_benchmarks` (off), `…_assertions` (on) | `xpact_benchmarks.exe`: speed tests, and what the W3C runner calls (`--conformance-file FILE`) |
| `tests\xpact_native_library.ecf` | `xpact_native_library` (off), `…_assertions` (on) | `xpact.dll` / `xpact_assertions.dll`: **the C library** |
| `tests\xpact_native_runtime.ecf` | `…runtime` (on), `…_no_assertions` (off) | native runtime smoke test |
| `xpact.ecf` | `xpact` | `xpact.exe` command line tool (`--parse-file` only) |

Build output goes to `EIFGENs\` and `build\`; git ignores both.

## 5. What to run

Use PowerShell at the repository root. Start in an x64 MSVC developer shell or
load the compiler environment with `. .\scripts\import_msvc_environment.ps1`.

| Task | Where to start |
|---|---|
| Build production and checked DLLs | [Build and freeze both tiers](../docs/performance-parity.md#run-the-existing-comparison) |
| Compare the same native work | [C harness](../benchmarks/fair_speed/fair_speed.c) and [input generator](../benchmarks/fair_speed/gen_inputs.py) |
| Check behavior after each change | [Test matrix](../docs/test-matrix.md), [4,308 DLL cases](../tests/dotnet/XpactDllTests/README.md), [upstream C tests](../docs/libexpat-parity.md) |
| Check incremental input | [Chunk checksums](../docs/chunked-parse-crc.md) and [callbacks and positions](../docs/incremental-shim-audit.md) |
| Exercise a real consumer | [Build both CPython variants](../docs/drop-in-verification.md#cpython-replacement-plan) and run the ten XML modules and PubMed import |

Some scripts rebuild DLLs by default. Follow the linked no-rebuild options,
keep a fresh output directory per run and recheck all file hashes.

## 6. What the earlier trials tell us

The [2026 speed matrix](results/fair-speed-2026-11-10/README.md) showed large
differences by input shape and feed size. The [CPython trial](results/AlotOfTests-2026-10-28/10-python-xml-tests/README.md)
lost its C accelerator. These observations suggest useful experiments.
Reproduce them on the new builds before assigning a cause.

## 7. What you do next

Follow the [weekly schedule](PLAN.md#weekly-schedule). In weeks 1 and 2, get
a working stock CPython build and preserve the native baseline. In week 3,
switch the fork and check that removing its staged DLL in an isolated copy
makes the import fail. If it still succeeds, find the unintended backend.

## 8. How to investigate one change

1. Write down what should happen and why. Include invalid input.
2. Save the original command, fixture, exit status, build identity and trace.
3. Reproduce the difference in a small test. Trace state creation, failure,
   resets and cleanup. Keep one logical change per commit.
4. Repeat the test, affected suites and paired measurements. Check resource
   release independently from output and error codes.
5. Link the report from your [weekly note](notes/weekly/TEMPLATE.md).

## 9. Where things are

| File | What |
|---|---|
| [`CLAUDE.md`](../CLAUDE.md) | Your rules for reports, issues and pull requests |
| [`docs/xpact-student-introduction.md`](../docs/xpact-student-introduction.md) | The assignment: plan, task register |
| [PLAN.md](PLAN.md) | 2027 schedule and acceptance criteria |
| [baseline/BASELINE.md](baseline/BASELINE.md) | 2026 week 2 results, K1-K5 |
| [results/](results/README.md) | Evidence of test runs |
| [`reports/README.md`](../reports/README.md) | Every fix and task, with its report |
| `src\xp_parser.e` | Parser internals for guided profiling and changes |
| `tests\xp_test_root.e` | The main tests (you add tests here) |
| `tests\native\`, `tests\dotnet\` | Programs that test the DLL |

## 10. Words

| Word | Meaning |
|---|---|
| assertion / contract | A check written in the code; when it fails, possibly a bug |
| loop variant | A number that must go down every loop round; if not, assertions-on builds stop (#28, B03) |
| workbench / finalized | Debug-style build / optimised build |
| `-keep` | Keep assertions in a finalized build |
| lane / cell | One of the 4 build combinations in the matrix |
| ECF / target | Project file / one build defined in it |
| DLL | The C library (`xpact.dll`, `xpact_assertions.dll`) |
| callback / handler | Your code that the parser calls for each event |
| chunk | A piece of the input given to one `XML_Parse` call |
| final / non-final | "This is the last piece" or "more is coming" |
| well-formed / not-wf | Correct XML / broken XML (must be rejected) |
| regression test | A test that keeps a fixed bug from coming back |
| exit code | 0 = success, anything else = failure |
| A01…H06, K1…K5 | Task IDs from the guide / known problems from week 2 |
| stacked pull request | A pull request whose base is another open pull request's branch |
