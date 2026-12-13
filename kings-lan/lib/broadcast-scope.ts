import type {Traits} from './composition';
import {buildCompositionGraphs,type CompositionDataset} from './composition-statistics.ts';
import {publicChampionCatalog} from './champion-catalog.ts';
import type {Arena} from './arena';
import type {OverlayGrant} from './overlay-access';
import {overlayStage,overlayConfig,overlayMatch} from './overlays.ts';
import {stageList} from './competition.ts';
import {championStats} from './competition.ts';
import {teamStatsMap} from './team-stats.ts';
import {statsRotationTeams} from './stats-rotation.ts';
import {draftSeriesHistory} from './draft-series-history.ts';
export function scopedBroadcast(raw:Arena,grant:OverlayGrant,traits?:Traits,dataset?:CompositionDataset){const s=overlayStage(raw,grant.stage),phase=stageList(s).find(p=>p.id===grant.stage);if(!phase||(!s.matches.length&&!['standby','next'].includes(grant.scene)))return null;const c=overlayConfig(s,grant.scene,grant.stage),match=overlayMatch(s,grant.scene,c);const matches=grant.scene==='bracket'?s.matches:match?[match]:[];const ids=new Set(matches.flatMap(m=>[m.a,m.b,m.draftBlue,m.draftRed]).filter(Boolean));const allStats=teamStatsMap(s);if(grant.scene==='teamstats'){ids.clear();for(const team of statsRotationTeams(s,c.statsTeamId,match))ids.add(team.id)}if(grant.scene==='standby')ids.clear();const teams=s.teams.filter(t=>ids.has(t.id)).map(({id,name,tag,color,photo})=>({id,name,tag,color,photo}));const players=['draft','teamstats'].includes(grant.scene)?s.players.filter(p=>!p.deleted&&ids.has(p.teamId)).map(({id,nick,role,teamId})=>({id,nick,role,teamId})):[];
 const stats=Object.fromEntries([...ids].map(id=>{const t=allStats[id!];if(!t)return [id,undefined];return [id,grant.scene==='teamstats'?t:grant.scene==='draft'?{teamId:id,players:t.players.map(({id,nick,role,teamId,solo,flex,updatedAt})=>({id,nick,role,teamId,solo,flex,updatedAt}))}:{teamId:id,seriesWins:t.seriesWins,seriesLosses:t.seriesLosses}]}));
 return {...(grant.scene==='composition'?{compositionGraphs:buildCompositionGraphs(dataset?.patch?{...s,championshipPatch:dataset.patch}:s,match,dataset,c)}:{}),...(['draft','teamstats'].includes(grant.scene)?{champions:publicChampionCatalog(s.champions)}:{}),championshipId:s.championshipId,championshipName:s.championshipName,championshipPatch:s.championshipPatch,title:s.title,bestOf:s.bestOf,teams,players,matches,activeMatch:match?.id||'',activeStage:phase.id,stages:[{...phase,matches}],championships:[],brand:s.brand,overlays:{[`${phase.id}:${grant.scene}`]:grant.scene==='composition'?Object.fromEntries(Object.entries(c).filter(([key])=>!key.startsWith('composition'))):grant.scene==='next'?{...c,matchId:match?.id||''}:c},broadcast:s.broadcast,broadcastStats:stats,...(grant.scene==='draft'?{draftStats:championStats(s),patchCatalog:s.patchCatalog,draftSeriesHistory:draftSeriesHistory(s,match)}:{})};
}
