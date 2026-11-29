// Dark is the default (html data-theme="dark"); a saved choice is applied before the first paint.
// A separate file, not inline: the server's Content-Security-Policy allows only scripts from 'self'.
try {
  var t = localStorage.getItem("theme"), d = document.documentElement.dataset;
  if (t === "system") delete d.theme;
  else if (t) d.theme = t;
} catch (e) {
  /* storage blocked: keep dark */
}
