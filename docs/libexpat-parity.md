# libexpat Parity Status

> 🌐 **XPact online:** [xpact.bsharp.se](https://xpact.bsharp.se/) · free [online XML validator](https://xpact.bsharp.se/validator/) · [docs](https://xpact.bsharp.se/docs/) · [W3C conformance and benchmarks](https://xpact.bsharp.se/benchmarks/) <!-- xpact-site-banner -->

Windows Phase 1 no longer uses a suite-wide expected failure for the upstream
libexpat adapter. The broad `*/*` row has been replaced by:

- `adapters/libexpat/expected-failures.tsv`: explicit red expected-failure
  patterns tied to upstream Expat 2.8.1 source files and `START_TEST(...)`
  names.
- `adapters/libexpat/parity.tsv`: green and red parity rows for the
  Windows-only native release scope.

The adapter expands those rows against an upstream Expat 2.8.1 checkout:

```powershell
.\scripts\run_libexpat_adapter.ps1 `
  -ExpatSourceDir C:\src\libexpat `
  -Mode Manifest
```

The current upstream manifest has 399 `START_TEST(...)` entries. The explicit
expected-failure patterns expand to 86 named upstream tests in the downloaded
R_2_8_1 sources used for this checkpoint. All 86 are C allocator
failure-injection rows that are recorded as expected failures for the Eiffel release
scope because Eiffel parser storage is not a caller-managed allocation
contract.

These are manifest/policy counts, not a claim that 399 tests passed or exactly
86 tests failed in a particular build. Native execution must be read from that
build's archived suite log. The runner checks individual failure names,
rejects unexpected failures and incomplete runs, and rejects an all-pass run
when expected failures are configured. It does not yet detect an individual
unexpected pass in a mixed failing run; see [the adapter gate](../adapters/libexpat/README.md).

## Green Rows

The Windows release has green evidence for:

- loading the Eiffel-backed `xpact.dll` through the public `include/xpact.h`
  ABI;
- `XML_Parse` reaching the Eiffel parser;
- native C callbacks through the Windows MSVC DLL benchmark;
- basic entity, attribute, duplicate-attribute, empty-document, and
  `XML_GetBuffer` / `XML_ParseBuffer` coverage in the Eiffel/native bridge
  path;
- Expat-compatible line, column, and byte index/count reporting after complete
  parses and parse errors;
- non-final native `XML_Parse` chunks accumulated in Eiffel until the final
  chunk, covering upstream single-byte feed helpers for supported syntax;
- native callback forwarding for Eiffel-tokenized comments, processing
  instructions, and CDATA section boundaries;
- handler-time line and column positions during start/end element callbacks;
- handler-time byte index/count and `XML_GetInputContext` windows during
  character-data callbacks;
- default-handler delivery for raw processing-instruction, comment, and CDATA
  section tokens in the Eiffel-backed Windows DLL path;
- doctype start/end callbacks and default-handler replay for public/system
  identifiers;
- internal-subset default-handler whitespace for handled DTD declarations;
- `XML_AttlistDeclHandler` callbacks for ATTLIST enumeration, NOTATION, CDATA,
  and default-value declarations;
- ATTLIST default-attribute merging, first-declaration-wins behavior,
  explicit-attribute counts, and ID attribute indexes for the covered native
  callback path;
- namespace-like default attributes such as `xmlns:e` are kept as ordinary
  attributes when namespace mode is not enabled;
- `XML_SetElementDeclHandler` callbacks with freeable `XML_Content` content
  models for simple and nested sequence/choice/name quantifier declarations;
- `XML_SetNotationDeclHandler` callbacks for `SYSTEM` notation declarations
  and `PUBLIC` notation declarations without system identifiers;
- XML public identifier validation for doctype `PUBLIC` IDs, including
  `XML_ERROR_PUBLICID` mapping through the native C ABI;
- malformed doctype diagnostics for invalid names, malformed UTF-8 byte
  sequences, prefix-conv internal-subset syntax, missing `PUBLIC`/`SYSTEM`
  literals, extra external identifier content, and document-level end tags
  after short doctypes.
- entity declaration callbacks and external general entity callback delegation
  for the native general-entity support path.
- synchronous internal entity replacement text that contributes nested markup
  in content, including the upstream `test_misc_sync_entity_tolerated` shape.
- callback-time `XML_GetInputContext` and `XML_GetCurrentByteCount` values for
  character data emitted from internal entity references, covering upstream
  `test_misc_expected_event_ptr_issue_980`.
- `XML_ERROR_ASYNC_ENTITY` detection for internal parsed entities whose markup
  crosses entity boundaries, covering upstream
  `test_misc_async_entity_rejected`.
- `XML_GetFeatureList` size feature entries for `XML_Char` and `XML_LChar`,
  covering upstream `test_misc_features`.
- Eiffel-owned hash-salt setter contract checks, including null-argument
  rejection, successful repeated pre-parse calls, post-parse rejection, and
  collision-heavy document parsing through the native ABI.
- Eiffel-owned explicit encoding state for `XML_SetEncoding`, covering
  pre-parse UTF-8 configuration, mid-parse change rejection, post-parse unset,
  and unsupported explicit encoding names mapping to
  `XML_ERROR_UNKNOWN_ENCODING`.
- unknown/custom encoding declarations now pass through the public
  `XML_SetUnknownEncodingHandler` contract at the native boundary: Eiffel uses
  the handler map to decode into UTF-8 before tokenization, validates invalid
  map entries, runs converter callbacks, preserves primary and external-child
  handler user data, and maps handler/converter failures to the expected
  `XML_ERROR_UNKNOWN_ENCODING` or `XML_ERROR_INVALID_TOKEN` diagnostics.
- unloaded external general entities are skipped in the Windows native bridge
  when no external entity handler is registered, with
  `XML_SkippedEntityHandler` callback delivery.
- `XML_ExternalEntityParserCreate` accepts a null context, creates
  Eiffel-backed child parsers, and frees those child parsers through the native
  ABI.
- loaded external parsed entity fragments are parsed by Eiffel child parsers
  that inherit element, character-data, and CDATA callbacks from the parent
  parser, covering the upstream `test_ext_entity_good_cdata` shape.
- external entity reference handler arguments now follow Expat's null-argument
  fallback to the public C `XML_Parser` pointer in the Windows native bridge.
- XML declaration parsing is owned by `XP_PARSER`, emits
  `XML_SetXmlDeclHandler` callbacks through the Windows DLL, and maps malformed
  or misplaced declarations to `XML_ERROR_XML_DECL` and
  `XML_ERROR_MISPLACED_XML_PI`.
- the upstream `test_user_parameters` shape now passes through the Windows DLL
  smoke: parser-as-handler-argument callbacks, XML declaration callbacks,
  external subset loading, comments, and skipped entities all receive the
  expected public C parser argument.
- the upstream `test_ext_entity_ref_parameter` shape now passes through the
  Windows DLL smoke for both explicit `XML_SetExternalEntityRefHandlerArg`
  values and the `NULL` fallback to the parser.
- undeclared general entities are skipped or rejected according to Expat's
  external-subset and standalone rules for the covered
  `test_wfc_undeclared_entity_*` cases.
- `XML_NotStandaloneHandler`,
  `XML_PARAM_ENTITY_PARSING_UNLESS_STANDALONE`, and the covered
  `XML_UseForeignDTD` cases now pass through the Windows DLL smoke, including
  late-setting rejection, foreign DTD plus internal subset handling, and empty
  foreign DTD undefined-entity rejection.
- parser-create allocator failure/success edges for `XML_ParserCreate_MM`,
  external DTD subset child parsing, external parameter entity
  not-standalone rejection, and invalid tags inside DTD parameter entity
  children now pass through the Windows DLL smoke.
- recursive external parameter entities, undefined external parameter entity
  skipping, DTD stop-after-undefined-parameter-entity behavior, and UTF-8 BOM
  consumption before external subset tokenization now pass through the Windows
  DLL smoke.
- the upstream `test_external_entity_values` shape now passes through the
  Windows DLL smoke, including child text-declaration diagnostics,
  unterminated literal errors, partial UTF-8 tails, BOM-prefixed ATTLIST
  content, and recursive parameter entity context.
- the upstream `test_ext_entity_trailing_*` shapes now pass through the Windows
  DLL smoke: trailing CR and right-square-bracket character data are delivered,
  while incomplete external parsed entity fragments report
  `XML_ERROR_ASYNC_ENTITY`.
- the upstream `test_ext_entity_invalid_parse` shape now passes through the
  Windows DLL smoke: bare external markup reports `XML_ERROR_UNCLOSED_TOKEN`,
  and incomplete UTF-8 in tag-name or character-data positions reports
  `XML_ERROR_PARTIAL_CHAR`.
- the upstream `test_ext_entity_set_*` and `test_ext_entity_bad_encoding*`
  shapes now pass through the Windows DLL smoke: external text declarations can
  use encoding-only form when `XML_SetEncoding` supplies UTF-8, BOM-prefixed
  external input is consumed, and unsupported explicit child encodings map to
  `XML_ERROR_UNKNOWN_ENCODING`.
- UTF-16 byte input is decoded in the Eiffel native parser boundary before the
  existing UTF-8 tokenizer runs. The Windows DLL smoke covers UTF-16BE/LE BOM
  detection, no-BOM UTF-16LE detection, explicit `UTF-16LE` parser creation,
  BMP and surrogate-pair character data, CDATA, malformed surrogate rejection,
  incorrect `encoding='utf-16'` declarations in UTF-8 input, and decoded
  non-ASCII attribute names.
- explicit ISO-8859-1 and UTF-16 external parsed entity child inputs now pass
  through the Eiffel native decoder, including UTF-16-looking BOM bytes under
  Latin-1, explicit endian overrides, invalid no-signal UTF-16-looking bytes,
  and the not-quite UTF-8 BOM character-data case.
- DTD conditional `IGNORE` sections and UTF-16 DTD diagnostics now pass through
  the Eiffel subset parser for the covered upstream UTF-16 cases: conditional
  ignore default text, parameter entity declaration callbacks, invalid ATTLIST
  default keywords, and invalid internal-subset content.
- malformed UTF-16 CDATA prefixes now map to the same
  `XML_ERROR_UNCLOSED_TOKEN`, `XML_ERROR_UNCLOSED_CDATA_SECTION`, and
  `XML_ERROR_PARTIAL_CHAR` diagnostics as upstream Expat's bad CDATA matrix.
- the upstream `test_misc_no_infinite_loop_issue_1161` external-DTD regression
  now passes through the Windows DLL smoke by propagating the nested external
  parameter entity failure to the parent as `XML_ERROR_EXTERNAL_ENTITY_HANDLING`.
- the upstream `test_renter_loop_finite_content` external parsed-entity
  regression now passes through the Windows DLL smoke; child parsers import the
  parent DTD entity context before expanding nested internal entities.
- the upstream `test_entity_public_utf16_*` cases now pass through the Windows
  DLL smoke; UTF-16BE/LE external parameter entity child parsers merge parsed
  general entity declarations back into the parent DTD context.
- callback stop/abort state now reaches the Eiffel parser loop from the native
  ABI. The covered upstream stop rows include character-data abort/suspend,
  repeated stop calls, CDATA abort/suspend, XML declaration suspension, XML
  declaration abort inside external entity child parsers, line-feed epilog
  abort/suspend, empty-element abort/suspend, and the misc stop/resume
  no-crash and unstarted-stop rejection cases.
- namespace parsing now passes through the Eiffel-owned tokenizer and bridge,
  including namespace declaration callbacks, expanded names, return triplets,
  defaulted namespace attributes from DTD ATTLIST declarations, reserved prefix
  and namespace URI diagnostics, unbound-prefix diagnostics, long prefixes, and
  namespace-aware DOCTYPE/root-name matching.
- billion-laughs attack-protection setters now enforce public ABI contracts
  for null parsers, child parsers, NaN, and lower-bound amplification values;
  Eiffel native parse state also rejects covered external-entity input when the
  configured amplification threshold is reached.
- the upstream misc attribute lifetime/leak regression row passes through the
  Eiffel-backed native bridge adapter.
- default-handler epilog aborts and `XML_DefaultCurrent` replay now pass the
  upstream rows, including raw carriage-return epilog stops and DTD/internal
  entity default-token chunking.
- `XML_ResumeParser` now re-enters the Eiffel parse path with callback replay
  suppression. This covers retained syntax errors, repeated resumable stops,
  subordinate external-parameter suspension rejection, internal/parameter
  entity resume, and nested entity comment/character-data suspension rows.
- non-final prefix parsing now emits complete Eiffel-tokenized callbacks before
  `isFinal` when the prefix contains complete markup, while preserving final
  replay suppression. This covers the upstream issue-629 internal-entity
  suspension regression and external XML-declaration suspension/error rows.
- upstream SipHash self/spec rows pass through the adapter build; they are
  upstream internal self-tests rather than Eiffel parser behavior.
- `XML_SetReparseDeferralEnabled` now rejects null parser handles like
  libexpat. Eiffel-owned non-final parsing also applies reparse deferral to
  incomplete large tokens, inherited external parameter-entity child parsers,
  and on-the-fly deferral disabling.
- Expat's large start-tag reparse/buffer heuristic rows now pass through the
  Windows DLL adapter: deferred callbacks are released within the buffer
  ceiling, and varying multi-megabyte buffer-fill patterns stay inside the
  upstream parse-attempt scan limits.
- upstream accounting precision now passes through the native adapter:
  direct input bytes, external child parser bytes, predefined/internal entity
  expansion, conditional-section parameter entities, BOM-prefixed external
  DTD fragments, and text-declaration external parameter values are reflected
  by the Windows Eiffel-backed accounting hooks.

## Red Rows

The remaining red rows are allocator-injection rows, not a suite-wide failure:

- C allocator hook failure-injection tests, which are expected to fail for the current
  Eiffel release scope because they exercise libexpat's manual allocation
  contract rather than Eiffel-owned parser storage.

## Native Suite

The upstream native C suite now configures, builds, links, and launches against
the Windows Eiffel-backed `xpact.dll` through `adapters/libexpat`. The run log is
written to `libexpat-native-suite.log` beside the manifest expansion and printed
in Jenkins. Only a completed run whose observed failures all match the expected
patterns is accepted. An expanded expected-failure list alone does not establish
that a failed run is expected.

Jenkins builds 67 and 68 crashed with an access violation before completing the
suite. Diagnostic sequences implicated minicheck's `longjmp` from failing C
callbacks across active Eiffel frames. The Windows adapter now runs each named
test in a fresh process and exits that child immediately on an assertion.
Passing tests still exercise all 12 chunk-size/deferral combinations; failing
tests stop at their first failure. Timeouts and actual child crashes remain
fatal suite results, and cancellation releases the active child through a
Windows job.

With the Jenkins workspace library, `test_invalid_foreign_dtd` followed by
`test_attributes` now completes with one assertion failure and one pass instead
of corrupting the following test's GC state. A 399-test diagnostic sweep with a
deliberately short five-second child limit completed in 87 seconds: 267 passed,
121 reported assertions, and 11 timed out, with no process exceptions. That
short limit is diagnostic evidence, not the configured 120-second release gate.

The 2026-10-24 full release-gate run against the rebuilt Windows DLL completed
all 399 tests in 380.9 seconds: 361 passed and 38 reported allocator-injection
assertions covered by the existing expected-failure patterns. There were no
unlisted failures, child crashes, or timeouts. The Windows PowerShell 5.1 adapter
validated the completed summary and returned exit code 0. The expected-failure
list and the 120-second child / 1800-second suite limits were unchanged.

The native parser keeps its objects strongly rooted until the C handle is freed.
Content models use one caller-owned allocation, including their name strings.
Incremental parsing now preserves partial encoded characters, external-child
declarations, literal default output, and callback positions across replay. A
completed DTD can be reused when its callbacks are unobserved; source comparison,
policy changes, reset, errors, and final completion control cache invalidation.
External-child replay retains detached declaration deltas and releases them at
terminal completion or reset.

Additional verification for that source cohort passed all four Eiffel test
matrix cells (52 tests each), production and assertion DLL C smoke suites,
Windows public/bridge ABI smokes, and both W3C finalized builds (1,727 applicable
cases each, zero failures/errors). The adapter's 13 Python regressions and the
W3C runner's 28 Python regressions also passed.
