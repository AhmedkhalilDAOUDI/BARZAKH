// Side stories of the Casablanca quarter. Each talk returns lines, and may raise flags that the save keeps.
// Together they point at who laid the bricks, without saying it: that belongs to Lalla Zhor's last scene.
const f = 'The faqih', MARKS = ['mark1', 'mark2', 'mark3'];
export const marksSeen = (h) => MARKS.filter(h).length;
const CREW = [1, 2, 3, 4, 5, 6, 7].map((n) => 'crew' + n), sacks = (h) => CREW.filter(h).length;

export const NEIGHBOURS = {
  fatna: ['Fatna', (h, set) => {
    if (h('q-ledger-done')) return ['The cellar goes under the wall and comes up on Trench Road. My father used it to miss the rain.', 'One old woman and one child. Whose child, he did not write.'];
    if (h('ledger')) { set('q-ledger', 'q-ledger-done', 'cellarkey'); return ['That is it. That is his hand. Wait, I want to find the page.', 'Here. "Nine nights: bread and tea for two. The old woman with the trowel, and the child who holds her lamp. No charge."', [f, 'Two people. Not a crew.'], 'He never charged them, and he charged everybody. Take the cellar key. It opens a way under the wall.']; }
    if (h('q-ledger')) return ['A green account book. The wind had it off my roof line. Look high up, over the terraces.'];
    set('q-ledger'); return ['We are open. Nobody comes, but we are open.', 'You want to know about the bricked door? My father ran this counter when it was closed. He wrote down every glass of tea he ever poured.', 'I had his account book drying on the roof, and the wind took it. Bring it back and I will read you the page.'];
  }],
  jilali: ['Ba Jilali, mason', (h, set) => {
    const n = marksSeen(h);
    if (h('q-marks-done')) return ['Those hooks held her for forty years. Old brick, rough brick, they do not care.', 'I still hear it at night. Three knocks. It keeps better time than I ever did.'];
    if (h('q-marks') && n === 3) { set('q-marks-done', 'hooks'); return [[f, 'A knot with three loops. Beside the café, on the terraces, and by the veil.'], 'Then it was her. She taught me to lay a course, and nobody in the guild would write her name down. So she cut a knot instead.', 'She marked a wall when it was meant to last. She marked three around that door, so she meant it.', 'Take her climbing hooks. My knees are finished. There is rough brick on the terraces I never got to the top of.']; }
    if (h('q-marks')) return [`A knot with three loops, cut in the brick. There should be three of them around the quarter. You have found ${n}.`, 'She worked close to where people walk. One low, one high, one near the thing itself.'];
    set('q-marks'); return ['Sit, sit. You hear it too? Three knocks, through the wall, every night.', 'I was an apprentice when that door was closed. They told us a crew had come from outside. There was no crew. I know whose work it was.', 'My teacher cut a knot in her brick, three loops. Find me three of them in the quarter and I will know I am not a foolish old man.'];
  }],
  batoul: ['Lalla Batoul', (h, set) => {
    if (h('q-sixth-done')) return ['Six. I count them every morning now. It comes out right.', 'I left the carpet hooked back. A room should be allowed to breathe.'];
    if (h('letter')) { set('q-sixth', 'q-sixth-done', 'flame'); return [[f, 'There is a sixth room. A child slept there, and somebody wrote on the wall.'], 'My mother said we took in a mason and her granddaughter, one winter. I thought it was one of her stories.', '"A door stays shut while somebody can say what is behind it." Yes. That is how my mother talked, too.', 'Take this lamp glass. It was hers. It does not go out easily. Neither will you.']; }
    if (h('q-sixth')) return ['Six windows from outside. Five rooms from inside. Go up on the terraces and count for yourself.', h('hooks') ? 'You have mason\'s hooks? Then the old brick is only a staircase.' : 'The wall up there is rough and old. A mason would know how to climb it.'];
    set('q-sixth'); return ['Come through, come through. The front door is for guests and the back door is for shortcuts.', 'Do you have a head for numbers? My riad has six windows. I have washed them all my life. And it has five rooms. I have swept those too.', 'Nobody believes me. Find me the sixth and I will feed you for a year.'];
  }],
  idder: ['Idder, spice seller', (h, set) => {
    if (h('sketch')) return [h('cellarbolt') ? 'You came up on Trench Road out of a cellar? I must add that to the drawing.' : 'Saffron, cumin, and gossip. The gossip is free.', 'The bar across the lane lifts from the far side. Whoever dropped it was more afraid of the souk than of us.'];
    set('sketch'); return ['They barred the lane past the fountain, so everyone goes round behind the houses now. And everyone gets lost, and everyone asks me.', 'So I drew it. Here. The boxes with no name are the ones I will not walk into after dark.'];
  }],
  samira: ['Samira, cook', (h, set) => {
    if (h('q-crew-done')) return ['Seven bowls tonight. Two came in, sat down, and did not say anything. They ate, though.', 'The others will come. Soup is patient.'];
    if (h('q-crew') && sacks(h) === 7) { set('q-crew-done', 'flame2'); return [[f, 'Seven sacks. One in every part of the city I walked through.'], 'So none of them went straight home. Each one went a different way, as far as he could, and put the thing down. Then who was it that knocked at his mother\'s door?', 'I will keep them behind the counter. A man comes back for his gloves sooner than for his pride.', 'The foreman left his lamp with me that night. It has not gone out once. Take it, you walk in worse places than I do.']; }
    if (h('q-crew')) return [`Seven of them, and a sack each. You have found ${sacks(h)}.`, 'They are not hiding. They only walked until they could not hear it. Try the gate, the market, the centre, the gardens, the sea. And look high up.'];
    set('q-crew'); return [h('q-ledger-done') ? 'Under the café? So that is where the draught comes from.' : 'Soup for the night crews. Three weeks with no crew. I still make the soup.', 'The man on the digger said the wall came down like it had been waiting. Then he put his helmet on my counter and walked out.', 'They went home, their mothers say. Not one of them has come for his pay, or his soup. If you go out past Bab Marrakech, look for their work sacks. I would like to know how far they got.'];
  }],
};
// One errand in each region: somebody asks, something waits high up, and the thanks opens a locked room with a small piece of the region's past in it.
const errand = (r, name, ask, wait, thanks, after) => [name, (h, set) => {
  if (h(r + '-key2')) return after;
  if (h(r + '-key')) { set(r + '-q', r + '-key2'); return thanks; }
  if (h(r + '-q')) return wait;
  set(r + '-q'); return ask;
}];
Object.assign(NEIGHBOURS, {
  younes: errand('rabat', 'Younes, barber', ['Sit, if you like. Nobody else has come in since the digging began.', 'My grandfather kept the store under this street, from the days of the captains. I had the key on that hook. Then a stork took a liking to it.', 'She builds with anything that shines. Look along the gallery of the big court, over the green roof.'], ['The green roof beside the gallery. And be polite to the bird, she was here first.'],
    ['Ha! She let you have it? Then keep it. She is a better judge than I am.', 'It opens the store from the big house, and from the battery too. I have never had the courage. You tell me what is down there.'], ['So it was a book of names. I thought it would be gold. I am glad it was not gold.']),
  hamza: errand('tangier', 'Hamza, waiter', ['Mint tea? The boats are not going out, so there is plenty.', 'The old keeper used to sit there, by the middle window. When they turned off his lamp he left his key in the captain\'s house, at the top of the stairs, and said that somebody would want it one day.', 'I am not somebody. I have eleven tables.'], ['The captain\'s house. Its blue door is up on the roofs, and there is another on the sea wall.'],
    ['That is his key. So you are the somebody.', 'Go in by the harbour tower. The lighthouse stands behind the store. If the lamp room is dusty, that is not my section.'], ['He wrote down every ship? Even the small ones? Yes. That was him.']),
  mfeddal: errand('chaouen', 'Ba Mfeddal, weaver', ['Mind the wool. Blue on that side, everything else on this one.', 'My wife kept the grille at the spring. Every evening she went down and listened to it, and she came back and told me how the water was. Like you would ask after a cousin.', 'I have not been since. The key is in our old room, the highest door on the stairs. My knees will not go up there, and the rest of me does not want to.'], ['The highest door, on the left of the stairs. It is on the shelf, by the boxes.'],
    ['Yes. That is hers. The blue thread is so that she could find it in the dark.', 'Go down by the grille in the lower lane, and listen for me. Then come and tell me how the water is.'], ['Running, you say. Good. Then she can stop worrying.']),
  idriss: errand('fes', 'Si Idriss, librarian', ['Quietly, please. I know this is a tea room. It is a habit.', 'The library is shut because I have lost the key, and I have lost the key because I lent it. To a tanner. To prop open a window.', 'It will be in the hide loft across the gallery. Breathe through your mouth.'], ['The hide loft, up the ladder. I would go myself, but I would have to wash the books afterwards.'],
    ['It smells. But it turns.', 'The door is up these stairs. There is a second one over the souk. Read whatever you like. Put it back where you found it.'], ['You put it back in the right place. I checked. Forgive me, I always check.']),
  ali: errand('atlas', 'Ali, on the road', ['Close the door, the snow comes in. I was crossing with my uncle\'s flock, and I have been here for nine days.', 'The sheep went into the shepherds\' cave, and we tied the net behind them. Then I dropped my crook on the top ledge, and the crook has the knot carved on it. Without it I would have to cut the net, and my uncle would cut me.'], ['The top of the cliff, over the caves. Take the long ladder, then the last stairs.'],
    ['You climbed that? For a stick?', 'See the carving? Left strand, then the one under it. It opens from below and from above. Tell the sheep that I am sorry.'], ['They are warm, and they are fat. Then I can sleep. Thank you.']),
  hmad: errand('desert', 'Hmad, innkeeper', ['Welcome. The fire is lit and the beds are empty. It is usually one or the other.', 'We had a bell for the camels. When the sand came, my father rang it from the roof of the ksar, so that people could find the inn with their eyes shut. It is still up there.', 'There is a hall under the ruins with its door under the sand. He always said that the bell was the key. I never understood him.'], ['The highest roof of the ksar. Climb inside the house, then go over the scaffold.'],
    ['Listen to that. Forty years, and it is still in tune.', 'Ring it at the stone doorway, past the broken bridge, and pull the cord when the sand moves. That is what he meant. It was never a riddle. I just never asked.'], ['People slept there? All of them? Then somebody did open a door.']),
});
const got = (r, t, line) => ({ [r + '-key']: { t: 'Take', flags: [r + '-key'], lines: [line], gone: true }, [r + '-tale']: { t: 'Look', flags: [r + '-tale'], lines: t } });
const sack = (id, line) => ({ [id]: { t: 'Take', flags: [id], lines: ['A work sack with a label: "Night crew, Trench Road".', line], gone: true } });
export const FINDS = {
  ...sack('crew1', 'Gloves, folded, and a note that was never sent: "Home early. Do not ask."'),
  ...sack('crew2', 'A soup bowl wrapped in a towel. Somebody has scratched SAMIRA under the rim, so that it would find its way back.'),
  ...sack('crew3', 'A tram ticket, stamped three times in one night: out, back, and out again.'),
  ...sack('crew4', 'A small radio with its batteries taken out and wrapped separately. On the tape he has written: "Still keeps time."'),
  ...sack('crew5', 'A page from a site diary, and on it a careful drawing of a knot with three loops. He copied it before the wall came down.'),
  ...sack('crew6', 'Boots, washed clean and set side by side. The sea is loud here. Perhaps that was the point.'),
  ...sack('crew7', 'The plan of Trench Road, folded small. There is no wall on it. In pencil: "Who do we ask?"'),
  ...got('rabat', ['A sea chest, and in it no gold at all: a long book of names.', 'They are people who were carried off across the water, theirs and ours. Beside most of them somebody has written the day they went home.'], 'A small key, woven into a nest. Its bow is a ship.'),
  ...got('tangier', ['The keeper\'s log. Every night for thirty-one years, every boat that passed, by name if he knew it and by its light if he did not.', 'The last line says: "All in."'], 'A heavy key, stiff with salt.'),
  ...got('chaouen', ['A cup on a stone, turned over to keep it clean. Somebody has scratched small marks in the wall, one for each evening.', 'The water sounds like a person telling you about their day.'], 'A key on a blue thread.'),
  ...got('fes', ['A page about the water clock, with every bowl and window drawn. In the margin, in a different hand: "It was not magic. It was my brother, and he worked very hard."'], 'A library key that has spent a year holding up a window.'),
  ...got('atlas', ['Handprints in soot, high on the rock. Large ones, small ones, one missing a finger.', 'Every winter that somebody waited out the snow here, they left a hand to say that they had.'], 'A shepherd\'s crook, with a knot carved into the handle.'),
  ...got('desert', ['Rows of sleeping mats under the sand, and cups enough for a whole village.', 'One door did open, then. They came down here, and they sat out the storm together.'], 'A camel bell, green with age.'),
  ledger: { t: 'Take', flags: ['ledger'], lines: ['A green account book, stiff with rain. Every page is glasses of tea.'], gone: true },
  salt: { t: 'Take', flags: ['salt'], lines: ['A paper twist of coarse salt, on the grocers\' shelf. The price is written on it, so he leaves the price.'], gone: true },
  prints: { t: 'Look', flags: ['prints'], lines: ['Wet prints on the stone, coming up out of the sea. Two hooves, deep, as if they were carrying something.', 'Beside them, a child\'s bare feet. They start at the top step, where somebody was put down.'] },
  mark1: { t: 'Look', flags: ['mark1'], lines: ['A knot with three loops, cut into the brick above the café.'] },
  mark2: { t: 'Look', flags: ['mark2'], lines: ['A knot with three loops, low on the parapet. The edges are worn soft.'] },
  mark3: { t: 'Look', flags: ['mark3'], lines: ['A knot with three loops, an arm\'s length from the veil. Whoever cut it was not in a hurry.'] },
  letter: { t: 'Read', flags: ['letter'], lines: ['A child\'s bed, a lamp, and writing at the height of a child\'s hand.', '"She says a door stays shut while somebody can say what is behind it. So I say it every night. Tonight I said it twice."'] },
};
export const NOTES = (h) => [
  h('q-ledger') && !h('q-ledger-done') && (h('ledger') ? 'Bring the green account book back to Fatna at the café.' : 'Fatna\'s account book blew away over the terraces.'),
  h('q-marks') && !h('q-marks-done') && (marksSeen(h) === 3 ? 'Tell Ba Jilali about the three knots.' : `Knots cut in the brick for Ba Jilali: ${marksSeen(h)} of 3.`),
  h('q-sixth') && !h('q-sixth-done') && (h('letter') ? 'Tell Lalla Batoul about the sixth room.' : 'Lalla Batoul\'s riad has six windows and five rooms.'),
  (h('q-crew') || sacks(h) > 0) && !h('q-crew-done') && (sacks(h) === 7 ? 'Take the seven sacks to Samira at the canteen on Trench Road.' : `Work sacks left around the city by the Trench Road night crew: ${sacks(h)} of 7.`),
  ...['rabat', 'tangier', 'chaouen', 'fes', 'atlas', 'desert'].map((r) => h(r + '-q') && !h(r + '-tale') && ERRANDS[r][h(r + '-key2') ? 2 : h(r + '-key') ? 1 : 0]),
].filter(Boolean);
const ERRANDS = {
  rabat: ['A stork has the barber\'s key, over the green roof by the gallery.', 'Take the key back to Younes the barber.', 'The captains\' store is open, from the big house or the battery.'],
  tangier: ['The lighthouse key is in the captain\'s house, up the stairs.', 'Show the key to Hamza at the café.', 'The lighthouse is open, behind the harbour store.'],
  chaouen: ['The key to the spring is in the room behind the highest door.', 'Take the key to Ba Mfeddal, the weaver.', 'The grille in the lower lane is open. Listen to the water.'],
  fes: ['The library key is in the hide loft.', 'Take the key to Si Idriss in the tea room.', 'The library is open, above the tea room.'],
  atlas: ['Ali\'s crook is on the top ledge of the cliff.', 'Take the crook to Ali in the tower.', 'The net on the shepherds\' cave can be untied.'],
  desert: ['The camel bell is on the highest roof of the ksar.', 'Take the bell to Hmad at the inn.', 'Ring the bell at the stone doorway in the ruins.'],
};
