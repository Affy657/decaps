using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class Initial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "beers",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    name = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    brand = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    variant = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    style = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    color = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    alcohol_by_volume = table.Column<decimal>(type: "numeric(4,1)", precision: 4, scale: 1, nullable: true),
                    default_container = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    label_color = table.Column<string>(type: "character varying(7)", maxLength: 7, nullable: false),
                    cap_color = table.Column<string>(type: "character varying(7)", maxLength: 7, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_beers", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "beer_codes",
                columns: table => new
                {
                    gtin = table.Column<string>(type: "character varying(14)", maxLength: 14, nullable: false),
                    beer_id = table.Column<string>(type: "character varying(120)", nullable: false),
                    volume_centiliters = table.Column<decimal>(type: "numeric(5,1)", precision: 5, scale: 1, nullable: true),
                    container = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_beer_codes", x => x.gtin);
                    table.ForeignKey(
                        name: "fk_beer_codes_beers_beer_id",
                        column: x => x.beer_id,
                        principalTable: "beers",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "ix_beer_codes_beer_id",
                table: "beer_codes",
                column: "beer_id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "beer_codes");

            migrationBuilder.DropTable(
                name: "beers");
        }
    }
}
