using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class FreeScannedCodes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_collection_formats_beer_codes_code",
                table: "collection_formats");

            migrationBuilder.DropIndex(
                name: "ix_collection_formats_code",
                table: "collection_formats");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateIndex(
                name: "ix_collection_formats_code",
                table: "collection_formats",
                column: "code");

            migrationBuilder.AddForeignKey(
                name: "fk_collection_formats_beer_codes_code",
                table: "collection_formats",
                column: "code",
                principalTable: "beer_codes",
                principalColumn: "gtin",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
