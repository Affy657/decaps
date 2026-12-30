using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ScreenOfLoginCodesAndMailboxes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "mailbox_hash",
                table: "sign_ups",
                type: "character varying(64)",
                maxLength: 64,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "mailbox_hash",
                table: "members",
                type: "character varying(64)",
                maxLength: 64,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "screen",
                table: "login_codes",
                type: "character varying(64)",
                maxLength: 64,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "visitor",
                table: "login_codes",
                type: "character varying(64)",
                maxLength: 64,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "mailbox_hash",
                table: "exclusions",
                type: "character varying(64)",
                maxLength: 64,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "mailbox_hash",
                table: "sign_ups");

            migrationBuilder.DropColumn(
                name: "mailbox_hash",
                table: "members");

            migrationBuilder.DropColumn(
                name: "screen",
                table: "login_codes");

            migrationBuilder.DropColumn(
                name: "visitor",
                table: "login_codes");

            migrationBuilder.DropColumn(
                name: "mailbox_hash",
                table: "exclusions");
        }
    }
}
