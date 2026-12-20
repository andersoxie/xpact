import { Link } from "react-router-dom";
import { getConformance, getComparison, getTesting } from "../api/client";
import type { Metric } from "../api/types";
import { useFetch } from "../api/useFetch";
import { Stat } from "../components/Stat";
import { LINKS, repoFile } from "../data/site";

const fmt = new Intl.NumberFormat("en");

export function Home() {
  const conformance = useFetch(getConformance);
  const comparison = useFetch(getComparison);
  const testing = useFetch(getTesting);
  const prod = conformance.data?.builds.find((b) => b.build === "production");

  return (
    <>
      <section className="hero">
        <h1>XPact: an XML parser and online XML validator you can check</h1>
        <p className="lead">
          XPact is an XML parser written in <strong>Eiffel</strong>. Its C library targets the{" "}
          <a href={LINKS.expat}>Expat</a> API. An assertions build checks Eiffel contracts while parsing.
        </p>
        <div className="hero-actions">
          <Link to="/validator/" className="btn btn-primary">
            Try it on your XML ▸
          </Link>
          <Link to="/docs/" className="btn">
            Read the documentation
          </Link>
          <a href={LINKS.repo} className="btn">
            Source on GitHub ↗
          </a>
        </div>
      </section>

      <div className="section grid grid-4">
        <Stat
          label="W3C test cases"
          value={prod ? fmt.format(prod.total) : "…"}
          sub={prod ? `${prod.failed + prod.errors} failed, ${prod.skipped} skipped` : "loading"}
        />
        <Stat
          label="Verdict checked against W3C"
          value={prod ? fmt.format(prod.passed) : "…"}
          sub={prod ? `+ ${fmt.format(prod.noCrashOnly)} where either verdict is allowed` : ""}
        />
        <Stat
          label="Same verdict as Expat"
          value={comparison.data?.sameVerdict ? `${fmt.format(comparison.data.sameVerdict)} / ${fmt.format(comparison.data.pairs ?? 0)}` : "…"}
          sub="document × chunking pairs"
        />
        <Stat label="Builds" value="2" sub="production · assertions checked" />
      </div>

      <section className="section grid grid-3">
        <div className="card">
          <h2 className="h3">What is XPact?</h2>
          <p className="muted">
            A non-validating XML 1.0 (5th edition) parser. It reads a document and reports what it finds as events
            (start tag, text, end tag …), or stops at the first error with a code, a line and a column.
          </p>
        </div>
        <div className="card">
          <h2 className="h3">What problem does it solve?</h2>
          <p className="muted">
            Parsers read untrusted input, so their bugs matter. XPact is built so its correctness can be checked: by
            contracts inside the code, by the W3C conformance suite, and by comparing every result with Expat.
          </p>
        </div>
        <div className="card">
          <h2 className="h3">How does it relate to Expat?</h2>
          <p className="muted">
            <code>xpact.dll</code> exports familiar functions such as <code>XML_ParserCreate</code> and{" "}
            <code>XML_Parse</code>. Error codes and callbacks can differ. The{" "}
            <a href={LINKS.plan}>14-week plan</a> targets native libexpat speed and tests the switch in CPython.
          </p>
        </div>
      </section>

      {/* Plain answers to what people search for (website/docs/seo.md, "Content"). */}
      <section className="section grid grid-3">
        <div className="card">
          <h2 className="h3">What is an XML parser?</h2>
          <p className="muted">
            An XML parser reads XML text and turns it into something a program can use. Event-based parsers such
            as XPact and Expat call your code for start tags, text and end tags. Check input limits and memory use
            with your own documents.
          </p>
        </div>
        <div className="card">
          <h2 className="h3">XML parsing vs XML validation</h2>
          <p className="muted">
            A <strong>well-formed</strong> document follows the XML 1.0 syntax rules: one root element, matching tags,
            quoted attributes, legal characters. A <strong>valid</strong> document also matches a DTD or schema. The{" "}
            <Link to="/validator/">online XML validator</Link> checks well-formedness; schema (XSD) validation is not
            supported.
          </p>
        </div>
        <div className="card">
          <h2 className="h3">Who is XPact for?</h2>
          <p className="muted">
            Developers who need an XML parsing library for C or C# with the Expat API, and anyone who wants to check an
            XML file quickly in the browser. Every result is backed by public{" "}
            <Link to="/benchmarks/">W3C conformance results and benchmarks</Link>.
          </p>
        </div>
      </section>

      {testing.data && (
        <>
          <section className="section">
            <h2>November 2026 test results</h2>
            <p className="muted">
              Eleven test areas, from the W3C suite to fuzzing, security attacks and real-world corpora, each compared
              with Expat, plus the project's own C#, Python and Eiffel suites. {testing.data.note}{" "}
              <a href={testing.data.source}>Evidence and sources ↗</a>
            </p>
            <p className="muted">
              The 8 November CPython summary counted 942 of 976 as passes by subtracting only the 34 failures.
              The <a href={repoFile("student/results/AlotOfTests-2026-11-08/console/10-xpact.txt")}>test log</a>{" "}
              also records two errors, three expected failures and 43 skips. Nineteen skips required the ElementTree accelerator.
            </p>
            <div className="grid grid-4">
              {testing.data.testing.map((m) => (
                <MetricStat key={m.label} metric={m} />
              ))}
            </div>
          </section>

          <section className="section">
            <h2>Results against Expat</h2>
            <p className="muted">
              The same inputs through XPact and Expat, the reference parser, compared case by case.{" "}
              <a href={testing.data.source}>Per-test details ↗</a>
            </p>
            <div className="grid grid-4">
              {testing.data.results.map((m) => (
                <MetricStat key={m.label} metric={m} />
              ))}
            </div>
          </section>

          <section className="section">
            <h2>The project in numbers</h2>
            <p className="muted">
              {testing.data.project.period}. {testing.data.project.note}
            </p>
            <div className="grid grid-4">
              {testing.data.project.items.map((m) => (
                <MetricStat key={m.label} metric={m} />
              ))}
            </div>
          </section>
        </>
      )}

      <section className="section grid grid-2">
        <div className="card">
          <h2>2026 results and open work</h2>
          <ul className="check-list">
            <Done>Builds on Windows: Eiffel parser, native DLL, assertions build</Done>
            <Done>W3C XML conformance suite: all 2,585 cases run, 0 failed in both builds</Done>
            <Done>External entities through the C API: 247 / 247</Done>
            <Done>Same verdict as Expat in all 1,302 document and chunking pairs in the November comparison</Done>
            <Todo>Error codes and events identical to Expat in every case (most match; see the open issues)</Todo>
            <Done>Fast incremental parsing through the DLL: 131 KB fed byte by byte in 0.1 s (was 50 min)</Done>
            <Done>Billion-laughs protection as in Expat (amplification rule, error 43)</Done>
            <Done>An internal error in the DLL returns an error code instead of ending the program (#273)</Done>
            <Done>Separate parsers on multiple threads with serialized calls in the EiffelStudio DLL (#274)</Done>
            <Todo>Match native libexpat 2.8.1 on Windows x64 across 28 priority configurations</Todo>
            <Todo>Test a CPython v3.14.0 fork with XPact and verify the switch back to Expat</Todo>
          </ul>
          <p className="small muted u-mt10">
            Details and evidence: <Link to="/benchmarks/">Benchmarks and conformance</Link> ·{" "}
            <a href={LINKS.plan}>project plan</a>
          </p>
        </div>
        <div className="card">
          <h2>Try XPact in three steps</h2>
          <ol className="muted u-pl20 u-mb16">
            <li>Open the validator.</li>
            <li>Paste XML or drop a file.</li>
            <li>Press Validate: see accepted or rejected, the error position and the parser events.</li>
          </ol>
          <Link to="/validator/" className="btn btn-primary">
            Open the validator ▸
          </Link>
        </div>
      </section>
    </>
  );
}

function MetricStat({ metric }: Readonly<{ metric: Metric }>) {
  const number = typeof metric.value === "number" ? fmt.format(metric.value) : metric.value;
  const value = metric.approx ? `≈ ${number}` : number;
  return <Stat label={`${metric.icon} ${metric.label}`} value={value} sub={metric.sub} long={value.length > 11} result={metric.result} />;
}

function Done({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <li>
      <span className="tick" aria-hidden="true">
        ✅
      </span>
      <span className="sr-only">Done: </span>
      <span>{children}</span>
    </li>
  );
}

function Todo({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <li>
      <span className="todo" aria-hidden="true">
        ⬜
      </span>
      <span className="sr-only">To do: </span>
      <span>{children}</span>
    </li>
  );
}
