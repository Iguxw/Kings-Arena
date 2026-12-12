import {canonicalChampionId} from './champion-identity.ts';
export function championAsset(id:string,kind:'tiles'|'loading'='tiles'){const name=canonicalChampionId(id)==='Fiddlesticks'?'FiddleSticks':canonicalChampionId(id);return `https://ddragon.leagueoflegends.com/cdn/img/champion/${kind}/${name}_0.jpg`;}
export function championFallback(id:string){const name=canonicalChampionId(id)==='Fiddlesticks'?'FiddleSticks':canonicalChampionId(id);return `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${name}_0.jpg`;}
