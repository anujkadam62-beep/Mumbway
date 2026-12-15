const lines=['Churchgate|Marine Lines|Charni Road|Grant Road|Mumbai Central|Mahalaxmi|Lower Parel|Prabhadevi|Dadar|Matunga Road|Mahim|Bandra|Khar Road|Santacruz|Vile Parle|Andheri|Jogeshwari|Ram Mandir|Goregaon|Malad|Kandivali|Borivali|Dahisar|Mira Road|Bhayandar|Naigaon|Vasai Road|Nalasopara|Virar','CSMT|Masjid|Sandhurst Road|Byculla|Chinchpokli|Currey Road|Parel|Dadar|Matunga|Sion|Kurla|Vidyavihar|Ghatkopar|Vikhroli|Kanjurmarg|Bhandup|Nahur|Mulund|Thane|Kalwa|Mumbra|Diva|Kopar|Dombivli|Thakurli|Kalyan','CSMT|Masjid|Sandhurst Road|Dockyard Road|Reay Road|Cotton Green|Sewri|Vadala Road|GTB Nagar|Chunabhatti|Kurla|Tilak Nagar|Chembur|Govandi|Mankhurd|Vashi|Sanpada|Juinagar|Nerul|Seawoods|CBD Belapur|Kharghar|Mansarovar|Khandeshwar|Panvel'].map(l=>l.split('|'))
const names=['Western','Central','Harbour'],stations=[...new Set(lines.flat())].sort()
function path(a,b){
let direct=lines.find(l=>l.includes(a)&&l.includes(b))
if(direct){let start=direct.indexOf(a),end=direct.indexOf(b);return start<end?direct.slice(start,end+1):direct.slice(end,start+1).reverse()}
let q=[[a]],seen=new Set([a])
for(let p of q){let cur=p.at(-1);if(cur===b)return p
for(let l of lines){let i=l.indexOf(cur);if(i<0)continue
for(let n of [l[i-1],l[i+1]])if(n&&!seen.has(n)){seen.add(n);q.push([...p,n])}}}}
const routeInfo=([a,b])=>{
 const stops=path(a,b)
 const direct=lines.findIndex(l=>l.includes(a)&&l.includes(b))
 let ids=direct>=0?[direct]:stops.slice(1).map((s,i)=>lines.findIndex(l=>l.includes(s)&&l.includes(stops[i])&&Math.abs(l.indexOf(s)-l.indexOf(stops[i]))===1))
 // Shared track into CSMT can be travelled on either line.
 for(let i=ids.length-1;i>0;i--)if(lines[ids[i]].includes(stops[i-1])&&lines[ids[i]].includes(stops[i]))ids[i-1]=ids[i]
 const changes=stops.filter((s,i)=>i&&i<ids.length&&ids[i]!==ids[i-1])
 return {stops,changes,first:ids[0],label:[...new Set(ids)].map(i=>names[i]).join(' + ')+' Line',duration:3*(stops.length-1)+8*changes.length}
}
export {lines,names,stations,routeInfo}
