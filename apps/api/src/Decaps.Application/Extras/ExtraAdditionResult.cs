namespace Decaps.Application.Extras;

public abstract record ExtraAdditionResult
{
    private ExtraAdditionResult()
    {
    }

    public sealed record Added(ScannedExtra Extra) : ExtraAdditionResult;

    public sealed record CodeOfABeer : ExtraAdditionResult;

    public sealed record Blocked : ExtraAdditionResult;

    public sealed record TooManyAdditions : ExtraAdditionResult;
}
