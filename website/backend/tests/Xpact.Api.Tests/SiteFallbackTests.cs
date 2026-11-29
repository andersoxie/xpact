using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace Xpact.Api.Tests;

/// <summary>
/// Prerendered pages (website/docs/seo.md): each page folder in wwwroot is served at its own URL,
/// with and without the trailing slash; anything else still gets the home page (the React app).
/// </summary>
public sealed class SiteFallbackTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>, IDisposable
{
    private readonly string _root = CreateSite();

    private static string CreateSite()
    {
        string root = Path.Combine(Path.GetTempPath(), "xpact-site-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(Path.Combine(root, "docs"));
        Directory.CreateDirectory(Path.Combine(root, "assets"));
        File.WriteAllText(Path.Combine(root, "index.html"), "<p>HOME</p>");
        File.WriteAllText(Path.Combine(root, "docs", "index.html"), "<p>DOCS</p>");
        File.WriteAllText(Path.Combine(root, "sitemap.xml"), "<urlset/>");
        File.WriteAllText(Path.Combine(root, "assets", "app.js"), "// js");
        return root;
    }

    public void Dispose() => Directory.Delete(_root, recursive: true);

    [Theory]
    [InlineData("/", "HOME")]
    [InlineData("/docs/", "DOCS")]
    [InlineData("/docs", "DOCS")]
    [InlineData("/no-such-page", "HOME")]
    [InlineData("/sitemap.xml", "<urlset/>")]
    [InlineData("/assets/app.js", "// js")]
    public async Task Each_page_folder_is_served_at_its_own_url(string path, string expected)
    {
        using var site = factory.WithWebHostBuilder(b => b.UseWebRoot(_root));
        using var client = site.CreateClient();
        using var response = await client.GetAsync(path);
        Assert.True(response.IsSuccessStatusCode, $"{path}: {(int)response.StatusCode}");
        Assert.Contains(expected, await response.Content.ReadAsStringAsync());
    }
}
