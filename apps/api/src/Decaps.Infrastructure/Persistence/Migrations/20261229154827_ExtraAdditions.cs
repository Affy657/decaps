using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ExtraAdditions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_collection_extras_extras_extra_id",
                table: "collection_extras");

            migrationBuilder.DropForeignKey(
                name: "fk_extra_codes_extras_extra_id",
                table: "extra_codes");

            migrationBuilder.CreateTable(
                name: "extra_additions",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    gtin = table.Column<string>(type: "character varying(14)", maxLength: 14, nullable: false),
                    extra_id = table.Column<Guid>(type: "uuid", nullable: true),
                    name = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                    photo = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: true),
                    added_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    member_id = table.Column<Guid>(type: "uuid", nullable: true),
                    status = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    decided_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_extra_additions", x => x.id);
                    table.ForeignKey(
                        name: "fk_extra_additions_extras_extra_id",
                        column: x => x.extra_id,
                        principalTable: "extras",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "fk_extra_additions_members_member_id",
                        column: x => x.member_id,
                        principalTable: "members",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateIndex(
                name: "ix_extra_additions_extra_id",
                table: "extra_additions",
                column: "extra_id");

            migrationBuilder.CreateIndex(
                name: "ix_extra_additions_member_id_added_at",
                table: "extra_additions",
                columns: new[] { "member_id", "added_at" });

            migrationBuilder.AddForeignKey(
                name: "fk_collection_extras_extras_extra_id",
                table: "collection_extras",
                column: "extra_id",
                principalTable: "extras",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "fk_extra_codes_extras_extra_id",
                table: "extra_codes",
                column: "extra_id",
                principalTable: "extras",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_collection_extras_extras_extra_id",
                table: "collection_extras");

            migrationBuilder.DropForeignKey(
                name: "fk_extra_codes_extras_extra_id",
                table: "extra_codes");

            migrationBuilder.DropTable(
                name: "extra_additions");

            migrationBuilder.AddForeignKey(
                name: "fk_collection_extras_extras_extra_id",
                table: "collection_extras",
                column: "extra_id",
                principalTable: "extras",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "fk_extra_codes_extras_extra_id",
                table: "extra_codes",
                column: "extra_id",
                principalTable: "extras",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
