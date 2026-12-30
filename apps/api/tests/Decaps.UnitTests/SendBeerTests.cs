using AwesomeAssertions;
using Decaps.Application.Friends;
using Decaps.Application.Notifications;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using static Decaps.UnitTests.SampleMembers;

namespace Decaps.UnitTests;

public sealed class SendBeerTests
{
    private const string PhoneOfLucas = "https://web.push.apple.com/lucas";
    private const string PhoneOfManon = "https://web.push.apple.com/manon";

    private static readonly DateTimeOffset Now = new(2026, 12, 25, 21, 0, 0, TimeSpan.Zero);

    private readonly InMemoryAccounts _accounts = new() { Members = { Adrien, Lucas, Manon } };
    private readonly InMemoryDevices _devices = new();
    private readonly InMemorySentBeers _sentBeers = new(SampleBeers.Blonde, Lucas, Manon);

    [Fact]
    public async Task Sends_the_beer_with_its_word_to_each_friend()
    {
        (await SendAsync("Lucas", "Manon")).Should().Be(SendResult.Sent);

        _sentBeers.Sent.Should().BeEquivalentTo(new[] { Lucas, Manon }.Select(friend => new
        {
            SenderId = Adrien.Id,
            RecipientId = friend.Id,
            BeerId = SampleBeers.Blonde.Id,
            Word = SentWord.Loved,
            SentAt = Now,
            TastedAt = (DateTimeOffset?)null,
        }));
    }

    [Fact]
    public async Task Tells_each_friend_once()
    {
        _devices.Add(Lucas, PhoneOfLucas);
        _devices.Add(Manon, PhoneOfManon);

        await SendAsync("Lucas");
        await SendAsync("Lucas", "Manon");

        var received = new Notification.BeerReceived(NotificationSender.Of(Adrien), SampleBeers.Blonde.Id, SampleBeers.Blonde.Name);
        _devices.Pushed.Should().Equal(
            new Pushed(PhoneOfLucas, received, MemberLanguage.French),
            new Pushed(PhoneOfManon, received, MemberLanguage.French));
        _sentBeers.Sent.Should().HaveCount(2);
    }

    [Fact]
    public async Task Leaves_a_name_that_nobody_checked_out_of_the_message()
    {
        _devices.Add(Lucas, PhoneOfLucas);
        _sentBeers.IsChecked = false;

        await SendAsync("Lucas");

        _devices.Pushed.Should().ContainSingle().Which.Notification
            .Should().Be(new Notification.BeerReceived(NotificationSender.Of(Adrien), SampleBeers.Blonde.Id, CheckedName: null));
    }

    [Fact]
    public async Task Sends_once_to_a_friend_named_twice()
    {
        (await SendAsync("Lucas", "Lucas")).Should().Be(SendResult.Sent);

        _sentBeers.Sent.Should().ContainSingle();
    }

    [Fact]
    public async Task Sends_to_nobody_when_one_of_them_does_not_follow_the_sender()
    {
        (await SendAsync("Lucas", "Nobody")).Should().Be(SendResult.RecipientUnavailable);

        _sentBeers.Sent.Should().BeEmpty();
    }

    [Fact]
    public async Task Sends_nothing_to_a_friend_who_has_the_beer()
    {
        _sentBeers.AlreadyHasIt = Lucas;

        (await SendAsync("Lucas")).Should().Be(SendResult.RecipientUnavailable);

        _sentBeers.Sent.Should().BeEmpty();
    }

    [Fact]
    public async Task Accepts_again_a_sending_that_the_friend_answered_since()
    {
        await SendAsync("Lucas");
        _sentBeers.AlreadyHasIt = Lucas;

        (await SendAsync("Lucas")).Should().Be(SendResult.Sent);
    }

    [Fact]
    public async Task Sends_only_a_beer_of_the_collection()
    {
        _sentBeers.IsOwned = false;

        (await SendAsync("Lucas")).Should().Be(SendResult.NotOwned);
    }

    [Fact]
    public async Task Stops_at_the_limit_of_the_last_day()
    {
        Fill(SendBeer.DailyLimit - 1, Now.AddHours(-23));
        Fill(1, Now.AddDays(-1));

        (await SendAsync("Lucas", "Manon")).Should().Be(SendResult.TooMany);
        (await SendAsync("Lucas")).Should().Be(SendResult.Sent);
        (await SendAsync("Manon")).Should().Be(SendResult.TooMany);
    }

    private void Fill(int count, DateTimeOffset at) =>
        _sentBeers.Sent.AddRange(Enumerable.Range(0, count).Select(_ => SentBeer.Send(
            Adrien.Id,
            Lucas.Id,
            new BeerId(Guid.CreateVersion7()),
            SentWord.KnowIt,
            at)));

    private Task<SendResult> SendAsync(params string[] recipients)
    {
        var time = new FixedTime(Now);
        return new SendBeer(_sentBeers, _accounts, _sentBeers.Received.Deliver(_devices, _accounts, time), time)
            .ExecuteAsync(Adrien.Id, SampleBeers.Blonde.Id, recipients, SentWord.Loved, TestContext.Current.CancellationToken);
    }
}
