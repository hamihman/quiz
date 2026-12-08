{
// ===== WORLD RUN: daily 8-category run through 9 game worlds (resets at local midnight) =====
const $ = id => document.getElementById(id);
const store = {get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const GOAL = 1200, STEP = 150, TIME = 25;

// --- categories: [name, km, aliases]. km = rarity (obvious = few km, rare = up to 220).
// "from" = first day it may appear (daily batch adds new ones dated tomorrow so today's run never changes).
const S = {top10:"Top 10 Best-Selling Games (Part 1 & 2)", sellers:"Top 10 Best-Selling Games, Part 2", sellers1:"Top 10 Best-Selling Games, Part 1",
  fn:"Fortnite's Biggest Live Events / Drake record", steam:"Steam's Biggest Player Peaks", cost:"Most Expensive Games Ever Made",
  esp:"Richest Esports Games Ever", rbx:"Most Visited Roblox Games", wait:"Longest Waits In Gaming", cod:"Call of Duty: Rise & Fall", mc:"Minecraft vs Whole Countries"};
const CATS = [
 {id:"top10",from:"2026-12-07",t:"Name a game in the TOP 10 best-selling games of all time",s:S.top10,a:[
  ["Minecraft",15,["minecraft"]],["GTA V",25,["gtav","gta5","gta","grandtheftautov","grandtheftauto5"]],["Red Dead Redemption 2",70,["rdr2","reddead2","reddeadredemption2","reddeadredemptionii","reddead"]],
  ["Tetris",70,["tetris","tetrisea"]],["Mario Kart 8",80,["mariokart8","mariokart8deluxe","mariokart","mk8","mk8dx"]],["Wii Sports",90,["wiisports"]],
  ["PUBG",110,["pubg","pubgbattlegrounds","playerunknownsbattlegrounds","battlegrounds"]],["Skyrim",150,["skyrim","elderscrollsvskyrim","tesvskyrim","elderscrolls5skyrim"]],
  ["The Witcher 3",160,["witcher3","witcheriii","witcher3wildhunt"]],["Terraria",200,["terraria"]]]},
 {id:"over80",from:"2026-12-07",t:"Name a game that sold MORE than 80 million copies",s:S.sellers,a:[
  ["Minecraft",15,["minecraft"]],["GTA V",25,["gtav","gta5","gta","grandtheftautov","grandtheftauto5"]],["Red Dead Redemption 2",80,["rdr2","reddead2","reddeadredemption2","reddeadredemptionii","reddead"]],
  ["Tetris",90,["tetris","tetrisea"]],["Wii Sports",120,["wiisports"]],["Mario Kart 8",200,["mariokart8","mariokart8deluxe","mariokart","mk8","mk8dx"]]]},
 {id:"60to80",from:"2026-12-07",t:"Name a game that sold between 60 and 80 million copies",s:S.sellers1,a:[
  ["PUBG",90,["pubg","pubgbattlegrounds","playerunknownsbattlegrounds","battlegrounds"]],["The Witcher 3",120,["witcher3","witcheriii","witcher3wildhunt"]],
  ["Skyrim",120,["skyrim","elderscrollsvskyrim","tesvskyrim","elderscrolls5skyrim"]],["Terraria",190,["terraria"]]]},
 {id:"fn10",from:"2026-12-07",t:"Name a Fortnite live event that had MORE than 10 million players at once",s:S.fn,a:[
  ["Drake: Out of Time",20,["drake","outoftime","drakeoutoftime","drakeconcert"]],["Travis Scott: Astronomical",40,["travisscott","travis","astronomical"]],
  ["Galactus",70,["galactus","devourer","devourerofworlds"]],["Marshmello concert",110,["marshmello","marshmallow"]],
  ["Remix: The Finale",150,["remix","remixthefinale","remixfinale"]],["The Big Bang",200,["bigbang","thebigbang"]]]},
 {id:"steam13",from:"2026-12-07",t:"Name a game that had MORE than 1.3 million players at once on Steam",s:S.steam,a:[
  ["Counter-Strike 2",25,["cs2","counterstrike2","counterstrike","csgo","cs"]],["PUBG",40,["pubg","pubgbattlegrounds","playerunknownsbattlegrounds","battlegrounds"]],
  ["Black Myth: Wukong",90,["blackmythwukong","wukong","blackmyth"]],["Palworld",100,["palworld"]],["Monster Hunter Wilds",160,["monsterhunterwilds","mhwilds","monsterhunter"]],
  ["Lost Ark",210,["lostark"]]]},
 {id:"cost200",from:"2026-12-07",t:"Name a game that cost MORE than $200 million to make (confirmed or leaked)",s:S.cost,a:[
  ["Black Ops Cold War",60,["blackopscoldwar","coldwar","codcoldwar","bocw","callofdutyblackopscoldwar"]],["Marvel's Spider-Man 2",50,["spiderman2","marvelsspiderman2","spidey2","spiderman"]],
  ["The Last of Us Part II",70,["lastofuspart2","lastofus2","tlou2","lastofuspartii","tlouii"]],["Modern Warfare (2019)",100,["modernwarfare2019","modernwarfare","mw2019","codmw2019","callofdutymodernwarfare"]],
  ["Black Ops III",110,["blackops3","blackopsiii","bo3","callofdutyblackops3"]],["Horizon Forbidden West",150,["horizonforbiddenwest","horizon","forbiddenwest","hfw"]]]},
 {id:"esp100",from:"2026-12-07",t:"Name an esports game that has paid out MORE than $100 million in prize money",s:S.esp,a:[
  ["Dota 2",40,["dota2","dota"]],["Counter-Strike",40,["counterstrike","cs2","csgo","cs","counterstrike2"]],["Fortnite",50,["fortnite"]],
  ["League of Legends",70,["leagueoflegends","lol","league"]],["PUBG Mobile",170,["pubgmobile","pubgm"]],["Arena of Valor",190,["arenaofvalor","aov"]],["Honor of Kings",200,["honorofkings","hok"]]]},
 {id:"rbx30",from:"2026-12-07",t:"Name a Roblox game with MORE than 30 billion visits",s:S.rbx,a:[
  ["Brookhaven RP",30,["brookhaven","brookhavenrp"]],["Adopt Me!",50,["adoptme"]],["Blox Fruits",60,["bloxfruits","bloxfruit"]],
  ["Steal a Brainrot",90,["stealabrainrot","stealbrainrot","brainrot"]],["Grow a Garden",110,["growagarden","growgarden"]]]},
 {id:"wait6",from:"2026-12-07",t:"Name a game fans waited 6+ years for, from first reveal to release",s:S.wait,a:[
  ["Duke Nukem Forever",40,["dukenukemforever","dukenukem","dnf"]],["Hollow Knight: Silksong",50,["silksong","hollowknightsilksong"]],
  ["Final Fantasy XV",90,["finalfantasyxv","finalfantasy15","ffxv","ff15","versusxiii","finalfantasyversusxiii"]],["The Last Guardian",150,["lastguardian"]]]},
 {id:"cod80",from:"2026-12-07",t:"Name a Call of Duty from our Short that scored 80+ on Metacritic",s:S.cod,a:[
  ["Call of Duty 4",40,["cod4","callofduty4","cod4modernwarfare","callofduty4modernwarfare","modernwarfare1"]],["Modern Warfare 4",50,["mw4","modernwarfare4","codmw4"]],
  ["Modern Warfare 2 (2009)",60,["mw2","modernwarfare2","codmw2"]],["Black Ops II",90,["blackops2","blackopsii","bo2"]]]},
 {id:"mcland",from:"2026-12-07",t:"Minecraft sold more copies than these countries have people. Name one",s:S.mc,a:[
  ["United States",30,["usa","us","unitedstates","america","unitedstatesofamerica"]],["Germany",70,["germany","deutschland"]],["Brazil",80,["brazil","brasil"]],
  ["Japan",90,["japan"]],["Indonesia",140,["indonesia"]]]},
 {id:"steam2",from:"2026-12-07",t:"Name a game that hit 2 MILLION+ players at once on Steam",s:S.steam,a:[
  ["PUBG",50,["pubg","pubgbattlegrounds","playerunknownsbattlegrounds","battlegrounds"]],["Black Myth: Wukong",80,["blackmythwukong","wukong","blackmyth"]],["Palworld",130,["palworld"]]]},
 {id:"y2011",from:"2026-12-07",t:"Name a game released in 2011 that's in the all-time top 10 best-sellers",s:S.top10,a:[
  ["Minecraft",40,["minecraft"]],["Skyrim",80,["skyrim","elderscrollsvskyrim","tesvskyrim","elderscrolls5skyrim"]],["Terraria",170,["terraria"]]]},
 {id:"nops",from:"2026-12-07",t:"Name a top 10 best-seller you CAN'T play on PlayStation",s:S.top10,a:[
  ["Wii Sports",60,["wiisports"]],["Mario Kart 8",70,["mariokart8","mariokart8deluxe","mariokart","mk8","mk8dx"]],["Tetris (EA mobile)",170,["tetris","tetrisea","tetrismobile"]]]},
 {id:"act400",from:"2026-12-07",t:"Name an Activision game that cost $400 million or more to make",s:S.cost,a:[
  ["Black Ops Cold War",40,["blackopscoldwar","coldwar","codcoldwar","bocw","callofdutyblackopscoldwar"]],["Modern Warfare (2019)",90,["modernwarfare2019","modernwarfare","mw2019","codmw2019","callofdutymodernwarfare"]],
  ["Black Ops III",150,["blackops3","blackopsiii","bo3","callofdutyblackops3"]]]},
 {id:"moba",from:"2026-12-07",t:"Name a MOBA from our Richest Esports Short",s:S.esp,a:[
  ["Dota 2",30,["dota2","dota"]],["League of Legends",50,["leagueoflegends","lol","league"]],["Arena of Valor",190,["arenaofvalor","aov"]]]},
 {id:"sony200",from:"2026-12-07",t:"Name a PlayStation game that cost $200 million+ to make",s:S.cost,a:[
  ["Marvel's Spider-Man 2",40,["spiderman2","marvelsspiderman2","spidey2","spiderman"]],["The Last of Us Part II",70,["lastofuspart2","lastofus2","tlou2","lastofuspartii","tlouii"]],
  ["Horizon Forbidden West",140,["horizonforbiddenwest","horizon","forbiddenwest","hfw"]]]},
 {id:"fn2020",from:"2026-12-07",t:"Name a Fortnite live event from 2020 with 10M+ players",s:S.fn,a:[
  ["Travis Scott: Astronomical",50,["travisscott","travis","astronomical"]],["Galactus",100,["galactus","devourer","devourerofworlds"]]]},
 {id:"y2024",from:"2026-12-07",t:"Name a 2024 game that peaked above 2 million players on Steam",s:S.steam,a:[
  ["Black Myth: Wukong",60,["blackmythwukong","wukong","blackmyth"]],["Palworld",110,["palworld"]]]},
 {id:"fnartist",from:"2026-12-07",t:"Name a music artist who headlined a Fortnite event with 10M+ players",s:S.fn,a:[
  ["Drake",20,["drake"]],["Travis Scott",40,["travisscott","travis"]],["Marshmello",90,["marshmello","marshmallow"]],["Eminem",120,["eminem","slimshady"]],
  ["Snoop Dogg",140,["snoopdogg","snoop"]],["Ice Spice",190,["icespice"]]]},
];
// Pin exact categories for a date: DAYS["2026-12-09"] = ["id1", ...8]
const DAYS = {};

const WORLDS = [["SPAWN VILLAGE",90,478],["NEON CITY",250,395],["KART CIRCUIT",425,470],["PIRATE COVE",595,392],["DESERT OUTPOST",770,468],
  ["FROZEN PEAK",905,318],["SKY CASTLE",728,196],["SPACE STATION",520,150],["CHAMPION ARENA",300,118]];

// ----- art: original game-world landmarks, drawn in SVG -----
const ART = [
 (x,y)=>`<g transform="translate(${x},${y})"><ellipse cx="0" cy="8" rx="62" ry="16" fill="#2f8f46"/><rect x="-46" y="-26" width="30" height="30" fill="#f2d7a1"/><polygon points="-50,-26 -31,-46 -12,-26" fill="#d9534f"/><rect x="-36" y="-12" width="9" height="16" fill="#7a4a2a"/><rect x="2" y="-36" width="34" height="40" fill="#e9c58b"/><polygon points="-2,-36 19,-60 40,-36" fill="#c0392b"/><rect x="12" y="-24" width="10" height="10" fill="#7fd3ff"/><rect x="40" y="-30" width="14" height="14" fill="#3fbf5f"/><rect x="44" y="-16" width="6" height="18" fill="#7a4a2a"/></g>`,
 (x,y)=>`<g transform="translate(${x},${y})"><ellipse cx="0" cy="8" rx="64" ry="14" fill="#241a4d"/>${[[-52,-70,26],[-22,-100,30],[12,-80,24],[38,-60,22]].map(([bx,by,bw],i)=>`<rect x="${bx}" y="${by}" width="${bw}" height="${-by+6}" fill="${i%2?"#2a1f5c":"#1d1747"}"/>`+Array.from({length:Math.floor(-by/14)},(_,r)=>`<rect class="${(r+i)%3?"flk":"flk2"}" x="${bx+5}" y="${by+8+r*14}" width="${bw-10}" height="5" fill="${(r+i)%2?"#ff4fa3":"#38bdf8"}"/>`).join("")).join("")}<line x1="-7" y1="-100" x2="-7" y2="-122" stroke="#ff4fa3" stroke-width="3"/><circle class="tw" cx="-7" cy="-124" r="4" fill="#ff4fa3"/></g>`,
 (x,y)=>`<g transform="translate(${x},${y})"><ellipse cx="0" cy="-6" rx="64" ry="26" fill="none" stroke="#4b5563" stroke-width="14"/><ellipse cx="0" cy="-6" rx="64" ry="26" fill="none" stroke="#f8fafc" stroke-width="2" stroke-dasharray="8 8"/><ellipse cx="0" cy="-6" rx="44" ry="13" fill="#3aa655"/><g class="bob"><line x1="40" y1="-10" x2="40" y2="-58" stroke="#e5e7eb" stroke-width="3"/>${[0,1,2,3].map(r=>[0,1,2,3].map(c=>`<rect x="${42+c*7}" y="${-58+r*7}" width="7" height="7" fill="${(r+c)%2?"#111":"#fff"}"/>`).join("")).join("")}</g><rect x="-22" y="-20" width="20" height="10" rx="4" fill="#ef4444"/><circle cx="-18" cy="-9" r="3" fill="#111"/><circle cx="-6" cy="-9" r="3" fill="#111"/></g>`,
 (x,y)=>`<g transform="translate(${x},${y})"><ellipse cx="-12" cy="6" rx="46" ry="14" fill="#e8c77a"/><path d="M-22 4 C-24 -20 -18 -40 -10 -52" stroke="#8b5a2b" stroke-width="6" fill="none"/>${[-60,-20,20,60,100].map(a=>`<ellipse cx="-10" cy="-52" rx="22" ry="6" fill="#2fa84f" transform="rotate(${a} -10 -52)"/>`).join("")}<g class="drf"><path d="M20 -6 L72 -6 L62 8 L28 8 Z" fill="#7a4a2a"/><line x1="46" y1="-6" x2="46" y2="-54" stroke="#5b3a1e" stroke-width="3"/><polygon points="48,-52 48,-14 74,-16" fill="#f8fafc"/><polygon points="44,-50 44,-18 22,-20" fill="#e5e7eb"/><rect x="44" y="-60" width="14" height="8" fill="#111"/></g></g>`,
 (x,y)=>`<g transform="translate(${x},${y})"><circle cx="40" cy="-58" r="14" fill="#ffcf5a"/><polygon points="-64,8 -50,-34 -10,-34 4,8" fill="#c2410c"/><polygon points="-50,-34 -10,-34 -14,-40 -46,-40" fill="#ea580c"/><ellipse cx="0" cy="8" rx="64" ry="12" fill="#d6a35c"/><rect x="22" y="-38" width="10" height="44" rx="5" fill="#2f8f46"/><rect x="10" y="-26" width="8" height="16" rx="4" fill="#2f8f46"/><rect x="12" y="-14" width="12" height="6" fill="#2f8f46"/><rect x="36" y="-30" width="8" height="18" rx="4" fill="#2f8f46"/><rect x="30" y="-16" width="10" height="6" fill="#2f8f46"/></g>`,
 (x,y)=>`<g transform="translate(${x},${y})"><polygon points="-62,8 -20,-70 22,8" fill="#7c93c9"/><polygon points="-32,-48 -20,-70 -8,-48 -16,-42 -24,-48" fill="#f8fafc"/><polygon points="-6,8 30,-50 66,8" fill="#5f79b5"/><polygon points="20,-34 30,-50 40,-34 34,-30 28,-34" fill="#f8fafc"/><ellipse cx="0" cy="8" rx="64" ry="10" fill="#e5efff"/>${[[-50,-80],[46,-70],[60,-30],[-60,-40]].map(([a,b],i)=>`<text class="tw" style="animation-delay:${i*.5}s" x="${a}" y="${b}" fill="#e0f2fe" font-size="14">✦</text>`).join("")}</g>`,
 (x,y)=>`<g transform="translate(${x},${y})" class="bob"><ellipse cx="0" cy="6" rx="62" ry="16" fill="#f8fafc"/><ellipse cx="-34" cy="0" rx="26" ry="14" fill="#fff"/><ellipse cx="30" cy="0" rx="28" ry="14" fill="#fff"/><rect x="-30" y="-44" width="60" height="44" fill="#c4b5fd"/>${[-30,-6,18].map(bx=>`<rect x="${bx}" y="-50" width="12" height="8" fill="#c4b5fd"/>`).join("")}<rect x="-44" y="-70" width="18" height="70" fill="#a78bfa"/><polygon points="-48,-70 -35,-92 -22,-70" fill="#7c3aed"/><rect x="26" y="-70" width="18" height="70" fill="#a78bfa"/><polygon points="22,-70 35,-92 48,-70" fill="#7c3aed"/><rect x="-8" y="-22" width="16" height="22" rx="8" fill="#4c1d95"/><line x1="35" y1="-92" x2="35" y2="-108" stroke="#fff" stroke-width="2"/><polygon points="36,-108 50,-103 36,-98" fill="#facc15"/></g>`,
 (x,y)=>`<g transform="translate(${x},${y})">${[[-58,-80],[54,-86],[-40,-20],[64,-24],[0,-104]].map(([a,b],i)=>`<circle class="tw" style="animation-delay:${i*.4}s" cx="${a}" cy="${b}" r="2.5" fill="#fff"/>`).join("")}<circle cx="-24" cy="-44" r="26" fill="#f97316"/><ellipse class="spn" cx="-24" cy="-44" rx="44" ry="10" fill="none" stroke="#fdba74" stroke-width="4"/><rect x="14" y="-30" width="44" height="14" rx="7" fill="#cbd5e1"/><rect x="30" y="-48" width="12" height="50" rx="3" fill="#94a3b8"/><rect x="4" y="-27" width="10" height="8" fill="#38bdf8"/><rect x="58" y="-27" width="10" height="8" fill="#38bdf8"/><circle class="flk" cx="36" cy="-52" r="3" fill="#ef4444"/></g>`,
 (x,y)=>`<g transform="translate(${x},${y})"><ellipse cx="0" cy="8" rx="70" ry="16" fill="#3b2a0b"/><path d="M-64 6 L-64 -26 Q0 -46 64 -26 L64 6 Z" fill="#b45309"/>${[-48,-30,-12,6,24,42].map(a=>`<rect x="${a}" y="-24" width="9" height="16" rx="4" fill="#78350f"/>`).join("")}<path d="M-64 -26 Q0 -46 64 -26" stroke="#facc15" stroke-width="4" fill="none"/><g class="bob"><path d="M-16 -86 L16 -86 L12 -66 Q0 -56 -12 -66 Z" fill="#facc15"/><rect x="-4" y="-58" width="8" height="10" fill="#facc15"/><rect x="-12" y="-50" width="24" height="6" rx="2" fill="#eab308"/><path d="M-16 -82 Q-28 -80 -20 -70" stroke="#facc15" stroke-width="4" fill="none"/><path d="M16 -82 Q28 -80 20 -70" stroke="#facc15" stroke-width="4" fill="none"/></g></g>`,
];

function pathD(){ // smooth curve through world points
  const p = WORLDS.map(w=>[w[1],w[2]]); let d = `M${p[0][0]} ${p[0][1]}`;
  for(let i=0;i<p.length-1;i++){
    const p0=p[i-1]||p[i], p1=p[i], p2=p[i+1], p3=p[i+2]||p2;
    d += ` C${p1[0]+(p2[0]-p0[0])/6} ${p1[1]+(p2[1]-p0[1])/6} ${p2[0]-(p3[0]-p1[0])/6} ${p2[1]-(p3[1]-p1[1])/6} ${p2[0]} ${p2[1]}`;
  }
  return d;
}
function mapSVG(id, small){
  const stars = Array.from({length:40},(_,i)=>`<circle class="tw" style="animation-delay:${(i%7)*.3}s" cx="${(i*137)%1000}" cy="${(i*71)%220}" r="${i%3?1.2:2}" fill="#fff"/>`).join("");
  return `<svg viewBox="0 0 1000 560" role="img" aria-label="Map of 9 game worlds from Spawn Village to the Champion Arena">
   <defs><linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140c3a"/><stop offset=".55" stop-color="#28205e"/><stop offset="1" stop-color="#3d2a6e"/></linearGradient>
   <radialGradient id="${id}glow"><stop offset="0" stop-color="#facc15"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></radialGradient></defs>
   <rect width="1000" height="560" fill="url(#${id}sky)"/>${stars}
   <ellipse cx="500" cy="640" rx="760" ry="250" fill="#1d3b5e"/><ellipse cx="160" cy="600" rx="300" ry="140" fill="#22476d"/><ellipse cx="860" cy="590" rx="320" ry="150" fill="#1f4166"/>
   <g class="drf" opacity=".5"><ellipse cx="160" cy="70" rx="60" ry="12" fill="#c7d2fe"/><ellipse cx="640" cy="50" rx="80" ry="12" fill="#c7d2fe"/></g>
   <path id="${id}path" d="${pathD()}" fill="none" stroke="#0b1022" stroke-width="18" stroke-linecap="round"/>
   <path d="${pathD()}" fill="none" stroke="#facc15" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round" opacity=".9"/>
   <path id="${id}done" d="${pathD()}" fill="none" stroke="#22c55e" stroke-width="7" stroke-linecap="round" stroke-dasharray="0 99999"/>
   ${WORLDS.map((w,i)=>ART[i](w[1],w[2]-14)).join("")}
   ${small?"":WORLDS.map((w,i)=>`<g class="node" id="${id}n${i}"><circle class="nring" cx="${w[1]}" cy="${w[2]+12}" r="11" fill="#0b1022" stroke="#5b6694" stroke-width="3"/><text x="${w[1]}" y="${w[2]+46}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="17" fill="#e5e9ff" stroke="#0b1022" stroke-width="4" paint-order="stroke">${w[0]}</text><text x="${w[1]}" y="${w[2]+64}" text-anchor="middle" font-family="Inter,sans-serif" font-weight="900" font-size="13" fill="#97a2c0" stroke="#0b1022" stroke-width="3" paint-order="stroke">${i*STEP} km</text></g>`).join("")}
   <g id="${id}hero"><circle r="26" fill="url(#${id}glow)"/><circle r="11" fill="#facc15" stroke="#0b1022" stroke-width="3"/><path d="M-4 -5 L6 0 L-4 5 Z" fill="#0b1022"/></g>
  </svg>`;
}
let ptLen = null;
function placeHero(id, km){
  const p = $(id+"path"); if(!p) return;
  const L = p.getTotalLength();
  if(!ptLen || ptLen.L!==L){ // length along the path at each world, found by sampling
    const at = []; let w = 0;
    for(let s=0; s<=L && w<WORLDS.length; s+=2){ const q=p.getPointAtLength(s); if(Math.hypot(q.x-WORLDS[w][1], q.y-WORLDS[w][2])<3){ at.push(s); w++; } }
    while(at.length<WORLDS.length) at.push(L);
    ptLen = {L, at};
  }
  const k = Math.min(GOAL, Math.max(0, km)), seg = Math.min(WORLDS.length-2, Math.floor(k/STEP)), f = (k - seg*STEP)/STEP;
  const len = ptLen.at[seg] + (ptLen.at[seg+1]-ptLen.at[seg])*f, q = p.getPointAtLength(len);
  $(id+"hero").setAttribute("transform", `translate(${q.x},${q.y})`);
  $(id+"done").setAttribute("stroke-dasharray", `${len} 99999`);
  WORLDS.forEach((_,i)=>{ const n=$(id+"n"+i); if(n) n.setAttribute("class", "node "+(i*STEP<=k ? (Math.floor(k/STEP)===i?"node-now":"node-done") : "")); });
  const name = WORLDS[Math.min(WORLDS.length-1, Math.floor(k/STEP))][0];
  if($("whereNow") && id==="m") $("whereNow").textContent = k>=GOAL ? "CHAMPION ARENA · YOU MADE IT!" : `NEAR ${name} · ${Math.round(k)} km`;
}
function animateHero(id, from, to, done){
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, T = reduce ? 1 : 900 + (to-from)*6, t0 = performance.now();
  const step = now => { const f = Math.min(1,(now-t0)/T), e = 1-Math.pow(1-f,3); placeHero(id, from+(to-from)*e); $("kmNow").textContent = Math.round(from+(to-from)*e); f<1 ? requestAnimationFrame(step) : done && done(); };
  requestAnimationFrame(step);
}

// ----- day logic: local date, resets at 00:00 -----
const dk = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
function rng(seed){ return () => { seed = (seed*1664525 + 1013904223) % 4294967296; return seed/4294967296; }; }
function todayCats(){
  const today = dk(new Date());
  if(DAYS[today]) return DAYS[today].map(id=>CATS.find(c=>c.id===id)).filter(Boolean);
  const pool = CATS.filter(c=>c.from<=today), n = Math.max(1, Math.floor(pool.length/8));
  const day = Math.round(new Date(today+"T12:00:00")/864e5), cycle = Math.floor(day/n), r = rng(cycle*7919+13);
  const order = pool.map(c=>[r(),c]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]); // same for everyone on the same date
  return order.slice((day%n)*8, (day%n)*8+8);
}
const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/&/g,"and").replace(/\bthe\b/g,"").replace(/[^a-z0-9]/g,"");
function lev(a,b){ const m=[...Array(b.length+1).keys()]; for(let i=1;i<=a.length;i++){ let p=m[0]; m[0]=i; for(let j=1;j<=b.length;j++){ const t=m[j]; m[j]=Math.min(m[j]+1,m[j-1]+1,p+(a[i-1]===b[j-1]?0:1)); p=t; } } return m[b.length]; }
function match(cat, input){
  const x = norm(input); if(!x) return null;
  let best = null;
  for(const a of cat.a){ for(const k of [norm(a[0]), ...a[2]]){
    const d = lev(x,k), ok = d===0 || (k.length>=5 && d<=1) || (k.length>=9 && d<=2);
    if(ok && (!best || d<best.d)) best = {a, d};
  }}
  return best && best.a;
}
const ride = km => km>=150 ? "took a WARP PORTAL" : km>=100 ? "flew a JETPACK" : km>=50 ? "drove a KART" : km>0 ? "walked" : "stayed put";
const tile = km => km>=150 ? "🟪" : km>=60 ? "🟩" : km>0 ? "🟨" : "⬛";

let st, cats, timer, t0, locked;
function save(){ store.set("run_"+st.day, st); }
function open(){
  const day = dk(new Date());
  cats = todayCats();
  st = store.get("run_"+day);
  if(!st || st.day!==day || st.ids.join()!==cats.map(c=>c.id).join()) st = {day, ids:cats.map(c=>c.id), i:0, km:0, log:[]};
  for(const id of ["home","game","end"]) $(id).style.display="none";
  $("run").style.display="block"; window.scrollTo(0,0);
  $("map").innerHTML = mapSVG("m"); ptLen = null;
  $("whereDay").textContent = new Date().toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"});
  placeHero("m", st.km); $("kmNow").textContent = st.km;
  st.i >= cats.length ? finish() : ask();
}
function ask(){
  locked = false; const c = cats[st.i];
  $("catBox").style.display="block"; $("rend").innerHTML="";
  $("cno").textContent = `CATEGORY ${st.i+1}/${cats.length}`;
  $("ctext").textContent = c.t;
  $("chint").textContent = `📺 The answers are hidden in our Short: ${c.s}`;
  $("ans").value=""; $("ans").disabled=false; $("res").innerHTML=""; $("ansForm").style.display="flex"; $("skipBtn").style.display="inline";
  $("ans").focus({preventScroll:true});
  t0 = performance.now(); clearInterval(timer); tick(); timer = setInterval(tick, 100);
}
function tick(){
  const left = Math.max(0, TIME-(performance.now()-t0)/1000);
  $("rsec").textContent = Math.ceil(left);
  $("rarc").style.strokeDashoffset = 276.5*(1-left/TIME);
  $("rarc").style.stroke = left<6 ? "#ef4444" : "#38bdf8";
  if(left<=0) answer($("ans").value);
}
function answer(input){
  if(locked) return; locked = true; clearInterval(timer);
  const c = cats[st.i], hit = match(c, input||""), km = hit ? hit[1] : 0, from = st.km;
  st.log.push({id:c.id, input:(input||"").slice(0,60), name:hit?hit[0]:null, km});
  st.km = Math.min(GOAL, st.km+km); st.i++; save();
  $("ansForm").style.display="none"; $("skipBtn").style.display="none";
  const max = Math.max(...c.a.map(a=>a[1]));
  $("res").innerHTML = `<div class="verdict2 ${hit?"ok":"bad"}">${hit ? `${esc(hit[0])} · +${km} km` : (input&&input.trim() ? `"${esc(input.trim())}" isn't on the list` : "No answer · +0 km")}</div>
    <div class="ride">${hit ? `You ${ride(km)}! ${km>=150?"Super rare answer.":km>=60?"Nice pick, not many think of that.":"Popular answer, everyone says that one."}` : "Watch the Short in the hint and you'll know it next time."}</div>
    <div class="alist">${c.a.slice().sort((a,b)=>a[1]-b[1]).map(a=>`<div class="arow${hit&&a[0]===hit[0]?" me":""}"><span>${esc(a[0])}</span><span class="bar"><i style="width:${Math.round(a[1]/max*100)}%"></i></span><span>${a[1]} km</span></div>`).join("")}</div>
    <button class="rnext" id="rnext" disabled>${st.i<cats.length?"NEXT CATEGORY →":"SEE MY RUN →"}</button>`;
  animateHero("m", from, st.km, ()=>{ const b=$("rnext"); if(b){ b.disabled=false; b.focus({preventScroll:true}); } });
  $("rnext").addEventListener("click", ()=> st.i<cats.length ? ask() : finish());
}
function finish(){
  clearInterval(timer); $("catBox").style.display="none";
  const km = st.km, best = store.get("run_best")||0; if(km>best) store.set("run_best", km);
  const tiles = st.log.map(l=>tile(l.km)).join(""), date = new Date().toLocaleDateString("en-GB",{day:"numeric",month:"short"});
  const where = WORLDS[Math.min(WORLDS.length-1, Math.floor(km/STEP))][0];
  $("rend").innerHTML = `<div class="big score">${km} KM</div>
    <h2 class="verdict">${km>=GOAL ? "YOU REACHED THE CHAMPION ARENA!" : "YOU MADE IT TO " + where}</h2>
    <div class="emo">${tiles}</div>
    <p class="cdn" id="mid"></p>
    <div class="row"><button class="btn hot" id="rcopy">COPY MY RUN</button><button class="btn" id="rback2">CLASSIC QUIZZES</button></div>
    <p class="sub" style="margin-top:16px">Post your km under today's Short. Best runs get a shout-out in the next video! Your best ever: ${Math.max(km,best)} km.</p>`;
  $("rcopy").addEventListener("click", async()=>{
    const txt = `Gaming in Numbers · WORLD RUN ${date}\n${tiles}\n${km}/${GOAL} km${km>=GOAL?" 🏆":""} · reached ${where}`;
    try{ await navigator.clipboard.writeText(txt); $("rcopy").textContent="COPIED!"; }catch(e){ $("rcopy").textContent="COPY FAILED"; }
    setTimeout(()=>{ if($("rcopy")) $("rcopy").textContent="COPY MY RUN"; }, 1600);
  });
  $("rback2").addEventListener("click", back);
  midnight();
}
function midnight(){
  const el = $("mid"); if(!el) return;
  const now = new Date(), next = new Date(now.getFullYear(), now.getMonth(), now.getDate()+1);
  const s = Math.floor((next-now)/1000), p = n=>String(n).padStart(2,"0");
  el.textContent = `New categories in ${p(Math.floor(s/3600))}:${p(Math.floor(s/60)%60)}:${p(s%60)} (resets at midnight)`;
  if(s<=0 && $("run").style.display==="block") open();
}
setInterval(midnight, 1000);
function back(){ clearInterval(timer); $("run").style.display="none"; $("home").style.display="block"; card(); window.scrollTo(0,0); }
function card(){
  const s = store.get("run_"+dk(new Date()));
  $("rcGo").textContent = s && s.i>=8 ? `TODAY: ${s.km} KM · SEE RESULT →` : s && s.i>0 ? "CONTINUE TODAY'S RUN →" : "PLAY TODAY'S RUN →";
}
$("rcArt").innerHTML = mapSVG("c", true); placeHero("c", 0);
$("runOpen").addEventListener("click", open);
$("runBack").addEventListener("click", back);
$("ansForm").addEventListener("submit", e=>{ e.preventDefault(); answer($("ans").value); });
$("skipBtn").addEventListener("click", ()=>answer(""));
card();
// self-check: every category has answers, unique ids, km in range, and aliases are normalised
console.assert(new Set(CATS.map(c=>c.id)).size===CATS.length && CATS.every(c=>c.a.length && c.a.every(a=>a[1]>0 && a[1]<=220 && a[2].every(k=>k===norm(k)))), "WORLD RUN data check failed");
}
