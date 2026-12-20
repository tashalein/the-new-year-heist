import { game } from '../lib/game.mjs';

// The single-device edition keeps the room on this phone.
export function makeLocalGame(storage){
  const prefix='heist-room:';
  const db={prepare(query){return {bind(...args){return {
    first(){const data=storage.getItem(prefix+args[0]);return data===null?null:{data}},
    run(){
      if(query.startsWith('INSERT')){
        const [code,data]=args,key=prefix+code;
        if(storage.getItem(key)!==null)return {meta:{changes:0}};
        storage.setItem(key,data);return {meta:{changes:1}};
      }
      const [data,code,old]=args,key=prefix+code;
      if(storage.getItem(key)!==old)return {meta:{changes:0}};
      storage.setItem(key,data);return {meta:{changes:1}};
    }
  }}}}};
  return async payload=>{
    if(!['pass','sync','ready','pause','note','ask'].includes(payload.act))throw new Error('В этой версии создайте игру на одном телефоне.');
    try{return await game(db,payload)}catch(e){throw new Error(typeof e==='string'?e:e.message||'Не удалось сохранить игру.')}
  };
}
