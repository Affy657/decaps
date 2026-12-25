using AwesomeAssertions;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.UnitTests;

public sealed class FeedbackTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 25, 18, 0, 0, TimeSpan.Zero);

    [Theory]
    [InlineData("  Sort by brand. \n", "Sort by brand.")]
    [InlineData("Two ideas:\r\n\r\n- sort\r- search", "Two ideas:\n\n- sort\n- search")]
    [InlineData("Sort\u0000 by\u0007 brand", "Sort by brand")]
    [InlineData("A\tB 🍺", "A\tB 🍺")]
    [InlineData("👩\u200D💻", "👩\u200D💻")]
    public void Keeps_the_lines_and_drops_what_nobody_typed(string typed, string kept)
    {
        FeedbackText.TryCreate(typed, out var text).Should().BeTrue();

        text.Value.Should().Be(kept);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData(" \n ")]
    [InlineData("\u0000")]
    [InlineData("\u200B \u200D")]
    public void Refuses_a_text_that_says_nothing(string? typed) =>
        FeedbackText.TryCreate(typed, out _).Should().BeFalse();

    [Fact]
    public void Refuses_a_text_that_is_too_long()
    {
        FeedbackText.TryCreate(new string('a', FeedbackText.MaximumLength), out _).Should().BeTrue();
        FeedbackText.TryCreate(new string('a', FeedbackText.MaximumLength + 1), out _).Should().BeFalse();
    }

    [Fact]
    public void Remembers_when_it_was_handled_first()
    {
        FeedbackText.TryCreate("Sort by brand.", out var text);
        var feedback = Feedback.Send(new MemberId(Guid.CreateVersion7(Now)), FeedbackKind.Idea, text, Now);
        feedback.HandledAt.Should().BeNull();

        feedback.Handle(Now.AddHours(1));
        feedback.Handle(Now.AddHours(2));

        feedback.HandledAt.Should().Be(Now.AddHours(1));
    }
}
