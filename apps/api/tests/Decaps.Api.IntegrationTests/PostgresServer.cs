using Decaps.Api.IntegrationTests;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Testcontainers.PostgreSql;

[assembly: AssemblyFixture(typeof(PostgresServer))]

namespace Decaps.Api.IntegrationTests;

public sealed class PostgresServer : IAsyncLifetime
{
    private const string Migrated = "migrated";

    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder("postgres:18-alpine")
        .WithCommand("-c", "max_connections=500")
        .Build();

    private int _databaseCount;

    public async Task<string> CreateDatabaseAsync()
    {
        var name = $"test{Interlocked.Increment(ref _databaseCount)}";
        await using var connection = new NpgsqlConnection(ConnectionTo("postgres"));
        await connection.OpenAsync();
        await using var command = connection.CreateCommand();
        command.CommandText = $"CREATE DATABASE {name} TEMPLATE {Migrated}";
        await command.ExecuteNonQueryAsync();
        return ConnectionTo(name);
    }

    public async ValueTask InitializeAsync()
    {
        await _container.StartAsync();
        await using var context = new DecapsDbContext(new DbContextOptionsBuilder<DecapsDbContext>()
            .UseNpgsql(new NpgsqlConnectionStringBuilder(ConnectionTo(Migrated)) { Pooling = false }.ConnectionString)
            .UseSnakeCaseNamingConvention()
            .Options);
        await context.Database.MigrateAsync();
    }

    public ValueTask DisposeAsync() => _container.DisposeAsync();

    private string ConnectionTo(string database) =>
        new NpgsqlConnectionStringBuilder(_container.GetConnectionString()) { Database = database }.ConnectionString;
}
