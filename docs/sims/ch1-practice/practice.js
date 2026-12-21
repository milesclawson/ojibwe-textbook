(function () {
'use strict';
/* Chapter 1 Practice Hub. Vanilla JS, no network calls. Progress stays in this browser (localStorage). */

const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
const CLANS = ITEMS.filter(i => i.cat === 'clan');

/* ---------- progress ---------- */
const KEY = 'oj.ch1.practice.v1';
let P = (function () {
  try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.obj) return x; } catch (e) {}
  return {obj: {}, item: {}, acts: {}, intro: '', profile: {name: '', clan: 'Makwa', origin: ''}};
})();
function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
function log(who, ok, act) {
  const objs = who.obj || who.objs || [];
  objs.forEach(o => { const a = P.obj[o] = P.obj[o] || []; a.push(ok ? 1 : 0); if (a.length > 12) a.shift(); });
  if (who.id) { const r = P.item[who.id] = P.item[who.id] || {r: 0, w: 0}; if (ok) r.r++; else r.w++; }
  if (act) P.acts[act] = (P.acts[act] || 0) + 1;
  save();
}

/* ---------- personalisation ---------- */
const prof = k => ({name: P.profile.name || 'Maria', origin: P.profile.origin || 'Duluth', clan: P.profile.clan || 'Makwa'})[k];
const ans = it => it.fill ? it.oj.replace('___', prof(it.fill)) : it.oj;
const enOf = it => it.fill ? it.en.replace('___', prof(it.fill)) : it.en;
const sayOf = it => it.say ? (it.fill ? it.say + ' ' + (it.fill === 'clan' ? ((CLANS.find(c => c.oj === prof('clan')) || {}).say || '') : prof(it.fill)) : it.say) : it.oj;
const norm = s => s.normalize('NFC').toLowerCase().replace(/[\u2018\u2019\u02bc`\u00b4]/g, "'").replace(/[?!.,;:]/g, '').replace(/\s+/g, ' ').trim();
const dictWord = it => (it.oj || it).replace(/___/g, '').replace(/[?!.,]/g, '').trim().split(' ')[0];

/* ---------- audio ---------- */
let voice = null;
function pickVoice() { if (!('speechSynthesis' in window)) return; const v = speechSynthesis.getVoices(); voice = v.find(x => /^en[-_]US/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null; }
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speak(text, slow) {
  if (!('speechSynthesis' in window)) { toast('Audio is not supported here. Use the Dictionary button for recordings.'); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); if (voice) u.voice = voice; u.rate = slow ? 0.5 : 0.85; speechSynthesis.speak(u);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]'); if (b) speak(b.dataset.say, b.dataset.slow === '1');
});
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 3200); }
const sayBtns = it => `<button class="icon" data-say="${esc(sayOf(it))}" aria-label="Hear ${esc(ans(it))}">🔊 Hear</button> <button class="icon" data-say="${esc(sayOf(it))}" data-slow="1" aria-label="Hear ${esc(ans(it))} slowly">🐢 Slow</button> <a class="dict" target="_blank" rel="noopener" href="https://ojibwe.lib.umn.edu/search?q=${encodeURIComponent(dictWord(it))}">📖 Dictionary</a>`;

/* ---------- ui helpers ---------- */
const stage = html => { const s = $('#stage'); s.innerHTML = html; window.scrollTo(0, 0); };
const live = t => { $('#live').textContent = t; };
const objline = list => `<div class="objline"><b>Objectives practiced here:</b><ul style="margin:.2rem 0 0 1.1rem;padding:0">${list.map(o => `<li>${esc(OBJECTIVES[o])}</li>`).join('')}</ul></div>`;
const bar = (i, n) => `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${i}"><span style="width:${(i / n) * 100}%"></span></div>`;
function menu(title, sub, objs, buttons, extra) {
  stage(`<h2>${title}</h2><p class="sub">${sub}</p>${objline(objs)}${extra || ''}<div class="row" id="menu">${buttons.map((b, i) => `<button class="btn" data-i="${i}">${b.label}</button>`).join('')}</div>`);
  $('#menu').addEventListener('click', e => { const b = e.target.closest('button'); if (b) buttons[+b.dataset.i].fn(); });
}
function distract(it, n, key) {
  let pool = ITEMS.filter(x => x.id !== it.id && x.cat === it.cat && (key === 'oj' ? ans(x) !== ans(it) : enOf(x) !== enOf(it)));
  if (pool.length < n) pool = pool.concat(ITEMS.filter(x => x.id !== it.id && x.cat !== it.cat));
  const seen = new Set([key === 'oj' ? ans(it) : enOf(it)]), out = [];
  for (const x of shuffle(pool)) { const v = key === 'oj' ? ans(x) : enOf(x); if (!seen.has(v)) { seen.add(v); out.push(x); } if (out.length === n) break; }
  return out;
}

/* ---------- spelling feedback ---------- */
function diffHTML(a, b) {
  const n = a.length, m = b.length, d = Array.from({length: n + 1}, () => Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) d[i][0] = i; for (let j = 0; j <= m; j++) d[0][j] = j;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  let i = n, j = m; const out = [];
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { out.push(a[i - 1] === b[j - 1] ? esc(a[i - 1]) : `<span class="bad">${esc(a[i - 1])}</span>`); i--; j--; }
    else if (i > 0 && d[i][j] === d[i - 1][j] + 1) { out.push(`<span class="extra">${esc(a[i - 1])}</span>`); i--; }
    else { out.push(`<span class="miss">${esc(b[j - 1])}</span>`); j--; }
  }
  return out.reverse().join('');
}
function hint(u, t) {
  const c = s => s.replace(/([aeiou])\1/g, '$1');
  if (c(u) === c(t) && u !== t) return 'Close. Check your double vowels (aa, ee, ii, oo). They change the word.';
  if (u.replace(/'/g, '') === t.replace(/'/g, '')) return "Almost. Don't forget the glottal stop (').";
  return 'Not quite. Compare your letters with the word below.';
}

/* ---------- question components ---------- */
function mcQ(box, q, next) {
  box.innerHTML = `<div class="big" style="font-size:1.25rem">${q.prompt}</div>${q.audio ? `<div class="row"><button class="icon" data-say="${esc(q.audio)}">🔊 Play</button><button class="icon" data-say="${esc(q.audio)}" data-slow="1">🐢 Slow</button></div>` : ''}
    <div class="opts" role="group">${q.options.map((o, i) => `<button data-i="${i}"><b>${'ABCD'[i]}.</b> ${esc(o.t)}</button>`).join('')}</div><div id="fb" aria-live="polite"></div><div id="nx"></div>`;
  if (q.audio) setTimeout(() => speak(q.audio), 250);
  const btns = box.querySelectorAll('.opts button');
  btns.forEach(b => b.addEventListener('click', () => {
    const o = q.options[+b.dataset.i]; btns.forEach(x => x.disabled = true);
    q.options.forEach((oo, i) => { if (oo.ok) btns[i].classList.add('good'); });
    if (!o.ok) b.classList.add('bad');
    $('#fb', box).innerHTML = `<div class="fb ${o.ok ? 'ok' : 'no'}">${o.ok ? '✓ Correct.' : '✗ Not quite.'} ${q.explain ? esc(q.explain) : ''}</div>`;
    live(o.ok ? 'Correct' : 'Not quite');
    $('#nx', box).innerHTML = '<button class="btn" id="go">Next →</button>'; $('#go', box).focus();
    $('#go', box).addEventListener('click', () => next(o.ok));
  }));
}
function typeQ(box, q, next) {
  let tries = 0, done = false;
  box.innerHTML = `<div class="big" style="font-size:1.25rem">${q.prompt}</div>${q.audio ? `<div class="row"><button class="icon" data-say="${esc(q.audio)}">🔊 Play</button><button class="icon" data-say="${esc(q.audio)}" data-slow="1">🐢 Slow</button></div>` : ''}
    <label class="sr" for="ti">Type the Ojibwe</label><input class="txt" id="ti" autocomplete="off" autocapitalize="none" spellcheck="false" lang="oj">
    <div class="row chars"><button type="button" data-ch="'" aria-label="Insert glottal stop apostrophe">'</button><span style="font-size:.85rem;color:#546e7a">glottal stop</span><button class="btn" id="chk" style="margin-left:auto">Check</button></div>
    <div id="fb" aria-live="polite"></div><div id="nx"></div>`;
  if (q.audio) setTimeout(() => speak(q.audio), 250);
  const inp = $('#ti', box); inp.focus();
  box.querySelector('.chars').addEventListener('click', e => { const b = e.target.closest('[data-ch]'); if (b && !done) { inp.value += b.dataset.ch; inp.focus(); } });
  function finish(ok) { done = true; inp.disabled = true; $('#chk', box).disabled = true; $('#nx', box).innerHTML = '<button class="btn" id="go">Next →</button>'; $('#go', box).focus(); $('#go', box).addEventListener('click', () => next(ok)); }
  function check() {
    if (done) return; const u = norm(inp.value); if (!u) { inp.focus(); return; }
    const t = norm(q.answer);
    if (u === t) { $('#fb', box).innerHTML = `<div class="fb ok">✓ Correct: <b>${esc(q.answer)}</b></div>`; live('Correct'); return finish(tries === 0); }
    tries++;
    if (tries === 1) { $('#fb', box).innerHTML = `<div class="fb hint">${hint(u, t)}</div><div class="diff" aria-label="Your answer compared with the target">${diffHTML(u, t)}</div><div style="font-size:.8rem;color:#546e7a">Wavy red = wrong letter · struck red = extra letter · yellow = missing letter</div><div class="fb hint">Try once more.</div>`; inp.focus(); }
    else { $('#fb', box).innerHTML = `<div class="fb no">The answer is <b>${esc(q.answer)}</b></div><div class="diff">${diffHTML(u, t)}</div>`; finish(false); }
  }
  $('#chk', box).addEventListener('click', check);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); done ? null : check(); } });
}
function runQuiz(qs, act, o) {
  o = o || {}; let i = 0, score = 0; const missed = [], per = {};
  function show() {
    if (i >= qs.length) return end();
    stage(`<div class="qhead">${esc(o.title || 'Practice')} · Question ${i + 1} of ${qs.length}</div>${bar(i, qs.length)}<div id="q"></div>`);
    const q = qs[i], box = $('#q');
    (q.kind === 'type' ? typeQ : mcQ)(box, q, ok => { log(q.item || {objs: q.objs}, ok, act); if (q.objs && q.item) log({objs: q.objs.filter(x => !(q.item.obj || []).includes(x))}, ok); (q.objs || []).forEach(ob => { per[ob] = per[ob] || [0, 0]; per[ob][1]++; if (ok) per[ob][0]++; }); if (ok) score++; else missed.push(q); i++; show(); });
  }
  function end() {
    const pct = Math.round(score / qs.length * 100);
    const perRows = o.byObj ? `<h3>By objective</h3><div class="pgrid">${Object.keys(per).map(k => `<div class="prow"><b>${esc(OBJECTIVES[k])}</b><div class="meter"><span style="width:${per[k][0] / per[k][1] * 100}%"></span></div>${per[k][0]} of ${per[k][1]} correct</div>`).join('')}</div>` : '';
    const rev = missed.filter(q => q.item).map(q => q.item);
    stage(`<h2>${score} of ${qs.length} correct (${pct}%)</h2><p class="sub">${pct >= 80 ? 'Strong work. Try a different activity next.' : pct >= 50 ? 'Getting there. Review the words below and go again.' : 'Keep going. Try the Learn tab first, then come back.'}</p>${perRows}
      ${rev.length ? `<h3>Words to review</h3>${rev.map(it => `<div class="prow"><b>${esc(ans(it))}</b> · ${esc(enOf(it))}<div class="row">${sayBtns(it)}</div></div>`).join('')}` : ''}
      <div class="row"><button class="btn" id="again">Practice again</button><button class="btn alt" id="home">Back to Start</button></div>`);
    $('#again').addEventListener('click', o.again || (() => ACT.home())); $('#home').addEventListener('click', () => select('home'));
  }
  show();
}

