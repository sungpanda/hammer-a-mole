'use strict';
const BG_W=718, BG_H=480;
const COLS=[69, 212, 355, 497, 640];
const ROWS=[189, 301, 421];
const HOLE_LIP=24;
const CHARS={
    bunny: {pts:10, coins:1, stay:1.0, weight:40, minLevel:1},
    tanuki: {pts:15, coins:1, stay:0.9, weight:30, minLevel:1},
    seal: {pts:20, coins:2, stay:0.75, weight:20, minLevel:2},
    hedgehog: {pts:-25, coins:0, stay:1.1, weight:10, minLevel:2, bad:true},
    dino: {pts:30, coins:3, stay:0.65, weight:12, minLevel:3}
};
const UPGRADES=[
    {id:'hammer', icon:'🔨', name:'Heavy Hammer', desc:'+3 points on every hit', max:5, cost:100},
    {id:'time', icon:'⏱️', name:'Extra Time', desc:'+4 seconds on every level', max:3, cost:300},
    {id:'sleepy', icon:'😴', name:'Sleepy Critters', desc:'Critters stay up 8% longer', max:5, cost:200},
    {id:'lucky', icon:'🍀', name:'Lucky Charm', desc:'+25% coins on every hit', max:5, cost:400},
    {id:'combo', icon:'💥', name:'Combo Master', desc:'Multiplier grows faster', max:2, cost:500},
    {id:'shield', icon:'🛡️', name:'Hedgehog Guard', desc:'Blocks one hedgehog hit', max:3, cost:1000}
];

const levelTarget = (l) => 100 + (l - 1) * 60 + (l - 1) ** 2 * 8;
const spawnDelay  = (l) => Math.max(260, 850 - l * 50);
const stayTime    = (l) => Math.max(380, 1500 - l * 80);
let state;
let spawnTimer, tickTimer;
 function newGame()
 {
    state={ level:1, score:0, coins:0, timeLeft:0, totalTime:30, combo:0, shield:0,
        running:false, after:'next', paused: false, total:0,
        upg:{hammer:0, time:0, sleepy:0,  lucky:0, combo:0}
    };
 }
newGame();
let best=1;
try{best=+localStorage.getItem('slap-best')||1;}catch(e){}

const $ = (id) => document.getElementById(id);
const board = $('board'), bg= $('bg'), overlay= $('overlay'), hammer=$('hammer'), backdrop=$('backdrop');
const pic = (name) => (window.ASSETS && window.ASSETS[name])||`assets/${name}.png`;
if (window.ASSETS) { hammer.src = pic('hammer'); bg.style.backgroundImage = `url(${pic('background')})`; }
 let audio, muted=false;
 function beep(freq, dur=0.08, type='square')
 {
    if(muted) return;
    try{
        audio=audio||new AudioContext();
        const osc = audio.createOscillator(), gain=audio.createGain();
        osc.type=type; osc.frequency.value=freq; gain.gain.value=0.05;
        osc.connect(gain); gain.connect(audio.destination);
        osc.start(); osc.stop(audio.currentTime+dur);
    } catch (e) {}
 }
