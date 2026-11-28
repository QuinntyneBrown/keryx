using System.Diagnostics;
using System.Net;
using System.Net.Security;
using System.Net.Sockets;
using System.Runtime.CompilerServices;
using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;
using System.Text.Json;
using Keryx.Application.Sources;
using Keryx.Infrastructure.Sources;
using Keryx.Stage.Hook;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Hosting;

/// <summary>
/// Puts the unchanged API and worker on a recording stage (tools/video-record/README.md). The
/// runtime calls <see cref="Initialize"/> before the process's own Main because
/// DOTNET_STARTUP_HOOKS names this assembly; it does nothing unless KERYX_STAGE names a stage.
/// </summary>
internal static class StartupHook
{
    public static void Initialize()
    {
        if (Environment.GetEnvironmentVariable("KERYX_STAGE") is not { Length: > 0 } folder)
        {
            return;
        }

        var stage = StageSettings.Read(folder);
        // The mail sink's certificate is the stage's own: accept that one, and nothing else new.
        ServicePointManager.ServerCertificateValidationCallback = (_, certificate, _, errors) =>
            errors == SslPolicyErrors.None || stage.IsStageCertificate(certificate);
        DiagnosticListener.AllListeners.Subscribe(new HostListener(stage));
    }
}

namespace Keryx.Stage.Hook
{
    /// <summary>What the stage wrote to <c>stage.json</c> before it started the process.</summary>
    internal sealed record StageSettings(
        string Folder, int WorldPort, int WorldTlsPort, string CertificateSha256, string IdentityMetadata, string HostsFile, string ClockFile)
    {
        public static StageSettings Read(string folder)
        {
            using var json = JsonDocument.Parse(File.ReadAllText(Path.Combine(folder, "stage.json")));
            var root = json.RootElement;
            return new StageSettings(
                folder,
                root.GetProperty("worldPort").GetInt32(),
                root.GetProperty("worldTlsPort").GetInt32(),
                root.GetProperty("certificateSha256").GetString()!,
                root.GetProperty("identityMetadata").GetString()!,
                Path.Combine(folder, "hosts.json"),
                Path.Combine(folder, "clock"));
        }

        public bool IsStageCertificate(X509Certificate? certificate) =>
            certificate is not null
            && string.Equals(Convert.ToHexString(SHA256.HashData(certificate.GetRawCertData())), CertificateSha256, StringComparison.OrdinalIgnoreCase);
    }

    /// <summary>Waits for the host to be built and adds the stage's services after the product's own.</summary>
    internal sealed class HostListener(StageSettings stage) : IObserver<DiagnosticListener>, IObserver<KeyValuePair<string, object?>>
    {
        public void OnNext(DiagnosticListener listener)
        {
            if (listener.Name == "Microsoft.Extensions.Hosting")
            {
                listener.Subscribe(this);
            }
        }

        public void OnNext(KeyValuePair<string, object?> hostEvent)
        {
            if (hostEvent.Key == "HostBuilding" && hostEvent.Value is IHostBuilder builder)
            {
                builder.ConfigureServices((_, services) => Configure(services));
            }
        }

        private void Configure(IServiceCollection services)
        {
            // Names resolve from the stage's table, never through DNS: nothing leaves this machine.
            services.Replace(ServiceDescriptor.Singleton<IHostResolver>(new StageHostResolver(stage)));
            if (services.Any(service => service.ServiceType == typeof(SourceSockets)))
            {
                services.Replace(ServiceDescriptor.Singleton(provider => StageSockets.Connect(provider.GetRequiredService<IHostResolver>(), stage)));
            }

            services.Replace(ServiceDescriptor.Singleton<TimeProvider>(new StageClock(stage.ClockFile)));
            StageMail.ReplaceMail(services, stage);
            if (AppDomain.CurrentDomain.GetAssemblies().Any(assembly => assembly.GetName().Name == "Microsoft.AspNetCore.Authentication.OpenIdConnect"))
            {
                StageIdentity.Configure(services, stage);
            }
        }

        public void OnCompleted()
        {
        }

        public void OnError(Exception error)
        {
        }
    }

