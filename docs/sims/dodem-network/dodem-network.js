// Dodemag — Clan Network
// Interactive vis-network of the clans and the community roles listed in Chapter 1
// CANVAS_HEIGHT: 560
// Bloom Level: Understand — explain how clans relate to community roles

document.addEventListener('DOMContentLoaded', function () {
  const nodes = new vis.DataSet([
    { id: 0, label: 'Dodemag\nClans', shape: 'ellipse', color: { background: '#00695C', border: '#004D40' }, font: { color: 'white', size: 15, bold: true }, size: 40 },
    { id: 1, label: 'Leadership\n& Oratory', shape: 'box', color: { background: '#00695C', border: '#00695C' }, font: { color: 'white', size: 13 } },
    { id: 2, label: 'Spirit, Learning\n& Teaching', shape: 'box', color: { background: '#5E35B1', border: '#5E35B1' }, font: { color: 'white', size: 13 } },
    { id: 3, label: 'Safety\n& Healing', shape: 'box', color: { background: '#C62828', border: '#C62828' }, font: { color: 'white', size: 13 } },
    { id: 4, label: 'Knowledge\n& Arts', shape: 'box', color: { background: '#EF6C00', border: '#EF6C00' }, font: { color: 'white', size: 13 } },
    { id: 5, label: 'Trades\n& Care', shape: 'box', color: { background: '#2E7D32', border: '#2E7D32' }, font: { color: 'white', size: 13 } },
    { id: 6, label: 'Makwa\nBear', shape: 'dot', color: { background: '#B2DFDB', border: '#C62828' }, font: { size: 12 } },
    { id: 7, label: 'Migizi\nEagle', shape: 'dot', color: { background: '#B2DFDB', border: '#5E35B1' }, font: { size: 12 } },
    { id: 8, label: 'Ajijaak\nCrane', shape: 'dot', color: { background: '#B2DFDB', border: '#00695C' }, font: { size: 12 } },
    { id: 9, label: 'Maang\nLoon', shape: 'dot', color: { background: '#B2DFDB', border: '#00695C' }, font: { size: 12 } },
    { id: 10, label: 'Giigoonh\nFish', shape: 'dot', color: { background: '#B2DFDB', border: '#5E35B1' }, font: { size: 12 } },
    { id: 11, label: 'Bizhiw\nLynx', shape: 'dot', color: { background: '#B2DFDB', border: '#EF6C00' }, font: { size: 12 } },
    { id: 12, label: 'Waabizheshi\nMarten', shape: 'dot', color: { background: '#B2DFDB', border: '#2E7D32' }, font: { size: 12 } },
  ]);
  const edges = new vis.DataSet([
    { from: 0, to: 1, arrows: 'to', color: { color: '#00695C' }, width: 2 },
    { from: 0, to: 2, arrows: 'to', color: { color: '#5E35B1' }, width: 2 },
    { from: 0, to: 3, arrows: 'to', color: { color: '#C62828' }, width: 2 },
    { from: 0, to: 4, arrows: 'to', color: { color: '#EF6C00' }, width: 2 },
    { from: 0, to: 5, arrows: 'to', color: { color: '#2E7D32' }, width: 2 },
    { from: 3, to: 6, arrows: 'to', color: { color: '#C62828' } },
    { from: 2, to: 7, arrows: 'to', color: { color: '#5E35B1' } },
    { from: 1, to: 8, arrows: 'to', color: { color: '#00695C' } },
    { from: 1, to: 9, arrows: 'to', color: { color: '#00695C' } },
    { from: 2, to: 10, arrows: 'to', color: { color: '#5E35B1' } },
    { from: 4, to: 11, arrows: 'to', color: { color: '#EF6C00' } },
    { from: 5, to: 12, arrows: 'to', color: { color: '#2E7D32' } },
  ]);
  const container = document.getElementById('network-container');
  const options = {
    layout: { hierarchical: { direction: 'LR', sortMethod: 'directed', levelSeparation: 180, nodeSpacing: 70 } },
    physics: { enabled: false },
    interaction: { hover: true, tooltipDelay: 100, navigationButtons: false, keyboard: false },
    nodes: { borderWidth: 2, shadow: true, font: { face: 'Arial' } },
    edges: { smooth: { type: 'cubicBezier' } },
  };
  const network = new vis.Network(container, { nodes, edges }, options);
  const info = document.getElementById('info-panel');
  const details = {
    0: { title: 'Dodemag (clans)', body: 'Clans are family lines passed down, traditionally through the father. Each clan is tied to an animal and to a community role. This diagram uses the roles listed in Chapter 1 of this course; communities describe clans in different ways, so check with a knowledge keeper.' },
    1: { title: 'Leadership & Oratory', body: 'A group of clans whose traditional roles are described in this course as: leadership & oratory.' },
    2: { title: 'Spirit, Learning & Teaching', body: 'A group of clans whose traditional roles are described in this course as: spirit, learning & teaching.' },
    3: { title: 'Safety & Healing', body: 'A group of clans whose traditional roles are described in this course as: safety & healing.' },
    4: { title: 'Knowledge & Arts', body: 'A group of clans whose traditional roles are described in this course as: knowledge & arts.' },
    5: { title: 'Trades & Care', body: 'A group of clans whose traditional roles are described in this course as: trades & care.' },
    6: { title: 'Makwa (Bear)', body: 'Traditional role as listed in Chapter 1: Safety, healing, medicine. Practice: Indoodem Makwa. (My clan is bear.)' },
    7: { title: 'Migizi (Eagle)', body: 'Traditional role as listed in Chapter 1: Spirituality, vision, leadership. Practice: Indoodem Migizi. (My clan is eagle.)' },
    8: { title: 'Ajijaak (Crane)', body: 'Traditional role as listed in Chapter 1: Leadership, oratory, diplomacy. Practice: Indoodem Ajijaak. (My clan is crane.)' },
    9: { title: 'Maang (Loon)', body: 'Traditional role as listed in Chapter 1: Leadership, oratory (paired with Crane). Practice: Indoodem Maang. (My clan is loon.)' },
    10: { title: 'Giigoonh (Fish)', body: 'Traditional role as listed in Chapter 1: Learning, philosophy, teaching. Practice: Indoodem Giigoonh. (My clan is fish.)' },
    11: { title: 'Bizhiw (Lynx)', body: 'Traditional role as listed in Chapter 1: Knowledge, arts, culture. Practice: Indoodem Bizhiw. (My clan is lynx.)' },
    12: { title: 'Waabizheshi (Marten)', body: 'Traditional role as listed in Chapter 1: Trades, care for community. Practice: Indoodem Waabizheshi. (My clan is marten.)' },
  };
  network.on('click', function (params) {
    if (params.nodes.length > 0) {
      const id = params.nodes[0];
      if (details[id]) {
        info.innerHTML = '<strong>' + details[id].title + '</strong><br>' + details[id].body;
        info.style.display = 'block';
      }
    } else {
      info.style.display = 'none';
    }
  });
});
