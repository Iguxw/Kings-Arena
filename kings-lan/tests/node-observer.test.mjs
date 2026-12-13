import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {transportFrame,readConfiguration,newestConnection,destination} from '../connector/Kings-Conector.mjs';
test('source connector transmits only scoreboard fields and distinguishes lobby from a loaded game',()=>{assert.equal(transportFrame(null,1).status,'waiting');assert.equal(transportFrame({allPlayers:[]},1).status,'waiting');const game={activePlayer:{secret:'NEVER'},events:{chat:'NEVER'},allPlayers:Array.from({length:10},()=>({riotId:'Conta#BR1',rawChampionName:'game_character_displayname_Ahri',position:'MIDDLE',puuid:'NEVER',scores:{kills:1,deaths:2,assists:3,creepScore:10,secret:'NEVER'},items:[{itemID:1001,secret:'NEVER'}]})),gameData:{gameTime:10,gameMode:'CLASSIC',mapNumber:11,secret:'NEVER'}};const frame=transportFrame(game,42);assert.equal(frame.status,'live');assert.equal(frame.sequence,42);assert.equal(frame.allPlayers[0].position,'MIDDLE');assert.ok(!JSON.stringify(frame).includes('NEVER'));assert.throws(()=>transportFrame({allPlayers:[{}]}))});
test('source connector accepts only its fixed destination and chooses the newest unexpired generated connection',()=>{const root=fs.mkdtempSync(path.join(os.tmpdir(),'kings-node-'));assert.equal(path.dirname(root),os.tmpdir());try{for(const d of ['Desktop','Downloads'])fs.mkdirSync(path.join(root,d));const config={version:1,endpoint:destination,token:'a'.repeat(64),expiresAt:Date.now()+100000},desktop=path.join(root,'Desktop','Kings-conexao.json'),download=path.join(root,'Downloads','Kings-conexao (1).json');fs.writeFileSync(desktop,JSON.stringify(config));fs.utimesSync(desktop,1,1);fs.writeFileSync(download,JSON.stringify(config));assert.equal(newestConnection(root),download);assert.equal(readConfiguration(download).token,config.token);fs.writeFileSync(download,JSON.stringify({...config,endpoint:'https://outside.test'}));assert.throws(()=>readConfiguration(download));assert.equal(newestConnection(root),desktop);fs.writeFileSync(desktop,JSON.stringify({...config,expiresAt:1}));assert.throws(()=>readConfiguration(desktop));assert.throws(()=>newestConnection(root))}finally{assert.ok(path.basename(root).startsWith('kings-node-')&&path.dirname(root)===os.tmpdir());fs.rmSync(root,{recursive:true,force:true})}});

test('automatic startup picks the newest issued connection even if an older file was copied later',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'kings-node-'));
 t.after(()=>{assert.ok(path.basename(root).startsWith('kings-node-')&&path.dirname(root)===os.tmpdir());fs.rmSync(root,{recursive:true,force:true})});
 const kings=path.join(root,'Desktop','Kings'),downloads=path.join(root,'Downloads');
 fs.mkdirSync(kings,{recursive:true});fs.mkdirSync(downloads);
 const config={version:1,endpoint:destination,token:'a'.repeat(64),expiresAt:Date.now()+100000};
 const old=path.join(kings,'Kings-conexao.json'),next=path.join(downloads,'Kings-conexao (2).json');
 fs.writeFileSync(next,JSON.stringify({...config,expiresAt:config.expiresAt+10000}));
 fs.utimesSync(next,1,1);
 fs.writeFileSync(old,JSON.stringify(config));
 assert.equal(newestConnection(root),next);
 fs.writeFileSync(next,'{');
 assert.equal(newestConnection(root),old);
});
