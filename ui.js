const $=id=>document.getElementById(id);
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let lang=store.get('lang','ar'),cat=store.get('cat',0),color=store.get('color','w');
const T=(a,e)=>lang==='ar'?a:e;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let PROF={},GEN={},RAT={};
const ready=Promise.all(['profiles.json','general.json','ratings.json'].map(f=>fetch(f).then(r=>{if(!r.ok)throw 0;return r.json()}))).then(([p,g,r])=>{PROF=p;GEN=g;RAT=r});

/* ---------- opponents ---------- */
const CATS=[['مبتدئين','Beginner'],['متوسطين','Intermediate'],['متقدمين','Advanced'],['أساتذة معاصرين','Modern GMs'],['أساطير التاريخ','Legends'],['الزعيم','Final boss']];
const gen=(id,c,level,glyph,hue,ar,en,dar,den,bp,bpl)=>({id,cat:c,level,glyph,hue,name:[ar,en],desc:[dar,den],bookP:bp,bookPlies:bpl});
const legend=(id,c,glyph,hue,ar,en)=>({id,cat:c,level:'gm',glyph,hue,name:[ar,en],hist:true});
const OPP=[
 gen('b1',0,'b1','♙',95,'مبتدئ ١','Beginner 1','يترك قطعه مكشوفة هواية، وينسى تهديدك.','Leaves pieces hanging often and forgets your threats.',.3,4),
 gen('b2',0,'b2','♙',130,'مبتدئ ٢','Beginner 2','يعرف النقلات الأولى بالگوة، ويغلط بالتكتيك البسيط.','Shaky first moves; misses simple tactics.',.45,6),
 gen('b3',0,'b3','♘',165,'مبتدئ ٣','Beginner 3','أحذر شوية، بس بعده يسهى.','A bit more careful, still has lapses.',.6,8),
 gen('i1',1,'i1','♘',190,'متوسط ١','Intermediate 1','افتتاحيات أساسية، وتفوته التركيبات.','Basic openings; misses combinations.',.7,10),
 gen('i2',1,'i2','♗',210,'متوسط ٢','Intermediate 2','يشوف أغلب التكتيك الشائع، ويغلط بالمواقع.','Sees common tactics; positional slips.',.8,12),
 gen('i3',1,'n1','♗',230,'متوسط ٣','Intermediate 3','ثابت أكثر، وأخطاؤه أصغر.','Steadier, with smaller inaccuracies.',.85,14),
 gen('a1',2,'i3','♖',265,'متقدم ١','Advanced 1','لاعب نادي: تكتيك زين وتحضير معقول.','Club player: good tactics, fair preparation.',1,18),
 gen('a2',2,'n2','♖',290,'متقدم ٢','Advanced 2','فهم مواقع أحسن ونهايات أقوى.','Better positions and endgames.',1,22),
 gen('a3',2,'a1','♕',320,'متقدم ٣','Advanced 3','قليل الغلط، ويعاقب أخطاءك.','Rarely errs and punishes yours.',1,26),
 legend('carlsen',3,'♔',205,'بأسلوب كارلسن','Carlsen-inspired'),legend('anand',3,'♘',35,'بأسلوب أناند','Anand-inspired'),legend('kramnik',3,'♗',250,'بأسلوب كرامنيك','Kramnik-inspired'),legend('polgar',3,'♕',335,'بأسلوب يوديت بولغار','Judit Polgár-inspired'),legend('korchnoi',3,'♖',10,'بأسلوب كورتشنوي','Korchnoi-inspired'),legend('larsen',3,'♘',150,'بأسلوب لارسن','Larsen-inspired'),
 legend('morphy',4,'♗',28,'بأسلوب مورفي','Morphy-inspired'),legend('steinitz',4,'♖',45,'بأسلوب شتاينتز','Steinitz-inspired'),legend('lasker',4,'♔',60,'بأسلوب لاسكر','Lasker-inspired'),legend('capablanca',4,'♖',175,'بأسلوب كابابلانكا','Capablanca-inspired'),legend('alekhine',4,'♕',355,'بأسلوب ألخين','Alekhine-inspired'),legend('botvinnik',4,'♔',220,'بأسلوب بوتفينيك','Botvinnik-inspired'),legend('smyslov',4,'♗',100,'بأسلوب سميسلوف','Smyslov-inspired'),legend('tal',4,'♘',0,'بأسلوب تال','Tal-inspired'),legend('petrosian',4,'♖',135,'بأسلوب بيتروسيان','Petrosian-inspired'),legend('spassky',4,'♕',195,'بأسلوب سباسكي','Spassky-inspired'),legend('fischer',4,'♔',240,'بأسلوب فيشر','Fischer-inspired'),legend('karpov',4,'♗',275,'بأسلوب كاربوف','Karpov-inspired'),legend('kasparov',4,'♕',15,'بأسلوب كاسباروف','Kasparov-inspired'),
 {id:'boss',cat:5,level:'boss',boss:true,name:['القطّة مِشمِشة','Mishmisha the Cat'],desc:['شكلها بريء. لا تصدّگ.','Looks harmless. Do not believe it.']}
];
const CAT_SVG='<svg viewBox="0 0 100 100" role="img" aria-label="cat"><rect width="100" height="100" fill="#3b2357"/><path d="M18 52 16 14l24 18h20l24-18-2 38c6 26-12 38-32 38S12 78 18 52Z" fill="#f0a85a"/><path d="M22 24l2 18 12-9ZM78 24l-2 18-12-9Z" fill="#f7c9b0"/><path d="M42 32l3 11M50 31v13M58 32l-3 11" stroke="#c9762e" stroke-width="3" stroke-linecap="round"/><ellipse cx="35" cy="56" rx="9" ry="10" fill="#d8f36a"/><ellipse cx="65" cy="56" rx="9" ry="10" fill="#d8f36a"/><ellipse cx="35" cy="56" rx="2.6" ry="9" fill="#111"/><ellipse cx="65" cy="56" rx="2.6" ry="9" fill="#111"/><path d="M46 68h8l-4 5Z" fill="#7a3040"/><path d="M50 73c-2 5-8 5-10 2M50 73c2 5 8 5 10 2" fill="none" stroke="#7a3040" stroke-width="2"/><path d="M8 66l22 4M8 78l22-3M92 66l-22 4M92 78l-22-3" stroke="#fff" stroke-width="1.3"/></svg>';
const avatar=o=>o.boss?CAT_SVG:`<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="hsl(${o.hue} 42% 32%)"/><circle cx="82" cy="16" r="34" fill="hsl(${o.hue} 55% 46%)"/><text x="50" y="76" font-size="72" text-anchor="middle" fill="#fff">${o.glyph}\uFE0E</text></svg>`;
const rating=o=>{if(o.boss)return`<div class="elo">1<small>Elo 😼</small></div>`;const r=RAT[o.level];return`<div class="elo">≈${r.elo}<small>±${r.ci} · ${T('مقيس','measured')}</small></div>`};

