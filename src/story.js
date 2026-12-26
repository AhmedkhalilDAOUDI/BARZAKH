// The seven men of the Trench Road night crew, and the seven who came home in their place.
// Rules and words only. A double is as soft as anyone until somebody strikes it; what you do with each one is kept in the save.
// flags: k-seen, k-told, z-rule: the opening. n-<id>: named. stay-<id>, home-<id>: what you told it. dead-<id>: struck down.
//        last: Lalla Zhor has told it. lastwon: the Doorkeeper has fallen again. end-open, end-owed, end-shut: how it ended.
import { CALM } from './districts.js';

const F = 'The faqih', n = (t) => [null, t], f = (t) => [F, t];
const REGIONS = ['casa', 'rabat', 'tangier', 'chaouen', 'fes', 'atlas', 'desert'], PLACE = { casa: 'under Trench Road', rabat: 'in Rabat', tangier: 'in Tangier', chaouen: 'in Chefchaouen', fes: 'in Fes', atlas: 'in the High Atlas', desert: 'at Erg Chebbi' };

// What is said once a double has been named. `name` is the flag, and the answer is kept for good.
const fate = (q, h, set) => ({ who: F, t: 'The doors are going to be shut. What becomes of you then is for somebody to say out loud.', ask: [
  ['"You may stay."', () => { set('stay-' + q.id); return q.stay; }],
  ['"You must go back."', () => { set('home-' + q.id); return q.home; }],
] });
const named = (q, h, set, lines) => { set('n-' + q.id); return [...lines, fate(q, h, set)]; };