/* ---------- question makers ---------- */
const mcRead = it => ({kind: 'mc', item: it, objs: it.obj, prompt: `What does <b>${esc(ans(it))}</b> mean?`, options: shuffle([{t: enOf(it), ok: true}].concat(distract(it, 3, 'en').map(x => ({t: enOf(x)})))), explain: `${ans(it)} = ${enOf(it)}`});
const mcWrite = it => ({kind: 'mc', item: it, objs: it.obj, prompt: `How do you say <b>${esc(enOf(it))}</b> in Ojibwe?`, options: shuffle([{t: ans(it), ok: true}].concat(distract(it, 3, 'oj').map(x => ({t: ans(x)})))), explain: `${enOf(it)} = ${ans(it)}`});
const mcPron = it => ({kind: 'mc', item: it, objs: it.obj, prompt: `Which word does this pronunciation guide spell?<br><span class="big" style="font-family:ui-monospace,Menlo,monospace">${esc(it.pron)}</span>`, options: shuffle([{t: it.oj, ok: true}].concat(distract(it, 3, 'oj').map(x => ({t: x.oj})))), explain: `${it.pron} spells ${it.oj}`});
const mcListenEn = it => ({kind: 'mc', item: it, objs: it.obj, audio: sayOf(it), prompt: 'Listen. What does it mean?', options: shuffle([{t: enOf(it), ok: true}].concat(distract(it, 3, 'en').map(x => ({t: enOf(x)})))), explain: `${ans(it)} = ${enOf(it)}`});
const mcListenOj = it => ({kind: 'mc', item: it, objs: it.obj, audio: sayOf(it), prompt: 'Listen. Which written word did you hear?', options: shuffle([{t: ans(it), ok: true}].concat(distract(it, 3, 'oj').map(x => ({t: ans(x)})))), explain: `You heard ${ans(it)} (${enOf(it)})`});

