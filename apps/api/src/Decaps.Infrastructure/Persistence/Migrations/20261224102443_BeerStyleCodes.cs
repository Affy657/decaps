using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class BeerStyleCodes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "style",
                table: "beers",
                type: "character varying(120)",
                maxLength: 120,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "character varying(160)",
                oldMaxLength: 160);

            migrationBuilder.Sql(
                """
                UPDATE beers SET style = CASE style
                    WHEN 'Lager' THEN 'Lager'
                    WHEN 'Pils' THEN 'Lager'
                    WHEN 'Pale Ale' THEN 'PaleAle'
                    WHEN 'IPA' THEN 'Ipa'
                    WHEN 'Abbaye' THEN 'Abbey'
                    WHEN 'Trappiste' THEN 'Trappist'
                    WHEN 'Triple' THEN 'Tripel'
                    WHEN 'Garde' THEN 'Farmhouse'
                    WHEN 'Saison' THEN 'Farmhouse'
                    WHEN 'Stout' THEN 'Stout'
                    WHEN 'Lambic' THEN 'Sour'
                    WHEN 'Sour' THEN 'Sour'
                    WHEN 'Fruitée' THEN 'Fruit'
                    WHEN 'Aromatisée' THEN 'Fruit'
                    WHEN 'Radler' THEN 'Radler'
                END;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "style",
                table: "beers",
                type: "character varying(160)",
                maxLength: 160,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "character varying(120)",
                oldMaxLength: 120,
                oldNullable: true);
        }
    }
}
