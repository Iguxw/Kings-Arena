import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
export const arenaState = sqliteTable('arena_state', { id: text('id').primaryKey(), revision: integer('revision').notNull().default(0), data: text('data').notNull() });
export const integrationSecrets = sqliteTable('integration_secrets', { id: text('id').primaryKey(), ciphertext: text('ciphertext').notNull(), updatedAt: text('updated_at').notNull() });
