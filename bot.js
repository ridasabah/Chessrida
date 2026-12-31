/* Opponent move selection. Same file runs in the browser and in the calibration tournaments. */
(function(root){
const S=typeof module!=='undefined'?require('./style.js'):root.Style;
const win=cp=>1/(1+Math.exp(-0.00368208*Math.max(-2000,Math.min(2000,cp))));
const gm={depth:9,multipv:4,temp:.013,blind:.004,maxLoss:.15,bookP:1,bookPlies:30};
const LEVELS={
 b1:{depth:1,multipv:60,temp:.20,blind:.50,maxLoss:1},
 b2:{depth:2,multipv:60,temp:.11,blind:.30,maxLoss:1},
 b3:{depth:3,multipv:40,temp:.075,blind:.17,maxLoss:.6},
 i1:{depth:4,multipv:12,temp:.055,blind:.09,maxLoss:.45},
 i2:{depth:5,multipv:8,temp:.040,blind:.05,maxLoss:.35},
 i3:{depth:6,multipv:6,temp:.028,blind:.028,maxLoss:.28},
 a1:{depth:7,multipv:5,temp:.020,blind:.012,maxLoss:.20},
 a2:{depth:9,multipv:4,temp:.013,blind:.004,maxLoss:.15},
 a3:{depth:11,multipv:4,temp:.008,blind:0,maxLoss:.10},
 gm,
 n1:{depth:5,multipv:7,temp:.033,blind:.038,maxLoss:.32},
 n2:{depth:7,multipv:5,temp:.024,blind:.02,maxLoss:.22},
 strong:{nodes:150000,multipv:4,temp:.004,window:.03,blind:0,bookP:1,bookPlies:30},
 boss:{nodes:2500000,multipv:3,temp:0,blind:0,boss:true}
};
const pick=(items,weights,rng)=>{let s=weights.reduce((a,b)=>a+b,0),r=rng()*s;for(let i=0;i<items.length;i++){r-=weights[i];if(r<=0)return items[i]}return items[items.length-1]};
/* A beginner who only looks at their own idea and forgets the reply. */
function naive(fen,moves,ply,rng){const k=S.ctx(fen);
 const sc=moves.map(m=>{const n=S.apply(k.b,m),x=m.to.charCodeAt(0)-97,y=+m.to[1]-1;let v=0;
  if(m.captured)v+=.6*S.V[m.captured]+.5;if(/[+#]/.test(m.san))v+=.8;if(/#/.test(m.san))v+=2;
  if(ply<20){if((m.piece==='n'||m.piece==='b')&&(m.from[1]==='1'||m.from[1]==='8'))v+=.9;if(m.piece==='p'&&(x===3||x===4))v+=.7;if(m.piece==='q'||m.piece==='r')v-=.6;if(m.piece==='k'&&!/[kq]/.test(m.flags))v-=1.5;if(/[kq]/.test(m.flags))v+=1}
  if(m.promotion==='q')v+=4;
  /* even beginners usually see a pawn that attacks the square */
  if(m.piece!=='p'&&m.piece!=='k'&&S.low(n,x,y,k.o)===1)v-=.45*S.V[m.piece];
  return v});
 return pick(moves,sc.map(v=>Math.exp(v/.8)),rng)}
const toUci=m=>m.from+m.to+(m.promotion||'');
/* opts: {level, fen, moves (verbose legal), ply, last, profile, rng, engine} */
async function choose(o){const L=LEVELS[o.level],{fen,moves,rng}=o;if(moves.length===1)return{move:moves[0],src:'forced'};
 const key=fen.split(' ').slice(0,3).join(' ');
 const book=o.profile&&o.profile.book||o.general;
 if(book&&!L.boss&&o.ply<(L.bookPlies||o.bookPlies||0)&&book[key]&&rng()<(L.bookP!==undefined?L.bookP:o.bookP||0)){
  const e=Object.entries(book[key]).map(([san,n])=>[moves.find(m=>m.san===san),n]).filter(x=>x[0]);
  if(e.length){const c=pick(e,e.map(x=>x[1]),rng);return{move:c[0],src:'book'}}}
 const obvious=moves.some(m=>/#/.test(m.san))||(o.last&&o.last.captured&&moves.some(m=>m.to===o.last.to));
 if(L.blind&&rng()<L.blind*(obvious?.2:1))return{move:naive(fen,moves,o.ply,rng),src:'naive'};
 const lines=await o.engine(fen,{depth:L.depth,nodes:L.nodes,multipv:Math.min(L.multipv,moves.length)});
 let c=lines.map(l=>({m:moves.find(m=>toUci(m)===l.move),cp:l.cp})).filter(x=>x.m);
 if(!c.length)return{move:moves[0],src:'fallback'};
 const best=win(c[0].cp);c.forEach(x=>x.loss=Math.max(0,best-win(x.cp)));
 if(L.boss){
  /* positional tie-break: among near-equal moves prefer the quiet one that leaves the opponent least room */
  const near=c.filter(x=>Math.abs(x.cp)<600&&c[0].cp-x.cp<=8);
  if(near.length>1){near.forEach(x=>{x.q=(x.m.captured?1:0)+(/[+#]/.test(x.m.san)?1:0);x.mob=o.mobility(x.m)});near.sort((a,b)=>a.q-b.q||a.mob-b.mob);return{move:near[0].m,src:'engine',cp:near[0].cp}}
  return{move:c[0].m,src:'engine',cp:c[0].cp}}
 c=c.filter(x=>x.loss<=(L.window!==undefined?L.window:L.maxLoss));
 const w=o.profile&&o.profile.weights,k=S.ctx(fen);
 const weights=c.map(x=>{let s=-x.loss/L.temp;if(w){const f=S.features(k,x.m,o.last);s+=(o.alpha||1.2)*f.reduce((a,v,i)=>a+v*w[i],0)}return Math.exp(s)});
 const ch=pick(c,weights,rng);return{move:ch.m,src:'engine',cp:ch.cp}}
const B={LEVELS,choose,naive,toUci,win};if(typeof module!=='undefined')module.exports=B;else root.Bot=B;
})(this);
