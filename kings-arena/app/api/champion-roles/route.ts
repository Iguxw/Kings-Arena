import {env} from 'cloudflare:workers';
import {roleReference} from '../../../lib/champion-role-service';
export async function GET(req:Request){const key=(env as any).BROADCAST_SERVICE_KEY;if(!req.headers.get('oai-authenticated-user-id')&&(!key||req.headers.get('X-Arena-Broadcast')!==key))return Response.json({error:'Acesso negado.'},{status:403});return Response.json(await roleReference(env.DB),{headers:{'Cache-Control':'no-store'}})}
