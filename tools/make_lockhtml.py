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
TH['ocean']=('Night Ocean','#040c1e',STARS+"""
let hz;function init(){hz=H*.56;b.fillStyle=grad(b,0,hz,'#030818','#0c2145','#2c5480');b.fillRect(0,0,W,H);stars(160,.48);glow(b,W*.5,H*.42,W*.75,'190,215,255',.38);disc(b,W*.5,H*.42,W*.1,'#f6f4e6');for(const[a,c,r]of[[-.03,-.02,.022],[.035,.03,.016],[.01,-.045,.012],[-.045,.035,.013]])disc(b,W*(.5+a),H*.42+W*c,W*r,'rgba(190,190,180,.35)');b.fillStyle=grad(b,hz,H,'#21466f','#0a2145','#030a1a');b.fillRect(0,hz,W,H-hz)}
function draw(t){for(let i=0;i<46;i++){const p=i/46,y=hz+3+(H-hz)*p**1.5,w=W*(.05+.2*p)*(.55+.45*S(i*2.7+t*1.3)),o=S(i*1.9+t*.8)*W*.05*(.3+p);x.fillStyle=`rgba(240,240,215,${.62*(1-p)**1.3+.04})`;x.beginPath();x.ellipse(W/2+o,y,Math.max(2,w),1+2.4*p,0,0,T);x.fill()}
for(let k=0;k<7;k++){const p=k/6,y0=hz+(H-hz)*(.1+.8*p**1.25),A=3+15*p;x.beginPath();x.moveTo(0,H);for(let X=0;X<=W+6;X+=6)x.lineTo(X,y0+S(X/W*(13-8*p)+t*(.5+.3*p)+k*2)*A*.6+S(X/W*(23-13*p)-t*.7+k)*A*.3);x.lineTo(W,H);x.closePath();x.fillStyle=`rgba(${14-8*p},${46-28*p},${88-46*p},.5)`;x.fill();x.strokeStyle=`rgba(165,205,245,${.1+.13*p})`;x.lineWidth=1+p;x.stroke()}}""")
TH['fireflies']=('Fireflies','#04120f',STARS+"""
let F;function tree(X,w,col){b.fillStyle=col;b.beginPath();b.moveTo(X-w*1.5,H);b.quadraticCurveTo(X-w*.5,H*.86,X-w*.42,H*.5);b.lineTo(X-w*.36,0);b.lineTo(X+w*.36,0);b.lineTo(X+w*.42,H*.5);b.quadraticCurveTo(X+w*.5,H*.86,X+w*1.5,H);b.fill()}
function init(){b.fillStyle=grad(b,0,H,'#051513','#0d3a33','#1a5a48','#071a14');b.fillRect(0,0,W,H);glow(b,W*.5,H*.55,W*.9,'150,235,180',.3);for(let i=0;i<10;i++)tree(W*(i/9+.05*(R()-.5)),W*(.03+.02*R()),'rgba(14,62,53,.75)');for(let i=0;i<5;i++)tree(W*[-.02,.2,.47,.8,1.03][i],W*.085,'rgba(7,36,31,.94)');tree(-W*.01,W*.2,'#03110e');tree(W*1.01,W*.17,'#03110e');
b.fillStyle='#020c0a';b.fillRect(0,H*.95,W,H);b.strokeStyle='#020c0a';b.lineCap='round';for(let i=0;i<170;i++){const X=R()*W,h=H*(.03+.08*R());b.lineWidth=1.5+R()*2;b.beginPath();b.moveTo(X,H*.96);b.quadraticCurveTo(X,H*.96-h*.6,X+(R()-.5)*34,H*.96-h);b.stroke()}
F=Array.from({length:38},()=>({x:R(),y:.36+.58*R(),k:R()*99,s:.5+R()*.8}))}
function draw(t){x.globalCompositeOperation='lighter';for(const f of F){const X=(f.x+.07*S(t*.23*f.s+f.k)+.03*S(t*.5+f.k*2))*W,Y=(f.y+.03*C(t*.28*f.s+f.k*1.3)+.012*S(t*.7+f.k))*H,a=Math.max(0,S(t*f.s*1.1+f.k))**1.5;if(a<.02)continue;glow(x,X,Y,24*f.s,'215,255,110',.6*a);disc(x,X,Y,1.9*f.s+.5,`rgba(252,255,205,${a})`)}}""")
TH['lava']=('Lava Lamp','#1a0524',"""
// des boules floues, assemblées par un seuil : calculé en petit, puis agrandi
let o,g,im,n,m,B;const N=120;function init(){b.fillStyle=grad(b,0,H,'#16042a','#3a0a4c','#6b1242');b.fillRect(0,0,W,H);glow(b,W*.5,H,W*1.1,'255,110,60',.35);n=N;m=Math.round(N*H/W);o=document.createElement('canvas');o.width=n;o.height=m;g=o.getContext('2d');im=g.createImageData(n,m);B=Array.from({length:8},(_,i)=>({x:.14+.72*((i*.618)%1),r:.06+.055*((i*.37)%1),v:.022+.025*R(),k:i*1.7}))}
function draw(t){const P=B.map(q=>[(q.x+.09*S(t*.21+q.k))*n,(.7+.3*S(t*q.v*4+q.k))*m,(q.r*n)**2*(1+.15*S(t*.5+q.k))]);P.push([n*.3,m*1.02,(n*.15)**2],[n*.75,m*1.03,(n*.17)**2]);const d=im.data;
for(let j=0,i=0;j<m;j++){const h=j/m;for(let u=0;u<n;u++,i+=4){let v=0,w=0;for(const p of P){const dx=u-p[0],dy=j-p[1],e=p[2]/(dx*dx+dy*dy+1);v+=e;w+=e*dy}const a=Math.min(1,Math.max(0,(v-.9)*5.5)),l=Math.min(1,Math.max(0,.5-w/v/n*3.2));d[i]=255;d[i+1]=45+115*h+70*l;d[i+2]=130-95*h+30*l;d[i+3]=a*255}}g.putImageData(im,0,0);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(o,0,0,W,H)}""")
TH['sakura']=('Sakura','#2b1b46',STARS+"""
let Q;function flower(X,Y,r,a,l){b.save();b.translate(X,Y);b.rotate(a);for(let i=0;i<5;i++){b.rotate(T/5);b.fillStyle=l;b.beginPath();b.ellipse(0,-r*.58,r*.36,r*.5,0,0,T);b.fill()}disc(b,0,0,r*.2,'#e2557f');b.restore()}
function branch(X,Y,a,L,w,d,E){const X2=X+C(a)*L,Y2=Y+S(a)*L;b.strokeStyle='#2a1428';b.lineWidth=w;b.lineCap='round';b.beginPath();b.moveTo(X,Y);b.quadraticCurveTo((X+X2)/2+(R()-.5)*L*.2,(Y+Y2)/2+(R()-.5)*L*.2,X2,Y2);b.stroke();if(d<3)for(let i=0;i<5-d;i++)E.push([X2+(R()-.5)*W*.11,Y2+(R()-.5)*W*.11]);if(d){branch(X2,Y2,a-.15-.35*R(),L*.78,w*.66,d-1,E);branch(X2,Y2,a+.2+.4*R(),L*.7,w*.58,d-1,E)}}
function init(){b.fillStyle=grad(b,0,H,'#221a4a','#6b3f80','#e58aa6','#ffc9b8');b.fillRect(0,0,W,H);stars(50,.3);glow(b,W*.3,H*.66,W*.7,'255,235,210',.5);disc(b,W*.3,H*.66,W*.12,'#fff0dc');
const mt=(y,k,a,c)=>{b.fillStyle=c;b.beginPath();b.moveTo(0,H);for(let X=0;X<=W;X+=4)b.lineTo(X,H*y-noise(X/W*2.2,k)*H*a);b.lineTo(W,H);b.fill()};mt(.79,2,.06,'#b5688f');mt(.87,6,.05,'#7d4577');mt(.945,3.3,.03,'#4a2a58');
const E=[];branch(W*1.04,H*.6,-2.75,W*.3,W*.05,4,E);branch(W*1.04,H*.43,2.95,W*.2,W*.032,3,E);const cl=['#ffd3e0','#ffb9cf','#ffe6ee','#ff9fbe'];for(const[X,Y]of E)flower(X,Y,W*(.018+.014*R()),R()*6,cl[Math.floor(R()*4)]);
Q=Array.from({length:42},(_,i)=>({x:R(),y:R(),z:.5+R()*.8,k:R()*9,c:cl[i%4]}))}
function draw(t){for(const q of Q){const y=((q.y+t*.032*q.z)%1.1-.05)*H,X=((q.x-t*.014*q.z+.04*S(t*.7+q.k))%1.1+1.1)%1.1*W;x.save();x.translate(X,y);x.rotate(t*.8*q.z+q.k);x.scale(1,.35+.65*Math.abs(S(t*1.1+q.k)));x.fillStyle=q.c;x.globalAlpha=.92;x.beginPath();x.moveTo(0,-6*q.z);x.quadraticCurveTo(6*q.z,-2*q.z,0,6*q.z);x.quadraticCurveTo(-6*q.z,-2*q.z,0,-6*q.z);x.fill();x.restore()}}""")
TH['storm']=('Thunderstorm','#080b16',"""
// des éclairs doux et espacés : jamais plus d'un toutes les six secondes, sans clignotement
let U,G;const rnd=n=>{const v=S(n*127.1)*43758.5453;return v-Math.floor(v)};
function puff(r,a){const k=document.createElement('canvas');k.width=k.height=128;const q=k.getContext('2d');glow(q,64,64,64,r,a);return k}let dk,lt;
function init(){b.fillStyle=grad(b,0,H,'#070a15','#1b2338','#3a4560','#141a2a');b.fillRect(0,0,W,H);dk=puff('24,30,48',.85);lt=puff('96,110,145',.3);b.fillStyle='#05070e';b.beginPath();b.moveTo(0,H);for(let X=0;X<=W;X+=4)b.lineTo(X,H*.9-noise(X/W*2.4,2)*H*.05);b.lineTo(W,H);b.fill();U=Array.from({length:46},()=>({x:R()*1.5,y:.02+.36*R(),r:.22+.25*R(),v:.004+.008*R(),l:R()<.4}));G=Array.from({length:110},()=>({x:R(),y:R(),z:.4+R()*.6}))}
function bolt(X,Y,L,k,w,a,d){let u=X,v=Y;const s=[];for(let i=0;i<13;i++){s.push([u,v]);u+=(rnd(k+i)-.5)*W*.13;v+=L/13}for(const[q,c]of[[w*5,`rgba(140,165,255,${.16*a})`],[w*2.4,`rgba(180,200,255,${.35*a})`],[w,`rgba(250,251,255,${a})`]]){x.strokeStyle=c;x.lineWidth=q;x.lineJoin='round';x.beginPath();s.forEach(p=>x.lineTo(...p));x.stroke()}if(d)for(const i of[4,7])bolt(s[i][0],s[i][1],L*.34,k+i*50,w*.5,a*.7,0)}
function draw(t){const P=7,n=Math.floor(t/P),q=t-n*P-.4,a=q<0?0:q<.12?q/.12:Math.max(0,1-(q-.12)/1.1)**1.6,X=W*(.25+.5*rnd(n+3));if(a>.01){glow(x,X,H*.36,W*1.1,'150,170,255',.4*a);bolt(X,H*.33,H*.52,n*17+5,3,a,1)}
for(const u of U){const r=u.r*W*1.3,Y=u.y*H;x.drawImage(u.l?lt:dk,((u.x+t*u.v)%1.5-.25)*W-r,Y-r*.6,2*r,r*1.2)}if(a>.01){x.globalCompositeOperation='lighter';glow(x,X,H*.3,W*.7,'130,150,230',.35*a);x.globalCompositeOperation='source-over'}
x.lineCap='round';for(const g of G){const y=((g.y+t*1.5*g.z)%1.12-.06)*H;if(y<H*.3)continue;x.strokeStyle=`rgba(185,205,240,${.3*g.z})`;x.lineWidth=g.z*1.3;x.beginPath();x.moveTo(g.x*W*1.1,y);x.lineTo(g.x*W*1.1-5*g.z,y+30*g.z);x.stroke()}}""")
TH['bubbles']=('Glass Bubbles','#0a1030',"""
let B;function init(){b.fillStyle=grad(b,0,H,'#0a0f33','#22307e','#7a3fa0','#f0788f');b.fillRect(0,0,W,H);glow(b,W*.1,H*.35,W*.8,'60,150,255',.35);glow(b,W*.95,H*.7,W*.8,'255,130,190',.35);B=Array.from({length:19},(_,i)=>{const r=.035+.13*(i/18)**1.6;return{r,x:R(),y:(i*.618)%1,v:.012+.016*R()+.03*(.17-r),k:R()*9}})}
function bubble(X,Y,r,k,t){x.save();x.translate(X,Y);const g=x.createRadialGradient(0,0,r*.55,0,0,r);g.addColorStop(0,'rgba(255,255,255,.02)');g.addColorStop(.8,'rgba(210,225,255,.1)');g.addColorStop(1,'rgba(255,255,255,.4)');disc(x,0,0,r,g);
const a=t*.3+k,l=x.createLinearGradient(C(a)*r,S(a)*r,-C(a)*r,-S(a)*r);['90,220,255','190,130,255','255,140,190','255,220,140','120,255,210'].forEach((c,i)=>l.addColorStop(i/4,`rgba(${c},.8)`));x.strokeStyle=l;x.lineWidth=Math.max(1.2,r*.045);x.beginPath();x.arc(0,0,r*.965,0,T);x.stroke();
x.rotate(-.7);x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.ellipse(0,-r*.7,r*.28,r*.1,0,0,T);x.fill();disc(x,r*.4,-r*.6,r*.05,'rgba(255,255,255,.8)');x.strokeStyle='rgba(255,255,255,.4)';x.lineCap='round';x.lineWidth=r*.05;x.beginPath();x.arc(0,0,r*.8,T*.2,T*.32);x.stroke();x.restore()}
function draw(t){for(const q of B){const y=(1.15-((q.y*1.3+t*q.v)%1.3))*H,r=q.r*W,X=(q.x*.86+.07+.04*S(t*.4+q.k))*W,a=Math.min(1,Math.max(.3,(y/H-.05)/.3));x.globalAlpha=a;bubble(X,y,r,q.k,t)}x.globalAlpha=1}""")
TH['dandelion']=('Dandelions','#1c1540',STARS+"""
let hd,sd,P,Q,L,M;const ph=()=>Math.sqrt(R());
// une graine : tige fine et aigrette en étoile
function seed(g,X,Y,a,l,p,al){g.save();g.translate(X,Y);g.rotate(a);g.strokeStyle=`rgba(255,244,232,${al})`;g.lineWidth=.55;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.lineTo(0,-l);g.stroke();g.lineWidth=.45;for(let i=0;i<11;i++){const u=-1.25+2.5*i/10;g.beginPath();g.moveTo(0,-l);g.quadraticCurveTo(S(u)*p*.5,-l-C(u)*p*.62,S(u)*p,-l-C(u)*p*.72);g.stroke()}g.restore()}
function sprite(w,f){const k=document.createElement('canvas');k.width=k.height=w*D;const g=k.getContext('2d');g.scale(D,D);g.translate(w/2,w/2);f(g);return k}
function init(){b.fillStyle=grad(b,0,H,'#17123c','#3d2468','#9a4583','#f0876f','#ffc987');b.fillRect(0,0,W,H);stars(70,.32);glow(b,W*.3,H*.72,W*1.05,'255,214,150',.75);glow(b,W*.3,H*.72,W*.3,'255,246,215',.95);
for(let i=0;i<16;i++)disc(b,R()*W,H*(.5+.35*R()),W*(.012+.045*R()),`rgba(255,225,190,${.05+.1*R()})`);
const mt=(y,k,a,c)=>{b.fillStyle=c;b.beginPath();b.moveTo(0,H);for(let X=0;X<=W;X+=4)b.lineTo(X,H*y-noise(X/W*1.7,k)*H*a);b.lineTo(W,H);b.fill()};mt(.79,4,.035,'rgba(190,88,112,.8)');mt(.845,1.2,.03,'#7a3a68');mt(.9,7,.025,'#3f2250');
hd=sprite(200,g=>{glow(g,0,0,98,'255,226,205',.3);for(const[n,r,al]of[[46,.52,.45],[60,.74,.6],[74,.96,.85]])for(let i=0;i<n;i++)seed(g,0,0,i/n*T+R()*.1,70*r*(.84+.2*R()),15+5*R(),al*(.65+.35*R()));const q=g.createRadialGradient(-3,-3,0,0,0,10);q.addColorStop(0,'#c98d62');q.addColorStop(1,'#5a3040');disc(g,0,0,9,q)});
sd=sprite(64,g=>{g.scale(1.25,1.25);seed(g,0,15,0,24,15,1);g.fillStyle='#8a5040';g.beginPath();g.ellipse(0,18,1.3,3.6,0,0,T);g.fill()});
P=[[.1,.8,.055,.3],[.5,.77,.07,1.2],[.93,.72,.06,2.1],[.2,.655,.13,3],[.72,.5,.235,4.2]].map(([X,Y,r,k])=>({x:X,y:Y,r,k}));
L=Array.from({length:150},(_,i)=>({x:R()*1.1-.05,h:.035+.1*ph()*R()+(i%9?0:.06),b:(R()-.5)*.1,w:1.2+R()*2.6,k:R()*9,c:['#2b1740','#1d0f30','#120822'][Math.floor(i/50)]}));
M=Array.from({length:22},()=>({x:R(),y:.5+.45*R(),k:R()*9,r:.8+R()*1.3}));Q=Array.from({length:24},(_,i)=>({o:i/24,v:.028+.016*R(),z:.35+.75*R()**2,k:R()*9,y:R()}))}
function draw(t){const wd=S(t*.5)*.6+S(t*.23+1)*.4;
for(const p of P){const s=(wd+.35*S(t*.9+p.k))*p.r*.16,X=(p.x+s)*W,Y=p.y*H+Math.abs(s)*W*.2,r=p.r*W,bx=(p.x-.05*C(p.k))*W;x.strokeStyle=p.r>.1?'#4a2848':'#6b3a5c';x.lineWidth=Math.max(1,r*.055);x.lineCap='round';x.beginPath();x.moveTo(bx,H);x.quadraticCurveTo(bx+(X-bx)*.2,Y+(H-Y)*.45,X,Y);x.stroke();x.save();x.translate(X,Y);x.rotate(s*2.2+p.k);x.globalAlpha=p.r>.1?1:.75;const q=r*200/178;x.drawImage(hd,-q,-q,2*q,2*q);x.restore()}x.globalAlpha=1;
// les graines partent de la grande fleur et montent avec le vent
for(const q of Q){const u=(q.o+t*q.v)%1,X=(.7-u*1.05-.07*S(t*.5+q.k)*u+.16*(q.y-.5))*W,Y=(.5-.13*u-(q.y-.42)*.62*u+.025*S(t*.8+q.k))*H,z=q.z*W*.11;x.save();x.translate(X,Y);x.rotate(-.5+.45*S(t*.7+q.k));x.globalAlpha=Math.min(1,u*9)*Math.min(1,(1-u)*6)*(Y<H*.3?.55:.95);x.drawImage(sd,-z/2,-z/2,z,z);x.restore()}x.globalAlpha=1;
for(const l of L){const X=l.x*W,y=H*(1.005-l.h),d=(l.b+(wd*.03+.012*S(t*1.3+l.k))*(l.h*9))*W;x.fillStyle=l.c;x.beginPath();x.moveTo(X-l.w,H);x.quadraticCurveTo(X-l.w*.4,(y+H)/2,X+d,y);x.quadraticCurveTo(X+l.w*.6,(y+H)/2,X+l.w,H);x.fill()}
x.globalCompositeOperation='lighter';for(const m of M){const a=.5+.5*S(t*.8+m.k);glow(x,(m.x+.03*S(t*.3+m.k))*W,(m.y-.02*S(t*.2+m.k*2))*H,m.r*6,'255,215,150',.45*a)}}""")
TH['hexa']=('Hex Light','#06070c',"""
let r,Z,tl,cl,vg;const hex=(g,q)=>{g.beginPath();for(let i=0;i<6;i++){const a=T*(i/6+1/12);g.lineTo(C(a)*q,S(a)*q)}g.closePath()};
function sprite(w,f){const k=document.createElement('canvas');k.width=k.height=Math.ceil(w*D);const g=k.getContext('2d');g.scale(k.width/w,k.width/w);g.translate(w/2,w/2);f(g);return k}
function init(){b.fillStyle='#06070c';b.fillRect(0,0,W,H);r=W/8.2;const q=r*.95,w=r*2.2;
// la tuile : métal sombre brossé, chaque arête prend la lumière différemment
tl=Array.from({length:4},(_,n)=>sprite(w,g=>{g.fillStyle='#14161f';hex(g,q);g.fill();for(let i=0;i<6;i++){const a=T*(i/6+1/12),e=a+T/6,m=a+T/12,u=(-C(m)*.35-S(m)*.94)*.5+.5;g.fillStyle=`rgb(${14+72*u**1.6},${16+76*u**1.6},${24+92*u**1.6})`;g.beginPath();g.moveTo(C(a)*q,S(a)*q);g.lineTo(C(e)*q,S(e)*q);g.lineTo(C(e)*q*.9,S(e)*q*.9);g.lineTo(C(a)*q*.9,S(a)*q*.9);g.fill()}
hex(g,q*.905);g.clip();g.fillStyle=grad(g,-q,q,'#2b2f3e','#1a1d28','#101219');g.fillRect(-q,-q,2*q,2*q);g.rotate(T*n/8+.3);for(let y=-q*1.5;y<q*1.5;y+=.8){g.fillStyle=`rgba(${R()<.5?'255,255,255':'0,0,0'},${R()*.075})`;g.fillRect(-q*1.5,y,q*3,.8)}}));
cl=['60,140,255','150,80,255','255,70,150','255,140,50','40,215,190'].map(c=>sprite(w,g=>{hex(g,q*.905);g.save();g.clip();const k=g.createRadialGradient(0,-q*.25,0,0,0,q);k.addColorStop(0,`rgba(${c},.95)`);k.addColorStop(1,`rgba(${c},.5)`);g.fillStyle=k;g.fillRect(-q,-q,2*q,2*q);g.restore();g.strokeStyle=`rgba(255,255,255,.35)`;g.lineWidth=.8;hex(g,q*.9);g.stroke()}));
Z=[];const dx=r*Math.sqrt(3),dy=r*1.5;let j=0;for(let y=-dy*.3;y<H+r;y+=dy,j++)for(let X=(j%2)*dx/2-dx*.1;X<W+dx;X+=dx)Z.push({x:X,y,k:R()*T,s:.12+.16*R(),n:Math.floor(R()*4),c:R()});
vg=x.createLinearGradient(0,0,0,H);vg.addColorStop(0,'rgba(4,5,10,.62)');vg.addColorStop(.3,'rgba(4,5,10,.42)');vg.addColorStop(.55,'rgba(4,5,10,0)');vg.addColorStop(1,'rgba(4,5,10,.25)')}
const rgb=['60,140,255','150,80,255','255,70,150','255,140,50','40,215,190'];
function draw(t){const u=t/16,i=Math.floor(u)%5,f=Math.min(1,Math.max(0,(u%1-.7)/.3)),n=(i+1)%5;x.globalCompositeOperation='lighter';
for(const[c,a]of[[rgb[i],1-f],[rgb[n],f]])if(a>0){glow(x,W*(.5+.45*S(t*.21)),H*(.62+.28*C(t*.17)),W*.8,c,.95*a);glow(x,W*(.5+.5*S(t*.15+2)),H*(.5+.4*S(t*.13+1)),W*.6,c,.7*a)}x.globalCompositeOperation='source-over';
const w=r*2.2;for(const z of Z){const o=S(z.x/W*3.2-z.y/H*5+t*.55),h=.5+.5*o,q=w*(.925+.075*h),y=z.y-h*2.5;x.drawImage(tl[z.n],z.x-q/2,y-q/2,q,q);const a=Math.max(0,S(t*z.s*2+z.k)-.55)/.45,e=a*a*(3-2*a)*.85;if(e>.01&&z.c<.6){if(f<1){x.globalAlpha=e*(1-f);x.drawImage(cl[i],z.x-q/2,y-q/2,q,q)}if(f>0){x.globalAlpha=e*f;x.drawImage(cl[n],z.x-q/2,y-q/2,q,q)}x.globalAlpha=1}}
x.fillStyle=vg;x.fillRect(0,0,W,H)}""")
# variante : lumière blanche d'un côté, rouge de l'autre, et des tuiles des deux couleurs
def autre(js,*p):
    for a,z in p:
        assert a in js,a
        js=js.replace(a,z)
    return js
