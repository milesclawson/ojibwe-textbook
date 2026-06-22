# Dodem Defense

Match each clan (dodem) to its traditional community responsibility before the timer runs out. All seven original dodems are included.

<div id="dd-root"></div>

<style>
#dd-root *{box-sizing:border-box}
#dd-root{font-family:inherit;margin:1rem 0}
.dd-wrap{border:0.5px solid #ccc;border-radius:10px;overflow:hidden}
.dd-hdr{background:#0D4F3C;color:#fff;padding:12px 16px;display:flex;align-items:center;justify-content:space-between}
.dd-hdr h3{font-size:16px;font-weight:500;margin:0;color:#fff}
.dd-sub{font-size:11px;color:#9FE1CB}
.dd-stats{display:flex;gap:14px;font-size:13px;color:#9FE1CB;align-items:center}
.dd-sn{font-weight:500;font-size:16px;color:#fff}
.dd-arena{padding:16px}
.dd-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;align-items:start}
.dd-clans{display:flex;flex-direction:column;gap:8px}
.dd-roles{display:flex;flex-direction:column;gap:8px}
.dd-clan{padding:10px 14px;border:1px solid #ccc;border-radius:8px;background:#fff;cursor:pointer;font-size:14px;font-weight:500;transition:background .15s,border-color .15s;display:flex;align-items:center;gap:8px}
.dd-clan:hover{background:#f0f9f5;border-color:#0D4F3C}
.dd-clan.selected{background:#0D4F3C;color:#fff;border-color:#0D4F3C}
.dd-clan.matched{background:#EAF3DE;border-color:#97C459;color:#3B6D11;cursor:default}
.dd-clan.wrong{background:#FCEBEB;border-color:#F09595;color:#A32D2D}
.dd-role{padding:10px 14px;border:1px solid #ccc;border-radius:8px;background:#fff;cursor:pointer;font-size:13px;transition:background .15s,border-color .15s}
.dd-role:hover{background:#f0f9f5;border-color:#0D4F3C}
.dd-role.matched{background:#EAF3DE;border-color:#97C459;color:#3B6D11;cursor:default}
.dd-role.flash-ok{background:#E1F5EE;border-color:#5DCAA5}
.dd-role.flash-bad{background:#FCEBEB;border-color:#F09595}
.dd-icon{font-size:18px}
.dd-timer-bar{height:5px;background:#0D4F3C;border-radius:3px;margin:0 16px 12px;transition:width .5s linear}
.dd-overlay{position:relative}
.dd-result{text-align:center;padding:24px 16px}
.dd-result h4{font-size:20px;font-weight:500;color:#0D4F3C;margin:0 0 8px}
.dd-btn{padding:8px 20px;background:#0D4F3C;color:#fff;border:none;border-radius:8px;font-size:14px;cursor:pointer;margin-top:12px}
.dd-streak{background:#C8860A;color:#fff;font-size:11px;padding:2px 7px;border-radius:10px;margin-left:6px}
</style>
<script>
(function(){
const DODEMS=[
  {name:'Makwa',en:'Bear',icon:'🐻',role:'Safety, healing & medicine'},
  {name:'Migizi',en:'Eagle',icon:'🦅',role:'Spirituality, vision & leadership'},
  {name:'Ajijaak',en:'Crane',icon:'🦢',role:'Leadership, oratory & diplomacy'},
  {name:'Mang',en:'Loon',icon:'🐦',role:'Leadership & oratory (paired with Crane)'},
  {name:'Giigoonh',en:'Fish',icon:'🐟',role:'Learning, philosophy & teaching'},
  {name:'Bizhiw',en:'Lynx',icon:'🐈',role:'Knowledge, arts & culture'},
  {name:'Waabizheshi',en:'Marten',icon:'🦝',role:'Trades & care for community'},
];
let selected=null,matched=0,score=0,secs=90,tmr=null,active=false;
function sh(a){return[...a].sort(()=>Math.random()-.5)}
let shuffledRoles=[];
function hud(){
  const s=document.getElementById('dd-sc'),t=document.getElementById('dd-tm'),m=document.getElementById('dd-mt');
  if(s)s.textContent=score;if(t)t.textContent=secs+'s';if(m)m.textContent=matched+'/'+DODEMS.length;
}
function init(){
  shuffledRoles=sh(DODEMS);
  document.getElementById('dd-root').innerHTML=`<div class="dd-wrap">
<div class="dd-hdr"><div><h3>Dodem Defense</h3><div class="dd-sub">Match each clan to its community role</div></div><div class="dd-stats"><div>Score <span class="dd-sn" id="dd-sc">0</span></div><div>Matched <span class="dd-sn" id="dd-mt">0/7</span></div><div>Time <span class="dd-sn" id="dd-tm">90s</span></div></div></div>
<div class="dd-timer-bar" id="dd-tbar" style="width:100%"></div>
<div class="dd-arena" id="dd-arena"></div>
</div>`;
  renderBoard();startTimer();active=true;
}
function renderBoard(){
  const a=document.getElementById('dd-arena');
  a.innerHTML=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div>
<div style="font-size:12px;color:#888;margin-bottom:6px;font-weight:500">CLANS</div>
<div id="dd-clans">${DODEMS.map((d,i)=>`<div class="dd-clan" id="dc${i}" onclick="ddPickClan(${i})">${d.icon} ${d.name} <span style="font-size:12px;color:#aaa;font-weight:400">(${d.en})</span></div>`).join('')}</div>
</div><div>
<div style="font-size:12px;color:#888;margin-bottom:6px;font-weight:500">RESPONSIBILITIES</div>
<div id="dd-roles">${shuffledRoles.map((d,i)=>`<div class="dd-role" id="dr${i}" onclick="ddPickRole(${i})">${d.role}</div>`).join('')}</div>
</div></div>
<div id="dd-fb" style="margin-top:10px;font-size:13px;min-height:20px;color:#888;text-align:center"></div>`;
}
window.ddPickClan=function(i){
  if(!active)return;
  document.querySelectorAll('.dd-clan').forEach(c=>c.classList.remove('selected'));
  const el=document.getElementById('dc'+i);
  if(el&&!el.classList.contains('matched')){el.classList.add('selected');selected={type:'clan',i};}
  if(selected&&selected.type==='role'){tryMatch(i,selected.i);}
};
window.ddPickRole=function(i){
  if(!active)return;
  if(selected&&selected.type==='clan'){tryMatch(selected.i,i);return;}
  document.querySelectorAll('.dd-role').forEach(c=>c.classList.remove('selected'));
  selected={type:'role',i};
};
function tryMatch(clanIdx,roleIdx){
  const clan=DODEMS[clanIdx];
  const role=shuffledRoles[roleIdx];
  const cl=document.getElementById('dc'+clanIdx);
  const rl=document.getElementById('dr'+roleIdx);
  selected=null;document.querySelectorAll('.dd-clan').forEach(c=>c.classList.remove('selected'));
  if(clan.role===role.role){
    score+=15;matched++;
    cl.classList.add('matched');rl.classList.add('matched');
    rl.classList.add('flash-ok');
    const fb=document.getElementById('dd-fb');if(fb)fb.textContent=`✓ ${clan.name} (${clan.en}) — ${clan.role}`;
    hud();
    if(matched===DODEMS.length){clearInterval(tmr);setTimeout(showResult,500);}
  } else {
    score=Math.max(0,score-3);
    cl.classList.add('wrong');rl.classList.add('flash-bad');
    const fb=document.getElementById('dd-fb');if(fb)fb.textContent=`✗ Not quite — try again`;
    setTimeout(()=>{cl.classList.remove('wrong');rl.classList.remove('flash-bad');},600);
    hud();
  }
}
function startTimer(){
  clearInterval(tmr);secs=90;
  tmr=setInterval(()=>{
    secs--;hud();
    const bar=document.getElementById('dd-tbar');
    if(bar)bar.style.width=Math.max(0,(secs/90)*100)+'%';
    if(secs<=0){clearInterval(tmr);if(matched<DODEMS.length)timeUp();}
  },1000);
}
function timeUp(){
  active=false;
  const a=document.getElementById('dd-arena');
  a.innerHTML=`<div class="dd-result"><h4>Time's up!</h4><p>You matched ${matched} of ${DODEMS.length} clans · Score: ${score}</p>
<button class="dd-btn" onclick="ddRestart()">Try again</button></div>`;
}
function showResult(){
  active=false;
  const a=document.getElementById('dd-arena');
  a.innerHTML=`<div class="dd-result"><h4>Miigwech! All matched!</h4>
<p style="font-size:15px;color:#0D4F3C;font-weight:500">Score: ${score} · Time left: ${secs}s</p>
<p style="color:#888;font-size:13px">You matched all seven original Anishinaabe dodems!</p>
<button class="dd-btn" onclick="ddRestart()">Play again</button></div>`;
}
window.ddRestart=function(){matched=0;score=0;selected=null;active=false;clearInterval(tmr);init();};
init();
})();
</script>

---

*Back to [Games Hub](index.md)*
