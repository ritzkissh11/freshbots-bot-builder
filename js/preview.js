/* Runs the bot exactly as built: messages, answers, links, actions and conditions. */
const Chat={
start(b,fid){this.stop();const f=b.flows.find(f=>f.id==fid)||b.flows[0];ui.chat={bot:b.id,log:[],pos:{f:f.id,i:0},root:f.id,wait:null,typing:false,ans:{},hist:[],val:'',err:'',auto:0};this.next()},
stop(){clearTimeout(this.t);ui.chat=null},
b(){return S.bots.find(b=>b.id==ui.chat.bot)},
text(t){const b=this.b(),c=ui.chat;return String(t).replace(/\{\{(.+?)\}\}/g,(m,k)=>{const r=k.match(/^(\d+\.\d+)-(Text|Label|Value)$/);if(r){const x=allSteps(b).find(x=>x.no==r[1]);return x?(r[2]=='Text'?x.s.text:c.ans[x.s.id]??'…'):m}if(FUNCS[k])return FUNCS[k]();if(DYN[k])return DYN[k].join(', ');return m})},
choices(s){return s.src=='dynamic'?(DYN[s.dyn]||[]).map(label=>({label,to:null})):s.options.filter(o=>o.label.trim())},
later(fn,ms){clearTimeout(this.t);this.t=setTimeout(()=>{if(ui.chat){fn();render()}},ms)},
next(){const c=ui.chat,f=this.b().flows.find(f=>f.id==c.pos.f),s=f&&f.steps[c.pos.i];if(!s){c.typing=false;c.log.push({k:'note',t:c.log.length?'End of conversation':'This flow has no messages yet.'});return}
if(++c.auto>30){c.typing=false;c.log.push({k:'note',t:'Stopped: these steps loop without asking the user anything.'});return}
c.typing=true;this.later(()=>{c.typing=false;if(!s.private)c.log.push({k:'bot',t:this.text(s.text)});if(s.type=='Message'||s.private)this.after(s,null);else{c.wait=s.id;c.auto=0}},650)},
answer(v,to,shown){const c=ui.chat,x=allSteps(this.b()).find(x=>x.s.id==c.wait);if(!x)return;c.hist.push(JSON.stringify({log:c.log,pos:c.pos,wait:c.wait,ans:c.ans}));c.ans[c.wait]=v;c.log.push({k:'me',t:shown||v});c.wait=null;c.val='';c.err='';this.after(x.s,to)},
test(r){const c=ui.chat,one=q=>{const a=String(c.ans[q.left]??'').trim().toLowerCase(),b=String(q.right).trim().toLowerCase();if(!b||c.ans[q.left]==null)return false;return{Equals:a==b,'Not equals':a!=b,Contains:a.includes(b),'Greater than or equals':parseFloat(a)>=parseFloat(b),'Less than or equals':parseFloat(a)<=parseFloat(b)}[q.op]};return r.join=='OR'?r.conds.some(one):r.conds.every(one)},
after(s,to){const c=ui.chat,b=this.b();let delay=250;for(const a of s.actions){let t='';if(a.type=='Sleep'){const n=(+a.time||0)*(a.unit=='Seconds'?1000:1);delay+=Math.min(n,5000);t=`Bot sleeps for ${a.time||0} ${a.unit.toLowerCase()}`}else if(a.type=='Client-side Actions')t=a.client+(a.url?': '+a.url:'');else if(a.type=='Trigger the Remote Request')t='Remote request: '+(a.api||'not chosen');else if(a.type=='Assign to an Agent')t='Assigned to '+(a.agent||'an agent');else t=`Attribute saved: ${a.attr||'name'} = ${this.text(a.value||'')}`;c.log.push({k:'note',t})}
let go=null;for(const r of s.rules){const y=this.test(r);if(y&&r.then){go=r.then;break}if(!y&&r.els){go=r.els;break}}
const t=target(b,go||to);if(t&&t.url){c.log.push({k:'note',t:'Opens '+t.url});return}
c.pos=t?{f:t.f.id,i:t.i}:{f:c.pos.f,i:c.pos.i+1};c.typing=true;this.later(()=>this.next(),delay)},
back(){const c=ui.chat,h=c.hist.pop();clearTimeout(this.t);if(h)Object.assign(c,JSON.parse(h),{typing:false,err:'',val:''});else this.start(this.b(),c.root)}
};
