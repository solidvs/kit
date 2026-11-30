# syntax=docker/dockerfile:1.10
# Identity provider of the platform (ADR-0009): Keycloak built for one database engine, with the
# platform's login theme and extensions (ADR-0011, ADR-0018), run by the platform (ADR-0007):
# read-only filesystem, configuration from /run/secrets/config, schema changed only by the
# migration step (ADR-0016). Build context: the repository root, after
# `pnpm --filter @solidvs/keycloak-theme build` and `pnpm --filter @solidvs/keycloak-extensions build`.
#
#   docker build -f images/identity/Dockerfile --build-arg DATABASE_ENGINE=sqlserver .

ARG KEYCLOAK_IMAGE=quay.io/keycloak/keycloak:26.8.2@sha256:7e66a96e4739239070aeaf72e4c5decf0f7f682cfc725b9f7ea2b336eaba38b3

FROM ${KEYCLOAK_IMAGE} AS build
# postgresql (reference) or sqlserver (ADR-0016). Keycloak fixes the engine at build time.
ARG DATABASE_ENGINE=postgresql
COPY --chown=keycloak:keycloak packages/keycloak-theme/dist/platform /opt/keycloak/themes/platform
COPY --chown=keycloak:keycloak packages/keycloak-extensions/dist/solidvs-keycloak-extensions.jar /opt/keycloak/providers/
COPY images/identity/src /tmp/src
RUN set -eu; \
    case "$DATABASE_ENGINE" in \
      postgresql) db=postgres ;; \
      sqlserver) db=mssql ;; \
      *) echo "DATABASE_ENGINE must be postgresql or sqlserver" >&2; exit 1 ;; \
    esac; \
    /opt/keycloak/bin/kc.sh build --db="$db" --health-enabled=true --cache=local; \
    jackson="$(printf '%s:' /opt/keycloak/lib/lib/main/com.fasterxml.jackson.core.jackson-*.jar)"; \
    java --module jdk.compiler/com.sun.tools.javac.Main -cp "$jackson" -d /tmp/lib /tmp/src/PlatformConfig.java

# Realm as code: keycloak-config-cli (Apache-2.0), the release built for this Keycloak version,
# pinned by the checksum GitHub publishes for the release asset.
FROM ${KEYCLOAK_IMAGE} AS config-cli
ADD --chown=keycloak:keycloak \
    --checksum=sha256:41fc3a12de28279a0eb4ac9b100ef3df80b0e772d9843bfa87877ef929d3593d \
    https://github.com/adorsys/keycloak-config-cli/releases/download/v6.6.0/keycloak-config-cli-26.8.1.jar \
    /opt/solidvs/keycloak-config-cli.jar

FROM ${KEYCLOAK_IMAGE}
ARG DATABASE_ENGINE=postgresql
LABEL org.opencontainers.image.title="solidvs identity" \
      org.opencontainers.image.description="Keycloak for the Solidvs platform (${DATABASE_ENGINE})" \
      org.opencontainers.image.licenses="Apache-2.0" \
      io.github.solidvs.database-engine="${DATABASE_ENGINE}"
COPY --from=build /opt/keycloak /opt/keycloak
COPY --from=config-cli /opt/solidvs/keycloak-config-cli.jar /opt/solidvs/keycloak-config-cli.jar
COPY --from=build /tmp/lib /opt/solidvs/lib
COPY --chmod=0755 images/identity/bin/identity /opt/solidvs/bin/identity
# Installations add their realms here (realm as code), in an image of their own built FROM this one.
USER root
RUN mkdir -p /opt/solidvs/realms
USER 1000
EXPOSE 8080
ENTRYPOINT ["/opt/solidvs/bin/identity"]
CMD ["start"]
HEALTHCHECK --interval=10s --timeout=6s --start-period=60s --retries=6 CMD ["/opt/solidvs/bin/identity", "health"]
