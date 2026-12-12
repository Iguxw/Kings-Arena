export type BrandPalette={accent:string;secondary:string;background:string;surface:string};
const hex=(v:number[])=>'#'+v.map(n=>Math.round(Math.max(0,Math.min(255,n))).toString(16).padStart(2,'0')).join('');
const rgb=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export function luminance(h:string){return rgb(h).reduce((sum,c,i)=>{const v=c/255;return sum+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)},0)}
export function contrast(a:string,b:string){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
export function onAccent(accent:string){return contrast(accent,'#10141a')>=contrast(accent,'#ffffff')?'#10141a':'#ffffff'}
function readable(color:number[]){let c=[...color];for(let i=0;i<20&&contrast(hex(c),'#0b0e12')<5;i++)c=c.map(n=>n+(255-n)*.08);return hex(c)}
export function paletteFromPixels(pixels:ArrayLike<number>):BrandPalette{
 const buckets=new Map<string,{count:number;sum:number[];score:number}>();let fallback=[0,0,0],seen=0;
 for(let i=0;i+3<pixels.length;i+=4){if(pixels[i+3]<150)continue;const c=[pixels[i],pixels[i+1],pixels[i+2]],max=Math.max(...c),min=Math.min(...c),saturation=max?1-min/max:0;fallback=fallback.map((n,j)=>n+c[j]);seen++;if(max<35||min>235||saturation<.15)continue;const key=c.map(n=>Math.floor(n/32)).join(',');const b=buckets.get(key)||{count:0,sum:[0,0,0],score:0};b.count++;b.sum=b.sum.map((n,j)=>n+c[j]);b.score+=.5+saturation;buckets.set(key,b);}
 const sorted=[...buckets.values()].sort((a,b)=>b.score-a.score);const dominant=sorted[0]?sorted[0].sum.map(n=>n/sorted[0].count):seen?fallback.map(n=>n/seen):[197,163,101];
 const other=sorted.find(b=>Math.hypot(...b.sum.map((n,j)=>n/b.count-dominant[j]))>100);const accent=readable(dominant),secondary=other?readable(other.sum.map(n=>n/other.count)):readable(dominant.map(n=>n*.55+255*.45));
 return {accent,secondary,background:hex(dominant.map((n,i)=>[9,13,20][i]*.94+n*.06)),surface:hex(dominant.map((n,i)=>[16,23,34][i]*.92+n*.08))};
}
