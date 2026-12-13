'use client';
import {useEffect,useState} from 'react';
import {bundledRoleReference,validRoleReference,type RoleReference} from '../lib/champion-roles';
let request:Promise<RoleReference>|undefined,last=bundledRoleReference;
export function useChampionRoles(){
 const [reference,setReference]=useState(last);
 useEffect(()=>{let live=true;async function refresh(){
  request=request||fetch('/api/champion-roles',{cache:'no-store',signal:AbortSignal.timeout(12000)}).then(async r=>{if(!r.ok)throw Error();const value=await r.json();if(!validRoleReference(value))throw Error();return value}).finally(()=>{request=undefined});
  try{const value=await request;last=value;if(live)setReference(value)}catch{if(live)setReference(old=>({...old,stale:true}))}
 }void refresh();const timer=setInterval(refresh,300000);const focus=()=>{void refresh()};window.addEventListener('focus',focus);return()=>{live=false;clearInterval(timer);window.removeEventListener('focus',focus)}},[]);return reference;
}
