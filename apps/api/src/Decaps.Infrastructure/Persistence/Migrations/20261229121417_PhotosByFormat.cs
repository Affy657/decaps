using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class PhotosByFormat : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "beer_photos",
                columns: table => new
                {
                    format = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    beer_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_beer_photos", x => new { x.beer_id, x.format });
                    table.ForeignKey(
                        name: "fk_beer_photos_beers_beer_id",
                        column: x => x.beer_id,
                        principalTable: "beers",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.Sql(
                """
                INSERT INTO beer_photos (beer_id, format, name)
                SELECT beers.id, photographed.format, beers.photo
                FROM beers
                CROSS JOIN LATERAL (
                    SELECT COALESCE(
                        (
                            SELECT COALESCE(beer_codes.format, additions.format)
                            FROM additions
                            LEFT JOIN beer_codes ON beer_codes.gtin = additions.gtin
                                AND beer_codes.beer_id = additions.beer_id
                            WHERE additions.beer_id = beers.id
                                AND additions.photo IS NOT NULL
                                AND additions.status <> 'Rejected'
                            ORDER BY additions.added_at
                            LIMIT 1
                        ),
                        (
                            SELECT beer_codes.format
                            FROM beer_codes
                            WHERE beer_codes.beer_id = beers.id AND beer_codes.format IS NOT NULL
                            ORDER BY beer_codes.gtin
                            LIMIT 1
                        )) AS format
                ) AS photographed
                WHERE beers.photo IS NOT NULL AND photographed.format IS NOT NULL;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "beer_photos");
        }
    }
}
