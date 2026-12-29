using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Decaps.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class BreweryCoordinates : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "coordinates_latitude",
                table: "breweries",
                type: "numeric(8,5)",
                precision: 8,
                scale: 5,
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "coordinates_longitude",
                table: "breweries",
                type: "numeric(8,5)",
                precision: 8,
                scale: 5,
                nullable: true);

            migrationBuilder.Sql(
                """
                UPDATE breweries
                SET coordinates_latitude = known.latitude, coordinates_longitude = known.longitude
                FROM (VALUES
                    ('01a2c2c1-6c18-72dc-b0b3-2600d396ac03'::uuid, 'Berkel-Enschot', 51.5825, 5.14139),
                    ('01a2bf9e-b656-7219-ab06-0e7d93cf2cba'::uuid, 'Saint-Louis', 38.62727, -90.19789),
                    ('01a2c2c1-7066-72ae-b1be-d9f5b0969c6b'::uuid, 'Tokyo', 35.6895, 139.69171),
                    ('4dda8bc7-ef11-8795-91bd-251f62f00c7f'::uuid, 'Chimay', 50.04856, 4.31712),
                    ('01a2c2c1-7884-7427-8233-8bdaf8595e4f'::uuid, 'Udine', 46.0693, 13.23715),
                    ('01a2c2c1-7726-7500-9b21-8b251ca0cf13'::uuid, 'Rome', 41.89193, 12.51133),
                    ('01a2c2c1-7474-73d6-9721-63f5c8259a46'::uuid, 'Bangkok', 13.75398, 100.50144),
                    ('798e1d7a-6b6a-870d-9448-4ee85a905df6'::uuid, 'Saint-Sylvestre-Cappel', 50.77625, 2.55622),
                    ('acb3d7a9-7526-8bb8-97cc-d42d2b35dbb6'::uuid, 'Opwijk', 50.96724, 4.18442),
                    ('883b40fa-b585-8175-be40-342c303fabec'::uuid, 'Louvain', 50.87959, 4.70093),
                    ('0d029068-0fd8-8a09-98b6-65b1c0adaf48'::uuid, 'Buggenhout', 51.0159, 4.20173),
                    ('c02c8b91-b3b2-8b3f-854b-d963920f06ba'::uuid, 'Bénifontaine', 50.4877, 2.8311),
                    ('73cd8f51-ab12-8a34-ac5f-31d528582d3a'::uuid, 'Péruwelz', 50.50819, 3.59373),
                    ('2b137e8a-17fd-8ba7-99c0-d09975881681'::uuid, 'Achouffe', 50.1506, 5.7453),
                    ('e8322dcf-b0d5-8f8d-aa2f-f2e77d79eb2c'::uuid, 'Villers-devant-Orval', 49.63972, 5.34889),
                    ('01a2c2ca-2357-7e59-9fb3-182c61d4fdc6'::uuid, 'Anvers', 51.22047, 4.40026),
                    ('a3b06864-641f-84cb-863f-f47bf6b5a5bf'::uuid, 'Rochefort', 50.1631, 5.2216),
                    ('cf61fb5a-3341-8751-bcb6-459ebfca27be'::uuid, 'Westmalle', 51.29767, 4.69013),
                    ('01a2c2bc-2474-78d5-bd60-2cd0afe78c67'::uuid, 'La Motte-Servolex', 45.59702, 5.86724),
                    ('01a2c2c1-7de4-733d-b8dc-fe4f959797f3'::uuid, 'Blaringhem', 50.6911, 2.40321),
                    ('bd3e7ce9-45df-8e84-96ac-3d4efd362c7a'::uuid, 'Mons-en-Barœul', 50.63333, 3.11667),
                    ('898c4c70-f441-89cb-96a1-fab6267159e9'::uuid, 'Pipaix', 50.58297, 3.57956),
                    ('01a2c2bc-1b56-7c2c-aeb6-af4944f97ed7'::uuid, 'Tourpes', 50.57199, 3.65076),
                    ('7689daea-6bfa-833b-b580-3217c82057be'::uuid, 'Jenlain', 50.31164, 3.62872),
                    ('bec8832a-72a6-8d39-b3ea-f0966817ca8f'::uuid, 'Arques', 50.73375, 2.30237),
                    ('e4521a5f-7009-85e1-b70a-79099134cb80'::uuid, 'Boortmeerbeek', 50.97929, 4.57443),
                    ('75afa082-d8f0-8143-86dd-d00b90fd97be'::uuid, 'Hoegaarden', 50.7756, 4.88952),
                    ('52285362-7768-876f-ba90-037a038058d8'::uuid, 'Melle', 51.00232, 3.80526),
                    ('01a2c2bc-1eb2-71b6-a477-bea51d278546'::uuid, 'Le Roc-Saint-André', 47.8653, -2.4478),
                    ('01a2c2bc-2050-7f55-9250-dc33e06ac91d'::uuid, 'Saverne', 48.74164, 7.36221),
                    ('5a203c88-3db0-8189-8af9-cfdeda21404e'::uuid, 'Vlezenbeek', 50.80778, 4.23197),
                    ('b7f1f3de-6675-8912-bd17-6429477defd3'::uuid, 'Hochfelden', 48.75738, 7.56769),
                    ('41f7d190-5ccb-89bf-bceb-a3f58c5c65c9'::uuid, 'Furiani', 42.65847, 9.41446),
                    ('e48e051c-a70b-89d4-8bae-bc39b0147539'::uuid, 'Aix-Noulette', 50.42568, 2.70554),
                    ('01a2c2bc-25fc-7fda-8723-5ad81d6c7245'::uuid, 'Le Rœulx', 50.50365, 4.11163),
                    ('01a2c2c1-6d99-7511-a100-d4690826ff07'::uuid, 'Watou', 50.85864, 2.62074),
                    ('c6a4c1b6-cf77-8a7a-af33-52ba2846fe69'::uuid, 'Izegem', 50.91396, 3.21378),
                    ('01a2c2c1-7f3d-779f-89c0-603736a4610c'::uuid, 'Ploegsteert', 50.72659, 2.88019),
                    ('c187eab0-9a9c-8edb-beb6-a056c41c52f5'::uuid, 'Obernai', 48.46313, 7.481),
                    ('01a2c2bc-27c8-7a9e-9c40-88dad520ba1c'::uuid, 'Ellon', 57.36405, -2.07313),
                    ('01a2c2c1-7c8d-7434-b22e-b88e1d2858d6'::uuid, 'New York', 40.6501, -73.94958),
                    ('01a2c2c3-770b-769f-b661-a84df9c9c769'::uuid, 'České Budějovice', 48.97447, 14.47434),
                    ('e3e533ef-51df-8d65-a87d-de8daabb0b72'::uuid, 'Copenhague', 55.67594, 12.56553),
                    ('01a2c2c1-71c6-7a7a-b684-aa8cc1833370'::uuid, 'Barcelone', 41.38879, 2.15899),
                    ('01a2c2bc-1d15-7572-a6f7-937446a4e007'::uuid, 'Bruges', 51.20892, 3.22424),
                    ('711865b1-a483-8647-87f7-4c4def7fb14d'::uuid, 'Breendonk', 51.04301, 4.32364),
                    ('01a2c2c3-7587-77b5-a0e0-a16eabf7ea4f'::uuid, 'Erding', 48.30603, 11.90686),
                    ('01a2c2bc-2315-7b61-b53d-289fc95d6f39'::uuid, 'Pantin', 48.89437, 2.40935),
                    ('23f9dc47-7b9c-87d8-9fcb-4001cc24cd69'::uuid, 'Mexico', 19.42847, -99.12766),
                    ('661721a2-1c10-8226-a0d8-bd42a88f7ede'::uuid, 'Dublin', 53.33306, -6.24889),
                    ('ddfa0c8c-286d-8083-b369-585d046f5ef3'::uuid, 'Amsterdam', 52.37403, 4.88969),
                    ('01a2c2c1-6f0a-7a4d-b933-11abba5fbe0c'::uuid, 'Malines', 51.02574, 4.47762),
                    ('01a2c2c3-7869-7a28-bf3f-2813164205c9'::uuid, 'Petaluma', 38.23242, -122.63665),
                    ('01a2c2c1-7b2f-76d8-9bf7-e5aa9adb1cd8'::uuid, 'Madrid', 40.4165, -3.70256),
                    ('01a2c2c3-79c5-7f97-8ceb-842a7388a392'::uuid, 'Kobbegem', 50.90996, 4.25048),
                    ('01a2c2bc-21b2-7351-ad69-c7cb2c93f537'::uuid, 'Tarare', 45.89614, 4.433),
                    ('01a2c2bc-2959-7efb-a522-d4d61ea203db'::uuid, 'Munich', 48.13743, 11.57549),
                    ('01a2c2c1-7324-70ed-8cff-431d9cafa966'::uuid, 'Plzeň', 49.74747, 13.37759),
                    ('01a2bf9e-b2db-7fd8-ab73-9e4ee238371c'::uuid, 'Enschede', 52.21833, 6.89583),
                    ('01a2bf9e-b4c6-7e2e-90eb-c73393fa8838'::uuid, 'Lieshout', 51.52036, 5.59479),
                    ('01a2c2c1-79d1-7f7b-8f6c-6094392e1ecf'::uuid, 'Leça do Balio', 41.21201, -8.63422),
                    ('01a2c2c1-75bc-7198-804d-356a90bc9149'::uuid, 'Qingdao', 36.06488, 120.38042)
                ) AS known (id, city, latitude, longitude)
                WHERE breweries.id = known.id AND breweries.city = known.city;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "coordinates_latitude",
                table: "breweries");

            migrationBuilder.DropColumn(
                name: "coordinates_longitude",
                table: "breweries");
        }
    }
}
