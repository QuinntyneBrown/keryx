namespace Keryx.Domain.Dashboards;

/// <summary>
/// The settings that narrow one card's data: an immutable map of setting name to value, sorted by
/// name (ADR 0017). A count is held as its digits and written on the wire as a number.
/// </summary>
public sealed class CardSettings
{
    private CardSettings(IEnumerable<KeyValuePair<string, string>> values) =>
        Values = new SortedDictionary<string, string>(values.ToDictionary(pair => pair.Key, pair => pair.Value, StringComparer.Ordinal), StringComparer.Ordinal);

    public static CardSettings Empty { get; } = new([]);

    /// <summary>Each setting's name and value, sorted by name.</summary>
    public IReadOnlyDictionary<string, string> Values { get; }

    /// <summary>Settings as stored: read back exactly as they were saved.</summary>
    public static CardSettings Of(IEnumerable<KeyValuePair<string, string>> values)
    {
        ArgumentNullException.ThrowIfNull(values);
        return new(values);
    }

    /// <summary>The value of one setting, or null when the card has none of that name.</summary>
    public string? this[string name] => Values.TryGetValue(name, out var value) ? value : null;
}
