'use client';
import {useState,useEffect} from 'react';
import type {Arena} from '../lib/arena';
import type {PatchCatalog} from '../lib/patch-import';
import {patchOrder} from '../lib/patch-import';
import {builtinPatch} from '../lib/patch-balance';
export default function PatchControl({state:s,send,busy}:{state:Arena;send:(c:any)=>Promise<boolean>;busy:boolean}){
 const [download,setDownload]=useState<PatchCatalog|null>(null),[selected,setSelected]=useState(s.championshipPatch||'26.22'),[checking,setChecking]=useState(false),[message,setMessage]=useState('');
 useEffect(()=>{setSelected(s.championshipPatch||'26.22');setMessage('')},[s.championshipPatch,s.championshipId]);
 const catalog=download&&Date.parse(download.attemptedAt)>Date.parse(s.patchCatalog?.attemptedAt||'1970-01-01')?download:s.patchCatalog;
 const versions=catalog?.versions||[{version:'26.22',source:builtinPatch.source,publishedAt:builtinPatch.publishedAt}];
 const options=[...new Set([...versions.map(v=>v.version),selected])].sort(patchOrder),source=catalog?.notes[selected]?.source||(selected==='26.22'?builtinPatch.source:'');
 async function check(){setChecking(true);setMessage('Consultando as notas oficiais da Riot…');try{const r=await fetch('/api/patches',{method:'POST',headers:{'Content-Type':'application/json'}}),data=await r.json() as any;if(!r.ok)throw Error(data.error);setDownload(data.catalog);setMessage(data.catalog.error||'Lista de patches atualizada. A versão do campeonato foi mantida.')}catch(e){setMessage((e as Error).message)}finally{setChecking(false)}}
 return <fieldset className="patch-control"><legend>Notas oficiais e patch do campeonato</legend>
  <label>Patch usado neste campeonato<select value={selected} onChange={e=>setSelected(e.target.value)} disabled={busy||checking}>{options.map(v=><option key={v} value={v}>{v}{v===catalog?.latest?' · mais recente na Riot':''}</option>)}</select></label>
  <div className="patch-control-actions">
   <button type="button" className="button primary" disabled={busy||checking||selected===(s.championshipPatch||'26.22')} onClick={async()=>{if(await send({type:'championshipPatch',patch:selected}))setMessage('Patch definido para todas as fases e overlays deste campeonato.')}}>Usar no campeonato</button>
   <button type="button" className="button" disabled={busy||checking} onClick={check}>{checking?'Consultando…':'Buscar atualizações'}</button>
   {source&&<a href={source} target="_blank" rel="noreferrer" className="text-button">Notas oficiais Riot ↗</a>}
  </div>
  <p className="helper">A lista é verificada automaticamente a cada 6 horas enquanto o painel ou um overlay estiver aberto. Novos patches ficam disponíveis para escolha, sem mudar o campeonato. Mudanças complexas aparecem como Ajuste.</p>
  <p className="helper">Patch do campeonato: <b>{s.championshipPatch||'26.22'}</b> · Mais recente disponível: <b>{catalog?.latest||'26.22'}</b>{catalog?.checkedAt&&<> · Última verificação: {new Date(catalog.checkedAt).toLocaleString('pt-BR',{timeZone:'America/Fortaleza',hour12:false})}</>}</p>
  {(message||catalog?.error)&&<p className="notice" role="status">{message||catalog?.error}</p>}
 </fieldset>
}
