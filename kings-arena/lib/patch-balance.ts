import type {PatchCatalog,PatchNote} from './patch-import';
export type BalanceKind='buff'|'nerf'|'adjustment'|'unchanged'|'unknown';
export const patchSources={'26.22':{date:'2026-11-03',source:'https://www.leagueoflegends.com/pt-br/news/game-updates/league-of-legends-patch-26-22-notes/'}};
// Reviewed Summoner's Rift champion changes. Item, ARAM and Classic changes are excluded.
export const changes:Record<string,{kind:BalanceKind;summary:string}>={
 aurelionsol:{kind:'buff',summary:'E ganha dano e escalamento de PdH nos níveis superiores.'},
 corki:{kind:'buff',summary:'R: dano base e proporção de DdA adicional aumentados.'},
 kayle:{kind:'buff',summary:'Q e R ficam disponíveis mais cedo nos primeiros níveis.'},
 locke:{kind:'nerf',summary:'Q perde dano por acúmulo; W dura 5s, antes 6s.'},
 maokai:{kind:'buff',summary:'Q causa mais dano baseado na Vida máxima do alvo.'},
 mel:{kind:'adjustment',summary:'W reformulado; menos força inicial e maior foco em escalamento.'},
 naafiri:{kind:'buff',summary:'Q recupera mais Vida; DdA adicional da matilha sobe para 22%.'},
 rumble:{kind:'buff',summary:'R: proporção de PdH por segundo aumenta de 35% para 40%.'},
 shen:{kind:'buff',summary:'Q causa mais dano a monstros nos primeiros níveis.'},
 smolder:{kind:'buff',summary:'W recebe 15 de dano adicional na explosão.'},
 thresh:{kind:'nerf',summary:'DdA base cai para 54; R perde 50 de dano base.'},
 viktor:{kind:'buff',summary:'Mais Vida por nível e maior proporção de PdH no R.'},
 yasuo:{kind:'nerf',summary:'Q: proporção do DdA total diminui de 105% para 100%.'},
 zaahen:{kind:'buff',summary:'Q recarrega mais rápido nos primeiros níveis.'}
};
export const builtinPatch:PatchNote={version:'26.22',source:patchSources['26.22'].source,publishedAt:'2026-11-03T19:00:00Z',importedAt:'2026-11-08T00:00:00Z',complete:true,changes};
export function championBalance(id?:string,patch='26.22',catalog?:PatchCatalog){const imported=catalog?.notes[patch];if(imported){const change=id?imported.changes[id.trim().toLowerCase()]:undefined;const kind=change?.kind||(id?(imported.complete?'unchanged':'unknown'):'unchanged');return {patch,kind,label:!id?'BALANCEAMENTO':kind==='buff'?'BUFF':kind==='nerf'?'NERF':kind==='adjustment'?'AJUSTE':kind==='unchanged'?'SEM AJUSTE DIRETO':'NOTAS INCOMPLETAS',summary:change?.summary||(!id?'Confirme uma escolha ou banimento para ver os ajustes do campeão.':imported.complete?'Nenhuma alteração direta listada para este campeão no Summoner’s Rift neste patch.':'Notas incompletas; consulte a fonte oficial.'),source:imported.source};}const source=patchSources[patch as keyof typeof patchSources];if(!source)return {patch,kind:'unknown' as BalanceKind,label:'NÃO CADASTRADO',summary:'Notas deste patch ainda não estão disponíveis.',source:''};if(!id)return {patch,kind:'unchanged' as BalanceKind,label:'BALANCEAMENTO',summary:'Confirme uma escolha ou banimento para ver os ajustes do campeão.',source:source.source};const change=changes[id.trim().toLowerCase()];const kind=change?.kind||'unchanged';return {patch,kind,label:kind==='buff'?'BUFF':kind==='nerf'?'NERF':kind==='adjustment'?'AJUSTE':'SEM AJUSTE DIRETO',summary:change?.summary||'Nenhuma alteração direta listada para este campeão no Summoner’s Rift neste patch.',source:source.source};}