/* ---------- computed style text ---------- */
const avg=k=>{const a=Object.values(PROF);return a.reduce((s,p)=>s+p[k],0)/a.length};
function traits(p){const out=[];const cmp=(k,hi,lo,m=.08)=>{const r=p[k]/avg(k);if(r>1+m)out.push(hi);else if(r<1-m&&lo)out.push(lo)};
 cmp('checks',T('يكش أكثر من المعدل','checks more than average'),T('قليل الكشّات','few checks'),.12);
 cmp('offers',T('يعرض مادة أكثر (تكتيكي)','offers material more (tactical)'),T('نادراً يعرض مادة (مواقعي)','rarely offers material (positional)'),.15);
 cmp('captures',T('يبادل هواية','trades/captures a lot'),T('يحافظ على التوتر','keeps tension'),.04);
 cmp('castleLong',T('يبيّت طويل أكثر','castles long more often'),null,.25);
 return out.join(' · ')||T('متوازن قياساً بالباقين','balanced compared with the rest')}
const pct=a=>a.filter(x=>x[1]>0).map(([m,n])=>`<bdi>${esc(m)} ${n}%</bdi>`).join(T('، ', ', '))||'—';
function details(o){if(!o.hist)return'';const p=PROF[o.id];
 return`<div class="mut">${traits(p)}</div><div class="mut">${T('أبيض','White')}: ${pct(p.first)}<br>${T('ضد','vs')} e4: ${pct(p.vsE)}<br>${T('ضد','vs')} d4: ${pct(p.vsD)}</div>
 <details><summary>${T('الأرقام والمباريات','Numbers and games')}</summary><div class="mut">${p.games} ${T('مباراة','games')} (<bdi>${p.from}–${p.to}</bdi>) · ${T('فوز','won')} ${p.win}% · ${T('تعادل','drew')} ${p.draw}%<br>${T('من نقلاته: أخذ','Of moves: captures')} ${p.captures}% · ${T('كش','checks')} ${p.checks}% · ${T('عرض مادة','material offers')} ${p.offers}%<br>${T('تبييت طويل','Long castling')}: ${p.castleLong}%</div>
 ${p.notable.map((n,i)=>`<button data-copy="${o.id}:${i}" style="width:100%;margin-top:6px;font-size:13px">${T('انسخ','Copy')} <bdi>vs ${esc(n.opp)}, ${n.year} (${n.moves})</bdi></button>`).join('')}</details>`}

