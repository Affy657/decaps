using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class BeerFormatsAndPacks : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_beer_codes_beers_beer_id",
                table: "beer_codes");

            migrationBuilder.RenameColumn(
                name: "container",
                table: "beer_codes",
                newName: "format");

            migrationBuilder.Sql(
                """
                UPDATE beer_codes SET format = beers.default_container
                FROM beers WHERE beers.id = beer_codes.beer_id AND beer_codes.format IS NULL;
                """);

            migrationBuilder.DropColumn(
                name: "cap_color",
                table: "beers");

            migrationBuilder.DropColumn(
                name: "default_container",
                table: "beers");

            migrationBuilder.DropColumn(
                name: "label_color",
                table: "beers");

            migrationBuilder.AlterColumn<Guid>(
                name: "beer_id",
                table: "beer_codes",
                type: "uuid",
                nullable: true,
                oldClrType: typeof(Guid),
                oldType: "uuid");

            migrationBuilder.AddColumn<bool>(
                name: "is_pack",
                table: "beer_codes",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddCheckConstraint(
                name: "ck_beer_codes_beer_or_pack",
                table: "beer_codes",
                sql: "CASE WHEN is_pack THEN format IS NULL AND volume_centiliters IS NULL ELSE beer_id IS NOT NULL END");

            migrationBuilder.AddForeignKey(
                name: "fk_beer_codes_beers_beer_id",
                table: "beer_codes",
                column: "beer_id",
                principalTable: "beers",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_beer_codes_beers_beer_id",
                table: "beer_codes");

            migrationBuilder.DropCheckConstraint(
                name: "ck_beer_codes_beer_or_pack",
                table: "beer_codes");

            migrationBuilder.Sql("DELETE FROM beer_codes WHERE is_pack;");

            migrationBuilder.DropColumn(
                name: "is_pack",
                table: "beer_codes");

            migrationBuilder.RenameColumn(
                name: "format",
                table: "beer_codes",
                newName: "container");

            migrationBuilder.AddColumn<string>(
                name: "cap_color",
                table: "beers",
                type: "character varying(7)",
                maxLength: 7,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "default_container",
                table: "beers",
                type: "character varying(120)",
                maxLength: 120,
                nullable: false,
                defaultValue: "Bottle33");

            migrationBuilder.AddColumn<string>(
                name: "label_color",
                table: "beers",
                type: "character varying(7)",
                maxLength: 7,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AlterColumn<Guid>(
                name: "beer_id",
                table: "beer_codes",
                type: "uuid",
                nullable: false,
                oldClrType: typeof(Guid),
                oldType: "uuid",
                oldNullable: true);

            migrationBuilder.AddForeignKey(
                name: "fk_beer_codes_beers_beer_id",
                table: "beer_codes",
                column: "beer_id",
                principalTable: "beers",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
