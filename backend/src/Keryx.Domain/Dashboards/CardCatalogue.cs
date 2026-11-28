using System.Globalization;
using System.Text.RegularExpressions;

namespace Keryx.Domain.Dashboards;

/// <summary>
/// One setting a card type takes: its name on the wire, the values it accepts and its default
/// (null when it is required). A count takes a whole number from 3 to 10; a region or category
/// takes <c>any</c> or a slug; a source takes a source's id.
/// </summary>
public sealed record CardSetting(string Name, IReadOnlyList<string> Values, string? Default, CardSettingKind Kind = CardSettingKind.Choice);

/// <summary>How a setting's value is checked.</summary>
public enum CardSettingKind
{
    /// <summary>One of its listed values.</summary>
    Choice,

    /// <summary>A whole number from 3 to 10.</summary>
    Count,

    /// <summary><c>any</c> or a slug; whether the slug exists is checked when the card is saved.</summary>
    Slug,

    /// <summary>A source's id (<c>src_…</c>); whether it exists is checked when the card is saved.</summary>
    Source,
}

/// <summary>
/// The answer of <see cref="CardCatalogue.Validate"/>: the card's settings with every default
/// filled, or the name of the setting refused (<c>settings</c> for one the type does not take).
/// </summary>
public sealed record CardValidation(CardSettings? Settings, string? Refused)
{
    public bool IsValid => Settings is not null;
}

/// <summary>
/// The card catalogue (L2-102, ADR 0017): each type, the settings it takes, their values and
/// defaults. The frontend's <c>CARD_CATALOGUE</c> holds the same table, and both stacks' tests use
/// it, one case per row. Settings are built only by <see cref="Validate"/>.
/// </summary>
public static partial class CardCatalogue
{
    public const int MinCount = 3;
    public const int MaxCount = 10;

    /// <summary>The metrics counted now: they take no window and have no previous value.</summary>
    public static readonly IReadOnlySet<string> CountsNow = new HashSet<string>(StringComparer.Ordinal) { "needs_review", "failing_sources" };

    private static readonly CardSetting Region = new("region", [], "any", CardSettingKind.Slug);
    private static readonly CardSetting Category = new("category", [], "any", CardSettingKind.Slug);
    private static readonly CardSetting Count = new("count", [], "5", CardSettingKind.Count);
    private static readonly CardSetting EventStatus = new("status", ["published", "any"], "published");

    /// <summary>The settings each type takes, in the catalogue's order.</summary>
    public static IReadOnlyDictionary<CardType, IReadOnlyList<CardSetting>> Types { get; } = new Dictionary<CardType, IReadOnlyList<CardSetting>>
    {
        [CardType.LatestEvent] = [new("order", ["next_to_start", "newest_collected"], "next_to_start"), Region, Category, EventStatus],
        [CardType.EventsList] = [new("range", ["7d", "30d", "90d"], "7d"), Count, Region, Category, EventStatus],
        [CardType.Metric] =
        [
            new("metric", ["new_articles", "articles_published", "needs_review", "failing_sources", "upcoming_events", "api_requests", "failed_runs"], "new_articles"),
            new("window", ["24h", "7d", "30d"], "24h"),
        ],
        [CardType.LatestArticles] = [Count, new("status", ["any", "needs_review", "published", "hidden"], "any"), Region, Category],
        [CardType.RunStatus] = [],
        [CardType.LiveFeed] = [new("show", ["all", "articles", "events"], "all")],
        [CardType.SourceFeed] = [new("source", [], null, CardSettingKind.Source), Count],
        [CardType.SourceHealth] = [Count],
    };

    /// <summary>
    /// Checks values against the type's settings and fills the defaults of those left out. It
    /// refuses a setting the type does not take, a value outside its list, a count outside 3 to
    /// 10 and a missing required setting. A metric counted now takes no window.
    /// </summary>
    public static CardValidation Validate(CardType type, IReadOnlyDictionary<string, string> values)
    {
        ArgumentNullException.ThrowIfNull(values);
        var settings = Types[type];
        if (values.Keys.Any(name => settings.All(setting => setting.Name != name)))
        {
            return new(null, "settings");
        }

        var chosen = new Dictionary<string, string>(StringComparer.Ordinal);
        foreach (var setting in settings)
        {
            if (!values.TryGetValue(setting.Name, out var value))
            {
                if (setting.Default is null)
                {
                    return new(null, setting.Name);
                }

                chosen[setting.Name] = setting.Default;
                continue;
            }

            if (!Accepts(setting, value))
            {
                return new(null, setting.Name);
            }

            chosen[setting.Name] = value;
        }

        if (type == CardType.Metric && CountsNow.Contains(chosen["metric"]))
        {
            if (values.ContainsKey("window"))
            {
                return new(null, "window");
            }

            chosen.Remove("window");
        }

        return new(CardSettings.Of(chosen), null);
    }

    private static bool Accepts(CardSetting setting, string value) => setting.Kind switch
    {
        CardSettingKind.Count => int.TryParse(value, NumberStyles.None, CultureInfo.InvariantCulture, out var count) && count is >= MinCount and <= MaxCount,
        CardSettingKind.Slug => value == "any" || SlugPattern().IsMatch(value),
        CardSettingKind.Source => PublicIds.IsWellFormed(value, "src"),
        _ => setting.Values.Contains(value),
    };

    [GeneratedRegex("^[a-z0-9]+(-[a-z0-9]+)*$", RegexOptions.CultureInvariant, matchTimeoutMilliseconds: 100)]
    private static partial Regex SlugPattern();
}
