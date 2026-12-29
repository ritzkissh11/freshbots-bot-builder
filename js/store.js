/* State, persistence and lookups. */
const KEY='freshbots-prototype-v1';let S;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!Array.isArray(S.bots))S=seed();
/* Bots saved before the rename. */
S.bots.forEach(b=>{if(b.platform=='Twitter')b.platform='X'});
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const ui={route:[],drawer:null,side:null,menu:null,api:null,form:null,q:'',iq:'',chat:null,tpl:null,tq:'',tp:'',arch:false,help:false};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bot=()=>S.bots.find(b=>b.id==ui.route[1]);
const flow=()=>{const b=bot();return b&&(b.flows.find(f=>f.id==ui.route[3])||b.flows[0])};
const flowNo=(b,f)=>b.flows.indexOf(f)+1;
const allSteps=b=>b.flows.flatMap((f,i)=>f.steps.map((s,j)=>({s,f,no:`${i+1}.${j+1}`})));
const target=(b,t)=>{if(!t)return null;if(t.startsWith('url:'))return{url:t.slice(4),no:'URL',name:t.slice(4)};const[k,id]=t.split(':');if(k=='flow'){const f=b.flows.find(f=>f.id==id);return f&&{f,i:0,no:flowNo(b,f)+'.0',name:f.name,from:f.from}}const x=allSteps(b).find(x=>x.s.id==id);return x&&{f:x.f,i:x.f.steps.indexOf(x.s),no:x.no,name:x.s.text,from:x.f.name}};
const today=()=>new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
const touch=()=>{const b=bot();if(b)b.modified=today();save()};
const path=(p,v)=>{const a=p.split('.'),l=a.pop();let o=ui;for(const k of a)o=o[k];if(v===undefined)return o[l];o[l]=v};
/* Remove links that point at something deleted. */
const prune=b=>{const ok=t=>!t||!!target(b,t);for(const{s}of allSteps(b)){for(const o of s.options)if(!ok(o.to))o.to=null;for(const r of s.rules){if(!ok(r.then))r.then='';if(!ok(r.els))r.els=''}}};
let _tt;const toast=m=>{const t=document.getElementById('toast');t.textContent=m;t.className='on';clearTimeout(_tt);_tt=setTimeout(()=>t.className='',3500)};
