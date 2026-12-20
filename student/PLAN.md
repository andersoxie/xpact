# xpact · 14-week plan

> 🌐 **XPact online:** [xpact.bsharp.se](https://xpact.bsharp.se/) · free [online XML validator](https://xpact.bsharp.se/validator/) · [docs](https://xpact.bsharp.se/docs/) · [W3C conformance and benchmarks](https://xpact.bsharp.se/benchmarks/) <!-- xpact-site-banner -->

**Monday 11 January to Sunday 18 April 2027**

Final review and handover on **Friday 16 April**. All weeks are planned. The
[2026 plan](PLAN-2026.md) and [handover](CONTINUE-HERE-2026.md) retain their original results.

Can xpact match native libexpat on the same work, and can CPython switch to
xpact without losing XML functionality? We will start both investigations in
week 1 so that failures in a real consumer can guide the optimizations.

| Question | What counts as success |
|---|---|
| [Native speed](../docs/performance-parity.md) | On Windows x64, the finalized EiffelStudio production DLL takes at most the median time per document of native libexpat 2.8.1 Release **on every one of 28 priority configurations in two independent sessions**. Report the wider 204 separately. |
| [Application integration](../docs/drop-in-verification.md) | A reproducible CPython v3.14.0 fork switches both XML extensions, proves xpact and accelerated ElementTree run, passes the stock XML checks without lost coverage, reproduces the real import and switches back. |
| [Correctness and resources](../docs/test-matrix.md) | Verify both assertion modes, distinguish verdicts from events and positions, and check cleanup separately. Block a change on new unexplained failures, crashes, leaks, invalid timings or silently missing tests. |

See the [project roadmap](../docs/Xpact-future-plan.md) for scope and decision rules.
Start with the [first session](CONTINUE-HERE.md). Use the [assignment guide](../docs/xpact-student-introduction.md)
for terminology, task IDs and review responsibilities.

## Weekly schedule

Each week runs Monday through Sunday. Bring the evidence in the last column to
the Friday review. If a hypothesis fails, keep the negative result and use the
profile to choose the next experiment.

The week 11 stress run is diagnostic. To claim full-matrix parity, repeat
all 204 cases in both qualifying sessions in weeks 12 and 13. Otherwise
limit the decision to the 28 priority cases and label the wider results accordingly.

| Week | Native performance | CPython fork | Evidence for review |
|---|---|---|---|
| **1** · 11–17 Jan<br>Pin the builds | Build and hash both xpact DLLs and native libexpat 2.8.1. Capture machine, compiler, flags and GC settings. | Fork CPython v3.14.0 at the pinned commit. Keep a clean stock tree and a separate experimental tree. | Build manifest and a successful stock XML smoke test. |
| **2** · 18–24 Jan<br>Establish baselines | Freeze inputs and expected events. Check every iteration, save raw rounds and reject a deliberately failed parse. Run the 28 priority cases and inventory all 204. | Run the ten stock XML test modules. Pin the application fixture, expected records and output digest. | Raw native and stock logs, skips, memory and pilot timings. Record every blocked row. |
| **3** · 25–31 Jan<br>Switch the parser | Profile a slow whole document and a 4 KiB feed with callbacks on and off. Rank costs by time and work counts. | Make the Expat selection reversible in both Windows extension projects. Check imports, loaded DLL identity and the accelerator. | Build patch and load traces. A missing xpact DLL must fail the replacement smoke test. |
| **4** · 1–7 Feb<br>Map the gaps | Measure N, 2N and 4N inputs for scans, copies, retained bytes and callback transitions. Pick the first bottleneck. | Run the same XML suite on the fork. Reduce errors, event splits, missing features and new skips to fixtures. | Per-test comparison, minimal reproducers and an ordered fix list. |
| **5** · 8–14 Feb<br>Reduce repeated work | Test one profiled change to start tags, name validation or attributes. Include a text-heavy control. | Fix or isolate the highest-impact consumer failure. Compare malformed input and locations with stock. | One reviewed change or a rejected experiment with paired measurements and regression tests. |
| **6** · 15–21 Feb<br>Check streaming | Trace replay and decoder work for UTF-8, UTF-16 and Latin-1. Retest small feeds, split characters and whole input. | Exercise incremental feeds, errors, close and a fresh parse. Compare events and exception details. | Scaling plot, failing byte sequence if any and repeatable recovery checks. |
| **7** · 22–28 Feb<br>Review progress | Repeat the priority set on the same host. Review the worst ratios, peak memory and progress by workload. | Rebuild from the patch and rerun the ten modules. Show which failures disappeared or changed. | Midpoint report and a decision on the next bottleneck or integration blocker. |
| **8** · 1–7 Mar<br>Reduce callback cost | Profile conversion and allocation at the C/Eiffel boundary. Test buffer reuse only where lifetime is clear. | Check text, namespaces, DTD handling and callbacks that raise. Trace free after error and repeated parser creation. | Before/after timings plus independent event, lifetime and leak evidence. |
| **9** · 8–14 Mar<br>Run a real import | Measure the same bounded real XML input through the native API and identify any remaining dominant cost. | Run the pinned PubMed extract through accelerated ElementTree on both builds. Check ordered IDs and titles before timing. | Output digest, record count, wall time and peak memory for each build. |
| **10** · 15–21 Mar<br>Automate checks | Automate row completeness, digest and regression checks. Keep noisy timing jobs on an idle host. | Replace the Jenkins placeholder with isolated builds and tests. Exercise stock failure, a missing DLL and a forced test failure. | A clean run and negative controls that exit unsuccessfully and retain their logs. |
| **11** · 22–28 Mar<br>Stress the candidate | Run all 204 configurations, the four Eiffel modes, native suite, W3C, chunk and .NET comparisons. Investigate outliers. | Repeat success, failure and recovery in long-lived processes. Check independent worker calls, cleanup and shutdown. | Full results with known differences, timeouts, memory trends and unresolved risks. |
| **12** · 29 Mar–4 Apr<br>Freeze and measure | Freeze candidate hashes after reviewed fixes. Run the first qualifying session with every priority row and refresh affected stress rows. | Repeat the stock and fork suites and real import on the frozen binaries. Exercise the switch back to stock. | Session A, test deltas, exact patch and rollback log. |
| **13** · 5–11 Apr<br>Reproduce results | Run session B independently on the same host and binaries. Investigate variance. Restart qualification if the candidate changes. | Have a second person reproduce the builds from clean sources, verify the loaded modules and compare output. | Two session tables, independent build notes and a draft decision with all gaps. |
| **14** · 12–18 Apr<br>Demonstrate and hand over | Show one win and the largest remaining gap. Report rows at parity, misses, invalid results and peak memory. | Demonstrate stock, xpact and restored stock with identical input. Hand over the patch and instructions. | Final report, reproducible demonstration and ranked follow-up work by Friday 16 April. |

## Review decisions

- **22 January, baseline.** Agree the complete workload list and freeze the comparison
  method before changing code. Repair a failing stock setup first. Keep native work moving independently.
- **5 February, feasibility.** Require the fork to prove which parser it loaded.
  If linking or accelerator loading fails, make the smallest reproducer the first
  integration task. A Python fallback cannot qualify the fork.
- **26 February, midpoint.** Compare all 28 ratios and stock test deltas with week 2.
  If the leading change cannot close the gap, prioritize the largest measured cost
  and record the forecast. Keep the original target and denominators.
- **26 March, candidate.** Freeze only after reviewing regressions and resource
  use. Carry unresolved limitations into the decision even when a timing improves.
- **16 April, handover.** Give separate verdicts for priority speed, the full
  matrix and CPython. Include a working switch-back demonstration or the exact
  blocker, a reproducible case and the next experiment.

## Keeping the evidence

Use the [weekly template](notes/weekly/TEMPLATE.md) in `notes/weekly/2027/week-NN.md`
and the [Friday milestones](github/milestones-2027.json) for reviews. Record status
as planned, in progress, blocked or verified with a link to the run. Keep dated
measurement bundles under [results](results/README.md) and one focused change per
commit with its tests and [issue report](../reports/README.md). Never overwrite
a baseline when a run fails or a binary changes. Include the fork commit and
patch, build commands, logs, loaded paths and hashes, inputs, raw samples,
exceptions, skips, cleanup evidence and reproduction instructions in the handover.
