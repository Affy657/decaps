using AwesomeAssertions;
using Decaps.Application.Reviews;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.UnitTests;

public sealed class SendFeedbackTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 25, 18, 0, 0, TimeSpan.Zero);
    private static readonly MemberId Lucas = new(Guid.CreateVersion7(Now));

    private readonly InMemoryFeedback _box = new();

    [Fact]
    public async Task Keeps_what_the_member_wrote()
    {
        (await SendAsync("Sort by brand.")).Should().BeTrue();

        var feedback = _box.Received.Should().ContainSingle().Subject;
        feedback.MemberId.Should().Be(Lucas);
        feedback.Kind.Should().Be(FeedbackKind.Idea);
        feedback.Text.Value.Should().Be("Sort by brand.");
        feedback.SentAt.Should().Be(Now);
    }

    [Fact]
    public async Task Stops_at_the_limit_of_the_last_day()
    {
        Fill(SendFeedback.DailyLimit - 1, Now.AddHours(-23));
        Fill(1, Now.AddDays(-1));

        (await SendAsync("The last one.")).Should().BeTrue();
        (await SendAsync("One too many.")).Should().BeFalse();
    }

    private void Fill(int count, DateTimeOffset at) =>
        _box.Received.AddRange(Enumerable.Range(0, count)
            .Select(number => Feedback.Send(Lucas, FeedbackKind.Other, TextOf($"Number {number}"), at)));

    private Task<bool> SendAsync(string text) =>
        new SendFeedback(_box, new FixedTime(Now)).ExecuteAsync(
            Lucas,
            FeedbackKind.Idea,
            TextOf(text),
            TestContext.Current.CancellationToken);

    private static FeedbackText TextOf(string typed)
    {
        FeedbackText.TryCreate(typed, out var text);
        return text;
    }

    private sealed class InMemoryFeedback : IFeedbackStore
    {
        public List<Feedback> Received { get; } = [];

        public Task<bool> AddUnlessTooManyAsync(
            Feedback feedback,
            FeedbackLimit limit,
            CancellationToken cancellationToken)
        {
            var isAccepted = Received.Count(received => received.SentAt > limit.Since) < limit.Count;
            if (isAccepted)
            {
                Received.Add(feedback);
            }

            return Task.FromResult(isAccepted);
        }
    }
}
