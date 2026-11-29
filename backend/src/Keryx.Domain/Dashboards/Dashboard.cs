namespace Keryx.Domain.Dashboards;

/// <summary>
/// One staff member's named dashboard and its cards in their saved order (L2-100, L2-101). It
/// belongs to its owner's subject id; no one else can read it.
/// </summary>
public sealed class Dashboard
{
    /// <summary>The most cards a dashboard holds (L2-103 AC5).</summary>
    public const int MaxCards = 24;

    private readonly List<DashboardCard> cards = [];

    private Dashboard()
    {
    }

    public long Id { get; private set; }

    /// <summary>The id the admin API shows (<c>dsh_…</c>), drawn once and never changed.</summary>
    public string PublicId { get; private set; } = string.Empty;

    /// <summary>The identity provider's subject id of the staff member it belongs to.</summary>
    public string OwnerSubjectId { get; private set; } = string.Empty;

    public string Name { get; private set; } = string.Empty;

    /// <summary>The name's match key: one person cannot hold two dashboards of the same name.</summary>
    public string NormalizedName { get; private set; } = string.Empty;

    /// <summary>Counts the dashboard's saved changes; a change names the version it was made on.</summary>
    public int Version { get; private set; }

    public DateTimeOffset CreatedAt { get; private set; }

    public DateTimeOffset UpdatedAt { get; private set; }

    /// <summary>Its cards in their saved order.</summary>
    public IReadOnlyList<DashboardCard> Cards => cards;

    public static Dashboard Create(string ownerSubjectId, string name, DateTimeOffset now)
    {
        ArgumentException.ThrowIfNullOrEmpty(ownerSubjectId);
        ArgumentNullException.ThrowIfNull(name);
        var trimmed = name.Trim();
        return new Dashboard
        {
            PublicId = PublicIds.New("dsh"),
            OwnerSubjectId = ownerSubjectId,
            Name = trimmed,
            NormalizedName = DashboardName.Normalize(trimmed),
            Version = 1,
            CreatedAt = now.ToUniversalTime(),
            UpdatedAt = now.ToUniversalTime(),
        };
    }

    /// <summary>
    /// Places a card at the end of the dashboard's order (L2-103 AC2), its settings already
    /// validated by <see cref="CardCatalogue.Validate"/>. A full dashboard takes no more.
    /// </summary>
    public DashboardCard Add(CardType type, CardSettings settings, CardSize size)
    {
        ArgumentNullException.ThrowIfNull(settings);
        if (cards.Count >= MaxCards)
        {
            throw new InvalidOperationException($"A dashboard holds up to {MaxCards} cards.");
        }

        var card = DashboardCard.Create(type, settings, size, cards.Count);
        cards.Add(card);
        return card;
    }

    /// <summary>A dashboard holding the default layout's nine cards (L2-100 AC2).</summary>
    public static Dashboard CreateDefault(string ownerSubjectId, DateTimeOffset now)
    {
        var dashboard = Create(ownerSubjectId, DefaultLayout.Name, now);
        foreach (var card in DefaultLayout.Cards)
        {
            dashboard.cards.Add(DashboardCard.Create(card.Type, card.Settings, card.Size, dashboard.cards.Count));
        }

        return dashboard;
    }
}

/// <summary>The rule for a dashboard's name (L2-101 AC2).</summary>
public static class DashboardName
{
    public const int MaxLength = 60;

    /// <summary>The name's match key: trimmed and upper-cased invariantly.</summary>
    public static string Normalize(string name)
    {
        ArgumentNullException.ThrowIfNull(name);
        return name.Trim().ToUpperInvariant();
    }
}

/// <summary>
/// The record of one staff member's dashboards, keyed by their subject id: which dashboard is
/// their default. Its key makes creating the default on a first visit happen once (ADR 0020).
/// </summary>
public sealed class StaffDashboards
{
    /// <summary>The most dashboards one staff member keeps (L2-101 AC4).</summary>
    public const int MaxDashboards = 20;

    private StaffDashboards()
    {
    }

    public string OwnerSubjectId { get; private set; } = string.Empty;

    public long DefaultDashboardId { get; private set; }

    public Dashboard? DefaultDashboard { get; private set; }

    /// <summary>Counts changes to the set of dashboards, so two racing changes cannot both pass.</summary>
    public int Version { get; private set; }

    public static StaffDashboards Of(Dashboard defaultDashboard)
    {
        ArgumentNullException.ThrowIfNull(defaultDashboard);
        return new StaffDashboards
        {
            OwnerSubjectId = defaultDashboard.OwnerSubjectId,
            DefaultDashboard = defaultDashboard,
            Version = 1,
        };
    }
}