    /// <summary>
    /// The stage's name table (<c>hosts.json</c>: name to addresses), read on every lookup so a
    /// recording can change it. A name that is not in it does not resolve.
    /// </summary>
    internal sealed class StageHostResolver(StageSettings stage) : IHostResolver
    {
        public Task<IReadOnlyList<IPAddress>> ResolveAsync(string host, CancellationToken cancellationToken)
        {
            using var json = JsonDocument.Parse(File.ReadAllText(stage.HostsFile));
            IReadOnlyList<IPAddress> addresses = json.RootElement.TryGetProperty(host.ToLowerInvariant(), out var listed)
                ? [.. listed.EnumerateArray().Select(address => IPAddress.Parse(address.GetString()!))]
                : [];
            return Task.FromResult(addresses);
        }
    }

    /// <summary>
    /// The product's own connection rule (resolve, refuse anything that is not public, connect
    /// only to what was checked), with one difference: the connection lands on the stage's
    /// stand-in web on this machine instead of the address, and its certificate is the stage's.
    /// </summary>
    internal static class StageSockets
    {
        public static SourceSockets Connect(IHostResolver resolver, StageSettings stage) => new(new SocketsHttpHandler
        {
            AllowAutoRedirect = false,
            UseCookies = false,
            UseProxy = false,
            AutomaticDecompression = DecompressionMethods.All,
            PooledConnectionLifetime = TimeSpan.FromMinutes(5),
            ConnectTimeout = TimeSpan.FromSeconds(15),
            SslOptions = new SslClientAuthenticationOptions
            {
                RemoteCertificateValidationCallback = (_, certificate, _, _) => stage.IsStageCertificate(certificate),
            },
            ConnectCallback = async (context, cancellationToken) =>
            {
                var host = context.DnsEndPoint.Host.Trim('[', ']');
                IReadOnlyList<IPAddress> addresses = IPAddress.TryParse(host, out var literal)
                    ? [literal]
                    : await resolver.ResolveAsync(host, cancellationToken).ConfigureAwait(false);
                if (addresses.Count == 0 || !addresses.All(AddressSafety.IsPublic))
                {
                    throw new UnsafeConnectionException();
                }

                var socket = new Socket(SocketType.Stream, ProtocolType.Tcp) { NoDelay = true };
                try
                {
                    var port = context.DnsEndPoint.Port == 443 ? stage.WorldTlsPort : stage.WorldPort;
                    await socket.ConnectAsync(IPAddress.Loopback, port, cancellationToken).ConfigureAwait(false);
                    return new NetworkStream(socket, ownsSocket: true);
                }
                catch
                {
                    socket.Dispose();
                    throw;
                }
            },
        });
    }

    /// <summary>
    /// The system clock moved by the number of seconds in the stage's <c>clock</c> file (none: not
    /// moved). Timers still run in real time: only what "now" is changes.
    /// </summary>
    internal sealed class StageClock(string file) : TimeProvider
    {
        private readonly Lock _gate = new();
        private long _readAt = long.MinValue;
        private TimeSpan _offset;

        public override DateTimeOffset GetUtcNow() => base.GetUtcNow() + Offset();

        private TimeSpan Offset()
        {
            lock (_gate)
            {
                var now = Environment.TickCount64;
                if (_readAt == long.MinValue || now - _readAt > 250)
                {
                    _readAt = now;
                    try
                    {
                        if (!File.Exists(file))
                        {
                            _offset = TimeSpan.Zero;
                        }
                        else if (double.TryParse(File.ReadAllText(file).Trim(), global::System.Globalization.CultureInfo.InvariantCulture, out var seconds))
                        {
                            _offset = TimeSpan.FromSeconds(seconds);
                        }
                        // Otherwise the file was read mid-write: keep the offset read last, never fall to
                        // zero (a session stamped at real time would read as expired once the clock moves).
                    }
                    catch (IOException)
                    {
                        // Being rewritten: keep the offset read last.
                    }
                }

                return _offset;
            }
        }
    }

    /// <summary>Staff sign-in reads the stage's identity provider, which is plain http on this machine.</summary>
    internal static class StageIdentity
    {
        [MethodImpl(MethodImplOptions.NoInlining)]
        public static void Configure(IServiceCollection services, StageSettings stage) =>
            services.Configure<Microsoft.AspNetCore.Authentication.OpenIdConnect.OpenIdConnectOptions>(
                Microsoft.AspNetCore.Authentication.OpenIdConnect.OpenIdConnectDefaults.AuthenticationScheme,
                options =>
                {
                    if (!Uri.TryCreate(stage.IdentityMetadata, UriKind.Absolute, out var address) || !address.IsLoopback)
                    {
                        throw new InvalidOperationException("The stage's identity provider must be on this machine.");
                    }

                    options.MetadataAddress = address.ToString();
                    options.RequireHttpsMetadata = false;
                });
    }
}
