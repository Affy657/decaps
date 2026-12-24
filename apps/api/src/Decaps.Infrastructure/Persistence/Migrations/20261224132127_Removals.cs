using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class Removals : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "removed_at",
                table: "collection_formats",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "version",
                table: "collection_beers",
                type: "integer",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                DELETE FROM collection_formats WHERE removed_at IS NOT NULL;
                DELETE FROM collection_beers AS beer
                WHERE NOT EXISTS (
                    SELECT FROM collection_formats AS format
                    WHERE format.member_id = beer.member_id AND format.beer_id = beer.beer_id);
                """);

            migrationBuilder.DropColumn(
                name: "removed_at",
                table: "collection_formats");

            migrationBuilder.DropColumn(
                name: "version",
                table: "collection_beers");
        }
    }
}