TH['hexa-rouge']=('Hex Red & White',"#0a0607",autre(TH['hexa'][2],("'60,140,255','150,80,255','255,70,150','255,140,50','40,215,190'","'235,240,255','255,28,44'"),
 ("const u=t/16,i=Math.floor(u)%5,f=Math.min(1,Math.max(0,(u%1-.7)/.3)),n=(i+1)%5;",""),
 ("for(const[c,a]of[[rgb[i],1-f],[rgb[n],f]])if(a>0){glow(x,W*(.5+.45*S(t*.21)),H*(.62+.28*C(t*.17)),W*.8,c,.95*a);glow(x,W*(.5+.5*S(t*.15+2)),H*(.5+.4*S(t*.13+1)),W*.6,c,.7*a)}",
  "const v=t*.19;glow(x,W*(.5+.48*S(v)),H*(.6+.27*C(v*.8)),W*.72,rgb[1],1);glow(x,W*(.5-.48*S(v)),H*(.6-.25*C(v*.8)),W*.62,rgb[0],.8);"),
 ("if(f<1){x.globalAlpha=e*(1-f);x.drawImage(cl[i],z.x-q/2,y-q/2,q,q)}if(f>0){x.globalAlpha=e*f;x.drawImage(cl[n],z.x-q/2,y-q/2,q,q)}","x.globalAlpha=e;x.drawImage(cl[z.c<.24?0:1],z.x-q/2,y-q/2,q,q);")))
