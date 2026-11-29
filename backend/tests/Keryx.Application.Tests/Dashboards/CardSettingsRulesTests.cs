using System.Text.Json;
using Keryx.Application.Dashboards;
using Keryx.Domain.Seeding;
using Keryx.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Tests.Dashboards;

// Unit Test
// Traces to: L2-102 AC1
// Description: The catalogue's rules for a card that is added or configured, one case per row of
// the add-card acceptance table: the type a word names, a setting's value as a string or a whole
// number, and the region, category or source it names existing. A refusal names the catalogue's
// setting, or "settings" for one the type does not take.
public sealed class CardSettingsRulesTests : IAsyncDisposable
{
    private readonly KeryxDbContext db = new(new DbContextOptionsBuilder<KeryxDbContext>()
        .UseInMemoryDatabase("card-settings-rules-" + Guid.NewGuid().ToString("N")).Options);

    public ValueTask DisposeAsync() => db.DisposeAsync();

    [Theory]
    [InlineData("bar_chart", "{}", "card_type_unknown", null)]
    [InlineData("LatestEvent", "{}", "card_type_unknown", null)]
    [InlineData("events_list", """{"range":"14d"}""", "card_config_invalid", "range")]
    [InlineData("events_list", """{"count":11}""", "card_config_invalid", "count")]
    [InlineData("events_list", """{"count":2}""", "card_config_invalid", "count")]
    [InlineData("events_list", """{"count":"five"}""", "card_config_invalid", "count")]
    [InlineData("events_list", """{"count":5.5}""", "card_config_invalid", "count")]
    [InlineData("events_list", """{"range":true}""", "card_config_invalid", "range")]
    [InlineData("events_list", """{"order":"next_to_start"}""", "card_config_invalid", "settings")]
    [InlineData("events_list", """{"order":null}""", "card_config_invalid", "settings")]
    [InlineData("events_list", """{"region":"atlantis"}""", "card_config_invalid", "region")]
    [InlineData("latest_articles", """{"category":"knitting"}""", "card_config_invalid", "category")]
    [InlineData("metric", """{"metric":"needs_review","window":"7d"}""", "card_config_invalid", "window")]
    [InlineData("source_feed", "{}", "card_config_invalid", "source")]
    [InlineData("source_feed", """{"source":"src_aaaaaaaaaaaa"}""", "card_config_invalid", "source")]
    public async Task Given_a_card_the_catalogue_refuses_When_it_is_checked_Then_it_is_refused_with_its_code_and_setting(
        string type, string settings, string code, string? setting)
    {
        await SeedAsync();

        var refusal = await Assert.ThrowsAnyAsync<Keryx.Application.Errors.KeryxException>(() => CheckAsync(type, settings));

        Assert.Equal(code, refusal.Code);
        Assert.Equal(setting, refusal.Extensions.GetValueOrDefault("setting"));
    }

    [Theory]
    [InlineData("events_list", """{"count":7,"region":"toronto","category":"nutrition"}""", "category=nutrition count=7 range=7d region=toronto status=published")]
    [InlineData("events_list", """{"count":"7"}""", "category=any count=7 range=7d region=any status=published")]
    [InlineData("metric", """{"metric":"failing_sources"}""", "metric=failing_sources")]
    [InlineData("run_status", "{}", "")]
    public async Task Given_a_card_the_catalogue_takes_When_it_is_checked_Then_its_settings_have_every_default(string type, string settings, string expected)
    {
        await SeedAsync();

        var checkedSettings = await CheckAsync(type, settings);

        Assert.Equal(expected, string.Join(' ', checkedSettings.Values.Select(pair => $"{pair.Key}={pair.Value}")));
    }

    private async Task SeedAsync()
    {
        db.Regions.AddRange(SeedData.Regions());
        db.Categories.AddRange(SeedData.Categories());
        await db.SaveChangesAsync(TestContext.Current.CancellationToken);
    }

    private Task<Keryx.Domain.Dashboards.CardSettings> CheckAsync(string type, string settings) =>
        new CardSettingsRules(db).ValidateAsync(
            CardSettingsRules.TypeOf(type),
            JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(settings),
            TestContext.Current.CancellationToken);
}
