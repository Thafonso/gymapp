import * as SQLite from 'expo-sqlite';

import { LATEST_VERSION, MIGRATIONS } from './migrations';
import { seedCatalog } from './seed';

export const DATABASE_NAME = 'aesthofgods.db';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

/**
 * Abre o banco local uma unica vez por processo e garante que as migracoes
 * e o catalogo base estejam aplicados antes de qualquer leitura.
 */
export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  databasePromise ??= openAndPrepare();
  return databasePromise;
}

async function openAndPrepare(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DATABASE_NAME);

  // WAL melhora a escrita durante o treino; as chaves estrangeiras precisam
  // ser ligadas explicitamente em cada conexao do SQLite.
  await db.execAsync('PRAGMA journal_mode = WAL');
  await db.execAsync('PRAGMA foreign_keys = ON');

  await runMigrations(db);
  await seedCatalog(db);

  return db;
}

export async function runMigrations(db: SQLite.SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;

  if (current >= LATEST_VERSION) {
    return;
  }

  for (const migration of MIGRATIONS) {
    if (migration.version <= current) {
      continue;
    }

    await db.withTransactionAsync(async () => {
      for (const statement of migration.statements) {
        await db.execAsync(statement);
      }
    });

    // PRAGMA nao aceita parametro vinculado, e o valor vem de constante nossa.
    await db.execAsync(`PRAGMA user_version = ${migration.version}`);
  }
}

/** Apaga o banco local. Usado pela exclusao de dados do usuario. */
export async function resetDatabase(): Promise<void> {
  const db = await getDatabase();
  await db.closeAsync();
  await SQLite.deleteDatabaseAsync(DATABASE_NAME);
  databasePromise = null;
}
