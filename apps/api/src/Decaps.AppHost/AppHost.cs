const string Credential = "decaps";

var builder = DistributedApplication.CreateBuilder(args);

var credential = builder.AddParameter("database-credential", Credential);

var database = builder.AddPostgres("postgres", credential, credential, port: 5433)
    .WithImageTag("18-alpine")
    .WithDataVolume()
    .AddDatabase("Decaps", "decaps");

var seed = builder.AddDotnetProject("seed", "../Decaps.Seed/Decaps.Seed.csproj")
    .WithArgs(Path.GetFullPath("../../../../catalogue", builder.AppHostDirectory))
    .WithReference(database)
    .WaitFor(database);

var api = builder.AddDotnetProject("api", "../Decaps.Api/Decaps.Api.csproj")
    .WithReference(database)
    .WithHttpHealthCheck("/health")
    .WaitForCompletion(seed);

builder.AddViteApp("web", "../../../web")
    .WithPnpm(installArgs: ["--frozen-lockfile"])
    .WithArgs("--bypass-lock")
    .WithEndpoint("http", endpoint => endpoint.Port = 5183)
    .WithHttpHealthCheck("/")
    .WithEnvironment("VITE_DEV_API_ORIGIN", api.GetEndpoint("http"))
    .WaitFor(api);

await builder.Build().RunAsync();
