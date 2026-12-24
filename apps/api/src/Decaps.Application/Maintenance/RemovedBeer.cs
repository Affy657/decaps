using Decaps.Domain.Beers;
using Decaps.Domain.Members;

namespace Decaps.Application.Maintenance;

public sealed record RemovedBeer(MemberId Member, BeerId Beer);
