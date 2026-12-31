/* Move features shared by the training script and the browser. */
(function(root){
const V={p:1,n:3,b:3,r:5,q:9,k:100};
const xy=s=>[s.charCodeAt(0)-97,+s[1]-1];
function boardOf(fen){const b=[];let r=7,f=0;for(const c of fen.split(' ')[0]){if(c==='/'){r--;f=0}else if(c>='1'&&c<='8')f+=+c;else{b[r*8+f]={t:c.toLowerCase(),c:c<'a'?'w':'b'};f++}}return b}
const KN=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]],DG=[[1,1],[1,-1],[-1,1],[-1,-1]],OR=[[1,0],[-1,0],[0,1],[0,-1]];
/* cheapest attacker of (x,y) by colour; 0 when none */
function low(b,x,y,col){let best=0;const put=v=>{if(!best||v<best)best=v};const at=(i,j)=>i>=0&&i<8&&j>=0&&j<8?b[j*8+i]:undefined;
 const pd=col==='w'?-1:1;for(const dx of[-1,1]){const p=at(x+dx,y+pd);if(p&&p.c===col&&p.t==='p')put(1)}
 for(const[dx,dy]of KN){const p=at(x+dx,y+dy);if(p&&p.c===col&&p.t==='n')put(3)}
 for(const[dirs,kind]of[[DG,'b'],[OR,'r']])for(const[dx,dy]of dirs){for(let i=1;i<8;i++){const u=x+dx*i,v=y+dy*i;if(u<0||u>7||v<0||v>7)break;const p=b[v*8+u];if(!p)continue;if(p.c===col){if(p.t===kind||p.t==='q')put(V[p.t]);if(i===1&&p.t==='k')put(100)}break}}
 return best}
function apply(b,m){const n=b.slice(),[fx,fy]=xy(m.from),[tx,ty]=xy(m.to);const p=n[fy*8+fx];n[fy*8+fx]=undefined;if(m.flags.includes('e'))n[fy*8+tx]=undefined;n[ty*8+tx]=m.promotion?{t:m.promotion,c:p.c}:p;
 if(m.flags.includes('k')){n[fy*8+5]=n[fy*8+7];n[fy*8+7]=undefined}if(m.flags.includes('q')){n[fy*8+3]=n[fy*8];n[fy*8]=undefined}return n}
const NAMES=['capture','check','pawn','knight','bishop','rook','queen','king','castleShort','castleLong','forward','backward','towardKing','enemyHalf','centre','develop','queenTrade','recapture','offer','flankPawnKingside','flankPawnQueenside','bishopForKnight','knightForBishop','exchangeSac','loose','saveAttacked'];
function ctx(fen){const b=boardOf(fen),c=fen.split(' ')[1],o=c==='w'?'b':'w';let ek,mk;b.forEach((p,i)=>{if(p&&p.t==='k'){if(p.c===o)ek=[i%8,i>>3];else mk=[i%8,i>>3]}});return{b,c,o,ek,mk}}
function features(k,m,last){const{b,c,o,ek}=k,[fx,fy]=xy(m.from),[tx,ty]=xy(m.to),dir=c==='w'?1:-1;const n=apply(b,m);
 const cap=m.captured?V[m.captured]:0,att=low(n,tx,ty,o),def=low(n,tx,ty,c),val=V[m.promotion||m.piece];
 const loses=m.piece!=='k'&&att&&(att<val||!def)?val-cap:0;
 const d=(x,y)=>Math.max(Math.abs(x-ek[0]),Math.abs(y-ek[1]));
 const rank=c==='w'?fy:7-fy;const was=low(b,fx,fy,o);
 return[cap?1:0,/[+#]/.test(m.san)?1:0,m.piece==='p'?1:0,m.piece==='n'?1:0,m.piece==='b'?1:0,m.piece==='r'?1:0,m.piece==='q'?1:0,m.piece==='k'&&!/[kq]/.test(m.flags)?1:0,
 m.flags.includes('k')?1:0,m.flags.includes('q')?1:0,(ty-fy)*dir>0?1:0,(ty-fy)*dir<0?1:0,(d(fx,fy)-d(tx,ty))/3,(c==='w'?ty>3:ty<4)?1:0,(tx===3||tx===4)&&(ty===3||ty===4)?1:0,
 (m.piece==='n'||m.piece==='b')&&rank===0?1:0,m.piece==='q'&&m.captured==='q'?1:0,last&&last.captured&&last.to===m.to?1:0,loses>=2?1:0,
 m.piece==='p'&&fx>=5?1:0,m.piece==='p'&&fx<=2?1:0,m.piece==='b'&&m.captured==='n'?1:0,m.piece==='n'&&m.captured==='b'?1:0,m.piece==='r'&&(m.captured==='n'||m.captured==='b')&&att?1:0,
 loses>0?1:0,was&&(was<V[m.piece]||!low(b,fx,fy,c))&&!loses?1:0]}
const S={V,NAMES,boardOf,low,apply,ctx,features};if(typeof module!=='undefined')module.exports=S;else root.Style=S;
})(this);
