using AwesomeAssertions;
using Decaps.Domain.Beers;

namespace Decaps.UnitTests;

public sealed class StoryTests
{
    [Fact]
    public void Tells_the_same_thing_in_both_languages()
    {
        var story = Story.Tell("  Née d'une blague. ", " Born as a joke.  ");

        story!.French.Value.Should().Be("Née d'une blague.");
        story.English.Value.Should().Be("Born as a joke.");
    }

    [Theory]
    [InlineData("Née d'une blague.", null)]
    [InlineData(null, "Born as a joke.")]
    [InlineData("Née d'une blague.", "   ")]
    [InlineData("Née\nd'une blague.", "Born as a joke.")]
    public void Refuses_a_story_with_a_missing_or_broken_language(string? french, string? english)
    {
        Story.Tell(french, english).Should().BeNull();
    }

    [Fact]
    public void Stays_short()
    {
        var longest = new string('a', StoryText.MaximumLength);

        Story.Tell(longest, longest).Should().NotBeNull();
        Story.Tell($"{longest}a", longest).Should().BeNull();
    }
}
