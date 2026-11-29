using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Keryx.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class StagedArticleStagedAt : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "StagedAt",
                table: "StagedArticles",
                type: "timestamp with time zone",
                nullable: false,
                defaultValue: new DateTimeOffset(new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)));

            // The rows of a run still staged when this runs take the run's start (Live cards design).
            migrationBuilder.Sql(
                """
                UPDATE "StagedArticles" AS staged
                SET "StagedAt" = run."StartedAt"
                FROM "Runs" AS run
                WHERE run."Id" = staged."RunId";
                """);

            migrationBuilder.CreateIndex(
                name: "IX_StagedArticles_RunId_StagedAt",
                table: "StagedArticles",
                columns: new[] { "RunId", "StagedAt" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_StagedArticles_RunId_StagedAt",
                table: "StagedArticles");

            migrationBuilder.DropColumn(
                name: "StagedAt",
                table: "StagedArticles");
        }
    }
}
