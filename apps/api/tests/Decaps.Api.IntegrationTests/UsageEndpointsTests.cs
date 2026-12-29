using System.Net.Http.Json;
using AwesomeAssertions;
using Decaps.Api.Usage;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Usage;
using Decaps.Tests;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class UsageEndpointsTests(PostgresApiFixture api) : IClassFixture<PostgresApiFixture>
{
    private static readonly DateTimeOffset Now = TimeProvider.System.GetUtcNow();
    private static readonly Week ThisWeek = Week.Of(Now);

    private static CancellationToken Cancelled => TestContext.Current.CancellationToken;

    [Fact]
    public async Task Counts_what_the_members_did_this_week()
    {
        await ForgetWeeksAsync();
        var before = (await ReadAsync()).Weeks[^1];
        using var member = await api.CreateMemberClientAsync(collected: await api.AddBeerAsync());
        var (follower, followed) = (await api.JoinAsync(), await api.JoinAsync());
        await SaveAsync(
            FollowAt(follower, followed, Now),
            SentBeer.Send(followed, follower, PostgresApiFixture.Blonde, SentWord.Loved, Now));

        await ScanAsync(member, PostgresApiFixture.CanCode);
        await ScanAsync(member, SampleCodes.Next().Value);

        (await ReadAsync()).Weeks[^1].Should().Be(before with
        {
            MemberCount = before.MemberCount + 1,
            ScanCount = before.ScanCount + 2,
            AddedBeerCount = before.AddedBeerCount + 1,
            FollowCount = before.FollowCount + 1,
            SentBeerCount = before.SentBeerCount + 1,
        });
    }

    [Fact]
    public async Task Puts_each_thing_in_the_week_when_it_was_done()
    {
        var lastWeek = ThisWeek.Back(1);
        var (follower, followed, other) = (await api.JoinAsync(), await api.JoinAsync(), await api.JoinAsync());
        await SaveAsync(
            new WeekTotals(lastWeek.Start, MemberCount: 7, ScanCount: 40),
            FollowAt(follower, followed, lastWeek.Start),
            FollowAt(follower, other, lastWeek.Start.AddSeconds(-1)),
            AddedAt(follower, await api.AddBeerAsync(), ThisWeek.Start.AddSeconds(-1)),
            AddedAt(followed, await api.AddBeerAsync(), lastWeek.Start, isRemoved: true));

        (await ReadAsync()).Weeks.Should().HaveCount(2).And.HaveElementAt(
            0,
            new WeekOfUseResponse(
                lastWeek.FirstDay,
                MemberCount: 7,
                ScanCount: 40,
                AddedBeerCount: 1,
                FollowCount: 1,
                SentBeerCount: 0));
    }

    [Fact]
    public async Task Still_counts_a_member_who_signed_out()
    {
        using var member = await api.CreateMemberClientAsync();
        var counted = (await ReadAsync()).Weeks[^1].MemberCount;

        using var signedOut = await member.DeleteAsync(new Uri("/auth/sessions", UriKind.Relative), Cancelled);

        signedOut.EnsureSuccessStatusCode();
        (await ReadAsync()).Weeks[^1].MemberCount.Should().Be(counted);
    }

    [Fact]
    public async Task Counts_a_member_from_the_first_call_of_the_day()
    {
        await ForgetWeeksAsync();
        await ReadAsync();
        var before = await CountedMembersAsync();
        var (member, token) = (await api.JoinAsync(), SessionToken.Generate());
        await SaveAsync(Session.Open(member, token, Now.AddDays(1)));
        using var phone = api.CreateClientWithSession(token.Value);

        await phone.GetStringAsync(new Uri("/me", UriKind.Relative), Cancelled);

        (await CountedMembersAsync()).Should().Be(before + 1);
    }

    [Fact]
    public async Task Tells_how_many_members_came_back_after_a_week()
    {
        var before = await ReadAsync();
        await JoinAsync(joinedDaysAgo: 30, lastVisitDaysAgo: 23);
        await JoinAsync(joinedDaysAgo: 30, lastVisitDaysAgo: 24);
        await JoinAsync(joinedDaysAgo: 30, lastVisitDaysAgo: null);
        await JoinAsync(joinedDaysAgo: 6, lastVisitDaysAgo: 0);

        var after = await ReadAsync();

        (after.JoinedCount - before.JoinedCount).Should().Be(3);
        (after.ReturnedCount - before.ReturnedCount).Should().Be(1);
    }

    private static Follow FollowAt(MemberId follower, MemberId followed, DateTimeOffset at)
    {
        Follow.TryStart(follower, followed, at, out var follow).Should().BeTrue();
        return follow!;
    }

    private static CollectedBeer AddedAt(MemberId member, BeerId beer, DateTimeOffset at, bool isRemoved = false)
    {
        var scan = new BeerScan(new ScanId(Guid.CreateVersion7()), SampleCodes.Next(), BeerFormat.Can33, at);
        var collected = CollectedBeer.Uncap(member, beer, scan);
        if (isRemoved)
        {
            collected.Remove(Now);
        }

        return collected;
    }

    private static async Task ScanAsync(HttpClient member, string code)
    {
        using var answer = await member.GetAsync(new Uri($"/codes/{code}", UriKind.Relative), Cancelled);
        answer.EnsureSuccessStatusCode();
    }

    private async Task JoinAsync(int joinedDaysAgo, int? lastVisitDaysAgo)
    {
        Username.TryCreate($"back{Guid.CreateVersion7().ToString("N")[^8..]}", out var username);
        var member = Member.Join(
            username,
            new EmailHash(username.Value),
            BadgeColor.Amber,
            MemberLanguage.French,
            Now.AddDays(-joinedDaysAgo));
        await SaveAsync(member);
        if (lastVisitDaysAgo is { } days)
        {
            await SaveAsync(Session.OpenAt(Now.AddDays(-days), member.Id, SessionToken.Generate(), device: default));
        }
    }

    private Task<int> ForgetWeeksAsync() =>
        api.InDatabaseAsync(context => context.WeekTotals.ExecuteDeleteAsync(Cancelled));

    private Task<int> CountedMembersAsync() => api.InDatabaseAsync(context => context.WeekTotals
        .Where(totals => totals.StartsAt == ThisWeek.Start)
        .Select(totals => totals.MemberCount)
        .SingleAsync(Cancelled));

    private Task<int> SaveAsync(params object[] entities) => api.InDatabaseAsync(context =>
    {
        context.AddRange(entities);
        return context.SaveChangesAsync(Cancelled);
    });

    private async Task<UsageResponse> ReadAsync()
    {
        using var admin = await api.CreateAdminClientAsync();
        return await admin.ReadAsync<UsageResponse>("/admin/usage");
    }
}
