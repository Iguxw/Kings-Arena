import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demoInitial} from '../lib/arena.ts';
import {scopedBroadcast} from '../lib/broadcast-scope.ts';
import {nextScheduledMatch} from '../lib/match-schedule.ts';
import {overlayConfig,overlayCountdownTarget,overlayMatch,scenes} from '../lib/overlays.ts';
import {preflight} from '../lib/preflight.ts';

test('the projected next source uses the same agenda as the controller until the last match starts',()=>{
 const arena=demoInitial(),stage=arena.activeStage||'main';
 const current=arena.matches.find(m=>m.id===arena.activeMatch);
 arena.matches=[current];
 current.scheduledAt=new Date(Date.now()+3600000).toISOString();
 let view=scopedBroadcast(arena,{scene:'next',stage});
 assert.equal(overlayMatch(view,'next',overlayConfig(view,'next',stage)).id,current.id);
 assert.equal(preflight(arena).find(x=>x.label==='Horário da Próxima partida').ok,true);
 current.draft=['Ahri'];
 assert.equal(nextScheduledMatch(arena),undefined);
 view=scopedBroadcast(arena,{scene:'next',stage});
 const config=overlayConfig(view,'next',stage);
 const match=overlayMatch(view,'next',config);
 assert.equal(match,undefined);
 assert.equal(overlayCountdownTarget(match,{...config,scheduledAt:current.scheduledAt},'next'),'');
});

test('preflight checks the private links for composition and live too',()=>{
 const arena=demoInitial(),stage=arena.activeStage||'main';
 const links=Object.fromEntries(scenes.map(scene=>[`${stage}:${scene}`,'fixture']));
 const check=()=>preflight(arena,links).find(x=>x.label.startsWith('Links privados'));
 assert.equal(check().ok,true);
 delete links[`${stage}:live`];
 delete links[`${stage}:composition`];
 assert.equal(check().ok,false);
 assert.match(check().detail,/Análise de composições.*Partida ao vivo/);
});
