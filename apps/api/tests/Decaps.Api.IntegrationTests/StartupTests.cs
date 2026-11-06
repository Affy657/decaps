using AwesomeAssertions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Options;

namespace Decaps.Api.IntegrationTests;

public sealed class StartupTests
{
    [Fact]
    public void Refuses_to_start_without_a_database()
    {
        using var factory = new WebApplicationFactory<Program>().WithWebHostBuilder(host =>
            host.UseSetting("ConnectionStrings:Decaps", string.Empty));

        var start = () => factory.CreateClient();

        start.Should().Throw<OptionsValidationException>().WithMessage("*ConnectionStrings:Decaps*");
    }
}
