namespace Keryx.Application.Dashboards.Cards;

/// <summary>
/// What makes a link one a card may serve (L2-112 AC3): an absolute <c>http</c> or <c>https</c>
/// address. Ingestion already refuses any other link (L2-023 AC5); the cards check again so their
/// data never carries an item without one.
/// </summary>
internal static class WebLinks
{
    /// <summary>Whether the address is an absolute http(s) URL.</summary>
    public static bool IsWeb(string address) =>
        Uri.TryCreate(address, UriKind.Absolute, out var uri) && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);
}