// room and x: where the double is. door: the region whose door the man himself is behind. man: where he stands once he is back.
export const CREW = [
  { id: 'karim', name: 'Karim', room: 'bab', x: 795, door: 'casa', man: ['casa', 1262], last: 'by the gate at Bab Marrakech',
    talk: (q, h, set) => named(q, h, set, ['You did not tell her.', f('Not yet. Where is the real Karim?'), 'Where I was. It is not a bad place. It is only very quiet, and there is nobody to be.', 'He looked in, and I looked out. Then he was there and I was here, and I had his hands.', f('You are not Karim.'), 'No.', 'It is strange, how much better that is.']),
    stay: ['Then I will need a name. One that nobody is using.'], home: ['Yes. I thought so.', 'I would have liked to see a winter. I am told there are oranges.'],
    back: ['You are the one who knocked? It was three weeks. It felt like waiting for a kettle.', 'My aunt says I was very polite while I was away. I would like to meet him.'], after: ['He sells mint beside Mi Rahma now, under a name of his own.', 'He left before dawn. Mi Rahma put oranges in his pockets.'] },
  { id: 'bouchaib', name: 'Bouchaib', room: 'marche', x: 160, door: 'tangier', man: ['marche', 330], last: 'cooking at Marché Central',
    talk: (q, h, set) => {
      if (!h('salt')) { set('b-soup'); return ['Harira! The best in the market. Nobody finishes it, but ask anyone.', 'Before this I had a shovel, they tell me. I like the ladle better.', f('There is no salt in this.'), 'Is there not? What is it like?']; }
      return [f('I found some salt.'), 'Ah.', { who: null, t: 'He does not step back. He only watches the salt.', ask: [
        ['Hold it out in your open hand', () => named(q, h, set, ['No. Thank you. You know that I cannot.', 'You asked me, though. You could have dropped it in the pot and watched.', 'He is somewhere with a sea on both sides, the other one. When I sleep I can hear him shouting at it.'])],
        ['Drop it into the pot', () => { set('salted'); return named(q, h, set, [n('He tastes it out of politeness. The ladle falls. Where the soup touched his lip, the skin has gone grey.'), 'You could have asked.', 'He is somewhere with a sea on both sides. I would have told you that as well.']); }],
      ] }]; },
    stay: ['Then I will learn to cook without it. Lemons. Everybody forgets about lemons.'], home: ['Let me finish the pot first. Somebody has queued.'],
    back: ['Two seas, and neither one would let me finish a sentence. Do you have anything to eat? Not lemons.', 'They tell me that I cook now. I have never cooked an egg.'], after: ['The harira at Marché Central is made with lemon. There is a queue.', 'His pot was found washed, and full of lemons.'] },
  { id: 'nabil', name: 'Nabil', room: 'ville', x: 652, door: 'fes', man: ['ville', 616], last: 'riding the tram between Centre-ville and Finance City',
    talk: (q, h, set) => {
      if (!h('nabil1')) { set('nabil1'); return ['I cannot stop. That is my tram.', f('There is no tram.'), 'Then it is the next one. It is always the next one.', n('He steps behind a lamp post, and there is nobody behind the lamp post.')]; }
      if (!h('nabil2')) { set('nabil2'); return ['You again. You walk quickly.', f('You were in the centre a moment ago.'), 'Was I? Out, and back, and out again. I am waiting for a ticket that says home.', n('Far off, a bell. He has already gone to meet it.')]; }
      return named(q, h, set, [f('Sit down. The next one can leave without you.'), 'Nobody ever told me that I could.', n('He sits on the kerb, slowly, like a man learning how. Two hooves come out from under the hem.'), 'It is him, you see. He is asleep, and I get all of his tiredness. Whole streets of people who cannot wake up, and something heavy going over the roofs.']);
    },
    stay: ['Then I will sit here a little longer. Look at that. It left without me.'], home: ['Is there a stop there? No. Good.'],
    back: ['I have slept for three weeks, and I am tired. Please do not explain it to me.', 'There is a stamp on my ticket that I do not remember. It says home.'], after: ['He sells tickets at the Centre-ville stop, and never rides.', 'The last tram waited for him, doors open, until he had gone.'] },
  { id: 'said', name: 'Said', room: 'twin', x: 990, door: 'desert', man: ['twin', 1040], last: 'counting to himself under the Twin Center',
    talk: (q, h, set) => {
      if (!h('crew4')) { set('s-met'); return ['Shh. I am counting.', n('He taps on the rail. One, two, three. Then he waits. One, two, three.'), 'I had something that kept the time for me. He put it down somewhere up there, and I cannot remember being him that far back.']; }
      const heard = () => { set('clue-knock'); return ['Under everything, do you hear it? Three, and a wait. All of us can. It never stops.', 'It is not one of us who knocks, faqih. It is one of yours.', n('He has sand on his sleeves. He brushes it off, and there is more.')]; };
      return [f('This is his radio. The batteries were wrapped by themselves.'), { who: null, t: 'He holds it to his ear, although it is off.', ask: [
        ['Put the batteries in', () => named(q, h, set, [n('A guembri fills the street, thin and far away. He flinches. Then he starts to cry, very politely.'), ...heard()])],
        ['Knock three times on the rail', () => named(q, h, set, ['No. Not three. When it is three somebody has to answer, and nobody ever has.', ...heard()])],
      ] }]; },
    stay: ['May I keep the radio on? Then I shall not have to count.'], home: ['Then I will listen for her on the way. Somebody ought to.'],
    back: ['There was a village. All the doors were open, and there was sand in the tea. Kind people. I think that they were dead.', 'Who has been playing my radio?'], after: ['His radio is on all night under the towers, and nobody has complained.', 'The radio was left on the rail, playing.'] },
  { id: 'taher', name: 'Si Taher', room: 'cathedrale', x: 520, door: 'rabat', man: ['cathedrale', 575], last: 'in the gardens by the Cathédrale',
    talk: (q, h, set) => {
      set('t-met'); const wrong = () => ['Then come back when your grandmother has finished bringing you up.'];
      return ['Careful. You were about to pour that out.', f('Pour what out?'), { who: q.name, t: 'You have a kettle of boiling water, and a drain. What do you say?', ask: [
        ['"Nobody lives in a drain."', wrong],
        ['"By your leave, whoever lives there."', () => named(q, h, set, ['Good. Then I will not waste your time either.', n('He lifts the hem himself, the way another man would raise his hat. Goat feet, and grass between the toes.'), 'He was a surveyor. He copied a mark off that wall before it fell: a knot with three loops. I knew it already. I knew her voice.', 'She used to talk to us through the last brick, the mason. "I have yours, and you have mine," she said. "Look after her."', f('Look after whom?'), 'You will know when you know. Mine is in a garden full of storks, sitting on a great deal of money that is not there.', ...(set('clue-swap'), [])])],
        ['Nothing. You just pour it', wrong],
      ] }]; },
    stay: ['At my age? Well. The benches are good here.'], home: ['Thank you. I was hoping somebody would say it. I am too old to be somebody else.'],
    back: ['They kept offering me gold. I kept asking them for a receipt.', 'I drew a knot, before the wall came down. I should have drawn conclusions.'], after: ['He has the third bench in the Cathédrale gardens, and everyone greets him.', 'He folded the diary page into the garden wall, and walked off humming.'] },
  { id: 'lahcen', name: 'Lahcen', room: 'corniche', x: 640, door: 'chaouen', man: ['corniche', 700], last: 'at the rail of the Hassan II waterfront',
    talk: (q, h, set) => {
      if (!h('prints')) { set('l-met'); return ['The sea is loud here. That is what I like about it.', 'You will want to keep away from the wet end. It is slippery. For people.']; }
      return named(q, h, set, [f('There are hoofprints coming up out of the water. And a child\'s feet beside them.'), 'He went in after a ball. Nobody was looking.', 'I was. I am always looking.', 'I cannot swim. But it turns out that hooves hold very well on rock.', 'His mother kissed my hands. She never looked down.', 'The other one is near water too. It runs the wrong way, uphill, and there is a lady in it. He is being very careful what he says.']);
    },
    stay: ['Then I will stay by the rail. Children keep on having balls.'], home: ['All right. Will somebody watch the rail?'],
    back: ['She asked me my name, and I gave her my brother\'s. Do you think that she knew?', 'A woman I have never met kissed my hands this morning. What did I do?'], after: ['There is a man at the waterfront rail every evening. No child has been lost there since.', 'Somebody has painted on the waterfront rail: LOOK AFTER EACH OTHER.'] },
  { id: 'hachem', name: 'Hachem', room: 'cfc', x: 1030, door: 'atlas', man: ['cfc', 1075], last: 'giving orders in Finance City',
    talk: (q, h, set) => {
      const old = () => { set('clue-zhor'); return ['And that old woman by the lane, the one with the tea. Ask her to stand up some time.']; };
      const hit = CREW.some((c) => h('dead-' + c.id));
      return [...(h('h-met') ? ['Still here? Good.'] : ['Hachem, foreman. At last, somebody serious.', 'My crew has been replaced. You have seen them, smiling at people.']), hit ? 'You struck one, I hear. Good. Now the others.' : 'Strike one of them, and you will see what is underneath. Somebody ought to.', ...(set('h-met'), []), { who: null, t: 'He is standing behind a barrier, and he does not come out from behind it.', ask: [
        ['"I will think about it."', () => ['Do not think for too long.', ...old()]],
        ['"Come out where I can see you."', () => (!h('crew7') ? ['Another time. I have a site to run.', ...old()] : named(q, h, set, [
          f('This is your plan. In pencil: "Who do we ask?" The man who wrote that was frightened. You are not.'), n('He looks at the pencil for a long time. Then he moves one foot out from behind the barrier. A hoof, polished like a shoe.'),
          'His daughter is four. She calls me father. She reads to me, and she gets the words wrong, and I let her.', 'If they are all thrown back at once, who will count? Who notices one foreman?', f('So you sent me to thin them out.'), hit ? 'You did not have to listen to me. I wish that you had not.' : 'Yes. You did not do it. I had not planned for that.',
          'He is up in the snow, behind something with a chain. And I did not lie about the old woman.', ...(set('clue-zhor'), [])]))],
      ] }]; },
    stay: ['Not in his house. I know. But in the same city as her. Thank you.'], home: ['Then I must tell her good night first. I will tell her it is a long shift.'],
    back: ['My daughter has corrected my reading. She says I used to do it better.', 'There was a mule. I would rather not talk about the mule.'], after: ['He runs a night site on the other side of town. On Fridays a small girl reads to two foremen.', 'He said good night, and that it was a long shift. She still leaves a light on.'] },
];
const by = Object.fromEntries(CREW.map((q) => [q.id, q]));
export const settled = (h, q) => h('n-' + q.id) || h('dead-' + q.id), allSettled = (h) => CREW.every((q) => settled(h, q)), slain = (h) => CREW.filter((q) => h('dead-' + q.id));
const over = (h) => ['end-open', 'end-owed', 'end-shut'].some(h);

