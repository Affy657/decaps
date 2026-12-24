using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class NeutralBeerIdentifiers : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                CREATE FUNCTION pg_temp.catalog_identifier(name text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$
                    SELECT encode(
                        set_byte(
                            set_byte(hash, 6, (get_byte(hash, 6) & 15) | 128),
                            8,
                            (get_byte(hash, 8) & 63) | 128),
                        'hex')::uuid
                    FROM (SELECT substring(sha256(convert_to(name, 'UTF8')) FROM 1 FOR 16) AS hash) AS hashed
                $$;

                ALTER TABLE beer_codes DROP CONSTRAINT fk_beer_codes_beers_beer_id;
                ALTER TABLE beers ALTER COLUMN id TYPE uuid USING pg_temp.catalog_identifier(id);
                ALTER TABLE beer_codes ALTER COLUMN beer_id TYPE uuid USING pg_temp.catalog_identifier(beer_id);
                ALTER TABLE beer_codes ADD CONSTRAINT fk_beer_codes_beers_beer_id
                    FOREIGN KEY (beer_id) REFERENCES beers (id) ON DELETE CASCADE;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                ALTER TABLE beer_codes DROP CONSTRAINT fk_beer_codes_beers_beer_id;
                ALTER TABLE beers ALTER COLUMN id TYPE character varying(120);
                ALTER TABLE beer_codes ALTER COLUMN beer_id TYPE character varying(120);
                ALTER TABLE beer_codes ADD CONSTRAINT fk_beer_codes_beers_beer_id
                    FOREIGN KEY (beer_id) REFERENCES beers (id) ON DELETE CASCADE;
                """);
        }
    }
}
