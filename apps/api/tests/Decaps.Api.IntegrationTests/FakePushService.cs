using System.Collections.Concurrent;
using System.Net;

namespace Decaps.Api.IntegrationTests;

public sealed class FakePushService : HttpMessageHandler
{
    private readonly ConcurrentDictionary<string, HttpStatusCode> _refusals = new(StringComparer.Ordinal);
    private readonly ConcurrentQueue<ReceivedPush> _received = new();

    public Exception? Failure { get; set; }

    public void Refuse(string address, HttpStatusCode status) => _refusals[address] = status;

    public IReadOnlyList<ReceivedPush> ReceivedAt(string address) =>
        [.. _received.Where(push => push.Address == address)];

    protected override async Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request,
        CancellationToken cancellationToken)
    {
        if (Failure is not null)
        {
            throw Failure;
        }

        var address = request.RequestUri!.AbsoluteUri;
        _received.Enqueue(new ReceivedPush(
            address,
            request.Headers.Authorization?.ToString() ?? string.Empty,
            request.Headers.GetValues("TTL").Single(),
            string.Join(',', request.Content!.Headers.ContentEncoding),
            await request.Content.ReadAsByteArrayAsync(cancellationToken)));
        return new HttpResponseMessage(_refusals.GetValueOrDefault(address, HttpStatusCode.Created));
    }
}