// Everybody of the crew who is in this room now. `fight`: a blow would land. Nobody fights in a calm place.
export function crewIn(room, h, beaten) {
  const out = [];
  CREW.forEach((q, row) => {
    let at = [q.room, q.x];
    if (q.id === 'karim' && !h('k-seen')) at = ['casa', 330];
    if (q.id === 'nabil' && !h('n-nabil') && h('nabil1') && !h('nabil2')) at = ['cfc', 415];
    const gone = h('dead-' + q.id) || (h('home-' + q.id) && over(h));
    if (at[0] === room && !gone) out.push({ id: q.id, row, x: at[1], double: true, fight: !CALM.includes(room) && at[0] !== 'casa' });
    if (q.man[0] === room && beaten.includes(q.door)) out.push({ id: q.id, row, x: q.man[1], double: false });
  });
  return out;
}

// Jinn who pass the night as somebody from the town. They have the face, the clothes and the manners, and goat feet. They fight only if struck.
const HIDDEN = [
  { id: 'fatna', room: 'spice', x: 420, says: ['The café is shut. I should know. I am standing here, am I not?', 'Do not look down. It is rude.'] },
  { id: 'batoul', room: 'back', x: 760, says: ['Good evening, my son. Mind the step. I always tell people to mind the step.', n('There is no step. She taps the stones with her cane, and something under her hem taps back.')] },
  { id: 'hassan', room: 'rabat', x: 420, says: ['Bread? It is from this morning. I do not know which morning.', n('He holds the tray quite still. There are two hooves under the hem, set neatly together.')] },
  { id: 'zahra', room: 'rabat', x: 1222, says: ['I only came out for the air. They never open a window in that house.', 'She sleeps very well, the one upstairs. I would not wake her.'] },
  { id: 'rachid', room: 'tangier', x: 1212, says: ['The boat is late.', f('There is no boat tonight.'), 'Then it is very late.'] },
  { id: 'driss', room: 'fes', x: 1226, says: ['I have his hands. They know how to do things. I only let them.', 'By day I am nobody at all. It is restful.'] },
  { id: 'suit', as: 'Somebody from an office', room: 'cfc', x: 620, says: ['I have a meeting at nine. I have had it since the spring.', n('He looks at his wrist. There is no watch on it. Under the pressed trousers are two hooves, as clean as shoes.')] },
  { id: 'blazer', as: 'Somebody out shopping', room: 'twin', x: 460, says: ['I like the windows best when nobody is buying.', n('She moves along to the next one. Her heels do not click. They knock.')] },
  { id: 'coat', as: 'Somebody at the tram stop', room: 'ville', x: 800, says: ['Is this the last tram, or the first?', f('There is none at this hour.'), 'Good. Then I have not missed it.'] },
  { id: 'hoodie', as: 'Somebody by the stalls', room: 'marche', x: 720, says: ['I come for the oranges that they leave behind. You would not believe oranges.', n('He shifts his bag and stands on one foot. It is not a foot.')] },
];
export const hiddenIn = (room) => HIDDEN.filter((q) => q.room === room).map((q) => ({ ...q, row: 20 + HIDDEN.indexOf(q), wild: true, double: true }));
const like = (q) => 'Somebody like ' + q.id[0].toUpperCase() + q.id.slice(1);

