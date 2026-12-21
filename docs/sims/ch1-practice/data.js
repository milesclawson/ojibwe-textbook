/* Chapter 1 practice data. Every word and phrase comes from docs/chapters/01-aaniin/index.md.
   `say` is an approximate respelling used ONLY to feed the browser's speech synthesis. It is not
   displayed as an authoritative pronunciation. `pron` is shown only where the chapter gives one. */

const OBJECTIVES = {
  greet:  "I can greet someone with Aaniin or Boozhoo.",
  thanks: "I can say thank you and goodbye (Miigwech, Baanimaa, Mii dash).",
  yesno:  "I can answer yes (Eya') and no (Gaawiin).",
  name:   "I can ask someone's name and tell mine.",
  origin: "I can ask where someone is from and tell where I am from.",
  clan:   "I can ask about a clan, tell mine, and name at least four of the seven dodems.",
  ind:    "I can use ind-/in- to build \u201Cmy ___\u201D words.",
  pron:   "I can use Ojibwe pronouns and explain why there is no he/she.",
  food:   "Cuisine link (AIS 130): I can greet a guest, say my name, and thank someone for food."
};

const ITEMS = [
  // Greetings and basic replies
  {id:'aaniin',  oj:'Aaniin',   pron:'AH-neen',    say:'ah neen',   en:'Hello / greeting', cat:'greet', obj:['greet'], note:'Lit. \u201CWhat does your spirit look like?\u201D'},
  {id:'boozhoo', oj:'Boozhoo',  pron:'BOO-zhoo',   say:'boo zhoo',  en:'Hello (formal)',   cat:'greet', obj:['greet'], note:'Also used as a general greeting'},
  {id:'miigwech',oj:'Miigwech', pron:'MEE-gwech',  say:'mee gwech', en:'Thank you',        cat:'greet', obj:['thanks','food'], note:'Very common, use often'},
  {id:'eya',     oj:"Eya'",     pron:'EH-yah',     say:'eh yah',    en:'Yes',              cat:'greet', obj:['yesno'], note:'The apostrophe is a glottal stop, a brief pause as in \u201Cuh-oh\u201D'},
  {id:'gaawiin', oj:'Gaawiin',  pron:'GAH-ween',   say:'gah ween',  en:'No',               cat:'greet', obj:['yesno']},
  {id:'baanimaa',oj:'Baanimaa', pron:'bah-NEE-mah',say:'bah nee mah',en:'See you later / goodbye', cat:'greet', obj:['thanks'], note:'Lit. \u201Cafter a while\u201D'},
  {id:'miidash', oj:'Mii dash', pron:'mee-DASH',   say:'mee dash',  en:"That's it / farewell", cat:'greet', obj:['thanks'], note:'Common closing phrase'},
  {id:'miigwech2',oj:'Mii gwech',pron:'mee-GWECH', say:'mee gwech', en:'Thank you (variant)', cat:'greet', obj:['thanks']},

  // Introductions
  {id:'ezhini',  oj:'Aaniin ezhinikaazoyan?', pron:'AH-neen eh-ZHIN-ih-KAH-zoh-yan', say:'ah neen eh zhin ih kah zo yan', en:'What is your name?', cat:'intro', obj:['name'], note:'Lit. \u201CHow do you go by name?\u201D'},
  {id:'indizh',  oj:'Indizhinikaaz ___', fill:'name', pron:'in-DIH-zhin-ih-KAHZ', say:'in dih zhin ih kahz', en:'My name is ___', cat:'intro', obj:['name','ind']},
  {id:'aandi',   oj:'Aandi wenjibaayan?', pron:'AHN-dee wen-JIH-bay-an', say:'ahn dee wen jih bay an', en:'Where are you from?', cat:'intro', obj:['origin']},
  {id:'indoon',  oj:'Indoonjibaa ___', fill:'origin', pron:'in-DOON-jih-bah', say:'in doon jih bah', en:'I am from ___', cat:'intro', obj:['origin','ind']},
  {id:'dodemay', oj:'Aaniin dodemayan?', pron:'AH-neen DOH-deh-mah-yan', say:'ah neen doh deh mah yan', en:'What is your clan?', cat:'intro', obj:['clan']},
  {id:'indoodem',oj:'Indoodem ___', fill:'clan', pron:'in-DOH-dem', say:'in doh dem', en:'My clan is ___', cat:'intro', obj:['clan','ind']},
  {id:'giindash',oj:'Giin dash?', say:'geen dash', en:'And you?', cat:'intro', obj:['name']},
  {id:'gaabi',   oj:'Miigwech gaa-bi-izhaayan.', say:'mee gwech gah bee ih zhah yan', en:'Thank you for coming.', cat:'intro', obj:['thanks','food']},

  // The seven original dodems
  {id:'makwa',  oj:'Makwa',  say:'mah kwah',  en:'Bear',   cat:'clan', obj:['clan'], role:'Safety, healing, medicine'},
  {id:'migizi', oj:'Migizi', say:'mih gih zih', en:'Eagle', cat:'clan', obj:['clan'], role:'Spirituality, vision, leadership'},
  {id:'ajijaak',oj:'Ajijaak',say:'ah jih jahk', en:'Crane', cat:'clan', obj:['clan'], role:'Leadership, oratory, diplomacy'},
  {id:'mang',   oj:'Mang',   say:'mahng',     en:'Loon',   cat:'clan', obj:['clan'], role:'Leadership, oratory (paired with Crane)'},
  {id:'giigoonh',oj:'Giigoonh',say:'gee goon', en:'Fish',  cat:'clan', obj:['clan'], role:'Learning, philosophy, teaching'},
  {id:'bizhiw', oj:'Bizhiw', say:'bih zhiw',  en:'Lynx',   cat:'clan', obj:['clan'], role:'Knowledge, arts, culture'},
  {id:'waabizheshi',oj:'Waabizheshi',say:'wah bih zheh shih', en:'Marten', cat:'clan', obj:['clan'], role:'Trades, care for community'},

  // Pronouns
  {id:'niin',    oj:'Niin',    say:'neen',        en:'I / me', cat:'pron', obj:['pron'], note:'Used for emphasis'},
  {id:'giin',    oj:'Giin',    say:'geen',        en:'You', cat:'pron', obj:['pron'], note:'Used for emphasis'},
  {id:'wiin',    oj:'Wiin',    say:'ween',        en:'He / she / they (one)', cat:'pron', obj:['pron'], note:'Ojibwe has no gender distinction'},
  {id:'niinawind',oj:'Niinawind',say:'nee nah wind',en:'We (exclusive, not you)', cat:'pron', obj:['pron'], note:'Does not include the listener'},
  {id:'giinawind',oj:'Giinawind',say:'gee nah wind',en:'We (inclusive, including you)', cat:'pron', obj:['pron'], note:'Includes the listener'},
  {id:'giinawaa',oj:'Giinawaa',say:'gee nah wah', en:'You all (plural)', cat:'pron', obj:['pron']},
  {id:'wiinawaa',oj:'Wiinawaa',say:'wee nah wah', en:'They', cat:'pron', obj:['pron']}
];

