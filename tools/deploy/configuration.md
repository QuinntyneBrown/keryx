# Configuration

Every setting a deployed Keryx system needs, and what a release runs. A setting joins this page
in the same change that introduces it or changes it (`L2-096`), and its name is final from then
on.

Settings are environment variables. A double underscore separates the parts of a name
(`ConnectionStrings__Keryx`). No setting is read from a file in the repository, and no secret is
committed.

## Settings

| Setting | Meaning | Default | Secret | Read by |
|---------|---------|---------|--------|---------|
| `ConnectionStrings__Keryx` | The connection string of the Keryx database (PostgreSQL), for example `Host=…;Database=keryx;Username=…;Password=…`. | None: required. | Yes | API, worker, CLI |
| `Keryx__Session__IdleMinutes` | Minutes a staff session may go without activity. Positive integer. | 60 | No | API |
| `Keryx__Session__LifetimeHours` | Maximum hours from sign-in regardless of activity. Positive integer. | 12 | No | API |
| `Keryx__Oidc__Authority` | HTTPS issuer for the staff identity provider. | Required. | No | API |
| `Keryx__Oidc__ClientId` | Client registered with the provider for authorization code flow with PKCE. Register the absolute API callback URL ending in `/admin/v1/auth/callback`. | Required. | No | API |
| `Keryx__Oidc__StaffClaim` | Value required in the signed identity provider token’s `roles` claim to authorize staff operations. | `KeryxStaff` | No | API |
| `Keryx__Oidc__ClientSecret` | Confidential client credential when required by the provider. | Unset. | Yes | API |
| `Keryx__RateLimits__ClientPermitsPerMinute` | Requests a product's API client may send to `/v1` in a minute; the next is `429` with `Retry-After`. Each API instance counts on its own, so n instances allow up to n times this. Positive integer. | 600 | No | API |
| `Keryx__RateLimits__UnauthenticatedPermitsPerMinute` | Requests with no valid API key one address may send to `/v1` in a minute. The address is the connection's: behind a proxy, set `ASPNETCORE_FORWARDEDHEADERS_ENABLED`, or every caller shares the proxy's address. Positive integer. | 60 | No | API |
| `Keryx__Api__PublicBaseUrl` | The consumer API's public address, ending in `/v1`, such as `https://api.keryx.ca/v1`. The API screen shows it to staff, who give it to the products that call the API. | Required: an absolute `http(s)` address ending in `/v1`. | No | API |
| `Keryx__Fetch__UserAgentContactUrl` | An `https` page saying what Keryx's collector is and how to reach its operator. Every request to a source names it in its `User-Agent`, as `Keryx/<version> (+<url>)`. | Required. | No | API, worker |
| `Keryx__Mail__Host` | The mail service alerts and the daily digest are sent through, for example `smtp.example.com`. | Unset: no e-mail is sent, and the worker logs that once at start. | No | Worker |
| `Keryx__Mail__Port` | Its port. Port 465 uses TLS from the first byte; any other port must offer STARTTLS. Each send gives up after 30 seconds. | 587 | No | Worker |
| `Keryx__Mail__Username` | The user name to sign in to the mail service with. | Unset: no sign-in. | No | Worker |
| `Keryx__Mail__Password` | Its password. Never logged or traced. | Unset. | Yes | Worker |
| `Keryx__Mail__From` | The address alerts are sent from, for example `keryx@example.com`. | Required once `Keryx__Mail__Host` is set. | No | Worker |
| `Keryx__AdminApp__Origin` | The admin app's origin, for example `https://admin.keryx.ca`. Alert e-mails link only here. | Required once `Keryx__Mail__Host` is set. | No | Worker |
| `ASPNETCORE_FORWARDEDHEADERS_ENABLED` | Set to `true` when a proxy terminates TLS in front of the API. The API then takes each request's scheme and its caller's address from the proxy's `X-Forwarded-Proto` and `X-Forwarded-For` headers (see [HTTPS and proxies](#https-and-proxies)). It believes those headers from any sender, so set it only where the API is reachable through the proxy alone. | Unset: the API believes only the connection it sees. | No | API |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Where traces, metrics and logs are sent: the address of an OpenTelemetry (OTLP) collector, for example `http://collector:4317`. | Unset: nothing is exported, and the process runs the same. | No | API, worker |
| `OTEL_EXPORTER_OTLP_PROTOCOL` | How they are sent: `grpc` or `http/protobuf`. | `grpc` | No | API, worker |
| `OTEL_SERVICE_NAME` | The service name every trace, metric and log carries. | `keryx-api` for the API, `keryx-worker` for the worker. | No | API, worker |
| `OTEL_RESOURCE_ATTRIBUTES` | More attributes for every trace, metric and log, as `key=value` pairs separated by commas, for example `deployment.environment.name=production`. | None. | No | API, worker |