/* ---------- home ---------- */
function home(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 $('lang').textContent=T('English','العربية');
 $('intro').textContent=T('الأرقام مقيسة ببطولات بين المحرك ونفسه، وهي مو تصنيف FIDE ولا chess.com.','Ratings come from engine tournaments. They are not FIDE or chess.com ratings.');
 $('colors').innerHTML=T('تلعب بـ:','You play:')+[['w',T('أبيض','White')],['b',T('أسود','Black')],['r',T('عشوائي','Random')]].map(([k,n])=>`<button data-c="${k}" class="${k===color?'on':''}">${n}</button>`).join('');
 $('tabs').innerHTML=CATS.map((c,i)=>`<button data-t="${i}" class="${i===cat?'on':''}">${T(...c)}</button>`).join('');
 const rec=store.get('record',{});
 let note='';if(cat===3||cat===4)note=`<div class="mut">${T('كلهم بنفس القوة تقريباً. الفرق بالافتتاحيات من مبارياتهم الحقيقية، وميل خفيف باختيار النقلات. هذا تقليد إحصائي، مو اللاعب نفسه.','All have about the same strength. They differ by openings from their real games and a slight move-choice tilt. This is a statistical imitation, not the player.')}</div>`;
 if(cat<2)note=`<div class="mut">${T('أخطاء البشر هنا مصممة بقواعد، مو متعلمة من مباريات مبتدئين حقيقية.','Human-like errors here are rule-based, not learned from real amateur games.')}</div>`;
 $('list').innerHTML=note+OPP.filter(o=>o.cat===cat).map(o=>{const r=rec[o.id];return`<div class="card ${o.boss?'boss':''}"><div class="top"><div class="av">${avatar(o)}</div><div class="who"><b>${T(...o.name)}</b><span class="mut">${r?T(`إنت: ${r[0]} فوز · ${r[1]} تعادل · ${r[2]} خسارة`,`You: ${r[0]}W ${r[1]}D ${r[2]}L`):o.hist?T('خصم مستوحى','Inspired opponent'):''}</span></div>${rating(o)}</div>
  ${o.desc?`<div class="mut">${T(...o.desc)}</div>`:''}${o.boss?`<div class="mut">${T('رقم 1 مزحة. القوة الحقيقية: Stockfish 17.1 (النسخة الخفيفة) بدون أي إضعاف. هي مو محرك Mittens مال chess.com.','The "1" is a joke. It really plays full-strength Stockfish 17.1 (lite). It is not Chess.com\'s Mittens engine.')}</div>`:''}${details(o)}<button class="play" data-play="${o.id}">▶ ${T('العب','Play')}</button></div>`}).join('');
 $('aboutH').textContent=T('شلون انقاست القوة؟','How were ratings measured?');
 const m=RAT._meta;$('about').innerHTML=T(`${m.games} مباراة آلية. المرجع هو خيار UCI_Elo بـ Stockfish. ± هو هامش إحصائي فقط. المستويات العالية غلبت المرجع أكثر من المتوقع، فالأرقام المطلقة تقريبية والترتيب أوثق منها. مقابل البشر ممكن يختلف الرقم بمئات النقاط. الأساطير انفحصوا بعينة أصغر (${m.styleGames} مباراة).<br>قطع الشطرنج: Colin M.L. Burnett. المباريات: مجموعة PgnMentor. المحرك: Stockfish.js (GPLv3).`,
  `${m.games} automated games, anchored to Stockfish's UCI_Elo setting. ± is statistical error only. Upper levels beat the reference far more than its labels predict, so treat the order as firmer than the absolute numbers. Against people they can differ by hundreds of points. Legends were checked with a smaller sample (${m.styleGames} games).<br>Pieces: Colin M.L. Burnett. Games: PgnMentor collection. Engine: Stockfish.js (GPLv3).`)}
