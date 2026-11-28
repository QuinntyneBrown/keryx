using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace Keryx.Infrastructure.Persistence;

/// <summary>
/// Stores a time as its instant in UTC, whatever offset it arrived with (L2-018 AC3): a schedule
/// slot in Toronto time, or the local time a feed dates an item with. PostgreSQL refuses a
/// <c>timestamp with time zone</c> of any other offset, and reads every one back in UTC.
/// </summary>
internal sealed class UtcTimeConverter() : ValueConverter<DateTimeOffset, DateTimeOffset>(
    value => value.ToUniversalTime(),
    value => value);
