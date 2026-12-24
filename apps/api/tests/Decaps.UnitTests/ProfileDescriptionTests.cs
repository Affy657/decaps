using AwesomeAssertions;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

public sealed class ProfileDescriptionTests
{
    [Theory]
    [InlineData("Ambers first.", "Ambers first.")]
    [InlineData("  Ambers \n first. ", "Ambers first.")]
    [InlineData("Cheers 👨‍👩‍👧 🍺", "Cheers 👨‍👩‍👧 🍺")]
    [InlineData("", "")]
    [InlineData("   ", "")]
    public void Keeps_the_text_on_one_line(string typed, string kept)
    {
        ProfileDescription.TryCreate(typed, out var description).Should().BeTrue();

        description.ToString().Should().Be(kept);
    }

    [Theory]
    [InlineData("Ambers\u0007")]
    [InlineData("Am\u202Ebers")]
    [InlineData("\u200B")]
    [InlineData("Ambers \uE000")]
    public void Refuses_characters_that_nobody_sees(string typed) =>
        ProfileDescription.TryCreate(typed, out _).Should().BeFalse();

    [Fact]
    public void Refuses_more_than_the_screen_shows()
    {
        ProfileDescription.TryCreate(new string('a', ProfileDescription.MaximumLength), out _).Should().BeTrue();
        ProfileDescription.TryCreate(new string('a', ProfileDescription.MaximumLength + 1), out _).Should().BeFalse();
    }

    [Fact]
    public void Is_empty_until_the_member_writes_one() =>
        default(ProfileDescription).Value.Should().BeEmpty();
}
