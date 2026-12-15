import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {get,set} from 'idb-keyval'
import {QRCodeSVG} from 'qrcode.react'
import {MapPin,ArrowRight,ArrowLeftRight,ChevronDown,ChevronRight,Check,CheckCircle,Ticket,History,TrainFront,Search,Users,Armchair,Headphones,Bookmark,Plus,Minus,X,Trash2,Clock,Map,WifiOff,ShieldCheck,LocateFixed,Star,IndianRupee,CircleHelp,CalendarDays,Route,Camera,ArrowUpRight} from 'lucide-react'
import Landmark from './art'
import {lines,names,stations,routeInfo} from './transit'
const tabs=['Plan a trip','My tickets','History','Help'],symbols=[TrainFront,Ticket,History,CircleHelp]
const classes=['Second class','First class','AC local']
const initial={name:'Karan',saved:[['Andheri','Churchgate'],['Bandra','Dadar'],['Thane','CSMT']],tickets:[],stars:[],pending:null}
const format=(t,o)=>new Date(t).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',...o})
const time=t=>format(t,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
const date=t=>format(t,{day:'numeric',month:'short',year:'numeric'})
const stamp=t=>date(t)+' · '+time(t)+' IST'
const price=(r,c,a,k,ret)=>Math.ceil(Math.ceil((routeInfo(r).stops.length-1)/7)*5*[1,5,7][c]*(a+k/2)*(ret?2:1))
const desc=t=>[t.ret?'Return':'One way',classes[t.cls],t.a+' adult'+(t.a>1?'s':''),t.k?t.k+' child'+(t.k>1?'ren':''):''].filter(Boolean).join(' · ')
const pair=r=><span className="pair"><span>{r[0]}</span><ArrowRight/><span>{r[1]}</span></span>
const aliases={CSMT:'CST Chhatrapati Shivaji Maharaj Terminus','Vadala Road':'Wadala',Dadar:'दादर',Thane:'ठाणे',Bandra:'बांद्रा',Andheri:'अंधेरी',Churchgate:'चर्चगेट'}
function Modal({title,close,children}){
 const ref=useRef()
 useEffect(()=>{let d=ref.current;d.showModal();d.querySelector('input')?.focus();return()=>d.close()},[])
 return <dialog ref={ref} onCancel={close} aria-label={title} onClick={e=>{if(e.target===ref.current)close()}}><section><div className="row dialoghead"><h2>{title}</h2><button aria-label="Close" onClick={close}><X/></button></div>{children}</section></dialog>
}
function App(){
 const [db,D]=useState(null),[page,P]=useState(0),[modal,M]=useState(''),[query,Q]=useState(''),[r,R]=useState(['Andheri','Churchgate']),[cls,C]=useState(0),[ret,U]=useState(false),[a,A]=useState(1),[k,K]=useState(0),[draft,F]=useState([1,0]),[now,N]=useState(Date.now()),[slot,L]=useState(0),[ticket,T]=useState(null),[online,O]=useState(navigator.onLine),[warn,W]=useState(false),[rail,H]=useState(0),[ready,V]=useState(false)
 useEffect(()=>{get('local-v1').then(v=>D(v||initial)).catch(()=>{D(initial);W(true)})
 const update=()=>{N(Date.now());O(navigator.onLine)}
 const timer=setInterval(update,10000);window.addEventListener('online',update);window.addEventListener('offline',update)
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>V(true)).catch(()=>{})
 return()=>{clearInterval(timer);window.removeEventListener('online',update);window.removeEventListener('offline',update)}},[])
 if(!db)return <main>Loading Mumbway…</main>
 const {saved,tickets,stars,pending,name}=db
 function save(part){let d={...db,...part};D(d);set('local-v1',d).catch(()=>W(true))}
 function open(m){Q('');M(m)}
 function nav(i){P(i);open('');window.scrollTo(0,0)}
 const close=()=>M('')
 const info=routeInfo(r),fare=price(r,cls,a,k,ret),fav=saved.some(x=>String(x)===String(r))
 function toggle(){save({saved:fav?saved.filter(x=>String(x)!==String(r)):[r,...saved]})}
 const options=stations.filter(x=>x!==r[modal==='From'?1:0]&&(x+' '+(aliases[x]||'')).toLowerCase().includes(query.toLowerCase().trim())).sort((a,b)=>Number(stars.includes(b))-Number(stars.includes(a)))
 const first=Math.ceil((now+180000)/300000)*300000
 function choose(x,t){R(x);if(t){C(t.cls);U(t.ret);A(t.a);K(t.k)}nav(0)}
 function issue(t){if(!online||tickets.some(x=>x.id===t.id))return;let issued=Date.now();let x={...t,issued,end:issued+(t.ret?24:2)*3600000};save({pending:null,tickets:[x,...tickets]});T(x);open('Ticket issued')}
 function book(delay){if(!online||pending)return
 if(slot&&slot<=Date.now()){open('Departures');return}
 let t={id:'MW'+crypto.randomUUID().slice(0,8).toUpperCase(),r,cls,a,k,ret,slot,fare,booked:Date.now()}
 if(delay){save({pending:t});open('Payment pending')}else issue(t)}
 function review(t=0){L(t);open(pending?'Payment pending':'Review trip')}
 const search=placeholder=><label className="search"><Search/><input placeholder={placeholder} value={query} onChange={e=>Q(e.target.value)}/></label>
 const departures=n=><div className="runs">{Array.from({length:n},(_,i)=>{let start=first+i*900000,arrive=start+info.duration*60000
 return <button key={start} className="run" onClick={()=>review(start)}><span><strong>{time(start)}</strong><small>{date(start)===date(now)?'Today':'Tomorrow'}</small></span><span className="duration">{info.duration} min<i/></span><span><strong>{time(arrive)}</strong><small>{date(arrive)===date(start)?info.changes.length?info.changes.length+' change':'Direct':'+1 day'}</small></span><b>₹{fare}</b><ChevronRight/></button>})}</div>
 const stops=<details><summary>{info.label} · {info.stops.length-1} stops</summary><ol>{info.stops.map(s=><li key={s}>{s}{info.changes.includes(s)&&<b> · Change here</b>}</li>)}</ol></details>
 const summary=t=><div className="summary">{pair(t.r)}<p>{desc(t)}</p>{t.slot>0&&<p>Sample departure · {stamp(t.slot)}</p>}<div className="row"><span>{t.id?'Total':'Estimated fare'}</span><strong>₹{t.fare}</strong></div></div>
 const view=t=>{T(t);M('My ticket')}
 const list=tickets.filter(t=>page===1?t.end>now:[...t.r,t.id].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 const star=s=>save({stars:stars.includes(s)?stars.filter(x=>x!==s):[s,...stars]})
 const planner=<section className="planner">
 <div className="row toolbar"><div className="types">{['One way','Return'].map((s,i)=><button key={s} aria-pressed={ret===!!i} onClick={()=>U(!!i)}><i/>{s}</button>)}</div><button className="save" aria-pressed={fav} onClick={toggle}><Bookmark fill={fav?'currentColor':'none'}/>{fav?'Saved':'Save route'}</button></div>
 <div className="form"><div className="stations">{r.map((s,i)=><button key={i} className="field" onClick={()=>open(i?'To':'From')}>{i?<MapPin/>:<LocateFixed/>}<span><small>{i?'To':'From'}</small><b>{s}</b></span></button>)}<button className="swap" aria-label="Swap stations" onClick={()=>R([...r].reverse())}><ArrowLeftRight/></button></div>
 <button className="field" onClick={()=>open('Travel class')}><span><small>Class</small><b>{classes[cls]}</b></span><ChevronDown/></button>
 <button className="field" onClick={()=>{F([a,k]);open('Passengers')}}><span><small>Passengers</small><b>{a+k} {k?'travellers':a===1?'adult':'adults'}</b></span><ChevronDown/></button>
 <button className="primary" onClick={()=>open('Departures')}><Search/>Find trains</button></div>
 <div className="row meta"><span><CalendarDays/>Today, {format(now,{day:'numeric',month:'short'})}</span><button onClick={()=>open('Fare estimate')}><IndianRupee/>Check fare</button></div>
 </section>
 return <>
 <div className={page?'mast short':'mast'}><header className="wrap row"><button className="brand" onClick={()=>nav(0)}><img alt="" src="logo.svg"/>Mumbway</button>
 <nav>{tabs.map((s,i)=>{let I=symbols[i];return <button key={s} className={page===i?'active':''} onClick={()=>nav(i)} aria-current={page===i?'page':undefined}><I/>{s}</button>})}</nav>
 <div className="user"><button onClick={()=>open('Rail network')}><Map/>Rail map</button><button aria-label="Profile" className="avatar" onClick={()=>open('Profile')}>{name[0].toUpperCase()}</button></div></header>
 {!page&&<div className="wrap greeting"><div><MapPin/>Mumbai <i/> {format(now,{weekday:'long',day:'numeric',month:'long'})}</div><h1>Where to, {name}<em>?</em></h1></div>}
 </div>
 <main className="wrap">
 {!page&&planner}
 {(!online||warn)&&<p className="notice">{warn?'Storage unavailable. Changes may be lost.':'Offline · You can still view saved tickets and plan trips.'}</p>}
 {pending&&<button className="notice row" onClick={()=>open('Payment pending')}>Check payment for {pending.id}<ChevronRight/></button>}
 {!page?<><div className="row sectiontitle"><h2>Saved journeys</h2><button className="text" onClick={()=>open('Saved journeys')}>Manage<ChevronRight/></button></div>
 <section className="saved">{saved.slice(0,3).map(x=>{let line=routeInfo(x);return <button className="artCard" key={String(x)} onClick={()=>choose(x)}><Landmark kind={x[1]==='Churchgate'?0:x.includes('Bandra')?1:2}/><span className={'line line'+line.first}><i/>{line.label}</span>{pair(x)}</button>})}
 {!saved.length&&<button className="text" onClick={toggle}><Plus/>Save {r.join(' to ')}</button>}</section>
 <div className="columns"><section><div className="row sectiontitle"><h2>Next departures</h2><button className="text" onClick={()=>open('Departures')}>View all<ChevronRight/></button></div><div className="paper"><div className="row sub">{pair(r)}<span className="tag">Demo times</span></div>{departures(3)}</div></section>
 <section><div className="sectiontitle"><h2>Travel tools</h2></div><div className="paper tools">{[[Map,'Rail network','Stations and interchanges',()=>open('Rail network')],[Ticket,'Ticket wallet','Access saved tickets offline',()=>nav(1)],[Headphones,'Passenger help','Booking and payment support',()=>nav(3)]].map(([I,x,y,f])=><button className="entry" key={x} onClick={f}><I/><span>{x}<small>{y}</small></span><ChevronRight/></button>)}</div></section></div></>:<section className="inside"><h1>{tabs[page]}</h1><div className="paper">
 {page===3?<><h2>How can we help?</h2>{[['Booking a journey','Choose your stations, class and passengers. Use Find trains to compare sample departures or Check fare to go straight to review.'],['Payment pending','Open the pending booking and check its status. The demo resolves the original order without repeating the charge.'],['Using tickets offline','Open My tickets on the device you booked on. After the first online visit, supported browsers cache the app and save issued tickets locally. Clearing site data also removes your tickets.'],['About Mumbway','This independent prototype uses sample timings, fares and validity periods. It cannot issue railway tickets or take payments.']].map(([q,s])=><details key={q}><summary>{q}</summary><p>{s}</p></details>)}<a className="text" href="https://railmadad.indianrailways.gov.in/" target="_blank" rel="noreferrer">Official RailMadad assistance <ArrowUpRight/></a></>:<>
 {page===2?search('Search stations or booking ID'):<p><ShieldCheck/> {ready&&!warn?'Offline access ready on this device':'Local ticket wallet'}</p>}
 {list.map(t=><button key={t.id} className="entry" onClick={()=>view(t)}><Ticket/><span>{pair(t.r)}<small>{stamp(t.issued)} · ₹{t.fare} · {t.end>now?'Issued':'Expired'}</small></span><ChevronRight/></button>)}
 {!list.length&&<div className="empty"><Ticket/><h2>{page===1?'No active tickets':query?'No matches':'No past journeys'}</h2><button className="text" onClick={()=>nav(0)}>Plan a trip</button></div>}</>}
 </div></section>}
 </main>
 <footer className="wrap"><span>Mumbway · Demo fares and schedules · Tickets are not valid for travel</span><span>Sea Link photo by <a href="https://commons.wikimedia.org/wiki/File:Bandra%E2%80%93Worli_Sea_Link_during_sunset.jpg">Irfan456shaikh</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · Cropped</span></footer>
 {modal&&<Modal key={modal} title={modal} close={close}>
 {['From','To'].includes(modal)&&<>{search('Find a station')}<p>Star stations to keep them at the top.</p>{options.map(s=><div className="row stop" key={s}><button onClick={()=>{R(modal==='From'?[s,r[1]]:[r[0],s]);close()}}><MapPin/>{s}</button><button aria-label={'Favourite '+s} aria-pressed={stars.includes(s)} onClick={()=>star(s)}><Star fill={stars.includes(s)?'#ffc240':'none'}/></button></div>)}{!options.length&&<p>Try another station on the demo network.</p>}</>}
 {modal==='Travel class'&&classes.map((s,i)=><button className="entry" key={s} onClick={()=>{C(i);close()}}><Armchair/>{s}{cls===i&&<Check/>}</button>)}
 {modal==='Passengers'&&<>{draft.map((n,i)=>{let label=i?'child':'adult',adjust=d=>F(draft.map((x,j)=>i===j?x+d:x));return <div className="row count" key={i}><b>{i?'Children':'Adults'}</b><button aria-label={'Remove '+label} disabled={n===(i?0:1)} onClick={()=>adjust(-1)}><Minus/></button>{n}<button aria-label={'Add '+label} disabled={draft[0]+draft[1]>=6} onClick={()=>adjust(1)}><Plus/></button></div>})}<p>Up to six travellers per booking.</p><button className="primary" onClick={()=>{A(draft[0]);K(draft[1]);close()}}>Apply passengers</button></>}
 {modal==='Departures'&&<>{pair(r)}<p>{desc({cls,a,k,ret})}</p><p className="notice">Sample departures in IST. Select a time to review your trip.</p>{departures(5)}{stops}</>}
 {modal==='Fare estimate'&&<>{pair(r)}<p>Estimated fares for {a+k} · {ret?'Return':'One way'}</p>{classes.map((s,i)=><button className="entry" key={s} onClick={()=>{C(i);review()}}>{s}<b style={{marginLeft:'auto'}}>₹{price(r,i,a,k,ret)}</b><ChevronRight/></button>)}</>}
 {modal==='Review trip'&&<>{summary({r,cls,a,k,ret,fare,slot})}{stops}<p>No real payment will be taken. Demo tickets are not valid for travel.</p>{slot>0&&slot<=now?<button className="primary" onClick={()=>open('Departures')}>Choose a later departure</button>:<><button className="primary" disabled={!online} onClick={()=>book(false)}>{online?'Confirm demo payment · ₹'+fare:'Reconnect to book'}</button><button className="text center" disabled={!online} onClick={()=>book(true)}>Simulate an interrupted payment</button></>}</>}
 {modal==='Payment pending'&&pending&&<>{summary(pending)}<p>{pending.id} · Check this transaction before booking again.</p><button className="primary" disabled={!online} onClick={()=>issue(pending)}>{online?'Check demo payment status':'Reconnect to check'}</button></>}
 {['My ticket','Ticket issued'].includes(modal)&&ticket&&<><div className="notice">DEMO ONLY · NOT VALID FOR TRAVEL</div>{summary(ticket)}<div className="qr"><QRCodeSVG value={'DEMO ONLY '+ticket.id} size={134}/><b>{ticket.id} · {ticket.end>now?'Issued':'Expired'}</b></div><p>Valid from {stamp(ticket.issued)}<br/>Valid until {stamp(ticket.end)}</p><details><summary>Payment receipt</summary><p>Simulated success · ₹{ticket.fare}<br/>Payment reference PAY-{ticket.id}<br/>Booked {stamp(ticket.booked)}<br/>Issued {stamp(ticket.issued)}</p></details><button className="primary" onClick={()=>choose(ticket.r,ticket)}>Repeat trip</button></>}
 {modal==='Saved journeys'&&<>{saved.map(x=><div className="row stop" key={String(x)}><button onClick={()=>choose(x)}>{pair(x)}</button><button aria-label={'Remove '+x.join(' to ')} onClick={()=>save({saved:saved.filter(s=>s!==x)})}><Trash2/></button></div>)}{!fav&&<button className="primary" onClick={toggle}>Save {r.join(' to ')}</button>}{!saved.length&&<p>Save a route to find it here.</p>}</>}
 {modal==='Rail network'&&<><div className="tabs">{names.map((l,i)=><button key={l} aria-pressed={rail===i} onClick={()=>H(i)}>{l}</button>)}</div><p>Choose a destination from {r[0]}.</p><ol>{lines[rail].map(s=><li key={s}><button disabled={r[0]===s} onClick={()=>choose([r[0],s])}>{s}</button>{lines.filter(l=>l.includes(s)).length>1&&<small>Interchange</small>}</li>)}</ol></>}
 {modal==='Profile'&&<form onSubmit={e=>{e.preventDefault();let name=e.target.person.value.trim();if(name){save({name});close()}}}><p>First name on this device</p><input className="search" name="person" required pattern=".*\S.*" defaultValue={name} maxLength={14}/><button className="primary">Save changes</button></form>}
 </Modal>}
 </>
}
createRoot(document.getElementById('root')).render(<App/>)
