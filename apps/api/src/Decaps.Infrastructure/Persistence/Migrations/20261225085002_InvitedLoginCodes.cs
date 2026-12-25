using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class InvitedLoginCodes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "is_invited",
                table: "login_codes",
                type: "boolean",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "is_invited",
                table: "login_codes");
        }
    }
}