function show(id){$('home').hidden=id!=='home';$('game').hidden=id!=='game';scrollTo(0,0)}
function copyText(t,btn){const done=()=>{btn.textContent=T('انتسخ ✓','Copied ✓')};const fail=()=>{$('over').hidden=false;$('over').innerHTML=`<div><div class="mut">${T('حدد النص وانسخه','Select and copy')}</div><textarea style="width:100%;height:200px;direction:ltr">${esc(t)}</textarea><button id="x">OK</button></div>`;$('x').onclick=()=>$('over').hidden=true};
 try{navigator.clipboard.writeText(t).then(done,fail)}catch(e){fail()}}

/* ---------- engine ---------- */
let worker=null,listener=null,engineP=null,chain=Promise.resolve();
function boot(file){return new Promise((ok,bad)=>{let w;try{w=new Worker(file)}catch(e){return bad(e)}
 const t=setTimeout(()=>{w.terminate();bad('timeout')},30000);w.onerror=e=>{e.preventDefault();clearTimeout(t);w.terminate();bad(e)};
 w.onmessage=e=>{const l=String(e.data);if(l==='uciok'){w.postMessage('setoption name Hash value 32');w.postMessage('isready')}else if(l==='readyok'){clearTimeout(t);w.onerror=null;w.onmessage=ev=>listener&&listener(String(ev.data));ok(w)}};
 w.postMessage('uci')})}
const engine=()=>engineP||(engineP=boot('sf.js').catch(()=>boot('sfasm.js')).then(w=>worker=w).catch(e=>{engineP=null;throw e}));
function analyze(fen,o){const run=async()=>{await engine();return new Promise((ok,bad)=>{const lines=[];
  const guard=setTimeout(()=>{listener=null;worker.terminate();engineP=null;bad('engine stalled')},60000);
  listener=l=>{if(l.startsWith('bestmove')){clearTimeout(guard);listener=null;ok(lines.filter(Boolean));return}
   if(!l.startsWith('info')||!l.includes(' pv ')||/bound/.test(l))return;const s=l.match(/score (cp|mate) (-?\d+)/);if(!s)return;const k=+(l.match(/multipv (\d+)/)||[0,1])[1];
   lines[k-1]={move:l.split(' pv ')[1].split(' ')[0],cp:s[1]==='cp'?+s[2]:Math.sign(+s[2])*(10000-Math.abs(+s[2]))}};
  worker.postMessage('setoption name MultiPV value '+o.multipv);worker.postMessage('position fen '+fen);
  worker.postMessage('go '+(o.depth?'depth '+o.depth:'nodes '+o.nodes+' movetime 9000'))})};
 const p=chain.then(run);chain=p.catch(()=>{});return p}

/* ---------- game ---------- */
let G=null;
const LINES={start:['مياو. اقعد. خلينا نشوف شتعرف.','Meow. Sit. Show me what you know.'],
 idle:[['…','…'],['خذ وقتك. آني ما عندي غير تسع أرواح.','Take your time. I have nine lives.'],['اممم. متأكد؟','Hmm. Are you sure?'],['رقعتك تضيگ شوية شوية.','Your board is getting smaller.'],['آني مجرد 1 Elo، لا تخاف.','I am only 1 Elo. Relax.']],
 capture:[['هاي چانت مالتي هسه.','That is mine now.'],['وگعت من الطاولة.','It fell off the table.']],check:[['كش. مياو.','Check. Meow.']],ahead:[['خرررر…','Purrrr…']]};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const say=t=>{$('say').innerHTML=t};