const CATS = {greet:'Greetings & replies', intro:'Introductions', clan:'The seven dodems', pron:'Pronouns'};

// Conversations from the chapter. {{word}} marks a blank for the fill-in activity.
const CONVS = {
  c1: {title:'Conversation 1', lines:[
    {w:'A', oj:'{{Aaniin}}!', en:'Hello!'},
    {w:'B', oj:'Aaniin! {{Miigwech}} gaa-bi-izhaayan.', en:'Hello! Thank you for coming.'},
    {w:'A', oj:"{{Eya'}}, miigwech.", en:'Yes, thank you.'},
    {w:'B', oj:'{{Baanimaa}}.', en:'See you later.'},
    {w:'A', oj:'Mii {{dash}}.', en:"That's it / goodbye."}
  ], extra:['Boozhoo','Gaawiin','Giin']},
  c2: {title:'Conversation 2: Full introduction', lines:[
    {w:'A', oj:'Aaniin! Aaniin {{ezhinikaazoyan}}?', en:'Hello! What is your name?'},
    {w:'B', oj:'{{Indizhinikaaz}} Maria. {{Giin}} dash?', en:'My name is Maria. And you?'},
    {w:'A', oj:'Indizhinikaaz David.', en:'My name is David.'},
    {w:'B', oj:'Aaniin {{dodemayan}}?', en:'What is your clan?'},
    {w:'A', oj:'{{Indoodem}} Makwa. Giin dash?', en:'My clan is Bear. And yours?'},
    {w:'B', oj:'Indoodem Migizi.', en:'My clan is Eagle.'},
    {w:'A', oj:'Miigwech. Baanimaa!', en:'Thank you. See you later!'},
    {w:'B', oj:'Mii dash!', en:"That's it / goodbye!"}
  ], extra:['Indoonjibaa','Boozhoo','Gaawiin']}
};

// Sentence builder: English prompt -> Ojibwe tiles in order, plus distractor tiles.
const BUILD = [
  {en:'What is your name?', tiles:['Aaniin','ezhinikaazoyan'], extra:['dodemayan','wenjibaayan'], obj:['name'], id:'ezhini'},
  {en:'Where are you from?', tiles:['Aandi','wenjibaayan'], extra:['ezhinikaazoyan','dodemayan'], obj:['origin'], id:'aandi'},
  {en:'What is your clan?', tiles:['Aaniin','dodemayan'], extra:['ezhinikaazoyan','wenjibaayan'], obj:['clan'], id:'dodemay'},
  {en:'And you?', tiles:['Giin','dash'], extra:['Niin','Wiin'], obj:['name'], id:'giindash'},
  {en:'Yes, thank you.', tiles:["Eya'","miigwech"], extra:['Gaawiin','Baanimaa'], obj:['yesno','thanks'], id:'eya'},
  {en:'Thank you for coming.', tiles:['Miigwech','gaa-bi-izhaayan'], extra:['Baanimaa','dash'], obj:['thanks'], id:'gaabi'},
  {en:'See you later. / That\u2019s it.', tiles:['Baanimaa','Mii','dash'], extra:['Aaniin','Eya\''], obj:['thanks'], id:'baanimaa'}
];
