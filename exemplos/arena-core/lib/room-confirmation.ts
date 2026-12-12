import type { Room } from './competition';
import { sequence } from './arena.ts';
import { sameChampion } from './champion-identity.ts';

export function confirmedRoomDraft(room: Room, action: { index: number; gameNumber: number; champion: string }, sessionHash: string) {
  const { index, gameNumber, champion } = action;
  if (gameNumber !== room.games.length + 1 || !Number.isInteger(index) || index < 0 || index >= room.draft.length) return false;
  if (typeof champion !== 'string' || !room.draft[index] || !sameChampion(room.draft[index], champion)) return false;
  if (room.autoDraft?.some(entry => entry.index === index)) return false;
  const side = sequence[index]?.[1] === 'a' ? 'blue' : 'red';
  return room.seats.some(seat => seat.sessionHash === sessionHash && seat.side === side);
}

export function draftReceipt(room: Pick<Room, 'id' | 'games' | 'draft' | 'timer' | 'phase' | 'autoDraft'>, revision: number, serverNow: number) {
  return {
    revision, serverNow,
    receipt: { roomId: room.id, gameNumber: room.games.length + 1, draft: room.draft, timer: room.timer,
      phase: room.phase, autoDraft: room.autoDraft || [] },
  };
}
