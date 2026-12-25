using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Api.Reviews;
using Decaps.Application.Reviews;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class FeedbackEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private readonly string _lucasName = $"Lucas{Guid.CreateVersion7().ToString("N")[^8..]}";

    private HttpClient _admin = new();
    private HttpClient _lucas = new();

    public async ValueTask InitializeAsync()
    {
        _admin = await api.CreateAdminClientAsync();
        _lucas = await api.CreateMemberClientAsync(name: _lucasName);
    }

    public ValueTask DisposeAsync()
    {
        _admin.Dispose();
        _lucas.Dispose();
        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Shows_the_admin_who_wrote_what_the_oldest_first()
    {
        await SendAsync(FeedbackKind.Idea, "Sort by brand.\nAnd by style.");
        await SendAsync(FeedbackKind.Problem, "The lamp stays on.");

        var received = await ReadFeedbackAsync();

        received.Select(feedback => (feedback.Kind, feedback.Text)).Should().Equal(
            (FeedbackKind.Idea, "Sort by brand.\nAnd by style."),
            (FeedbackKind.Problem, "The lamp stays on."));
        received[0].BadgeColor.Should().Be(BadgeColor.Amber);
        received[0].Photo.Should().BeNull();
        received[0].SentAt.Should().BeCloseTo(DateTimeOffset.UtcNow, TimeSpan.FromMinutes(1));
    }

    [Fact]
    public async Task Receives_once_what_a_bad_network_sends_twice()
    {
        await SendAsync(FeedbackKind.Idea, "Sort by brand.");
        await SendAsync(FeedbackKind.Idea, "Sort by brand.");

        (await ReadFeedbackAsync()).Should().ContainSingle();
    }

    [Fact]
    public async Task Receives_once_what_arrives_several_times_at_once()
    {
        await Task.WhenAll(Enumerable.Range(0, 8).Select(_ => SendAsync(FeedbackKind.Idea, "Sort by brand.")));

        (await ReadFeedbackAsync()).Should().ContainSingle();
    }

    [Fact]
    public async Task Leaves_the_list_once_handled_and_stays_in_the_database()
    {
        await SendAsync(FeedbackKind.Idea, "Sort by brand.");
        var feedback = (await ReadFeedbackAsync()).Single();

        (await HandleAsync(feedback.Id)).Should().Be(HttpStatusCode.NoContent);
        (await HandleAsync(feedback.Id)).Should().Be(HttpStatusCode.NoContent);

        (await ReadFeedbackAsync()).Should().BeEmpty();
        (await CountAsync(feedback.Id)).Should().Be(1);
        await SendAsync(FeedbackKind.Idea, "Sort by brand.");
        (await ReadFeedbackAsync()).Should().ContainSingle("the member asks again after an answer");
    }

    [Fact]
    public async Task Does_not_know_a_feedback_that_nobody_sent() =>
        (await HandleAsync(Guid.CreateVersion7())).Should().Be(HttpStatusCode.NotFound);

    [Theory]
    [InlineData("")]
    [InlineData("  \n ")]
    public async Task Refuses_a_feedback_that_says_nothing(string text)
    {
        using var response = await PostAsync(new { kind = "idea", text });

        (await RefusalOfAsync(response)).Should().Be((HttpStatusCode.BadRequest, ErrorCode.InvalidFeedback));
    }

    [Fact]
    public async Task Refuses_an_unknown_kind()
    {
        using var response = await PostAsync(new { kind = "praise", text = "Nice." });

        (await RefusalOfAsync(response)).Should().Be((HttpStatusCode.BadRequest, ErrorCode.Unexpected));
    }

    [Fact]
    public async Task Stops_after_twenty_in_a_day()
    {
        for (var number = 1; number <= SendFeedback.DailyLimit; number++)
        {
            await SendAsync(FeedbackKind.Other, $"Number {number}");
        }

        using var response = await PostAsync(new { kind = "other", text = "One too many." });

        (await RefusalOfAsync(response)).Should().Be((HttpStatusCode.TooManyRequests, ErrorCode.TooManyFeedback));
        await SendAsync(FeedbackKind.Other, $"Number {SendFeedback.DailyLimit}");
        (await ReadFeedbackAsync()).Should().HaveCount(SendFeedback.DailyLimit);
    }

    [Fact]
    public async Task Accepts_more_the_next_day()
    {
        for (var number = 1; number <= SendFeedback.DailyLimit; number++)
        {
            await SendAsync(FeedbackKind.Other, $"Number {number}");
        }

        await SendTheDayBeforeAsync([.. (await ReadFeedbackAsync()).Select(feedback => new FeedbackId(feedback.Id))]);

        await SendAsync(FeedbackKind.Other, "A new day.");
    }

    [Fact]
    public async Task Keeps_nothing_about_a_member_who_left()
    {
        await SendAsync(FeedbackKind.Idea, "Sort by brand.");
        var feedback = (await ReadFeedbackAsync()).Single();

        using var deleted = await _lucas.DeleteAsync(new Uri("/me", UriKind.Relative), TestContext.Current.CancellationToken);

        deleted.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await CountAsync(feedback.Id)).Should().Be(0);
    }

    private async Task SendAsync(FeedbackKind kind, string text)
    {
        using var response = await PostAsync(new FeedbackBody(kind, text));
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private Task<HttpResponseMessage> PostAsync(object body) =>
        _lucas.PostAsJsonAsync(
            new Uri("/me/feedback", UriKind.Relative),
            body,
            ApiJson.Options,
            TestContext.Current.CancellationToken);

    private static async Task<(HttpStatusCode Status, ErrorCode Code)> RefusalOfAsync(HttpResponseMessage response)
    {
        var problem = await response.Content.ReadFromJsonAsync<ApiProblem>(ApiJson.Options, TestContext.Current.CancellationToken);
        return (response.StatusCode, problem!.Code);
    }

    private async Task<IReadOnlyList<FeedbackToCheckResponse>> ReadFeedbackAsync()
    {
        var reviews = await _admin.ReadAsync<ReviewsResponse>("/admin/reviews");
        return [.. reviews.Feedback.Where(feedback => feedback.Username == _lucasName)];
    }

    private async Task<HttpStatusCode> HandleAsync(Guid feedback)
    {
        using var response = await _admin.PutAsync(
            new Uri($"/admin/feedback/{feedback}/handling", UriKind.Relative),
            content: null,
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private Task<int> SendTheDayBeforeAsync(IReadOnlyList<FeedbackId> sent) => api.InDatabaseAsync(context =>
        context.Feedback
            .Where(feedback => sent.Contains(feedback.Id))
            .ExecuteUpdateAsync(
                feedback => feedback.SetProperty(one => one.SentAt, one => one.SentAt.AddDays(-1)),
                TestContext.Current.CancellationToken));

    private Task<int> CountAsync(Guid id) => api.InDatabaseAsync(context =>
        context.Feedback.CountAsync(feedback => feedback.Id == new FeedbackId(id), TestContext.Current.CancellationToken));
}