const holes=[];
ROWS.forEach((y) => COLS.forEach((x) => {
const el = document.createElement('div');
const img = document.createElement('img');
el.className='hole';
img.draggable=false;
el.appendChild(img);
el.style.left=(x/BG_W*100)+'%';
el.style.top=((y+HOLE_LIP)/BG_H*100)+'%';
el.style.transform ='translate(-50%, -100%)';
board.appendChild(el);
const h ={ el, img, x, y, busy:false, hit:false, kind:null, timer:null };
img.addEventListener('pointerdown', () => whack(h));
holes.push(h);
}));
Object.keys(CHARS).forEach((k) => (new Image().src = pic('char-'+k)));
function pickKind(){
    const pool=Object.entries(CHARS).filter(([,c])=> c.minLevel <= state.level);
    const w = ([, c]) => (c.bad? Math.min(10+state.level*2, 24) : c.weight);
    let r = Math.random() * pool.reduce((sum ,e) => sum+w(e), 0);
    for(const e of pool){
        r -= w(e);
        if(r<0) return e[0];
    }
}
function puff(h, n, hit) {
    const k = board.clientWidth / BG_W;
    for(let i=0; i<n; i++)
    {
        const p = document.createElement('i');
        const a = Math.PI + Math.random() * Math.PI;
        const d = ((hit ? 30 : 18)+ Math.random() *(hit ? 34 : 22)) *k;
        p.className = 'puff' + (hit ? (Math.random() < .4 ? ' chip gold' : ' chip'): '');
        p.style.cssText = `left:${h.x/BG_W*100}%;
        top:${(h.y+HOLE_LIP-3)/BG_H*100}%;
        --dx:${Math.cos(a)*d*1.4}px;
        --dy:${Math.sin(a)*d}px;
        --s:${(0.7 + Math.random() * 0.9).toFixed(2)}`;
        board.appendChild(p);
        setTimeout(() => p.remove(), 700);
    }
}
function spawn() {
    const free = holes.filter((h) => !h.busy);
    if(!free.length) return;
    const h=free[Math.floor(Math.random()*free.length)];
    h.kind=pickKind();
    h.busy=true;
    h.hit=false;
    h.img.src=pic('char-' + h.kind);
    h.el.classList.add('up');
    puff(h,7);
    const c = CHARS [h.kind];
    const stay=stayTime(state.level)*c.stay*(1+0.08*state.upg.sleepy);
    h.timer=setTimeout(() => { if(!h.hit && !c.bad) { state.combo=0; updateHud(); } puff(h,3);retract(h);}, stay);
}
function retract(h){
    h.el.classList.remove('up', 'hit');
    setTimeout(() => (h.busy=false), 200);
}
function spawnLoop() {
    if(!state.running) return;
    spawn();
    spawnTimer=setTimeout(spawnLoop, spawnDelay(state.level)*(0.8 + Math.random()*0.4));
}

const mult=() => 1+Math.min(3,Math.floor(state.combo/ (5 - state.upg.combo)));
function whack(h){
    if(!state.running || state.paused || !h.busy || h.hit) return;
    h.hit=true;
    clearTimeout(h.timer);
    h.el.classList.add('hit');
    puff(h, 7, true);
    puff(h, 3);
    const c=CHARS[h.kind];
    if(c.bad){
        if(state.shield>0){ state.shield--; pop(h, 'Blocked!'); beep(500);}
        else{
            state.score=Math.max(0, state.score+c.pts); state.combo=0;
            pop(h, c.pts, true);
            beep(120, 0.25, 'sawtooth');
            board.classList.add('shake');
            setTimeout(() => board.classList.remove('shake'), 300);
        }
    } else{
        state.combo++;
        const gain=(c.pts+3*state.upg.hammer)*mult();
        state.score+=gain;
        state.coins+=Math.max(1, Math.round(c.coins*(1+0.25*state.upg.lucky)));
        pop(h, '+'+gain);
        beep(300+Math.min(state.combo, 20)*20);
    }
    setTimeout(() => retract(h), 220);
    updateHud();
    if(state.score >= levelTarget(state.level)) endLevel(true);
}

function pop(h, text, bad) {
    const p = document.createElement('div');
    p.className='pop' + (bad? ' bad' : '');
    p.textContent=text;
    p.style.left=(h.x/BG_W*100)+'%';
    p.style.top=((h.y-70)/BG_H*100)+'%';
    board.appendChild(p);
    setTimeout(() => p.remove(), 800);
}

