using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;

namespace Decaps.Domain.Beers;

public sealed record Beer
{
    private readonly List<BeerPhoto> _photos = [];

    public required BeerId Id { get; init; }

    public required string Name { get; init; }

    public string? Brand { get; init; }

    public string? Variant { get; init; }

    public BeerStyle? Style { get; init; }

    public BeerColor? Color { get; init; }

    public decimal? AlcoholByVolume { get; init; }

    public bool IsWrittenAhead { get; init; }

    public bool IsAlcoholFree => AlcoholByVolume is { } strength
        ? AlcoholContent.IsAlcoholFree(strength)
        : AlcoholFree.IsSaidBy($"{Name} {Variant}");

    public IReadOnlyList<BeerPhoto> Photos => _photos;

    public PhotoName? MainPhoto => _photos.MinBy(photo => photo.Format)?.Name;

    public IEnumerable<BeerField> MissingFields =>
        new (BeerField Field, object? Value)[]
        {
            (BeerField.Style, Style),
            (BeerField.Color, Color),
            (BeerField.AlcoholByVolume, AlcoholByVolume),
        }
        .Where(fact => fact.Value is null)
        .Select(fact => fact.Field);

    public static Beer? Describe(
        BeerId id,
        string? name,
        string? brand,
        string? variant,
        BeerStyle? style,
        BeerColor color,
        decimal? alcoholByVolume) =>
        BeerText.TryCreate(name, out var validName)
        && BeerText.TryCreate(brand, out var validBrand)
        && BeerText.TryCreate(variant, out var validVariant)
        && (alcoholByVolume is not { } alcohol || AlcoholContent.IsValid(alcohol))
            ? new Beer
            {
                Id = id,
                Name = validName.Value,
                Brand = validBrand.Value,
                Variant = validVariant.Value,
                Style = style,
                Color = color,
                AlcoholByVolume = alcoholByVolume,
            }
            : null;

    public PhotoName? PhotoOf(BeerFormat format) => _photos.Find(photo => photo.Format == format)?.Name;

    public void Show(BeerFormat format, PhotoName photo)
    {
        _photos.RemoveAll(shown => shown.Format == format);
        _photos.Add(new BeerPhoto(format, photo));
    }

    public void MovePhoto(BeerFormat wrong, BeerFormat right)
    {
        if (PhotoOf(wrong) is { } photo && PhotoOf(right) is null)
        {
            _photos.RemoveAll(shown => shown.Format == wrong);
            Show(right, photo);
        }
    }

    public void TakePhotosOf(Beer duplicate) =>
        duplicate._photos.ForEach(photo => ShowIfMissing(photo.Format, photo.Name));

    private void ShowIfMissing(BeerFormat format, PhotoName photo)
    {
        if (PhotoOf(format) is null)
        {
            Show(format, photo);
        }
    }
}
