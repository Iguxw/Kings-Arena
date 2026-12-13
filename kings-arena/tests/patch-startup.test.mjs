import {test} from 'node:test';import assert from 'node:assert/strict';
import {createPatchCatalogCache,initialPatchCatalog} from '../lib/patch-service.ts';
function database(catalog=initialPatchCatalog(),missing=false){let data=JSON.stringify(catalog),lock=0,exists=!missing;return {get data(){return JSON.parse(data)},get lock(){return lock},prepare(sql){return {args:[],bind(...args){this.args=args;return this},async first(){if(!exists)throw Error('no table');return {data}},async run(){if(sql.startsWith('CREATE'))exists=true;if(sql.includes('SET lock_until=?')){if(lock>=this.args[2])return {meta:{changes:0}};lock=this.args[0]}if(sql.includes('SET data=')){data=this.args[0];lock=0}return {meta:{changes:1}}}}}}}
function gate(){let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve}}
test('cold startup and concurrent reads return saved notes while a slow refresh and manual check remain pending',{timeout:2000},async()=>{
 const db=database(),started=gate(),release=gate(),tasks=[];let calls=0;
 const next={...initialPatchCatalog(),latest:'26.23',attemptedAt:new Date().toISOString()};
 const cache=createPatchCatalogCache(async previous=>{calls++;assert.equal(previous.latest,'26.22');started.resolve();await release.promise;return next});
 const first=await cache.cached(db,p=>tasks.push(p));assert.equal(first.latest,'26.22');await started.promise;
 const manual=cache.get(db,true);const second=await cache.cached(db,p=>tasks.push(p));assert.equal(second.latest,'26.22');assert.equal(calls,1);
 release.resolve();await Promise.all(tasks);assert.equal((await manual).latest,'26.23');assert.equal((await cache.cached(db,p=>tasks.push(p))).latest,'26.23');assert.equal(db.data.latest,'26.23');assert.equal(db.lock,0);
});
test('first visit without patch table opens with built-in notes and initializes storage in background',{timeout:2000},async()=>{
 const db=database(undefined,true),started=gate(),release=gate(),tasks=[];
 const cache=createPatchCatalogCache(async previous=>{started.resolve();await release.promise;return {...previous,attemptedAt:new Date().toISOString()}});
 assert.equal((await cache.cached(db,p=>tasks.push(p))).notes['26.22'].complete,true);await started.promise;release.resolve();await Promise.all(tasks);assert.ok(db.data.attemptedAt);assert.equal(db.lock,0);
});
test('offline refresh preserves valid saved notes and releases its lock without blocking the reader',{timeout:2000},async()=>{
 const saved=initialPatchCatalog(),db=database(saved),tasks=[],cache=createPatchCatalogCache(async()=>{throw Error('Riot unavailable')});
 const result=await cache.cached(db,p=>tasks.push(p));assert.deepEqual(result,saved);await Promise.all(tasks);assert.deepEqual(db.data.notes,saved.notes);assert.ok(db.data.error);assert.equal(db.lock,0);assert.ok((await cache.cached(db,p=>tasks.push(p))).error);
});
test('fresh saved notes avoid network work; explicit update still awaits completion',{timeout:2000},async()=>{
 const saved={...initialPatchCatalog(),attemptedAt:new Date(Date.now()-120000).toISOString()},db=database(saved),tasks=[],release=gate(),started=gate();let calls=0;
 const cache=createPatchCatalogCache(async previous=>{calls++;started.resolve();await release.promise;return {...previous,checkedAt:new Date().toISOString()}});
 await cache.cached(db,p=>tasks.push(p));await Promise.all(tasks);assert.equal(calls,0);
 const manual=cache.get(db,true);await started.promise;assert.equal((await cache.cached(db,p=>tasks.push(p))).checkedAt,'');release.resolve();assert.ok((await manual).checkedAt);assert.equal(calls,1);
});
test('patch storage failure leaves initial arena data usable and background failure is contained',async()=>{
 const db={prepare(){throw Error('storage unavailable')}},tasks=[],cache=createPatchCatalogCache();
 assert.equal((await cache.cached(db,p=>tasks.push(p))).latest,'26.22');await Promise.all(tasks);
});
