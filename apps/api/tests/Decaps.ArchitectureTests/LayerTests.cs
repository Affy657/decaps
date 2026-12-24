using System.Reflection;
using AwesomeAssertions;
using Decaps.Api;
using Decaps.Application.Beers;
using Decaps.Domain.Beers;
using Decaps.Infrastructure;

namespace Decaps.ArchitectureTests;

public sealed class LayerTests
{
    private static readonly Assembly Domain = typeof(Beer).Assembly;
    private static readonly Assembly Application = typeof(IBeerCatalog).Assembly;
    private static readonly Assembly Infrastructure = typeof(ServiceCollectionExtensions).Assembly;
    private static readonly Assembly Api = typeof(ApiJson).Assembly;

    [Fact]
    public void Domain_depends_on_nothing_but_the_runtime()
    {
        ReferencesOutsideTheRuntime(Domain).Should().BeEmpty();
    }

    [Fact]
    public void Application_depends_on_the_domain_only()
    {
        ReferencesOutsideTheRuntime(Application).Should().BeSubsetOf(["Decaps.Domain"]);
    }

    [Fact]
    public void Infrastructure_does_not_know_the_api()
    {
        ReferencesOutsideTheRuntime(Infrastructure).Should().NotContain("Decaps.Api");
    }

    [Fact]
    public void Http_stays_in_the_api()
    {
        Assembly[] layers = [Domain, Application, Infrastructure];

        layers.SelectMany(ReferencesOutsideTheRuntime)
            .Should().NotContain(name => name.StartsWith("Microsoft.AspNetCore", StringComparison.Ordinal));
    }

    [Fact]
    public void The_api_reaches_the_database_through_the_application_only()
    {
        ReferencesOutsideTheRuntime(Api)
            .Should().NotContain(name => name.StartsWith("Microsoft.EntityFrameworkCore", StringComparison.Ordinal));
    }

    [Fact]
    public void Ports_live_in_the_application()
    {
        Infrastructure.GetExportedTypes().Where(type => type.IsInterface).Should().BeEmpty();
    }

    [Fact]
    public void Concrete_classes_are_sealed()
    {
        Assembly[] layers = [Domain, Application, Infrastructure, Api];

        layers.SelectMany(layer => layer.GetExportedTypes())
            .Where(type => type is { IsClass: true, IsAbstract: false, IsSealed: false })
            .Where(type => type.Namespace?.EndsWith(".Migrations", StringComparison.Ordinal) != true)
            .Select(type => type.FullName)
            .Should().BeEquivalentTo("Program");
    }

    private static IEnumerable<string> ReferencesOutsideTheRuntime(Assembly assembly) =>
        assembly.GetReferencedAssemblies()
            .Select(reference => reference.Name ?? string.Empty)
            .Where(name => !name.StartsWith("System.", StringComparison.Ordinal));
}
