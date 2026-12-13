import {sequence,type Arena,type Match} from './arena.ts';
import {stageList,type Stage,type Room,type Game} from './competition.ts';
import {canonicalChampionId} from './champion-identity.ts';
import {championSnapshot} from './champion-snapshot.ts';

export type DraftCorrection={id:string;championshipId:string;stageId:string;matchId:string;roomId?:string;gameNumber:number;index:number;from:string;to:string;reason:string;at:string;originalDraft:string[]};
type Target={key:string;stage:Stage;match:Match;room?:Room;gameNumber:number;game?:Game;draft:string[]};
export function draftCorrectionTargets(s:Arena){
 return stageList(s).flatMap(stage=>stage.matches.flatMap<Target>(match=>{
  const room=[...(s.rooms||[])].reverse().find(r=>r.stageId===stage.id&&r.matchId===match.id&&r.games.length);
  if(room)return room.games.filter(g=>g.draft.length===20).map(game=>({key:stage.id+':'+match.id+':'+game.number,stage,match,room,gameNumber:game.number,game,draft:game.draft}));
  return match.winner&&match.draft.length===20?[{key:stage.id+':'+match.id+':1',stage,match,room:undefined,gameNumber:1,game:undefined,draft:match.draft}]:[];
 }));
}
export function correctDraft(s:Arena,c:any):Arena{
 const target=draftCorrectionTargets(s).find(t=>t.key===c.target);
 if(!target)throw Error('Selecione um jogo concluído com draft registrado.');
 if(typeof c.reason!=='string'||c.reason.trim().length<8||c.reason.length>300)throw Error('Informe o motivo da correção (8 a 300 caracteres).');
 if(!Number.isInteger(c.index)||!sequence[c.index]||sequence[c.index][0]!=='pick')throw Error('Selecione uma escolha de campeão. Banimentos não são alterados nesta correção.');
 if((s.rooms||[]).some(r=>r.stageId===target.stage.id&&r.matchId===target.match.id&&!r.closed&&['drafting','result'].includes(r.phase)))throw Error('Aguarde o jogo atual da série ser registrado antes de corrigir o histórico.');
 if(typeof c.champion!=='string'||!/^[A-Za-z0-9]{1,40}$/.test(c.champion))throw Error('Campeão inválido.');
 const to=canonicalChampionId(c.champion),from=canonicalChampionId(target.draft[c.index]);
 if(!championSnapshot.includes(to)&&!Object.keys(s.champions||{}).some(id=>canonicalChampionId(id)===to))throw Error('Cadastre o ID oficial do campeão na aba Campeões antes de corrigir.');
 if(typeof c.expected!=='string'||canonicalChampionId(c.expected)!==from)throw Error('A escolha mudou. Atualize o painel antes de corrigir.');
 if(to===from)throw Error('Escolha um campeão diferente do registrado.');
 if(target.draft.some((id,i)=>i!==c.index&&sequence[i][0]==='pick'&&canonicalChampionId(id)===to))throw Error('Este campeão já foi escolhido neste jogo. Confira os picks antes de corrigir.');
 const original=[...target.draft],corrected=[...original];corrected[c.index]=to;
 const same=(draft:string[])=>draft.length===original.length&&draft.every((id,i)=>canonicalChampionId(id)===canonicalChampionId(original[i]));
 if(target.game&&target.room){
  for(const room of s.rooms||[])if(room.stageId===target.stage.id&&room.matchId===target.match.id){
   for(const game of room.games)if(target.game.id?game.id===target.game.id:game.number===target.gameNumber&&game.finishedAt===target.game.finishedAt)game.draft=[...corrected];
   if(target.gameNumber===room.games.length&&same(room.draft))room.draft=[...corrected];
  }
 }
 // The match mirrors only its most recently recorded draft; never replace a later game.
 if((!target.game||target.room?.games.at(-1)===target.game)&&same(target.match.draft))target.match.draft=[...corrected];
 if(!target.game)target.match.draft=[...corrected];
 s.stages=stageList(s).map(p=>p.id===target.stage.id?target.stage:p);
 if((s.activeStage||'main')===target.stage.id)s.matches=target.stage.matches;
 delete s.draftStats;delete s.compositionGraphs;delete s.composition;
 s.draftCorrections=[...(s.draftCorrections||[]),{id:crypto.randomUUID(),championshipId:s.championshipId||'legacy',stageId:target.stage.id,matchId:target.match.id,roomId:target.room?.id,gameNumber:target.gameNumber,index:c.index,from,to,reason:c.reason.trim(),at:new Date().toISOString(),originalDraft:original}];
 return s;
}
