using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class Tastes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<short>(
                name: "taste_bitter",
                table: "collection_beers",
                type: "smallint",
                nullable: true);

            migrationBuilder.AddColumn<short>(
                name: "taste_fruity",
                table: "collection_beers",
                type: "smallint",
                nullable: true);

            migrationBuilder.AddColumn<short>(
                name: "taste_roasted",
                table: "collection_beers",
                type: "smallint",
                nullable: true);

            migrationBuilder.AddColumn<short>(
                name: "taste_sour",
                table: "collection_beers",
                type: "smallint",
                nullable: true);

            migrationBuilder.AddColumn<short>(
                name: "taste_sweet",
                table: "collection_beers",
                type: "smallint",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "taste_bitter",
                table: "collection_beers");

            migrationBuilder.DropColumn(
                name: "taste_fruity",
                table: "collection_beers");

            migrationBuilder.DropColumn(
                name: "taste_roasted",
                table: "collection_beers");

            migrationBuilder.DropColumn(
                name: "taste_sour",
                table: "collection_beers");

            migrationBuilder.DropColumn(
                name: "taste_sweet",
                table: "collection_beers");
        }
    }
}
