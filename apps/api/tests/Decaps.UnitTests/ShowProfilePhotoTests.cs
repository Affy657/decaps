using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Tests;

namespace Decaps.UnitTests;

public sealed class ShowProfilePhotoTests
{
    [Fact]
    public async Task Never_leaves_a_photo_without_an_owner_when_the_phone_hangs_up()
    {
        var member = SampleMembers.Of("Lucas", new EmailHash("lucas"));
        var photos = new InMemoryPhotoStore();
        Photo.TryCreate(SamplePhotos.Jpeg(480, 480), out var taken);

        await new ShowProfilePhoto(new Portraits(member), photos)
            .ReplaceAsync(member.Id, taken!, new CancellationToken(canceled: true));

        photos.Photos.Keys.Should().Equal(member.Photo!.Name);
    }

    private sealed class Portraits(Member shown) : IProfilePhotoStore
    {
        public Task<bool> IsShownAsync(PhotoName photo, CancellationToken cancellationToken) =>
            Task.FromResult(shown.Photo?.Name == photo);

        public Task<Member> ReplaceAsync(MemberId member, PhotoName? photo, CancellationToken cancellationToken)
        {
            cancellationToken.ThrowIfCancellationRequested();
            shown.Show(photo);
            return Task.FromResult(shown);
        }
    }
}
