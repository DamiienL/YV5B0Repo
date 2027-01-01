# Chaque thème : init() prépare le décor fixe (bg), draw(t) dessine une image. Coordonnées en points.
BASE='''<!doctype html><html><head><meta charset="utf-8"><title>%(name)s · YV5B0</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<!-- %(name)s, thème pour LockHTML Reborn (jinsb). Par YV5B0. Licence GPLv3. -->
<style>html,body{margin:0;height:100%%;background:%(col)s;overflow:hidden}canvas{position:fixed;inset:0;width:100%%;height:100%%}</style></head><body><canvas id="c"></canvas><script>
const c=document.getElementById('c'),x=c.getContext('2d'),D=Math.min(2,devicePixelRatio||1),R=Math.random,S=Math.sin,C=Math.cos,T=Math.PI*2;let W,H,bg,b;
const grad=(g,y0,y1,...s)=>{const r=g.createLinearGradient(0,y0,0,y1);s.forEach((v,i)=>r.addColorStop(i/(s.length-1),v));return r};
const disc=(g,X,Y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(X,Y,r,0,T);g.fill()};
const glow=(g,X,Y,r,rgb,a)=>{const q=g.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,`rgba(${rgb},${a})`);q.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=q;g.fillRect(X-r,Y-r,2*r,2*r)};
const noise=(v,k)=>S(v*1.7+k)*.5+S(v*3.9+k*2.1)*.3+S(v*9.1+k*.7)*.12;
%(js)s
function size(){W=innerWidth;H=innerHeight;c.width=W*D;c.height=H*D;bg=document.createElement('canvas');bg.width=c.width;bg.height=c.height;b=bg.getContext('2d');b.scale(D,D);init()}
size();addEventListener('resize',size);
// 30 images par seconde suffisent, et rien ne tourne quand la page est cachée
let last=0;const show=t=>{x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.drawImage(bg,0,0);x.scale(D,D);draw(t/1000)};
function loop(t){requestAnimationFrame(loop);if(document.hidden||t-last<32)return;last=t;show(t)}requestAnimationFrame(loop);
</script></body></html>'''
STARS="const stars=(n,h)=>{for(let i=0;i<n;i++)disc(b,R()*W,R()*H*h,R()*1.1+.2,`rgba(255,255,255,${R()*.7+.15})`)};"
TH={}
TH['aurora']=('Aurora','#050a18',STARS+'''
function init(){b.fillStyle=grad(b,0,H,'#030714','#071a30','#0d3a44');b.fillRect(0,0,W,H);stars(150,.7)}
function hills(k,base,amp,col){x.fillStyle=col;x.beginPath();x.moveTo(0,H);for(let X=0;X<=W;X+=4)x.lineTo(X,H*base-noise(X/W*3,k)*H*amp);x.lineTo(W,H);x.fill()}
function draw(t){x.globalCompositeOperation='lighter';
[['60,255,170',.50,.34,0],['70,190,255',.43,.26,2.4],['170,90,255',.37,.28,4.6]].forEach(([rgb,y,h,k])=>{for(let X=-6;X<W+6;X+=6){const u=X/W,Y=H*(y+.07*S(u*4+t*.22+k)+.03*S(u*9-t*.31+k)),L=H*h*(.65+.35*S(u*13+t*.5+k)),a=.46*(.45+.55*S(u*6-t*.27+k*1.7)**2);const g=x.createLinearGradient(0,Y-L,0,Y+H*.05);g.addColorStop(0,`rgba(${rgb},0)`);g.addColorStop(.75,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.fillRect(X,Y-L,6,L+H*.05)}});
x.globalCompositeOperation='source-over';hills(1.3,.74,.06,'#0a2630');hills(4.1,.82,.05,'#061820');hills(7.7,.91,.035,'#030d13')}''')
TH['snow']=('Snow Night','#0b1630',STARS+'''
let F;function pine(X,Y,h,col){b.fillStyle=col;for(let i=0;i<4;i++){const y=Y-h*(.15+i*.2),w=h*(.3-i*.062);b.beginPath();b.moveTo(X-w,y);b.lineTo(X,y-h*.34);b.lineTo(X+w,y);b.fill()}b.fillRect(X-h*.025,Y-h*.16,h*.05,h*.16)}
function ground(k,y,col){b.fillStyle=col;b.beginPath();b.moveTo(0,H);for(let X=0;X<=W;X+=4)b.lineTo(X,H*y-noise(X/W*1.6,k)*H*.03);b.lineTo(W,H);b.fill()}
function init(){b.fillStyle=grad(b,0,H,'#070d22','#16284f','#4a659a');b.fillRect(0,0,W,H);stars(90,.5);glow(b,W*.76,H*.42,W*.5,'200,220,255',.35);disc(b,W*.76,H*.42,W*.085,'#f3f6ff');
ground(2,.73,'#5f7bb0');for(let i=0;i<11;i++)pine(W*(i+.3*R()+.1)/10,H*(.735+.01*R()),H*(.07+.05*R()),'#1b2f5c');ground(5,.8,'#8da6d4');for(let i=0;i<6;i++)pine(W*(i*.2+.06*R()),H*(.82+.015*R()),H*(.13+.07*R()),'#0e1c3d');ground(8,.89,'#dfe8fb');
F=Array.from({length:130},()=>({x:R(),y:R(),z:R()*.8+.2,k:R()*9}))}
function draw(t){for(const f of F){const y=(f.y+t*.05*f.z)%1.04,X=(f.x*W+S(t*.6+f.k)*16*f.z+W)%W;disc(x,X,y*H,f.z*2.6,`rgba(255,255,255,${.35+f.z*.55})`)}}''')
TH['synthwave']=('Synthwave','#12042a',STARS+'''
let hz;function init(){hz=H*.62;b.fillStyle=grad(b,0,hz,'#0b0224','#3a0a5e','#c0267a');b.fillRect(0,0,W,H);stars(110,.4);glow(b,W/2,hz-W*.2,W*.75,'255,90,160',.5);
const r=W*.31,cy=hz-W*.2;b.save();b.beginPath();b.arc(W/2,cy,r,0,T);b.clip();b.fillStyle=grad(b,cy-r,cy+r,'#ffe36b','#ff8a4c','#ff2d8a');b.fillRect(0,cy-r,W,2*r);b.restore();
b.fillStyle='#a02474';for(let i=0;i<6;i++){const y=cy+r*(.02+i*.15),h=3+i*2.2,w=Math.sqrt(Math.max(0,r*r-(y-cy)**2));b.fillRect(W/2-w-1,y,2*w+2,h)}
b.fillStyle='#1b0638';b.beginPath();b.moveTo(0,hz);for(let i=0;i<=16;i++){const X=W*i/16,m=Math.abs(i-8)/8;b.lineTo(X,hz-(i%2?.09:.03)*H*m*m*1.5)}b.lineTo(W,hz);b.fill();b.fillStyle=grad(b,hz,H,'#2a0750','#0a0118');b.fillRect(0,hz,W,H-hz)}
function draw(t){x.save();x.beginPath();x.rect(0,hz,W,H);x.clip();x.strokeStyle='#ff4fc8';x.lineWidth=1.4;for(let i=-16;i<=16;i++){x.globalAlpha=.75;x.beginPath();x.moveTo(W/2+i*W*.045,hz);x.lineTo(W/2+i*W*.42,H);x.stroke()}
for(let i=0;i<16;i++){const p=((i+t*.45)%16)/16,y=hz+(H-hz)*p**2.6;x.globalAlpha=.15+.75*p;x.lineWidth=.8+1.8*p;x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke()}x.restore();x.globalAlpha=1;x.globalCompositeOperation='lighter';x.fillStyle=`rgba(255,110,210,${.75+.2*S(t*2)})`;x.fillRect(0,hz-1,W,2)}''')
TH['rain']=('Rainy City','#0a1018','''
let K,G;function init(){b.fillStyle=grad(b,0,H,'#0a1120','#1a2438','#2b2733','#15131a');b.fillRect(0,0,W,H);const cols=['255,180,90','255,110,80','110,190,255','255,220,150','150,120,255','90,230,190'];
for(let i=0;i<60;i++){const X=R()*W,Y=H*(.42+.5*R()),r=W*(.02+.06*R());disc(b,X,Y,r,`rgba(${cols[i%6]},${.1+.22*R()})`)}for(let i=0;i<7;i++)glow(b,R()*W,H*(.5+.4*R()),W*.4,cols[i%6],.2);
for(let i=0;i<320;i++){const X=R()*W,Y=R()*H,r=R()*1.9+.4;disc(b,X,Y,r,'rgba(210,225,255,.16)');disc(b,X-r*.3,Y-r*.3,r*.4,'rgba(255,255,255,.4)')}
K=Array.from({length:26},()=>({x:R(),y:R(),r:2.2+R()*3.2,v:.03+R()*.07,k:R()*9}));G=Array.from({length:55},()=>({x:R(),y:R(),z:.4+R()*.6}))}
function draw(t){x.lineCap='round';for(const g of G){const y=((g.y+t*1.1*g.z)%1.15-.1)*H;x.strokeStyle=`rgba(190,215,255,${.16*g.z})`;x.lineWidth=g.z*1.3;x.beginPath();x.moveTo(g.x*W,y);x.lineTo(g.x*W-4,y+44*g.z);x.stroke()}
for(const d of K){const p=d.y+t*d.v+.02*S(t*.9+d.k),y=(p%1.2-.05)*H,X=d.x*W+S(p*14+d.k)*3,L=H*.1;const q=x.createLinearGradient(0,y-L,0,y);q.addColorStop(0,'rgba(200,220,255,0)');q.addColorStop(1,'rgba(200,220,255,.28)');x.strokeStyle=q;x.lineWidth=d.r*.9;x.beginPath();x.moveTo(X,y-L);x.lineTo(X,y);x.stroke();disc(x,X,y,d.r,'rgba(185,210,245,.55)');disc(x,X-d.r*.3,y-d.r*.35,d.r*.36,'rgba(255,255,255,.9)')}}''')
TH['fireworks']=('Fireworks','#05061a',STARS+'''
const hue=[350,45,200,130,285,20];let F;const rnd=n=>{const v=S(n*127.1)*43758.5453;return v-Math.floor(v)};
function init(){b.fillStyle=grad(b,0,H,'#04051a','#0d1038','#2a1846');b.fillRect(0,0,W,H);stars(100,.6);b.fillStyle='#03030d';let X=0;while(X<W){const w=W*(.05+.07*R()),h=H*(.07+.11*R());b.fillRect(X,H-h,w+1,h);for(let yy=H-h+7;yy<H-6;yy+=9)for(let xx=X+4;xx<X+w-5;xx+=8)if(R()<.35){b.fillStyle='rgba(255,210,130,.65)';b.fillRect(xx,yy,3,4);b.fillStyle='#03030d'}X+=w}}
function draw(t){x.globalCompositeOperation='lighter';x.lineCap='round';for(let s=0;s<6;s++){const P=3.4,u=t/P+s/6,n=Math.floor(u),q=(u-n)*P,k=n*7+s*31,X=W*(.14+.72*rnd(k)),Y=H*(.36+.26*rnd(k+1)),h=hue[Math.floor(rnd(k+2)*6)],m=.9;
if(q<m){const p=q/m,y=H-(H-Y)*(1-(1-p)**2);x.strokeStyle=`hsla(45,100%,80%,${.9*(1-p*.5)})`;x.lineWidth=2;x.beginPath();x.moveTo(X,y+26*(1-p));x.lineTo(X,y);x.stroke();continue}
const e=(q-m)/(P-m),a=(1-e)**.8,rr=W*(.27+.14*rnd(k+3))*(1-(1-e)**3);if(e<.25)glow(x,X,Y,W*.5,'255,240,220',.35*(1-e*4));
for(let i=0;i<110;i++){const A=i/110*T+k,z=Math.sqrt(.08+.92*rnd(k+i)),r=rr*z,dx=C(A)*r,dy=S(A)*r+e*e*H*.05,r0=r*(.72+.2*e);x.strokeStyle=`hsla(${h+30*rnd(i)},100%,${62+20*rnd(i+k)}%,${a})`;x.lineWidth=2.3;x.beginPath();x.moveTo(X+C(A)*r0,Y+S(A)*r0+e*e*H*.035);x.lineTo(X+dx,Y+dy);x.stroke()}}}''')
TH['planet']=('Ringed Planet','#04040d',STARS+'''
let N;function init(){b.fillStyle='#04040d';b.fillRect(0,0,W,H);glow(b,W*.1,H*.3,W,'90,50,180',.3);glow(b,W*.95,H*.85,W,'20,110,170',.3);stars(260,1);N=Array.from({length:40},()=>({x:R()*W,y:R()*H,k:R()*9,r:R()*1.3+.6}))}
function ring(X,Y,r,half){x.save();x.translate(X,Y);x.rotate(-.38);for(let i=0;i<22;i++){const q=r*(1.35+i*.042);x.strokeStyle=`rgba(${235-i*3},${205-i*4},${170+i*2},${i==9||i==10?.06:.34+.22*S(i*2.3)})`;x.lineWidth=r*.04;x.beginPath();x.ellipse(0,0,q,q*.26,0,half?0:Math.PI,half?Math.PI:T);x.stroke()}x.restore()}
function draw(t){for(const n of N)disc(x,n.x,n.y,n.r,`rgba(255,255,255,${.35+.6*S(t*.9+n.k)**2})`);const X=W*.5,Y=H*.62+S(t*.25)*6,r=W*.25;const body=()=>{glow(x,X,Y,r*2.1,'255,170,110',.3);ring(X,Y,r,0);
x.save();x.beginPath();x.arc(X,Y,r,0,T);x.clip();x.translate(X,Y);x.rotate(-.38);const cs=['#f6d6a8','#e0a070','#f0c090','#c97f58','#efc79a','#d99b6c','#f7ddb5','#b8704e','#e3ad7e'];for(let i=0;i<9;i++){x.fillStyle=cs[i];x.beginPath();x.moveTo(-r*1.1,r*1.1);for(let u=-1.1;u<=1.1;u+=.06)x.lineTo(u*r,-r+i*r*2/9+S(u*7+t*.35+i*2)*r*.022);x.lineTo(r*1.1,r*1.1);x.fill()}x.rotate(.38);
const g=x.createRadialGradient(-r*.45,-r*.5,r*.2,-r*.2,-r*.2,r*1.35);g.addColorStop(0,'rgba(255,245,220,.25)');g.addColorStop(.45,'rgba(20,5,20,.1)');g.addColorStop(1,'rgba(8,2,18,.92)');x.fillStyle=g;x.fillRect(-r,-r,2*r,2*r);x.restore();ring(X,Y,r,1);
};const moon=f=>{const a=t*.18;if(S(a)>0!==f)return;const mx=X+C(a)*W*.41,my=Y-H*.13+S(a)*H*.02;disc(x,mx,my,W*.026,'#c9ccdc');const q=x.createRadialGradient(mx-W*.01,my-W*.01,0,mx,my,W*.028);q.addColorStop(.3,'rgba(20,22,40,0)');q.addColorStop(1,'rgba(20,22,40,.75)');disc(x,mx,my,W*.0265,q)};moon(false);body();moon(true)}''')
TH['tricolore']=('Tricolore','#050a24','''
function init(){b.fillStyle=grad(b,0,H,'#040822','#0a1440','#1a0a24');b.fillRect(0,0,W,H)}
function band(y,h,k,t,a,z){x.beginPath();const f=(u,o)=>H*(y+o)+S(u*3.2+t*.45+k)*H*.05+S(u*6.1-t*.3+k*2)*H*.018;for(let u=0;u<=1.01;u+=.02)x.lineTo(u*W,f(u,0));for(let u=1;u>=-.01;u-=.02)x.lineTo(u*W,f(u,h+.02*S(u*4+t*.4+k)));x.closePath();const g=x.createLinearGradient(0,0,W,0);for(let i=0;i<=6;i++)g.addColorStop(i/6,(S(i*1.9+t*.5+k)>0?a:z));x.fillStyle=g;x.fill()}
function draw(t){glow(x,W*.2,H*.5,W*.9,'40,90,255',.35);glow(x,W*.85,H*.85,W*.9,'255,40,70',.3);band(.44,.13,0,t,'#1c49d8','#0a2694');band(.56,.12,.5,t,'#ffffff','#c3cce6');band(.67,.13,1,t,'#f2304a','#a50f2c')}''')
TH['code']=('Code Rain','#000603','''
const A='アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789YV5B0'.split('');let Z,n,s=15;const pick=(i,j)=>A[Math.floor(Math.abs(S(i*91.7+j*37.3)*9999))%A.length];
function init(){b.fillStyle=grad(b,0,H,'#000402','#01150b');b.fillRect(0,0,W,H);n=Math.ceil(W/s);Z=Array.from({length:n},()=>({v:5+R()*11,o:R()*200,l:14+R()*22}))}
function draw(t){x.font=`600 ${s-1}px Menlo,monospace`;x.textAlign='center';const rows=Math.ceil(H/s);for(let i=0;i<n;i++){const d=Z[i],p=Math.floor((t*d.v+d.o)%(rows+d.l));for(let j=0;j<d.l;j++){const r=p-j;if(r<0||r>rows)continue;const a=1-j/d.l;x.fillStyle=j?`rgba(${40*a},${170+70*a},${110+40*a},${a*(r*s<H*.34?.4:.85)})`:'#dcffe9';x.fillText(pick(i,r+Math.floor(t*.6+i)*(r%5==0)),i*s+s/2,r*s+s)}}}''')
for k,(name,col,js) in TH.items(): open(f'lockhtml/{k}.html','w').write(BASE%dict(name=name,col=col,js=js.strip()))