function updateHud() {
    const target = levelTarget(state.level);
    $('level').textContent = state.level;
    $('score').textContent = state.score;
    $('target').textContent = target;
    $('time').textContent = Math.max(0, Math.ceil(state.timeLeft));
    $('coins').textContent = state.coins;
    $('mult').textContent = mult();
    $('shield').textContent = state.shield;
    $('scoreBar').style.width = Math.min(100, state.score/target*100)+'%';
    $('timeBar').style.width = Math.max(0, state.timeLeft/state.totalTime*100)+'%';
}
function runClock() {
    tickTimer = setInterval(() => {
        state.timeLeft -= 0.1;
        updateHud();
        if(state.timeLeft <= 0) endLevel(false);
    }, 100);
}
function startLevel() {
    overlay.classList.add('hidden');
    holes.forEach((h) => { clearTimeout(h.timer); retract(h); });
    state.score=0;
    state.combo=0;
    state.totalTime = state.timeLeft = 30 + 4*state.upg.time;
    state.running=true;
    setHue(((state.level-1)*35)%360);
    updateHud();
    spawnLoop();
    tickTimer = setInterval(() => {
        state.timeLeft -= 0.1;
        updateHud();
        if(state.timeLeft <= 0) endLevel(false);
    }, 100);

}
function endLevel(win) {
    if(!state.running) return;
    state.running = false;
    clearTimeout(spawnTimer);
    clearInterval(tickTimer);
    holes.forEach((h) => {
        clearTimeout(h.timer);
        retract(h);
    });
    hammer.style.display = 'none';
    if(win) {
        const left = state.timeLeft/state.totalTime;
        const stars = left>0.5?3 : left>0.25?2:1;
        const bonus = 25+state.level * 10+stars*15+Math.ceil(state.timeLeft);
        state.coins += bonus;
        state.total += state.score;
        state.after ='next';
        if(state.level +1 > best) { 
            best = state.level + 1;
            try { localStorage.setItem('slap-best', best); }
            catch(e){}
        }
    beep(523, 0.12);
    setTimeout(() => beep(659, 0.12), 130);
    setTimeout(() => beep(784, 0.25), 260);
    screen(`<h2>Level ${state.level} Clear! 🎉</h2>
        <div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        <p>Score ${state.score} / ${levelTarget(state.level)} &nbsp;|&nbsp; Bonus +🪙${bonus}</p><p>You have 🪙 ${state.coins}</p>
        <div><button data-act="shop">🛒 Shop</button>
        <button data-act="next">Next Level ▶</button></div>`);
} else {
    state.after = 'retry';
    submitScore();
    beep(200, 0.4, 'sawtooth');
    screen(`<h2>Time’s up! ⏰</h2>
            <p>Score ${state.score} / ${levelTarget(state.level)} - so close!</p>
            <p>Tip: spend 🪙 ${state.coins} in the shop, then try again.</p>
            <div><button data-act="retry">↻ Retry Level</button>
            <button data-act="shop">🛒 Shop</button>
            <button data-act="menu">Menu</button></div>`);
    }
}
const setHue = (deg) => {
    const f = deg ? `hue-rotate(${deg}deg)` : 'none';
    bg.style.filter = f;
    backdrop.style.filter = f;
    document.documentElement.style.setProperty('--hue', (deg || 0) + 'deg');
};
function screen(html) {
    overlay.innerHTML =`<div class="panel">${html}</div>`;
    overlay.classList.remove('hidden');
}
function showMenu() {
    overlay.classList.add('hidden');
    leaveGame();
    setHue(0);
    refreshSite();
    go('home');
}

function showIntro() {
    const fresh = Object.keys(CHARS).filter((k)=> CHARS[k].minLevel === state.level && state.level>1);
    const news = fresh.map((k) => `<div class="new">New critter! <img src="${pic('char-'+k)}"> ${CHARS[k].bad ? 'Avoid it!':'+'+ CHARS[k].pts}</div>`).join('');
    updateHud();
    screen(`<h1>Level ${state.level}</h1>
         <p>Reach <b>${levelTarget(state.level)}</b> points in <b>${30 + 4 * state.upg.time}</b> seconds</p>
        ${news}
        <button data-act="play">Start!</button>`);
}

function showShop( ) {
    const items=UPGRADES.map((u) => {
        const owned = u.id == 'shield' ? state.shield : state.upg[u.id];
        const price =  Math.round(u.cost*1.7**owned);
        const maxed = owned >= u.max;
        return `<div class="item"><div class="iname">${u.icon} ${u.name}</div><p class="idesc">${u.desc}</p><div class="own">Owned ${owned}/${u.max}</div>
        <button data-act="buy" data-id="${u.id}" ${maxed || state.coins<price ? 'disabled' : ''}>${maxed ? 'MAX' : '🪙 '+ price}</button></div>`;
    }).join('');
    screen(`<h2>🛒 Shop: 🪙 ${state.coins}</h2><div class="shop">${items}</div>
        <button data-act="done">${state.after === 'next' ? 'Next Level ▶' : '↻ Retry Level'}</button>`);
    }

