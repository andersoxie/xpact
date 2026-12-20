# Measuring xpact against native libexpat

> 🌐 **XPact online:** [xpact.bsharp.se](https://xpact.bsharp.se/) · free [online XML validator](https://xpact.bsharp.se/validator/) · [docs](https://xpact.bsharp.se/docs/) · [W3C conformance and benchmarks](https://xpact.bsharp.se/benchmarks/) <!-- xpact-site-banner -->

The [14-week plan](../student/PLAN.md) asks how long a C caller waits for one
XML document. Compare the EiffelStudio **Production** DLL (finalized, assertions
off, normal GC) with **libexpat 2.8.1 Release** on the same idle Windows x64
host, one thread at a time. The [C harness](../benchmarks/fair_speed/fair_speed.c)
times parser creation, handler setup, every `XML_Parse` call and parser release.
File reads, DLL loading and process startup are outside the timer.

## What counts as parity

For each input, chunk size and callback setting, compute
**R = median xpact ms/document ÷ median libexpat ms/document**. A ratio of 2.0
means xpact takes twice as long. Compare unrounded values.

| Scope | Cases | Decision |
|---|---:|---|
| Priority | 28 | All seven `1MB` inputs, whole or 4 KiB feeds, callbacks off and on. Require **R ≤ 1.00 in every case** in each of two independent sessions on the same host. |
| Full matrix | 204 | All 17 inputs, delivered whole or in chunks of 64 KiB, 4 KiB, 256 bytes, 16 bytes or 1 byte, callbacks off and on. Publish separately. Only claim parity across the matrix when all 204 meet the same rule. |

The [generator](../benchmarks/fair_speed/gen_inputs.py) produces UTF-8 elements,
attributes, text, DTD and namespaces at 10 KB, 1 MB and 10 MB, plus UTF-16
and Latin-1 versions of the 1 MB elements workload. Record the actual byte
lengths after encoding. Enable namespace processing on the namespaces files.
The callback cases hash element names, attributes and text.

The [10 November 2026 results](../student/results/fair-speed-2026-11-10/results.tsv)
give a sense of the gap. The median of 200 measured ratios was **18.16×**.
Four Latin-1 cases timed out. The 100 completed callback pairs agreed on their
checksums. An [experimental DLL](https://github.com/andersoxie/xpact/blob/9e97bc194750f28e5ec5dceae481ae879ef00209/README.md#latin-1-checkpoints) on a separate branch completed all four.
Establish a fresh baseline in
week 2. Direct [catalog timings](dual-catalog-lane.md) reuse parsers and can
help explain costs. Assess application behavior and elapsed time separately
in the [CPython fork](drop-in-verification.md).

## Where to start profiling

The **10 November 2026 run** included all 28 priority cases.
Each value divides the two recorded `median_ms` fields for the same file,
chunk size and callback setting in the [raw TSV](../student/results/fair-speed-2026-11-10/results.tsv).
Lower is better. The historical median across these 28 ratios was 16.45×.

| 1 MB workload | Whole, off | Whole, on | 4 KiB, off | 4 KiB, on |
|---|---:|---:|---:|---:|
| Attributes, UTF-8 | 2.61× | 10.47× | 3.70× | 10.66× |
| Internal DTD, UTF-8 | 12.59× | 19.10× | 14.56× | 20.22× |
| Elements, UTF-8 | 5.60× | 17.22× | 13.38× | 22.66× |
| Elements, UTF-16 | 6.97× | 16.95× | 13.43× | 21.59× |
| Elements, Latin-1 | 6.72× | 17.89× | 1,781.79× | 2,337.65×* |
| Namespaces, UTF-8 | 15.95× | 20.10× | 18.76× | 22.06× |
| Text, UTF-8 | 8.32× | 19.83× | 11.79× | 18.13× |

\* The marked xpact value has only one sample. These Latin-1 figures predate
the [24 November checkpoint experiment](https://github.com/andersoxie/xpact/blob/9e97bc194750f28e5ec5dceae481ae879ef00209/README.md#latin-1-checkpoints). In week 2
repeat the streaming cases first to see which costs remain. Compare callbacks
off and on for the same input to decide where to instrument the C/Eiffel path.
Check absolute time in both engines before attributing a ratio change to xpact.

The [later EiffelStudio DLL results](../reports/gobo-dll/results/es418-1MB.tsv)
cover these 28 configurations with five samples each. The median of their
ratios was **12.62×** and none reached parity. All 14 callback pairs matched
by checksum. Use each campaign as historical context and measure the week 2
baseline from scratch.

## Run the existing comparison

Use PowerShell from the repository root with EiffelStudio, MSVC x64, CMake and
Python 3.11 or later. Extract the upstream [`R_2_8_1` source](https://github.com/libexpat/libexpat/tree/R_2_8_1/expat) and adjust `$src`
to its `expat` directory. Build xpact in a fresh shell. These builds replace
the DLLs under `build/native-eiffel`. Keep both binaries fixed through testing.

```powershell
$ErrorActionPreference = 'Stop'
.\scripts\build_native_eiffel.ps1 -BuildTier Production
.\scripts\build_native_eiffel.ps1 -BuildTier Assertions
$env:XPACT_FROZEN_DLL = '1'
. .\scripts\import_msvc_environment.ps1
$src = 'build\libexpat-R_2_8_1\libexpat-R_2_8_1\expat'
$run = (New-Item -ItemType Directory -Path "build\parity-$([guid]::NewGuid())").FullName
cmake -S $src -B "$run\ref" -G "NMake Makefiles" `
  -DCMAKE_BUILD_TYPE=Release -DCMAKE_TRY_COMPILE_CONFIGURATION=Release -DEXPAT_SHARED_LIBS=ON
if ($LASTEXITCODE) { throw 'Expat configure failed' }
cmake --build "$run\ref" --target expat
if ($LASTEXITCODE) { throw 'Expat build failed' }
cl /nologo /O2 "/Fo$run\fair_speed.obj" "/Fe$run\fair_speed.exe" benchmarks\fair_speed\fair_speed.c
if ($LASTEXITCODE) { throw 'Harness build failed' }
python -I benchmarks/fair_speed/gen_inputs.py "$run\inputs"
if ($LASTEXITCODE) { throw 'Input generation failed' }
$xp = (Resolve-Path 'build\native-eiffel\xpact.dll').Path
$ref = (Resolve-Path "$run\ref\libexpat.dll").Path
$audit = (Resolve-Path 'build\native-eiffel\xpact_assertions.dll').Path
Get-FileHash -Algorithm SHA256 -LiteralPath $xp, $audit, $ref, "$run\fair_speed.exe" |
  Export-Csv "$run\binaries.csv" -NoTypeInformation
Get-ChildItem "$run\inputs" -Filter '*.xml' | Get-FileHash -Algorithm SHA256 |
  Export-Csv "$run\inputs.csv" -NoTypeInformation
```

Run the following block once per session. `--only 1MB` selects 84 cases.
Use rows with `size=1MB` and `chunk` values `0` and `4096` for the 28 priority cases.
Omit `--only 1MB` for the full matrix. Always use a new directory. The
[runner](../benchmarks/fair_speed/run_matrix.py) resumes an existing TSV by
filename, chunk size, callbacks and engine, without checking binary hashes.

```powershell
$batch = (New-Item -ItemType Directory -Path "$run\$([guid]::NewGuid())").FullName
python -I benchmarks/fair_speed/run_matrix.py "$run\fair_speed.exe" "$run\inputs" `
  "$batch\results.tsv" --xpact $xp --expat $ref --only 1MB
if ($LASTEXITCODE) { throw 'Matrix failed' }
python -I benchmarks/fair_speed/summarize.py "$batch\results.tsv" "$batch\summary.md"
if ($LASTEXITCODE) { throw 'Summary failed' }
```

## Paired timing and evidence

1. **Check behavior first.** Run the [regression matrix](test-matrix.md),
   [native checks](drop-in-verification.md) and [4,308 C API cases](../tests/dotnet/XpactDllTests/README.md)
   with both xpact DLL tiers where supported. Compare errors, positions and
   event traces with Expat. Track known differences by case. Block changes
   that introduce new differences, crashes or timeouts.
2. **Preserve each round.** Warm up and calibrate both engines. Use fresh
   processes for at least five measured rounds per case per session. Alternate
   which engine runs first. Keep elapsed time, iterations, order, status, code
   and checksum for both engines.
   Require successful parses and matching callback checksums throughout.
   Missing, duplicate, stale or incomplete evidence invalidates the comparison.
   Keep failed runs and restart in a separate directory. A change to a binary
   or input starts a new pair of sessions.
3. **Check the raw data.** The current harness reports the last iteration's
   status and checksum. The runner summarizes samples, may omit failed rounds
   and can count a slow warmup as its only sample. The [summary](../benchmarks/fair_speed/summarize.py)
   can include ratios even when checksums differ. Use this output for diagnosis.
   For qualification, extend the harness to check every iteration and retain
   every round. Increase the calibration target from about 0.25 seconds to
   at least one second of timed work per round, as specified in task G09.
   Test that a deliberately invalid document, an interrupted
   write or a missing engine prevents a successful report.
4. **Measure memory separately.** Repeat create → parse → reset → fail →
   reset → parse → free. Record peak private bytes and memory retained after
   each cycle. Check that the parser releases native handles, callback
   references and buffers. Investigate growth and regressions against week 2.
   Keep the 10 MiB native input limit
   and [replay fallbacks](incremental-resume.md) visible.
5. **Publish the gap.** Archive source revisions and local changes, host and
   compiler settings, commands, fixture and binary hashes, logs and raw data.
   Recheck hashes after testing. Report each median, range, R and speedup
   (week 2 xpact median ÷ current xpact median). Repeat unstable measurements
   or conflicting sessions and keep every result. If the threshold remains
   out of reach, report how many cases meet it, the slowest cases and the next
   measured bottleneck. A speedup alone does not establish parity.
