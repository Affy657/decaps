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
    public void Keeps_a_catalog_photo_in_its_two_sizes()
    {
        Photo.TryCreate(SamplePhotos.ExtendedWebp(120, 320), out var small);
        Photo.TryCreate(SamplePhotos.ExtendedWebp(360, 960), out var large);

        CatalogPhoto.TryCreate(small!, large!, out var photo).Should().BeTrue();

        photo!.Sizes[PhotoSize.Small].Should().BeSameAs(small);
        photo.Sizes[PhotoSize.Large].Should().BeSameAs(large);
    }

    [Fact]
    public void Refuses_a_catalog_photo_of_another_size()
    {
        Photo.TryCreate(SamplePhotos.ExtendedWebp(120, 320), out var shortest);
        Photo.TryCreate(SamplePhotos.ExtendedWebp(360, 960), out var tallest);

        CatalogPhoto.TryCreate(tallest!, tallest!, out _).Should().BeFalse();
        CatalogPhoto.TryCreate(shortest!, shortest!, out _).Should().BeFalse();
    }

    [Fact]
    public void Takes_the_place_and_the_camera_out_of_a_catalog_photo_sent_by_a_phone()
    {
        var clean = SamplePhotos.Jpeg(360, 960);
        byte[] located = [.. clean[..2], 0xFF, 0xE1, 0x00, 0x06, .. "Exif"u8, .. clean[2..]];
        Photo.TryCreate(SamplePhotos.Jpeg(120, 320), out var small);
        Photo.TryCreate(located, out var large);

        CatalogPhoto.TryCreate(small!, large!, out var photo).Should().BeTrue();

        photo!.Sizes[PhotoSize.Large].Content.ToArray().Should().Equal(clean);
    }

    [Theory]
    [InlineData(0x08)]
    [InlineData(0x04)]
    public void Refuses_a_catalog_photo_that_still_tells_where_it_was_taken(byte metadata)
    {
        Photo.TryCreate(SamplePhotos.ExtendedWebp(120, 320), out var small);
        Photo.TryCreate(SamplePhotos.ExtendedWebp(360, 960, metadata), out var large);

        CatalogPhoto.TryCreate(small!, large!, out _).Should().BeFalse();
    }

    [Theory]
    [InlineData("0123456789abcdef0123456789abcdef", true)]
    [InlineData("0123456789ABCDEF0123456789ABCDEF", false)]
    [InlineData("0123456789abcdef", false)]
    [InlineData("../0123456789abcdef0123456789abc", false)]
    [InlineData(null, false)]
    public void Reads_the_name_of_a_photo(string? typed, bool isValid)
    {
        PhotoName.TryCreate(typed, out _).Should().Be(isValid);
    }

    [Fact]
    public void Never_mixes_a_catalog_photo_with_the_photo_of_a_member()
    {
        var name = PhotoName.Generate();

        PhotoName[] kept = [name, name.InCatalog(PhotoSize.Small), name.InCatalog(PhotoSize.Large)];

        kept.Should().OnlyHaveUniqueItems();
        PhotoName.TryCreate(kept[1].Value, out _).Should().BeFalse();
    }

    [Fact]
    public void Never_gives_the_same_name_twice()
    {
        PhotoName.Generate().Should().NotBe(PhotoName.Generate());
        PhotoName.Generate().Value.Should().MatchRegex("^[0-9a-f]{32}$");
    }
}