export const title = (who, h) => (who.wild ? who.as || like(who) : !who.double ? by[who.id].name : who.id === 'karim' && !h('k-seen') ? 'A lost man' : h('n-' + who.id) ? 'The other ' + by[who.id].name : by[who.id].name);
export function crewTalk(who, h, set) {
  if (who.wild) return who.says;
  const q = by[who.id];
  if (who.double && h('hit-' + q.id) && !h('sorry-' + q.id)) { set('sorry-' + q.id); return [n('He keeps one hand up between you.'), 'You struck me. I would rather that you did not do it again.', ...crewTalk(who, h, set)]; }
  if (!who.double) return h('dead-' + q.id) ? ['Something went out while I was in there. Like a lamp in the next room.', 'I cannot taste anything. My wife says to give it time. How much time?'].map((t) => (q.id === 'karim' ? t.replace('wife', 'aunt') : t)) : h('stay-' + q.id) && over(h) ? [q.back[0], 'And the other one is all right, you know. We play cards. He cheats exactly the way I do.'] : q.back;
  if (q.id === 'karim' && !h('k-seen')) {
    set('k-seen');
    return ['Good evening. I am sorry. Do you know which of these houses is mine?', f('You do not know where you live?'), 'I know the number. I know the colour of the door. I know what my aunt will say when I come in. I only cannot find it.', 'I found it last night. She put salt in the soup, and I could not eat it.', n('He steps back up on to the kerb, and the hem of his robe lifts. Two hooves, clean and split, like a goat\'s.'), f('How long?'), 'Three weeks. Please do not tell her. She was so happy.', n('He goes, quickly and without a sound, under the stair arch toward Bab Marrakech.')];
  }
  if (h('stay-' + q.id)) return over(h) ? [q.stay[0], 'You kept your word. We are not used to that.'] : ['I may stay. You said so.', 'I say it to myself in the evenings. It is still true every time.'];
  if (h('home-' + q.id)) return ['I will be there when the last door shuts. You need not come and fetch me.'];
  return q.talk(q, h, set);
}

