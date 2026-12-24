using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Application.Additions;

public sealed record AdditionToCheck(Addition Addition, Beer Beer, BeerCode? Code, Member? Member);
