using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class Series : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "series",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    title_key = table.Column<string>(type: "text", nullable: true, computedColumnSql: "lower(regexp_replace(normalize(title_french, NFD), '[\\u0300-\\u036F]', '', 'g'))", stored: true),
                    version = table.Column<int>(type: "integer", nullable: false),
                    story_english = table.Column<string>(type: "character varying(600)", maxLength: 600, nullable: true),
                    story_french = table.Column<string>(type: "character varying(600)", maxLength: 600, nullable: true),
                    title_english = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    title_french = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_series", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "series_beers",
                columns: table => new
                {
                    series_id = table.Column<Guid>(type: "uuid", nullable: false),
                    beer_id = table.Column<Guid>(type: "uuid", nullable: false),
                    place = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_series_beers", x => new { x.series_id, x.beer_id });
                    table.ForeignKey(
                        name: "fk_series_beers_beers_beer_id",
                        column: x => x.beer_id,
                        principalTable: "beers",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "fk_series_beers_series_series_id",
                        column: x => x.series_id,
                        principalTable: "series",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "ix_series_title_key",
                table: "series",
                column: "title_key",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_series_beers_beer_id",
                table: "series_beers",
                column: "beer_id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "series_beers");

            migrationBuilder.DropTable(
                name: "series");
        }
    }
}
