using Keryx.Application.Alerts;
using Keryx.Infrastructure.Mail;
using MailKit;
using MailKit.Net.Smtp;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Options;
using MimeKit;

namespace Keryx.Stage.Hook
{
internal static class StageMail
{
    /// <summary>
    /// The product's SmtpMailSender, line for line, with one addition: the client also accepts the
    /// stage's own certificate, which the stage's mail sink presents over STARTTLS. MailKit checks
    /// a server's certificate itself and reads no process-wide callback, and SmtpMailSender makes
    /// its client inside SendAsync, so this copy is the narrowest seam there is. Encryption, the
    /// port rule, the time-out and the message are the product's.
    /// </summary>
    internal sealed class StageMailSender(IOptions<MailOptions> options, StageSettings stage) : IMailSender
    {
        public bool IsConfigured => true;

        public async Task SendAsync(MailMessage message, CancellationToken cancellationToken)
        {
            ArgumentNullException.ThrowIfNull(message);
            var settings = options.Value;
            using var mime = new MimeMessage();
            mime.From.Add(MailboxAddress.Parse(settings.From ?? string.Empty));
            mime.To.Add(MailboxAddress.Parse(message.To));
            mime.Subject = message.Subject;
            mime.Body = new TextPart("plain") { Text = message.PlainTextBody };

            using var client = new SmtpClient { Timeout = 30_000 };
            client.ServerCertificateValidationCallback = (_, certificate, _, errors) =>
                errors == System.Net.Security.SslPolicyErrors.None || stage.IsStageCertificate(certificate);
            using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
            timeout.CancelAfter(TimeSpan.FromSeconds(30));
            await client.ConnectAsync(settings.Host ?? string.Empty, settings.Port, SmtpMailSender.SocketOptionsFor(settings.Port), timeout.Token).ConfigureAwait(false);
            if (!string.IsNullOrEmpty(settings.Username))
            {
                await client.AuthenticateAsync(settings.Username, settings.Password ?? string.Empty, timeout.Token).ConfigureAwait(false);
            }

            await client.SendAsync(new SendRequest(mime), timeout.Token).ConfigureAwait(false);
            await client.DisconnectAsync(quit: true, timeout.Token).ConfigureAwait(false);
        }
    }

    internal static void ReplaceMail(IServiceCollection services, StageSettings stage)
    {
        if (!services.Any(service => service.ServiceType == typeof(IMailSender)))
        {
            return;
        }

        // The product's own registration still decides when no mail service is configured.
        var product = services.Last(service => service.ServiceType == typeof(IMailSender));
        services.Replace(ServiceDescriptor.Singleton<IMailSender>(provider =>
            provider.GetRequiredService<IOptions<MailOptions>>().Value.Configured
                ? new StageMailSender(provider.GetRequiredService<IOptions<MailOptions>>(), stage)
                : (IMailSender)product.ImplementationFactory!(provider)));
    }
}
}
