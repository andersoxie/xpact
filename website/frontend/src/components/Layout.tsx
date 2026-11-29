import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { AUTHOR, LINKS } from "../data/site";
import { applySeo } from "../seo/meta";

// Trailing slashes: the same URL as the prerendered dist/<page>/index.html and the canonical tag.
const NAV = [
  { to: "/", label: "Home", end: true },
  { to: "/validator/", label: "XML Validator" },
  { to: "/docs/", label: "Documentation" },
  { to: "/benchmarks/", label: "Benchmarks" },
  { to: "/comparison/", label: "Comparison" },
  { to: "/project/", label: "Project" },
];

/** One title, description and canonical per page (src/seo/meta.ts). */
function usePageSeo() {
  const { pathname } = useLocation();
  useEffect(() => applySeo(pathname), [pathname]);
}

type Theme = "light" | "dark" | "system";

// Lookup tables instead of nested ternaries (SonarQube S3358, #329).
const NEXT_THEME: Record<Theme, Theme> = { system: "light", light: "dark", dark: "system" };
const THEME_LABEL: Record<Theme, string> = { system: "◐ Auto", light: "☀ Light", dark: "☾ Dark" };

function useTheme(): [Theme, () => void] {
  // Dark is the default for new visitors. Start as "dark" so the prerendered HTML and the first browser
  // render match (no hydration error); the stored choice is read right after. index.html applies it
  // before the first paint (no flash).
  const [theme, setTheme] = useState<Theme>("dark");
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const stored = localStorage.getItem("theme") as Theme | null;
      if (stored) setTheme(stored);
    } catch {
      // Storage may be blocked; keep "dark".
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    const root = document.documentElement;
    if (theme === "system") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // Storage may be blocked; the theme still applies for this visit.
    }
  }, [theme, loaded]);
  const next = () => setTheme((t) => NEXT_THEME[t]);
  return [theme, next];
}

export function Layout() {
  const [theme, nextTheme] = useTheme();
  usePageSeo();
  const themeLabel = THEME_LABEL[theme];

  return (
    <>
      <header className="site-header">
        <div className="container">
          <NavLink to="/" className="brand" aria-label="XPact home">
            <img src="/favicon.svg" alt="" />
            <span>XPact</span>
          </NavLink>
          <nav className="nav" aria-label="Main">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end}>
                {item.label}
              </NavLink>
            ))}
            <a href={LINKS.repo} target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
          </nav>
          <button className="theme-toggle" onClick={nextTheme} title="Switch colour theme">
            {themeLabel}
          </button>
        </div>
      </header>
      <main>
        <div className="container">
          <Outlet />
        </div>
      </main>
      <footer className="site-footer">
        <div className="container footer-credit">
          <strong>Engine Development &amp; Quality Assurance</strong>
          <span>Core engine development, native integration, XML parsing, debugging, and extensive conformance testing.</span>
          <span>
            Contributed by {AUTHOR.name} ·{" "}
            <a href={AUTHOR.repo} target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </a>
          </span>
        </div>
        <div className="container">
          <span>
            <a href={LINKS.repo}>Source</a> · <a href={LINKS.issues}>Issues</a> ·{" "}
            <a href={LINKS.websiteDocs}>Website docs</a> ·{" "}
            <span className="site-version" title={`build ${import.meta.env.VITE_XPACT_COMMIT ?? "dev"}`}>
              Version {import.meta.env.VITE_XPACT_VERSION ?? "dev"}
            </span>
          </span>
        </div>
      </footer>
    </>
  );
}
