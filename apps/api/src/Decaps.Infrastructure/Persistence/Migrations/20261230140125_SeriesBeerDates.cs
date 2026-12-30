using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class SeriesBeerDates : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "joined_at",
                table: "series_beers",
                type: "timestamp with time zone",
                nullable: false,
                defaultValueSql: "now()");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "joined_at",
                table: "series_beers");
        }
    }
}
