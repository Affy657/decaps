using AwesomeAssertions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using Decaps.Infrastructure.Notifications;

namespace Decaps.Api.IntegrationTests;

public sealed class NotificationTextTests
{
    private const string BeerName = "La Factice Blonde";

    private static readonly Uri App = new("https://decaps.example");
    private static readonly NotificationSender Friend = SenderNamed("Léa");
    private static readonly BeerId Beer = PostgresApiFixture.Blonde;

    public static TheoryData<Notification, string> PagesOfNotifications => new()
    {
        { new Notification.NewFollower(Friend), "/app/members/L%C3%A9a" },
        { new Notification.CheerReceived(Friend, Beer, BeerName), PageOfBeer },
        { new Notification.BeerReceived(Friend, Beer, BeerName), PageOfBeer },
        { new Notification.BeerTasted(Friend, Beer, BeerName), PageOfBeer },
        { new Notification.AdditionApproved(Beer, BeerName), PageOfBeer },
        { new Notification.PhotoApproved(Beer, BeerName, IsInCatalog: false), PageOfBeer },
        { new Notification.ChangeApproved(Beer, BeerName, EarnedFacts: 1), PageOfBeer },
        { new Notification.SeveralApproved(NotificationKind.AdditionApproved, Count: 8), "/app/collection" },
    };

    private static string PageOfBeer => $"/app/collection/{Beer.Value}";

    private static NotificationSender SenderNamed(string name)
    {
        Username.TryCreate(name, out var username).Should().BeTrue();
        return new NotificationSender(new MemberId(Guid.CreateVersion7()), username);
    }

    [Theory]
    [MemberData(nameof(PagesOfNotifications))]
    public void Opens_the_page_of_what_it_tells(Notification notification, string page)
    {
        var text = NotificationText.For(notification, MemberLanguage.French, App);

        text.Navigate.AbsolutePath.Should().Be(page);
    }

    [Theory]
    [InlineData(MemberLanguage.French, "8 de tes ajouts sont validés, merci")]
    [InlineData(MemberLanguage.English, "8 of your additions are approved, thank you")]
    public void Counts_several_approvals(MemberLanguage language, string title) =>
        NotificationText.For(new Notification.SeveralApproved(NotificationKind.PhotoApproved, Count: 8), language, App)
            .Title.Should().Be(title);

    [Fact]
    public void Covers_every_notification()
    {
        var told = PagesOfNotifications.Select(row => row.Data.Item1.GetType());

        told.Should().BeEquivalentTo(typeof(Notification).GetNestedTypes());
    }
}