/* ---------- activities ---------- */
const ACT = {};
const TABS = [['home', 'Start'], ['learn', 'Learn'], ['listen', 'Listen'], ['read', 'Read'], ['match', 'Match'], ['spell', 'Write'], ['fill', 'Fill in'], ['build', 'Build'], ['speak', 'Speak'], ['role', 'Role-play'], ['check', 'Quick Check'], ['prog', 'My Progress']];

function profileBar() {
  return `<div class="profile"><div><label for="pf-name">My name</label><input id="pf-name" value="${esc(P.profile.name)}" placeholder="Maria"></div><div><label for="pf-clan">My dodem (clan)</label><select id="pf-clan">${CLANS.map(c => `<option ${c.oj === P.profile.clan ? 'selected' : ''}>${c.oj}</option>`).join('')}</select></div><div><label for="pf-or">I am from</label><input id="pf-or" value="${esc(P.profile.origin)}" placeholder="Duluth"></div></div><p class="sub" style="margin-top:-.6rem;font-size:.82rem">Practice with your own details. They stay in this browser and are not sent anywhere.</p>`;
}
function bindProfile() {
  const set = () => { P.profile.name = $('#pf-name').value.trim(); P.profile.clan = $('#pf-clan').value; P.profile.origin = $('#pf-or').value.trim(); save(); };
  ['#pf-name', '#pf-clan', '#pf-or'].forEach(s => { const el = $(s); if (el) el.addEventListener('input', set); });
}

ACT.home = function () {
  const path = [['learn', 'Learn', 'See and say each word. Flip the cards.'], ['listen', 'Listen', 'Hear a word, pick what it means or how it is written.'], ['read', 'Read', 'Read Ojibwe words and pronunciation guides.'], ['match', 'Match', 'Pair words, clans and meanings.'], ['spell', 'Write', 'Type Ojibwe from a picture, a sound or a clue.'], ['fill', 'Fill in', 'Complete the chapter conversations.'], ['build', 'Build', 'Assemble sentences and order a conversation.'], ['speak', 'Speak', 'Record yourself and compare.'], ['role', 'Role-play', 'Introduce yourself, then thank a host at a feast.'], ['check', 'Quick Check', 'Mixed questions on every objective.']];
  stage(`<h2>Welcome. Aaniin!</h2><p class="sub">Practice the Chapter 1 language until the objectives feel easy. Work through the path in order, or jump to what you need.</p>${profileBar()}
    <h3>Chapter 1 objectives</h3><ul>${Object.keys(OBJECTIVES).map(k => `<li>${esc(OBJECTIVES[k])}</li>`).join('')}</ul>
    <h3>Suggested path</h3><ol class="path">${path.map(p => `<li><div><b>${p[1]}</b><br><span style="font-size:.9rem;color:#455a64">${p[2]}</span></div><button class="btn alt" data-go="${p[0]}">Open</button></li>`).join('')}</ol>
    <p class="sub">Tip: ten focused minutes a day beats one long session. Say every word out loud.</p>`);
  bindProfile();
  $('#stage').querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => select(b.dataset.go)));
};

ACT.learn = function () {
  let cat = 'all', deck = [], i = 0, flip = false;
  const build = () => { deck = ITEMS.filter(x => cat === 'all' || x.cat === cat); i = 0; flip = false; };
  function draw() {
    const it = deck[i];
    stage(`<h2>Learn</h2><p class="sub">Read the card, say it out loud, then flip it.</p>${objline(['greet', 'thanks', 'yesno', 'name', 'origin', 'clan', 'pron'])}
      <div class="row"><label for="cat">Set:</label><select id="cat" style="width:auto"><option value="all">All words</option>${Object.keys(CATS).map(k => `<option value="${k}" ${k === cat ? 'selected' : ''}>${CATS[k]}</option>`).join('')}</select></div>
      <div class="qhead">Card ${i + 1} of ${deck.length}</div>${bar(i + 1, deck.length)}
      <button class="card" id="card" aria-label="Card. Press to flip.">${flip
        ? `<div class="en">${esc(enOf(it))}</div>${it.pron ? `<div class="pron">${esc(it.pron)}</div>` : ''}${it.role ? `<div class="note">Role: ${esc(it.role)}</div>` : ''}${it.note ? `<div class="note">${it.note}</div>` : ''}`
        : `<div class="oj">${esc(ans(it))}</div><div class="note">Say it, then press to flip</div>`}</button>
      <div class="row">${sayBtns(it)}</div>
      <div class="row"><button class="btn alt" id="pv">← Back</button><button class="btn alt" id="fl">Flip</button><button class="btn alt" id="nx">Next →</button><button class="btn alt" id="sh">Shuffle</button></div>
      <div class="row"><span>How did that one feel?</span><button class="btn" id="got">✅ Got it</button><button class="btn alt" id="again">🔁 Need practice</button></div>`);
    const go = d => { i = (i + d + deck.length) % deck.length; flip = false; draw(); };
    $('#cat').addEventListener('change', e => { cat = e.target.value; build(); draw(); });
    $('#card').addEventListener('click', () => { flip = !flip; draw(); $('#card').focus(); });
    $('#fl').addEventListener('click', () => { flip = !flip; draw(); });
    $('#pv').addEventListener('click', () => go(-1)); $('#nx').addEventListener('click', () => go(1));
    $('#sh').addEventListener('click', () => { deck = shuffle(deck); i = 0; flip = false; draw(); });
    $('#got').addEventListener('click', () => { log(it, true, 'learn'); toast('Marked: got it'); go(1); });
    $('#again').addEventListener('click', () => { log(it, false, 'learn'); toast('We will come back to this one'); go(1); });
  }
  build(); draw();
};

ACT.listen = function () {
  const start = mode => () => runQuiz(sample(ITEMS.filter(x => !x.fill), 10).map(mode === 'en' ? mcListenEn : mcListenOj), 'listen', {title: 'Listen', again: ACT.listen});
  menu('Listen', 'Hear a word, then choose. Use the slow button as often as you like. The voice is a computer approximation; open the Dictionary on any word to hear a fluent speaker.', ['greet', 'thanks', 'yesno', 'name', 'origin', 'clan', 'pron'],
    [{label: '🔊 Hear it → pick the meaning', fn: start('en')}, {label: '🔊 Hear it → pick the written word', fn: start('oj')}]);
};

ACT.read = function () {
  const run = f => () => runQuiz(sample(ITEMS, 10).map(f), 'read', {title: 'Read', again: ACT.read});
  menu('Read', 'Read Ojibwe words and phrases. Notice the double vowels and the apostrophes.', ['greet', 'thanks', 'yesno', 'name', 'origin', 'clan', 'pron'],
    [{label: 'Ojibwe → English', fn: run(mcRead)}, {label: 'English → Ojibwe', fn: run(mcWrite)}, {label: 'Pronunciation guide → word', fn: () => runQuiz(sample(ITEMS.filter(x => x.pron), 10).map(mcPron), 'read', {title: 'Read', again: ACT.read})}]);
};

