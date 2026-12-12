import {championSnapshotCatalog} from './champion-snapshot.ts';
const official=new Map(championSnapshotCatalog.map(c=>[c.id.toLowerCase(),c.id]));
// Wukong's public name differs from his stable Riot ID.
export function canonicalChampionId(id:string){const value=id.trim();return value.toLowerCase()==='wukong'?'MonkeyKing':official.get(value.toLowerCase())||value}
export function sameChampion(a:string,b:string){return canonicalChampionId(a)===canonicalChampionId(b)}
