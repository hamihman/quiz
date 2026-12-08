{
// ===== WORLD RUN 3D v2: terrain, road, 9 game worlds, a hero who travels on foot / bike / bus / car / train / helicopter / plane =====
const T = window.THREE;
const W3D = window.W3D = {ok:false};
if(T){
const PTS = [[90,478],[250,395],[425,470],[595,392],[770,468],[905,318],[728,196],[520,150],[300,118]].map(([x,y])=>new T.Vector3((x-500)/6.5, 0, (y-300)/6.5));
const NAMES = ["SPAWN VILLAGE","NEON CITY","KART CIRCUIT","PIRATE COVE","DESERT OUTPOST","FROZEN PEAK","SKY CASTLE","SPACE STATION","CHAMPION ARENA"];
const SKY = [[0x3a8ee6,0xcfeeff],[0x07041a,0x3b1d6e],[0x2f86ff,0xd8f3ff],[0x1fa2e0,0xc8f4ff],[0xe8762c,0xffe2a8],[0x6d8fd6,0xf0f6ff],[0x7c5cff,0xffd9f3],[0x000006,0x1b1640],[0x2a0f4a,0xff9a4d]];
const NIGHT = [0,1,0,0,0,0,.2,1,.6];
const GROUND = [0x5cb85c,0x2b2552,0x58b84f,0xe8c77a,0xd9a35c,0xf1f6ff,0x86d9b4,0x5b6170,0x6b4a1b];
const AMP = [1.2,.25,.9,1,1.8,4,1.2,.8,.7], BASE = [0,0,0,-2.8,0,0,0,0,0];
const STEP = 150, GOAL = 1200;
const mats = {};
const M = (c, e) => { const k = c+"_"+(e||0); return mats[k] || (mats[k] = new T.MeshStandardMaterial({color:c, flatShading:true, roughness:.8, metalness:0, emissive:e?c:0x000000, emissiveIntensity:e||0})); };
const mesh = (g, c, x=0, y=0, z=0, e) => { const m = new T.Mesh(g, M(c,e)); m.position.set(x,y,z); m.castShadow = true; m.receiveShadow = true; return m; };
const box = (w,h,d,c,x,y,z,e) => mesh(new T.BoxGeometry(w,h,d), c, x, y+h/2, z, e);
const cyl = (rt,rb,h,c,x,y,z,s=10) => mesh(new T.CylinderGeometry(rt,rb,h,s), c, x, y+h/2, z);
const cone = (r,h,c,x,y,z,s=8) => mesh(new T.ConeGeometry(r,h,s), c, x, y+h/2, z);
const sph = (r,c,x,y,z,e) => mesh(new T.SphereGeometry(r,12,10), c, x, y, z, e);
const ss = (a,b,x) => { const t = Math.max(0, Math.min(1, (x-a)/(b-a))); return t*t*(3-2*t); };
let R, scene, cam, sun, sky, stars, curve, nodeT, road = [], hero, P, V = {}, clock, raf, host, anim = [], sparks = [], st;

// ---------- sound: WebAudio synth ----------
const S = {ctx:null, on:true, loops:[]};
try{ S.on = localStorage.getItem("run_mute")!=="1"; }catch(e){}
function ac(){ if(!S.ctx){ try{ S.ctx = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } if(S.ctx && S.ctx.state==="suspended") S.ctx.resume(); return S.on ? S.ctx : null; }
function tone(f,d,type="sine",g=.15,t0=0,f2){ const c=ac(); if(!c) return; const o=c.createOscillator(), a=c.createGain(), t=c.currentTime+t0; o.type=type; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d); a.gain.setValueAtTime(g,t); a.gain.exponentialRampToValueAtTime(.001,t+d); o.connect(a); a.connect(c.destination); o.start(t); o.stop(t+d+.02); }
function nbuf(c, d){ const b=c.createBuffer(1, Math.max(1,c.sampleRate*d), c.sampleRate), ch=b.getChannelData(0); for(let i=0;i<ch.length;i++) ch[i]=Math.random()*2-1; return b; }
function noise(d,g=.12,freq=900,q=1,t0=0){ const c=ac(); if(!c) return; const n=c.createBufferSource(); n.buffer=nbuf(c,d); const f=c.createBiquadFilter(); f.type="bandpass"; f.frequency.value=freq; f.Q.value=q; const a=c.createGain(), t=c.currentTime+t0; a.gain.setValueAtTime(g,t); a.gain.exponentialRampToValueAtTime(.001,t+d); n.connect(f); f.connect(a); a.connect(c.destination); n.start(t); }
function loop(kind){ // engine-like sound that runs during a trip
  const c=ac(); if(!c) return; const g=c.createGain(); g.gain.value=0; g.connect(c.destination); const nodes=[];
  const osc=(type,f,gain)=>{ const o=c.createOscillator(); o.type=type; o.frequency.value=f; const a=c.createGain(); a.gain.value=gain; const lp=c.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=700; o.connect(lp); lp.connect(a); a.connect(g); o.start(); nodes.push(o); return o; };
  const nz=(freq,gain,lfo)=>{ const n=c.createBufferSource(); n.buffer=nbuf(c,1); n.loop=true; const f=c.createBiquadFilter(); f.type="bandpass"; f.frequency.value=freq; f.Q.value=.7; const a=c.createGain(); a.gain.value=gain; n.connect(f); f.connect(a); a.connect(g); n.start(); nodes.push(n);
    if(lfo){ const l=c.createOscillator(); l.frequency.value=lfo; const lg=c.createGain(); lg.gain.value=gain; l.connect(lg); lg.connect(a.gain); l.start(); nodes.push(l); } };
  let pitch=null;
  if(kind==="skate"){ nz(900,.5); nz(220,.4,9); }
  if(kind==="cart"){ nz(1800,.25,7); nz(400,.35,11); }
  if(kind==="kart"){ pitch=osc("sawtooth",110,.6); osc("square",220,.1); }
  if(kind==="truck"){ pitch=osc("sawtooth",42,.8); osc("square",84,.25); nz(120,.3,6); }
  if(kind==="dragon"){ nz(200,.25); }
  if(kind==="ufo"){ const o=osc("sine",620,.5); const l=c.createOscillator(); l.frequency.value=6; const lg=c.createGain(); lg.gain.value=70; l.connect(lg); lg.connect(o.frequency); l.start(); nodes.push(l); pitch=o; }
  g.gain.linearRampToValueAtTime(.1, c.currentTime+.3);
  S.loops.push({g,nodes,pitch,base:pitch?pitch.frequency.value:0});
}
const SND = {
  step(){ noise(.07,.2,450+Math.random()*250,1.5); },
  good(){ [523,659,784,1047].forEach((f,i)=>tone(f,.25,"triangle",.12,i*.07)); },
  bad(){ SND.trombone(); },
  arrive(){ tone(880,.5,"sine",.12); tone(1320,.7,"sine",.1,.12); },
  // original meme-style sound effects (synthesised, no samples)
  slide(f1,f2,d,g=.12,t0=0){ tone(f1,d,"sine",g,t0,f2); },
  airhorn(t0=0){ [0,.32,.64].forEach(d=>{ [440,554,659].forEach(f=>tone(f,.28,"sawtooth",.05,t0+d,f*.97)); }); },
  boom(){ tone(110,1.1,"sine",.5,0,38); noise(.25,.25,120,.7); },
  trombone(){ [[392,370],[370,349],[349,330],[330,262]].forEach(([a,b],i)=>tone(a,i<3?.38:1,"sawtooth",.07,i*.42,b)); },
  boing(){ const c=ac(); if(!c) return; const o=c.createOscillator(), g=c.createGain(), l=c.createOscillator(), lg=c.createGain(), t=c.currentTime; o.type="triangle"; o.frequency.setValueAtTime(180,t); o.frequency.exponentialRampToValueAtTime(520,t+.5); l.frequency.value=14; lg.gain.value=60; l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(.18,t); g.gain.exponentialRampToValueAtTime(.001,t+.6); o.connect(g); g.connect(c.destination); o.start(t); l.start(t); o.stop(t+.62); l.stop(t+.62); },
  world(i){
    const W = [
      ()=>{ SND.boing(); tone(660,.15,"square",.05,.55); tone(990,.25,"square",.05,.65); },                                   // Spawn Village: boing + tiny level-up
      ()=>{ SND.airhorn(); },                                                                                                   // Neon City: air horn x3
      ()=>{ [0,.35,.7].forEach(d=>tone(440,.18,"square",.08,d)); tone(880,.6,"square",.09,1.05); SND.slide(200,1200,.5,.08,1.3); }, // Kart: 3-2-1-GO + zoom
      ()=>{ tone(1046,.9,"sine",.12); tone(1568,.9,"sine",.06,.02); SND.slide(500,1500,.35,.1,.5); SND.slide(1500,400,.35,.1,.85); }, // Pirate: ship bell + slide whistle
      ()=>{ [[659,.0],[880,.25],[659,.5],[587,.75],[659,1]].forEach(([f,d])=>tone(f,.3,"triangle",.09,d,f*1.02)); },             // Desert: western whistle
      ()=>{ [1568,2093,2637,3136].forEach((f,k)=>tone(f,.5,"sine",.07,k*.08)); noise(.7,.12,300,.5,.35); },                   // Frozen: sparkle + brrr
      ()=>{ [523,659,784,1047,1319,1568].forEach((f,k)=>tone(f,.9,"sine",.05,k*.06)); [523,659,784].forEach(f=>tone(f,1.6,"triangle",.04,.4)); }, // Sky Castle: harp + choir
      ()=>{ [0,.18,.36].forEach(d=>tone(1800,.16,"square",.06,d,200)); const c=ac(); if(c){ const o=c.createOscillator(), g=c.createGain(), l=c.createOscillator(), lg=c.createGain(), t=c.currentTime+.6; o.frequency.value=700; l.frequency.value=6; lg.gain.value=90; l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(.1,t); g.gain.exponentialRampToValueAtTime(.001,t+1.3); o.connect(g); g.connect(c.destination); o.start(t); l.start(t); o.stop(t+1.32); l.stop(t+1.32); } }, // Space: pew pew + theremin
      ()=>{ noise(2.2,.16,900,.4); SND.airhorn(.2); [523,659,784,1047].forEach((f,k)=>tone(f,.5,"triangle",.1,1.2+k*.12)); },     // Arena: crowd + air horn + fanfare
    ];
    (W[i] || SND.arrive)();
  },
  start(m){
    if(m==="skate"){ noise(.08,.25,1200,2); noise(.08,.2,900,2,.12); }
    if(m==="cart"){ tone(1700,.15,"sine",.06); tone(1900,.15,"sine",.06,.2); }
    if(m==="kart"){ tone(110,.7,"sawtooth",.1,0,330); }
    if(m==="truck"){ tone(165,.6,"square",.07); tone(208,.6,"square",.06); }
    if(m==="dragon"){ tone(140,1,"sawtooth",.12,0,55); noise(1,.12,300,.6); }
    if(m==="ufo"){ tone(300,1.2,"sine",.1,0,1400); tone(1400,1.2,"sine",.06,.4,300); }
    if(m!=="walk") loop(m);
  },
  speed(v){ S.loops.forEach(l=>{ if(l.pitch) l.pitch.frequency.value = l.base*(1+v*.9); }); },
  stop(){ const c=S.ctx; S.loops.forEach(l=>{ try{ l.g.gain.linearRampToValueAtTime(0,c.currentTime+.3); l.nodes.forEach(n=>n.stop(c.currentTime+.35)); }catch(e){} }); S.loops=[]; },
  flap(){ noise(.18,.22,260,.8); },
  win(){ [523,659,784,1047,1319].forEach((f,i)=>tone(f,.5,"triangle",.12,i*.12)); for(let i=0;i<8;i++) noise(.35,.14,1400,.7,.4+i*.22); },
};
SND.loopStop = SND.stop;
W3D.snd = SND;
W3D.toggleSound = () => { S.on=!S.on; try{ localStorage.setItem("run_mute", S.on?"0":"1"); }catch(e){} if(!S.on) SND.stop(); return S.on; };
W3D.unlock = () => ac();

// ---------- terrain helpers ----------
function dRoad(x,z){ let m=1e9; for(const p of road){ const d=(p.x-x)**2+(p.z-z)**2; if(d<m) m=d; } return Math.sqrt(m); }
function weights(x,z){ const w=PTS.map(p=>1/(((p.x-x)**2+(p.z-z)**2)/120+1)**3); const s=w.reduce((a,b)=>a+b,0); return w.map(v=>v/s); }
function height(x,z, dr){
  const w = weights(x,z); let amp=0, base=0, dn=1e9;
  w.forEach((v,i)=>{ amp+=v*AMP[i]; base+=v*BASE[i]; dn=Math.min(dn, Math.hypot(PTS[i].x-x, PTS[i].z-z)); });
  const n = Math.sin(x*.16)*Math.cos(z*.14) + Math.sin(x*.05+z*.07)*1.6 + Math.sin(x*.33+1)*Math.sin(z*.29)*.45 + .8;
  const flat = ss(3.2, 10, dr===undefined ? dRoad(x,z) : dr) * ss(7.5, 12, dn);
  return flat*(Math.max(0,n)*amp + base);
}
function rnd(seed){ return () => { seed=(seed*16807)%2147483647; return seed/2147483647; }; }

// ---------- world landmarks (original designs) ----------
function zone(i, g){
  const a = [], add = (...m) => m.forEach(x=>g.add(x)), L = -7, Rt = 7;
  switch(i){
  case 0:
    [[L,-2.5,0xf2d7a1,0xd9534f],[L+.5,3.5,0xe9c58b,0xc0392b],[Rt,1,0xf5e6c8,0x2563eb],[Rt+.5,-4.5,0xfde2c4,0x16a34a]].forEach(([x,z,w,r])=>{ add(box(3,2.6,3,w,x,0,z), cone(2.6,1.9,r,x,2.6,z,4), box(.8,1.3,.1,0x7a4a2a,x,0,z+1.52), box(.7,.7,.1,0x7fd3ff,x+.8,1.3,z+1.52,.2)); });
    add(cyl(.9,1,.9,0x9ca3af,0,0,-7.5), cyl(.08,.08,1.6,0x7a4a2a,-.6,.9,-7.5), cyl(.08,.08,1.6,0x7a4a2a,.6,.9,-7.5), cone(1.1,.8,0xc0392b,0,2.4,-7.5,4));
    break;
  case 1:
    [[L,-3,7],[L-1.5,2.5,11],[L+.5,6.5,6],[Rt,-4,9],[Rt+1.5,1.5,13],[Rt-.5,6.5,7]].forEach(([x,z,h],k)=>{
      add(box(2.6,h,2.6,k%2?0x2a1f5c:0x1d1747,x,0,z));
      for(let r=1;r<h-.5;r+=1.2){ const w=box(2.66,.22,2.66,(r+k)%2?0xff4fa3:0x38bdf8,x,r,z,.9); add(w); }
      if(k===4){ const sign=box(.15,1.6,3,0xfacc15,x-1.4,h-3,z,1); add(sign); a.push(t=>{ sign.material.emissiveIntensity = Math.sin(t*6)>-.3?1:.15; }); }
    });
    a.push(t=>{ M(0xff4fa3,.9).emissiveIntensity = .55+.45*Math.abs(Math.sin(t*1.7)); M(0x38bdf8,.9).emissiveIntensity = .55+.45*Math.abs(Math.cos(t*1.3)); });
    break;
  case 2: {
    const tr = new T.Mesh(new T.TorusGeometry(7,1,6,40), M(0x374151)); tr.rotation.x=Math.PI/2; tr.scale.set(1,.65,1); tr.position.y=.08; tr.receiveShadow=true; add(tr);
    const tr2 = new T.Mesh(new T.TorusGeometry(7.95,.12,4,60), M(0xffffff)); tr2.rotation.x=Math.PI/2; tr2.scale.set(1,.69,1); tr2.position.y=.12; add(tr2);
    const fl = new T.Group(); fl.position.set(Rt+2,0,-6); fl.add(cyl(.12,.12,4.5,0xe5e7eb,0,0,0));
    const cv=document.createElement("canvas"); cv.width=cv.height=64; const cx=cv.getContext("2d"); for(let r=0;r<4;r++) for(let c=0;c<4;c++){ cx.fillStyle=(r+c)%2?"#111":"#fff"; cx.fillRect(c*16,r*16,16,16); }
    const fg = new T.Mesh(new T.PlaneGeometry(2.2,1.5,8,1), new T.MeshStandardMaterial({map:new T.CanvasTexture(cv), side:T.DoubleSide})); fg.position.set(1.1,3.7,0); fl.add(fg); add(fl);
    const fp = fg.geometry.attributes.position, fx0 = Float32Array.from(fp.array);
    a.push(t=>{ for(let k=0;k<fp.count;k++){ fp.array[k*3+2] = Math.sin(t*5 + fx0[k*3]*2.5)*.18*(fx0[k*3]+1.1)/2.2; } fp.needsUpdate=true; });
    add(box(10,.6,1.2,0x9ca3af,L-3,0,0), box(10,.5,1.2,0x6b7280,L-3.6,.6,0)); // grandstand
    [0xef4444,0x22c55e].forEach((col,j)=>{ const k=new T.Group(); k.add(box(1.7,.45,1.1,col,0,.18,0), box(.6,.4,.6,0x111827,-.2,.6,0)); [[-.6,.55],[.6,.55],[-.6,-.55],[.6,-.55]].forEach(([x,z])=>{ const w=cyl(.28,.28,.25,0x111111,x,.28,z); w.rotation.x=Math.PI/2; w.position.y=.28; k.add(w); }); add(k); a.push(t=>{ const u=t*(.8+j*.15)+j*2; k.position.set(Math.cos(u)*7,0,Math.sin(u)*4.6); k.rotation.y=-u; }); });
    break; }
  case 3: {
    add(cyl(.3,.45,4.5,0x8b5a2b,L,0,1));
    for(let k=0;k<6;k++){ const lf=cone(.5,3,0x2fa84f,0,0,0,4); lf.scale.set(1,1,.35); lf.rotation.z=Math.PI/2.4; const p=new T.Group(); p.position.set(L,4.4,1); p.rotation.y=k*1.05; lf.position.set(1.3,0,0); p.add(lf); add(p); }
    const sh = new T.Group(); sh.position.set(Rt+4,-.3,0);
    sh.add(box(5,1.2,1.8,0x7a4a2a,0,-.3,0), box(1.4,.9,1.8,0x5b3a1e,-2,.9,0), cyl(.12,.12,5,0x5b3a1e,.3,.9,0));
    const sail = new T.Mesh(new T.PlaneGeometry(2.6,2.8,4,4), new T.MeshStandardMaterial({color:0xf8fafc, side:T.DoubleSide, flatShading:true})); sail.position.set(.3,3.6,0); sail.rotation.y=Math.PI/2; sail.castShadow=true; sh.add(sail);
    sh.add(box(.9,.55,.05,0x111111,.3,5.6,0)); add(sh);
    add(box(1,.7,.8,0x92400e,L+2,0,-3), box(1.05,.15,.85,0xfacc15,L+2,.5,-3,.3));
    a.push(t=>{ sh.position.y = -.3+Math.sin(t*1.6)*.22; sh.rotation.z = Math.sin(t*1.3)*.06; sh.rotation.x = Math.sin(t*.9)*.04; });
    break; }
  case 4:
    add(cyl(3.5,4.6,5,0xc2410c,L-2,0,-2,7), cyl(2.6,3.3,3,0xea580c,L-1,0,4.5,7));
    [[Rt,-3],[Rt+2,2],[Rt-.5,5.5]].forEach(([x,z])=>{ add(cyl(.45,.5,3.2,0x2f8f46,x,0,z), cyl(.3,.3,1.3,0x2f8f46,x+.75,1.3,z), cyl(.3,.3,1.1,0x2f8f46,x-.75,1.7,z)); });
    add(box(3,2,2.4,0xb07a45,Rt+1,0,-7.5), box(3.4,.3,2.8,0x7a4a2a,Rt+1,2,-7.5), box(.8,1.2,.1,0x3b2412,Rt+1,0,-6.25));
    { const tw=new T.Group(); tw.position.set(L+1,0,-7); for(let k=0;k<3;k++){ const s=sph(.45,0xc8a26a,0,.45,0); tw.add(s); } add(tw); a.push((t,dt)=>{ tw.position.x = L+1 + ((t*2)%14) - 7; tw.rotation.y += dt*4; }); }
    break;
  case 5: {
    add(cone(4.2,9,0x7c93c9,L-1,0,-1,7), cone(1.7,3,0xf8fafc,L-1,6,-1,7), cone(3.6,7,0x5f79b5,Rt+1,0,2,7), cone(1.5,2.4,0xf8fafc,Rt+1,4.6,2,7), cone(2.6,4.5,0x93a9d8,L+1,0,6.5,7));
    [[Rt-1,-4],[L+3,-6],[Rt+3,6]].forEach(([x,z])=>{ add(sph(.9,0xffffff,x,.8,z), sph(.65,0xffffff,x,2,z), sph(.42,0xffffff,x,2.9,z), cone(.12,.5,0xf97316,x,2.85,z+.45,6)); });
    const n=260, pos=new Float32Array(n*3); for(let k=0;k<n;k++){ pos[k*3]=(Math.random()-.5)*26; pos[k*3+1]=Math.random()*14; pos[k*3+2]=(Math.random()-.5)*26; }
    const pg=new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(pos,3));
    add(new T.Points(pg, new T.PointsMaterial({color:0xffffff, size:.2})));
    a.push((t,dt)=>{ for(let k=0;k<n;k++){ pos[k*3+1]-=dt*1.6; pos[k*3]+=Math.sin(t+k)*dt*.3; if(pos[k*3+1]<0) pos[k*3+1]=14; } pg.attributes.position.needsUpdate=true; });
    break; }
  case 6: {
    const c = new T.Group(); c.position.set(Rt+2,3,0);
    const isl = cone(5,5,0x8b6b4a,0,0,0,8); isl.rotation.x=Math.PI; isl.position.y=-2.6; c.add(isl, cyl(5,5,.7,0x6ee7b7,0,-.7,0,14));
    c.add(box(4,3.2,3,0xddd6fe,0,0,0)); [[-2.2,-1.6],[2.2,-1.6],[-2.2,1.6],[2.2,1.6]].forEach(([x,z])=>{ c.add(cyl(.75,.75,4.8,0xc4b5fd,x,0,z), cone(1.05,1.8,0x7c3aed,x,4.8,z)); });
    c.add(cyl(.05,.05,1.6,0xffffff,2.2,6.5,1.6), box(.9,.55,.05,0xfacc15,2.65,7.5,1.6));
    for(let k=0;k<4;k++){ const ch=box(.12,.12,.12,0xe5e7eb,0,0,0); ch.scale.set(1,18,1); ch.position.set(-3+k*2,-6,0); c.add(ch); }
    add(c); a.push(t=>{ c.position.y = 3+Math.sin(t*1.1)*.6; c.rotation.y = Math.sin(t*.3)*.1; });
    break; }
  case 7: {
    const pl = sph(3.2,0xf97316,L-2,7,-3); add(pl);
    const ring = new T.Mesh(new T.TorusGeometry(5,.28,6,48), M(0xfdba74)); ring.position.copy(pl.position); ring.rotation.x=1.2; add(ring);
    const st2 = new T.Group(); st2.position.set(Rt+1,0,0); st2.add(cyl(.45,.6,5.5,0x94a3b8,0,0,0), box(6,.6,1.1,0xcbd5e1,0,3.8,0), box(1.4,.9,1.8,0x38bdf8,-3.3,3.7,0,.5), box(1.4,.9,1.8,0x38bdf8,3.3,3.7,0,.5), sph(1.1,0xe2e8f0,0,5.8,0));
    const bl = sph(.25,0xef4444,0,7.1,0,1); st2.add(bl); add(st2);
    [[L+2,4],[Rt-2,-6],[L,7]].forEach(([x,z])=>{ const cr=new T.Mesh(new T.TorusGeometry(1.4,.35,5,12), M(0x4b5563)); cr.rotation.x=Math.PI/2; cr.position.set(x,.1,z); cr.receiveShadow=true; add(cr); });
    a.push(t=>{ ring.rotation.z=t*.3; st2.rotation.y=t*.25; bl.material.emissiveIntensity=(Math.sin(t*5)>0)?1:.1; });
    break; }
  case 8: {
    const ar = new T.Mesh(new T.CylinderGeometry(10,10.5,3.5,28,1,true,Math.PI*.22,Math.PI*1.56), new T.MeshStandardMaterial({color:0xb45309, flatShading:true, side:T.DoubleSide}));
    ar.position.y=1.75; ar.castShadow=ar.receiveShadow=true; add(ar);
    for(let k=0;k<14;k++){ const an=Math.PI*.25+k*(Math.PI*1.5/13); add(cyl(.35,.35,4.2,0xfde68a, Math.cos(an)*10.6, 0, Math.sin(an)*10.6)); }
    const tro = new T.Group(); tro.position.set(0,0,-5); tro.add(cyl(1.1,1.3,.7,0x78350f,0,0,0), cyl(.25,.25,1.3,0xfacc15,0,.7,0), cyl(1.3,.5,1.8,0xfacc15,0,2,0,12)); tro.children.forEach(m=>{ if(m.material===M(0xfacc15)) m.material = new T.MeshStandardMaterial({color:0xfacc15, metalness:.8, roughness:.25, flatShading:true}); }); add(tro);
    a.push(t=>{ tro.rotation.y=t*.8; });
    break; }
  }
  return a;
}

// ---------- hero + vehicles ----------
function limb(len, r1, r2, c){ const g = new T.CylinderGeometry(r1, r2, len, 8); g.translate(0, -len/2, 0); const m = new T.Mesh(g, M(c)); m.castShadow = true; return m; }
function makeHero(){
  // jointed low-poly character: hips > torso > head, shoulders > elbows, hips > knees
  const h = new T.Group(), p = {};
  const G = (parent, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  p.root = G(h, 0, 0, 0);
  p.hips = G(p.root, 0, 1.08, 0);
  p.torso = G(p.hips, 0, 0, 0);
  p.torso.add(box(.82,.95,.5,0xff8a3d,0,.05,0), box(.86,.22,.54,0xe0702a,0,.05,0), box(.6,.62,.28,0x7c3aed,0,.18,-.38)); // hoodie, belt, backpack
  p.head = G(p.torso, 0, 1.05, 0);
  p.head.add(sph(.36,0xffd7a8,0,.32,0), box(.74,.16,.74,0xff4fa3,0,.58,0), box(.46,.06,.36,0xff4fa3,0,.6,.46), box(.62,.14,.4,0x4a2c1a,0,.5,-.12));
  p.eyes = [-.13,.13].map(x => { const e = sph(.055,0x111111,x,.36,.32); p.head.add(e); return e; });
  p.head.add(box(.16,.04,.04,0x9a3412,0,.2,.34));
  const arm = sd => { const s = G(p.torso, sd*.52, .82, 0); s.add(sph(.15,0xff8a3d,0,0,0)); s.add(limb(.46,.12,.11,0xff8a3d)); const e = G(s, 0, -.46, 0); e.add(limb(.42,.1,.09,0xffd7a8), sph(.11,0xffd7a8,0,-.46,0)); return [s, e]; };
  const leg = sd => { const t = G(p.hips, sd*.2, 0, 0); t.add(limb(.5,.15,.13,0x1e3a8a)); const k = G(t, 0, -.5, 0); k.add(limb(.46,.12,.1,0x1e3a8a), box(.24,.13,.42,0xf8fafc,0,-.53,.07)); return [t, k]; };
  [p.sL, p.eL] = arm(-1); [p.sR, p.eR] = arm(1); [p.tL, p.kL] = leg(-1); [p.tR, p.kR] = leg(1);
  return [h, p];
}
const ang = (o, axis, v, k) => { o.rotation[axis] += (v - o.rotation[axis]) * k; };
function animHero(mode, t, dt){
  const k = 1 - Math.exp(-dt*14), ph = st.phase, s = Math.sin(ph);
  const tgt = {tL:0,tR:0,kL:.05,kR:.05,sL:.05,sR:.05,eL:-.15,eR:-.15,szL:.08,szR:-.08,lean:0,twist:0,hy:0,hx:0,bob:0,root:0};
  if(mode==="walk"){
    Object.assign(tgt, {tL:-s*.75, tR:s*.75, kL:.15+Math.max(0,Math.sin(ph+1.2))*1.1, kR:.15+Math.max(0,Math.sin(ph+1.2+Math.PI))*1.1,
      sL:s*.65, sR:-s*.65, eL:-.45-Math.max(0,-s)*.45, eR:-.45-Math.max(0,s)*.45, lean:.14, twist:s*.12, hy:-s*.08, bob:Math.abs(Math.cos(ph))*.09});
  } else if(mode==="skate"){ // surfer stance, arms out
    Object.assign(tgt, {tL:-.25, tR:.25, kL:.5, kR:.5, sL:-.2, sR:.2, szL:1.2+s*.15, szR:-1.2+s*.15, eL:-.2, eR:-.2, lean:.15, twist:.5, hy:-.4, bob:-.12});
  } else if(mode==="cart" || mode==="ufo"){ // sitting, legs forward, cheering
    Object.assign(tgt, {tL:-1.5, tR:-1.5, kL:.25, kR:.25, sL:-2.6+Math.sin(t*10)*.25, sR:-2.6-Math.sin(t*10)*.25, szL:.3, szR:-.3, eL:-.3, eR:-.3, hx:-.2, bob:-.45});
  } else if(mode==="kart"){ // seated, hands on the wheel
    Object.assign(tgt, {tL:-1.45, tR:-1.45, kL:1.3, kR:1.3, sL:-1.1, sR:-1.1, eL:-.5, eR:-.5, szL:.15, szR:-.15, lean:-.1, twist:Math.sin(t*3)*.08, bob:-.45});
  } else if(mode==="truck"){ // roof surfing
    Object.assign(tgt, {tL:-.3, tR:.3, kL:.55, kR:.55, szL:1.3+Math.sin(t*4)*.2, szR:-1.3+Math.sin(t*4)*.2, sL:-.3, sR:-.3, lean:.2, twist:.6, bob:-.1});
  } else if(mode==="dragon"){ // riding
    Object.assign(tgt, {tL:-1.2, tR:-1.2, kL:1.5, kR:1.5, sL:-1.3, sR:-2.8+Math.sin(t*12)*.3, eL:-.4, eR:-.2, szL:.2, szR:-.4, lean:.25, bob:-.45});
  } else { // idle: breathe, look around, blink
    Object.assign(tgt, {sL:.05+Math.sin(t*2)*.03, sR:.05+Math.sin(t*2+.5)*.03, hy:Math.sin(t*.6)*.45*(Math.sin(t*.23)>0?1:.2), hx:Math.sin(t*.9)*.05});
  }
  if(st.wave>0 && (!mode || mode==="walk")){ st.wave -= dt; Object.assign(tgt, {sR:-2.7, szR:-.3+Math.sin(t*14)*.35, eR:-.4, hy:.25}); }
  if(st.sad>0){ st.sad -= dt; Object.assign(tgt, {hx:.55, sL:.15, sR:.15, szL:.45, szR:-.45, eL:-1.1, eR:-1.1, lean:.12}); }
  if(st.cheer>0){ st.cheer -= dt; const j = Math.abs(Math.sin(st.cheer*Math.PI*1.6));
    Object.assign(tgt, {sL:-2.8+Math.sin(t*15)*.2, sR:-2.8-Math.sin(t*15)*.2, szL:.35, szR:-.35, eL:-.2, eR:-.2, tL:-j*.6, tR:-j*.6, kL:j*1.2, kR:j*1.2, hx:-.25, root:j*.7}); }
  ang(P.tL,"x",tgt.tL,k); ang(P.tR,"x",tgt.tR,k); ang(P.kL,"x",tgt.kL,k); ang(P.kR,"x",tgt.kR,k);
  ang(P.sL,"x",tgt.sL,k); ang(P.sR,"x",tgt.sR,k); ang(P.sL,"z",-tgt.szL,k); ang(P.sR,"z",-tgt.szR,k); ang(P.eL,"x",tgt.eL,k); ang(P.eR,"x",tgt.eR,k);
  ang(P.torso,"x",tgt.lean,k); ang(P.torso,"y",tgt.twist,k); ang(P.head,"y",tgt.hy,k); ang(P.head,"x",tgt.hx,k);
  P.torso.scale.y = 1 + Math.sin(t*2.2)*.015;
  P.hips.position.y = 1.08 + tgt.bob; P.root.position.y += (tgt.root - P.root.position.y)*k*1.5;
  P.eyes.forEach(e => e.scale.y = (t % 3.4) < .13 ? .15 : 1);
}
W3D.react = ok => { if(!st) return; if(ok){ st.cheer = 1.3; st.sad = 0; } else { st.sad = 1.8; st.cheer = 0; } };
function wheel(r,x,y,z,c=0x111111){ const w=cyl(r,r,.3,c,0,0,0,14); w.rotation.z=Math.PI/2; w.position.set(x,y,z); return w; }
function makeVehicles(){
  const g = {}, add = (grp, ...m) => m.forEach(x => grp.add(x));
  // skateboard
  g.skate = new T.Group(); add(g.skate, box(.75,.08,1.9,0x7c3aed,0,.22,0), box(.77,.02,1.4,0x111111,0,.3,0));
  [[-.28,.6],[.28,.6],[-.28,-.6],[.28,-.6]].forEach(([x,z])=>g.skate.add(wheel(.11,x,.11,z,0xfacc15)));
  // shopping cart
  g.cart = new T.Group(); add(g.cart, box(1.3,.08,1.8,0xcbd5e1,0,.45,0));
  for(let k=0;k<=4;k++){ add(g.cart, box(.04,.9,.04,0xe2e8f0,-.65,.5,-.9+k*.45), box(.04,.9,.04,0xe2e8f0,.65,.5,-.9+k*.45)); }
  for(let k=0;k<=3;k++){ add(g.cart, box(.04,.9,.04,0xe2e8f0,-.65+k*.43,.5,.9), box(.04,.9,.04,0xe2e8f0,-.65+k*.43,.5,-.9)); }
  add(g.cart, box(1.34,.04,1.84,0xe2e8f0,0,1.4,0), box(1.4,.08,.08,0xef4444,0,1.55,-1.15), box(.06,.5,.06,0xe2e8f0,-.6,1.1,-1.05), box(.06,.5,.06,0xe2e8f0,.6,1.1,-1.05));
  [[-.55,.75],[.55,.75],[-.55,-.75],[.55,-.75]].forEach(([x,z])=>g.cart.add(wheel(.14,x,.14,z)));
  // go-kart
  g.kart = new T.Group(); add(g.kart, box(1.5,.25,2.6,0x22c55e,0,.25,0), box(1.7,.2,.4,0x15803d,0,.25,1.35), box(.9,.6,.7,0x1f2937,0,.4,-.9), box(1.7,.08,.5,0x111111,0,1.1,-1.3), box(.08,.6,.08,0x111111,-.6,.5,-1.3), box(.08,.6,.08,0x111111,.6,.5,-1.3));
  const sw = new T.Mesh(new T.TorusGeometry(.22,.04,6,14), M(0x111111)); sw.position.set(0,1,.55); sw.rotation.x=-.9; g.kart.add(sw);
  [[-.85,.95],[.85,.95],[-.85,-.95],[.85,-.95]].forEach(([x,z])=>g.kart.add(wheel(.32,x,.32,z)));
  // monster truck
  g.truck = new T.Group(); add(g.truck, box(2.2,1,4,0x9333ea,0,1.4,0), box(1.9,.9,1.8,0x7e22ce,0,2.4,-.4), box(1.8,.7,1.6,0x93c5fd,0,2.5,-.4,.15), box(2.25,.25,4.05,0xf97316,0,1.5,0), box(.5,.25,.05,0xfff7cc,-.6,1.8,2.01,1), box(.5,.25,.05,0xfff7cc,.6,1.8,2.01,1));
  [[-1.3,1.4],[1.3,1.4],[-1.3,-1.4],[1.3,-1.4]].forEach(([x,z])=>{ g.truck.add(wheel(1.05,x,1.05,z), wheel(.5,x*1.13,1.05,z,0xd1d5db)); });
  // dragon
  g.dragon = new T.Group(); const db = sph(1,0x16a34a,0,1.4,0); db.scale.set(1.1,.9,2.2); add(g.dragon, db);
  const neck = cyl(.35,.5,1.8,0x16a34a,0,1.6,1.6); neck.rotation.x = .9; add(g.dragon, neck);
  const hd = new T.Group(); hd.position.set(0,2.9,2.7); add(hd, box(.8,.6,1.2,0x15803d,0,-.3,0), cone(.12,.5,0xfde68a,-.25,.2,-.3), cone(.12,.5,0xfde68a,.25,.2,-.3), sph(.1,0xfacc15,-.3,.05,.35,1), sph(.1,0xfacc15,.3,.05,.35,1), box(.6,.15,.3,0xdc2626,0,-.55,.55)); g.dragon.add(hd);
  for(let k=0;k<4;k++){ const tl = cone(.45-k*.09,1.1,0x15803d,0,0,0); tl.rotation.x = -Math.PI/2; tl.position.set(0,1.3-k*.1,-2.1-k*.9); g.dragon.add(tl); }
  const shape = new T.Shape(); shape.moveTo(0,0); shape.lineTo(3.4,.6); shape.lineTo(2.8,-.6); shape.lineTo(1.6,-.2); shape.lineTo(1.2,-1); shape.lineTo(0,-.6);
  const wg = new T.ShapeGeometry(shape), wm = new T.MeshStandardMaterial({color:0x4ade80, side:T.DoubleSide, flatShading:true});
  g.wings = [-1,1].map(sd => { const pv = new T.Group(); pv.position.set(sd*.8,2,0); const m = new T.Mesh(wg, wm); m.rotation.x = -Math.PI/2; m.scale.x = sd; m.castShadow = true; pv.add(m); g.dragon.add(pv); return pv; });
  add(g.dragon, box(.9,.15,.9,0x7c2d12,0,2.25,-.1)); // saddle
  // UFO
  g.ufo = new T.Group(); add(g.ufo, cyl(3.2,3.6,.45,0x94a3b8,0,.9,0,24), cone(2.4,.7,0x64748b,0,.2,0,24));
  g.ufo.children[1].rotation.x = Math.PI; g.ufo.children[1].position.y = .6;
  const dome = new T.Mesh(new T.SphereGeometry(1.5,16,10,0,Math.PI*2,0,Math.PI/2), new T.MeshStandardMaterial({color:0x67e8f9, transparent:true, opacity:.35, roughness:.1})); dome.position.y=1.35; g.ufo.add(dome);
  g.lights = []; for(let k=0;k<10;k++){ const an=k/10*Math.PI*2, l=sph(.16,[0xff4fa3,0xfacc15,0x22c55e][k%3],Math.cos(an)*3.3,1.05,Math.sin(an)*3.3,1); l.material = new T.MeshStandardMaterial({color:l.material.color, emissive:l.material.color, emissiveIntensity:1}); g.lights.push(l); g.ufo.add(l); }
  g.beam = new T.Mesh(new T.ConeGeometry(2.6,10,20,1,true), new T.MeshBasicMaterial({color:0xfef08a, transparent:true, opacity:.25, side:T.DoubleSide, depthWrite:false})); g.beam.position.y=-4.4; g.ufo.add(g.beam);
  ["skate","cart","kart","truck","dragon","ufo"].forEach(k=>{ g[k].visible=false; g[k].traverse(m=>{ if(m.isMesh && m!==g.beam) m.castShadow=true; }); scene.add(g[k]); });
  return g;
}

function kmToT(km){ const k=Math.max(0,Math.min(GOAL,km)), s=Math.min(PTS.length-2,Math.floor(k/STEP)), f=(k-s*STEP)/STEP; return nodeT[s]+(nodeT[s+1]-nodeT[s])*f; }
function worldAt(km){ return Math.min(PTS.length-1, Math.floor((km+1e-6)/STEP)); }
function along(km, back=0){ const L=curve.getLength(), t=Math.max(0, Math.min(.9999, kmToT(km) - back/L)); return [curve.getPointAt(t), curve.getTangentAt(t)]; }

W3D.init = (el, opts) => {
  try{
    host = el; W3D.cb = opts || {};
    R = new T.WebGLRenderer({antialias:true}); R.setPixelRatio(Math.min(2, window.devicePixelRatio||1));
    R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    scene = new T.Scene(); scene.fog = new T.Fog(SKY[0][1], 40, 110);
    cam = new T.PerspectiveCamera(55, 1, .1, 400);
    scene.add(new T.HemisphereLight(0xdfe9ff, 0x3a2f2a, .75));
    sun = new T.DirectionalLight(0xfff1d6, 1.15); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera, {left:-28,right:28,top:28,bottom:-28,near:1,far:140}); sun.shadow.bias=-.0006; scene.add(sun, sun.target);
    // sky dome
    sky = new T.Mesh(new T.SphereGeometry(300,24,16), new T.ShaderMaterial({side:T.BackSide, depthWrite:false, fog:false,
      uniforms:{top:{value:new T.Color(SKY[0][0])}, bot:{value:new T.Color(SKY[0][1])}},
      vertexShader:"varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader:"uniform vec3 top; uniform vec3 bot; varying vec3 vP; void main(){ float h=clamp(normalize(vP).y*1.4+0.15,0.0,1.0); gl_FragColor=vec4(mix(bot,top,pow(h,0.8)),1.0); }"}));
    scene.add(sky);
    const sp=new Float32Array(600*3); for(let k=0;k<600;k++){ const u=Math.random()*Math.PI*2, v=Math.random()*.9+.1; sp[k*3]=Math.cos(u)*Math.sqrt(1-v*v)*280; sp[k*3+1]=v*280; sp[k*3+2]=Math.sin(u)*Math.sqrt(1-v*v)*280; }
    const sg=new T.BufferGeometry(); sg.setAttribute("position", new T.BufferAttribute(sp,3));
    stars = new T.Points(sg, new T.PointsMaterial({color:0xffffff, size:1.3, transparent:true, opacity:0, fog:false, sizeAttenuation:false})); scene.add(stars);
    // road path
    curve = new T.CatmullRomCurve3(PTS, false, "catmullrom", .5);
    nodeT = PTS.map(p=>{ let best=0, bd=1e9; for(let s=0;s<=1500;s++){ const d=curve.getPointAt(s/1500).distanceTo(p); if(d<bd){bd=d;best=s/1500;} } return best; });
    road = curve.getSpacedPoints(400);
    // terrain with biome colours
    const tg = new T.PlaneGeometry(240,150,120,75); tg.rotateX(-Math.PI/2);
    const tp = tg.attributes.position, cols = new Float32Array(tp.count*3), c = new T.Color(), tmp = new T.Color();
    for(let k=0;k<tp.count;k++){ const x=tp.getX(k), z=tp.getZ(k), dr=dRoad(x,z), y=height(x,z,dr); tp.setY(k, y-.02);
      const w=weights(x,z); c.setRGB(0,0,0); w.forEach((v,i)=>{ tmp.set(GROUND[i]); c.r+=tmp.r*v; c.g+=tmp.g*v; c.b+=tmp.b*v; });
      const shade = .9 + Math.sin(x*1.7+z*2.3)*.05 + Math.min(.15, Math.max(0,y)*.03); if(y>3.5 && AMP[w.indexOf(Math.max(...w))]>2) c.setRGB(1,1,1);
      cols[k*3]=c.r*shade; cols[k*3+1]=c.g*shade; cols[k*3+2]=c.b*shade; }
    tg.setAttribute("color", new T.BufferAttribute(cols,3)); tg.computeVertexNormals();
    const terrain = new T.Mesh(tg, new T.MeshStandardMaterial({vertexColors:true, flatShading:true, roughness:.95})); terrain.receiveShadow = true; scene.add(terrain);
    // sea around Pirate Cove
    const sea = new T.Mesh(new T.PlaneGeometry(70,70,40,40), new T.MeshStandardMaterial({color:0x1e90d6, transparent:true, opacity:.88, roughness:.15, metalness:.1, flatShading:true}));
    sea.geometry.rotateX(-Math.PI/2); sea.position.set(PTS[3].x, -.55, PTS[3].z); sea.receiveShadow=true; scene.add(sea);
    const sw = sea.geometry.attributes.position, s0 = Float32Array.from(sw.array);
    anim = [t=>{ for(let k=0;k<sw.count;k++) sw.array[k*3+1] = Math.sin(s0[k*3]*.35+t*1.4)*.12 + Math.cos(s0[k*3+2]*.3+t)*.1; sw.needsUpdate=true; }];
    // road ribbon + centre dashes + curbs
    const N=road.length, rv=new Float32Array(N*2*3), ri=[];
    road.forEach((p,k)=>{ const tn=curve.getTangentAt(k/(N-1)), nx=-tn.z, nz=tn.x; rv.set([p.x+nx*2.3,.06,p.z+nz*2.3, p.x-nx*2.3,.06,p.z-nz*2.3], k*6); if(k<N-1) ri.push(k*2,k*2+1,k*2+2, k*2+1,k*2+3,k*2+2); });
    const rg=new T.BufferGeometry(); rg.setAttribute("position", new T.BufferAttribute(rv,3)); rg.setIndex(ri); rg.computeVertexNormals();
    const rm=new T.Mesh(rg, new T.MeshStandardMaterial({color:0x3b4250, roughness:.9, side:T.DoubleSide})); rm.receiveShadow=true; scene.add(rm);
    const dash=new T.InstancedMesh(new T.BoxGeometry(.18,.03,1), M(0xf8fafc), Math.ceil(N/2)), curb=new T.InstancedMesh(new T.BoxGeometry(.35,.14,.9), new T.MeshStandardMaterial({color:0xffffff, flatShading:true}), N*2);
    const o=new T.Object3D(); let di=0;
    road.forEach((p,k)=>{ const tn=curve.getTangentAt(k/(N-1)), ry=Math.atan2(tn.x,tn.z), nx=-tn.z, nz=tn.x;
      if(k%2===0){ o.position.set(p.x,.09,p.z); o.rotation.set(0,ry,0); o.updateMatrix(); dash.setMatrixAt(di++,o.matrix); }
      [-1,1].forEach((sd,j)=>{ o.position.set(p.x+nx*2.45*sd,.08,p.z+nz*2.45*sd); o.rotation.set(0,ry,0); o.updateMatrix(); curb.setMatrixAt(k*2+j,o.matrix); curb.setColorAt(k*2+j, c.set(k%2?0xef4444:0xf8fafc)); }); });
    dash.count=di; curb.receiveShadow=true; scene.add(dash, curb);
    // landmarks
    PTS.forEach((p,i)=>{ const g=new T.Group(); g.position.copy(p); const tn=curve.getTangentAt(nodeT[i]); g.rotation.y=Math.atan2(tn.x,tn.z); scene.add(g); anim.push(...zone(i,g)); });
    // scattered props per biome (instanced)
    const MAX=500, mk=(geo,mat)=>{ const m=new T.InstancedMesh(geo,mat,MAX); m.count=0; m.castShadow=true; m.receiveShadow=true; scene.add(m); return m; };
    const I = {trunk:mk(new T.CylinderGeometry(.18,.28,1.4,6), M(0x7a4a2a)), crown:mk(new T.IcosahedronGeometry(1.1,0), new T.MeshStandardMaterial({flatShading:true, roughness:.9})),
      pine:mk(new T.ConeGeometry(1.1,2.8,7), new T.MeshStandardMaterial({flatShading:true})), rock:mk(new T.DodecahedronGeometry(.8,0), M(0x8b8f99)),
      cactus:mk(new T.CylinderGeometry(.35,.4,2.4,7), M(0x2f8f46)), crystal:mk(new T.OctahedronGeometry(.7,0), new T.MeshStandardMaterial({color:0x67e8f9, emissive:0x22d3ee, emissiveIntensity:.6, flatShading:true})),
      post:mk(new T.CylinderGeometry(.08,.1,3.2,6), M(0x1f2937)), bulb:mk(new T.SphereGeometry(.28,8,6), new T.MeshStandardMaterial({color:0xffe08a, emissive:0xffc93d, emissiveIntensity:1}))};
    const put=(m,x,y,z,s=1,ry=0,col)=>{ o.position.set(x,y,z); o.rotation.set(0,ry,0); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(m.count,o.matrix); if(col!==undefined) m.setColorAt(m.count, c.set(col)); m.count++; };
    const r = rnd(1234);
    PTS.forEach((p,i)=>{ for(let k=0;k<70;k++){ const an=r()*Math.PI*2, rad=9+r()*20, x=p.x+Math.cos(an)*rad, z=p.z+Math.sin(an)*rad;
      if(Math.abs(x)>118||Math.abs(z)>73) continue; const dr=dRoad(x,z); if(dr<4.5) continue;
      if(PTS.some(q=>Math.hypot(q.x-x,q.z-z)<8.5)) continue;
      const y=height(x,z,dr), s=.7+r()*.7, ry=r()*6;
      if(i===3 && y<-.4) continue; // sea
      if(i===0||i===2){ put(I.trunk,x,y+.7*s,z,s,ry); put(I.crown,x,y+1.9*s,z,s,ry,[0x3fbf5f,0x2f9e4f,0x5ccf6f][k%3]); }
      else if(i===6){ put(I.trunk,x,y+.7*s,z,s,ry); put(I.crown,x,y+1.9*s,z,s,ry,[0xf9a8d4,0xf0abfc,0x86efac][k%3]); }
      else if(i===5){ put(I.pine,x,y+1.4*s,z,s,ry,k%4?0x2f6f4f:0xe5efff); }
      else if(i===4){ k%3 ? put(I.rock,x,y+.3*s,z,s,ry) : put(I.cactus,x,y+1.2*s,z,s,ry); }
      else if(i===7){ k%2 ? put(I.crystal,x,y+.7*s,z,s,ry) : put(I.rock,x,y+.3*s,z,s,ry); }
      else if(i===1||i===8){ if(k%3===0){ put(I.post,x,y+1.6,z); put(I.bulb,x,y+3.3,z); } else put(I.rock,x,y+.3*s,z,s*.7,ry); }
      else if(i===3){ put(I.trunk,x,y+.7*s,z,s,ry); put(I.pine,x,y+2*s,z,s*.8,ry,0x2fa84f); } } });
    Object.values(I).forEach(m=>{ m.instanceMatrix.needsUpdate=true; if(m.instanceColor) m.instanceColor.needsUpdate=true; });
    // clouds
    for(let k=0;k<10;k++){ const cl=new T.Group(); for(let j=0;j<4;j++){ const s=sph(1.6+Math.random()*1.4,0xffffff,j*2-3,Math.random(),Math.random()*1.5); s.castShadow=false; cl.add(s); }
      const x0=-120+Math.random()*240, y0=22+Math.random()*10, z0=-70+Math.random()*140, sp2=.6+Math.random()*.8; cl.position.set(x0,y0,z0); scene.add(cl); anim.push(t=>{ cl.position.x = ((x0+t*sp2+120)%240)-120; }); }
    [hero, P] = makeHero(); hero.traverse(m=>{ if(m.isMesh) m.castShadow=true; }); scene.add(hero);
    V = makeVehicles();
    const hud = document.createElement("div"); hud.className="w3hud"; hud.innerHTML = `<div class="w3name" id="w3name"></div><div class="w3mode" id="w3mode"></div><button class="w3snd" id="w3snd" aria-label="Sound on or off">${S.on?"🔊":"🔇"}</button>`;
    host.innerHTML=""; host.appendChild(R.domElement); host.appendChild(hud);
    document.getElementById("w3snd").addEventListener("click", e=>{ e.stopPropagation(); e.currentTarget.textContent = W3D.toggleSound() ? "🔊" : "🔇"; });
    clock = new T.Clock(); st = {km:0, phase:0, wave:0, sad:0, cheer:0, lastStep:0, camPos:null, top:new T.Color(SKY[0][0]), bot:new T.Color(SKY[0][1])};
    const ro = new ResizeObserver(()=>{ const w=host.clientWidth, h=host.clientHeight; if(!w||!h) return; R.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); }); ro.observe(host);
    W3D.ok = true; cancelAnimationFrame(raf); tick(); return true;
  }catch(e){ console.warn("3D off:", e); W3D.ok=false; return false; }
};
W3D.setKm = km => { st.km = km; st.trip = null; };

const MODES = {walk:{cam:[8,5]}, skate:{dur:2300,cam:[9,5],y:.3}, cart:{dur:2600,cam:[9,5.5],y:.55}, kart:{dur:2500,cam:[10,5.5],y:.2}, truck:{dur:2900,cam:[14,8],y:2.5}, dragon:{dur:3500,cam:[16,10],fly:9,y:2.2}, ufo:{dur:3800,cam:[18,11],fly:14,y:.9}};
W3D.mode = km => km>=260 ? "ufo" : km>=200 ? "dragon" : km>=140 ? "truck" : km>=90 ? "kart" : km>=50 ? "cart" : km>=20 ? "skate" : km>0 ? "walk" : null;
const LABEL = {walk:"ON FOOT 🚶", skate:"SKATEBOARD 🛹", cart:"SHOPPING CART 🛒", kart:"GO-KART 🏎️", truck:"MONSTER TRUCK 🛻", dragon:"DRAGON 🐉", ufo:"UFO 🛸"};
W3D.travel = (from, to, done) => {
  const mode = W3D.mode(to-from); if(!mode){ done && done(); return; }
  const dur = MODES[mode].dur || Math.max(1300, (to-from)*70);
  st.trip = {from, to, mode, t0:performance.now(), dur, done, lastW:worldAt(from)};
  const el = document.getElementById("w3mode"); if(el){ el.textContent = LABEL[mode]; el.classList.remove("show"); void el.offsetWidth; el.classList.add("show"); }
  SND.start(mode);
};
function banner(name){ const el=document.getElementById("w3name"); if(!el) return; el.textContent=name; el.classList.remove("show"); void el.offsetWidth; el.classList.add("show"); }
W3D.fireworks = () => { const p=PTS[PTS.length-1]; for(let k=0;k<10;k++){ const col=[0xfacc15,0xff4fa3,0x38bdf8,0x22c55e,0xf97316][k%5]; for(let j=0;j<18;j++){ const s=sph(.2,col,p.x+(Math.random()-.5)*6,8+k*.2,p.z+(Math.random()-.5)*6,1); s.castShadow=false; st.cheer=6; s.userData.v=new T.Vector3((Math.random()-.5)*9,Math.random()*8+4,(Math.random()-.5)*9); s.userData.d=k*.3; s.visible=false; scene.add(s); sparks.push({o:s, life:2.6+k*.3}); } } SND.win(); };

function tick(){
  raf = requestAnimationFrame(tick);
  if(!host || host.offsetParent===null) return;
  try{ frame(); }catch(e){ console.warn("3D failed, back to 2D map:", e); cancelAnimationFrame(raf); W3D.ok=false; SND.stop(); const tr=st&&st.trip; if(st) st.trip=null; W3D.cb.onFail && W3D.cb.onFail(tr); }
}
function frame(){
  const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime, tr = st.trip;
  anim.forEach(f=>f(t,dt));
  let mode = null, f = 0;
  if(tr){
    mode = tr.mode; f = Math.min(1, (performance.now()-tr.t0)/tr.dur);
    const e = mode==="walk" ? f : (f<.5 ? 2*f*f : 1-Math.pow(-2*f+2,2)/2);
    st.km = tr.from + (tr.to-tr.from)*e;
    SND.speed(Math.sin(Math.PI*f));
    const w = worldAt(st.km); if(w>tr.lastW){ tr.lastW=w; banner("WELCOME TO "+NAMES[w]); SND.world(w); }
    W3D.cb.onKm && W3D.cb.onKm(st.km);
  }
  const [q, tn] = along(st.km), ry = Math.atan2(tn.x, tn.z), fly = tr && MODES[mode].fly ? Math.sin(Math.PI*f)*MODES[mode].fly : 0;
  // vehicles
  ["skate","cart","kart","truck","dragon","ufo"].forEach(k=>{ V[k].visible = mode===k; });
  const veh = mode && mode!=="walk" ? V[mode] : null, wob = mode==="cart" ? Math.sin(t*22)*.04 : 0;
  if(veh){ veh.position.set(q.x, fly + (mode==="dragon" ? Math.sin(t*6)*.3 : 0), q.z); veh.rotation.set(mode==="dragon" ? -Math.cos(Math.PI*f)*.3 : 0, ry + (mode==="ufo" ? t*2 : 0), wob + (mode==="truck" ? Math.sin(t*9)*.04 : 0)); }
  if(mode==="dragon"){ const a = Math.sin(t*6)*.75; V.wings[0].rotation.z = a; V.wings[1].rotation.z = -a; if(Math.sign(a)!==Math.sign(st.lastFlap||0) && a>0) SND.flap(); st.lastFlap = a; }
  if(mode==="ufo"){ V.lights.forEach((l,k)=>{ l.material.emissiveIntensity = (Math.floor(t*8)+k)%3===0 ? 1.4 : .2; }); V.beam.visible = f<.18 || f>.82; V.beam.scale.y = .2 + Math.min(1, fly/14 + .1); V.beam.position.y = -.4 - (fly/2); }
  hero.position.set(q.x, mode ? (MODES[mode].y||0) + fly + (mode==="dragon" ? Math.sin(t*6)*.3 : 0) : 0, q.z); hero.rotation.y = ry;
  // character animation
  if(tr && mode!=="ufo") st.phase += dt*(mode==="walk" ? 9 : 5);
  animHero(mode, t, dt);
  if(mode==="walk"){ const s=Math.sin(st.phase); if(Math.sign(s)!==Math.sign(st.lastStep)) SND.step(); st.lastStep=s; }
  if(tr && f>=1){ st.trip=null; st.km=tr.to; st.wave=1.5; SND.stop(); tr.done && tr.done(); }
  // sky + fog follow the world you are in (blend between worlds)
  const k = Math.max(0, Math.min(GOAL-1e-3, st.km)) / STEP, a0 = Math.floor(k), a1 = Math.min(PTS.length-1, a0+1), fr = ss(.55, 1, k-a0);
  const top = new T.Color(SKY[a0][0]).lerp(new T.Color(SKY[a1][0]), fr), bot = new T.Color(SKY[a0][1]).lerp(new T.Color(SKY[a1][1]), fr);
  st.top.lerp(top, .05); st.bot.lerp(bot, .05);
  sky.material.uniforms.top.value.copy(st.top); sky.material.uniforms.bot.value.copy(st.bot); scene.fog.color.copy(st.bot);
  const night = NIGHT[a0]*(1-fr) + NIGHT[a1]*fr; stars.material.opacity = night; sun.intensity = 1.15 - night*.6;
  // particles
  sparks = sparks.filter(s=>{ s.life-=dt; if(s.o.userData.d>0){ s.o.userData.d-=dt; return true; } s.o.visible=true; s.o.userData.v.y-=dt*6; s.o.position.addScaledVector(s.o.userData.v, dt); if(s.life<=0){ scene.remove(s.o); return false; } return true; });
  // camera: third person behind the traveller, pulls back for big vehicles
  const [back, up] = mode ? MODES[mode].cam : MODES.walk.cam;
  const want = new T.Vector3(q.x - tn.x*back + tn.z*back*.35, up + fly*.85, q.z - tn.z*back - tn.x*back*.35);
  if(!st.camPos) st.camPos = want.clone();
  st.camPos.lerp(want, tr ? .07 : .035);
  cam.position.copy(st.camPos); cam.position.y += Math.sin(t*.5)*.15;
  cam.lookAt(q.x + tn.x*3, fly + 1.4, q.z + tn.z*3);
  sky.position.copy(cam.position); stars.position.copy(cam.position);
  sun.position.set(q.x+30, 55, q.z+18); sun.target.position.set(q.x, 0, q.z);
  R.render(scene, cam);
}
}
}
