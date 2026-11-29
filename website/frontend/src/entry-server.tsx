// Build-time only (scripts/prerender.mjs): renders each page to real HTML,
// so Google reads the full text without having to run JavaScript first.
import { StrictMode } from "react";
import { prerender } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import { AppRoutes } from "./App";

export { ROUTES, headFor } from "./seo/meta";

export async function render(url: string): Promise<string> {
  // prerender() waits for every lazy page, so the HTML holds the full text, not "Loading …".
  const { prelude } = await prerender(
    <StrictMode>
      <StaticRouter location={url}>
        <AppRoutes />
      </StaticRouter>
    </StrictMode>,
  );
  return new Response(prelude).text();
}