ACT.match = function () {
  const SETS = {
    greet: {label: 'Greetings ↔ English', items: () => ITEMS.filter(x => x.cat === 'greet'), L: ans, R: enOf},
    intro: {label: 'Introductions ↔ English', items: () => ITEMS.filter(x => x.cat === 'intro'), L: ans, R: enOf},
    clanA: {label: 'Dodems ↔ animals', items: () => CLANS, L: x => x.oj, R: x => x.en},
    clanR: {label: 'Dodems ↔ community role', items: () => CLANS, L: x => x.oj, R: x => x.role},
    pron: {label: 'Pronouns ↔ English', items: () => ITEMS.filter(x => x.cat === 'pron'), L: x => x.oj, R: enOf},
    say: {label: 'Words ↔ pronunciation guides', items: () => ITEMS.filter(x => x.pron && !x.fill), L: x => x.oj, R: x => x.pron},
    mix: {label: 'Mixed review', items: () => ITEMS.filter(x => !x.fill && x.cat !== 'clan'), L: x => x.oj, R: enOf}
  };
  function play(key) {
    const S = SETS[key], items = sample(S.items(), 6);
    const left = shuffle(items.map(x => ({id: x.id, t: S.L(x)}))), right = shuffle(items.map(x => ({id: x.id, t: S.R(x)})));
    let sel = null, done = 0, mistakes = 0; const firstTry = {};
    stage(`<h2>Match: ${S.label}</h2><p class="sub">Tap one item on the left, then its partner on the right.</p><div class="qhead" id="mc">0 of ${items.length} matched · 0 mistakes</div>
      <div class="mgrid" id="g"><div style="display:grid;gap:.5rem" id="L">${left.map(x => `<button data-s="L" data-id="${x.id}">${esc(x.t)}</button>`).join('')}</div><div style="display:grid;gap:.5rem" id="R">${right.map(x => `<button data-s="R" data-id="${x.id}">${esc(x.t)}</button>`).join('')}</div></div><div id="end"></div>`);
    $('#g').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.classList.contains('done')) return;
      if (b.dataset.s === 'L') { document.querySelectorAll('#L button').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = b; if (key !== 'say' && key !== 'clanA' && key !== 'clanR') { const it = ITEMS.find(x => x.id === b.dataset.id); if (it && it.say) speak(sayOf(it)); } return; }
      if (!sel) { toast('Pick an item on the left first'); return; }
      const id = sel.dataset.id, it = ITEMS.find(x => x.id === id);
      if (b.dataset.id === id) {
        sel.classList.remove('sel'); sel.classList.add('done'); b.classList.add('done'); sel.disabled = b.disabled = true; sel = null; done++;
        if (firstTry[id] === undefined) { firstTry[id] = true; log(it, true, 'match'); }
        live('Matched');
      } else { mistakes++; b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 350); if (firstTry[id] === undefined) { firstTry[id] = false; log(it, false, 'match'); } }
      $('#mc').textContent = `${done} of ${items.length} matched · ${mistakes} mistake${mistakes === 1 ? '' : 's'}`;
      if (done === items.length) $('#end').innerHTML = `<div class="fb ok">All matched with ${mistakes} mistake${mistakes === 1 ? '' : 's'}.</div><div class="row"><button class="btn" id="a">Play again</button><button class="btn alt" id="m">Choose another set</button></div>`, $('#a').addEventListener('click', () => play(key)), $('#m').addEventListener('click', ACT.match);
    });
  }
  menu('Match', 'Pair each item with its partner. First-try matches count toward your progress.', ['greet', 'thanks', 'yesno', 'name', 'origin', 'clan', 'pron'], Object.keys(SETS).map(k => ({label: SETS[k].label, fn: () => play(k)})));
};

