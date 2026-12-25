using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Tests;

namespace Decaps.UnitTests;

public sealed class ShowProfilePhotoTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 25, 20, 0, 0, TimeSpan.Zero);

    [Fact]
    public async Task Never_leaves_a_photo_without_an_owner_when_the_phone_hangs_up()
    {
        var member = SampleMembers.Of("Lucas", new EmailHash("lucas"));
        var photos = new InMemoryPhotoStore();
        Photo.TryCreate(SamplePhotos.Jpeg(480, 480), out var taken);

        await new ShowProfilePhoto(new Portraits(member), photos, new FixedTime(Now))
            .ReplaceAsync(member.Id, taken!, new CancellationToken(canceled: true));

        photos.Photos.Keys.Should().Equal(member.Photo!.Name);
    }

    [Fact]
    public async Task Leaves_every_photo_announced_when_the_database_fails_at_the_end()
    {
        var member = SampleMembers.Of("Lucas", new EmailHash("lucas"));
        var portraits = new Portraits(member) { IsBroken = true };
        var photos = new InMemoryPhotoStore();
        Photo.TryCreate(SamplePhotos.Jpeg(480, 480), out var taken);

        var replacing = () => new ShowProfilePhoto(portraits, photos, new FixedTime(Now))
            .ReplaceAsync(member.Id, taken!, TestContext.Current.CancellationToken);

        await replacing.Should().ThrowAsync<TimeoutException>();
        portraits.Announced.Should().Equal(photos.Photos.Keys).And.ContainSingle();
    }

    [Fact]
    public async Task Stores_no_photo_that_the_database_has_not_heard_of()
    {
        var member = SampleMembers.Of("Lucas", new EmailHash("lucas"));
        var photos = new InMemoryPhotoStore();
        Photo.TryCreate(SamplePhotos.Jpeg(480, 480), out var taken);

        var replacing = () => new ShowProfilePhoto(new Portraits(member) { IsDeaf = true }, photos, new FixedTime(Now))
            .ReplaceAsync(member.Id, taken!, TestContext.Current.CancellationToken);

        await replacing.Should().ThrowAsync<TimeoutException>();
        photos.Photos.Should().BeEmpty();
    }

    private sealed class Portraits(Member shown) : IProfilePhotoStore
    {
        public bool IsBroken { get; init; }

        public bool IsDeaf { get; init; }

        public List<PhotoName> Announced { get; } = [];

        public Task AnnounceAsync(PhotoName photo, DateTimeOffset now, CancellationToken cancellationToken)
        {
            cancellationToken.ThrowIfCancellationRequested();
            if (IsDeaf)
            {
                throw new TimeoutException();
            }

            Announced.Add(photo);
            return Task.CompletedTask;
        }

        public Task<bool> IsShownAsync(PhotoName photo, CancellationToken cancellationToken) =>
            Task.FromResult(shown.Photo?.Name == photo);

        public Task<Member> ReplaceAsync(MemberId member, PhotoName? photo, CancellationToken cancellationToken)
        {
            cancellationToken.ThrowIfCancellationRequested();
            if (IsBroken)
            {
                throw new TimeoutException();
            }

            shown.Show(photo is { } name ? ProfilePhoto.Announce(name, Now) : null);
            return Task.FromResult(shown);
        }
    }
}
