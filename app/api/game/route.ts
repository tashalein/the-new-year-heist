import {env} from 'cloudflare:workers'
import {game} from '../../../lib/game.mjs'
export async function POST(req:Request){
 try{return Response.json(await game(env.DB,await req.json()),{headers:{'Cache-Control':'no-store'}})}
 catch(e){return Response.json({error:typeof e==='string'?e:'Нет связи с архивом. Повторите попытку.'})}
}
