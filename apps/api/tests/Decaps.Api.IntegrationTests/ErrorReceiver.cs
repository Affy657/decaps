using System.Collections.Concurrent;
using System.IO.Compression;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;

namespace Decaps.Api.IntegrationTests;

public sealed class ErrorReceiver : IAsyncDisposable
{
    private static readonly TimeSpan LongestWait = TimeSpan.FromSeconds(10);

    private readonly BlockingCollection<string> _reports = [];
    private readonly WebApplication _server;

    private ErrorReceiver(WebApplication server) => _server = server;

    public string Dsn => new UriBuilder(_server.Urls.Single()) { UserName = "key", Path = "1" }.ToString();

    public static async Task<ErrorReceiver> StartAsync()
    {
        var server = WebApplication.CreateSlimBuilder().Build();
        server.Urls.Add("http://127.0.0.1:0");
        var receiver = new ErrorReceiver(server);
        server.MapPost("/api/1/envelope/", receiver.ReceiveAsync);
        await server.StartAsync(TestContext.Current.CancellationToken);
        return receiver;
    }

    public string Next() =>
        _reports.TryTake(out var report, LongestWait)
            ? report
            : throw new TimeoutException("No error was reported.");

    public async ValueTask DisposeAsync()
    {
        await _server.DisposeAsync();
        _reports.Dispose();
    }

    private async Task ReceiveAsync(HttpContext context)
    {
        await using var content = new GZipStream(context.Request.Body, CompressionMode.Decompress);
        using var reader = new StreamReader(content);
        _reports.Add(await reader.ReadToEndAsync(context.RequestAborted), context.RequestAborted);
    }
}
