'use client';
import type {Arena,Match} from '../lib/arena';
import {matchupAverage} from '../lib/matchup-average';
import {laneNames} from '../lib/champion-roles';
export default function DraftStatistics({state:s,match:m}:{state:Arena;match:Match}){
 const g=s.compositionGraphs;if(!g)return <section className="panel draft-statistics"><h3>Estatísticas históricas do draft</h3><p>Preparando os confrontos automaticamente…</p></section>;
 const a=matchupAverage(g),tag=(side:'blue'|'red')=>s.teams.find(t=>t.id===(side==='blue'?m.draftBlue||m.a:m.draftRed||m.b))?.tag||side;
 const percent=(n:number|null)=>n===null?'—':n.toFixed(1).replace('.',',')+'%';
 return <section className="panel draft-statistics"><h3>Estatísticas históricas do draft</h3><p>Patch de referência {g.patch} · consulta automática ao histórico quando faltar amostra · confirme as rotas em Transmissão → Análise de composições.</p><table><thead><tr><th>Rota sugerida</th><th>{tag('blue')}</th><th>Winrate no confronto</th><th>{tag('red')}</th><th>Amostra</th></tr></thead><tbody>{g.matchups.map(r=><tr key={r.role}><td>{laneNames[r.role]}</td><td>{r.blue?.name||'A escolher'}</td><td>{percent(r.rate)} × {r.rate===null?'—':percent(100-r.rate)}</td><td>{r.red?.name||'A escolher'}</td><td>{r.games?`${r.games.toLocaleString('pt-BR')} jogos · ${r.source} · ${r.dataPeriod}`:r.blue&&r.red?'Consultando / sem amostra confirmada':'Aguardando picks'}</td></tr>)}</tbody></table><p><b>{g.complete?`${tag('blue')} ${percent(a.rate)} × ${percent(a.opponentRate)} ${tag('red')}`:'Média final após as dez escolhas'}</b> · {a.available}/5 confrontos com dados. A média usa somente os confrontos disponíveis; não é uma probabilidade validada da composição completa.</p></section>;
}
