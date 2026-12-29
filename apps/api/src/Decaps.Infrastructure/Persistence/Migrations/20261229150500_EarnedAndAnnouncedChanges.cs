using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class EarnedAndAnnouncedChanges : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "announced_at",
                table: "change_requests",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "earned_facts",
                table: "change_requests",
                type: "integer",
                nullable: true);

            migrationBuilder.Sql(
                "UPDATE change_requests SET announced_at = decided_at WHERE decided_at IS NOT NULL;");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "announced_at",
                table: "change_requests");

            migrationBuilder.DropColumn(
                name: "earned_facts",
                table: "change_requests");
        }
    }
}
