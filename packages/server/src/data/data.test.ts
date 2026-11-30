import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { assertDatabaseProtection, auditProtectionSql, AuditTrail, DatabaseProtectionError } from './audit-trail.js';
import { postgresqlDriverOptions, sqlServerDriverOptions } from './adapter.js';
import { prismaCliUrl } from './cli-datasource.js';
import { databaseConfigSchema, tlsVerificationWarning, UNVERIFIED_TLS_WARNING } from './database-config.js';
import { databaseEngine } from './engine.js';

const PEM = '-----BEGIN CERTIFICATE-----\nMIIB\n-----END CERTIFICATE-----\n';
const config = databaseConfigSchema.parse({
  DATABASE_HOST: 'db.internal',
  DATABASE_NAME: 'orders_staging',
  DATABASE_USER: 'orders_staging_app',
  DATABASE_PASSWORD: 'p@ss;w}rd',
});

describe('database configuration', () => {
  it('has no connection string; certificate checks are on unless explicitly turned off', () => {
    expect(Object.keys(databaseConfigSchema.shape).sort()).toEqual([
      'DATABASE_HOST', 'DATABASE_NAME', 'DATABASE_PASSWORD', 'DATABASE_POOL_MAX', 'DATABASE_PORT', 'DATABASE_TLS_CA', 'DATABASE_TLS_VERIFY', 'DATABASE_USER',
    ]);
    expect(config.DATABASE_TLS_VERIFY).toBe(true);
    expect(databaseConfigSchema.parse({ ...config, DATABASE_TLS_VERIFY: 'false' }).DATABASE_TLS_VERIFY).toBe(false);
    expect(databaseConfigSchema.safeParse({ ...config, DATABASE_TLS_VERIFY: 'maybe' }).success).toBe(false);
  });

  it('refuses a database name outside the convention and a CA that is not PEM', () => {
    expect(databaseConfigSchema.safeParse({ ...config, DATABASE_NAME: 'Orders-Staging' }).success).toBe(false);
    expect(databaseConfigSchema.safeParse({ ...config, DATABASE_TLS_CA: 'not a certificate' }).success).toBe(false);
  });

  it('takes the engine from the build, PostgreSQL by default', () => {
    expect(databaseEngine({})).toBe('postgresql');
    expect(databaseEngine({ DATABASE_ENGINE: 'sqlserver' })).toBe('sqlserver');
    expect(() => databaseEngine({ DATABASE_ENGINE: 'mysql' })).toThrow('DATABASE_ENGINE');
  });
});

describe('CLI connection URL', () => {
  it('PostgreSQL: TLS required, chain and host checked, credentials escaped', () => {
    const url = new URL(prismaCliUrl('postgresql', config));
    expect(url.host).toBe('db.internal:5432');
    expect(url.pathname).toBe('/orders_staging');
    expect(decodeURIComponent(url.password)).toBe('p@ss;w}rd');
    expect(url.searchParams.get('sslmode')).toBe('require');
    expect(url.searchParams.get('sslaccept')).toBe('strict');
    expect(url.searchParams.has('sslcert')).toBe(false);
  });

  it('SQL Server: encryption on, server certificate trusted only through a CA, values braced', () => {
    const url = prismaCliUrl('sqlserver', { ...config, DATABASE_TLS_CA: PEM });
    expect(url).toMatch(/^sqlserver:\/\/db\.internal:1433;database=orders_staging;/);
    expect(url).toContain('user={orders_staging_app};password={p@ss;w}}rd}');
    expect(url).toContain('encrypt=true;trustServerCertificate=false;');
    const caFile = /trustServerCertificateCA=\{([^}]+)\}/.exec(url)?.[1];
    expect(readFileSync(caFile!, 'utf8')).toBe(PEM);
  });
});

