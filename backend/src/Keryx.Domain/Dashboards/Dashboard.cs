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
    /// Places a card at <paramref name="position"/> in the dashboard's order, or at the end when
    /// none is given (L2-103 AC2, AC5), its settings already validated by
    /// <see cref="CardCatalogue.Validate"/>. The cards after it move one place on, so positions stay
    /// dense from 0. A full dashboard takes no more.
    /// </summary>
    public DashboardCard Add(CardType type, CardSettings settings, CardSize size, string? title = null, int? position = null)
    {
        ArgumentNullException.ThrowIfNull(settings);
        if (cards.Count >= MaxCards)
        {
            throw new InvalidOperationException($"A dashboard holds up to {MaxCards} cards.");
        }

        var order = cards.OrderBy(card => card.Position).ToList();
        var at = position ?? order.Count;
        ArgumentOutOfRangeException.ThrowIfNegative(at, nameof(position));
        ArgumentOutOfRangeException.ThrowIfGreaterThan(at, order.Count, nameof(position));
        var card = DashboardCard.Create(type, settings, size, at, title);
        order.Insert(at, card);
        cards.Add(card);
        Renumber(order);
        return card;
    }

    /// <summary>
    /// Takes a card off the dashboard (L2-103 AC5); the cards after it move one place up, so
    /// positions stay dense from 0.
    /// </summary>
    public void Remove(DashboardCard card)
    {
        if (!cards.Remove(card))
        {
            throw new InvalidOperationException("The card is not on this dashboard.");
        }

        Renumber([.. cards.OrderBy(shown => shown.Position)]);
    }

    /// <summary>
    /// Whether <paramref name="layout"/> names every card of the dashboard exactly once, each with
    /// one of the five sizes (L2-108 AC4); no layout is none.
    /// </summary>
    public bool IsLayout(IReadOnlyList<CardPlacement>? layout) =>
        layout is not null
        && layout.Count == cards.Count
        && layout.All(placement => placement.Size is not null)
        && layout.Select(placement => placement.CardId).Distinct(StringComparer.Ordinal).Count() == cards.Count
        && layout.All(placement => cards.Any(card => card.PublicId == placement.CardId));

    /// <summary>
    /// Puts the cards in the order of <paramref name="layout"/>, with its sizes (L2-104 AC4), and
    /// says whether anything changed. The layout must be one <see cref="IsLayout"/> accepts.
    /// </summary>
    public bool Arrange(IReadOnlyList<CardPlacement> layout)
    {
        if (!IsLayout(layout))
        {
            throw new ArgumentException("The layout must name every card once, each with a size.", nameof(layout));
        }

        var changed = false;
        for (var index = 0; index < layout.Count; index++)
        {
            var card = cards.Single(shown => shown.PublicId == layout[index].CardId);
            var size = layout[index].Size!.Value;
            changed |= card.Position != index || card.Size != size;
            card.MoveTo(index);
            card.Resize(size);
        }

        return changed;
    }

    /// <summary>
    /// Gives the dashboard a new name (L2-101 AC5), trimmed, as a saved change: the version goes
    /// up. The name is one <see cref="DashboardName.IsValid"/> accepts.
    /// </summary>
    public void Rename(string name, DateTimeOffset now)
    {
        if (!DashboardName.IsValid(name))
        {
            throw new ArgumentException("A dashboard's name is 1 to 60 characters with no control character.", nameof(name));
        }

        Name = name.Trim();
        NormalizedName = DashboardName.Normalize(Name);
        Touch(now);
    }

    /// <summary>
    /// Counts a saved change: the version goes up, so a change made from the version before is
    /// refused, and the time of the change is kept (L2-105 AC2).
    /// </summary>
    public void Touch(DateTimeOffset now)
    {
        Version++;
        UpdatedAt = now.ToUniversalTime();
    }

    private static void Renumber(List<DashboardCard> order)
    {
        for (var index = 0; index < order.Count; index++)
        {
            order[index].MoveTo(index);
        }
    }

    /// <summary>
    /// A dashboard holding the default layout's nine cards (L2-100 AC2), named "My dashboard"
    /// unless another name is given (L2-101 AC1, "From the default layout").
    /// </summary>
    public static Dashboard CreateDefault(string ownerSubjectId, DateTimeOffset now, string name = DefaultLayout.Name)
    {
        var dashboard = Create(ownerSubjectId, name, now);
        foreach (var card in DefaultLayout.Cards)
        {
            dashboard.cards.Add(DashboardCard.Create(card.Type, card.Settings, card.Size, dashboard.cards.Count));
        }

        return dashboard;
    }
}

/// <summary>One card's place in a layout: its public id and its size, or null for a size not of the five.</summary>
public sealed record CardPlacement(string CardId, CardSize? Size);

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

    /// <summary>
    /// Whether a name is one a dashboard can take (L2-101 AC2): 1 to 60 characters once trimmed,
    /// none of them a control character (Unicode category Cc).
    /// </summary>
    public static bool IsValid(string? name)
    {
        var trimmed = name?.Trim();
        return trimmed is { Length: >= 1 and <= MaxLength } && !trimmed.Any(char.IsControl);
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

    /// <summary>
    /// Counts a change to the set of dashboards (a create, a delete, a new default), so another
    /// change made from the same count is refused on save.
    /// </summary>
    public void Touch() => Version++;

    /// <summary>Makes another of the owner's dashboards their default (L2-101 AC6, AC8), a change to the set.</summary>
    public void MakeDefault(long dashboardId)
    {
        DefaultDashboardId = dashboardId;
        Touch();
    }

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
