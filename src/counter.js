// The shop counter and the bag: two panels drawn from the same rows. All the rules are in shop.js and sim.js.
import { ITEMS, KINDS, SHOPS, WORN, buy, count, left, many, priceOf, refuse, sell, slotOf, wears, worth, traderAt } from './shop.js';
import { dress, numbers, use } from './sim.js';
import { ROOMS } from './rooms.js';

const $ = (id) => document.getElementById(id), tag = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t) e.textContent = t; return e; };
const STATS = { strong: 'Strong blow', reach: 'Reach', wide: 'Width', wait: 'Wait between throws', light: 'Light from a blow', flames: 'Flames', barrier: 'Barrier costs', dodge: 'Wait between dodges', climb: 'Climbing speed', glow: 'Light that comes back by itself', coin: 'Coins found' }, LOWER = ['wait', 'barrier', 'dodge'], PER = ['climb', 'coin'];
// What changes if it is put on, against what is worn in that place now. For something already worn: against going without.
export function compare(save, id) {
  const it = ITEMS[id]; if (!WORN.includes(it.kind)) return [];
  const on = wears(save, id), fit = it.fit || save.outfit, bare = { ...save.gear }; delete bare[slotOf(id)];
  const now = numbers({ ...save, gear: on ? bare : save.gear }, fit), then = numbers({ ...save, gear: { ...bare, [slotOf(id)]: id } }, fit);
  return Object.keys(STATS).filter((k) => now[k] !== then[k]).map((k) => ({ t: `${STATS[k]} ${then[k]}${PER.includes(k) ? '%' : ''}`, was: `${on ? 'without it' : 'now'} ${now[k]}${PER.includes(k) ? '%' : ''}`, good: then[k] > now[k] !== LOWER.includes(k) }));
}

