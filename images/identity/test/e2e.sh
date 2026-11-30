#!/usr/bin/env bash
# End-to-end test of the identity image, the way the platform runs it (ADR-0007, ADR-0016):
# read-only filesystem, no capabilities, no privilege escalation, configuration file at
# /run/secrets/config, a migration step with the migration login, then the service with the
# application login (no DDL), and a realm applied from code with secrets substituted.
#
#   images/identity/test/e2e.sh <image> <postgresql|sqlserver>
#
# SQL Server runs the Developer edition, for tests only: set LAB_MSSQL_ACCEPT_EULA=Y to accept its
# licence. Everything the test creates is removed at the end. Passwords are generated per run.
set -euo pipefail

IMAGE=${1:?usage: e2e.sh <image> <postgresql|sqlserver>}
ENGINE=${2:?usage: e2e.sh <image> <postgresql|sqlserver>}
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../../.." && pwd)
# Docker in a virtual machine (Colima, Docker Desktop) mounts the home folder, not /tmp.
work=$(mktemp -d "${IDENTITY_TEST_DIR:-${TMPDIR:-/tmp}}/identity-e2e.XXXXXX")
chmod 755 "$work"
run=identity-e2e-$$
net=$run
db=$run-db
kc=$run-kc
port=${IDENTITY_TEST_PORT:-18181}

cleanup() {
  docker rm -f "$kc" "$db" >/dev/null 2>&1 || true
  docker network rm "$net" >/dev/null 2>&1 || true
  rm -rf "$work"
}
trap cleanup EXIT

fail() { echo "FAIL: $*" >&2; docker logs "$kc" 2>&1 | tail -40 >&2 || true; exit 1; }
pass() { echo "ok - $*"; }
secret() { head -c 48 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | cut -c1-32; }
# The platform's hardening (scripts/lib.ts of the platform repository), plus the scratch space the
# system file of this image declares.
hardening=(--read-only --cap-drop ALL --security-opt no-new-privileges:true
  --tmpfs /tmp --tmpfs /opt/keycloak/data --network "$net")

docker network create "$net" >/dev/null
admin_password="$(secret)Aa1"

case $ENGINE in
  postgresql)
    docker run -d --name "$db" --network "$net" -e POSTGRES_PASSWORD="$admin_password" \
      postgres:18.6-alpine3.24@sha256:9ba53c7d41ea093baf5c1ba635ba5434c4f979880527d49bb7d9237d3193085b >/dev/null
    until docker exec "$db" pg_isready -U postgres >/dev/null 2>&1; do sleep 1; done
    sleep 2
    provision() {
      PSQL="docker exec -i -e SYSTEM -e ENVIRONMENT -e APP_PASSWORD -e MIGRATION_PASSWORD $db psql -U postgres" \
        sh "$root/packages/server/database/provision.sh" postgresql identity "$1"
    }
    url() { printf 'jdbc:postgresql://%s:5432/%s' "$db" "$1"; }
    ;;
  sqlserver)
    [ "${LAB_MSSQL_ACCEPT_EULA:-}" = Y ] || { echo "set LAB_MSSQL_ACCEPT_EULA=Y to accept the SQL Server Developer licence" >&2; exit 2; }
    docker run -d --name "$db" --network "$net" --platform linux/amd64 -e ACCEPT_EULA=Y -e MSSQL_PID=Developer \
      -e MSSQL_SA_PASSWORD="$admin_password" \
      mcr.microsoft.com/mssql/server:2022-CU28-ubuntu-22.04@sha256:4525e3efac9f3e241cb003bb2ff2a82818b502f37e12049d788b1a9fa7e13b7f >/dev/null
    export SQLCMDPASSWORD=$admin_password
    until docker exec -e SQLCMDPASSWORD "$db" /opt/mssql-tools18/bin/sqlcmd -C -S localhost -U sa -b -Q "SELECT 1" >/dev/null 2>&1; do sleep 2; done
    provision() {
      SQLCMD="docker exec -i -e SYSTEM -e ENVIRONMENT -e APP_PASSWORD -e MIGRATION_PASSWORD -e SQLCMDPASSWORD $db /opt/mssql-tools18/bin/sqlcmd -C -S localhost -U sa" \
        sh "$root/packages/server/database/provision.sh" sqlserver identity "$1"
    }
    # The server has only its self-generated certificate here, as many installations do: the
    # connection is encrypted without verifying it. Installations with a certificate verify it.
    url() { printf 'jdbc:sqlserver://%s:1433;databaseName=%s;encrypt=true;trustServerCertificate=true' "$db" "$1"; }
    ;;
  *) echo "engine: postgresql or sqlserver" >&2; exit 2 ;;
esac

provision e2e > "$work/logins.json"
provision fresh > "$work/fresh.json"
pass "database and both logins provisioned by the platform kit's procedure ($ENGINE)"

client_secret=$(secret)
apply_secret=$(secret)
python3 -I - "$work" "$(url identity_e2e)" "$(url identity_fresh)" "$client_secret" "$apply_secret" "$port" <<'EOF'
import json, os, sys
work, url, fresh_url, client_secret, apply_secret, port = sys.argv[1:]
logins = json.load(open(os.path.join(work, "logins.json")))
fresh = json.load(open(os.path.join(work, "fresh.json")))
def write(name, data):
    path = os.path.join(work, name)
    with open(path, "w") as f:
        json.dump(data, f, indent=2)
    os.chmod(path, 0o644)
