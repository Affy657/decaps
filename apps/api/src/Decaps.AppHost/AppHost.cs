using Decaps.AppHost;
using Microsoft.Extensions.Configuration;

const string Credential = "decaps";
const int DatabasePort = 5433;
const int ApiPort = 5080;
const int WebPort = 5183;

var builder = DistributedApplication.CreateBuilder(args);

if (!builder.Configuration.GetValue<bool>("DcpPublisher:RandomizePorts"))
{
    var problem = FixedPorts.FindProblem(new Dictionary<string, int>
    {
        ["postgres"] = DatabasePort,
        ["api"] = ApiPort,
        ["web"] = WebPort,
    });
    if (problem is not null)
    {
        throw new InvalidOperationException(problem);
    }
}

var credential = builder.AddParameter("database-credential", Credential);

var database = builder.AddPostgres("postgres", credential, credential, port: DatabasePort)
    .WithImageTag("18-alpine")
    .WithDataVolume()
    .AddDatabase("Decaps", "decaps");

var seed = builder.AddDotnetProject("seed", "../Decaps.Seed/Decaps.Seed.csproj")
    .WithArgs(Path.GetFullPath("../../../../catalogue", builder.AppHostDirectory))
    .WithReference(database)
    .WaitFor(database);

var google = builder.Configuration.GetSection("Auth:Google");

var api = builder.AddDotnetProject("api", "../Decaps.Api/Decaps.Api.csproj")
    .WithReference(database)
    .WithEnvironment("Auth__Google__ClientId", google["ClientId"])
    .WithEnvironment("Auth__Google__ClientSecret", google["ClientSecret"])
    .WithHttpHealthCheck("/health")
    .WaitForCompletion(seed);

builder.AddViteApp("web", "../../../web")
    .WithPnpm(installArgs: ["--frozen-lockfile"])
    .WithArgs("--bypass-lock")
    .WithEndpoint("http", endpoint => endpoint.Port = WebPort)
    .WithHttpHealthCheck("/")
    .WithEnvironment("VITE_DEV_API_ORIGIN", api.GetEndpoint("http"))
    .WaitFor(api);

await builder.Build().RunAsync();