ACT.spell = function () {
  const sets = {all: 'All words', greet: CATS.greet, intro: CATS.intro, clan: CATS.clan, pron: CATS.pron};
  let setKey = 'all';
  const pool = (mode) => ITEMS.filter(x => (setKey === 'all' || x.cat === setKey) && (mode === 'mask' ? /aa|ee|ii|oo|'/i.test(ans(x)) && !x.fill : true));
  function maskIt(s) { let n = 0; return s.replace(/aa|ee|ii|oo|'/gi, m => (n++ < 2 ? '__' : m)); }
  function go(mode) {
    const its = sample(pool(mode).filter(x => mode === 'listen' ? !x.fill : true), 8);
    const qs = its.map(it => {
      const base = {kind: 'type', item: it, objs: it.obj, answer: ans(it)};
      if (mode === 'copy') return Object.assign(base, {prompt: `Copy this word carefully. Say it as you type.<br><span class="big">${esc(ans(it))}</span><br><span style="font-size:.9rem">${esc(enOf(it))}</span>`});
      if (mode === 'en') return Object.assign(base, {prompt: `Write this in Ojibwe:<br><span class="big">${esc(enOf(it))}</span>`});
      if (mode === 'listen') return Object.assign(base, {audio: sayOf(it), prompt: 'Listen, then write what you hear.'});
      return Object.assign(base, {prompt: `Fill in the missing letters and type the whole word:<br><span class="big" style="font-family:ui-monospace,Menlo,monospace">${esc(maskIt(ans(it)))}</span><br><span style="font-size:.9rem">${esc(enOf(it))}</span>`});
    });
    if (!qs.length) { toast('No words in that set for this mode'); return; }
    runQuiz(qs, 'spell', {title: 'Write', again: ACT.spell});
  }
  menu('Write', 'Typing Ojibwe builds spelling. Use the apostrophe button for the glottal stop. Capital letters do not matter, but double vowels do.', ['greet', 'thanks', 'yesno', 'name', 'origin', 'clan', 'ind', 'pron'],
    [{label: '✏️ Copy it', fn: () => go('copy')}, {label: '✏️ From English', fn: () => go('en')}, {label: '✏️ From sound', fn: () => go('listen')}, {label: '✏️ Missing letters', fn: () => go('mask')}],
    `<div class="row"><label for="setk">Word set:</label><select id="setk" style="width:auto">${Object.keys(sets).map(k => `<option value="${k}">${sets[k]}</option>`).join('')}</select></div><p class="sub" style="font-size:.85rem">My name, clan and origin come from the Start tab.</p>`);
  $('#setk').addEventListener('change', e => { setKey = e.target.value; });
};

ACT.fill = function () {
  const BLANKOBJ = {aaniin: ['greet'], miigwech: ['thanks'], "eya'": ['yesno'], baanimaa: ['thanks'], dash: ['thanks'], ezhinikaazoyan: ['name'], indizhinikaaz: ['name', 'ind'], giin: ['pron'], dodemayan: ['clan'], indoodem: ['clan', 'ind']};
  function play(key, hard) {
    const C = CONVS[key], blanks = []; let idx = 0;
    const rows = C.lines.map(l => {
      const html = l.oj.split(/(\{\{.+?\}\})/).map(p => { const m = p.match(/^\{\{(.+)\}\}$/); if (!m) return esc(p); blanks.push(m[1]); const id = idx++; return hard ? `<input class="txt" id="b${id}" aria-label="Blank ${id + 1}" autocomplete="off" autocapitalize="none" spellcheck="false">` : `<select id="b${id}" aria-label="Blank ${id + 1}"><option value="">choose…</option>@@</select>`; }).join('');
      return `<tr><td class="w">${l.w}</td><td>${html}<div class="en">${esc(l.en)}</div></td></tr>`;
    }).join('');
    const bank = shuffle(Array.from(new Set(blanks.concat(C.extra))));
    stage(`<h2>Fill in: ${C.title}</h2><p class="sub">${hard ? 'Type the missing words.' : 'Choose the missing words from the list.'}</p>${hard ? '' : `<div class="prow"><b>Word bank:</b> ${bank.map(esc).join(' · ')}</div>`}
      <table class="conv">${rows.replace(/@@/g, bank.map(b => `<option>${esc(b)}</option>`).join(''))}</table>
      <div class="row"><button class="btn" id="ck">Check</button><button class="btn alt" id="rv">Show answers</button><button class="btn alt" id="sw">${hard ? 'Switch to word bank' : 'Switch to typing (harder)'}</button><button class="btn alt" id="cv">${key === 'c1' ? 'Try Conversation 2' : 'Try Conversation 1'}</button></div><div id="fb" aria-live="polite"></div>`);
    $('#ck').addEventListener('click', () => {
      let ok = 0; blanks.forEach((w, i) => { const el = $('#b' + i), good = norm(el.value) === norm(w); el.classList.toggle('r-ok', good); el.classList.toggle('r-no', !good); if (good) ok++; log({objs: BLANKOBJ[norm(w)] || ['greet']}, good, 'fill'); });
      $('#fb').innerHTML = `<div class="fb ${ok === blanks.length ? 'ok' : 'no'}">${ok} of ${blanks.length} correct${ok === blanks.length ? '. Read the whole conversation out loud with a partner.' : '. Fix the red ones and check again.'}</div>`;
    });
    $('#rv').addEventListener('click', () => { blanks.forEach((w, i) => { const el = $('#b' + i); el.value = w; el.classList.add('r-ok'); el.classList.remove('r-no'); }); });
    $('#sw').addEventListener('click', () => play(key, !hard)); $('#cv').addEventListener('click', () => play(key === 'c1' ? 'c2' : 'c1', hard));
  }
  menu('Fill in', 'Complete the two conversations from the chapter.', ['greet', 'thanks', 'yesno', 'name', 'clan', 'ind'],
    [{label: 'Conversation 1: greeting and goodbye', fn: () => play('c1', false)}, {label: 'Conversation 2: full introduction', fn: () => play('c2', false)}, {label: 'Conversation 1, typing', fn: () => play('c1', true)}, {label: 'Conversation 2, typing', fn: () => play('c2', true)}]);
};

ACT.build = function () {
  function sentences() {
    const list = shuffle(BUILD); let i = 0;
    function show() {
      if (i >= list.length) { stage(`<h2>All sentences built</h2><div class="row"><button class="btn" id="a">Again</button><button class="btn alt" id="b">Back</button></div>`); $('#a').addEventListener('click', sentences); $('#b').addEventListener('click', ACT.build); return; }
      const q = list[i], tiles = shuffle(q.tiles.concat(q.extra).map((t, k) => ({t, k}))); let chosen = [];
      stage(`<div class="qhead">Sentence ${i + 1} of ${list.length}</div>${bar(i, list.length)}<div class="big" style="font-size:1.25rem">Build this in Ojibwe: ${esc(q.en)}</div><p class="sub">Tap tiles to build the sentence. Tap a tile in your sentence to remove it.</p>
        <div class="tiles" id="ans" aria-label="Your sentence"></div><div class="tiles" id="bank" aria-label="Available tiles"></div><div id="fb" aria-live="polite"></div>
        <div class="row"><button class="btn" id="ck">Check</button><button class="btn alt" id="cl">Clear</button><button class="btn alt" id="hr">🔊 Hear the answer</button></div>`);
      const draw = () => {
        $('#ans').innerHTML = chosen.map((c, n) => `<button class="tile" data-n="${n}">${esc(c.t)}</button>`).join('');
        $('#bank').innerHTML = tiles.map(t => `<button class="tile ${chosen.includes(t) ? 'used' : ''}" data-k="${t.k}" ${chosen.includes(t) ? 'disabled' : ''}>${esc(t.t)}</button>`).join('');
      }; draw();
      $('#bank').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { chosen.push(tiles.find(t => t.k === +b.dataset.k)); draw(); } });
      $('#ans').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) { chosen.splice(+b.dataset.n, 1); draw(); } });
      $('#cl').addEventListener('click', () => { chosen = []; draw(); });
      const it = ITEMS.find(x => x.id === q.id);
      $('#hr').addEventListener('click', () => speak(q.tiles.join(' ').replace(/[,']/g, m => m === ',' ? '' : "'")));
      $('#ck').addEventListener('click', () => {
        const ok = norm(chosen.map(c => c.t).join(' ')) === norm(q.tiles.join(' '));
        log(it ? it : {objs: q.obj}, ok, 'build'); if (it) log({objs: q.obj.filter(x => !it.obj.includes(x))}, ok);
        $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}">${ok ? '✓ Correct: ' : '✗ Not yet. The sentence is: '}<b>${esc(q.tiles.join(' '))}</b></div><div class="row"><button class="btn" id="nx">Next →</button></div>`; $('#nx').addEventListener('click', () => { i++; show(); }); $('#nx').focus();
      });
    }
    show();
  }
  function order(key) {
    const C = CONVS[key], correct = C.lines.map((l, n) => ({n, t: l.oj.replace(/\{\{|\}\}/g, ''), en: l.en, w: l.w}));
    let cur = shuffle(correct);
    const draw = (mark) => {
      stage(`<h2>Order the conversation</h2><p class="sub">${esc(C.title)}. Use the arrows to put the lines in the right order.</p><ul class="ord" id="ol">${cur.map((l, i) => `<li class="${mark ? (l.n === i ? 'good' : 'bad') : ''}"><span><b>${l.w}:</b> ${esc(l.t)}</span><button class="icon" data-u="${i}" aria-label="Move up">↑</button><button class="icon" data-d="${i}" aria-label="Move down">↓</button></li>`).join('')}</ul><div id="fb" aria-live="polite"></div>
        <div class="row"><button class="btn" id="ck">Check order</button><button class="btn alt" id="sh">Shuffle</button><button class="btn alt" id="ot">${key === 'c1' ? 'Conversation 2' : 'Conversation 1'}</button></div>`);
      $('#ol').addEventListener('click', e => { const u = e.target.closest('[data-u]'), d = e.target.closest('[data-d]'); const i = u ? +u.dataset.u : d ? +d.dataset.d : -1; if (i < 0) return; const j = u ? i - 1 : i + 1; if (j < 0 || j >= cur.length) return; [cur[i], cur[j]] = [cur[j], cur[i]]; draw(false); });
      $('#ck').addEventListener('click', () => { const ok = cur.every((l, i) => l.n === i); log({objs: ['greet', 'thanks', 'name']}, ok, 'build'); draw(true); $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}">${ok ? '✓ In order. Read it aloud with a partner.' : 'Green lines are in the right place. Fix the red ones.'}</div>`; });
      $('#sh').addEventListener('click', () => { cur = shuffle(correct); draw(false); });
      $('#ot').addEventListener('click', () => order(key === 'c1' ? 'c2' : 'c1'));
    };
    draw(false);
  }
  menu('Build', 'Put words and conversations together.', ['greet', 'thanks', 'yesno', 'name', 'origin', 'clan'], [{label: '🧩 Build sentences from tiles', fn: sentences}, {label: '↕️ Order Conversation 1', fn: () => order('c1')}, {label: '↕️ Order Conversation 2', fn: () => order('c2')}]);
};

ACT.speak = function () {
  let deck = shuffle(ITEMS), i = 0, mem = false, url = null, mr = null, stream = null;
  function draw() {
    const it = deck[i];
    stage(`<h2>Speak</h2><p class="sub">Listen, say it, record yourself, and compare.</p>${objline(['greet', 'thanks', 'yesno', 'name', 'origin', 'clan'])}
      <div class="qhead">Word ${i + 1} of ${deck.length}</div>${bar(i + 1, deck.length)}
      <label style="display:block;margin:.3rem 0"><input type="checkbox" id="mem" ${mem ? 'checked' : ''}> From memory: hide the Ojibwe and show only the English</label>
      <div class="say"><div class="big" id="word">${mem ? esc(enOf(it)) : esc(ans(it))}</div><div>${mem ? '' : esc(enOf(it))}</div>${it.pron && !mem ? `<div style="font-family:ui-monospace,Menlo,monospace;margin:.3rem 0">${esc(it.pron)}</div>` : ''}${mem ? '<button class="icon" id="rvl">Show the answer</button>' : ''}
        <h3>1. Listen</h3><div class="row">${sayBtns(it)}</div>
        <h3>2. Say it, then record</h3><div class="row"><button class="btn" id="rec">⏺ Record</button><span id="rs" style="font-size:.9rem"></span></div><div id="pl"></div>
        <h3>3. How did it sound?</h3><div class="row"><button class="btn" id="ok">✅ Clear</button><button class="btn alt" id="no">🔁 Need practice</button></div>
        <p class="sub" style="font-size:.82rem">Recordings stay on your device and are not saved. Ask a partner or your teacher to listen too.</p></div>
      <div class="row"><button class="btn alt" id="pv">← Back</button><button class="btn alt" id="nx">Next →</button></div>`);
    url = null; mr = null;
    $('#mem').addEventListener('change', e => { mem = e.target.checked; draw(); });
    if ($('#rvl')) $('#rvl').addEventListener('click', () => { $('#word').textContent = ans(it); });
    $('#rec').addEventListener('click', async () => {
      const b = $('#rec');
      if (mr && mr.state === 'recording') { mr.stop(); return; }
      try {
        stream = await navigator.mediaDevices.getUserMedia({audio: true}); const chunks = []; mr = new MediaRecorder(stream);
        mr.ondataavailable = e => chunks.push(e.data);
        mr.onstop = () => { stream.getTracks().forEach(t => t.stop()); url = URL.createObjectURL(new Blob(chunks, {type: mr.mimeType})); b.classList.remove('rec'); b.textContent = '⏺ Record again'; $('#rs').textContent = ''; $('#pl').innerHTML = `<p>Your recording:</p><audio controls src="${url}"></audio>`; };
        mr.start(); b.classList.add('rec'); b.textContent = '⏹ Stop'; $('#rs').textContent = 'Recording…';
      } catch (e) { toast('Microphone not available here. Say it out loud and use the partner check.'); }
    });
    const next = d => { if (mr && mr.state === 'recording') mr.stop(); i = (i + d + deck.length) % deck.length; draw(); };
    $('#ok').addEventListener('click', () => { log(it, true, 'speak'); next(1); }); $('#no').addEventListener('click', () => { log(it, false, 'speak'); next(1); });
    $('#pv').addEventListener('click', () => next(-1)); $('#nx').addEventListener('click', () => next(1));
  }
  draw();
};

ACT.role = function () {
  const nm = () => prof('name'), cl = () => prof('clan'), og = () => prof('origin');
  const SC = {
    s1: {title: 'First day at the gathering', steps: () => [
      {nar: 'You walk into a community gathering. An elder greets you.', npc: ['Aaniin!', 'ah neen', 'Hello!'], opts: [['Aaniin!', 1], ['Baanimaa.', 0], ['Gaawiin.', 0]], objs: ['greet'], why: 'Aaniin! is a greeting. Baanimaa is goodbye.'},
      {nar: 'The elder wants to know who you are.', npc: ['Aaniin ezhinikaazoyan?', 'ah neen eh zhin ih kah zo yan', 'What is your name?'], opts: [[`Indizhinikaaz ${nm()}.`, 1], [`Indoodem ${cl()}.`, 0], ["Eya'.", 0]], objs: ['name', 'ind'], why: 'Indizhinikaaz means "my name is". Indoodem is for your clan.'},
      {nar: 'Next, they ask where you are from.', npc: ['Aandi wenjibaayan?', 'ahn dee wen jih bay an', 'Where are you from?'], opts: [[`Indoonjibaa ${og()}.`, 1], [`Indizhinikaaz ${nm()}.`, 0], ['Miigwech.', 0]], objs: ['origin', 'ind'], why: 'Indoonjibaa means "I am from".'},
      {nar: 'Now they ask about your clan.', npc: ['Aaniin dodemayan?', 'ah neen doh deh mah yan', 'What is your clan?'], opts: [[`Indoodem ${cl()}.`, 1], [`Indoonjibaa ${og()}.`, 0], ['Gaawiin.', 0]], objs: ['clan', 'ind'], why: 'Indoodem means "my clan is".'},
      {nar: 'The elder thanks you for coming.', npc: ['Miigwech gaa-bi-izhaayan.', 'mee gwech gah bee ih zhah yan', 'Thank you for coming.'], opts: [["Eya', miigwech.", 1], ['Aaniin ezhinikaazoyan?', 0], ['Gaawiin.', 0]], objs: ['thanks', 'yesno'], why: "Eya', miigwech. means yes, thank you."},
      {nar: 'It is time to part.', npc: ['Baanimaa.', 'bah nee mah', 'See you later.'], opts: [['Mii dash.', 1], ['Aaniin!', 0], ['Aandi wenjibaayan?', 0]], objs: ['thanks'], why: 'Mii dash is a closing phrase.'}]},
    s2: {title: 'At the feast table (AIS 130 link)', steps: () => [
      {nar: 'You arrive at a community feast. The host welcomes you.', npc: ['Boozhoo!', 'boo zhoo', 'Hello! (formal)'], opts: [['Boozhoo!', 1], ['Aaniin!', 1], ['Baanimaa.', 0]], objs: ['greet', 'food'], why: 'Boozhoo and Aaniin are both greetings.'},
      {nar: 'The host asks your name before you eat.', npc: ['Aaniin ezhinikaazoyan?', 'ah neen eh zhin ih kah zo yan', 'What is your name?'], opts: [[`Indizhinikaaz ${nm()}.`, 1], [`Indoodem ${cl()}.`, 0], ['Gaawiin.', 0]], objs: ['name', 'food'], why: 'Say your name with Indizhinikaaz.'},
      {nar: '(The host hands you a bowl of food.)', npc: null, opts: [['Miigwech.', 1], ['Gaawiin.', 0], ['Baanimaa.', 0]], objs: ['thanks', 'food'], why: 'Miigwech means thank you. Say it to anyone who gives you food.'},
      {nar: '(The host asks, in English, if you would like more. You would.)', npc: null, opts: [["Eya', miigwech.", 1], ['Gaawiin.', 0], ['Baanimaa.', 0]], objs: ['yesno', 'food'], why: "Eya' is yes, and miigwech is thank you."},
      {nar: '(The feast is over and you are heading home.)', npc: null, opts: [['Miigwech. Baanimaa!', 1], ['Aaniin dodemayan?', 0], ['Indoodem ' + cl() + '.', 0]], objs: ['thanks', 'food'], why: 'Thank your host, then say goodbye.'}]}
  };
  function play(key) {
    const steps = SC[key].steps(); let i = 0, score = 0;
    function show() {
      if (i >= steps.length) { stage(`<h2>Scene complete: ${score} of ${steps.length}</h2><p class="sub">Now do it again out loud with a partner, taking both parts.</p><div class="row"><button class="btn" id="a">Again</button><button class="btn alt" id="b">Back</button></div>`); $('#a').addEventListener('click', () => play(key)); $('#b').addEventListener('click', ACT.role); return; }
      const s = steps[i], opts = shuffle(s.opts.map(o => ({t: o[0], ok: !!o[1]})));
      stage(`<div class="qhead">${esc(SC[key].title)} · Step ${i + 1} of ${steps.length}</div>${bar(i, steps.length)}<p><i>${esc(s.nar)}</i></p>${s.npc ? `<div class="say"><span class="big">${esc(s.npc[0])}</span><br><span style="font-size:.9rem">${esc(s.npc[2])}</span> <button class="icon" data-say="${esc(s.npc[1])}">🔊</button></div>` : ''}<div id="q"></div>`);
      mcQ($('#q'), {prompt: 'What do you say?', options: opts, explain: s.why}, ok => { log({objs: s.objs}, ok, 'role'); if (ok) score++; i++; show(); });
    }
    show();
  }
  function intro() {
    stage(`<h2>Write your own introduction</h2><p class="sub">Write four lines in Ojibwe: a greeting, your name, where you are from, and a goodbye. Add your clan if you like.</p>${profileBar()}
      <label for="ta" class="sr">Your introduction</label><textarea id="ta" class="txt" rows="6" autocapitalize="none" spellcheck="false">${esc(P.intro)}</textarea>
      <div class="row"><button class="btn" id="ck">Check my introduction</button><button class="btn alt" id="bk">Back</button></div><div id="fb" aria-live="polite"></div>
      <p class="sub" style="font-size:.85rem">The checker only looks for the key words. It cannot judge spelling or meaning, so read yours aloud to a partner and compare with the chapter.</p>`);
    bindProfile();
    $('#bk').addEventListener('click', ACT.role);
    $('#ta').addEventListener('input', e => { P.intro = e.target.value; save(); });
    $('#ck').addEventListener('click', () => {
      const t = norm($('#ta').value), rules = [['A greeting (Aaniin or Boozhoo)', /aaniin|boozhoo/, ['greet']], ['Your name (Indizhinikaaz …)', /indizhinikaaz/, ['name', 'ind']], ['Where you are from (Indoonjibaa …)', /indoonjibaa/, ['origin', 'ind']], ['A goodbye (Baanimaa or Mii dash)', /baanimaa|mii dash/, ['thanks']], ['Optional: your clan (Indoodem …)', /indoodem/, ['clan', 'ind']]];
      $('#fb').innerHTML = `<div class="prow">${rules.map(r => `<div>${r[1].test(t) ? '✓' : '○'} ${r[0]}</div>`).join('')}</div>`;
      rules.forEach(r => { if (r[1].test(t)) log({objs: r[2]}, true, 'role'); });
    });
  }
  menu('Role-play', 'Use your Ojibwe in a real situation. Set your own name, clan and hometown first.', ['greet', 'thanks', 'yesno', 'name', 'origin', 'clan', 'ind', 'food'],
    [{label: '🗣 First day at the gathering', fn: () => play('s1')}, {label: '🍲 At the feast table (cuisine link)', fn: () => play('s2')}, {label: '✍️ Write my own introduction', fn: intro}], profileBar());
  bindProfile();
};

/* Quick Check */
const FACTS = {
  greet: [['The word <b>Aaniin</b> carries what meaning, according to Chapter 1?', ['Good morning', 'What does your spirit look like?', 'How are you?', 'Come in'], 1, 'The chapter says Aaniin is more than hello.'], ['Which greeting is the more formal one?', ['Boozhoo', 'Miigwech', 'Baanimaa', 'Gaawiin'], 0, 'Boozhoo is listed as the formal hello.']],
  thanks: [['<b>Miigwech</b> is built on a root meaning…', ['to go', 'to give', 'to see', 'to eat'], 1, 'The root miigwe- means "to give".'], ['<b>Baanimaa</b> literally means…', ['after a while', 'good night', 'thank you', 'come here'], 0, 'It is used for "see you later".']],
  yesno: [["The apostrophe in <b>Eya'</b> stands for…", ['a silent letter', 'a glottal stop, a brief pause', 'a long vowel', 'a capital letter'], 1, 'Think of the pause in "uh-oh".'], ['Which word means <b>No</b>?', ['Eya\'', 'Gaawiin', 'Miigwech', 'Dash'], 1, 'Gaawiin = no.']],
  name: [['Which means "My name is Sarah"?', ['Aaniin ezhinikaazoyan Sarah', 'Indizhinikaaz Sarah', 'Indoodem Sarah', 'Giin Sarah'], 1, 'Indizhinikaaz = my name is.']],
  origin: [['How do you ask "Where are you from?"', ['Aandi wenjibaayan?', 'Aaniin dodemayan?', 'Aaniin ezhinikaazoyan?', 'Giin dash?'], 0, 'Aandi wenjibaayan?']],
  clan: [['Which dodem is linked to safety, healing and medicine?', ['Makwa (Bear)', 'Migizi (Eagle)', 'Mang (Loon)', 'Giigoonh (Fish)'], 0, 'Makwa, the Bear.'], ['Which two dodems are paired for leadership and speaking?', ['Ajijaak and Mang', 'Makwa and Bizhiw', 'Giigoonh and Waabizheshi', 'Migizi and Bizhiw'], 0, 'Crane and Loon.']],
  ind: [['In <b>indoodem</b>, what does <b>ind-</b> add?', ['you', 'my', 'we', 'they'], 1, 'ind- / in- means I or my, and it is part of the word.']],
  pron: [['<b>Wiin</b> can refer to…', ['only a man', 'only a woman', 'any one animate being', 'only a child'], 2, 'Ojibwe has no he/she distinction.'], ['Which "we" includes the listener?', ['Niinawind', 'Giinawind', 'Niin', 'Wiinawaa'], 1, 'Giinawind includes you.']],
  food: [['Someone hands you a bowl of food at a feast. What do you say?', ['Miigwech.', 'Gaawiin.', 'Aaniin dodemayan?', 'Mii dash.'], 0, 'Miigwech = thank you.'], ['The host asks your name before the meal. You answer…', ['Indoodem Makwa.', 'Indizhinikaaz ___.', 'Baanimaa.', 'Eya\'.'], 1, 'Say your name with Indizhinikaaz.']]
};
function factQ(obj, f) { return {kind: 'mc', objs: [obj], prompt: f[0], options: shuffle(f[1].map((t, i) => ({t, ok: i === f[2]}))), explain: f[3]}; }
ACT.check = function () {
  function go() {
    const qs = [];
    Object.keys(OBJECTIVES).forEach(obj => {
      const pool = [];
      ITEMS.filter(i => i.obj.includes(obj)).forEach(it => { pool.push(() => mcRead(it)); pool.push(() => mcWrite(it)); if (!it.fill) pool.push(() => mcListenEn(it)); if (!it.fill && !/^(pron|clan)$/.test(obj)) pool.push(() => ({kind: 'type', item: it, objs: it.obj, answer: ans(it), prompt: `Write in Ojibwe:<br><span class="big">${esc(enOf(it))}</span>`})); });
      const facts = (FACTS[obj] || []).map(f => () => factQ(obj, f));
      const chosen = shuffle(facts).slice(0, 1).concat(shuffle(pool).slice(0, obj === 'food' ? 1 : 1));
      if (obj === 'food') chosen.push(...shuffle(facts).slice(1, 2));
      chosen.forEach(fn => qs.push(fn()));
    });
    runQuiz(shuffle(qs), 'check', {title: 'Quick Check', byObj: true, again: ACT.check});
  }
  menu('Quick Check', 'About 18 mixed questions on every objective. You will see a score for each objective at the end, and your progress is updated.', Object.keys(OBJECTIVES), [{label: 'Start the Quick Check', fn: go}]);
};

/* Progress */
function status(a) {
  const n = a ? a.length : 0; if (!n) return ['none', 'Not started', 0];
  const acc = a.reduce((x, y) => x + y, 0) / n;
  if (n >= 8 && acc >= 0.8) return ['got', 'Got it', acc]; if (acc >= 0.5) return ['mid', 'Getting there', acc]; return ['none', 'Needs practice', acc];
}
function summaryText() {
  const d = new Date().toLocaleDateString();
  const lines = ['Chapter 1 practice summary (Ojibwe), ' + d];
  Object.keys(OBJECTIVES).forEach(k => { const s = status(P.obj[k]); lines.push(`- ${OBJECTIVES[k]}: ${s[1]}${P.obj[k] ? ` (${Math.round(s[2] * 100)}% of last ${P.obj[k].length})` : ''}`); });
  const weak = Object.keys(P.item).map(id => [id, P.item[id]]).filter(x => x[1].r + x[1].w >= 2 && x[1].w >= x[1].r).map(x => (ITEMS.find(i => i.id === x[0]) || {}).oj).filter(Boolean);
  if (weak.length) lines.push('Words to keep practicing: ' + weak.join(', '));
  return lines.join('\n');
}
ACT.prog = function () {
  const keys = Object.keys(OBJECTIVES);
  const weak = Object.keys(P.item).map(id => [ITEMS.find(i => i.id === id), P.item[id]]).filter(x => x[0] && x[1].r + x[1].w >= 2 && x[1].w >= x[1].r);
  const total = Object.values(P.acts).reduce((a, b) => a + b, 0);
  stage(`<h2>My Progress</h2><p class="sub">Based on your last 12 answers for each objective. "Got it" needs at least 8 answers at 80% or better. Progress is saved in this browser only.</p>
    <div class="pgrid">${keys.map(k => { const a = P.obj[k], s = status(a); return `<div class="prow"><b>${esc(OBJECTIVES[k])}</b><span class="tag ${s[0]}">${s[1]}</span><div class="meter" role="img" aria-label="${Math.round(s[2] * 100)} percent"><span style="width:${s[2] * 100}%"></span></div><span style="font-size:.85rem;color:#546e7a">${a ? a.length + ' answers' : 'no answers yet'}</span></div>`; }).join('')}</div>
    <h3>Words to keep practicing</h3>${weak.length ? weak.map(x => `<div class="prow"><b>${esc(ans(x[0]))}</b> · ${esc(enOf(x[0]))}<div class="row">${sayBtns(x[0])}</div></div>`).join('') : '<p class="sub">Nothing flagged yet. Keep practicing.</p>'}
    <h3>Share with your teacher</h3><p class="sub">Copy this summary into your exit ticket notes or send it to your teacher.</p><textarea class="txt" id="sm" rows="8" readonly>${esc(summaryText())}</textarea>
    <div class="row"><button class="btn" id="cp">Copy summary</button><button class="btn alt" id="rs">Reset my progress</button></div><p class="sub" style="font-size:.85rem">${total} practice answers so far.</p>`);
  $('#cp').addEventListener('click', () => { const t = $('#sm'); t.select(); try { navigator.clipboard.writeText(t.value).then(() => toast('Copied')); } catch (e) { document.execCommand('copy'); toast('Copied'); } });
  $('#rs').addEventListener('click', () => { if (confirm('Erase all saved practice progress in this browser?')) { P.obj = {}; P.item = {}; P.acts = {}; save(); ACT.prog(); } });
};

/* ---------- tabs ---------- */
function select(id) {
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === id ? 'true' : 'false'));
  speechSynthesis && speechSynthesis.cancel && speechSynthesis.cancel();
  ACT[id](); live(TABS.find(t => t[0] === id)[1] + ' tab');
}
$('#tabs').innerHTML = TABS.map(t => `<button role="tab" data-t="${t[0]}" aria-selected="false">${t[1]}</button>`).join('');
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) select(b.dataset.t); });
select('home');
window.__OJ = {ACT, ITEMS, select, P}; // handy for teachers testing in the console
})();
