using System.Text.Json;
using Keryx.Domain.Dashboards;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Keryx.Infrastructure.Persistence.Configurations;

/// <summary>
/// Dashboards (Keep named dashboards design): one name per owner, whatever the case; the version
/// a change is checked against; and their cards, deleted with them.
/// </summary>
internal sealed class DashboardConfiguration : IEntityTypeConfiguration<Dashboard>
{
    public void Configure(EntityTypeBuilder<Dashboard> builder)
    {
        builder.ToTable("Dashboards");
        builder.HasKey(dashboard => dashboard.Id);
        builder.Property(dashboard => dashboard.PublicId).HasMaxLength(SourceConfiguration.PublicIdLength);
        builder.HasIndex(dashboard => dashboard.PublicId).IsUnique();
        builder.Property(dashboard => dashboard.OwnerSubjectId).HasMaxLength(255);
        builder.Property(dashboard => dashboard.Name).HasMaxLength(DashboardName.MaxLength);
        builder.Property(dashboard => dashboard.NormalizedName).HasMaxLength(DashboardName.MaxLength);
        builder.HasIndex(dashboard => new { dashboard.OwnerSubjectId, dashboard.NormalizedName }).IsUnique();
        builder.Property(dashboard => dashboard.Version).IsConcurrencyToken();
        builder.HasMany(dashboard => dashboard.Cards).WithOne().HasForeignKey(card => card.DashboardId).OnDelete(DeleteBehavior.Cascade);
        builder.Navigation(dashboard => dashboard.Cards).UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}

/// <summary>
/// A dashboard's cards: the type and size stored as their words, the settings as a small JSON
/// object sorted by name, which nothing queries inside (ADR 0017).
/// </summary>
internal sealed class DashboardCardConfiguration : IEntityTypeConfiguration<DashboardCard>
{
    public void Configure(EntityTypeBuilder<DashboardCard> builder)
    {
        builder.ToTable("DashboardCards");
        builder.HasKey(card => card.Id);
        builder.Property(card => card.PublicId).HasMaxLength(SourceConfiguration.PublicIdLength);
        builder.HasIndex(card => card.PublicId).IsUnique();
        builder.Property(card => card.Type).HasConversion(type => Word(type.ToString()), word => Enum.Parse<CardType>(Name(word), ignoreCase: true)).HasMaxLength(32);
        builder.Property(card => card.Size).HasConversion(size => Word(size.ToString()), word => Enum.Parse<CardSize>(Name(word), ignoreCase: true)).HasMaxLength(16);
        builder.Property(card => card.Title).HasMaxLength(DashboardCard.MaxTitleLength);
        builder.Property(card => card.Settings)
            .HasConversion(
                settings => JsonSerializer.Serialize(settings.Values.ToDictionary(pair => pair.Key, pair => pair.Value, StringComparer.Ordinal), JsonSerializerOptions.Default),
                json => CardSettings.Of(JsonSerializer.Deserialize<Dictionary<string, string>>(json, JsonSerializerOptions.Default) ?? new Dictionary<string, string>()),
                new ValueComparer<CardSettings>(
                    (left, right) => left!.Values.SequenceEqual(right!.Values),
                    settings => settings.Values.Aggregate(0, (hash, pair) => HashCode.Combine(hash, pair.Key, pair.Value)),
                    settings => CardSettings.Of(settings.Values)))
            .HasMaxLength(1024);
        builder.HasIndex(card => new { card.DashboardId, card.Position });
    }

    private static string Word(string name) => JsonNamingPolicy.SnakeCaseLower.ConvertName(name);

    private static string Name(string word) => word.Replace("_", string.Empty, StringComparison.Ordinal);
}

/// <summary>
/// One row per staff member who has dashboards: their default. Its key, the subject id, lets the
/// default be created once however many first visits race (ADR 0020).
/// </summary>
internal sealed class StaffDashboardsConfiguration : IEntityTypeConfiguration<StaffDashboards>
{
    public void Configure(EntityTypeBuilder<StaffDashboards> builder)
    {
        builder.ToTable("StaffDashboards");
        builder.HasKey(row => row.OwnerSubjectId);
        builder.Property(row => row.OwnerSubjectId).HasMaxLength(255);
        builder.HasOne(row => row.DefaultDashboard).WithMany().HasForeignKey(row => row.DefaultDashboardId).OnDelete(DeleteBehavior.Restrict);
        builder.Property(row => row.Version).IsConcurrencyToken();
    }
}
