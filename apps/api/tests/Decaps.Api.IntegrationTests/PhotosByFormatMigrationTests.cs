using AwesomeAssertions;
using Decaps.Domain.Beers;
using Decaps.Domain.Photos;
using Decaps.Infrastructure.Persistence;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Api.IntegrationTests;

public sealed class PhotosByFormatMigrationTests(PostgresApiFixture database) : IClassFixture<PostgresApiFixture>
{
    private const string BeforeThePhotosByFormat = "AdditionOrigin";
    private const string Photo = "0123456789abcdef0123456789abcdef";

    [Theory]
    [InlineData(false, BeerFormat.Can33)]
    [InlineData(true, BeerFormat.Bottle33)]
    public async Task Gives_the_photo_of_a_beer_to_the_format_that_a_member_photographed_first(
        bool isPhotographed,
        BeerFormat expected)
    {
        using var scope = database.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        var beer = Guid.CreateVersion7();
        var (can, bottle) = (SampleCodes.Next().Value, SampleCodes.Next().Value);
        var now = DateTimeOffset.UtcNow;
        await database.MigrateAsync(BeforeThePhotosByFormat);
        await context.Database.ExecuteSqlAsync(
            $"""
            INSERT INTO beers (id, name, photo) VALUES ({beer}, 'La Factice Blonde', {Photo});
            INSERT INTO beer_codes (gtin, beer_id, format, is_pack)
            VALUES ({can}, {beer}, 'Can33', false), ({bottle}, {beer}, 'Bottle33', false);
            """,
            TestContext.Current.CancellationToken);
        if (isPhotographed)
        {
            await context.Database.ExecuteSqlAsync(
                $"""
                INSERT INTO additions (id, beer_id, gtin, format, photo, is_photo, added_at, status)
                VALUES
                    ({Guid.CreateVersion7()}, {beer}, {can}, 'Can33', {Photo}, false, {now}, 'Approved'),
                    ({Guid.CreateVersion7()}, {beer}, {bottle}, 'Can50', {Photo}, false, {now.AddHours(-1)}, 'Approved'),
                    ({Guid.CreateVersion7()}, {beer}, {can}, 'Can33', {Photo}, false, {now.AddHours(-2)}, 'Rejected');
                """,
                TestContext.Current.CancellationToken);
        }

        await database.MigrateAsync();

        var id = new BeerId(beer);
        (await context.Beers.SingleAsync(stored => stored.Id == id, TestContext.Current.CancellationToken))
            .Photos.Should().Equal(new BeerPhoto(expected, new PhotoName(Photo)));
    }
}
