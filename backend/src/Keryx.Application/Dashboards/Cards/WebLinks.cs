namespace Keryx.Application.Dashboards.Cards;

/// <summary>
/// What makes a link one a card may serve (L2-112 AC3): an absolute <c>http</c> or <c>https</c>
/// address. Ingestion already refuses any other link (L2-023 AC5); the cards check again so their
/// data never carries an item without one.
/// </summary>
internal static class WebLinks
{
    /// <summary>
    /// The two prefixes a stored link starts with to be served, which a query tests with
    /// <c>StartsWith</c> (a <c>LIKE</c> on PostgreSQL); stored links are canonical, so their scheme
    /// is lower case.
    /// </summary>
    public const string Http = "http://";

    public const string Https = "https://";

    /// <summary>Whether the address is an absolute http(s) URL.</summary>
    public static bool IsWeb(string address) =>
        Uri.TryCreate(address, UriKind.Absolute, out var uri) && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);
}
