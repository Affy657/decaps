using AwesomeAssertions;
using Decaps.Domain.Photos;
using Decaps.Tests;

namespace Decaps.UnitTests;

public sealed class PhotoTests
{
    public static TheoryData<byte[], PhotoType, string> Readable => new()
    {
        { SamplePhotos.Jpeg(1200, 1600), PhotoType.Jpeg, "image/jpeg" },
        { SamplePhotos.LossyWebp(1200, 1600), PhotoType.Webp, "image/webp" },
        { SamplePhotos.LosslessWebp(1200, 1600), PhotoType.Webp, "image/webp" },
        { SamplePhotos.ExtendedWebp(1200, 1600), PhotoType.Webp, "image/webp" },
    };

    public static TheoryData<byte[]> Refused => new()
    {
        (byte[])[],
        (byte[])[0xFF, 0xD8],
        (byte[])[0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x00, 0xFF, 0xC0],
        (byte[])[0xFF, 0xD8, 0x00, 0x00, 0x00, 0x04, 0x00, 0x00, 0x00, 0x00],
        (byte[])[.. "<svg xmlns='http://www.w3.org/2000/svg'></svg>"u8],
        (byte[])[.. "RIFF0000WEBPICCP0000"u8, .. new byte[20]],
        SamplePhotos.Jpeg(1200, 1600)[..20],
        SamplePhotos.LossyWebp(1200, 1600)[..28],
        SamplePhotos.Jpeg(1601, 800),
        SamplePhotos.Jpeg(800, 1601),
        SamplePhotos.Jpeg(0, 800),
        SamplePhotos.LossyWebp(1200, 1601),
        SamplePhotos.LosslessWebp(1601, 1200),
        SamplePhotos.ExtendedWebp(1200, 1601),
        SamplePhotos.Jpeg(1200, 1600, Photo.MaximumWeight),
    };

    [Theory]
    [MemberData(nameof(Readable))]
    public void Recognizes_a_photo_by_its_content(byte[] content, PhotoType type, string mediaType)
    {
        Photo.TryCreate(content, out var photo).Should().BeTrue();

        photo!.Type.Should().Be(type);
        photo.MediaType.Should().Be(mediaType);
        photo.Content.ToArray().Should().Equal(content);
    }

    [Theory]
    [MemberData(nameof(Refused))]
    public void Refuses_what_is_not_a_photo_that_the_app_sends(byte[] content)
    {
        Photo.TryCreate(content, out var photo).Should().BeFalse();

        photo.Should().BeNull();
    }

    [Fact]
    public void Never_gives_the_same_name_twice()
    {
        PhotoName.Generate().Should().NotBe(PhotoName.Generate());
        PhotoName.Generate().Value.Should().MatchRegex("^[0-9a-f]{32}$");
    }
}
