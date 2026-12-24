using AwesomeAssertions;
using Decaps.Api.Members;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Hosting.Internal;

namespace Decaps.Api.IntegrationTests;

public sealed class SessionCookieTests
{
    [Theory]
    [InlineData("Production", true)]
    [InlineData("Development", false)]
    public void Leaves_production_over_https_only(string environment, bool isSecure)
    {
        using var services = new ServiceCollection()
            .AddSingleton<IHostEnvironment>(new HostingEnvironment { EnvironmentName = environment })
            .BuildServiceProvider();
        var context = new DefaultHttpContext { RequestServices = services };

        context.KeepSessionToken(new SessionToken("token"), new DateTimeOffset(2027, 6, 22, 20, 0, 0, TimeSpan.Zero));

        var cookie = context.Response.Headers.SetCookie.ToString();
        cookie.Contains("; secure", StringComparison.Ordinal).Should().Be(isSecure);
        cookie.Should().Contain("expires=Tue, 22 Jun 2027 20:00:00 GMT");
    }
}