function start(o){
 const me=color==='r'?(Math.random()<.5?'w':'b'):color;
 G={o,me,g:new Chess(),hist:[],flip:me==='b',sel:null,over:null,id:Math.random()};
 show('game');$('over').hidden=true;$('pgn').hidden=true;
 $('back').textContent=T('→ الخصوم','← Opponents');$('undo').textContent=T('↶ تراجع','↶ Undo');$('resign').textContent=T('🏳 استسلم','🏳 Resign');$('copy').textContent=T('انسخ PGN','Copy PGN');
 $('opp').className='card top'+(o.boss?' boss':'');$('opp').innerHTML=`<div class="av">${avatar(o)}</div><div class="who"><b>${T(...o.name)}</b></div>${rating(o)}`;
 $('undo').hidden=!!o.boss;say(T('دورك.','Your move.'));draw();
 if(o.boss){const id=G.id;$('over').hidden=false;$('over').innerHTML=`<div class="boss"><div class="av">${CAT_SVG}</div><h2>${T(...o.name)}</h2><div>${T('1 Elo. قطة صغيرة تعلّمت الشطرنج البارحة.','1 Elo. A little cat that learned chess yesterday.')}</div><p class="mut">${T('(تنبيه جدي: تلعب بكامل قوة المحرك.)','(Seriously: it plays at full engine strength.)')}</p><button class="play" id="x">${T('آني مستعد','I am ready')}</button></div>`;
  $('x').onclick=()=>{$('over').hidden=true;if(G&&G.id===id){say(T(...LINES.start));botTurn()}}}else botTurn()}
function draw(){
 const g=G.g,last=G.hist[G.hist.length-1],targets=G.sel?g.moves({square:G.sel,verbose:true}).map(m=>m.to):[];let h='';
 for(let r=0;r<8;r++)for(let f=0;f<8;f++){const file=G.flip?7-f:f,rank=G.flip?r+1:8-r,sq='abcdefgh'[file]+rank,p=g.get(sq);
  h+=`<div class="sq ${(file+rank)%2?'d':''} ${last&&(sq===last.from||sq===last.to)?'last':''} ${G.sel===sq?'sel':''} ${targets.includes(sq)?'tg':''} ${p&&p.type==='k'&&p.color===g.turn()&&g.in_check()?'chk':''}" data-s="${sq}">${p?`<div class="p ${p.color}${p.type.toUpperCase()}"></div>`:''}${f===0?`<span class="co" style="top:0">${rank}</span>`:''}${r===7?`<span class="co">${'abcdefgh'[file]}</span>`:''}</div>`}
 $('board').innerHTML=h;
 $('undo').disabled=!G.hist.some(m=>m.color===G.me)||!!G.over;$('resign').disabled=!!G.over}
function outcome(){const g=G.g;if(g.in_checkmate())return[g.turn()===G.me?-1:1,T('كش مات','Checkmate')];
 if(g.in_stalemate())return[0,T('ستيلميت','Stalemate')];if(g.insufficient_material())return[0,T('مادة غير كافية','Insufficient material')];
 if(g.in_threefold_repetition())return[0,T('تكرار ثلاثي','Threefold repetition')];if(g.in_draw())return[0,T('قاعدة الخمسين','Fifty-move rule')];return null}
function end(score,why){
 G.over={score,why};const o=G.o,rec=store.get('record',{}),r=rec[o.id]||[0,0,0];r[1-score]++;rec[o.id]=r;store.set('record',rec);draw();
 const title=score>0?T('فزت! 🏆','You won! 🏆'):score<0?T('خسرت','You lost'):T('تعادل','Draw');
 let extra='',cls='';
 if(o.boss){cls=score>0?'boss won':'boss';extra=score>0?T('…مستحيل. القطة گاعدة تحدّق بالرقعة وما تحچي.','…Impossible. The cat stares at the board in silence.'):score<0?T('القطة دفعت ملكك من الطاولة وراحت تنام. 🐾','The cat pushed your king off the table and went to sleep. 🐾'):T('تعادل ويه القطة؟ هاي تنحسب إنجاز.','A draw with the cat? That counts as an achievement.')}
 $('over').hidden=false;$('over').innerHTML=`<div class="${cls}"><div class="av">${avatar(o)}</div><h2>${title}</h2><div class="mut">${why}</div><p>${extra}</p><button class="play" id="again">${T('مباراة جديدة','Rematch')}</button><button id="see">${T('شوف الرقعة','View board')}</button></div>`;
 $('again').onclick=()=>start(o);$('see').onclick=()=>$('over').hidden=true}
