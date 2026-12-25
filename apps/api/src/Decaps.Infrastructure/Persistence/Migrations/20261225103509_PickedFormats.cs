using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class PickedFormats : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "format_picked_by",
                table: "beer_codes",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "ix_beer_codes_format_picked_by",
                table: "beer_codes",
                column: "format_picked_by");

            migrationBuilder.AddForeignKey(
                name: "fk_beer_codes_members_format_picked_by",
                table: "beer_codes",
                column: "format_picked_by",
                principalTable: "members",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_beer_codes_members_format_picked_by",
                table: "beer_codes");

            migrationBuilder.DropIndex(
                name: "ix_beer_codes_format_picked_by",
                table: "beer_codes");

            migrationBuilder.DropColumn(
                name: "format_picked_by",
                table: "beer_codes");
        }
    }
}
