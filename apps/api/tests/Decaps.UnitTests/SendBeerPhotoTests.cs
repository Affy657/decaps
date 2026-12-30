using AwesomeAssertions;
using Decaps.Application.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Tests;

namespace Decaps.UnitTests;

public sealed class SendBeerPhotoTests
{
    private static readonly MemberId Adrien = new(Guid.CreateVersion7());
    private static readonly DateTimeOffset Now = new(2026, 12, 24, 20, 0, 0, TimeSpan.Zero);

    [Fact]
    public async Task Leaves_no_photo_that_the_night_would_forget_when_the_addition_fails()
    {
        var catalog = new InMemoryCatalog { BeforeAdding = () => throw new TimeoutException() };
        var photos = new InMemoryPhotoStore();
        var scan = new BeerScan(new ScanId(Guid.CreateVersion7()), SampleCodes.Next(), BeerFormat.Can33, Now);
        var collections = new InMemoryCollectionStore(SampleBeers.Blonde)
        {
            Stored = CollectedBeer.Uncap(Adrien, SampleBeers.Blonde.Id, scan),
        };
        Photo.TryCreate(SamplePhotos.Jpeg(1200, 1600), out var photo).Should().BeTrue();

        var send = () => new SendBeerPhoto(collections, catalog, photos, new FixedTime(Now)).ExecuteAsync(
            Adrien,
            SampleBeers.Blonde.Id,
            BeerFormat.Can33,
            photo!,
            TestContext.Current.CancellationToken);

        await send.Should().ThrowAsync<TimeoutException>();
        catalog.AnnouncedPhotos.Should().BeEquivalentTo(photos.Photos.Keys).And.ContainSingle();
    }
}
