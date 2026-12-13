import {env} from 'cloudflare:workers';
import {getPatchCatalog} from '../../../lib/patch-service';
export async function POST(req:Request){if(!req.headers.get('oai-authenticated-user-id'))return Response.json({error:'Faça login.'},{status:401});if(req.headers.get('origin')!==new URL(req.url).origin)return Response.json({error:'Origem inválida.'},{status:403});try{return Response.json({catalog:await getPatchCatalog(env.DB,true)},{headers:{'Cache-Control':'no-store'}})}catch{return Response.json({error:'Não foi possível verificar as notas agora.'},{status:503})}}
