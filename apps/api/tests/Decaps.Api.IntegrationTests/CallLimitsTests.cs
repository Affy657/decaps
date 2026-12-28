using System.Threading.RateLimiting;
using AwesomeAssertions;
using Decaps.Api.Members;
using Microsoft.AspNetCore.Http;

namespace Decaps.Api.IntegrationTests;

public sealed class CallLimitsTests : IDisposable
{
    private const string Hosting = "66.249.93.141";
    private const string OtherHosting = "142.250.32.101";
    private const string Wifi = "203.0.113.7";
    private const int FarTooMany = 10_000;
    private const int ANewReserve = 1_000;
    private const int AlmostNone = 200;

    private readonly PartitionedRateLimiter<HttpContext> _limiter = CallLimits.CreateLimiter();

    public void Dispose() => _limiter.Dispose();

    [Fact]
    public void Lets_a_phone_open_a_thousand_pictures_at_once()
    {
        AcceptedAmong(1_000, _ => Call([Wifi, Hosting], "phone")).Should().Be(1_000);
    }

    [Fact]
    public void Stops_a_phone_that_calls_in_a_loop_without_stopping_the_others_of_the_same_wifi()
    {
        AcceptedAmong(FarTooMany, _ => Call([Wifi, Hosting], "phone")).Should().BeLessThan(1_200);

        AcceptedAmong(ANewReserve, _ => Call([Wifi, Hosting], "phone")).Should().BeLessThan(AlmostNone);
        IsAccepted(Call([Wifi, Hosting], "neighbor")).Should().BeTrue();
        IsAccepted(Call([Wifi, Hosting])).Should().BeTrue();
    }

    [Fact]
    public void Stops_a_visitor_by_address_without_stopping_the_members_nor_the_other_addresses()
    {
        AcceptedAmong(FarTooMany, _ => Call([Wifi, Hosting])).Should().BeLessThan(1_200);

        AcceptedAmong(ANewReserve, _ => Call([Wifi, OtherHosting])).Should().BeLessThan(AlmostNone);
        IsAccepted(Call([Wifi, Hosting], "member")).Should().BeTrue();
        IsAccepted(Call(["203.0.113.8", Hosting])).Should().BeTrue();
    }

    [Fact]
    public void Ignores_an_address_that_the_caller_made_up()
    {
        AcceptedAmong(FarTooMany, call => Call([$"198.51.100.{call % 250}", Wifi, Hosting])).Should().BeLessThan(1_200);
    }

    [Fact]
    public void Counts_the_calls_to_the_server_itself_by_the_address_they_come_from()
    {
        AcceptedAmong(FarTooMany, _ => Call([Wifi])).Should().BeLessThan(1_200);

        IsAccepted(Call(["203.0.113.8"])).Should().BeTrue();
    }

    [Theory]
    [InlineData("not an address")]
    [InlineData("")]
    public void Falls_back_on_the_last_address_when_the_other_is_unreadable(string unreadable)
    {
        AcceptedAmong(FarTooMany, _ => Call([unreadable, Wifi])).Should().BeLessThan(1_200);
    }

    [Fact]
    public void Stops_an_address_that_makes_up_sessions()
    {
        AcceptedAmong(FarTooMany, call => Call([Wifi, Hosting], $"made up {call}")).Should().BeLessThan(6_000);

        IsAccepted(Call(["203.0.113.8", Hosting], "member")).Should().BeTrue();
    }

    [Fact]
    public void Stops_a_caller_of_the_server_itself_that_makes_up_addresses()
    {
        AcceptedAmong(30_000, call => Call([$"10.0.{call / 250}.{call % 250}", Wifi])).Should().BeLessThan(25_000);
    }

    [Fact]
    public void Takes_the_addresses_of_one_home_for_the_same_visitor()
    {
        AcceptedAmong(FarTooMany, call => Call([$"2001:db8:1:2::{call:x}", Hosting])).Should().BeLessThan(1_200);

        IsAccepted(Call(["2001:db8:1:3::1", Hosting])).Should().BeTrue();
    }

    [Fact]
    public void Reads_an_address_the_same_way_in_both_of_its_forms()
    {
        AcceptedAmong(FarTooMany, _ => Call([Wifi, Hosting])).Should().BeLessThan(1_200);

        AcceptedAmong(ANewReserve, _ => Call([$"::ffff:{Wifi}", Hosting])).Should().BeLessThan(AlmostNone);
    }

    [Fact]
    public void Never_stops_the_checks_that_do_not_come_from_the_internet()
    {
        AcceptedAmong(FarTooMany, _ => Call([])).Should().Be(FarTooMany);
    }

    private int AcceptedAmong(int calls, Func<int, HttpContext> call) =>
        Enumerable.Range(0, calls).Count(number => IsAccepted(call(number)));

    private bool IsAccepted(HttpContext context)
    {
        using var lease = _limiter.AttemptAcquire(context);
        return lease.IsAcquired;
    }

    private static DefaultHttpContext Call(string[] addresses, string? session = null)
    {
        var context = new DefaultHttpContext();
        if (addresses.Length > 0)
        {
            context.Request.Headers["X-Forwarded-For"] = string.Join(", ", addresses);
        }

        if (session is not null)
        {
            context.Request.Headers.Cookie = $"{SessionCookie.Name}={Uri.EscapeDataString(session)}";
        }

        return context;
    }
}
