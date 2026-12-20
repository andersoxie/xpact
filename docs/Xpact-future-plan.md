# xpact roadmap · 11 January to 18 April 2027

> 🌐 **XPact online:** [xpact.bsharp.se](https://xpact.bsharp.se/) · free [online XML validator](https://xpact.bsharp.se/validator/) · [docs](https://xpact.bsharp.se/docs/) · [W3C conformance and benchmarks](https://xpact.bsharp.se/benchmarks/) <!-- xpact-site-banner -->

**The next 14 weeks focus on native libexpat speed and a working CPython fork.**
The [weekly plan](../student/PLAN.md) assigns both tracks a deliverable every Friday.
The final demonstration is on **16 April**.

## Where we start

| Question | Existing evidence | What it leaves open |
|---|---|---|
| How much faster must xpact get? | The [10 November Windows run](../student/results/fair-speed-2026-11-10/results.tsv) measured a median time ratio of **18.16×** across 200 completed pairs. Four Latin-1 cases timed out. | [Checkpoint work on a separate branch](https://github.com/andersoxie/xpact/blob/9e97bc194750f28e5ec5dceae481ae879ef00209/README.md#latin-1-checkpoints) improved selected cases. A fresh comparison on a single build is due in week 2. |
| Can a familiar application switch? | An [October trial](../student/results/AlotOfTests-2026-10-28/10-python-xml-tests/README.md) linked CPython’s `pyexpat` to xpact. Accelerated ElementTree failed to load. The [November log](../student/results/AlotOfTests-2026-11-08/console/10-xpact.txt) records 34 failures, two errors and 43 skips in 976 tests. | A clean build must exercise both native extensions, preserve test coverage and show the same application output. |

Use native **libexpat 2.8.1 Release** for the single-threaded Windows x64 speed
comparison. Use **stock CPython v3.14.0** with its own bundled Expat for the
application control. The separate Eiffel parser Xpact-core and the
[dual catalog](dual-catalog-lane.md) help isolate compiler and parser costs.
Their timings cannot answer how long a C application waits for the DLL.

## What to build

1. **A repeatable comparison.** Freeze inputs, toolchains and binaries. Make the
   harness reject failed parses, missing samples and changed output. Profile
   scans, copies, allocations and callback traffic. Keep each change small
   enough to measure and revert independently. Follow the
   [native timing protocol](performance-parity.md).
2. **A reversible integration.** Keep stock and modified CPython builds side by
   side. Switch the Windows XML extension projects through a build option.
   Demonstrate the same ElementTree import of 53 PubMed records on each build.
   Capture the loaded modules and compare IDs, titles, runtime and memory.
   Restore the stock backend and repeat. Follow the
   [fork and verification guide](drop-in-verification.md#cpython-replacement-plan).
3. **A reproducible decision.** Keep one [weekly record](../student/notes/weekly/TEMPLATE.md)
   with raw results. Hand over the build patch, regression fixtures, scripts,
   test reports, run instructions and remaining work. An independent reviewer
   should be able to repeat the comparison from clean sources.

## What we can claim in April

| Claim | Evidence required |
|---|---|
| Speed parity on the priority workloads | For each of the 28 fixed input, feed and callback combinations, xpact’s median time per document is at most libexpat’s in each of two independent sessions. |
| Speed parity across the matrix | Meet the same rule for all 204 combinations. Report timeouts, missing results and slower cases explicitly. |
| CPython integration at [level L3](drop-in-verification.md#compatibility-levels) | Both backends pass the same ten test modules with no lost coverage. The accelerator and DLL identity checks, real import and rollback all succeed. |

Review correctness and resource use [across the affected interfaces](test-matrix.md)
before accepting a speed improvement. If a target is missed, report the exact
coverage, remaining gap and next experiment. A working fork still has value if
xpact is slower, and native parity alone says nothing about CPython compatibility.

The [earlier strategy](Xpact-future-plan-2026.md)
also covers market research, AI features and wider adoption. Those ideas stay
in the backlog. A general drop-in release, Linux packaging and a change of
production assertion policy each need their own decision.
