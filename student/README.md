# Student workspace · January–April 2027

> 🌐 **XPact online:** [xpact.bsharp.se](https://xpact.bsharp.se/) · free [online XML validator](https://xpact.bsharp.se/validator/) · [docs](https://xpact.bsharp.se/docs/) · [W3C conformance and benchmarks](https://xpact.bsharp.se/benchmarks/) <!-- xpact-site-banner -->

**Can xpact match native libexpat and run CPython’s XML stack?** The
[14-week plan](PLAN.md) starts Monday 11 January. Begin with the
[first session](CONTINUE-HERE.md) and review the evidence every Friday
through 16 April.

| I need to… | Read |
|---|---|
| Understand the assignment | [Introduction](../docs/xpact-student-introduction.md) or [Word guide](../docs/xpact-student-introduction.docx), [project in plain words](GUIDE.md) |
| Plan this week | [Schedule](PLAN.md#weekly-schedule), [review dates](github/milestones-2027.json), [weekly template](notes/weekly/TEMPLATE.md) |
| Build and measure | [Platform setup](../docs/platform-builds.md), [native timing protocol](../docs/performance-parity.md), [test matrix](../docs/test-matrix.md) |
| Switch the application | [CPython fork and rollback](../docs/drop-in-verification.md#cpython-replacement-plan), [PubMed import](../docs/drop-in-verification.md#elementtree-application-workload) |
| Record a result or fix | [Results index](results/README.md), [fix reports](../reports/README.md), [versioning](VERSIONING.md) |

For the wider context, see the [knowledge map](../docs/PROJECT-KNOWLEDGE.md),
[2026 overview](../docs/Comprehensive-Overview-Summary-of-the-Project.md)
and [decision log](../docs/decision-log.md).

## 2026 work and evidence

The earlier assignment has its own [plan](PLAN-2026.md), [handover](CONTINUE-HERE-2026.md),
[baseline](baseline/BASELINE.md), [weekly notes](notes/weekly/), [final report](report/README.md)
and [GitHub history](github/README.md). Historical paths and branch examples
below describe that workspace. Use the actual build host and checkout for
2027 measurements.

## Tools on this PC (2026-10-31)

| Tool | Where | Note |
|---|---|---|
| Python 3.14.0 | `%LOCALAPPDATA%\Programs\Python\Python314\python.exe` | On `PATH` as `python`; the project needs 3.11 or newer ([#113](../reports/issue-0113/report.md)) |
| GitHub CLI 2.102 | `%LOCALAPPDATA%\Programs\GitHubCLI\bin\gh.exe` | On `PATH`, logged in as `CodTanium` |
| EiffelStudio 25.12, Visual Studio 18 (MSVC 14.51) | standard install paths | `ec` is on `PATH`; load MSVC with `. .\scripts\import_msvc_environment.ps1` |

`tools/fix.ps1` works in **Windows PowerShell 5.1** for `start` and `finish` when it is run
plainly. Two things still stop it: adding `2>&1` (git's normal messages on stderr then count as
errors), and a pull request title with `""` in it (5.1 splits the argument). In those cases do the
step by hand, as described in [VERSIONING.md](VERSIONING.md#fixps1-in-windows-powershell-51).

## Layout

| Path | What goes there |
|---|---|
| [`GUIDE.md`](GUIDE.md) | The project in plain words (written 2026-10-21 as `guide.txt`, updated) |
| [`PLAN.md`](PLAN.md) | Live plan and status |
| [`VERSIONING.md`](VERSIONING.md) | How every fix is made: issue, branch, report, pull request, merge commit, revert |
| [`tools/fix.ps1`](tools/fix.ps1) | Runs and checks those steps (`start`, `finish`, `merge`, `revert`, `status`); base `incremental-test`, refuses `main` (#318) |
| [`git/commit-template.txt`](git/commit-template.txt) | Commit message template (asks for `Refs #<issue>`) |
| [`history/`](history/) | Weeks 1–2 before this repository: error reports, build fix notes, the old fixes as patches |
| [`baseline/`](baseline/) | The 2026 week 2 assertions-enabled baseline: script, event trace, logs, BASELINE.md |
| [`results/`](results/) | Evidence for task work that is **not** a code fix: investigations, orientation notes, measurements, test runs |
| [`notes/weekly/`](notes/weekly/) | Half-page weekly notes, one file per week; other notes in [`notes/`](notes/), e.g. the [tests chosen on 2026-10-21](notes/next-tests-2026-10-21.txt) |
| [`report/`](report/) | The 2026 university report, demonstration notes and handover guide |
| [`github/`](github/) | Labels, milestones and issue drafts, plus `setup-github.ps1`, which creates them on GitHub |

Outside this folder:

| Path | What it is |
|---|---|
| [`../reports/`](../reports/) | **One folder per fix**, `reports/issue-NNNN/` (report with verification, logs), indexed in `reports/README.md`; dated error reports in `reports/error-reports/` |
| `.github/ISSUE_TEMPLATE/` | "Task" and "Finding" forms for new issues |
| `.github/pull_request_template.md` | The checklist for pull requests opened by hand (`fix.ps1 finish` writes its own) |
| `.github/workflows/python-harness.yml` | Runs the Python harness tests on every pull request (no Eiffel needed) |

## Branches used in 2026

| Branch | Purpose |
|---|---|
| `main` | The teacher's code. Never commit to it directly. |
| `incremental-test` | Student work branch from 2026-11-08 (contains all of `student-Mass`). Fixes land here as one merge commit per pull request (never squash, since 2026-11-10). |
| `student-Mass` | Earlier integration branch (until 2026-11-08); fully contained in `incremental-test`, deleted 2026-11-10. |
| `fix/<issue>-<name>` | One short-lived branch per issue, e.g. `fix/7-msvc-c-backend`, made by `fix.ps1 start` from the latest `incremental-test` and deleted by `fix.ps1 merge` |

## Working on one issue

Keep one logical change per commit. Record the expected result and the exact
command before changing code. Save the observed failure, regression test,
before/after measurements and rollback instructions in the issue report.
Verify the result again on the revision you hand over. Record the CPython
patch against its own source revision. The earlier branch helper and merge
conventions are documented in [VERSIONING.md](VERSIONING.md).

## What every result must record

From the guide, "One issue at a time": for each result keep

- the input or its hash,
- the source revision (`git rev-parse HEAD`) and any uncommitted changes,
- compiler and assertion settings, callback configuration and chunk sizes,
- expected and actual outcome,
- the exact command and its exit status.

Keep confirmed observations separate from possible explanations. A green
manifest or a count of test definitions is not evidence that the tests passed.

## Logs in git

The repository's `.gitignore` excludes `*.log`. An exception lets `.log` files
under `student/` be committed, because they are the evidence. Build output
(`EIFGENs/`, `build/`, `*.exe`) is still ignored everywhere.
