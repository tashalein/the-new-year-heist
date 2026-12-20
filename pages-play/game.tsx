// @ts-nocheck
import {makeLocalGame} from "./local-game.mjs"
const localGame=makeLocalGame(localStorage)
import {useEffect,useState,useRef} from 'react'
import {Fingerprint,Volume2,VolumeX,BookOpen,Users,Clock3,FolderPlus,LogIn,Smartphone,ArrowLeft,Pause,Play,X,NotebookPen,Files,IdCard,LogOut,ScanSearch} from 'lucide-react'
const stages=['Комната','Брифинг','Последнее фото','Сломанная печать','Допрос','Маршрут Б','Журнал доступа','Последняя связь','Тайное обвинение','Дело раскрыто']
const qs=['Где ты находился в момент исчезновения?','Что ты скрываешь от остальных?','Зачем тебе был нужен конверт?','Кто, по твоему мнению, врёт?','Почему твоя версия не совпадает с уликами?','Что ты можешь рассказать о маршруте Б?']
const rules=<><h2>Как играть</h2><p>Соберитесь вчетвером и начните новое дело. Передавайте телефон только на экране с именем следующего участника. Игра и прогресс хранятся на этом устройстве.</p><p>Прочитайте своё досье молча. Обсуждайте улики вслух. Можно скрывать секреты, но нельзя менять установленные факты. На допросе у каждого два вопроса.</p><p>Этап меняется, когда готовы все. На расследование отведено 45 минут. После сигнала можно закончить обсуждение и проголосовать.</p><p>За виновника получите 5 очков, за способ кражи 3, за мотив 2 и по 1 за связь с уликой. Виновник получает 5, если никто его не выбрал, и 2, если кто-то поддержал его ложное обвинение.</p></>
export default function Game(){
const [g,G]=useState(null),[mode,M]=useState(''),[modal,D]=useState(''),[err,E]=useState(''),[busy,B]=useState(false),[mute,U]=useState(false),[now,N]=useState(Date.now()),[lock,L]=useState(true),[seen,V]=useState(false),[saved,S]=useState(null)
const ref=useRef(null),audio=useRef(null)
function tone(){try{let c=audio.current??=new AudioContext();c.resume();if(mute)return;let o=c.createOscillator(),v=c.createGain();o.frequency.value=620;v.gain.value=.055;v.gain.exponentialRampToValueAtTime(.001,c.currentTime+.45);o.connect(v).connect(c.destination);o.start();o.stop(c.currentTime+.5)}catch{}}
async function send(act,data={}){
if(ref.current&&act==='sync')return
let id=ref.current={};if(act!=='sync')B(true)
try{let h=await localGame({code:g?.code,token:g?.token,i:g?.i,s:g?.s,act,...data})
if(ref.current!==id)return
if(h.error)throw Error(h.error)
let session={code:h.code,token:h.token};localStorage.case001=JSON.stringify(session);S(session)
if(!g||h.s!==g.s||h.i!==g.i||h.code!==g.code){L(h.pass&&h.s!==9);V(false);D('');window.scrollTo(0,0);if(h.s)tone()}
if(act==='note')D('')
G(h);E('')
}catch(e){E(e.message)}finally{if(ref.current===id){ref.current=null;B(false)}}}
useEffect(()=>{S(JSON.parse(localStorage.case001||'null'));U(localStorage.quiet==='1');let t=setInterval(()=>N(Date.now()),1000);return()=>clearInterval(t)},[])
useEffect(()=>{if(g&&!g.pass&&g.s<9){let t=setInterval(()=>send('sync'),2300);return()=>clearInterval(t)}},[g,mute])
let s=g?.s,p=g?.p,i=g?.i,me=p?.[i],c=g?.card,phase=[0,1,2,2,3,4,4,5,6,7][s],sec=g?Math.max(0,Math.ceil((g.ms-(g.time?now-g.time:0))/1000)):0
useEffect(()=>{if(g?.time&&sec===0)tone()},[sec])
const names=p?.map(x=>x.name),agents=[1,2,3,4].map(x=>'Агент 00'+x)
function clue(x,j){return <article key={j}><small>EVIDENCE / 0{j+1}</small><h2>{x[0]}</h2>{!j&&<img src="./public/case.png" alt="Реконструкция места кражи"/>}<p>{x[1]}</p></article>}
const warn=err&&<p role="alert">{err}</p>
return <><header><div className="brand"><Fingerprint size={36}/> CASE 001</div><nav><button onClick={()=>D('rules')}><BookOpen/>Правила</button><button aria-label="Звук" onClick={()=>{localStorage.quiet=mute?'0':'1';U(!mute)}}>{mute?<VolumeX/>:<Volume2/>}</button>{g&&<button aria-label="Выход" onClick={()=>D('exit')}><LogOut/></button>}</nav></header>
{!g&&!mode?<main className="hero"><section><small>ОПЕРАЦИЯ «ПОСЛЕДНИЙ МАНДАРИН»</small><h1>THE NEW YEAR<strong>HEIST</strong></h1><p>Четыре подозреваемых. Одно преступление.<br/>Ни одного нормального алиби.</p>
<div className="stats"><span><Users/>4 игрока</span><span><Clock3/>40–55 минут</span><span><ScanSearch/>Детектив</span></div>
{saved&&<button className="wide" onClick={()=>send('sync',saved)}>Продолжить дело {saved.code}</button>}
<div className="actions"><button className="gold" onClick={()=>M('pass')}><Smartphone/>Начать игру на одном телефоне</button></div><a className="link online" href="https://mandarin-case-001-ny.folksyapron32.chatgpt.site"><Users/>Играть с четырёх телефонов (онлайн-версия)</a><p className="offline-info">Для игры на одном телефоне сервер и регистрация не нужны.</p>{warn}</section></main>
:<main className="wrap"><section className="panel">
{!g?<form onSubmit={e=>{e.preventDefault();tone();let f=new FormData(e.target);send(mode,{name:f.get('name'),names:f.getAll('name'),code:f.get('code')?.trim().toUpperCase()})}}><button type="button" onClick={()=>{M('');E('')}}><ArrowLeft/>Назад</button><h2>{{new:'Новое дело',join:'Войти по коду',pass:'Один телефон'}[mode]}</h2>{mode==='join'&&<input required name="code" placeholder="Код комнаты" maxLength={6}/>} {Array.from({length:mode==='pass'?4:1},(_,j)=><input key={j} required name="name" maxLength={24} placeholder={mode==='pass'?'Имя игрока '+(j+1):'Ваше имя'}/>)}{saved&&<p>Новая игра заменит сохранённую сессию на этом устройстве.</p>}<button disabled={busy} className="gold">Продолжить</button></form>
:lock?<><small>ЛИЧНЫЙ ДОСТУП</small><h2>Передайте телефон игроку<br/>{me.name}</h2><p>{stages[s]} · Не показывайте экран остальным.</p><button className="gold" onClick={()=>L(false)}>Это я</button></>
:<><div className="row"><small>{g.pass?'ОДИН ТЕЛЕФОН':'КОД '+g.code} · {me.name}</small>{s>0&&s<9&&<button onClick={()=>send('pause')}>{g.time?<Pause/>:<Play/>}{Math.floor(sec/60)}:{String(sec%60).padStart(2,'0')}</button>}</div>
{s>0&&<><progress max="7" value={phase}/><small>ЭТАП 0{phase} / 07 · {stages[s]}</small></>}
{s>0&&s<9&&<nav className="tabs"><button onClick={()=>D('card')}><IdCard/>Досье</button><button onClick={()=>D('files')}><Files/>Улики {g.clues.length}</button><button onClick={()=>D('notes')}><NotebookPen/>Заметки</button></nav>}
<div key={s} className="enter">
{s===0&&<><h2>{g.pass?'Сбор команды':'Код '+g.code}</h2>{!g.pass&&<p>Сообщите код трём игрокам. Каждый открывает сайт и выбирает «Войти по коду».</p>}{p.map(x=><p className="row" key={x.name}>{x.name}<small>{x.done?'ГОТОВ':'ОЖИДАНИЕ'}</small></p>)}</>}
{s===1&&<><h2>31 декабря 2026</h2><p>В 20:50 со стола пропали Золотой мандарин, символ семейной удачи, и конверт с предсказаниями на 2027 год. Внутри ещё и задание о следующем отпуске. На столе осталась записка.</p><blockquote>«Вы слишком много знаете друг о друге. Пора кое-что изменить. До наступления Нового года найдите мандарин, конверт и виновного. P.S. У кота алиби».</blockquote><p>Прочитайте досье про себя. Можно скрывать секреты, но нельзя менять общие факты.</p><button onClick={()=>D('card')}>Открыть секретное досье</button></>}
{[2,3,5,6,7].includes(s)&&clue(g.clues.at(-1),g.clues.length-1)}
{s===4&&<><h2>Допрос · {g.left} из 2</h2><p>Ответьте вслух. Показания ещё предстоит проверить.</p>{!!g.left&&!me.done&&<form onSubmit={e=>{e.preventDefault();let f=new FormData(e.target);send('ask',{to:+f.get('to'),q:f.get('q')})}}><select name="to">{names.map((a,j)=>j!==i&&<option key={j} value={j}>{a}</option>)}</select><select name="q">{[...qs,...g.clues.map(x=>'Предъявить улику — '+x[0])].map(a=><option key={a}>{a}</option>)}</select><button disabled={busy}>Задать вопрос</button></form>}{g.log.map((a,j)=><p key={j}>{a}</p>)}</>}
{s===8&&!me.done&&<form onSubmit={e=>{e.preventDefault();send('ready',{vote:new FormData(e.target).getAll('v').map(Number)})}}><h2>Ваше обвинение</h2>{['Кто совершил кражу?','Как исчезли предметы?','Зачем?','Кто сделал снимок?','Кто подглядел название маршрута в 20:22?','Чей код в журнале?'].map((a,j)=><label key={j}>{a}<select name="v" defaultValue="" required><option disabled value="">Выберите ответ</option>{[names,['Подмена на копии','Перенос по коду в Backup Route B','Кража через окно'],['Прочитать предсказания','Спрятать повреждённую печать','Самому выбрать поездку'],agents,agents,agents][j].map((x,k)=><option value={k} key={k}>{x}</option>)}</select></label>)}<p>После подтверждения голос изменить нельзя.</p><button className="gold" disabled={busy}>Подтвердить голос</button></form>}
{s===9&&<><h2>Агент 004 — {g.result.find(x=>x.r===3).name}</h2><p>В 20:36 агент узнал о запасном плане. Оранжевая нитка его манжета на фото в 20:39 опровергла алиби. В 20:41:18 по личному коду ORANGE-04 он отправил мандарин и конверт в Backup Route B. Записка выдала знание маршрута Б.</p><p>001 лишь подглядывал, 002 приоткрыл конверт, а 003 снимал стол. Величайшее преступление года оказалось попыткой выбрать отпуск! Мандарин возвращается семье, а поездку решит голосование.</p><table><thead><tr><th>Игрок</th><th>Обвинил</th><th>Баллы</th></tr></thead><tbody>{[...g.result].sort((a,b)=>b.points-a.points).map(x=><tr key={x.name}><td>{x.name} · 00{x.r+1}</td><td>{x.accused}</td><td>{x.points}</td></tr>)}</tbody></table><button onClick={()=>{G(null);M('')}}>На главную</button></>}
{me.done?<p>Ждём остальных · {p.filter(x=>x.done).length}/4</p>:s<8&&<button className="gold wide" disabled={busy||s===1&&!seen} onClick={()=>send('ready')}>{s===0?'Я готов':s===4&&g.left?'Завершить допрос досрочно':'Готово'}</button>}</div></>}{warn}</section></main>}
{modal&&<div className="veil"><section className="panel enter"><button className="close" aria-label="Закрыть" onClick={()=>{if(modal==='card')V(true);D('')}}><X/></button>
{modal==='rules'?rules:modal==='exit'?<><h2>Выйти из дела?</h2><p>Вернуться можно с главной страницы.</p><button onClick={()=>{ref.current=null;B(false);G(null);D('');M('')}}>Выйти</button></>:modal==='card'?<><small className="red">CONFIDENTIAL</small><h2>A-00{c[0]+1} · {c[1]}</h2>{c.slice(2).map((a,j)=><div key={j}><small>{['СЕКРЕТ','АЛИБИ','ЗАДАЧА'][j]}</small><p>{a}</p></div>)}<button onClick={()=>{V(true);D('')}}>Скрыть досье</button></>:modal==='files'?<><h2>Архив улик</h2>{g.clues.length?g.clues.map(clue):'Первые материалы появятся после брифинга.'}</>:<form onSubmit={e=>{e.preventDefault();send('note',{note:e.target.note.value})}}><h2>Личные заметки</h2><textarea rows={9} name="note" maxLength={3000} defaultValue={g.note}/><button className="gold">Сохранить</button>{warn}</form>}</section></div>}</>
}