function push(m){const mv=G.g.move(m);G.hist.push(mv);G.sel=null;draw();const r=outcome();if(r)end(...r);return mv}
async function botTurn(){
 if(!G||G.over||G.g.turn()===G.me)return;const me=G,o=G.o,g=G.g,ply=G.hist.length,id=G.id;
 say(T('دا يفكر…','Thinking…'));
 try{await ready;const fen=g.fen(),probe=new Chess(fen);
  const [r]=await Promise.all([Bot.choose({level:o.level,fen,moves:probe.moves({verbose:true}),ply,last:G.hist[ply-1],rng:Math.random,profile:o.hist?PROF[o.id]:null,alpha:2,general:GEN,bookP:o.bookP??1,bookPlies:o.bookPlies,engine:analyze,
    mobility:m=>{probe.move(m);const n=probe.moves().length;probe.undo();return n}}),new Promise(k=>setTimeout(k,450))]);
  if(G!==me||G.id!==id||G.over||G.hist.length!==ply)return;
  const mv=push(r.move.san);if(G.over)return;
  if(o.boss)say('🐱 '+T(...rnd(r.cp>300?LINES.ahead:g.in_check()?LINES.check:mv.captured?LINES.capture:LINES.idle))+` <bdi>(${esc(mv.san)})</bdi>`);
  else say(`${T('لعب','Played')} <bdi><b>${esc(mv.san)}</b></bdi>${r.src==='book'?' · '+T('من كتاب الافتتاحيات','opening book'):''}`)
 }catch(e){console.error(e);if(G!==me)return;say(T('المحرك ما اشتغل. ','The engine failed. ')+`<button id="retry">${T('جرّب مرة ثانية','Retry')}</button>`);$('retry').onclick=botTurn}}
function askPromo(){return new Promise(ok=>{$('over').hidden=false;$('over').innerHTML=`<div><h2>${T('ترقية','Promote')}</h2>${[['q','♕'],['r','♖'],['b','♗'],['n','♘']].map(([k,s])=>`<button data-k="${k}" style="font-size:34px">${s}\uFE0E</button>`).join('')}</div>`;
 $('over').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('over').hidden=true;ok(b.dataset.k)})})}
$('board').onclick=async e=>{const d=e.target.closest('[data-s]');if(!d||!G||G.over||G.g.turn()!==G.me)return;const s=d.dataset.s;
 if(G.sel){const opts=G.g.moves({square:G.sel,verbose:true}).filter(m=>m.to===s);if(opts.length){const from=G.sel;push({from,to:s,promotion:opts[0].promotion?await askPromo():undefined});botTurn();return}}
 const p=G.g.get(s);G.sel=p&&p.color===G.me&&G.sel!==s?s:null;draw()};
function pgn(){const w=G.me==='w'?'You':G.o.name[1],b=G.me==='b'?'You':G.o.name[1];const res=!G.over?'*':G.over.score===0?'1/2-1/2':(G.over.score>0)===(G.me==='w')?'1-0':'0-1';
 return`[Event "Practice"]\n[White "${w}"]\n[Black "${b}"]\n[Result "${res}"]\n\n`+G.hist.map((m,i)=>(i%2?'':(i/2+1)+'. ')+m.san).join(' ')+' '+res}
$('copy').onclick=()=>{$('pgn').hidden=false;$('pgn').textContent=pgn();copyText(pgn(),$('copy'))};
$('undo').onclick=()=>{if(!G||G.over)return;G.id=Math.random();do{G.g.undo();G.hist.pop()}while(G.hist.length&&G.g.turn()!==G.me);G.sel=null;say(T('دورك.','Your move.'));draw();botTurn()};
$('resign').onclick=()=>{if(G&&!G.over){G.id=Math.random();end(-1,T('استسلام','Resignation'))}};
$('back').onclick=()=>{G=null;worker&&worker.postMessage('stop');$('over').hidden=true;show('home');home()};
$('flip').onclick=()=>{G.flip=!G.flip;draw()};
$('lang').onclick=()=>{lang=T('en','ar');store.set('lang',lang);home()};
$('colors').onclick=e=>{const b=e.target.closest('[data-c]');if(b){color=b.dataset.c;store.set('color',color);home()}};
$('tabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b){cat=+b.dataset.t;store.set('cat',cat);home()}};
$('list').onclick=e=>{const p=e.target.closest('[data-play]');if(p){start(OPP.find(o=>o.id===p.dataset.play));return}
 const c=e.target.closest('[data-copy]');if(c){const[id,i]=c.dataset.copy.split(':');copyText(PROF[id].notable[+i].pgn,c)}};
ready.then(()=>{home();engine().catch(()=>{})}).catch(()=>{$('list').textContent='تعذّر تحميل البيانات. حدّث الصفحة. / Could not load data.'});
