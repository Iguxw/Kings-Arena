'use client';
import {useEffect,useRef,useState} from 'react';
import {appendedDraftAction} from '../lib/draft-preview';
export function useDraftConfirmation(key:string,draft:string[]){
 const previous=useRef({key,draft:[...draft]}),serial=useRef(0),[event,setEvent]=useState<(NonNullable<ReturnType<typeof appendedDraftAction>>&{serial:number})|null>(null);
 useEffect(()=>{const before=previous.current,next={key,draft:[...draft]},action=appendedDraftAction(before,next);previous.current=next;
  if(!action){if(before.key!==key||before.draft.join('|')!==draft.join('|'))setEvent(null);return}
  setEvent({...action,serial:++serial.current});const timer=setTimeout(()=>setEvent(null),2200);return()=>clearTimeout(timer);
 },[key,draft.join('|')]);return event;
}
