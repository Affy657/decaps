using AwesomeAssertions;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Api.IntegrationTests;

public sealed class EraseExpiredCommandTests(PostgresApiFixture database) : IClassFixture<PostgresApiFixture>
{
    [Fact]
    public async Task Erases_what_expired_then_stops()
    {
        using var expired = await database.CreateMemberClientAsync(sessionLength: TimeSpan.FromHours(-1));
        using var open = await database.CreateMemberClientAsync();

        var (exitCode, _, error) = await CommandLine.RunAsync(
            "Decaps.Api",
            ["erase-expired"],
            database.ConnectionString,
            photoBucket: "decaps-member-photos");

        exitCode.Should().Be(0, error);
        var left = await database.InDatabaseAsync(context =>
            context.Sessions.ToListAsync(TestContext.Current.CancellationToken));
        left.Should().ContainSingle().Which.ExpiresAt.Should().BeAfter(TimeProvider.System.GetUtcNow());
    }
}
