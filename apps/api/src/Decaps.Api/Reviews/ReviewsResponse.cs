using Decaps.Api.Additions;
using Decaps.Api.Beers;
using Decaps.Api.Extras;
using Decaps.Api.Members;
using Decaps.Application.Additions;
using Decaps.Application.Beers;
using Decaps.Application.Reviews;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Reviews;

namespace Decaps.Api.Reviews;

public sealed record SimilarCodeResponse(string Gtin, ReviewedBeerResponse? Beer)
{
    public static SimilarCodeResponse From(CatalogMatch match) => new(
        match.Code.Gtin.Value,
        match.Beer is null ? null : ReviewedBeerResponse.From(match.Beer));
}

public sealed record AdditionToCheckResponse(
    Guid Id,
    AdditionKind Kind,
    string Gtin,
    ScannedBeerResponse Beer,
    string? TypedName,
    string? Origin,
    string? Member,
    DateTimeOffset AddedAt,
    string Photo,
    string? BackPhoto,
    IReadOnlyList<ReviewedBeerResponse> LookAlikes,
    SimilarCodeResponse? SimilarCode)
{
    public static AdditionToCheckResponse From(ExaminedAddition examined)
    {
        var toCheck = examined.ToCheck;
        var addition = toCheck.Addition;
        return new AdditionToCheckResponse(
            addition.Id.Value,
            addition.Kind,
            addition.Gtin.Value,
            ScannedBeerResponse.From(new ScannedBeer(
                toCheck.Beer,
                toCheck.Code?.Format ?? addition.Format,
                toCheck.Code?.VolumeCentiliters)),
            addition.TypedName?.Value,
            addition.Origin?.Value,
            toCheck.Member?.Username.Value,
            addition.AddedAt,
            PhotoOf(addition.Id),
            addition.BackPhoto is null ? null : BackPhotoOf(addition.Id),
            [.. examined.LookAlikes.Select(ReviewedBeerResponse.From)],
            examined.SimilarCode is null ? null : SimilarCodeResponse.From(examined.SimilarCode));
    }

    internal static string PhotoOf(AdditionId addition) => $"{ApiAddress.Base}/admin/additions/{addition.Value}/photo";

    private static string BackPhotoOf(AdditionId addition) =>
        $"{ApiAddress.Base}/admin/additions/{addition.Value}/back-photo";
}

public sealed record ClaimToCheckResponse(
    Guid Id,
    string Gtin,
    ReviewedBeerResponse Disputed,
    ReviewedBeerResponse? Right,
    string? Name,
    string? Member,
    DateTimeOffset ClaimedAt)
{
    public static ClaimToCheckResponse From(ClaimToCheck toCheck) => new(
        toCheck.Claim.Id.Value,
        toCheck.Claim.Gtin.Value,
        ReviewedBeerResponse.From(toCheck.Disputed),
        toCheck.Right is null ? null : ReviewedBeerResponse.From(toCheck.Right),
        toCheck.Claim.Name?.Value,
        toCheck.Member?.Username.Value,
        toCheck.Claim.ClaimedAt);
}

public sealed record SuggestedCorrectionResponse(BeerField Field, string Value);

public sealed record ChangeToCheckResponse(
    Guid Id,
    ScannedBeerResponse Beer,
    IReadOnlyList<SuggestedCorrectionResponse> Corrections,
    string? Member,
    DateTimeOffset RequestedAt)
{
    public static ChangeToCheckResponse From(ChangeToCheck toCheck) => new(
        toCheck.Request.Id.Value,
        ScannedBeerResponse.From(new ScannedBeer(toCheck.Beer, Format: null, VolumeCentiliters: null)),
        [.. toCheck.Request.Corrections.All.Select(correction =>
            new SuggestedCorrectionResponse(correction.Field, correction.Value))],
        toCheck.Member?.Username.Value,
        toCheck.Request.RequestedAt);
}

public sealed record ReportToCheckResponse(
    Guid Id,
    ReportSubject Subject,
    string Username,
    BadgeColor BadgeColor,
    string? Photo,
    string? ReportedPhoto,
    string? Content,
    bool IsShown,
    DateTimeOffset ReportedAt)
{
    public static ReportToCheckResponse From(ReportToCheck toCheck)
    {
        var isPhoto = toCheck.Report.Subject == ReportSubject.Photo;
        return new(
            toCheck.Report.Id.Value,
            toCheck.Report.Subject,
            toCheck.Reported.Username.Value,
            toCheck.Reported.BadgeColor,
            ProfilePhotoEndpoints.AddressOf(toCheck.Reported.Photo?.Name),
            isPhoto ? $"{ApiAddress.Base}/admin/reports/{toCheck.Report.Id.Value}/photo" : null,
            isPhoto ? null : toCheck.Report.Content,
            toCheck.IsShown,
            toCheck.Report.ReportedAt);
    }
}

public sealed record FeedbackToCheckResponse(
    Guid Id,
    FeedbackKind Kind,
    string Text,
    string Username,
    BadgeColor BadgeColor,
    string? Photo,
    DateTimeOffset SentAt)
{
    public static FeedbackToCheckResponse From(FeedbackToCheck toCheck) => new(
        toCheck.Feedback.Id.Value,
        toCheck.Feedback.Kind,
        toCheck.Feedback.Text.Value,
        toCheck.Member.Username.Value,
        toCheck.Member.BadgeColor,
        ProfilePhotoEndpoints.AddressOf(toCheck.Member.Photo?.Name),
        toCheck.Feedback.SentAt);
}

public sealed record SuspendedMemberResponse(
    string Username,
    BadgeColor BadgeColor,
    string? Photo,
    DateTimeOffset DeletionAt)
{
    public static IEnumerable<SuspendedMemberResponse> From(IEnumerable<Member> members) =>
        members
            .Select(member => member.DeletionAt is { } deletionAt ? From(member, deletionAt) : null)
            .OfType<SuspendedMemberResponse>();

    private static SuspendedMemberResponse From(Member member, DateTimeOffset deletionAt) => new(
        member.Username.Value,
        member.BadgeColor,
        ProfilePhotoEndpoints.AddressOf(member.Photo?.Name),
        deletionAt);
}

public sealed record ReviewsResponse(
    IReadOnlyList<AdditionToCheckResponse> Additions,
    IReadOnlyList<ExtraToCheckResponse> Extras,
    IReadOnlyList<ClaimToCheckResponse> Claims,
    IReadOnlyList<ChangeToCheckResponse> ChangeRequests,
    IReadOnlyList<ReportToCheckResponse> Reports,
    IReadOnlyList<FeedbackToCheckResponse> Feedback,
    IReadOnlyList<SuspendedMemberResponse> SuspendedMembers);
