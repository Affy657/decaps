using AwesomeAssertions;
using Decaps.Domain.Breweries;
using Decaps.Domain.Photos;
using Decaps.Tests;

namespace Decaps.UnitTests;

public sealed class BreweryLogoTests
{
    [Fact]
    public void Takes_a_square_picture()
    {
        BreweryLogo.TryCreate(Read(SamplePhotos.LossyWebp(400, 400)), out var logo).Should().BeTrue();

        logo!.Picture.MediaType.Should().Be("image/webp");
    }

    [Theory]
    [InlineData(400, 399)]
    [InlineData(320, 320)]
    [InlineData(800, 800)]
    public void Refuses_another_size(int width, int height) =>
        BreweryLogo.TryCreate(Read(SamplePhotos.LossyWebp(width, height)), out _).Should().BeFalse();

    [Fact]
    public void Refuses_a_picture_that_tells_where_it_comes_from() =>
        BreweryLogo.TryCreate(Read(SamplePhotos.ExtendedWebp(400, 400, flags: 0x08)), out _).Should().BeFalse();

    [Fact]
    public void Never_mixes_a_logo_with_another_photo()
    {
        var name = PhotoName.Generate();

        PhotoName[] kept = [name, name.OfLogo(), name.InCatalog(PhotoSize.Small), name.InCatalog(PhotoSize.Large)];

        kept.Should().OnlyHaveUniqueItems();
        PhotoName.TryCreate(name.OfLogo().Value, out _).Should().BeFalse();
    }

    private static Photo Read(byte[] content) =>
        Photo.TryCreate(content, out var photo) ? photo : throw new ArgumentException("This is not a photo.", nameof(content));
}
