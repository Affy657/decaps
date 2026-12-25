using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class Breweries : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "breweries",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    country = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    city = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: true),
                    founded_in = table.Column<int>(type: "integer", nullable: true),
                    name_key = table.Column<string>(type: "text", nullable: true, computedColumnSql: "lower(regexp_replace(normalize(name, NFD), '[\\u0300-\\u036F]', '', 'g'))", stored: true),
                    story_english = table.Column<string>(type: "character varying(600)", maxLength: 600, nullable: true),
                    story_french = table.Column<string>(type: "character varying(600)", maxLength: 600, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_breweries", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "beer_infos",
                columns: table => new
                {
                    beer_id = table.Column<Guid>(type: "uuid", nullable: false),
                    brewery_id = table.Column<Guid>(type: "uuid", nullable: true),
                    story_english = table.Column<string>(type: "character varying(600)", maxLength: 600, nullable: true),
                    story_french = table.Column<string>(type: "character varying(600)", maxLength: 600, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_beer_infos", x => x.beer_id);
                    table.ForeignKey(
                        name: "fk_beer_infos_beers_beer_id",
                        column: x => x.beer_id,
                        principalTable: "beers",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "fk_beer_infos_breweries_brewery_id",
                        column: x => x.brewery_id,
                        principalTable: "breweries",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_beer_infos_brewery_id",
                table: "beer_infos",
                column: "brewery_id");

            migrationBuilder.CreateIndex(
                name: "ix_breweries_name_key",
                table: "breweries",
                column: "name_key",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "beer_infos");

            migrationBuilder.DropTable(
                name: "breweries");
        }
    }
}
