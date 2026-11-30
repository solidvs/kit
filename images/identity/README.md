# identity image

The organization's identity provider (ADR-0009), Keycloak, packaged to run on the platform
(ADR-0007) like any other system: read-only filesystem, no capabilities, configuration from the
platform's file at `/run/secrets/config`, and the schema changed only by the migration step, with
the migration login (ADR-0016).

Published by CI from `main`, one image per database engine, amd64:

```
ghcr.io/solidvs/identity:<commit>-postgresql
ghcr.io/solidvs/identity:<commit>-sqlserver
```

## What is inside

| Piece | Why |
|---|---|
| Keycloak 26.8.2, built (`kc.sh build`) for one engine, health on, single-node cache | A read-only container cannot rebuild Keycloak at start-up, and the engine is a build option in Keycloak |
| The login theme `platform` and the extensions jar of this repository | ADR-0011, ADR-0018 |
| `bin/identity`, the entry point | Reads the platform's JSON file into Keycloak's environment; runs the modes below |
| keycloak-config-cli 6.6.0 (built for Keycloak 26.8.1; compatible with 26.8.x) | Realm as code: applies `/opt/solidvs/realms/*` on every start, changing only what the files declare |

## Modes

| Command | Used as | What it does |
|---|---|---|
| `start` (default) | The service | Creates the realm-apply service account if it is missing, starts Keycloak with the **application login** (schema strategy `validate`: a schema that is not up to date stops the start), applies the realm files, then reports healthy |
| `migrate` | The platform's `migrate` step | Starts Keycloak with the **migration login** (strategy `update`), waits until it is ready and stops: the schema is up to date |
| `health` | The image's healthcheck | Ready on the management port **and** realms applied |

A failed realm apply leaves the container unhealthy, so the platform's deploy returns to the
previous release.

## Configuration keys

Keys of the platform file. Keycloak's own options (`KC_*`) can be added the same way.

| Key | Kind | What |
|---|---|---|
| `DATABASE_URL` | variable | JDBC URL of the system's database (`jdbc:postgresql://…` or `jdbc:sqlserver://…`) |
| `DATABASE_USER`, `DATABASE_PASSWORD` | secrets | Application login. The migration step receives the migration login under the same names (`MIGRATION_DATABASE_*` in the environment, ADR-0016) |
| `KC_HOSTNAME` | variable | Public URL, for example `https://id.<domain>` (ADR-0012) |
| `KC_BOOTSTRAP_ADMIN_CLIENT_ID`, `KC_BOOTSTRAP_ADMIN_CLIENT_SECRET` | secrets | Service account in realm `master` that applies the realms. Created at start when missing; keep both |
| `KC_BOOTSTRAP_ADMIN_USERNAME`, `KC_BOOTSTRAP_ADMIN_PASSWORD` | secrets, optional | Temporary person administrator for the first sign-in to the admin console. Remove both once a named administrator exists, or the next start creates it again |
| any name used by a realm file | variable or secret | Substituted in the realm files as `$(env:NAME)`, for example a client secret or a system's URL. An undefined name fails the apply |

Defaults set by the entry point: `KC_HTTP_ENABLED=true` and `KC_PROXY_HEADERS=xforwarded`, because
TLS ends at the platform's edge, which forwards the request with `X-Forwarded-*` headers.

## System file

The image needs scratch space for Keycloak's data folder besides `/tmp`:

```yaml
services:
  app:
    image: ghcr.io/<organization>/identity@sha256:<digest>
    mem_limit: 1536m
    cpus: 1.5
    tmpfs: [/tmp, /opt/keycloak/data]
  migrate:
    image: ghcr.io/<organization>/identity/migrate@sha256:<digest>
    mem_limit: 1024m
    cpus: 1.0
    tmpfs: [/opt/keycloak/data]
```

## An installation's realms

Realms are configuration of one installation, so they live in that installation's own repository
(for example `<organization>/identity`), in an image built `FROM` this one by digest:

```dockerfile
FROM ghcr.io/solidvs/identity:<commit>-sqlserver@sha256:<digest> AS app
COPY realms/ /opt/solidvs/realms/

FROM app AS migrate
CMD ["migrate"]
```

The two targets are published as `<image>` and `<image>/migrate`, the pair the platform's
`migrate` step expects. Users are data, not code: realm files declare settings, flows, clients,
groups and the user profile; accounts are created in the admin console or come from the directory.

## Database

The platform kit's provisioning procedure creates the database and both logins
(`packages/server/database`). Keycloak needs nothing else: the migration login creates its tables,
the application login reads and writes rows.

## Test

```sh
pnpm --filter @solidvs/keycloak-theme build && pnpm --filter @solidvs/keycloak-extensions build
docker build -f images/identity/Dockerfile --build-arg DATABASE_ENGINE=postgresql -t identity:test .
images/identity/test/e2e.sh identity:test postgresql
LAB_MSSQL_ACCEPT_EULA=Y images/identity/test/e2e.sh identity:test sqlserver   # Developer edition, tests only
```

With Docker in a virtual machine (Colima, Docker Desktop), set `IDENTITY_TEST_DIR` to a folder the
machine mounts, for example `IDENTITY_TEST_DIR=$HOME/.cache`.

## Limits to know

- The realm-apply service account is an administrator of realm `master`, and Keycloak shows it as a
  temporary administrator. Its secret is an environment secret, written only by the platform's
  administrators. A narrower account would need realm `master` itself managed as code.
- keycloak-config-cli is a second JVM for a few seconds at each start; the memory limit has to cover
  it.
- The image is amd64 only. The laboratory on Apple silicon builds it locally.
