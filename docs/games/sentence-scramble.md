# Sentence Scramble

Drag the scrambled words into the correct order to build a valid Ojibwe sentence. Use the hint button if you're stuck. Points decrease the more hints you use.

<div id="ss-root"></div>

<style>
#ss-root *{box-sizing:border-box}
#ss-root{font-family:inherit;margin:1rem 0}
.ss-wrap{border:0.5px solid #ccc;border-radius:10px;overflow:hidden}
.ss-hdr{background:#0D4F3C;color:#fff;padding:12px 16px;display:flex;align-items:center;justify-content:space-between}
.ss-hdr h3{font-size:16px;font-weight:500;margin:0;color:#fff}
.ss-stats{display:flex;gap:14px;font-size:13px;color:#9FE1CB;align-items:center}
.ss-sn{font-weight:500;font-size:16px;color:#fff}
.ss-main{padding:16px}
.ss-prog{font-size:12px;color:#888;margin-bottom:12px;text-align:right}
.ss-slot-row{min-height:54px;border:2px dashed #c8e6da;border-radius:8px;display:flex;flex-wrap:wrap;gap:6px;padding:8px;margin-bottom:10px;background:#f8fdf9;transition:border-color .2s}
.ss-slot-row.over{border-color:#0D4F3C;background:#E1F5EE}
.ss-bank{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;min-height:44px;padding:6px;border:1px solid #eee;border-radius:8px;background:#fff}
.ss-chip{padding:8px 14px;background:#0D4F3C;color:#fff;border-radius:6px;cursor:grab;font-size:14px;font-weight:500;user-select:none;border:none;transition:transform .1s,opacity .1s}
.ss-chip:hover{transform:scale(1.04)}
.ss-chip.in-slot{background:#185FA5}
.ss-chip.dragging{opacity:.4}
.ss-en{font-size:13px;color:#888;margin-bottom:10px;padding:8px;background:#f8f8f8;border-radius:6px;border-left:3px solid #0D4F3C;display:none}
.ss-en.show{display:block}
.ss-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.ss-btn{padding:7px 16px;border:1px solid #ccc;border-radius:8px;background:#fff;cursor:pointer;font-size:13px;color:#555}
.ss-btn:hover{background:#f0f0f0}
.ss-btn.primary{background:#0D4F3C;color:#fff;border-color:#0D4F3C}
.ss-btn.primary:hover{background:#0F6E56}
.ss-feedback{margin-top:10px;padding:10px 14px;border-radius:8px;font-size:14px;display:none}
.ss-feedback.ok{background:#E1F5EE;color:#085041;border:1px solid #5DCAA5;display:block}
.ss-feedback.bad{background:#FCEBEB;color:#A32D2D;border:1px solid #F09595;display:block}
.ss-result{text-align:center;padding:20px}
.ss-result h4{font-size:20px;font-weight:500;color:#0D4F3C;margin:0 0 8px}
</style>
<script>
(function(){
const SENTENCES=[
  {words:['Ninibaa','naawakwe','miinawaa','niwiisini'],en:'I sleep and then I eat at noon.',note:'naawakwe = noon; miinawaa = and then'},
  {words:['Gaawiin','nibimosessii'],en:'I do not walk.',note:'gaawiin + verb + ssii = negation'},
  {words:['Indizhinikaaz','Maria','miinawaa','indoodem','Makwa'],en:'My name is Maria and my clan is Bear.',note:'miinawaa connects two statements'},
  {words:['Wa\'aw','makwa','miskozii'],en:'This bear is red.',note:'wa\'aw = this (animate)'},
  {words:['Nimaajiaa','gikino\'amaadiiwigamigong'],en:'I leave for school.',note:'gikino\'amaadiiwigamig = school'},
  {words:['Zoogipon','noongom'],en:'It is snowing today.',note:'noongom = today/now; zoogipon is a VII verb'},
  {words:['Anishinaabe-akiing','omaa'],en:'This is Anishinaabe land.',note:'akiing = locative "on the land"'},
  {words:['Wiidookodaadimin','gaa-miinigooyang'],en:'Let us help one another with what we have been given.',note:'gaa-miinigooyang = what was given to us'},
  {words:['Nibwaakaawin','miinawaa','dabaadendiziwin'],en:'Wisdom and humility.',note:'miinawaa = and'},
  {words:['Inga-bimaadiz','anishinaabe-akiing'],en:'I will live on Anishinaabe land.',note:'inga- = I will (future tense)'},
];
let qi=0,score=0,hintsUsed=0,slotWords=[],bankWords=[],dragging=null;
function sh(a){return[...a].sort(()=>Math.random()-.5)}
function init(){
  document.getElementById('ss-root').innerHTML=`<div class="ss-wrap">
<div class="ss-hdr"><div><h3>Sentence Scramble</h3></div><div class="ss-stats"><div>Score <span class="ss-sn" id="ss-sc">0</span></div><div>Q <span class="ss-sn" id="ss-qi">1</span>/${SENTENCES.length}</div></div></div>
<div class="ss-main" id="ss-main"></div></div>`;
  showQ();
}
function showQ(){
  hintsUsed=0;slotWords=[];
  const s=SENTENCES[qi];
  bankWords=sh(s.words);
  renderQ(s);
}
function renderQ(s){
  const m=document.getElementById('ss-main');
  m.innerHTML=`<div class="ss-prog">Sentence ${qi+1} of ${SENTENCES.length} · Score: <strong>${score}</strong></div>
<p style="font-size:13px;color:#555;margin-bottom:10px">Drag the words into the correct order:</p>
<div class="ss-slot-row" id="ss-slots" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="ssDrop(event,'slot')"></div>
<div class="ss-bank" id="ss-bank" ondragover="event.preventDefault()" ondrop="ssDrop(event,'bank')"></div>
<div class="ss-en" id="ss-en"><strong>English:</strong> ${s.en}<br><span style="font-size:12px;color:#888">${s.note}</span></div>
<div class="ss-actions">
<button class="ss-btn" onclick="ssHint()">Hint (-3 pts)</button>
<button class="ss-btn" onclick="ssShowEn()">Show English (-2 pts)</button>
<button class="ss-btn primary" onclick="ssCheck()">Check ✓</button>
</div>
<div class="ss-feedback" id="ss-fb"></div>`;
  renderBank();renderSlots();
  document.getElementById('ss-sc').textContent=score;
  document.getElementById('ss-qi').textContent=qi+1;
}
function chip(word,from){
  const d=document.createElement('div');
  d.className='ss-chip'+(from==='slot'?' in-slot':'');
  d.textContent=word;d.draggable=true;d.dataset.word=word;d.dataset.from=from;
  d.addEventListener('dragstart',e=>{dragging={word,from};d.classList.add('dragging')});
  d.addEventListener('dragend',()=>d.classList.remove('dragging'));
  return d;
}
function renderBank(){const b=document.getElementById('ss-bank');if(!b)return;b.innerHTML='';bankWords.forEach(w=>b.appendChild(chip(w,'bank')));}
function renderSlots(){const s=document.getElementById('ss-slots');if(!s)return;s.innerHTML='';slotWords.forEach(w=>s.appendChild(chip(w,'slot')));}
window.ssDrop=function(e,target){
  e.preventDefault();
  const el=document.getElementById('ss-slots');if(el)el.classList.remove('over');
  if(!dragging)return;
  const {word,from}=dragging;dragging=null;
  if(from===target)return;
  if(from==='bank'&&target==='slot'){bankWords=bankWords.filter(w=>w!==word||bankWords.splice(bankWords.indexOf(w),1)&&false);bankWords=bankWords.filter((_,i)=>i>0||_(bankWords.splice(0,1)));
    const idx=bankWords.indexOf(word);if(idx>-1)bankWords.splice(idx,1);slotWords.push(word);}
  else if(from==='slot'&&target==='bank'){const idx=slotWords.indexOf(word);if(idx>-1)slotWords.splice(idx,1);bankWords.push(word);}
  renderBank();renderSlots();
};
window.ssHint=function(){
  hintsUsed++;
  const s=SENTENCES[qi];
  const nextCorrect=s.words[slotWords.length];
  if(!nextCorrect)return;
  const bi=bankWords.indexOf(nextCorrect);
  if(bi>-1){bankWords.splice(bi,1);slotWords.push(nextCorrect);}
  renderBank();renderSlots();
};
window.ssShowEn=function(){hintsUsed++;const e=document.getElementById('ss-en');if(e)e.classList.add('show');};
window.ssCheck=function(){
  const s=SENTENCES[qi];
  const correct=JSON.stringify(slotWords)===JSON.stringify(s.words);
  const fb=document.getElementById('ss-fb');
  if(!fb)return;
  if(correct){
    const pts=Math.max(5,20-hintsUsed*5);score+=pts;
    fb.className='ss-feedback ok';fb.innerHTML=`✓ Correct! +${pts} points<br><em style="font-size:12px">${s.en}</em>`;
    document.getElementById('ss-sc').textContent=score;
    qi++;
    setTimeout(()=>{if(qi>=SENTENCES.length)showResult();else showQ();},1200);
  } else {
    fb.className='ss-feedback bad';fb.textContent='Not quite — check the word order and try again.';
  }
};
function showResult(){
  document.getElementById('ss-main').innerHTML=`<div class="ss-result"><h4>Mii dash! All done!</h4>
<p style="font-size:15px;color:#0D4F3C;font-weight:500">Final score: ${score} / ${SENTENCES.length*20}</p>
<p style="color:#888;font-size:13px">You completed all ${SENTENCES.length} sentences.</p>
<button class="ss-btn primary" onclick="ssRestart()" style="margin-top:12px">Play again</button></div>`;
}
window.ssRestart=function(){qi=0;score=0;init();};
init();
})();
</script>

---

*Back to [Games Hub](index.md)*
