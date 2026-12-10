// @ts-nocheck  (logic ported 1:1 from the working prototype; tighten types over time)
import "./style.css";import {h,shuffle,idb} from "./lib";import {CATS,seed} from "./data";
// ---------- reusable helpers ----------
const buzz=()=>{try{S.haptics&&navigator.vibrate&&navigator.vibrate(12)}catch{}};
const btn=(l,fn,c="",o={})=>h("button",{class:"btn "+c,onclick:()=>{buzz();fn()},...o},l);
// ---------- state ----------
let S={players:["Player 1","Player 2"],vibe:"chill",haptics:true,pool:[],sess:null,gameNo:0,view:"home",modal:null};
const save=()=>idb("readwrite",s=>s.put({players:S.players,vibe:S.vibe,haptics:S.haptics,pool:S.pool,sess:S.sess,gameNo:S.gameNo},"s"));
const unplayed=(v=S.vibe,cat)=>S.pool.filter(c=>!c.is_played&&(!cat||c.category===cat)&&(v==="spicy"||c.vibe==="chill"));
const byId=id=>S.pool.find(c=>c.id===id);
const inProgress=()=>S.sess&&S.sess.i<S.sess.deck.length;
function draw(){const keys=Object.keys(CATS),k=S.gameNo%4;let deck=[];
 for(let i=0;i<4;i++){const n=(i===k||i===(k+1)%4)?13:12,p=unplayed(S.vibe,keys[i]);
  if(p.length<n)return{cat:keys[i],have:p.length,n};deck.push(...shuffle(p).slice(0,n))}
 S.sess={deck:shuffle(deck).map((c,i)=>({id:c.id,p:i%S.players.length})),i:0,sips:{}};S.gameNo++;return null}
function start(){const r=draw();if(r)S.modal=r;else S.view="play";save();render()}
function next(){const s=S.sess,c=byId(s.deck[s.i].id);if(c)c.is_played=true;s.i++;if(s.i>=s.deck.length)S.view="end";save();render()}
const sip=(n,name)=>{S.sess.sips[name]=(S.sess.sips[name]||0)+n;save()};
const reset=cat=>{S.pool.forEach(c=>{if(!cat||c.category===cat)c.is_played=false});S.modal=null;save();render()};
// ---------- views ----------
const seg=(opts,cur,fn)=>h("div",{class:"row seg"},opts.map(([v,l])=>h("button",{class:cur===v?"on":"",onclick:()=>{buzz();fn(v)}},l)));
function home(){const inp=h("input",{placeholder:"Add player name",onkeydown:e=>e.key==="Enter"&&add()});
 const add=()=>{const v=inp.value.trim();if(v){S.players.push(v);save();render()}};
 const mv=(i,d)=>{const j=i+d;if(j<0||j>=S.players.length)return;[S.players[i],S.players[j]]=[S.players[j],S.players[i]];save();render()};
 return h("div",{class:"card",style:"display:grid;gap:12px"},
  h("h1",{},"🫧 Card na Game pa"),
  seg([["chill","Chill"],["spicy","Spicy Mix"]],S.vibe,v=>{S.vibe=v;save();render()}),
  h("small",{},S.vibe==="chill"?"Chill: mga chills lng na questions gani.":"Spicy Mix: spicy na questions ha, dili kanang halang"),
  h("p",{},`🍹 ${unplayed().length} unplayed cards left`),
  h("div",{style:"display:grid;gap:6px"},S.players.map((p,i)=>h("div",{class:"row"},h("span",{},`${i+1}. ${p}`),
   btn("↑",()=>mv(i,-1),"alt sm fit"),btn("↓",()=>mv(i,1),"alt sm fit"),
   btn("✕",()=>{S.players.splice(i,1);save();render()},"alt sm fit",{disabled:S.players.length<=2})))),
  h("div",{class:"row"},inp,btn("Add",add,"sm fit")),
  btn("Start 50-Card Game",start,"",{disabled:S.players.length<2}),
  inProgress()&&btn(`Resume game (${S.sess.i}/${S.sess.deck.length})`,()=>{S.view="play";render()},"alt"),
  btn("Deck Studio",()=>{S.view="studio";render()},"alt"))}
