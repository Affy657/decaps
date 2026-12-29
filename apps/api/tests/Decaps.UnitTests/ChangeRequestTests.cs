using AwesomeAssertions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.UnitTests;

public sealed class ChangeRequestTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 29, 20, 0, 0, TimeSpan.Zero);
    private static readonly MemberId Lucas = new(Guid.CreateVersion7());
    private static readonly MemberId Emma = new(Guid.CreateVersion7());

    [Fact]
    public void Earns_nothing_before_its_approval()
    {
        Suggest(Lucas, (BeerField.Color, "red")).EarnedFacts.Should().BeNull();
    }

    [Fact]
    public void Earns_every_accepted_fact()
    {
        Approve(Suggest(Lucas, (BeerField.Color, "red"), (BeerField.Style, "ipa")), []).EarnedFacts.Should().Be(2);
    }

    [Fact]
    public void Earns_nothing_for_a_fact_that_another_member_already_gave()
    {
        var known = Approve(Suggest(Emma, (BeerField.Color, "Red")), []);

        Approve(Suggest(Lucas, (BeerField.Color, "red"), (BeerField.Style, "ipa")), [known]).EarnedFacts.Should().Be(1);
    }

    [Fact]
    public void Earns_the_right_value_that_replaces_the_one_of_another_member()
    {
        var known = Approve(Suggest(Emma, (BeerField.Color, "red")), []);

        Approve(Suggest(Lucas, (BeerField.Color, "amber")), [known]).EarnedFacts.Should().Be(1);
    }

    [Fact]
    public void Earns_nothing_for_a_field_that_already_rewarded_the_member()
    {
        var known = Approve(Suggest(Lucas, (BeerField.Color, "red")), []);

        Approve(Suggest(Lucas, (BeerField.Color, "amber")), [known]).EarnedFacts.Should().Be(0);
    }

    private static ChangeRequest Suggest(MemberId member, params (BeerField Field, string Value)[] facts) =>
        ChangeRequest.Open(
            member,
            SampleBeers.Blonde.Id,
            BeerCorrections.TryCreate([.. facts.Select(fact => BeerCorrection.TryCreate(fact.Field, fact.Value))])!,
            Now);

    private static ChangeRequest Approve(ChangeRequest request, IReadOnlyCollection<ChangeRequest> approvedBefore)
    {
        request.Approve(request.Corrections, approvedBefore, Now).Should().BeTrue();
        return request;
    }
}
