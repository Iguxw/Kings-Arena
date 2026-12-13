import type {Room} from './competition';

export const DRAFT_ADMISSION_SETTLE_MS = 1500;
const RESERVATION_MS = 25000;
const initialized = new WeakSet<object>();

export function draftTurnKey(room: Room) {
  return JSON.stringify([room.id, room.games.length + 1, room.draft.length, room.timer?.deadline]);
}

export async function draftAdmissionsTable(db: any) {
  if (initialized.has(db)) return;
  await db.prepare('CREATE TABLE IF NOT EXISTS draft_admissions (id TEXT PRIMARY KEY, turn_key TEXT NOT NULL, expires_at INTEGER NOT NULL)').run();
  initialized.add(db);
}

export async function reserveDraftConfirmation(db: any, room: Room, revision: number) {
  await draftAdmissionsTable(db);
  const id = crypto.randomUUID();
  const now = Date.now();
  const statements = [
    db.prepare('DELETE FROM draft_admissions WHERE expires_at <= ?').bind(now),
    db.prepare('INSERT INTO draft_admissions (id, turn_key, expires_at) SELECT ?, ?, ? FROM arena_state WHERE id = ? AND revision = ?').bind(id, draftTurnKey(room), now + RESERVATION_MS, 'main', revision),
  ];
  const [, reservation] = await db.batch(statements);
  return reservation.meta.changes ? id : undefined;
}

export function releaseDraftConfirmation(db: any, id: string) {
  return db.prepare('DELETE FROM draft_admissions WHERE id = ?').bind(id).run();
}

const pendingTurns = 'SELECT turn_key FROM draft_admissions WHERE expires_at > ? AND turn_key IN (SELECT value FROM json_each(?))';

export async function pendingDraftConfirmations(db: any, keys: string[]) {
  await draftAdmissionsTable(db);
  const {results} = await db.prepare(pendingTurns).bind(Date.now(), JSON.stringify(keys)).all();
  return new Set<string>(results.map((row: {turn_key: string}) => row.turn_key));
}

export function commitDraftTimeouts(db: any, data: string, revision: number, keys: string[]) {
  const update = 'UPDATE arena_state SET data=?,revision=revision+1 WHERE id=? AND revision=?';
  const params = [data, 'main', revision];
  if (!keys.length) return db.prepare(update).bind(...params).run();
  return db.prepare(update + ' AND NOT EXISTS (' + pendingTurns + ')')
    .bind(...params, Date.now(), JSON.stringify(keys)).run();
}
