const cards=[
['Стратег','Ты любишь всё контролировать. В 20:22 ты подглядел надпись «Маршрут Б» на конверте. Хотел узнать, кто выберет поездку.','После 20:25 к столу не подходил.','Узнай, кому известен маршрут Б. Скрой своё любопытство.'],
['Мастер манипуляций','Ты замечаешь мелочи и умеешь выкручиваться. В 20:27 ты поправлял стол, заметил трещину в печати и приоткрыл конверт. Внутри несколько листов. Прочесть их не удалось.','К конверту больше не возвращался.','Выясни, кто первым повредил печать. Не выдавай свой секрет.'],
['Авантюрист','Ты любишь расследования. В 20:31 ты снимал стол. На новом фото в 20:39 заметил порванный манжет с оранжевой ниткой. Пока никому не рассказал.','В момент пропажи был далеко от стола.','Используй снимок и выясни, чей это рукав.'],
['Хаос','Ты любишь розыгрыши. Кражу устроил ты! В 20:36 ты узнал о запасном плане и решил сам выбрать отпуск. В 20:41 по коду ORANGE-04 переместил оба предмета в Backup Route B и оставил записку. Твой манжет зашит оранжевой ниткой.','Твоя легенда — после 20:36 к столу не подходил.','Отведи подозрения. Можно блефовать, но открытые факты менять нельзя.']]
const clues=[
['20:39 • Последнее фото','На снимке агента 003 оба предмета ещё на столе. Рядом виден повреждённый рукав с оранжевой ниткой. Чей он? Сам фотограф тоже был у стола в 20:31.'],
['20:50 • Сломанная печать','Увеличение снимка показало трещину в сургуче ещё до кражи. Свидетель видел, как агент 002 касался конверта в 20:27. Значит ли это, что он забрал его?'],
['Маршрут Б','На обороте записки — «Маршрут Б. Точка назначения — туда, где никто не станет искать». Агент 001 видел название, а в его блокноте написано «Надо узнать, кому достанется путешествие». Кто знал весь запасной план?'],
['20:41:18 • Журнал доступа','SYSTEM LOG / ACCESS GRANTED\nVault / Backup Route B\nORANGE-04 • OBJECTS TRANSFERRED\nОба объекта перемещены одновременно.\n\nРЕЕСТР ДОСТУПА\nORANGE-01 — Агент 001\nORANGE-02 — Агент 002\nORANGE-03 — Агент 003\nORANGE-04 — Агент 004'],
['Последняя связь','Нитка указывает на присутствие у стола, записка — на знание резервного маршрута, журнал — на владельца кода. Сравните алиби. Кто отрицал, что подходил к столу после 20:36? Обсудите версии перед тайным голосованием.']]
export async function game(db,b){
 const {act,token}=b,create=['new','pass'].includes(act)
 let code=create?crypto.randomUUID().slice(0,6).toUpperCase():b.code,key=create||act==='join'?crypto.randomUUID():token
 if(!code||!key)throw 'Введите код комнаты'
 for(let n=0;n<10;n++){
 let old=create?null:(await db.prepare('SELECT data FROM rooms WHERE code=?').bind(code).first())?.data
 if(!old&&!create)throw 'Комната не найдена'
 let g=old?JSON.parse(old):{p:[],s:0,pass:act==='pass',log:[],ms:2700000,time:0},p=g.p,s=g.s
 if(create||act==='join'){
 if(p.length>=4||s)throw 'Комната заполнена'
 let names=g.pass?b.names:[b.name]
 if(g.pass&&names.length!==4)throw 'Нужны четыре имени'
 for(let name of names){
 name=name.trim().slice(0,24)
 if(!name||p.some(x=>x.name.toLowerCase()===name.toLowerCase()))throw 'Введите разные имена'
 p.push({name,key,done:false,note:'',left:2})
 }}
 let i=p.findIndex(x=>x.key===key&&(!g.pass||!x.done||s===9)),u=p[i]
 if(!u)throw 'Сессия недоступна'
 if(!create&&!['join','sync'].includes(act)&&(b.s!==s||b.i!==i))throw 'Этап изменился'
 if(act==='pause'&&s>0&&s<9){if(g.time){g.ms=Math.max(0,g.ms-Date.now()+g.time);g.time=0}else g.time=Date.now()}
 if(act==='note')u.note=b.note.slice(0,3000)
 if(act==='ask'&&s===4&&u.left&&!u.done&&p[b.to]&&b.to!==i){u.left--;g.log.push(u.name+' → '+p[b.to].name+' · '+b.q.slice(0,200))}
 if(act==='ready'&&s<9&&!u.done){
 if(s===8){if(!Array.isArray(b.vote)||b.vote.length!==6||b.vote.some((a,j)=>!Number.isInteger(a)||a<0||a>(j===0||j>=3?3:2)))throw 'Заполните все ответы';u.vote=b.vote}
 u.done=true
 if(p.length===4&&p.every(x=>x.done)){
 if(!s){let roles=[0,1,2,3];for(let x of p)x.r=roles.splice(crypto.getRandomValues(new Uint32Array(1))[0]%roles.length,1)[0];g.time=Date.now()}
 g.s++;p.forEach(x=>x.done=false)
 if(g.s===9){if(g.time)g.ms=Math.max(0,g.ms-Date.now()+g.time);g.time=0
 let k=p.findIndex(x=>x.r===3),other=p.filter(x=>x.r!==3)
 g.result=p.map(x=>{let [a,m,v,...e]=x.vote
 return {name:x.name,r:x.r,accused:p[a].name,points:x.r===3?5*Number(other.every(y=>y.vote[0]!==k))+2*Number(a!==k&&other.some(y=>y.vote[0]===a)):5*Number(a===k)+3*Number(m===1)+2*Number(v===2)+e.filter((t,j)=>t===[2,0,3][j]).length}})
 }}
 }
 if(act!=='sync'){
 let data=JSON.stringify(g)
 let res=await (create?db.prepare('INSERT OR IGNORE INTO rooms(code,data) VALUES(?,?)').bind(code,data):db.prepare('UPDATE rooms SET data=? WHERE code=? AND data=?').bind(data,code,old)).run()
 if(!res.meta.changes){if(create)code=crypto.randomUUID().slice(0,6).toUpperCase();continue}
 }
 if(g.pass)i=Math.max(0,p.findIndex(x=>!x.done))
 u=p[i]
 return {code,token:key,i,s:g.s,pass:g.pass,ms:g.ms,time:g.time,log:g.log,result:g.result,p:p.map(({name,done})=>({name,done})),note:u.note,left:u.left,card:g.s?[u.r,...cards[u.r]]:null,clues:clues.slice(0,[0,0,1,2,2,3,4,5,5,5][g.s])}
 }throw 'Повторите действие'
}
