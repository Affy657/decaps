using AwesomeAssertions;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;
using Decaps.Tests;

namespace Decaps.UnitTests;

public sealed class AdditionTests
{
    private static readonly DateTimeOffset Yesterday = new(2026, 12, 23, 20, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset Today = Yesterday.AddDays(1);
    private static readonly BeerId Kept = new(Guid.CreateVersion7());

    [Fact]
    public void Is_approved_once()
    {
        var addition = NewBeer();

        addition.Approve(Yesterday).Should().BeTrue();
        addition.Approve(Today).Should().BeTrue();

        addition.Status.Should().Be(ReviewStatus.Approved);
        addition.DecidedAt.Should().Be(Yesterday);
    }

    [Fact]
    public void Keeps_its_first_decision()
    {
        var addition = NewBeer();
        addition.Reject(Yesterday);

        addition.Approve(Today).Should().BeFalse();

        addition.Status.Should().Be(ReviewStatus.Rejected);
    }

    [Fact]
    public void Becomes_a_new_code_when_its_beer_was_already_in_the_catalog()
    {
        var addition = NewBeer();

        addition.FollowTo(Kept, Today);

        addition.BeerId.Should().Be(Kept);
        addition.Kind.Should().Be(AdditionKind.NewCode);
        addition.Status.Should().Be(ReviewStatus.Approved);
    }

    [Fact]
    public void Stays_to_check_when_the_beer_of_its_code_is_merged()
    {
        var addition = Addition.OfNewCode(Submitted(), new BeerId(Guid.CreateVersion7()));

        addition.FollowTo(Kept, Today);

        addition.BeerId.Should().Be(Kept);
        addition.Status.Should().Be(ReviewStatus.ToCheck);
    }

    [Fact]
    public void Stays_a_photo_to_check_when_its_beer_is_merged()
    {
        var addition = Addition.OfPhoto(Submitted(), new BeerId(Guid.CreateVersion7()));

        addition.FollowTo(Kept, Today);

        addition.Kind.Should().Be(AdditionKind.Photo);
        addition.BeerId.Should().Be(Kept);
        addition.Status.Should().Be(ReviewStatus.ToCheck);
    }

    [Fact]
    public void Stays_a_discovery_when_its_beer_is_merged_after_the_check()
    {
        var addition = NewBeer();
        addition.Approve(Yesterday);

        addition.FollowTo(Kept, Today);

        addition.BeerId.Should().Be(Kept);
        addition.Kind.Should().Be(AdditionKind.NewBeer);
        addition.DecidedAt.Should().Be(Yesterday);
    }

    [Fact]
    public void Takes_the_right_code_after_a_misreading()
    {
        var addition = NewBeer();
        var right = SampleCodes.Next();

        addition.CorrectCode(right);

        addition.Gtin.Should().Be(right);
        addition.Status.Should().Be(ReviewStatus.ToCheck);
    }

    [Fact]
    public void Settles_a_photo_that_has_to_be_taken_again()
    {
        var addition = Addition.OfPhoto(Submitted(), Kept);

        addition.AskForAnotherPhoto(Today).Should().BeTrue();

        addition.IsPhotoToRetake.Should().BeTrue();
        addition.Status.Should().Be(ReviewStatus.Rejected);
    }

    [Fact]
    public void Leaves_a_new_beer_to_check_when_only_its_photo_has_to_be_taken_again()
    {
        var addition = NewBeer();

        addition.AskForAnotherPhoto(Today).Should().BeTrue();

        addition.IsPhotoToRetake.Should().BeTrue();
        addition.Status.Should().Be(ReviewStatus.ToCheck);
    }

    [Fact]
    public void Stays_approved_when_its_photo_has_to_be_taken_again()
    {
        var addition = Addition.OfPhoto(Submitted(), Kept);
        addition.Approve(Yesterday);

        addition.AskForAnotherPhoto(Today).Should().BeTrue();

        addition.IsPhotoToRetake.Should().BeTrue();
        addition.Status.Should().Be(ReviewStatus.Approved);
    }

    [Fact]
    public void Never_brings_back_a_rejected_photo()
    {
        var addition = Addition.OfPhoto(Submitted(), Kept);
        addition.Reject(Yesterday);

        addition.AskForAnotherPhoto(Today).Should().BeFalse();

        addition.IsPhotoToRetake.Should().BeFalse();
    }

    [Fact]
    public void Drops_the_photo_to_take_again_once_rejected()
    {
        var addition = Addition.OfPhoto(Submitted(), Kept);
        addition.AskForAnotherPhoto(Yesterday);

        addition.Reject(Today).Should().BeTrue();

        addition.IsPhotoToRetake.Should().BeFalse();
    }

    private static Addition NewBeer()
    {
        BeerName.TryCreate("Canular Cerise", out var name);
        return Addition.OfNewBeer(Submitted(), new BeerId(Guid.CreateVersion7()), name);
    }

    private static Submission Submitted() => new(
        new MemberId(Guid.CreateVersion7()),
        SampleCodes.Next(),
        BeerFormat.Can33,
        PhotoName.Generate(),
        Yesterday);
}
