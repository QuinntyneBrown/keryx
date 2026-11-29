using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Api.Tests.Session;
using Keryx.Domain.Audit;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-101 AC2, AC3, AC5; L2-105 AC1, AC2, AC5; L2-108 AC1, AC4
// Description: Staff rename their dashboard with the version they read: the name is trimmed, the
// version goes up and the change is audited as dashboard_renamed. A new case of its own name is a
// rename; another of their names, a name out of bounds, an unknown field, a stale or missing
// version and another person's dashboard are each refused with their code and change nothing.
public sealed class RenameDashboardTests
{
    private const string Subject = "staff-dashboard-renamer";

    [Fact]
    public async Task Given_My_dashboard_at_version_1_When_it_is_renamed_Then_it_has_the_new_name_at_version_2()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory, Subject);
        var (id, cards) = await DashboardCards.DefaultAsync(client);

        using var response = await RenameAsync(client, id, """{"name":"  Morning checks "}""", "\"1\"");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("\"2\"", response.Headers.ETag?.ToString());
        var renamed = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal("Morning checks", renamed.GetProperty("name").GetString());
        Assert.Equal(2, renamed.GetProperty("version").GetInt32());
        Assert.True(renamed.GetProperty("is_default").GetBoolean());
        Assert.Equal(cards, await DashboardCards.CardsAsync(client, id));
        Assert.Equal("Morning checks", (await NamesAsync(client))[0]);
        Assert.Equal([(Subject, AuditAction.DashboardRenamed, id)], await RenamedEntriesAsync(factory));
    }

    [Fact]
    public async Task Given_its_own_name_in_another_case_When_it_is_renamed_Then_it_is_renamed()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, _) = await DashboardCards.DefaultAsync(client);

        using var response = await RenameAsync(client, id, """{"name":"MY DASHBOARD"}""", "\"1\"");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(["MY DASHBOARD"], await NamesAsync(client));
    }

    [Fact]
    public async Task Given_another_of_their_names_When_a_dashboard_is_renamed_to_it_Then_it_is_409_dashboard_name_taken()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, _) = await DashboardCards.DefaultAsync(client);
        using (var made = await CreateDashboardTests.CreateAsync(client, """{"name":"Events desk","start":"empty"}"""))
        {
            Assert.Equal(HttpStatusCode.Created, made.StatusCode);
        }

        using var response = await RenameAsync(client, id, """{"name":" events DESK"}""", "\"1\"");

        await DashboardCards.ProblemAsync(response, HttpStatusCode.Conflict, "dashboard_name_taken");
        Assert.Equal(["My dashboard", "Events desk"], await NamesAsync(client));
        Assert.Empty(await RenamedEntriesAsync(factory));
    }

    [Theory]
    [InlineData("""{"name":""}""", "\"1\"", 400, "validation_failed")]
    [InlineData("""{"name":"   "}""", "\"1\"", 400, "validation_failed")]
    [InlineData("""{}""", "\"1\"", 400, "validation_failed")]
    [InlineData("""{"name":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"}""", "\"1\"", 400, "validation_failed")]
    [InlineData("""{"name":"Morning\nchecks"}""", "\"1\"", 400, "validation_failed")]
    [InlineData("""{"name":"Morning checks","is_default":true}""", "\"1\"", 400, "validation_failed")]
    [InlineData("""{"name":"Morning checks"}""", null, 428, "if_match_required")]
    [InlineData("""{"name":"Morning checks"}""", "\"4\"", 412, "dashboard_conflict")]
    public async Task Given_a_rename_the_dashboard_refuses_When_it_is_sent_Then_it_is_refused_and_nothing_changes(string body, string? ifMatch, int status, string code)
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, _) = await DashboardCards.DefaultAsync(client);

        using var response = await RenameAsync(client, id, body, ifMatch);

        await DashboardCards.ProblemAsync(response, (HttpStatusCode)status, code);
        Assert.Equal(["My dashboard"], await NamesAsync(client));
        Assert.Empty(await RenamedEntriesAsync(factory));
    }

    internal static Task<HttpResponseMessage> RenameAsync(HttpClient client, string id, string body, string? ifMatch) =>
        DashboardCards.SendAsync(client, HttpMethod.Patch, new Uri($"/admin/v1/dashboards/{id}", UriKind.Relative), body, ifMatch);

    private static async Task<List<string>> NamesAsync(HttpClient client)
    {
        var page = await client.GetFromJsonAsync<JsonElement>(new Uri("/admin/v1/dashboards", UriKind.Relative), TestContext.Current.CancellationToken);
        return [.. page.GetProperty("items").EnumerateArray().Select(item => item.GetProperty("name").GetString()!)];
    }

    private static async Task<List<(string, AuditAction, string)>> RenamedEntriesAsync(ApiFactory factory)
    {
        await using var store = TestStore.Open(factory.Store);
        var entries = await store.AuditEntries.Where(entry => entry.Action == AuditAction.DashboardRenamed).OrderBy(entry => entry.Id)
            .ToListAsync(TestContext.Current.CancellationToken);
        return [.. entries.Select(entry => (entry.SubjectId, entry.Action, entry.TargetId))];
    }
}
