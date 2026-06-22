# Verb Builder

Select a VAI verb and a grammatical person, then choose the correct conjugated Ojibwe form. Covers all seven persons and eight core verbs from Chapter 3.

<div id="vb-root"></div>

<style>
#vb-root *{box-sizing:border-box}
#vb-root{font-family:inherit;margin:1rem 0}
.vb-wrap{border:0.5px solid #ccc;border-radius:10px;overflow:hidden}
.vb-hdr{background:#0D4F3C;color:#fff;padding:12px 16px;display:flex;align-items:center;justify-content:space-between}
.vb-hdr h3{font-size:16px;font-weight:500;margin:0;color:#fff}
.vb-sub{font-size:11px;color:#9FE1CB}
.vb-stats{display:flex;gap:14px;font-size:13px;color:#9FE1CB;align-items:center}
.vb-sn{font-weight:500;font-size:16px;color:#fff}
.vb-main{padding:16px}
.vb-q-card{background:#f8fdf9;border:1px solid #c8e6da;border-radius:10px;padding:20px;text-align:center;margin-bottom:14px}
.vb-verb-en{font-size:13px;color:#555;margin-bottom:4px}
.vb-prompt{font-size:22px;font-weight:600;color:#0D4F3C;margin-bottom:6px}
.vb-person{font-size:14px;color:#185FA5;font-weight:500}
.vb-choices{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}
.vb-ch{padding:11px;border:1px solid #ddd;border-radius:8px;background:#fff;cursor:pointer;font-size:14px;font-weight:500;text-align:center;font-family:inherit;transition:background .1s}
.vb-ch:hover{background:#f0f9f5;border-color:#0D4F3C}
.vb-ch.g{background:#E1F5EE;border-color:#5DCAA5;color:#085041;pointer-events:none}
.vb-ch.r{background:#FCEBEB;border-color:#F09595;color:#A32D2D;pointer-events:none}
.vb-ch.dim{opacity:.4;pointer-events:none}
.vb-explain{background:#f8f8f8;border-left:3px solid #0D4F3C;padding:8px 12px;border-radius:0 6px 6px 0;font-size:13px;color:#555;margin-bottom:10px;display:none}
.vb-explain.show{display:block}
.vb-actions{display:flex;gap:8px}
.vb-btn{padding:7px 16px;border:1px solid #ccc;border-radius:8px;background:#fff;cursor:pointer;font-size:13px;color:#555}
.vb-btn:hover{background:#f0f0f0}
.vb-btn.primary{background:#0D4F3C;color:#fff;border-color:#0D4F3C}
.vb-table{width:100%;border-collapse:collapse;font-size:13px;margin-bottom:14px}
.vb-table th{background:#0D4F3C;color:#fff;padding:6px 10px;text-align:left}
.vb-table td{padding:6px 10px;border-bottom:0.5px solid #eee}
.vb-table tr:nth-child(even) td{background:#f8f8f8}
.vb-result{text-align:center;padding:20px}
.vb-result h4{font-size:20px;font-weight:500;color:#0D4F3C;margin:0 0 8px}
</style>
<script>
(function(){
const VERBS=[
  {oj:'nibaa',en:'to sleep',
   forms:{sg1:'ninibaa',sg2:'ginibaa',sg3:'nibaa',pl1e:'ninibaaimin',pl1i:'ginibaaimin',pl2:'ginibaaim',pl3:'nibaaiwag'}},
  {oj:'wiisini',en:'to eat',
   forms:{sg1:'niwiisini',sg2:'giwiisini',sg3:'wiisini',pl1e:'niwiisiniimin',pl1i:'giwiisiniimin',pl2:'giwiisiniim',pl3:'wiisiniiwag'}},
  {oj:'bimose',en:'to walk',
   forms:{sg1:'nibimose',sg2:'gibimose',sg3:'bimose',pl1e:'nibimosemin',pl1i:'gibimosemin',pl2:'gibimosem',pl3:'bimosewag'}},
  {oj:'anokii',en:'to work',
   forms:{sg1:'ninanokii',sg2:'ginanokii',sg3:'anokii',pl1e:'ninanokiiimin',pl1i:'ginanokiiimin',pl2:'ginanokiiim',pl3:'anokiiwag'}},
  {oj:'giigido',en:'to speak',
   forms:{sg1:'nigiigido',sg2:'gigiigido',sg3:'giigido',pl1e:'nigiigidowin',pl1i:'gigiigidowin',pl2:'gigiigidow',pl3:'giigidowag'}},
  {oj:'mino-ayaa',en:'to be well',
   forms:{sg1:'nimino-ayaa',sg2:'gimino-ayaa',sg3:'mino-ayaa',pl1e:'nimino-ayaamin',pl1i:'gimino-ayaamin',pl2:'gimino-ayaam',pl3:'mino-ayaawag'}},
  {oj:'aakozi',en:'to be sick',
   forms:{sg1:'niaakozi',sg2:'giaakozi',sg3:'aakozi',pl1e:'niaakozimin',pl1i:'giaakozimin',pl2:'giaakozim',pl3:'aakoziiwag'}},
  {oj:'maajiaa',en:'to leave/depart',
   forms:{sg1:'nimaajiaa',sg2:'gimaajiaa',sg3:'maajiaa',pl1e:'nimaajiaamin',pl1i:'gimaajiaamin',pl2:'gimaajiaami',pl3:'maajiaawag'}},
];
const PERSONS=[
  {key:'sg1',label:'I (1st singular)'},
  {key:'sg2',label:'You (2nd singular)'},
  {key:'sg3',label:'He / She (3rd singular)'},
  {key:'pl1e',label:'We — exclusive (not you)'},
  {key:'pl1i',label:'We — inclusive (all of us)'},
  {key:'pl2',label:'You all (2nd plural)'},
  {key:'pl3',label:'They (3rd plural)'},
];
const PREFIX_NOTES={sg1:'ni- / nin- prefix',sg2:'gi- / gin- prefix',sg3:'no prefix — base form',pl1e:'ni- prefix + -min/-imin',pl1i:'gi- prefix + -min/-imin',pl2:'gi- prefix + -m/-im',pl3:'base + -wag/-iwag'};
let qs=[],qi=0,score=0,correct=0,answered=false;
function sh(a){return[...a].sort(()=>Math.random()-.5)}
function wrongForms(verb,personKey){
  const right=verb.forms[personKey];
  const others=Object.values(verb.forms).filter(f=>f!==right);
  const pool=sh(others);
  const picks=pool.slice(0,2);
  const otherVerbs=sh(VERBS.filter(v=>v.oj!==verb.oj));
  if(picks.length<3)picks.push(otherVerbs[0].forms[personKey]);
  return sh([right,...picks.slice(0,3)]);
}
function buildQs(){
  qs=[];
  VERBS.forEach(v=>{
    sh(PERSONS).slice(0,4).forEach(p=>{qs.push({verb:v,person:p});});
  });
  qs=sh(qs).slice(0,15);
}
function init(){
  buildQs();qi=0;score=0;correct=0;
  document.getElementById('vb-root').innerHTML=`<div class="vb-wrap">
<div class="vb-hdr"><div><h3>Verb Builder</h3><div class="vb-sub">VAI conjugation practice</div></div><div class="vb-stats"><div>Score <span class="vb-sn" id="vb-sc">0</span></div><div>Q <span class="vb-sn" id="vb-qi">1</span>/15</div></div></div>
<div class="vb-main" id="vb-main"></div></div>`;
  showRef();showQ();
}
function showRef(){
  const m=document.getElementById('vb-main');
  const tbl=document.createElement('details');
  tbl.style.cssText='margin-bottom:14px;border:1px solid #ddd;border-radius:8px;overflow:hidden';
  tbl.innerHTML=`<summary style="padding:8px 12px;cursor:pointer;font-size:13px;font-weight:500;color:#0D4F3C;background:#f8fdf9">Quick reference — VAI person prefixes</summary>
<div style="padding:10px 12px">
<table class="vb-table"><tr><th>Person</th><th>Prefix</th><th>Example (nibaa)</th></tr>
${PERSONS.map(p=>`<tr><td>${p.label}</td><td>${PREFIX_NOTES[p.key]}</td><td>${VERBS[0].forms[p.key]}</td></tr>`).join('')}</table></div>`;
  m.appendChild(tbl);
}
function showQ(){
  document.getElementById('vb-qi').textContent=qi+1;
  document.getElementById('vb-sc').textContent=score;
  answered=false;
  if(qi>=qs.length){showResult();return;}
  const {verb,person}=qs[qi];
  const opts=wrongForms(verb,person.key);
  const correct=verb.forms[person.key];
  const m=document.getElementById('vb-main');
  const ref=m.querySelector('details');
  m.innerHTML='';if(ref)m.appendChild(ref);
  const div=document.createElement('div');
  div.innerHTML=`<div class="vb-q-card">
<div class="vb-verb-en">Verb: <strong>${verb.en}</strong> (${verb.oj})</div>
<div class="vb-prompt">${person.label}</div>
<div class="vb-person">How do you say this in Ojibwe?</div></div>
<div class="vb-choices">${opts.map(o=>`<button class="vb-ch" onclick="vbPick('${o}','${correct}',this)">${o}</button>`).join('')}</div>
<div class="vb-explain" id="vb-ex"><strong>Breakdown:</strong> <code>${PREFIX_NOTES[person.key]}</code> + root <code>${verb.oj}</code><br>Person: ${person.label}</div>
<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="vb-btn" onclick="vbExplain()">Show breakdown</button><button class="vb-btn primary" id="vb-next" onclick="vbNext()" style="display:none">Next →</button></div>`;
  m.appendChild(div);
}
window.vbPick=function(choice,right,btn){
  if(answered)return;answered=true;
  const chs=document.querySelectorAll('.vb-ch');
  chs.forEach(b=>{
    if(b.textContent===right)b.classList.add('g');
    else if(b===btn&&choice!==right)b.classList.add('r');
    else b.classList.add('dim');
  });
  if(choice===right){score+=10;correct++;document.getElementById('vb-sc').textContent=score;}
  document.getElementById('vb-ex').classList.add('show');
  const nx=document.getElementById('vb-next');if(nx)nx.style.display='inline-block';
};
window.vbExplain=function(){const e=document.getElementById('vb-ex');if(e)e.classList.add('show');};
window.vbNext=function(){qi++;showQ();};
function showResult(){
  const m=document.getElementById('vb-main');
  m.innerHTML=`<div class="vb-result"><h4>Finished!</h4>
<p style="font-size:15px;color:#0D4F3C;font-weight:500">${correct} / ${qs.length} correct · Score: ${score}</p>
<p style="color:#888;font-size:13px">${correct>=12?'Excellent conjugation skills!':correct>=8?'Good progress — keep practicing!':'Review Chapter 3 VAI verb conjugation tables.'}</p>
<button class="vb-btn primary" onclick="vbRestart()" style="margin-top:12px">Play again</button></div>`;
}
window.vbRestart=init;
init();
})();
</script>

---

*Back to [Games Hub](index.md)*
