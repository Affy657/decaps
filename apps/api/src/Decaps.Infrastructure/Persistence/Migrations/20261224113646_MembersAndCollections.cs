using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class MembersAndCollections : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "members",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    username = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    badge_color = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    language = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    adult_confirmed_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    username_key = table.Column<string>(type: "text", nullable: true, computedColumnSql: "lower(regexp_replace(normalize(username, NFD), '[\\u0300-\\u036F]', '', 'g'))", stored: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_members", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "collection_beers",
                columns: table => new
                {
                    member_id = table.Column<Guid>(type: "uuid", nullable: false),
                    beer_id = table.Column<Guid>(type: "uuid", nullable: false),
                    scan_id = table.Column<Guid>(type: "uuid", nullable: false),
                    added_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_collection_beers", x => new { x.member_id, x.beer_id });
                    table.ForeignKey(
                        name: "fk_collection_beers_beers_beer_id",
                        column: x => x.beer_id,
                        principalTable: "beers",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_collection_beers_members_member_id",
                        column: x => x.member_id,
                        principalTable: "members",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "collection_formats",
                columns: table => new
                {
                    format = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    member_id = table.Column<Guid>(type: "uuid", nullable: false),
                    beer_id = table.Column<Guid>(type: "uuid", nullable: false),
                    code = table.Column<string>(type: "character varying(14)", maxLength: 14, nullable: false),
                    scan_id = table.Column<Guid>(type: "uuid", nullable: false),
                    added_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_collection_formats", x => new { x.member_id, x.beer_id, x.format });
                    table.ForeignKey(
                        name: "fk_collection_formats_beer_codes_code",
                        column: x => x.code,
                        principalTable: "beer_codes",
                        principalColumn: "gtin",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_collection_formats_collection_beers_member_id_beer_id",
                        columns: x => new { x.member_id, x.beer_id },
                        principalTable: "collection_beers",
                        principalColumns: new[] { "member_id", "beer_id" },
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "ix_collection_beers_beer_id",
                table: "collection_beers",
                column: "beer_id");

            migrationBuilder.CreateIndex(
                name: "ix_collection_formats_code",
                table: "collection_formats",
                column: "code");

            migrationBuilder.CreateIndex(
                name: "ix_members_username_key",
                table: "members",
                column: "username_key",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "collection_formats");

            migrationBuilder.DropTable(
                name: "collection_beers");

            migrationBuilder.DropTable(
                name: "members");
        }
    }
}
