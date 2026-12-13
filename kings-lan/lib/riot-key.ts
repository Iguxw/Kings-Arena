import {env} from 'cloudflare:workers';
import {decrypt} from './riot';
export async function getRiotKey(){
 if((env as any).RIOT_API_KEY)return (env as any).RIOT_API_KEY as string;
 const row=await env.DB!.prepare('SELECT ciphertext FROM integration_secrets WHERE id = ?').bind('riot').first<any>();
 return row?decrypt(row.ciphertext,(env as any).INTEGRATION_ENCRYPTION_KEY):null;
}
