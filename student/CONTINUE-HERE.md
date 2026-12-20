# Start the January 2027 work

> 🌐 **XPact online:** [xpact.bsharp.se](https://xpact.bsharp.se/) · free [online XML validator](https://xpact.bsharp.se/validator/) · [docs](https://xpact.bsharp.se/docs/) · [W3C conformance and benchmarks](https://xpact.bsharp.se/benchmarks/) <!-- xpact-site-banner -->

The [14-week plan](PLAN.md) starts **Monday 11 January**. The first review is
Friday 15 January. This checkout contains earlier measurements and CPython
experiments. Neither target has a new qualifying result yet.

## First session

1. From the repository root, record `git status --short --branch` and
   `git rev-parse HEAD`. Record any local patch alongside the revision.
   Keep the reference build and candidate in separate output directories.
2. Check the [Windows build prerequisites](../docs/platform-builds.md). Build the
   production and assertion DLLs. Record both hashes, compiler versions and GC
   settings. Exercise one valid and one malformed input in each mode.
3. Follow the [native comparison guide](../docs/performance-parity.md) to prepare
   libexpat 2.8.1 Release and the C harness. Verify an accepted document with
   callbacks before starting the matrix. Keep one fresh results file per build and run.
4. Follow the [CPython guide](../docs/drop-in-verification.md) to pin the two
   source trees. Record the stock interpreter, bundled Expat version, extension
   paths and test outcomes before changing the build.
5. Copy the [review template](notes/weekly/TEMPLATE.md) to
   `notes/weekly/2027/week-01.md`. Link the build manifest, stock smoke log
   and any missing prerequisites. Use [the schedule](PLAN.md#weekly-schedule)
   for the next deliverables.

## Evidence to read first

- [2026 native measurements](results/fair-speed-2026-11-10/README.md) show how much
  chunk size, XML content and callbacks affect the gap.
- [CPython pilot](results/AlotOfTests-2026-10-28/10-python-xml-tests/README.md)
  and [November log](results/AlotOfTests-2026-11-08/console/10-xpact.txt) show
  why a successful import alone is insufficient.
- [2026 handover](CONTINUE-HERE-2026.md) and [earlier plan](PLAN-2026.md)
  preserve the previous student's branch instructions, deadlines and open questions.