export function createCounter({ sim, audio, persist, outfit }) {
  let shop = null, side = 'buy';
  const save = () => sim().save, told = (box, t, ok) => { $(box).textContent = t; $(box).classList.toggle('no', !ok); audio.play(ok ? 'choose' : 'tick'); };
  // One line of goods. `why` keeps the button reachable, so that a keyboard or a screen reader can ask what is wrong.
  function row(id, notes, acts) {
    const it = ITEMS[id], li = tag('li'), box = tag('div'), S = save(); box.append(tag('b', '', it.name), tag('small', 'kind', KINDS[it.kind] + (it.fit ? ` for the ${outfit(it.fit)}` : '') + (it.cost ? `, ${it.cost} light` : '')), tag('span', '', it.t));
    const diff = compare(S, id); if (diff.length) { const p = tag('span', 'cmp'); for (const d of diff) { const q = tag('i', d.good ? 'up' : 'down', d.t); q.append(tag('small', '', ` ${d.was}`)); p.append(q); } box.append(p); }
    if (notes) box.append(tag('small', 'note', notes));
    const side = tag('div', 'acts'); for (const [t, go, why, key] of acts) { const b = tag('button', '', t); b.dataset.at = `${id} ${key || t}`; b.setAttribute('aria-label', `${t}: ${it.name}`); if (why) { b.setAttribute('aria-disabled', 'true'); side.append(b, tag('small', 'why', why)); } else side.append(b); b.addEventListener('click', () => go(why)); }
    li.append(box, side); return li;
  }
  // The list is built afresh after every change, and the focus goes back to where it was, or as near as there is.
  function fill(list, rows, empty) {
    const was = document.activeElement?.dataset.at, order = [...$(list).querySelectorAll('[data-at]')].map((b) => b.dataset.at), top = $(list).closest('.panel').scrollTop;
    $(list).replaceChildren(...(rows.length ? rows : [tag('li', 'empty', empty)])); if (!was) return;
    const all = [...$(list).querySelectorAll('[data-at]')], same = all.find((b) => b.dataset.at === was) || all.find((b) => b.dataset.at.split(' ')[0] === was.split(' ')[0]) || all[Math.min(order.indexOf(was), all.length - 1)] || $(list).closest('.panel').querySelector('.back'); $(list).closest('.panel').scrollTop = top; same.focus({ preventScroll: true }); same.scrollIntoView({ block: 'nearest' });
  }
  const ORDER = Object.keys(ITEMS), owned = () => ORDER.filter((id) => count(save(), id));
  const wear = (id, box, again) => [wears(save(), id) ? 'Take off' : 'Wear', () => { const no = dress(sim(), id); persist(); told(box, no || (wears(save(), id) ? `You are wearing: ${ITEMS[id].name}.` : `Taken off: ${ITEMS[id].name}.`), !no); again(); }, '', 'wear'];
  function drawShop() {
    const S = save(), Q = SHOPS[shop]; $('shopname').textContent = Q.name; $('shopsays').textContent = `${Q.trade}. “${Q.says}”`; $('shoppurse').textContent = `You have ${S.purse} dh`;
    $('sides').replaceChildren(...[['buy', 'Buy'], ['sell', 'Sell']].map(([k, t]) => { const b = tag('button', '', t); b.setAttribute('aria-pressed', k === side); b.addEventListener('click', () => { side = k; $('shoptold').textContent = ''; audio.play('tick'); drawShop(); $('sides').children[k === 'buy' ? 0 : 1].focus({ preventScroll: true }); }); return b; }));
    if (side === 'sell') return fill('goods', owned().map((id) => row(id, `You have ${count(S, id)}`, [[`Sell, ${worth(id)} dh`, () => { const on = wears(S, id), no = sell(S, shop, id); if (!no) sim().p.hp = Math.min(sim().p.hp, numbers(S).flames); persist(); told('shoptold', no || `Sold for ${worth(id)} dh: ${ITEMS[id].name}.${on ? ' You are no longer wearing it.' : ''}`, !no); drawShop(); }, '', 'sell']])), 'You have nothing to sell yet. Demons leave things behind.');
    fill('goods', Object.keys(Q.goods).map((id) => {
      const why = refuse(S, shop, id), have = count(S, id), one = many(ITEMS[id]) === 1, n = left(S, shop, id), gear = WORN.includes(ITEMS[id].kind);
      if (one && have) return row(id, gear && wears(S, id) ? 'You are wearing it' : 'You have it', gear ? [wear(id, 'shoptold', drawShop)] : []);
      return row(id, [n ? `${n} on the shelf` : '', have ? `you carry ${have} of ${many(ITEMS[id])}` : ''].filter(Boolean).join(', '), [[`Buy, ${priceOf(shop, id)} dh`, () => { const no = buy(S, shop, id); persist(); told('shoptold', no || `Bought for ${priceOf(shop, id)} dh: ${ITEMS[id].name}.`, !no); drawShop(); }, why, 'buy']]);
    }));
  }
  function drawBag() {
    const S = save(); $('bagpurse').textContent = `You have ${S.purse} dh`;
    fill('things', owned().map((id) => {
      const it = ITEMS[id], n = count(S, id), ready = S.hand === id || S.spell === id, gear = WORN.includes(it.kind);
      if (gear) return row(id, wears(S, id) ? 'You are wearing it' : '', [wear(id, 'bagtold', drawBag)]);
      if (it.kind === 'find') return row(id, `You have ${n}`, []);
      return row(id, [it.kind === 'drink' ? `You carry ${n}` : '', ready ? 'ready on the quick button' : ''].filter(Boolean).join(', '), [
        ...(it.kind === 'drink' ? [['Use', () => { sim().p.sip = 0; const no = use(sim(), id); persist(); told('bagtold', no ? no + '.' : `Used: ${it.name}.`, !no); drawBag(); }]] : []),
        ...(ready ? [] : [['Keep ready', () => { dress(sim(), id); persist(); told('bagtold', `Ready on the quick button: ${it.name}.`, true); drawBag(); }]])]);
    }), 'Nothing yet. Merchants are out by day. Demons drop coins at night.');
    const T = traderAt(S), name = (id) => ROOMS.find((m) => m.id === id).name;
    $('sellers').replaceChildren(...Object.entries(SHOPS).filter(([k, q]) => k !== 'trader' && S.rooms.some((r) => r === q.room)).map(([, q]) => tag('li', '', `${q.name}, ${name(q.room)}, ${{ day: 'by day', night: 'after dark', both: 'day and night' }[q.hours]}. ${q.trade}.`)), tag('li', '', `${SHOPS.trader.name}, who travels. ${T.room === 'cafe' ? 'Tonight he is at the café in Spice street' : `Today he is at ${name(T.room)}`}. ${SHOPS.trader.trade}.`));
  }
  return { open(id) { shop = id; side = 'buy'; $('shoptold').textContent = ''; }, drawShop, drawBag() { $('bagtold').textContent = ''; drawBag(); } };
}