function play(){const s=S.sess,e=s.deck[s.i],c=byId(e.id),cat=CATS[c.category],name=S.players[e.p]??S.players[0];
 const kind=c.category,sec=kind==="phone_roulette"?["Skip · take 2 sips",2]:kind==="truth_or_drink"?["Took a sip",1]:["+1 sip",1];
 let x0=null;
 return h("div",{class:"play"},
  h("div",{class:"row"},btn("⏸ Home",()=>{S.view="home";render()},"alt sm fit"),h("span",{class:"badge",style:"background:#fff;flex:none"},S.vibe==="chill"?"Chill":"Spicy Mix"),
   h("b",{style:"text-align:right"},`${s.i+1} / ${s.deck.length}`),btn(S.haptics?"📳":"🔕",()=>{S.haptics=!S.haptics;save();render()},"alt sm fit")),
  h("div",{class:"card",style:"flex:1;display:flex;flex-direction:column;gap:12px",
   onpointerdown:ev=>x0=ev.clientX,onpointerup:ev=>{if(x0!=null&&Math.abs(ev.clientX-x0)>70){buzz();sec[1]===2&&0;next()}x0=null}},
   h("span",{class:"pill"},`Turn: ${name}`),h("small",{},`Pass to ${name}`),
   h("span",{class:"badge",style:`background:${cat.c}`},cat.n),
   h("div",{class:"prompt"},c.prompt.replaceAll("{player}",name)),
   h("div",{class:"cue"},cat.cue),
   h("div",{class:"row"},
    btn(sec[0],()=>{sip(sec[1],name);if(kind==="phone_roulette")next();else{render()}},"alt"),
    btn(kind==="truth_or_drink"?"Answered":"Next card",next)),
   h("small",{},`Sips so far: ${s.sips[name]||0} · swipe or tap to advance`),
   btn("🎲 Re-roll player",reroll,"alt sm")))}
function reroll(){const e=S.sess.deck[S.sess.i];if(S.players.length<2)return;let p;do{p=Math.random()*S.players.length|0}while(p===e.p);e.p=p;save();render()}
function end(){const r=S.players.map(n=>[n,S.sess.sips[n]||0]).sort((a,b)=>b[1]-a[1]);
 return h("div",{class:"card",style:"display:grid;gap:10px"},h("h2",{},"🏆 Sip Leaderboard"),
  r.map(([n,v],i)=>h("div",{class:"row"},h("span",{},`${["🥇","🥈","🥉"][i]||i+1+"."} ${n}`),h("b",{style:"text-align:right"},`${v} sips`))),
  btn("Play next 50 fresh cards",start),btn("Home",()=>{S.view="home";render()},"alt"))}
function studio(){let cat="never_have_i_ever",vibe="chill";
 const cs=h("select",{onchange:e=>cat=e.target.value},Object.entries(CATS).map(([k,v])=>h("option",{value:k},v.n)));
 const vs=h("select",{onchange:e=>vibe=e.target.value},h("option",{value:"chill"},"Chill"),h("option",{value:"spicy"},"Spicy"));
 const one=h("input",{placeholder:"Write a prompt"}),bulk=h("textarea",{rows:5,placeholder:"One prompt per line"}),msg=h("small",{});
 const addMany=lines=>{const t=lines.map(l=>l.trim()).filter(Boolean);t.forEach((p,i)=>S.pool.push({id:`custom_${Date.now()}_${i}_${Math.random().toString(36).slice(2,6)}`,category:cat,vibe,prompt:p,is_played:false,is_custom:true}));save();msg.textContent=`Added ${t.length} card(s).`;return t.length};
 return h("div",{class:"card",style:"display:grid;gap:10px"},h("h2",{},"Deck Studio"),cs,vs,one,
  btn("Insert {player}",()=>{one.value+="{player}";one.focus()},"alt sm"),
  btn("Save card",()=>{if(addMany([one.value]))one.value=""}),
  h("b",{},"Bulk import"),bulk,btn("Import lines",()=>{if(addMany(bulk.value.split("\n")))bulk.value=""}),msg,
  btn("Back",()=>{S.view="home";render()},"alt"))}
function modal(){const m=S.modal;return h("div",{class:"modal"},h("div",{class:"card"},h("h2",{},"Running low"),
 h("p",{},`${CATS[m.cat].n} has ${m.have} unplayed cards for this vibe; 50 cards need ${m.n}.`),
 btn("Reset this category",()=>reset(m.cat)),btn("Reset all history",()=>reset()),
 btn("Add new cards",()=>{S.modal=null;S.view="studio";render()},"alt"),btn("Cancel",()=>{S.modal=null;render()},"alt")))}
function render(){const v={home,play,end,studio}[S.view]();$("app").replaceChildren(v,...(S.modal?[modal()]:[]))}
const $=id=>document.getElementById(id);
addEventListener("keydown",e=>{if(S.view!=="play"||S.modal||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(e.code==="Space"||e.key==="ArrowRight"){e.preventDefault();next()}else if(e.key.toLowerCase()==="r")reroll()});
// ---------- boot ----------
for(let i=0;i<22;i++){const s=10+Math.random()*50;document.body.prepend(h("i",{class:"bub",style:`width:${s}px;height:${s}px;left:${Math.random()*100}%;animation-duration:${8+Math.random()*12}s;animation-delay:-${Math.random()*15}s;--dx:${Math.random()*60-30}px`}))}
idb("readonly",s=>s.get("s")).then(d=>{if(d)Object.assign(S,d);if(!S.pool.length){S.pool=seed();save()}
 S.view=inProgress()?"play":"home";render()});
