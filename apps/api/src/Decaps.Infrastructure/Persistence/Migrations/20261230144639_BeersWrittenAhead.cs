using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class BeersWrittenAhead : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "is_written_ahead",
                table: "beers",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "typed_name",
                table: "additions",
                type: "character varying(160)",
                maxLength: 160,
                nullable: true);

            migrationBuilder.Sql(
                """
                UPDATE beers
                SET is_written_ahead = TRUE
                WHERE substring(id::text, 15, 1) = '8'
                    OR EXISTS (
                        SELECT 1
                        FROM catalog_facts
                        WHERE catalog_facts.beer_id = beers.id
                            AND catalog_facts.field = 'Name'
                            AND catalog_facts.undone_at IS NULL)
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "is_written_ahead",
                table: "beers");

            migrationBuilder.DropColumn(
                name: "typed_name",
                table: "additions");
        }
    }
}
