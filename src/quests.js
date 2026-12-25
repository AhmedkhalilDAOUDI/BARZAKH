// Side stories of the Casablanca quarter. Each talk returns lines, and may raise flags that the save keeps.
// Together they point at who laid the bricks, without saying it: that belongs to Lalla Zhor's last scene.
const f = 'The faqih', MARKS = ['mark1', 'mark2', 'mark3'];
export const marksSeen = (h) => MARKS.filter(h).length;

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
  samira: ['Samira, cook', (h) => [h('q-ledger-done') ? 'Under the café? So that is where the draught comes from.' : 'Soup for the night crews. Three weeks with no crew. I still make the soup.', 'The man on the digger said the wall came down like it had been waiting. Then he put his helmet on my counter and went home.']],
};
export const FINDS = {
  ledger: { t: 'Take', flags: ['ledger'], lines: ['A green account book, stiff with rain. Every page is glasses of tea.'], gone: true },
  mark1: { t: 'Look', flags: ['mark1'], lines: ['A knot with three loops, cut into the brick above the café.'] },
  mark2: { t: 'Look', flags: ['mark2'], lines: ['A knot with three loops, low on the parapet. The edges are worn soft.'] },
  mark3: { t: 'Look', flags: ['mark3'], lines: ['A knot with three loops, an arm\'s length from the veil. Whoever cut it was not in a hurry.'] },
  letter: { t: 'Read', flags: ['letter'], lines: ['A child\'s bed, a lamp, and writing at the height of a child\'s hand.', '"She says a door stays shut while somebody can say what is behind it. So I say it every night. Tonight I said it twice."'] },
};
export const NOTES = (h) => [
  h('q-ledger') && !h('q-ledger-done') && (h('ledger') ? 'Bring the green account book back to Fatna at the café.' : 'Fatna\'s account book blew away over the terraces.'),
  h('q-marks') && !h('q-marks-done') && (marksSeen(h) === 3 ? 'Tell Ba Jilali about the three knots.' : `Knots cut in the brick for Ba Jilali: ${marksSeen(h)} of 3.`),
  h('q-sixth') && !h('q-sixth-done') && (h('letter') ? 'Tell Lalla Batoul about the sixth room.' : 'Lalla Batoul\'s riad has six windows and five rooms.'),
].filter(Boolean);
