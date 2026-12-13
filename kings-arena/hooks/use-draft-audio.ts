'use client';
import {useEffect,useRef,useState} from 'react';
import {playDraftCue,draftAudioEvent} from '../lib/draft-audio';
export function useDraftAudio(draft:string[],sequence:string[][],phase?:string,authorizations?:string[]){
 const [enabled,setEnabled]=useState(true),[blocked,setBlocked]=useState(false),context=useRef<AudioContext|null>(null),previous=useRef({length:draft.length,phase,authorizations}),allowed=useRef(true),mounted=useRef(true);
 async function unlock(){if(!allowed.current)return;try{const ctx=context.current||(context.current=new AudioContext());if(mounted.current)setBlocked(ctx.state!=='running');await ctx.resume();if(mounted.current)setBlocked(ctx.state!=='running');}catch{if(mounted.current)setBlocked(true)}}
 useEffect(()=>{mounted.current=true;void unlock();const gesture=()=>{void unlock()};window.addEventListener('pointerdown',gesture);window.addEventListener('keydown',gesture);return()=>{mounted.current=false;window.removeEventListener('pointerdown',gesture);window.removeEventListener('keydown',gesture);void context.current?.close();context.current=null}},[]);
 useEffect(()=>{const current={length:draft.length,phase,authorizations},kind=draftAudioEvent(previous.current,current,sequence);if(kind&&allowed.current){if(context.current?.state==='running')playDraftCue(context.current,kind);else void unlock()}previous.current=current},[draft.length,phase,authorizations?.join('|')]);
 async function toggle(){if(enabled){allowed.current=false;setEnabled(false);setBlocked(false);return}allowed.current=true;setEnabled(true);await unlock();if(context.current?.state==='running')playDraftCue(context.current,'ready')}
 return {enabled,blocked,toggle,unlock};
}
