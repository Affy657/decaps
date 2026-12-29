using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class SecondCheck : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "admin_proven_at",
                table: "sessions",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "admin_keys",
                columns: table => new
                {
                    email_hash = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    sealed_secret = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    sealed_proposal = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    recovery_code_hashes = table.Column<string[]>(type: "text[]", nullable: false),
                    last_step = table.Column<long>(type: "bigint", nullable: false),
                    wrong_codes = table.Column<int>(type: "integer", nullable: false),
                    paused_until = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_admin_keys", x => x.email_hash);
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "admin_keys");

            migrationBuilder.DropColumn(
                name: "admin_proven_at",
                table: "sessions");
        }
    }
}
