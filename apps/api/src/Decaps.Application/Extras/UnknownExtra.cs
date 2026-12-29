using Decaps.Domain.Beers;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;

namespace Decaps.Application.Extras;

public sealed record UnknownExtra(MemberId Member, Gtin Code, ExtraLabel Label, Photo Photo);
