using Decaps.Domain.Collections;
using Decaps.Domain.Members;

namespace Decaps.Application.Friends;

public sealed record NewBeer(MemberId Friend, ScanId Scan, string Name);
