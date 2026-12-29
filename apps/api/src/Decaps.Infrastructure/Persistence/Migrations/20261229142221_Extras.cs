using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class Extras : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "extras",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    family = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    format = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    photo = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_extras", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "collection_extras",
                columns: table => new
                {
                    member_id = table.Column<Guid>(type: "uuid", nullable: false),
                    extra_id = table.Column<Guid>(type: "uuid", nullable: false),
                    added_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    rating = table.Column<decimal>(type: "numeric(2,1)", precision: 2, scale: 1, nullable: true),
                    is_liked = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_collection_extras", x => new { x.member_id, x.extra_id });
                    table.ForeignKey(
                        name: "fk_collection_extras_extras_extra_id",
                        column: x => x.extra_id,
                        principalTable: "extras",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_collection_extras_members_member_id",
                        column: x => x.member_id,
                        principalTable: "members",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "extra_codes",
                columns: table => new
                {
                    gtin = table.Column<string>(type: "character varying(14)", maxLength: 14, nullable: false),
                    extra_id = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_extra_codes", x => x.gtin);
                    table.ForeignKey(
                        name: "fk_extra_codes_extras_extra_id",
                        column: x => x.extra_id,
                        principalTable: "extras",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_collection_extras_extra_id",
                table: "collection_extras",
                column: "extra_id");

            migrationBuilder.CreateIndex(
                name: "ix_extra_codes_extra_id",
                table: "extra_codes",
                column: "extra_id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "collection_extras");

            migrationBuilder.DropTable(
                name: "extra_codes");

            migrationBuilder.DropTable(
                name: "extras");
        }
    }
}
