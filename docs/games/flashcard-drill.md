# Flashcard Drill

Timed 4-choice quiz — see the Ojibwe word, pick the correct English meaning as fast as you can. Choose a vocabulary set below. Track your streak and compete against your own best score.

<div id="fd-root"></div>

<style>
#fd-root *{box-sizing:border-box}
#fd-root{font-family:inherit;margin:1rem 0}
.fd-wrap{border:0.5px solid #ccc;border-radius:10px;overflow:hidden}
.fd-hdr{background:#0D4F3C;color:#fff;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px}
.fd-hdr h3{font-size:16px;font-weight:500;margin:0;color:#fff}
.fd-stats{display:flex;gap:14px;font-size:13px;color:#9FE1CB;align-items:center}
.fd-sn{font-weight:500;font-size:16px;color:#fff}
.fd-ctrl{display:flex;align-items:center;gap:6px;padding:10px 14px;background:#f5f5f5;flex-wrap:wrap}
.fd-ctrl button{font-size:12px;padding:4px 10px;border-radius:6px;border:1px solid #ccc;background:transparent;cursor:pointer;color:#555}
.fd-ctrl button.act{background:#0D4F3C;color:#fff;border-color:#0D4F3C}
.fd-main{padding:20px 16px}
.fd-card{background:#f8f8f8;border:1px solid #e0e0e0;border-radius:10px;padding:28px 20px;text-align:center;margin-bottom:14px;min-height:110px;display:flex;flex-direction:column;align-items:center;justify-content:center}
.fd-word{font-size:28px;font-weight:600;color:#0D4F3C;margin-bottom:6px}
.fd-hint{font-size:13px;color:#888}
.fd-timer{height:5px;background:#0D4F3C;border-radius:3px;margin-bottom:14px;transition:width .1s linear}
.fd-choices{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.fd-ch{padding:12px;border:1px solid #ddd;border-radius:8px;background:#fff;cursor:pointer;font-size:14px;text-align:center;transition:background .1s}
.fd-ch:hover{background:#f0f0f0}
.fd-ch.g{background:#E1F5EE;border-color:#5DCAA5;color:#085041;pointer-events:none}
.fd-ch.r{background:#FCEBEB;border-color:#F09595;color:#A32D2D;pointer-events:none}
.fd-ch.dim{opacity:.45;pointer-events:none}
.fd-result{text-align:center;padding:20px}
.fd-result h4{font-size:20px;font-weight:500;color:#0D4F3C;margin:0 0 8px}
.fd-result p{font-size:14px;color:#555;margin:0 0 4px}
.fd-btn{margin-top:12px;padding:8px 20px;background:#0D4F3C;color:#fff;border:none;border-radius:8px;font-size:14px;cursor:pointer}
.fd-streak{display:inline-block;background:#C8860A;color:#fff;font-size:12px;padding:2px 8px;border-radius:12px;margin-left:8px}
</style>
<script>
(function(){
const SETS={
  greetings:[{q:'Aaniin',a:'Hello / greeting'},{q:'Miigwech',a:'Thank you'},{q:'Boozhoo',a:'Hello (formal)'},{q:'Baanimaa',a:'See you later'},{q:"Eya'",a:'Yes'},{q:'Gaawiin',a:'No'},{q:'Mii dash',a:"That's it / farewell"},{q:'Indoodem',a:'My clan'},{q:'Indizhinikaaz',a:'My name is'},{q:'Bimaadizi',a:'To live / be alive'}],
  numbers:[{q:'Bezhig',a:'One (1)'},{q:'Niizh',a:'Two (2)'},{q:'Niswi',a:'Three (3)'},{q:'Niiwin',a:'Four (4)'},{q:'Naanan',a:'Five (5)'},{q:'Ingodwaaswi',a:'Six (6)'},{q:'Niizhwaaswi',a:'Seven (7)'},{q:'Ishwaaswi',a:'Eight (8)'},{q:'Zhaangaswi',a:'Nine (9)'},{q:'Midaaswi',a:'Ten (10)'}],
  nature:[{q:'Aki',a:'Land / earth'},{q:'Nibi',a:'Water'},{q:'Giizis',a:'Sun / moon'},{q:'Ishkode',a:'Fire'},{q:'Noodin',a:'Wind'},{q:'Manoomin',a:'Wild rice'},{q:'Makwa',a:'Bear'},{q:'Migizi',a:'Eagle'},{q:'Ziibi',a:'River'},{q:'Zaagaa\'igan',a:'Lake'}],
  verbs:[{q:'Nibaa',a:'To sleep'},{q:'Wiisini',a:'To eat'},{q:'Bimose',a:'To walk'},{q:'Anokii',a:'To work'},{q:'Giigido',a:'To speak'},{q:'Maajiaa',a:'To leave'},{q:'Mino-ayaa',a:'To be well'},{q:'Aakozi',a:'To be sick'},{q:'Inaajimo',a:'To tell a story'},{q:'Gikino\'amaago',a:'To learn'}],
  teachings:[{q:'Nibwaakaawin',a:'Wisdom'},{q:"Zaagi'idiwin",a:'Love'},{q:'Minaadendamowin',a:'Respect'},{q:"Aakode'ewin",a:'Courage'},{q:'Gwayakwaadiziwin',a:'Honesty'},{q:'Dabaadendiziwin',a:'Humility'},{q:'Debwewin',a:'Truth'},{q:'Minobimaadiziwin',a:'The good life'},{q:'Inaajimowin',a:'Story / narrative'},{q:'Nagamowin',a:'Song'}],
};
let cat='greetings',pool=[],qi=0,score=0,best=0,streak=0,total=10,timerW=100,timerInt=null,answered=false;
function sh(a){return[...a].sort(()=>Math.random()-.5)}
function init(){
  const root=document.getElementById('fd-root');
  root.innerHTML=`<div class="fd-wrap">
<div class="fd-hdr"><div><h3>Flashcard Drill</h3></div><div class="fd-stats"><div>Score <span class="fd-sn" id="fd-sc">0</span></div><div>Streak <span class="fd-sn" id="fd-sk">0</span><span class="fd-streak" id="fd-fire" style="display:none">🔥</span></div><div>Best <span class="fd-sn" id="fd-bs">0</span></div></div></div>
<div class="fd-ctrl" id="fd-ctrl"></div>
<div class="fd-main" id="fd-main"></div></div>`;
  const ctrl=document.getElementById('fd-ctrl');
  Object.keys(SETS).forEach(k=>{
    const b=document.createElement('button');
    b.textContent=k.charAt(0).toUpperCase()+k.slice(1);
    if(k===cat)b.className='act';
    b.onclick=()=>{cat=k;ctrl.querySelectorAll('button').forEach(x=>x.className='');b.className='act';startDrill();};
    ctrl.appendChild(b);
  });
  startDrill();
}
function startDrill(){
  pool=sh(SETS[cat]).slice(0,total);qi=0;score=0;streak=0;
  updateHUD();showQ();
}
function updateHUD(){
  const s=document.getElementById('fd-sc'),sk=document.getElementById('fd-sk'),bs=document.getElementById('fd-bs'),fi=document.getElementById('fd-fire');
  if(s)s.textContent=score;if(sk)sk.textContent=streak;if(bs)bs.textContent=best;
  if(fi)fi.style.display=streak>=3?'inline-block':'none';
}
function showQ(){
  clearInterval(timerInt);timerW=100;answered=false;
  if(qi>=pool.length){showResult();return;}
  const q=pool[qi];
  const wrong=SETS[cat].filter(x=>x.a!==q.a);
  const opts=sh([q,...sh(wrong).slice(0,3)]);
  const main=document.getElementById('fd-main');
  main.innerHTML=`<div style="font-size:12px;color:#888;margin-bottom:8px;text-align:right">Q ${qi+1}/${pool.length}</div>
<div class="fd-card"><div class="fd-word">${q.q}</div><div class="fd-hint">What does this mean?</div></div>
<div class="fd-timer" id="fd-tmr" style="width:100%"></div>
<div class="fd-choices" id="fd-opts"></div>`;
  const oc=document.getElementById('fd-opts');
  opts.forEach(o=>{
    const b=document.createElement('button');
    b.className='fd-ch';b.textContent=o.a;
    b.onclick=()=>answer(o.a===q.a,b,opts,q.a);
    oc.appendChild(b);
  });
  timerInt=setInterval(()=>{
    timerW-=1.67;
    const t=document.getElementById('fd-tmr');
    if(t)t.style.width=Math.max(0,timerW)+'%';
    if(timerW<=0){clearInterval(timerInt);if(!answered)timeOut(opts,q.a);}
  },100);
}
function answer(correct,btn,opts,correctA){
  if(answered)return;answered=true;clearInterval(timerInt);
  document.querySelectorAll('.fd-ch').forEach(b=>{
    if(b.textContent===correctA)b.classList.add('g');
    else if(b===btn&&!correct)b.classList.add('r');
    else b.classList.add('dim');
  });
  if(correct){score+=10+Math.floor(timerW/10);streak++;if(score>best)best=score;}
  else{streak=0;}
  updateHUD();qi++;setTimeout(showQ,800);
}
function timeOut(opts,correctA){
  answered=true;streak=0;updateHUD();
  document.querySelectorAll('.fd-ch').forEach(b=>{if(b.textContent===correctA)b.classList.add('g');else b.classList.add('dim');});
  qi++;setTimeout(showQ,900);
}
function showResult(){
  const pct=Math.round(score/((total*10+50))*100);
  document.getElementById('fd-main').innerHTML=`<div class="fd-result"><h4>${score>=total*12?'Excellent!':score>=total*7?'Good work!':'Keep practicing!'}</h4>
<p>Final score: <strong>${score}</strong> / ${total*20} &nbsp;·&nbsp; Best: <strong>${best}</strong></p>
<p style="color:#888">Approximate accuracy: ${Math.min(100,pct)}%</p>
<button class="fd-btn" onclick="fdRestart()">Play again</button></div>`;
}
window.fdRestart=startDrill;
init();
})();
</script>

---

*Back to [Games Hub](index.md)*
