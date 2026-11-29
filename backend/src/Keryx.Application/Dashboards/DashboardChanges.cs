using System.Globalization;
using System.Text.Json;
using Keryx.Application.Abstractions;
using Keryx.Application.Errors;
using Keryx.Domain.Dashboards;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Dashboards;

/// <summary>A change sent without the version it was made from (L2-105 AC2).</summary>
public sealed class IfMatchRequiredException()
    : KeryxException(428, "if_match_required", "Send the dashboard's version in If-Match.");

/// <summary>The dashboard changed since the version the change was made from: nothing is applied (L2-105 AC2).</summary>
public sealed class DashboardConflictException()
    : KeryxException(412, "dashboard_conflict", "The dashboard changed since it was read.");

/// <summary>A 25th card (L2-103 AC3).</summary>
public sealed class CardLimitException()
    : KeryxException(409, "card_limit", "A dashboard holds up to 24 cards.");

/// <summary>A card type outside the catalogue (L2-102 AC1).</summary>
public sealed class CardTypeUnknownException()
    : KeryxException(400, "card_type_unknown", "The card type is not in the catalogue.");

/// <summary>
/// A setting the catalogue refuses (L2-102 AC1), named by the catalogue's own name for it, or
/// <c>settings</c> for one the type does not take; never the value the caller sent.
/// </summary>
public sealed class CardConfigInvalidException(string setting)
    : KeryxException(400, "card_config_invalid", "A card setting is not valid.")
{
    public override IReadOnlyDictionary<string, object?> Extensions { get; } =
        new Dictionary<string, object?>(StringComparer.Ordinal) { ["setting"] = setting };
}

/// <summary>
/// The card catalogue's rules for a card that is added or configured (L2-102 AC1, ADR 0017): its
/// type is one of the eight, each setting one of its listed values, and a region, category or
/// source it names exists (a removed source does not count).
/// </summary>
public sealed class CardSettingsRules(IAppDbContext db)
{
    /// <summary>The type a word names (<c>events_list</c>), or <see cref="CardTypeUnknownException"/>.</summary>
    public static CardType TypeOf(string? word) =>
        Enum.GetValues<CardType>().Cast<CardType?>().SingleOrDefault(type => DashboardWords.Type(type!.Value) == word)
        ?? throw new CardTypeUnknownException();

    /// <summary>The settings, validated and with every default filled, or <see cref="CardConfigInvalidException"/>.</summary>
    public async Task<CardSettings> ValidateAsync(CardType type, IReadOnlyDictionary<string, JsonElement>? sent, CancellationToken cancellationToken)
    {
        var values = new Dictionary<string, string>(StringComparer.Ordinal);
        foreach (var (name, value) in sent ?? new Dictionary<string, JsonElement>())
        {
            values[name] = Word(value) ?? throw new CardConfigInvalidException(Known(type, name) ? name : "settings");
        }

        var validation = CardCatalogue.Validate(type, values);
        var settings = validation.Settings ?? throw new CardConfigInvalidException(validation.Refused!);
        foreach (var setting in CardCatalogue.Types[type].Where(setting => setting.Kind is CardSettingKind.Slug or CardSettingKind.Source))
        {
            var value = settings[setting.Name];
            if (value is null || value == "any")
            {
                continue;
            }

            var exists = setting.Name switch
            {
                "region" => await db.Regions.AnyAsync(region => region.Slug == value, cancellationToken).ConfigureAwait(false),
                "category" => await db.Categories.AnyAsync(category => category.Slug == value, cancellationToken).ConfigureAwait(false),
                // The query filter hides a removed source, so only one still in the catalogue is found.
                _ => await db.Sources.AnyAsync(source => source.PublicId == value, cancellationToken).ConfigureAwait(false),
            };
            if (!exists)
            {
                throw new CardConfigInvalidException(setting.Name);
            }
        }

        return settings;
    }

    private static bool Known(CardType type, string name) => CardCatalogue.Types[type].Any(setting => setting.Name == name);

    /// <summary>A setting's value as the catalogue reads it: a string, or a whole number as its digits.</summary>
    private static string? Word(JsonElement value) => value.ValueKind switch
    {
        JsonValueKind.String => value.GetString(),
        JsonValueKind.Number when value.TryGetInt32(out var number) => number.ToString(CultureInfo.InvariantCulture),
        _ => null,
    };
}
