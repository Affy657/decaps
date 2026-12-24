using System.Reflection;
using Decaps.Api;
using Decaps.Api.Beers;
using Decaps.Api.Errors;
using Decaps.Api.Health;
using Decaps.Application.Beers;
using Decaps.Infrastructure;

const string ContractGenerator = "GetDocument.Insider";
const string MigrateCommand = "migrate";

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddApiProblems();
builder.Services.AddOpenApi();
builder.Services.ConfigureHttpJsonOptions(json => ApiJson.Configure(json.SerializerOptions));
builder.Services.AddTelemetry(builder.Configuration);
builder.Services.AddInfrastructure();
builder.Services.AddScoped<FindBeerByCode>();

if (Assembly.GetEntryAssembly()?.GetName().Name != ContractGenerator)
{
    builder.Services.RequireDatabaseOnStart();
}

var app = builder.Build();

if (args is [MigrateCommand])
{
    await app.Services.MigrateDatabaseAsync();
    return;
}

app.UsePathBase("/api");
app.UseExceptionHandler();
app.UseStatusCodePages();
app.MapOpenApi();
app.MapHealthEndpoints();
app.MapBeerEndpoints();

await app.RunAsync();
