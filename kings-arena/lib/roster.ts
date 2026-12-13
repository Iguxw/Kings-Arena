export const laneOrder=['TOP','JUNGLE','MID','ADC','SUPPORT','RESERVA'] as const;
export function orderedRoster<T extends {role:string}>(players:T[]):T[]{const index=(role:string)=>{const key=['SUP','SUPORTE'].includes(role.toUpperCase())?'SUPPORT':role.toUpperCase();const n=laneOrder.indexOf(key as typeof laneOrder[number]);return n<0?laneOrder.length:n};return [...players].sort((a,b)=>index(a.role)-index(b.role))}
export function laneLabel(role:string){return ['SUPPORT','SUP','SUPORTE'].includes(role.toUpperCase())?'SUPORTE':role}
