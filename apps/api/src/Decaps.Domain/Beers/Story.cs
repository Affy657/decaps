namespace Decaps.Domain.Beers;

public sealed record Story
{
    private Story()
    {
    }

    public required StoryText French { get; init; }

    public required StoryText English { get; init; }

    public static Story? Tell(string? french, string? english) =>
        StoryText.TryCreate(french, out var inFrench) && StoryText.TryCreate(english, out var inEnglish)
            ? new Story { French = inFrench, English = inEnglish }
            : null;
}
