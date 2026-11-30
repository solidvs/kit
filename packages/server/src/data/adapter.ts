import type { SqlDriverAdapterFactory } from '@prisma/driver-adapter-utils';

import { tlsVerificationWarning, type DatabaseConfig } from './database-config.js';
import { DEFAULT_PORTS, type DatabaseEngine } from './engine.js';

/**
 * Options of the PostgreSQL driver: TLS always on; the certificate verified against the system's
 * trust store plus `DATABASE_TLS_CA`, unless the installation set `DATABASE_TLS_VERIFY=false`.
 */
export function postgresqlDriverOptions(config: DatabaseConfig) {
  tlsVerificationWarning(config);
  const verify = config.DATABASE_TLS_VERIFY !== false;
  return {
    host: config.DATABASE_HOST,
    port: config.DATABASE_PORT ?? DEFAULT_PORTS.postgresql,
    database: config.DATABASE_NAME,
    user: config.DATABASE_USER,
    password: config.DATABASE_PASSWORD,
    max: config.DATABASE_POOL_MAX,
    ssl: { rejectUnauthorized: verify, ...(config.DATABASE_TLS_CA ? { ca: [config.DATABASE_TLS_CA] } : {}) },
  };
}

/** Options of the SQL Server driver, with the same TLS rules as PostgreSQL. */
export function sqlServerDriverOptions(config: DatabaseConfig) {
  tlsVerificationWarning(config);
  const verify = config.DATABASE_TLS_VERIFY !== false;
  return {
    server: config.DATABASE_HOST,
    port: config.DATABASE_PORT ?? DEFAULT_PORTS.sqlserver,
    database: config.DATABASE_NAME,
    user: config.DATABASE_USER,
    password: config.DATABASE_PASSWORD,
    pool: { max: config.DATABASE_POOL_MAX, min: 0 },
    options: {
      encrypt: true,
      trustServerCertificate: !verify,
      ...(config.DATABASE_TLS_CA ? { cryptoCredentialsDetails: { ca: [config.DATABASE_TLS_CA] } } : {}),
    },
  };
}

/**
 * The Prisma driver adapter for the engine, built from the configuration. TLS is always on and the
 * server certificate is verified, against the system's trust store plus `DATABASE_TLS_CA` when
 * given (control 8), unless the installation set `DATABASE_TLS_VERIFY=false` (the data module then
 * logs a warning at start). Only the engine's driver is loaded.
 */
export async function createDriverAdapter(engine: DatabaseEngine, config: DatabaseConfig): Promise<SqlDriverAdapterFactory> {
  if (engine === 'postgresql') {
    const { PrismaPg } = await import('@prisma/adapter-pg');
    return new PrismaPg(postgresqlDriverOptions(config));
  }
  const { PrismaMssql } = await import('@prisma/adapter-mssql');
  return new PrismaMssql(sqlServerDriverOptions(config));
}
