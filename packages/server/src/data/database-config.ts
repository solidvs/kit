import { z } from 'zod';

/**
 * Database keys of a system's configuration file (ADR-0016). The same keys serve both logins: the
 * running service receives the application login, the migration step receives the migration login,
 * each in its own file. There is no connection string. Certificates are verified unless an
 * installation sets `DATABASE_TLS_VERIFY=false` explicitly (see below).
 */
export const databaseConfigSchema = z.object({
  DATABASE_HOST: z.string().min(1),
  /** Default: 5432 for PostgreSQL, 1433 for SQL Server. */
  DATABASE_PORT: z.coerce.number().int().positive().optional(),
  /** `<system>_<environment>`, created by the provisioning procedure. */
  DATABASE_NAME: z.string().regex(/^[a-z][a-z0-9_]{0,62}$/, 'lowercase letters, digits and underscores'),
  DATABASE_USER: z.string().min(1),
  DATABASE_PASSWORD: z.string().min(1),
  /**
   * PEM certificate of the authority that signed the server's certificate, when it is not a public
   * one (an internal CA, or the laboratory's certificate). Connections are always encrypted and the
   * certificate is always verified; this only adds a trusted authority.
   */
  DATABASE_TLS_CA: z
    .string()
    .includes('-----BEGIN CERTIFICATE-----', { message: 'must be a PEM certificate' })
    .optional(),
  /**
   * Verify the server certificate: `true` by default. `false` keeps the connection encrypted but
   * accepts any certificate, so whoever sits on the network path can impersonate the server. It
   * exists only for a server that has no verifiable certificate (SQL Server's self-signed
   * fallback), by a recorded decision of the installation; the service logs a warning at every
   * start, and it cannot be combined with `DATABASE_TLS_CA`. Prefer giving the server a
   * certificate and trusting its authority through `DATABASE_TLS_CA`.
   */
  DATABASE_TLS_VERIFY: z.stringbool().default(true),
  DATABASE_POOL_MAX: z.coerce.number().int().positive().max(100).default(10),
});

export type DatabaseConfig = z.infer<typeof databaseConfigSchema>;

/** The warning a service logs at every start when the server certificate is not verified. */
export const UNVERIFIED_TLS_WARNING =
  'DATABASE_TLS_VERIFY=false: the database connection is encrypted but the server certificate is NOT verified; ' +
  'anyone on the network path can impersonate the server. Give the server a verifiable certificate and remove this setting.';

/**
 * Checks the TLS settings and returns the warning to log, if any. Refuses `DATABASE_TLS_VERIFY=false`
 * together with `DATABASE_TLS_CA`: an authority to trust and no verification contradict each other.
 */
export function tlsVerificationWarning(config: Pick<DatabaseConfig, 'DATABASE_TLS_VERIFY' | 'DATABASE_TLS_CA'>): string | undefined {
  if (config.DATABASE_TLS_VERIFY !== false) return undefined;
  if (config.DATABASE_TLS_CA) {
    throw new Error('DATABASE_TLS_VERIFY=false cannot be combined with DATABASE_TLS_CA: remove one of them');
  }
  return UNVERIFIED_TLS_WARNING;
}
