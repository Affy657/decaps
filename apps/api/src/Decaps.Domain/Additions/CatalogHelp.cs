namespace Decaps.Domain.Additions;

public sealed record CatalogHelp(int NewBeers, int NewCodes)
{
    public const int NewBeerExperience = 20;
    public const int NewCodeExperience = 5;

    public static CatalogHelp None { get; } = new(0, 0);

    public int Experience => (NewBeers * NewBeerExperience) + (NewCodes * NewCodeExperience);
}
