import type {Arena,Match} from './arena';
import {championStats} from './competition.ts';
import {sequence} from './arena.ts';
import {canonicalChampionId} from './champion-identity.ts';
import {championDisplayName} from './champion-catalog.ts';
import {lanes,championLanes,bundledRoleReference,type Lane} from './champion-roles.ts';
import {teamStatsMap,type PublicPlayerStats} from './team-stats.ts';
import {traitSnapshot} from './composition-traits-snapshot.ts';
import {draftReport,type CompositionReading} from './composition-report.ts';
import {scoutingFor,type Scouting} from './composition-scouting.ts';
export const classLabels={Fighter:'Lutadores',Tank:'Tanques',Mage:'Magos',Assassin:'Assassinos',Marksman:'Atiradores',Support:'Suportes'} as const;
export type ChampionClass=keyof typeof classLabels;
export type Traits={version:string;source:string;champions:{id:string;name:string;classes:string[]}[]};
export type RoleAssignments=Partial<Record<Lane,string>>;
export type EditorialRatings=Partial<Record<'frontline'|'engage'|'scaling',number>>;
export type CompositionOptions=CompositionReading & {compositionRoles?:{blue?:RoleAssignments;red?:RoleAssignments};compositionNotes?:{blue?:string;red?:string};compositionRatings?:{blue?:EditorialRatings;red?:EditorialRatings};compositionFocus?:Lane;compositionFor?:string};
export function compositionKey(m:Match|undefined){return m?`${m.id}:${m.startedAt||'legacy'}:${m.draft.map(canonicalChampionId).join(',')}`:''}
export function pickedChampions(m:Match|undefined,side:'blue'|'red'){return (m?.draft||[]).filter((id,i)=>sequence[i]?.[0]==='pick'&&sequence[i]?.[1]===(side==='blue'?'a':'b')).map(canonicalChampionId)}
export function assignComposition(picks:string[],manual:RoleAssignments={}){
 const available=new Set(picks),assignments:RoleAssignments={},used=new Set<string>();
 for(const role of lanes){const id=manual[role]&&canonicalChampionId(manual[role]!);if(id&&available.has(id)&&!used.has(id)){assignments[role]=id;used.add(id)}}
 const remaining=lanes.filter(l=>!assignments[l]),choices=picks.filter(id=>!used.has(id));let best:RoleAssignments={},bestScore=-Infinity;
 function search(index:number,rest:string[],current:RoleAssignments,score:number){if(index===remaining.length||!rest.length){if(score>bestScore){bestScore=score;best={...current}}return}const role=remaining[index];if(rest.length<remaining.length-index)search(index+1,rest,current,score);for(const id of rest){const rate=bundledRoleReference.rates[id]?.[role]||0;search(index+1,rest.filter(c=>c!==id),{...current,[role]:id},score+(championLanes(id).includes(role)?10:0)+rate)}}
 search(0,choices,{},0);return {assignments:{...assignments,...best},confirmed:picks.length===5&&lanes.every(role=>manual[role]&&available.has(canonicalChampionId(manual[role]!)))&&used.size===5};
}
export function rankedRate(rank:any){const games=rank&&Number.isInteger(rank.wins)&&Number.isInteger(rank.losses)&&rank.wins>=0&&rank.losses>=0?rank.wins+rank.losses:0;return games>0?{games,wins:rank.wins,rate:Math.round(rank.wins/games*100)}:null}
export function compareRank(a:any,b:any):'blue'|'red'|'equal'|null{
 const tiers=['IRON','BRONZE','SILVER','GOLD','PLATINUM','EMERALD','DIAMOND','MASTER','GRANDMASTER','CHALLENGER'],divisions=['IV','III','II','I'];if(!a||!b||!tiers.includes(a.tier)||!tiers.includes(b.tier)||!Number.isFinite(a.leaguePoints)||!Number.isFinite(b.leaguePoints))return null;
 const x=[tiers.indexOf(a.tier),a.tier==='MASTER'||a.tier==='GRANDMASTER'||a.tier==='CHALLENGER'?0:divisions.indexOf(a.rank),a.leaguePoints],y=[tiers.indexOf(b.tier),b.tier==='MASTER'||b.tier==='GRANDMASTER'||b.tier==='CHALLENGER'?0:divisions.indexOf(b.rank),b.leaguePoints];for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]>y[i]?'blue':'red';return 'equal';
}
function playerSnapshot(p:PublicPlayerStats|undefined,champion?:string){const mastery=p?.mastery?.champions.find(c=>canonicalChampionId(c.id)===champion);return {nick:p?.nick||'A definir',rank:p?.solo?{tier:p.solo.tier,rank:p.solo.rank,leaguePoints:p.solo.leaguePoints}:null,ranked:rankedRate(p?.solo),mastery:mastery?{points:mastery.points,level:mastery.level}:null,updatedAt:p?.updatedAt||null}}
export function buildComposition(s:Arena,m:Match|undefined,c:CompositionOptions={},traits:Traits=traitSnapshot,scouting:Scouting=scoutingFor(traits.version)){
 c=c.compositionFor===compositionKey(m)?c:{compositionFocus:c.compositionFocus};
 const stats=s.broadcastStats||teamStatsMap(s),history=championStats(s),details=new Map(traits.champions.map(x=>[canonicalChampionId(x.id),x]));
 function side(which:'blue'|'red'){
  const id=which==='blue'?m?.draftBlue||m?.a:m?.draftRed||m?.b,picks=pickedChampions(m,which),roles=assignComposition(picks,c.compositionRoles?.[which]),players=stats[id||'']?.players||[];
  const counts=Object.fromEntries(Object.keys(classLabels).map(k=>[k,0])) as Record<ChampionClass,number>;let unknown=0;
  for(const id of picks){const cls=details.get(id)?.classes;if(!cls?.length)unknown++;for(const k of cls||[])if(Object.hasOwn(counts,k))counts[k as ChampionClass]++}
  const checks:string[]=[];if(picks.length<5)checks.push('Aguardando as cinco escolhas para avaliar a estrutura.');else{if(unknown)checks.push(`${unknown} campeão(ões) sem classe disponível no catálogo.`);if(!unknown&&!counts.Tank&&!counts.Fighter)checks.push('Sem tanque ou lutador listado: confira quem ocupa a linha de frente.');if(!unknown&&!counts.Marksman)checks.push('Sem atirador listado: confira a fonte de dano sustentado.');if(!unknown&&counts.Mage>=3)checks.push('Três ou mais magos: confira a distribuição de dano da equipe.');if(!checks.length)checks.push('Classes variadas. Execução, sinergia e condição de vitória precisam de leitura da mesa.')}
  return {teamId:id||'',picked:picks.length,confirmed:roles.confirmed,counts,checks,notes:c.compositionNotes?.[which]||'',ratings:c.compositionRatings?.[which]||{},slots:lanes.map(role=>{const champion=roles.assignments[role],p=players.find(p=>(['SUP','SUPORTE'].includes(p.role.toUpperCase())?'SUPPORT':p.role.toUpperCase())===role);return {role,champion:champion?{id:champion,name:championDisplayName(s.champions,champion,details.get(champion)?.name),classes:details.get(champion)?.classes.filter(k=>Object.hasOwn(classLabels,k))||[],history:history.rows.find(r=>r.id===champion)||null}:null,player:playerSnapshot(p,champion)}})};
 }
 const blue=side('blue'),red=side('red');return {matchId:m?.id||'',draftComplete:(m?.draft.length||0)===20,blue,red,focus:c.compositionFocus||'TOP',catalogVersion:traits.version,catalogSource:traits.source,report:draftReport(blue,red,c.compositionFocus||'TOP',c,scouting),rows:lanes.map((role,i)=>({role,blue:blue.slots[i],red:red.slots[i],higherRank:compareRank(blue.slots[i].player.rank,red.slots[i].player.rank)}))};
}
export type CompositionAnalysis=ReturnType<typeof buildComposition>;
