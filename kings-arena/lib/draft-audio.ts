// Original, layered lobby sound design. All sounds are synthesized locally.
export function draftCuePlan(kind:string){
 const profiles:Record<string,{notes:number[];spacing:number;decay:number;wave:OscillatorType;cutoff:number;impact:number;echo:number}>={
  pick:{notes:[392,587.33,783.99,1174.66],spacing:.035,decay:.6,wave:'triangle',cutoff:3600,impact:140,echo:.14},
  ban:{notes:[233.08,164.81,116.54],spacing:.055,decay:.4,wave:'sawtooth',cutoff:1100,impact:90,echo:.08},
  authorized:{notes:[261.63,392,523.25,659.25,1046.5],spacing:.13,decay:.9,wave:'triangle',cutoff:3200,impact:120,echo:.18},
  complete:{notes:[261.63,329.63,392,523.25,659.25],spacing:.075,decay:1.1,wave:'triangle',cutoff:2800,impact:140,echo:.16},
  ready:{notes:[392,587.33],spacing:.06,decay:.3,wave:'sine',cutoff:2400,impact:0,echo:0}
 };return profiles[kind]||profiles.pick;
}
export function playDraftCue(ctx:AudioContext,kind:string){
 const p=draftCuePlan(kind),start=ctx.currentTime,master=ctx.createGain(),compressor=ctx.createDynamicsCompressor();master.gain.value=.28;master.connect(compressor);compressor.connect(ctx.destination);
 function tone(hz:number,t:number,level:number,decay:number,wave:OscillatorType,glide=false){const osc=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();osc.type=wave;osc.frequency.setValueAtTime(hz,t);if(glide)osc.frequency.exponentialRampToValueAtTime(hz*.52,t+decay);filter.type='lowpass';filter.frequency.setValueAtTime(p.cutoff,t);filter.frequency.exponentialRampToValueAtTime(400,t+decay);gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+.009);gain.gain.exponentialRampToValueAtTime(.001,t+decay);osc.connect(filter);filter.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+decay+.05)}
 p.notes.forEach((hz,i)=>{const t=start+i*p.spacing;tone(hz,t,.34,p.decay,p.wave,kind==='ban');tone(hz*2,t,.065,p.decay*.7,'sine');if(p.echo)tone(hz,t+p.echo,.075,p.decay*.8,'sine')});
 if(p.impact)tone(p.impact,start,.65,.28,'sine',true);
 if(kind==='ban'){tone(880,start,.08,.1,'square',true);tone(55,start+.08,.4,.5,'sine')}
 if(kind==='pick')tone(2350,start,.065,.045,'sine');
 if(kind==='authorized')tone(523.25,start+.75,.2,.9,'sine');
 const length=p.notes.length*p.spacing+p.decay+p.echo+.5;setTimeout(()=>{master.disconnect();compressor.disconnect()},length*1000);
}
export type DraftAudioSnapshot={length:number;phase?:string;authorizations?:string[]};
export function draftAudioEvent(previous:DraftAudioSnapshot,current:DraftAudioSnapshot,sequence:string[][]){
 if(previous.phase==='waiting'&&current.phase==='drafting'||current.authorizations?.some(id=>!previous.authorizations?.includes(id)))return 'authorized';
 if(current.length>previous.length)return current.length>=20?'complete':sequence[current.length-1]?.[0]||'pick';
 return null;
}
