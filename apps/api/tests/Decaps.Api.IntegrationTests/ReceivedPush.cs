namespace Decaps.Api.IntegrationTests;

public sealed record ReceivedPush(
    string Address,
    string Authorization,
    string TimeToLive,
    string Encoding,
    ReadOnlyMemory<byte> Body);
