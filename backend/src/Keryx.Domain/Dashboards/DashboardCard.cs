namespace Keryx.Domain.Dashboards;

/// <summary>
/// One card of a dashboard: its type, the settings that narrow it, its size and its position in
/// the dashboard's order (L2-102, L2-104). With no title of its own it shows its made title.
/// </summary>
public sealed class DashboardCard
{
    public const int MaxTitleLength = 60;

    private DashboardCard()
    {
    }

    public long Id { get; private set; }

    /// <summary>The id the admin API shows (<c>crd_…</c>), drawn once and never changed.</summary>
    public string PublicId { get; private set; } = string.Empty;

    public long DashboardId { get; private set; }

    public CardType Type { get; private set; }

    /// <summary>The title staff gave it, or null for the title made from its type and settings.</summary>
    public string? Title { get; private set; }

    public CardSettings Settings { get; private set; } = CardSettings.Empty;

    public CardSize Size { get; private set; }

    /// <summary>Its place in the dashboard's order, dense from 0.</summary>
    public int Position { get; private set; }

    internal static DashboardCard Create(CardType type, CardSettings settings, CardSize size, int position, string? title = null) => new()
    {
        PublicId = PublicIds.New("crd"),
        Type = type,
        Title = title,
        Settings = settings,
        Size = size,
        Position = position,
    };

    internal void MoveTo(int position) => Position = position;

    /// <summary>A title of its own, trimmed, or none for its made title (L2-102 AC5).</summary>
    public void Rename(string? title) => Title = title;

    /// <summary>Other settings, already validated by <see cref="CardCatalogue.Validate"/> (L2-103 AC4).</summary>
    public void Configure(CardSettings settings) => Settings = settings ?? throw new ArgumentNullException(nameof(settings));

    public void Resize(CardSize size) => Size = size;
}
