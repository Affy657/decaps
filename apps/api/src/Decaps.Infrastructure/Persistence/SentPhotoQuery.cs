using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Reviews;

namespace Decaps.Infrastructure.Persistence;

internal static class SentPhotoQuery
{
    public static IQueryable<SentAddition> SentPhotos(this DecapsDbContext context) =>
        context.Additions
            .Where(addition => addition.Photo != null
                && (addition.Status != ReviewStatus.Rejected || addition.IsPhotoToRetake))
            .WithFormat(context);

    public static IQueryable<SentAddition> WithFormat(this IQueryable<Addition> additions, DecapsDbContext context) =>
        from addition in additions
        join code in context.BeerCodes
            on new { addition.Gtin, addition.BeerId } equals new { code.Gtin, code.BeerId } into codes
        from code in codes.DefaultIfEmpty()
        select new SentAddition { Addition = addition, Format = code == null || code.Format == null ? addition.Format : code.Format.Value };

    internal sealed class SentAddition
    {
        public required Addition Addition { get; init; }

        public required BeerFormat Format { get; init; }
    }
}