The OpenTelemetry SDK also reads its other standard `OTEL_*` variables (sampling, batch sizes,
export intervals and timeouts). `OTEL_EXPORTER_OTLP_HEADERS` is a secret when it carries a
collector's credential.

A span carries the route template, the method, the status and an error's type, and nothing
else: no path, query string, header or body. The request logs of ASP.NET Core, which print
full URLs, are not written or exported.

## HTTPS and proxies

The admin app and its `/admin/v1` routes are served from one HTTPS origin, and the API must see
each admin request as HTTPS. Its session and antiforgery cookies are `Secure`, and it refuses to
issue or check an antiforgery token for a request that arrived as plain HTTP: the token request
and every state-changing admin request are then answered `500`, and the log names an
`InvalidOperationException` and nothing more. Reading still works, so the admin app opens and
then fails on the first save.

Either the API listens on HTTPS itself, or a proxy terminates TLS in front of it, sends
`X-Forwarded-Proto: https` and `X-Forwarded-For`, and `ASPNETCORE_FORWARDEDHEADERS_ENABLED` is
`true`. The same setting gives the rate limits each caller's own address.

## A required setting that is missing

A process checks its required settings as it starts. When one is missing, empty or blank, the
process does not start: it writes one line per setting to standard error and exits with code
`2`. The line names the setting and never a value:

```text
Missing required setting: ConnectionStrings__Keryx
```

## What a release runs

The three processes are built from `backend/`. A release runs them in this order:

1. `Keryx.Cli migrate` applies the pending database migrations. It is the only thing that
   changes the schema: the API and the worker never migrate. Run again, it changes nothing.
2. `Keryx.Cli seed` adds the seed data that is missing: the regions, the categories, the default
   settings and the seeded news query sources. Run again, it changes nothing, and a row staff
   have changed since is left as it is.
3. Start `Keryx.Api` and `Keryx.Worker`.

| Exit code | Meaning |
|-----------|---------|
| `0` | The command did its work, or found nothing to do. |
| `1` | The command line names no command; the usage is printed. |
| `2` | A required setting is missing. |

Each command prints what it did as numbers, on one line:

```text
Migrations applied: 1
Seed data added: regions 14, categories 6, settings 1, sources 1
```

On a database that has never been migrated, the first `migrate` also logs a failed
`SELECT … FROM "__EFMigrationsHistory"`. That is how the database driver learns the history
table is not there yet. It is expected once; the exit code is the result.

## Health

Neither endpoint needs a credential. Each answers with one word as plain text and reveals no
version, host or error.

| Endpoint | Answers | Use it for |
|----------|---------|------------|
| `GET /health/live` | `200` `Healthy` while the process runs. It never touches the database. | Restarting a process that hangs. |
| `GET /health/ready` | `200` `Healthy` only when the database is reachable and its schema is exactly at the version the build expects; otherwise `503` `Unhealthy`. | Sending traffic to an instance. |

When the API is not ready it says why once, in its log, as it starts: the schema is behind the
build (run `Keryx.Cli migrate`), the schema was changed by a newer build (deploy that build), or
the database cannot be reached.

The worker serves no endpoint. Until the database is ready it runs no worker, logs the same
reason once, and asks again every 30 seconds; it logs one line when the database is ready.
