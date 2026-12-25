using Decaps.Domain.Beers;

namespace Decaps.Api.Breweries;

public sealed record StoryTexts(string French, string English)
{
    public static StoryTexts? From(Story? story) =>
        story is null ? null : new StoryTexts(story.French.Value, story.English.Value);

    public Story? ToStory() => Story.Tell(French, English);
}
