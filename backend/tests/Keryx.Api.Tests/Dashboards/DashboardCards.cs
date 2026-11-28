using System.Net.Http.Json;
using System.Text.Json;

namespace Keryx.Api.Tests.Dashboards;

/// <summary>Reads a staff member's default dashboard and its cards' data through the admin API.</summary>
internal static class DashboardCards
{
    public static Uri Data(string id, string cardId) => new($"/admin/v1/dashboards/{id}/cards/{cardId}/data", UriKind.Relative);

    /// <summary>The caller's default dashboard (created by reading the list) and its cards' ids in order.</summary>
    public static async Task<(string Id, List<string> Cards)> DefaultAsync(HttpClient client)
    {
        var page = await client.GetFromJsonAsync<JsonElement>(new Uri("/admin/v1/dashboards", UriKind.Relative), TestContext.Current.CancellationToken);
        var id = page.GetProperty("default_id").GetString()!;
        return (id, await CardsAsync(client, id));
    }

    public static async Task<List<string>> CardsAsync(HttpClient client, string id)
    {
        var dashboard = await client.GetFromJsonAsync<JsonElement>(new Uri($"/admin/v1/dashboards/{id}", UriKind.Relative), TestContext.Current.CancellationToken);
        return [.. dashboard.GetProperty("cards").EnumerateArray().Select(card => card.GetProperty("id").GetString()!)];
    }

    public static IEnumerable<string> Keys(JsonElement element) =>
        element.EnumerateObject().Select(property => property.Name).Order(StringComparer.Ordinal);
}
