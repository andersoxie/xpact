# Website roadmap

> 🌐 **XPact online:** [xpact.bsharp.se](https://xpact.bsharp.se/) · free [online XML validator](https://xpact.bsharp.se/validator/) · [docs](https://xpact.bsharp.se/docs/) · [W3C conformance and benchmarks](https://xpact.bsharp.se/benchmarks/) <!-- xpact-site-banner -->

[← website README](../README.md)

## Parser work from 11 January to 18 April 2027

The [14-week plan](../../student/PLAN.md) sets two goals on Windows x64.

- [Match native libexpat 2.8.1 performance](../../docs/performance-parity.md). Each of the 28 priority configurations must have a median time ratio of 1.00 or less (XPact / libexpat) in two independent sessions. Report the full 204 separately.
- [Switch a CPython v3.14.0 fork to XPact](../../docs/drop-in-verification.md). Verify both `pyexpat` and the ElementTree accelerator, compare the same XML tests and workloads, and demonstrate switching back. The earlier pilot had test failures and skipped accelerator checks.

## Website milestones

The seven phases come from [guide.txt](../guide.txt), section 6.

| Phase | Deliverable | Status | Evidence |
|---:|---|---|---|
| 1 | Run parser conformance and DLL smoke tests | ✅ | Both builds ran 2,585 W3C cases with 0 failures ([report](../../reports/latest-2026-10-28/README.md)). DLL smoke tests passed on 2026-11-02. |
| 2 | ASP.NET Core API can call XPact | ✅ | `Xpact.Api` + `Xpact.Worker` ([architecture](architecture.md)) |
| 3 | API test cases | ✅ | [Postman collection](../backend/requests/xpact-api.postman_collection.json), [.http file](../backend/requests/xpact-api.http), [initial xUnit checks](testing.md). The [23 November run](../README.md#previous-website-checks) passed all 56 backend tests. |
| 4 | React website with XML upload | ✅ | Validator page: paste, upload, drag and drop |
| 5 | Display parsing errors and results | ✅ | Verdict, code, message, line/column, error line marked, events |
| 6 | Documentation and benchmark pages | ✅ | Documentation, Benchmarks and the [four-way comparison](../../reports/four-way-2026-11-23/REPORT.md) |
| 7 | Public deployment and local security testing | ✅ | [Public site](https://xpact.bsharp.se/) and [local security checks](security.md) |

## Website follow-up

- [x] Publish the website ([#210](https://github.com/andersoxie/xpact/issues/210)). Use the [hosting checklist](docker.md#hosting-on-the-internet-safely) for subsequent deployments.
- [x] Run the [worker at Low integrity](security.md#protections) without privileges ([#299](https://github.com/andersoxie/xpact/issues/299)) and handle forwarded headers (#224).
- [x] ✅ Code-review findings 1-2 fixed ([#295](https://github.com/andersoxie/xpact/issues/295), [#297](https://github.com/andersoxie/xpact/issues/297)) ([security.md](security.md#findings-from-the-code-review-2026-11-11))
- [x] Open a GitHub issue for the entity-expansion finding: [#211](https://github.com/andersoxie/xpact/issues/211) ([report](../../reports/issue-0211/report.md))
- [ ] Recheck [entity-expansion timing](security.md#parser-findings-from-the-security-tests) for #211. The earlier build returned the expected error more slowly than Expat.
- [ ] Compare with Expat live: an optional second worker that runs the same document through `libexpat.dll` and shows both results side by side
- [ ] Namespaces option in the validator (`XML_ParserCreateNS`)

## Publishing the 2027 results

Retain the dated reports and show missing measurements and test failures alongside successful runs. Keep native timings, CPython results and website load tests separate.

The Benchmarks page uses the sources selected in [export-data.py](../scripts/export-data.py). The Comparison page uses [export-report.ps1](../scripts/export-report.ps1). Update the appropriate source, then [regenerate and check the site](development.md).
