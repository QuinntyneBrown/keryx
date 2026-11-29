using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Domain.Dashboards;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Api.Tests.Dashboards;

/// <summary>Reads a staff member's default dashboard and its cards' data through the admin API.</summary>
internal static class DashboardCards
{
    public static Uri Data(string id, string cardId) => new($"/admin/v1/dashboards/{id}/cards/{cardId}/data", UriKind.Relative);

    public static Uri Cards(string id) => new($"/admin/v1/dashboards/{id}/cards", UriKind.Relative);

    public static Uri Card(string id, string cardId) => new($"/admin/v1/dashboards/{id}/cards/{cardId}", UriKind.Relative);

    /// <summary>
    /// Sends a change as the admin app does: a JSON body of known length (none for a removal) and
    /// the version it was made from as <c>If-Match</c>, sent as given (none when null).
    /// </summary>
    public static async Task<HttpResponseMessage> SendAsync(HttpClient client, HttpMethod method, Uri uri, string? body, string? ifMatch)
    {
        using var request = new HttpRequestMessage(method, uri);
        if (body is not null)
        {
            request.Content = new StringContent(body, System.Text.Encoding.UTF8, "application/json");
        }

        if (ifMatch is not null)
        {
            request.Headers.TryAddWithoutValidation("If-Match", ifMatch);
        }

        return await client.SendAsync(request, TestContext.Current.CancellationToken);
    }

    /// <summary>Asserts a refusal: its status, a ProblemDetails body and its code. Returns the body.</summary>
    public static async Task<JsonElement> ProblemAsync(HttpResponseMessage response, System.Net.HttpStatusCode status, string code)
    {
        Assert.Equal(status, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(code, problem.GetProperty("code").GetString());
        return problem;
    }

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

    /// <summary>
    /// Places a card of <paramref name="type"/> at the end of the dashboard, straight in the store:
    /// the admin API adds cards from journey 28. Returns the new card's id.
    /// </summary>
    public static async Task<string> AddAsync(ApiFactory factory, string id, CardType type, IReadOnlyDictionary<string, string> values, CardSize size = CardSize.Tall)
    {
        await using var store = TestStore.Open(factory.Store);
        var dashboard = await store.Dashboards.Include(row => row.Cards).SingleAsync(row => row.PublicId == id, TestContext.Current.CancellationToken);
        var settings = CardCatalogue.Validate(type, values).Settings ?? throw new ArgumentException("Settings the catalogue refuses.", nameof(values));
        var card = dashboard.Add(type, settings, size);
        await store.SaveChangesAsync(TestContext.Current.CancellationToken);
        return card.PublicId;
    }

    public static IEnumerable<string> Keys(JsonElement element) =>
        element.EnumerateObject().Select(property => property.Name).Order(StringComparer.Ordinal);
}
