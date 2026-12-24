using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class CatalogPhotos : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "photo",
                table: "beers",
                type: "character varying(32)",
                maxLength: 32,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "photo",
                table: "beers");
        }
    }
}
