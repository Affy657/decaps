using AwesomeAssertions;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Tests;

namespace Decaps.UnitTests;

public sealed class ProfilePhotoTests
{
    private static readonly byte[] Location = [.. "Exif 45.77, 3.08"u8];

    [Theory]
    [InlineData(0xE1)]
    [InlineData(0xE5)]
    [InlineData(0xEB)]
    [InlineData(0xED)]
    [InlineData(0xFE)]
    public void Forgets_where_and_how_the_photo_was_taken(byte marker)
    {
        var clean = SamplePhotos.Jpeg(480, 480, weight: 40);
        byte[] detailed = [.. clean[..2], 0xFF, marker, 0x00, (byte)(Location.Length + 2), .. Location, .. clean[2..]];

        ProfilePhoto.Prepare(PhotoOf(detailed))!.Content.ToArray().Should().Equal(clean);
    }

    [Fact]
    public void Keeps_the_colors_of_the_photo()
    {
        var clean = SamplePhotos.Jpeg(480, 480);
        byte[] profiled = [.. clean[..2], 0xFF, 0xE2, 0x00, 0x06, .. "ICC_"u8, .. clean[2..]];

        ProfilePhoto.Prepare(PhotoOf(profiled))!.Content.ToArray().Should().Equal(profiled);
    }

    [Fact]
    public void Accepts_a_small_photo_only()
    {
        ProfilePhoto.Prepare(PhotoOf(SamplePhotos.LossyWebp(ProfilePhoto.LongestSide, ProfilePhoto.LongestSide)))
            .Should().NotBeNull();
        ProfilePhoto.Prepare(PhotoOf(SamplePhotos.Jpeg(ProfilePhoto.LongestSide + 1, 100))).Should().BeNull();
        ProfilePhoto.Prepare(PhotoOf(SamplePhotos.Jpeg(100, ProfilePhoto.LongestSide + 1))).Should().BeNull();
    }

    [Fact]
    public void Refuses_a_photo_whose_details_cannot_be_taken_out() =>
        ProfilePhoto.Prepare(PhotoOf(SamplePhotos.ExtendedWebp(480, 480, flags: 0x08))).Should().BeNull();

    private static Photo PhotoOf(byte[] content) =>
        Photo.TryCreate(content, out var photo) ? photo : throw new ArgumentException("This is not a photo.", nameof(content));
}
