using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Api.Reviews;
using Decaps.Application.Maintenance;
using Decaps.Domain.Members;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace Decaps.Api.IntegrationTests;

public sealed class ReportEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>, IAsyncLifetime
{
    private readonly string _suffix = Guid.CreateVersion7().ToString("N")[^8..];

    private HttpClient _admin = new();
    private HttpClient _hugo = new();
    private HttpClient _lucas = new();
    private HttpClient _emma = new();

    private string Hugo => $"Hugo{_suffix}";

    public async ValueTask InitializeAsync()
    {
        _admin = await api.CreateAdminClientAsync();
        _hugo = await api.CreateMemberClientAsync(name: Hugo);
        _lucas = await api.CreateMemberClientAsync();
        _emma = await api.CreateMemberClientAsync();
    }

    public ValueTask DisposeAsync()
    {
        foreach (var client in new[] { _admin, _hugo, _lucas, _emma })
        {
            client.Dispose();
        }

        return ValueTask.CompletedTask;
    }

    [Fact]
    public async Task Shows_the_admin_what_was_reported_once_and_never_by_whom()
    {
        await DescribeAsync("Ambers first.");

        await ReportAsync(_lucas, ReportSubject.Description);
        await ReportAsync(_lucas, ReportSubject.Description);
        await ReportAsync(_emma, ReportSubject.Description);

        var report = (await ReadReportsAsync()).Should().ContainSingle().Subject;
        report.Subject.Should().Be(ReportSubject.Description);
        report.Description.Should().Be("Ambers first.");
        report.Photo.Should().BeNull();
        report.BadgeColor.Should().Be(BadgeColor.Amber);
    }

    [Fact]
    public async Task Takes_back_the_description_and_keeps_the_rest()
    {
        await DescribeAsync("Ambers first.");
        await ReportAsync(_lucas, ReportSubject.Description);
        await ReportAsync(_emma, ReportSubject.Description);
        var report = (await ReadReportsAsync()).Single();

        (await DecideAsync(report, "approval")).Should().Be(HttpStatusCode.NoContent);
        (await DecideAsync(report, "approval")).Should().Be(HttpStatusCode.NoContent);

        var profile = await ReadProfileAsync();
        profile.Description.Should().BeEmpty();
        profile.Username.Should().Be(Hugo);
        (await DecideAsync(report, "rejection")).Should().Be(HttpStatusCode.NotFound);
        await DescribeAsync("Ambers first.");
        (await ReadReportsAsync()).Should().BeEmpty("both reports were answered together");
    }

    [Fact]
    public async Task Forgets_at_night_what_the_member_no_longer_shows()
    {
        var typed = $"Ambers first, {_suffix}.";
        await DescribeAsync(typed);
        await ReportAsync(_lucas, ReportSubject.Description);
        await ReportAsync(_lucas, ReportSubject.Username);
        await DescribeAsync("Something else.");

        using (var scope = api.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<EraseExpired>().ExecuteAsync(TestContext.Current.CancellationToken);
        }

        var kept = await api.InDatabaseAsync(context => context.Reports
            .Where(report => report.Content == typed || report.Content == Hugo)
            .Select(report => report.Content)
            .ToListAsync(TestContext.Current.CancellationToken));
        kept.Should().Equal(Hugo);
    }