// Mi Rahma is asked once about her nephew, and says something else once he is home.
export const rahma = (h, set, beaten) => {
  if (h('k-seen') && !h('k-told')) { set('k-told'); if (beaten.includes('casa')) return ['Which of them did you meet? One came home three weeks ago, thin and polite, and would not touch my soup. One came home the night that you shut that door, and put his boots on my clean floor.', 'Both of them are my nephew Karim. I have stopped arguing with it.', f('There were seven on that crew.'), 'Then there are six more. Ask Lalla Zhor. She knows about doors.']; return ['You met Karim? My nephew. He was on the night crew, on Trench Road. He came home three weeks ago, thin, and polite, and he will not touch my soup.', 'Karim has never been polite in his life.', f('There were seven on that crew.'), 'Seven went to look at the wall, and seven came home. Ask their mothers which seven. Nobody wants to be the first to say it.', 'Lalla Zhor knows about doors. Ask her. She is only there, by the tea.']; }
  if (h('k-told') && beaten.includes('casa') && !h('k-thanks')) { set('k-thanks'); return ['He walked in, and he put his boots on my clean floor, and he asked what there was to eat.', 'I shouted at him for an hour. I have never been so happy.', h('dead-karim') ? 'He does not laugh, though. He used to laugh.' : 'And the other one? The polite one? He should not be out in this cold.']; }
};
// What Lalla Zhor knows about the doubles, said once.
export const rule = (h, set) => {
  if (!h('k-told') || h('z-rule')) return [];
  set('z-rule');
  return [f('There is a man in the street with goat feet, and the face of Rahma\'s nephew.'), 'One in, one out. That is what a door does when nobody is minding it. One of ours walks in to look, and one of theirs walks out, wearing him.', f('And the man who walked in?'), 'Behind it. Behind one of them. There are seven, and this one under Trench Road is only the nearest. Shut a door properly and it gives back whatever is not its own.', f('And the ones who are wearing them?'), 'Ask them. Most of them would like to be asked. But do not strike one. They are as soft as you are, until you do.', n('She pulls her shawl down over her slippers.')];
};
// She is asked to stand up.
export const reveal = (h, set) => {
  set('last');
  return [f('Lalla Zhor. Would you stand up, please?'), 'Sixty years, and you are the first who has asked me politely.', n('She folds the shawl. She stands. Two old hooves on the wet stone, worn smooth.'),
    ...(h('letter') ? [f('"Tonight I said it twice." There were two of you in that room.')] : []), ...(h('q-ledger-done') ? [f('One old woman and one child. Fatna\'s father never wrote whose child.')] : []), ...(h('clue-swap') ? [f('"I have yours, and you have mine."')] : []), ...(h('clue-knock') ? [f('It is not one of yours who knocks.')] : []),
    ...(['letter', 'q-ledger-done', 'clue-swap', 'clue-knock'].some(h) ? ['You have been listening. Good.'] : ['You did not know? Then I will tell it from the beginning.']),
    'In 1966 a girl of nine went to look behind a wall. I came out with her face on, and her lamp was still lit.', 'Her grandmother knew before I had opened my mouth. She could have struck me. She gave me bread.', 'Then she bricked the door, because there were others behind me, and they were not nine.', f('And the girl?'),
    'She knocks. Three, and a wait. I taught her that through the last brick, so that I would know it was her. I have sat here every night since, so that somebody would be near.', 'I was never brave enough to open it. Something stands in front, and it is made of sixty years of nobody saying so.', 'Go and say so, faqih.'];
};
// After the Doorkeeper has fallen for the second time. `end` names the ending.
const goes = (h, end) => {
  const lost = slain(h), stay = CREW.filter((q) => h('stay-' + q.id) && !h('dead-' + q.id)), home = CREW.filter((q) => h('home-' + q.id) && !h('dead-' + q.id)), list = (a) => a.map((q) => q.name).join(', ').replace(/, ([^,]*)$/, ' and $1');
  if (end !== 'end-shut') return [f('Three knocks. He gives them back, one for one.'), n('The door opens on a hinge that nobody ever made. An old woman comes out with a lamp in her hand.'), n('She is Lalla Zhor, down to the last line of her face. Her feet are bare, and they are feet.'),
    ['The other Zhor', 'You took your time.'], ['Lalla Zhor', 'I was frightened.'], ['The other Zhor', 'So was I. The stories helped. You tell them very badly.'],
    ...(home.length ? [n(`${list(home)} ${home.length > 1 ? 'go' : 'goes'} through, and nobody pushes.`)] : []), ...(stay.length ? [n(`${list(stay)} ${stay.length > 1 ? 'stay' : 'stays'} on this side, holding very still, until it is clear that nobody is going to change their mind.`)] : []),
    ...(lost.length ? [n('The door does not close. It has been counting.'), ['Lalla Zhor', `One in, one out. Somebody struck down ${list(lost)}, and there is a place in there still empty.`], ['Lalla Zhor', 'Do not look like that. I have had sixty years of somebody else\'s. Drink your tea while it is hot.'], n('She goes in. The lamp changes hands in the doorway.')] : [n('Then the door closes by itself, softly, like a door in any house. For once nobody is owed.')])];
  return [f('Then I will say what is behind it.'), n('He says all of it out loud: the girl\'s name, the grandmother\'s, the seven, and the ones who wore them. It takes until the first tram.'), n('Behind the bricks the knocking stops, to listen.'), n('Nobody comes out. But for the first time in sixty years somebody has answered her.')];
};
export const lastDoor = (h, set, done) => [n('The arch comes down the way it went up, brick by brick. There is a small lamp burning behind it.'), n('Three knocks. Then she waits.'), { who: F, t: 'She has been waiting since 1966.', ask: [
  ['Knock back, and open it', () => { const e = slain(h).length ? 'end-owed' : 'end-open'; const l = goes(h, e); set(e); done(e); return l; }],
  ['Say what is behind it, and shut it', () => { const l = goes(h, 'end-shut'); set('end-shut'); done('end-shut'); return l; }],
] }];
export const ENDINGS = {
  'end-open': ['Two lamps', 'Two old women sit by the lane now, and argue about how the story goes. They are both right.'],
  'end-owed': ['The empty stool', 'An old woman sits by the lane with a lamp. She is learning what a tram is. She never lets anybody take the other stool.'],
  'end-shut': ['A story told every night', 'Every evening somebody goes to the wall on Trench Road and tells it again. The door stays shut. She can hear them.'],
};
export const epilogue = (h) => CREW.map((q) => `${q.name}: ${h('dead-' + q.id) ? 'the man came home. He says the house is quiet, and he does not know what he means by it.' : h('stay-' + q.id) ? q.after[0] : h('home-' + q.id) && !h('end-shut') ? q.after[1] : 'the man came home. The other one is still waiting for a door.'}`);
// After the ending.
export const later = (h) => (h('end-owed') ? ['I know who you are. She told me about you in the doorway. It took her a long time to say goodbye to a stool.', 'She left me sixty years of notes on how to make the tea. All of them say: hotter.'] : ['She snores. Sixty years I thought about that girl, and it never crossed my mind that she would snore.', 'Sit, sit. There are two of us to pour now.']);