describe('certificate verification (DATABASE_TLS_VERIFY)', () => {
  const unverified = { ...config, DATABASE_TLS_VERIFY: false };

  it('by default, both drivers verify the certificate and nothing is logged', () => {
    expect(tlsVerificationWarning(config)).toBeUndefined();
    expect(postgresqlDriverOptions(config).ssl).toEqual({ rejectUnauthorized: true });
    expect(postgresqlDriverOptions({ ...config, DATABASE_TLS_CA: PEM }).ssl).toEqual({ rejectUnauthorized: true, ca: [PEM] });
    expect(sqlServerDriverOptions(config).options).toEqual({ encrypt: true, trustServerCertificate: false });
  });

  it('turned off: still encrypted, any certificate accepted, and a warning to log', () => {
    expect(tlsVerificationWarning(unverified)).toBe(UNVERIFIED_TLS_WARNING);
    expect(postgresqlDriverOptions(unverified).ssl).toEqual({ rejectUnauthorized: false });
    expect(sqlServerDriverOptions(unverified).options).toEqual({ encrypt: true, trustServerCertificate: true });
  });

  it('refuses no verification together with an authority to trust', () => {
    const both = { ...unverified, DATABASE_TLS_CA: PEM };
    expect(() => tlsVerificationWarning(both)).toThrow('cannot be combined');
    expect(() => sqlServerDriverOptions(both)).toThrow('cannot be combined');
    expect(() => prismaCliUrl('sqlserver', both, () => undefined)).toThrow('cannot be combined');
  });

  it('CLI: the URL relaxes only the certificate check, and the warning goes to standard error', () => {
    const warnings: string[] = [];
    const sqlserver = prismaCliUrl('sqlserver', unverified, (message) => warnings.push(message));
    expect(sqlserver).toContain('encrypt=true;trustServerCertificate=true');
    const postgresql = new URL(prismaCliUrl('postgresql', unverified, (message) => warnings.push(message)));
    expect(postgresql.searchParams.get('sslmode')).toBe('require');
    expect(postgresql.searchParams.get('sslaccept')).toBe('accept_invalid_certs');
    expect(warnings).toEqual([UNVERIFIED_TLS_WARNING, UNVERIFIED_TLS_WARNING]);
    expect(prismaCliUrl('sqlserver', config, () => warnings.push('unexpected'))).toContain('trustServerCertificate=false');
    expect(warnings).toHaveLength(2);
  });
});

describe('audit trail', () => {
  it('writes one validated row, details as JSON, time from the clock', async () => {
    const rows: unknown[] = [];
    const trail = new AuditTrail({ auditEvent: { create: async (args) => rows.push(args.data) } }, () => new Date('2026-11-24T12:00:00Z'));
    await trail.record({ actor: 'ana', action: 'definition.published', subjectType: 'definition', subjectId: 'identity.forgotPasswordUrl', details: { version: 3 } });
    expect(rows).toEqual([
      {
        occurredAt: new Date('2026-11-24T12:00:00Z'),
        actor: 'ana',
        action: 'definition.published',
        subjectType: 'definition',
        subjectId: 'identity.forgotPasswordUrl',
        details: '{"version":3}',
      },
    ]);
  });

  it('refuses an action outside the <subject>.<verb> convention', async () => {
    const trail = new AuditTrail({ auditEvent: { create: async () => undefined } });
    await expect(trail.record({ actor: 'ana', action: 'Published', subjectType: 'definition' })).rejects.toThrow();
  });

  it('protection SQL: trigger for every login, rights taken from the application login', () => {
    expect(auditProtectionSql('postgresql')).toMatch(/BEFORE UPDATE OR DELETE ON "audit_event"/);
    expect(auditProtectionSql('postgresql')).toMatch(/BEFORE TRUNCATE ON "audit_event"/);
    expect(auditProtectionSql('postgresql')).toContain(`current_database() || '_app'`);
    expect(auditProtectionSql('sqlserver')).toMatch(/INSTEAD OF UPDATE, DELETE/);
    expect(auditProtectionSql('sqlserver')).toContain('DENY UPDATE, DELETE ON [dbo].[audit_event] TO [app]');
  });
});

describe('start-up protection check', () => {
  const answering = (row: Record<string, unknown>) => ({ $queryRawUnsafe: async <T>() => [row] as T });
  const safe = { triggerEnabled: true, canChangeAudit: false, canWriteHistory: false, canCreate: false };

  it('passes a protected database seen through the application login', async () => {
    await expect(assertDatabaseProtection(answering(safe), 'postgresql')).resolves.toBeUndefined();
    await expect(assertDatabaseProtection(answering({ triggerEnabled: 1, canChangeAudit: 0, canWriteHistory: 0, canCreate: 0 }), 'sqlserver')).resolves.toBeUndefined();
  });

  it.each([
    [{ triggerEnabled: false }, 'trigger'],
    [{ canChangeAudit: true }, 'update or delete audit_event'],
    [{ canWriteHistory: true }, 'migration history'],
    [{ canCreate: true }, 'DDL rights'],
  ])('refuses %j', async (change, message) => {
    await expect(assertDatabaseProtection(answering({ ...safe, ...change }), 'postgresql')).rejects.toThrow(message);
  });

  it('refuses a database without the migrations', async () => {
    const failing = { $queryRawUnsafe: async () => Promise.reject(new Error('relation "_prisma_migrations" does not exist')) };
    await expect(assertDatabaseProtection(failing, 'postgresql')).rejects.toThrow(DatabaseProtectionError);
  });
});