# What the platform delivers to the migration step: the DATABASE_* keys, with the migration login.
write("migrate.json", {"DATABASE_URL": url, "DATABASE_USER": logins["migration"]["user"],
                       "DATABASE_PASSWORD": logins["migration"]["password"]})
service = {"DATABASE_URL": url, "DATABASE_USER": logins["application"]["user"],
           "DATABASE_PASSWORD": logins["application"]["password"],
           "KC_HOSTNAME": f"http://localhost:{port}",
           "KC_BOOTSTRAP_ADMIN_CLIENT_ID": "realm-apply", "KC_BOOTSTRAP_ADMIN_CLIENT_SECRET": apply_secret,
           "E2E_CLIENT_SECRET": client_secret, "E2E_APP_URL": "https://app.example.test"}
write("service.json", service)
write("fresh.json", {**service, "DATABASE_URL": fresh_url, "DATABASE_USER": fresh["application"]["user"],
                     "DATABASE_PASSWORD": fresh["application"]["password"]})
EOF
mkdir -p "$work/realms"
chmod 755 "$work/realms"
cat > "$work/realms/e2e.yaml" <<'EOF'
realm: e2e
enabled: true
loginTheme: platform
clients:
  - clientId: e2e-app
    enabled: true
    publicClient: false
    secret: "$(env:E2E_CLIENT_SECRET)"
    serviceAccountsEnabled: true
    standardFlowEnabled: true
    redirectUris: ["$(env:E2E_APP_URL)/api/auth/callback"]
EOF
chmod 644 "$work/realms/e2e.yaml"

# 1. The application login cannot create the schema: a service started before any migration stops.
if docker run --rm "${hardening[@]}" -v "$work/fresh.json:/run/secrets/config:ro" "$IMAGE" >"$work/fresh.log" 2>&1; then
  fail "the service started on a database that was never migrated"
fi
pass "the service refuses a database that was never migrated (application login, no DDL)"

# 2. The migration step updates the schema with the migration login and ends.
docker run --rm --name "$run-migrate" "${hardening[@]}" -v "$work/migrate.json:/run/secrets/config:ro" \
  "$IMAGE" migrate >"$work/migrate.log" 2>&1 || { cat "$work/migrate.log" >&2; fail "migration step"; }
grep -q "identity: schema up to date" "$work/migrate.log" || fail "migration step did not report the schema"
pass "migration step updates the schema and ends with code 0"

# 3. The service: healthy only once the realms are applied.
wait_healthy() {
  local status=""
  for _ in $(seq 1 90); do
    status=$(docker inspect -f '{{.State.Health.Status}}' "$kc" 2>/dev/null || echo gone)
    [ "$status" = healthy ] && return 0
    [ "$(docker inspect -f '{{.State.Running}}' "$kc" 2>/dev/null)" = true ] || return 1
    sleep 2
  done
  return 1
}
docker run -d --name "$kc" "${hardening[@]}" -p "127.0.0.1:$port:8080" \
  -v "$work/service.json:/run/secrets/config:ro" -v "$work/realms:/opt/solidvs/realms:ro" "$IMAGE" >/dev/null
wait_healthy || fail "service did not become healthy"
# Logs are read into a file first: `grep -q` ends early, and with pipefail that fails the pipe.
logs() { docker logs "$kc" >"$work/kc.log" 2>&1; }
logs
grep -q "identity: realms applied: e2e.yaml" "$work/kc.log" || fail "realm not applied"
pass "service healthy, with the application login, after applying the realm"

[ "$(docker exec "$kc" id -u)" = 1000 ] || fail "service does not run as user 1000"
pass "runs as a non-root user"

if docker inspect -f '{{json .Config.Env}}' "$kc" | grep -q -E "$client_secret|$apply_secret"; then
  fail "a secret is visible in the container's environment"
fi
if docker exec "$kc" cat /proc/1/cmdline | tr '\0' ' ' | grep -q -E "$client_secret|$apply_secret"; then
  fail "a secret is visible in a command line"
fi
pass "no secret in the container's environment or command line"

token() {
  curl -s -o /dev/null -w '%{http_code}' -d grant_type=client_credentials -d client_id=e2e-app \
    --data-urlencode "client_secret=$1" "http://127.0.0.1:$port/realms/e2e/protocol/openid-connect/token"
}
[ "$(token "$client_secret")" = 200 ] || fail "client secret from the configuration was not applied"
[ "$(token wrong)" = 401 ] || fail "a wrong client secret was accepted"
pass "realm as code: client secret substituted from the configuration file"

# 4. Restart: the realm is applied again and the service comes back.
docker restart -t 30 "$kc" >/dev/null
sleep 3
wait_healthy || fail "service did not come back after a restart"
logs
[ "$(grep -c "identity: realms applied" "$work/kc.log")" -ge 2 ] || fail "realm not applied again after restart"
grep -q "Keycloak stopped" "$work/kc.log" || fail "Keycloak did not stop gracefully"
pass "restart stops Keycloak gracefully and applies the realm again"

echo "identity image: all checks passed ($ENGINE)"