function buy(id) {
    const u = UPGRADES.find((x) => x.id === id);
    if(!u) return;
    const owned = id === 'shield' ? state.shield : state.upg[id];
    const price = Math.round(u.cost*1.7**owned);
    if(owned >= u.max || state.coins<price) return;
    state.coins -= price;
    if(id === 'shield') state.shield++; else state.upg[id]++;
    beep(660, 0.1);
    showShop();
    }
function pauseGame() {
    if(!state.running || state.paused) return;
    state.paused = true;
    clearTimeout(spawnTimer);
    clearInterval(tickTimer);
    holes.forEach((h) => {
        clearTimeout(h.timer);
        retract(h);
    });
    hammer.style.display = 'none';
    screen(`<h2>⏸ Paused</h2> <p>Score ${state.score} / ${levelTarget(state.level)}</p>
    <button data-act="resume">Resume</button><button data-act="quit">Quit to Menu</button>`);
}
function resumeGame() {
    state.paused = false;
    overlay.classList.add('hidden');
    spawnLoop();
    runClock();
}
$('pause-button').addEventListener('click', pauseGame);
document.addEventListener('visibilitychange', () => {
    if(document.hidden) pauseGame();
});
document.addEventListener('keydown', (e) => {
    if(e.key !== 'Escape') return;
    if(state.paused)resumeGame(); else pauseGame();
});
const playerName = () => localStorage.getItem('slap-name') || 'Player';
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
function loadLocalScores() {
    try { return JSON.parse(localStorage.getItem('slap-scores') || '[]'); } catch(e) { return []; }
}
function saveLocalScore(entry){
    try{
        const all = loadLocalScores();
        const i = all.findIndex((r) => r.name === entry.name);
        if(i<0)all.push(entry);
        else if(entry.level>all[i].level || (entry.level === all[i].level && entry.total > all[i].total)) all[i] = entry;
        localStorage.setItem('slap-scores', JSON.stringify(all.slice(0, 10)));
    } catch(e) {}
}

function submitScore() {
    if(state.level === 1 && state.total === 0) return;
    saveLocalScore({name: playerName(), level: state.level, total: state.total});
}
function showLeaderboard() {
    const rows = loadLocalScores().sort((a, b) => b.level - a.level || b.total - a.total);
    $('lb-list').innerHTML = rows.length ? rows.map((r, i) => `<li><span class="rk">${['🥇','🥈','🥉'][i]|| '#' + (i+1)}</span>
    <span class="nm">${esc(r.name)}</span><span class="sc">Level ${r.level} · ${r.total} pts</span></li>`).join('') :
    '<li class="empty">No scores yet. Go play a game!</li>';
}

const actions = {
    start() { newGame(); go('home'); enterGame(showIntro); },
    help() { go('how'); },
    play() { startLevel(); },
    next() { state.level++; showIntro(); },
    retry() { showIntro(); },
    shop() { showShop(); },
    buy(id) { buy(id); },
    done() { state.after === 'next' ? actions.next() : actions.retry(); },
    menu() { showMenu(); },
    sound() { muted = !muted; refreshSite(); },
    leaders() { go('leaders' === 'x'? '' : 'leaderboard'); },
    resume()  { resumeGame(); },
    quit()    { state.running = false; state.paused = false; hammer.style.display = 'none'; showMenu(); },
    rename() {
    const n = (prompt('Your name (3-20 chars):', playerName()) || '').trim().slice(0, 20);
    if(n.length >= 3) { try { localStorage.setItem('slap-name', n); } catch(e) {} }
    showLeaderboard();},
};
overlay.addEventListener('click', (e) => {
    const act = e.target.dataset.act;
    if(act) { beep(440, 0.05); actions[act](e.target.dataset.id); }
});
const BD = { w: 2800, h: 1800, ox: 1041, oy: 720 };

