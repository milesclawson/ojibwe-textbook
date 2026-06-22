# Word Match Game

Flip cards to find matching pairs — each Ojibwe word paired with its English meaning. Choose your vocabulary set below.

<div id="wm-root"></div>

<style>
#wm-root *{box-sizing:border-box}
#wm-root{font-family:inherit;margin:1rem 0}
.wm-wrap{border:0.5px solid #ccc;border-radius:10px;overflow:hidden}
.wm-hdr{background:#0D4F3C;color:#fff;padding:12px 16px;display:flex;align-items:center;justify-content:space-between}
.wm-hdr h3{font-size:16px;font-weight:500;margin:0;color:#fff}
.wm-hdr .sub{font-size:11px;color:#9FE1CB}
.wm-ctrl{display:flex;align-items:center;gap:6px;padding:10px 14px;background:#f5f5f5;flex-wrap:wrap}
.wm-ctrl button{font-size:12px;padding:4px 10px;border-radius:6px;border:1px solid #ccc;background:transparent;cursor:pointer;color:#555}
.wm-ctrl button.act{background:#0D4F3C;color:#fff;border-color:#0D4F3C}
.wm-stats{margin-left:auto;display:flex;gap:10px;font-size:13px}
.wm-board{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:14px}
.wm-card{aspect-ratio:1.4;border:1px solid #ddd;border-radius:8px;cursor:pointer;display:flex;align-items:center;justify-content:center;text-align:center;padding:8px;font-size:13px;line-height:1.3;background:#fff;transition:transform .1s;position:relative}
.wm-card:hover:not(.mat):not(.fli){background:#f0f0f0;transform:scale(1.02)}
.wm-card.fli{background:#E1F5EE;border-color:#5DCAA5;color:#085041}
.wm-card.mat{background:#EAF3DE;border-color:#97C459;color:#3B6D11;cursor:default}
.wm-card.bad{background:#FCEBEB;border-color:#F09595;color:#A32D2D;animation:sk .3s}
.wm-card .lbl{font-size:10px;color:#999;position:absolute;top:4px;right:6px}
.wm-card .oj{font-weight:600;color:#0D4F3C}
.wm-card.fli .oj{color:#085041}
@keyframes sk{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.wm-win{background:#E1F5EE;border:1px solid #5DCAA5;border-radius:8px;margin:0 14px 14px;padding:12px 16px;text-align:center;color:#085041}
.wm-win h4{font-size:16px;font-weight:500;margin:0 0 4px}
.wm-btn{margin-top:8px;padding:6px 18px;background:#0D4F3C;color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:13px}
</style>
<script>
(function(){
const SETS={
  greetings:[{oj:'Aaniin',en:'Hello'},{oj:'Miigwech',en:'Thank you'},{oj:'Boozhoo',en:'Hello (formal)'},{oj:'Baanimaa',en:'See you later'},{oj:"Eya'",en:'Yes'},{oj:'Gaawiin',en:'No'},{oj:'Mii dash',en:"That's it / bye"},{oj:'Indoodem',en:'My clan'}],
  numbers:[{oj:'Bezhig',en:'One'},{oj:'Niizh',en:'Two'},{oj:'Niswi',en:'Three'},{oj:'Niiwin',en:'Four'},{oj:'Naanan',en:'Five'},{oj:'Ingodwaaswi',en:'Six'},{oj:'Niizhwaaswi',en:'Seven'},{oj:'Midaaswi',en:'Ten'}],
  nature:[{oj:'Aki',en:'Land / earth'},{oj:'Nibi',en:'Water'},{oj:'Giizis',en:'Sun / moon'},{oj:'Ishkode',en:'Fire'},{oj:'Noodin',en:'Wind'},{oj:'Manoomin',en:'Wild rice'},{oj:'Makwa',en:'Bear'},{oj:'Migizi',en:'Eagle'}],
  daily:[{oj:'Nibaa',en:'To sleep'},{oj:'Wiisini',en:'To eat'},{oj:'Bimose',en:'To walk'},{oj:'Anokii',en:'To work'},{oj:'Giigido',en:'To speak'},{oj:'Maajiaa',en:'To leave'},{oj:'Naawakwe',en:'Noon'},{oj:'Waaban',en:'Dawn'}],
  teachings:[{oj:'Nibwaakaawin',en:'Wisdom'},{oj:"Zaagi'idiwin",en:'Love'},{oj:'Minaadendamowin',en:'Respect'},{oj:"Aakode'ewin",en:'Courage'},{oj:'Gwayakwaadiziwin',en:'Honesty'},{oj:'Dabaadendiziwin',en:'Humility'},{oj:'Debwewin',en:'Truth'},{oj:'Minobimaadiziwin',en:'The good life'}],
};
let cat='greetings',cards=[],flipped=[],matched=0,rights=0,wrongs=0,locked=false,secs=0,tmr=null;
function sh(a){return a.sort(()=>Math.random()-.5)}
function render(){
  const r=document.getElementById('wm-root');
  const pairs=SETS[cat];
  r.innerHTML=`<div class="wm-wrap">
  <div class="wm-hdr"><div><h3>Word Match</h3><div class="sub">Find each Ojibwe word's English meaning</div></div><div style="font-size:11px;color:#9FE1CB">Pairs: <span id="wm-pf">0</span>/${pairs.length}</div></div>
  <div class="wm-ctrl" id="wm-ctrl"></div>
  <div class="wm-board" id="wm-board"></div>
  <div id="wm-win" style="display:none" class="wm-win"><h4>Miigwech! All pairs found!</h4><p id="wm-wmsg" style="font-size:13px;margin-bottom:8px"></p><button class="wm-btn" onclick="wmStart()">Play again</button></div>
  </div>`;
  const ctrl=document.getElementById('wm-ctrl');
  Object.keys(SETS).forEach(k=>{
    const b=document.createElement('button');
    b.textContent=k.charAt(0).toUpperCase()+k.slice(1);
    if(k===cat)b.className='act';
    b.onclick=()=>{cat=k;ctrl.querySelectorAll('button').forEach(x=>x.className='');b.className='act';wmStart();};
    ctrl.appendChild(b);
  });
  const sd=document.createElement('div');
  sd.className='wm-stats';
  sd.innerHTML=`<span id="wm-sr" style="color:#0F6E56;font-weight:500">0 ✓</span> <span id="wm-sw" style="color:#A32D2D;font-weight:500">0 ✗</span> <span id="wm-st" style="color:#185FA5;font-weight:500">0:00</span>`;
  ctrl.appendChild(sd);
  cards=[];flipped=[];matched=0;rights=0;wrongs=0;locked=false;
  clearInterval(tmr);secs=0;
  tmr=setInterval(()=>{secs++;const m=Math.floor(secs/60),s=secs%60;const el=document.getElementById('wm-st');if(el)el.textContent=m+':'+(s<10?'0':'')+s;},1000);
  pairs.forEach((p,i)=>{cards.push({id:i,type:'oj',text:p.oj,pair:i});cards.push({id:i+pairs.length,type:'en',text:p.en,pair:i});});
  sh(cards);
  const bd=document.getElementById('wm-board');
  cards.forEach((c,idx)=>{
    const el=document.createElement('div');
    el.className='wm-card';
    el.dataset.idx=idx;el.dataset.pair=c.pair;el.dataset.type=c.type;
    el.innerHTML=`<span class="lbl">${c.type.toUpperCase()}</span><span${c.type==='oj'?' class="oj"':''}>${c.text}</span>`;
    el.onclick=()=>wmFlip(idx);
    bd.appendChild(el);
  });
}
window.wmStart=function(){render();}
function wmFlip(idx){
  if(locked)return;
  const el=document.querySelector(`[data-idx="${idx}"]`);
  if(!el||el.classList.contains('mat')||el.classList.contains('fli'))return;
  el.classList.add('fli');flipped.push(idx);
  if(flipped.length===2){
    locked=true;
    const a=document.querySelector(`[data-idx="${flipped[0]}"]`);
    const b=document.querySelector(`[data-idx="${flipped[1]}"]`);
    if(a.dataset.pair===b.dataset.pair&&a.dataset.type!==b.dataset.type){
      rights++;matched++;
      const pf=document.getElementById('wm-pf');if(pf)pf.textContent=matched;
      const sr=document.getElementById('wm-sr');if(sr)sr.textContent=rights+' ✓';
      setTimeout(()=>{a.classList.remove('fli');a.classList.add('mat');b.classList.remove('fli');b.classList.add('mat');flipped=[];locked=false;
        if(matched===SETS[cat].length){clearInterval(tmr);const m=Math.floor(secs/60),s=secs%60;const w=document.getElementById('wm-win');if(w){w.style.display='block';document.getElementById('wm-wmsg').textContent=`Time: ${m}:${s<10?'0':''}${s} · Correct: ${rights} · Errors: ${wrongs}`;}},400);
    } else {
      wrongs++;const sw=document.getElementById('wm-sw');if(sw)sw.textContent=wrongs+' ✗';
      a.classList.add('bad');b.classList.add('bad');
      setTimeout(()=>{a.classList.remove('fli','bad');b.classList.remove('fli','bad');flipped=[];locked=false;},800);
    }
  }
}
render();
})();
</script>

---

*Back to [Games Hub](index.md)*