TH['wen-eta']=('WEN ETA','#05060a',"""
let K;const F=s=>`900 ${s}px -apple-system,"Inter Display",Inter,"Helvetica Neue",sans-serif`,AZ='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789?'.split('');
const toile=(w,h)=>{const k=document.createElement('canvas');k.width=Math.ceil(w*D);k.height=Math.ceil(h*D);const g=k.getContext('2d');g.scale(D,D);return[k,g]};
// une lettre en relief : des tranches empilées vers le bas à droite, puis la face
function lettre(g,c,X,Y,s,a,p,cote,face,ombre){g.font=F(s);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';const f=(k,col)=>{g.save();g.translate(X+k*.55,Y+k);g.rotate(a);g.fillStyle=col;g.fillText(c,0,0);g.restore()};if(ombre){g.shadowColor='rgba(0,0,0,.85)';g.shadowBlur=s*.16*D;g.shadowOffsetX=s*.05*D;g.shadowOffsetY=s*.08*D;f(p,cote(1));g.shadowColor='transparent'}for(let k=p;k>0;k-=.7)f(k,cote(k/p));g.save();g.translate(X,Y);g.rotate(a);g.fillStyle=face(g,s);g.fillText(c,0,0);g.restore()}
const gris=v=>u=>`rgb(${v*(.5-.3*u)},${v*(.55-.32*u)},${v*(.72-.4*u)})`;
function init(){b.fillStyle='#030408';b.fillRect(0,0,W,H);const N=Math.round(330*(H/W)/2.16);for(let i=0;i<N;i++){const s=W*(.13+.13*R()),v=(24+22*R())*(.55+.6*i/N);lettre(b,AZ[Math.floor(R()*AZ.length)],R()*W*1.1-W*.05,R()*H*1.06-H*.03,s,(R()-.5)*2.6,s*.16,gris(v),(g,q)=>grad(g,-q*.5,q*.5,`rgb(${v*1.15},${v*1.22},${v*1.5})`,`rgb(${v*.7},${v*.75},${v*.98})`),1)}
const o=toile(W,H),base=(g,c,X,Y,s,a,p)=>lettre(g,c,X,Y,s,a,p,gris(44),(g,q)=>grad(g,-q*.5,q*.5,'#343a4b','#1d212d'),1);
K=[['W',.215,.475,-.07,0],['E',.535,.462,.06,0],['N',.81,.48,-.04,0],['E',.2,.665,.07,1],['T',.49,.678,-.06,1],['A',.79,.662,.05,1]].map(([c,X,Y,a,m])=>{X*=W;Y*=H;const s=W*(c=='W'?.33:.37),p=s*.15,w=W*1.05,t=m?['255,60,150','255,190,225','120,8,60']:['30,205,255','205,246,255','0,62,120'];base(b,c,X,Y,s,a,p);return{c,X,Y,s,a,p,w,t}});o[1].drawImage(bg,0,0,W,H);
K=K.map(({c,X,Y,s,a,p,w,t})=>{
// la lettre allumée
const[on,g]=toile(w,w);g.translate(w/2-X,w/2-Y);lettre(g,c,X,Y,s,a,p,u=>`rgb(${t[2].split(',').map((q,i)=>q*u+t[0].split(',')[i]*.75*(1-u))})`,(g,q)=>grad(g,-q*.5,q*.5,`rgb(${t[1]})`,`rgb(${t[0]})`),0);
// le tas de lettres, éclairé par elle
const[li,h]=toile(w,w);h.translate(w/2-X,w/2-Y);h.filter='none';h.drawImage(o[0],0,0,W,H);h.globalCompositeOperation='lighter';for(let i=0;i<2;i++)h.drawImage(o[0],0,0,W,H);h.globalCompositeOperation='multiply';h.fillStyle=`rgb(${t[0]})`;h.fillRect(X-w/2,Y-w/2,w,w);h.globalCompositeOperation='destination-in';const q=h.createRadialGradient(X,Y,s*.1,X,Y,w/2);q.addColorStop(0,'#000');q.addColorStop(.45,'rgba(0,0,0,.42)');q.addColorStop(1,'rgba(0,0,0,0)');h.fillStyle=q;h.fillRect(X-w/2,Y-w/2,w,w);return{X,Y,w,s,on,li,rgb:t[0]}});
b.fillStyle=grad(b,0,H,'rgba(3,4,8,.7)','rgba(3,4,8,.45)','rgba(3,4,8,0)','rgba(3,4,8,0)','rgba(3,4,8,.35)');b.fillRect(0,0,W,H)}
// W-E-N puis E-T-A s'allument une à une, restent, puis s'éteignent ensemble
function draw(t){const q=t%14,e=K.map((l,i)=>{const d=1+i*.65+(i>2?.5:0),u=Math.min(1,Math.max(0,(q-d)/.55)),v=Math.min(1,Math.max(0,(12.8-q)/1.3));return u*u*(3-2*u)*v*v*(3-2*v)*(.93+.07*S(t*1.7+i))});
x.globalCompositeOperation='lighter';K.forEach((l,i)=>{if(e[i]<.01)return;x.globalAlpha=e[i];x.drawImage(l.li,l.X-l.w/2,l.Y-l.w/2,l.w,l.w);x.globalAlpha=1;glow(x,l.X,l.Y,l.s*1.15,l.rgb,.17*e[i])});x.globalCompositeOperation='source-over';K.forEach((l,i)=>{if(e[i]<.01)return;x.globalAlpha=e[i];x.drawImage(l.on,l.X-l.w/2,l.Y-l.w/2,l.w,l.w)});x.globalAlpha=1}""")
for k,(name,col,js) in TH.items(): open(f'lockhtml/{k}.html','w').write(BASE%dict(name=name,col=col,js=js.strip()))
