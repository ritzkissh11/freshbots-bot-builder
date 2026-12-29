/* Routing, rendering and event handling. */
const VIEWS={bots:vBots,new:vNew,create:vCreate,bot:vBuilder,map:vMap,versions:vVersions,api:vApi,admin:vAdmin},root=document.getElementById('app');let lastKey='';
function render(){const r=ui.route[0];if(['bot','map','versions','api'].includes(r)&&!bot()||r=='api'&&ui.route[2]&&!bot().apis.some(a=>a.id==ui.route[2])){location.hash='#/bots';return}if(r=='create'&&!ui.form){location.hash='#/new';return}
const el=document.activeElement,id=el&&el.id,ss=el&&'selectionStart'in el?[el.selectionStart,el.selectionEnd]:null,sc={};document.querySelectorAll('[data-s]').forEach(n=>sc[n.dataset.s]=n.scrollTop);const lab=el&&el.dataset&&el.dataset.a;
const key=[!!ui.drawer,!!ui.side,!!ui.chat,!!ui.api,ui.tpl!=null].join();document.body.classList.toggle('still',key==lastKey);lastKey=key;
root.innerHTML=(VIEWS[r]||vBots)();document.querySelectorAll('[data-s]').forEach(n=>{if(sc[n.dataset.s])n.scrollTop=sc[n.dataset.s]});
const t=id&&document.getElementById(id);if(t){t.focus({preventScroll:true});if(ss)try{t.setSelectionRange(...ss)}catch(e){}}else if(lab){const n=[...document.querySelectorAll('[data-a]')].find(n=>n.dataset.a==lab);if(n)n.focus({preventScroll:true})}const cl=document.getElementById('cl');if(cl)cl.scrollTop=1e6}
function route(){const h=location.hash.replace(/^#\/?/,'').split('/');if(!VIEWS[h[0]]){location.hash='#/bots';return}const same=ui.route[0]==h[0]&&ui.route[1]==h[1];ui.route=h;ui.menu=ui.side=null;ui.drawer=null;ui.api=null;ui.q='';ui.help=false;if(!same){Chat.stop();ui.arch=false}render()}
const go=h=>{if(location.hash=='#/'+h)route();else location.hash='#/'+h};
const step=id=>allSteps(bot()).find(x=>x.s.id==id);
const dirty=()=>ui.drawer&&JSON.stringify(ui.drawer.draft)!=ui.drawer.orig;
const openDrawer=(d,id,i)=>{ui.drawer={tab:'message',id,i,draft:d,orig:JSON.stringify(d),err:'',caret:null};ui.side=null;Chat.stop()};
const D=()=>ui.drawer.draft;
const ACT={
go,na:t=>toast(t+' is not part of this prototype.'),menu:k=>{ui.menu=ui._m==k?null:k},set:(p,v)=>path(p,v),flip:p=>path(p,!path(p)),help:()=>{ui.help=!ui.help},
reset(){if(confirm('Replace everything you built with the sample data?')){S=seed();save();toast('Prototype reset.')}},
tpl:i=>{ui.tpl=+i;ui.tq=ui.tp=''},tplClose:()=>{ui.tpl=null},tplPick:i=>{ui.tp=TEMPLATES[ui.tpl][4][i]},useTpl(){const t=TEMPLATES[ui.tpl];ui.form={tpl:ui.tpl,name:ui.tpl?t[0]+' Bot':'',desc:'',platform:'Website'};go('create')},
createBot(){const f=ui.form,n=f.name.trim(),t=TEMPLATES[f.tpl],b={id:uid('b'),name:n,title:n,platform:f.platform,color:S.bots.length,desc:f.desc,modified:today(),published:null,flows:starter(n,t[3],t[4]),apis:mkApis()};S.bots.unshift(b);save();ui.tpl=null;go('bot/'+b.id)},
dupBot(id){const b=structuredClone(S.bots.find(b=>b.id==id));b.id=uid('b');b.name+=' copy';b.title+=' copy';b.published=null;S.bots.unshift(b);save();toast('Bot duplicated.')},
delBot(id){const b=S.bots.find(b=>b.id==id);if(confirm(`Delete “${b.name}”?`)){S.bots=S.bots.filter(x=>x!=b);save()}},
publish(){bot().published='V5';touch();toast('Draft published as V5.')},
goPreview(id){go('bot/'+id);setTimeout(()=>{Chat.start(bot());render()},50)},
preview(fid){ui.drawer=ui.side=null;Chat.start(bot(),fid||flow().id)},closeChat:()=>Chat.stop(),chatRestart(){const c=ui.chat;Chat.start(Chat.b(),c.root)},chatBack:()=>Chat.back(),
say(i){const s=step(ui.chat.wait).s,o=Chat.choices(s)[i];Chat.answer(o.label,o.to)},sayText:t=>Chat.answer(t),sayCard(i,k){const c=step(ui.chat.wait).s.cards[i];Chat.answer(c.title,null,c[k]+': '+c.title)},
newFlow(){const b=bot(),f=mkFlow('New flow',[],'NEW FLOW');b.flows.push(f);touch();go(`bot/${b.id}/flow/${f.id}`);setTimeout(()=>{const n=document.getElementById('fname');if(n)n.select()},60)},
delFlow(id){const b=bot();if(confirm('Delete this flow? Links to it are removed too.')){b.flows=b.flows.filter(f=>f.id!=id);prune(b);touch();go('bot/'+b.id)}},
add:i=>openDrawer(mkStep('Message',''),null,+i),edit:id=>openDrawer(structuredClone(step(id).s),id),
close(){if(dirty()&&!confirm('Discard your changes to this dialog?'))return;ui.drawer=ui.side=null},
dupStep(id){const x=step(id),c=structuredClone(x.s);c.id=uid('s');x.f.steps.splice(x.f.steps.indexOf(x.s)+1,0,c);touch()},
move(id,d){const{s,f}=step(id),i=f.steps.indexOf(s);f.steps.splice(i,1);f.steps.splice(i+ +d,0,s);touch()},
delStep(id){const{s,f}=step(id);if(confirm('Delete this dialog?')){f.steps=f.steps.filter(x=>x!=s);prune(bot());touch()}},
tab:t=>{ui.drawer.tab=t;ui.side=null},resp(){const d=D();d.type=='Message'?ACT.type('Button'):d.type='Message'},
type(t){const d=D();d.type=t;if(['Button','Dropdown'].includes(t)&&!d.options.length)d.options=opts('','','');if(t=='Carousel'&&!d.cards.length)ACT.addCard();if(t=='Content List'&&!d.articles.length)ACT.addArt();if(t=='Button')d.options=d.options.slice(0,6)},
addOpt(){D().options.push({label:'',to:null})},addCard(){D().cards.push({title:'',sub:'',desc:'',primary:'BOOK NOW',secondary:''})},addArt(){D().articles.push({title:'',desc:'',link:''})},
bulk(){const v=document.getElementById('bulk').value.split('\n').map(x=>x.trim()).filter(Boolean),d=D();d.options=[...d.options.filter(o=>o.label.trim()),...opts(...v)]},
clear:n=>{D()[n]=[]},rm:(n,i)=>D()[n].splice(+i,1),
addAct(){D().actions.push({type:ACTIONS[0][0],api:'',client:CLIENT[0],url:'',time:'',unit:'Milli Seconds',agent:'',attr:'',value:''})},
addRule(){const d=D();d.rules.push({conds:[{left:d.id,op:'Equals',right:''}],join:'AND',then:'',els:''})},addCond(i){const d=D();d.rules[i].conds.push({left:d.id,op:'Equals',right:''})},rmCond:(i,j)=>D().rules[i].conds.splice(+j,1),
saveStep(){const d=D(),w=ui.drawer;d.text=d.text.trim();if(['Button','Dropdown'].includes(d.type)){if(d.src=='manual'){d.options=d.options.filter(o=>o.label.trim());if(!d.options.length){d.options=opts('');w.tab='message';w.err='Add at least one option.';return}}else if(!d.dyn){w.tab='message';w.err='Choose a dynamic value.';return}}if(d.type=='Carousel'&&!d.cards.some(c=>c.title.trim())){w.tab='message';w.err='Give at least one card a title.';return}if(d.type=='Content List'&&!d.articles.some(c=>c.title.trim())){w.tab='message';w.err='Give at least one article a title.';return}
if(w.id){const{s}=step(w.id);Object.keys(s).forEach(k=>delete s[k]);Object.assign(s,d)}else flow().steps.splice(w.i,0,d);touch();toast(w.id?'Dialog saved.':'Dialog added.');ui.drawer=ui.side=null},
insert(){const t=document.getElementById(P+'text');ui.drawer.caret=ui.drawer.caret??t.value.length;ui.side={k:'ins',cat:''};ui.iq=''},cat:c=>{ui.side.cat=c;ui.side.no=null;ui.iq=''},pickStep:n=>{ui.side.no=ui.side.no==n?null:n},
put(k){const d=D(),c=ui.drawer.caret??d.text.length,t=`{{${k}}}`;d.text=d.text.slice(0,c)+t+d.text.slice(c);ui.drawer.caret=c+t.length;ui.side=null},
closeSide:()=>{ui.side=null},path(s,o){Chat.stop();ui.iq='';ui.side={k:'path',s,o:+o}},
link(t){step(ui.side.s).s.options[ui.side.o].to=t||null;touch();ui.side=null;toast(t?'Reply linked.':'Link removed.')},
linkNew(){const b=bot(),{s}=step(ui.side.s),o=s.options[ui.side.o],f=mkFlow(o.label,[],s.text.toUpperCase().slice(0,60));b.flows.push(f);o.to='flow:'+f.id;touch();go(`bot/${b.id}/flow/${f.id}`)},
arch:()=>{ui.arch=!ui.arch},importOpen:()=>{ui.api={imp:true}},closeApi:()=>{ui.api=null},
imp(n,m){const a=mkApis()[0];Object.assign(a,{name:n,method:m,created:today(),modified:today()});bot().apis.push(a);touch();toast(n+' imported.')},
newApi(){const d=mkApis()[0];Object.assign(d,{name:'',method:'GET',desc:'',url:'',key:'',password:'',headers:[{k:'',v:''}],params:[],friendly:{}});ui.api={id:null,d,step:0,max:0,t1:'',t2:'',fail:false,np:''}},
editApi(id){ui.api={id,d:structuredClone(bot().apis.find(a=>a.id==id)),step:0,max:5,t1:'',t2:'',fail:false,np:''}},
apiFlip(id,k){const a=bot().apis.find(a=>a.id==id);a[k]=!a[k];touch();toast(a.name+(k=='archived'?(a.archived?' archived.':' restored.'):(a.inactive?' is inactive.':' is active.')))},
delApi(id){const b=bot(),a=b.apis.find(a=>a.id==id);if(confirm(`Delete “${a.name}”?`)){b.apis=b.apis.filter(x=>x!=a);touch()}},
wz:i=>{const w=ui.api;w.step=w.step==i?-1:+i},hadd:()=>ui.api.d.headers.push({k:'',v:''}),hrm:i=>ui.api.d.headers.splice(+i,1),hbulk(){const d=ui.api.d;d.bulk=d.headers.filter(h=>h.k).map(h=>h.k+': '+h.v).join('\n');d.headerMode='bulk'},padd:p=>ui.api.d.params.push(p),prm:i=>ui.api.d.params.splice(+i,1),
wnext(){const w=ui.api,d=w.d;if(d.headerMode=='bulk'){d.headers=d.bulk.split('\n').filter(l=>l.includes(':')).map(l=>({k:l.split(':')[0].trim(),v:l.split(':').slice(1).join(':').trim()}));if(!d.headers.length)d.headers=[{k:'',v:''}];d.headerMode='kv'}if(w.step<5){w.step++;w.max=Math.max(w.max,w.step);return}d.modified=today();const b=bot();if(w.id)b.apis=b.apis.map(a=>a.id==w.id?d:a);else{d.created=today();b.apis.push(d)}touch();ui.api=null;toast(d.name+(w.id?' has been updated.':' has been successfully added to the dynamic content list.'))}
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');ui._m=ui.menu;const had=ui.menu||ui.help;if(!t){if(had&&!e.target.closest('.menu')){ui.menu=null;ui.help=false;render()}return}ui.menu=null;const[a,...x]=t.dataset.a.split('|');if(a!='help')ui.help=false;ACT[a](...x);render()});
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;if(e.isComposing)return;if(d.flow){flow().name=t.value;touch();return}if(d.friendly){bot().apis.find(a=>a.id==ui.route[2]).friendly[d.friendly]=t.value;touch();return}if(!d.b||t.tagName=='SELECT')return;path(d.b,t.value);if(ui.drawer)ui.drawer.err='';render()});
document.addEventListener('compositionend',e=>{const b=e.target.dataset.b;if(b){path(b,e.target.value);render()}});
document.addEventListener('change',e=>{const d=e.target.dataset;if(e.target.tagName=='SELECT'&&d.b)path(d.b,e.target.value);else if(d.c)path(d.c,e.target.checked);else if(d.r)path(d.r,e.target.value);else if(d.flow){if(!e.target.value.trim())flow().name='Untitled flow';touch()}else return;render()});
document.addEventListener('focusout',e=>{if(ui.drawer&&e.target.id==P+'text')ui.drawer.caret=e.target.selectionStart});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.dataset.form=='chat'){const c=ui.chat,s=step(c.wait).s,v=c.val.trim(),k=KINDS[s.field.kind];if(!k[1].test(v))c.err=k[2];else Chat.answer(v)}else{const w=ui.api,v=w.np.trim();if(v&&!w.d.params.includes(v))w.d.params.push(v);w.np=''}render()});
document.addEventListener('keydown',e=>{if(e.key!='Escape')return;if(ui.menu||ui.help){ui.menu=null;ui.help=false}else if(ui.side)ui.side=null;else if(ui.drawer)ACT.close();else if(ui.api)ui.api=null;else if(ui.chat)Chat.stop();else if(ui.tpl!=null)ui.tpl=null;else return;render()});
window.addEventListener('hashchange',route);route();