    [Fact]
    public async Task Takes_back_the_photo()
    {
        using var form = SampleForms.ContentOf(SampleForms.ProfilePhoto(SamplePhotos.Jpeg(480, 480)));
        using var sent = await _hugo.PutAsync(new Uri("/me/photo", UriKind.Relative), form, TestContext.Current.CancellationToken);
        sent.StatusCode.Should().Be(HttpStatusCode.OK);
        await ReportAsync(_lucas, ReportSubject.Photo);
        var report = (await ReadReportsAsync()).Single();
        report.Photo.Should().Be((await ReadProfileAsync()).Photo).And.NotBeNull();

        await DecideAsync(report, "approval");

        (await ReadProfileAsync()).Photo.Should().BeNull();
        using var photo = await _lucas.GetAsync(new Uri(report.Photo, UriKind.Relative), TestContext.Current.CancellationToken);
        photo.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Replaces_the_username_with_a_neutral_one_that_the_member_can_change()
    {
        await ReportAsync(_lucas, ReportSubject.Username);
        await DecideAsync((await ReadReportsAsync()).Single(), "approval");

        (await ReadProfileAsync()).Username.Should().StartWith("membre");
        using var renamed = await _hugo.PatchAsJsonAsync(
            new Uri("/me", UriKind.Relative),
            new { username = $"Lou{_suffix}" },
            TestContext.Current.CancellationToken);
        renamed.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Leaves_the_profile_as_it_is_when_the_admin_ignores_the_report()
    {
        await ReportAsync(_lucas, ReportSubject.Username);
        var report = (await ReadReportsAsync()).Single();

        (await DecideAsync(report, "rejection")).Should().Be(HttpStatusCode.NoContent);

        (await ReadReportsAsync()).Should().BeEmpty();
        (await ReadProfileAsync()).Username.Should().Be(Hugo);
    }

    [Fact]
    public async Task Forgets_what_the_member_no_longer_shows()
    {
        await DescribeAsync("Ambers first.");
        await ReportAsync(_lucas, ReportSubject.Description);
        var report = (await ReadReportsAsync()).Single();
        await DescribeAsync("Blondes first.");

        (await ReadReportsAsync()).Should().BeEmpty();
        (await DecideAsync(report, "approval")).Should().Be(HttpStatusCode.NoContent);
        (await ReadProfileAsync()).Description.Should().Be("Blondes first.");
    }

    [Fact]
    public async Task Never_erases_what_the_member_writes_during_the_decision()
    {
        await DescribeAsync("Ambers first.");
        await ReportAsync(_lucas, ReportSubject.Description);
        var report = (await ReadReportsAsync()).Single();
        await using var other = new NpgsqlConnection(api.ConnectionString);
        await other.OpenAsync(TestContext.Current.CancellationToken);
        await using var writing = await other.BeginTransactionAsync(TestContext.Current.CancellationToken);
        await using var change = new NpgsqlCommand(
            "UPDATE members SET description = 'Blondes first.' WHERE username = $1",
            other,
            writing);
        change.Parameters.AddWithValue(Hugo);
        await change.ExecuteNonQueryAsync(TestContext.Current.CancellationToken);

        var decision = DecideAsync(report, "approval");
        await api.WaitForABlockedRequestAsync();
        await writing.CommitAsync(TestContext.Current.CancellationToken);

        (await decision).Should().Be(HttpStatusCode.NoContent);
        (await ReadProfileAsync()).Description.Should().Be("Blondes first.");
    }

    [Fact]
    public async Task Follows_the_latest_content_that_the_same_member_reported()
    {
        await DescribeAsync("Ambers first.");
        await ReportAsync(_lucas, ReportSubject.Description);
        await DescribeAsync("Blondes first.");
        await ReportAsync(_lucas, ReportSubject.Description);

        (await ReadReportsAsync()).Should().ContainSingle().Which.Description.Should().Be("Blondes first.");
    }

    [Fact]
    public async Task Accepts_a_report_about_nothing_without_bothering_the_admin()
    {
        await ReportAsync(_lucas, ReportSubject.Photo);

        (await ReadReportsAsync()).Should().BeEmpty();
    }

    [Fact]
    public async Task Refuses_a_report_about_yourself_or_about_nobody()
    {
        (await RefusalOfAsync(_hugo, Hugo)).Should().Be((HttpStatusCode.BadRequest, ErrorCode.CannotReportYourself));
        (await RefusalOfAsync(_lucas, "nobody")).Should().Be((HttpStatusCode.NotFound, ErrorCode.UnknownMember));
        (await RefusalOfAsync(_lucas, "no%20body")).Should().Be((HttpStatusCode.NotFound, ErrorCode.UnknownMember));
    }

    [Fact]
    public async Task Keeps_nothing_about_a_member_who_left()
    {
        await ReportAsync(_lucas, ReportSubject.Username);
        Username.TryCreate(Hugo, out var username);

        await api.InDatabaseAsync(context => context.Members
            .Where(member => member.Username == username)
            .ExecuteDeleteAsync(TestContext.Current.CancellationToken));

        var kept = await api.InDatabaseAsync(context => context.Reports.CountAsync(
            report => report.Content == Hugo,
            TestContext.Current.CancellationToken));
        kept.Should().Be(0);
    }

    private async Task DescribeAsync(string description)
    {
        using var response = await _hugo.PatchAsJsonAsync(
            new Uri("/me", UriKind.Relative),
            new { description },
            TestContext.Current.CancellationToken);
        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    private async Task ReportAsync(HttpClient reporter, ReportSubject subject)
    {
        using var response = await SendReportAsync(reporter, Hugo, subject);
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    private static async Task<(HttpStatusCode Status, ErrorCode Code)> RefusalOfAsync(HttpClient reporter, string username)
    {
        using var response = await SendReportAsync(reporter, username, ReportSubject.Username);
        var problem = await response.Content.ReadFromJsonAsync<ApiProblem>(ApiJson.Options, TestContext.Current.CancellationToken);
        return (response.StatusCode, problem!.Code);
    }

    private static Task<HttpResponseMessage> SendReportAsync(HttpClient reporter, string username, ReportSubject subject) =>
        reporter.PostAsJsonAsync(
            new Uri($"/members/{username}/reports", UriKind.Relative),
            new ReportBody(subject),
            ApiJson.Options,
            TestContext.Current.CancellationToken);

    private async Task<IReadOnlyList<ReportToCheckResponse>> ReadReportsAsync()
    {
        var reviews = await _admin.ReadAsync<ReviewsResponse>("/admin/reviews");
        return [.. reviews.Reports.Where(report => report.Username.EndsWith(_suffix, StringComparison.Ordinal))];
    }

    private async Task<HttpStatusCode> DecideAsync(ReportToCheckResponse report, string decision)
    {
        using var response = await _admin.PutAsync(
            new Uri($"/admin/reports/{report.Id}/{decision}", UriKind.Relative),
            content: null,
            TestContext.Current.CancellationToken);
        return response.StatusCode;
    }

    private Task<ProfileResponse> ReadProfileAsync() => _hugo.ReadAsync<ProfileResponse>("/me");
}