function placeBackdrop() {
    const r = board.getBoundingClientRect();
    const sx = board.clientWidth / BG_W, sy = board.clientHeight / BG_H;
    const x = r.left + board.clientLeft, y = r.top + board.clientTop;
    backdrop.style.backgroundSize = `${BD.w * sx}px ${BD.h * sy}px`;
    backdrop.style.backgroundPosition = `${x - BD.ox * sx}px ${y - BD.oy * sy}px`;
}

let h0ff = 22;

function layout() {
   const w = board.getBoundingClientRect().width;
   const hw = Math.min(110, Math.max(48, w*0.09));
   hammer.style.width = hw + 'px';
   h0ff = hw*0.34;
   placeBackdrop();
}
addEventListener('resize', layout);
 function moveHammer(e) {
    if(!state.running || state.paused) { hammer.style.display = 'none'; return;}
    hammer.style.display = 'block';
    hammer.style.left = (e.clientX - h0ff) + 'px';
    hammer.style.top = (e.clientY - h0ff) + 'px';
 }
 board.addEventListener('pointermove', moveHammer);
 board.addEventListener('pointerleave', () => (hammer.style.display = 'none'));
 board.addEventListener('pointerdown', (e) => {
    moveHammer(e);
    hammer.classList.add('swing');
    setTimeout(() => hammer.classList.remove('swing'), 110);
 });

const cabinet = $('cabinet');
const playing = () => document.body.classList.contains('playing');
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function flip(change) {
    const a = board.getBoundingClientRect();
    change();
    const b = board.getBoundingClientRect();
    layout();
    if(reduceMotion() || !board.animate) return 0;
    const k = a.width / b.width;
    board.animate([
        {transformOrigin: '0 0', transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${k})`},
        {transformOrigin: '0 0', transform: 'none'}
    ], {duration: 520, easing: 'cubic-bezier(0.2,0.8,0.2,1)' });
    return 540;
}
function enterGame(then) {
    if(playing()) return then();
    scrollTo(0,0);
    const wait = flip(() => {document.body.classList.add('playing');
        cabinet.classList.add('zoom');});
    setTimeout(then, wait);
}
function leaveGame() {
    if(!playing()) return;
    hammer.style.display = 'none';
    flip(() => {document.body.classList.remove('playing');
        cabinet.classList.remove('zoom'); });
}
const PAGES=['home', 'how', 'critters', 'leaderboard'];
function renderCritters() {
    $('critter-grid').innerHTML = Object.entries(CHARS).map(([k, c]) => `<article class="card${c.bad ? ' bad' : ''}"><img src="${pic('char-' + k)}" alt=""><h3>${k[0].toUpperCase() + k.slice(1)}</h3>
    <p class="pts">${c.pts > 0 ? '+' : ''}${c.pts} points</p>
    <p>${c.bad ? 'Avoid it! Costs points and resets the combo count.' : `Earns ${c.coins} coin${c.coins > 1 ? 's' : ''}. `} Appears from level ${c.minLevel}.</p></article>`).join('');
}
function setPage(p) {
    if(!PAGES.includes(p)) p = 'home';
    document.body.dataset.page = p;
    if(p === 'leaderboard') showLeaderboard();
    if(p === 'critters') renderCritters();
    if(p === 'how') $('upgrade-list').innerHTML = UPGRADES.map((u) => `<li><span>${u.icon}</span><b>${u.name}</b>: ${u.desc}</li>`).join('');
    scrollTo(0, 0);
}
function go(p) {location.hash = p === 'home' ? '' : p; setPage(p);}
function route() { if(!playing()) setPage(location.hash.slice(1));}
addEventListener('hashchange', route);
function refreshSite() {
    $('best').textContent = best;
    $('soundBtn').textContent = muted ? '🔇 Sound: off' : '🔊 Sound: On';
}
document.querySelector('.site').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if(btn) { beep(440, 0.05); actions[btn.dataset.act]?.(btn.dataset.id);}  
});
board.addEventListener('click', () => {if(!playing()) actions.start(); });
setInterval(() => {if(!playing() && !document.hidden && document.body.dataset.page === 'home') spawn(); }, 750);

layout();
updateHud();
refreshSite();
route();
/*---------///|\\\this is done and made by 🐼Panda[Parshant]\\\|///---------*/