// One man walks out of every door that shuts.
export const released = (region) => { const q = CREW.find((c) => c.door === region); return [n(`Behind him a man in a work jacket sits down on the ground, and looks at his own hands. It is ${q.name}.`), [q.name, q.back[0]]]; };

const HINT = {
  karim: () => ['Karim\'s double went out toward Bab Marrakech. Ask him where the man himself is.', 'bab'],
  bouchaib: (h) => (!h('b-soup') ? ['Bouchaib of the night crew cooks at Marché Central now. Try his soup.', 'marche'] : !h('salt') ? ['Bouchaib has never tasted salt. There is a gallery over the market hall where the grocers keep it.', 'marche'] : ['Bring the salt to Bouchaib at Marché Central.', 'marche']),
  nabil: (h) => (!h('nabil1') ? ['Nabil of the night crew waits at the Centre-ville tram stop.', 'ville'] : !h('nabil2') ? ['Nabil has gone on ahead. Look at the next tram stop, in Finance City.', 'cfc'] : ['Nabil went back the way he came. Find him at the Centre-ville stop, and make him sit down.', 'ville']),
  said: (h) => (h('crew4') ? ['Take the radio back to Said, under the Twin Center.', 'twin'] : h('s-met') ? ['Said put something down on the roofs above the Twin Center. It kept time for him.', 'twin'] : ['Said of the night crew counts to himself under the Twin Center.', 'twin']),
  taher: (h) => (h('t-met') ? ['Si Taher wants a polite answer about the drain. In Fes they would know one.', 'cathedrale'] : ['Si Taher, the surveyor, sits in the gardens by the Cathédrale.', 'cathedrale']),
  lahcen: (h) => (h('prints') ? ['Ask Lahcen about the prints on the waterfront.', 'corniche'] : h('l-met') ? ['Lahcen does not want you at the wet end of the waterfront. Look there.', 'corniche'] : ['Lahcen of the night crew stands at the waterfront rail.', 'corniche']),
  hachem: (h) => (!h('h-met') ? ['Hachem, the foreman, is still giving orders in Finance City.', 'cfc'] : !h('crew7') ? ['Hachem will not come out from behind the barrier. His work sack may be on a roof in Finance City.', 'cfc'] : ['Show Hachem his own plan, and ask him to come out.', 'cfc']),
};
const STREET = { bab: 'Bab Marrakech', marche: 'Marché Central', ville: 'Centre-ville', twin: 'Twin Center', cathedrale: 'the Cathédrale gardens', corniche: 'the waterfront', cfc: 'Finance City' };
// What to do next, the most pressing first: [words, place on the map].
export function goals(h, save) {
  const { met, beaten, picks, broken } = save, shut = beaten.length;
  if (over(h)) return [[h('end-shut') ? 'Somebody has answered her. If you change your mind, ask Lalla Zhor.' : 'It is finished. The city is yours to walk in.', 'casa-w']];
  if (!h('k-seen')) return [['A man is standing by the first lamp as if he were lost. Speak to him.', 'casa-w']];
  if (!h('k-told')) return [['Ask Mi Rahma about her nephew Karim. She sells mint at the far end of the Old Medina.', 'casa-w']];
  if (!met.includes('zhor') || !h('z-rule')) return [['Ask Lalla Zhor about the man with the goat feet. She sits by the lane.', 'casa-w']];
  if (h('lastwon')) return [['The arch is down. Go back to Lalla Zhor, and finish it.', 'casa-w']];
  if (h('last')) return [['Something stands in front of the door on Trench Road. Go and say what is behind it.', 'casa-e']];
  const left = CREW.filter((q) => !settled(h, q)), out = [];
  if (!beaten.includes('casa')) out.push(picks.includes('resonance') || h('cellarbolt') ? ['Karim is behind the door under Trench Road. ' + (broken.includes('gate') || h('cellarbolt') ? 'The way is open.' : 'The ring breaks the veil at the end of the souk.'), 'casa-e'] : ['Something hums on the roofs of the souk. The lane is barred, so go round by the spice street or through the riad.', 'casa-m']);
  else if (shut < 7) { const q = CREW.find((c) => h('n-' + c.id) && !beaten.includes(c.door)); out.push(q ? [`${q.name} is behind the door ${PLACE[q.door]}. Take the tram from any lit stop.`, q.door] : [`Doors shut: ${shut} of 7. Take the tram from any lit stop.`, REGIONS.find((r) => !beaten.includes(r))]); }
  if (left.length) { const g = HINT[left[0].id](h); out.push(shut === 7 ? [`${g[0]}`, g[1]] : g); }
  if (!left.length && shut === 7) out.push(['All seven are shut, and something still knocks. Ask Lalla Zhor to stand up.', 'casa-w']);
  return out;
}
// The journal: who came back, and what is known about each.
export const journal = (h, beaten) => (!h('k-seen') ? [] : CREW.filter((q) => q.id === 'karim' || h('z-rule')).map((q) => [q.name, h('dead-' + q.id) ? 'You struck him down. He had not raised a hand.' : h('n-' + q.id) ? `Not ${q.name}. ${h('stay-' + q.id) ? 'You told him he may stay.' : h('home-' + q.id) ? 'You told him he must go back.' : 'He is waiting for an answer.'}` : `Came home three weeks ago. Seen ${q.last}.`, beaten.includes(q.door) ? 'The man himself is home.' : h('n-' + q.id) ? `The man himself is behind the door ${PLACE[q.door]}.` : 'Nobody has seen the man himself.']));
export const clues = (h) => [
  h('k-seen') && 'Goat feet. Everything else about them is right.',
  h('z-rule') && 'One in, one out. A door that is shut properly gives back whatever is not its own.',
  h('salt') && 'They cannot touch salt.',
  h('q-ledger-done') && 'The door was bricked up by one old woman, and a child who held her lamp.',
  h('letter') && 'In the sixth room, in a child\'s writing: "Tonight I said it twice."',
  h('clue-knock') && 'It is not one of them who knocks. It is one of ours.',
  h('clue-swap') && 'The mason, through the last brick: "I have yours, and you have mine. Look after her."',
  h('clue-zhor') && 'Hachem says: ask the old woman with the tea to stand up.',
].filter(Boolean);
export const where = (room) => STREET[room];
