// Copyright (c) 2026 Igor Santos Barros and Pedro Gustavo de Sousa Beckman.
// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// See LICENSE and NOTICE in the repository root.
import { demoInitial, command, sequence } from './lib/arena.ts';
import { captainCommand, lockouts } from './lib/competition.ts';
import { championSnapshot } from './lib/champion-snapshot.ts';
import { matchupAverage } from './lib/matchup-average.ts';

let state = demoInitial();
state = command(state, {type:'roomCreate', matchId:state.activeMatch, mode:'fearless'});
const roomId = state.rooms[0].id;
for (const [session, teamId, side] of [['demo-a','t0','blue'],['demo-b','t1','red']]) {
  state = captainCommand(state, roomId, {type:'claim', teamId}, session);
  state = captainCommand(state, roomId, {type:'side', side}, session);
}
state = command(state, {type:'roomApprove', roomId});
for (let i=0; i<sequence.length; i++) {
  const session = sequence[i][1] === 'a' ? 'demo-a' : 'demo-b';
  state = captainCommand(state, roomId, {type:'draft', champion:championSnapshot[i]}, session);
}
state = command(state, {type:'roomResult', roomId, winner:'t0'});
const room = state.rooms.find(r => r.id === roomId);
console.log('Série Fearless — primeiro jogo registrado');
console.log('Campeões bloqueados para o próximo jogo:', lockouts(room).join(', '));
console.log('Estado da sala:', room.phase);
const rates = [57, 45, 60, null, 52];
const graph = {complete:true, matchups:['TOP','JUNGLE','MID','ADC','SUPPORT'].map((role,i) => ({role, blue:{id:`azul-${i}`}, red:{id:`vermelho-${i}`}, games:rates[i] === null ? 0 : 100, rate:rates[i]}))};
console.log('\nMédia de confrontos com dados SIMULADOS:', matchupAverage(graph));
