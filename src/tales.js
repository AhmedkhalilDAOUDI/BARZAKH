// What people say. Each legend here is one people in Morocco really tell; LEGENDS.md lists the sources.
export const F = 'The faqih', Z = 'Lalla Zhor';
const n = (t, look) => ({ t, look }), f = (t) => ({ who: F, t }), z = (t) => ({ who: Z, t });

export const TALES = {
  casa: {
    name: 'Casablanca', boss: 'The Doorkeeper', people: {
    maalem: { name: 'Maalem Barka', first: ['Hear that? The iron, then the skin, then the string underneath. They walk on it too.', 'When the ring closes, they strike. So do I. Answer on the beat and it will hold you up.'], again: ['My guembri is with a friend tonight. You can still hear it, no?'], done: ['The street is keeping its own time again. Listen to it.'] },
    guerrab: { name: 'Ba Hmad', first: ['Thirty years I carry water here. This month nobody crosses the court after dark.', 'The robed ones never come close. They throw their fire and step back. Send it home to them.'], again: ['Rest by the lamp. The dark does not like it.'], done: ['Tomorrow I will need a bigger skin. Everybody will be out.'] },
    rahma: { name: 'Mi Rahma', first: ['Mint. Forty bundles, and no one to sell it to but Lalla Zhor.', 'One of them stands in the lane ahead with fire in its hands. I am old. I am not walking past that.'], again: ['Go on. I will wait for the lane to clear.'], done: ['Quiet. Good. The mint will not keep until morning.'] },
    aghali: { name: 'Aghali', first: ['I have slept in empty places all my life. None of them breathed.', 'It wears the arch it broke. Three times it can be answered. After the third it kneels.'], again: ['It is awake. It has been listening to your steps.'], done: ['So. It knelt. I will sleep here tonight, then.'] },
  },
    end: [f('It never wanted to come in. It wanted to be closed.'), f('But those bricks were laid from this side. Someone here knew what it was, and forgot to tell anyone.'), n('Far off, a tram bell rings. The board at the stop is lit: a line that has not run for sixty years, and six names on it.')],
    after: ['The night line is running', 'Six more doors are open: Rabat, Tangier, Chefchaouen, Fes, the High Atlas and Erg Chebbi. Take the tram from any lit stop, in any order.'],
  },
  rabat: {
    name: 'Rabat', boss: 'The Warden of the Hoard',
    arrive: [n('Rabat, before sunrise. Mist off the Bou Regreg, and storks asleep on every tower.', [420, 210]), n('Outside the ramparts the ground is full of holes. Whoever dug them did not climb out.', [820, 300]), f('People looking for gold. And something that learned what they came for.')],
    people: {
      allal: { name: 'Ba Allal, boatman', first: ['Salé on that bank, Rabat on this one. I have rowed between them for forty years.', 'The men with shovels crossed in my boat. I took them over. I never took them back.'], again: ['Corsairs tied up here once. Even they did not dig at night.'], done: ['Smoke from the far bank. Somebody is making bread. That is how it should look.'] },
      hassan: { name: 'Hassan, egg seller', first: ['Boiled eggs, for the eels! In the old garden pool, yes. People who hope for a child bring one, and the eels take it from the hand.', 'Do they grant anything? They are very fat. Somebody must be satisfied.'], again: ['A stork on your roof is good luck. Nobody here would move a nest.'], done: ['You have earned an egg. No, for you, not for the eels.'] },
      zahra: { name: 'Zahra', first: ['Look at my palm. One line, straight across. Zouhri, they call it. They say the jinn over a buried treasure will open only for someone marked like me.', 'When I was small my mother never let go of my hand. I am forty. I still look behind me.'], again: ['There was never any gold. There were only men who believed it.'], done: ['I walked here on my own tonight. Along the wall, in the open. Write that down somewhere.'] },
    },
    end: [n('The gold runs out of its plates like sand. Under the coins there is nobody at all.'), f('It guarded what they wanted, and it was made of the wanting.'), n('In the garden wall, a low door swings shut. A stork turns once on its nest and goes back to sleep.')],
  },
  tangier: {
    name: 'Tangier', boss: 'Antaeus',
    arrive: [n('Tangier, in a gale. Two seas meet under the lighthouse and neither gives way.', [380, 210]), n('The path runs down to the caves. Something down there has been stamping, and the hill has cracked.', [1040, 290]), f('They say a giant is buried on this coast. They also say he was only ever strong lying down.')],
    people: {
      larbi: { name: 'Si Larbi, fisherman', first: ['When the flood was ending, a dove came back to the ark with clay on her feet. Tin ja! they shouted. The clay has come! And that is how my city got its name.', 'A teacher told me it is not true. He did not have a better one.'], again: ['No boats tonight. I only came to shout at the sea.'], done: ['The wind has dropped. Tin ja, my friend.'] },
      tamou: { name: 'Tamou', first: ['Antaeus wrestled every traveller who landed here, and never lost. The earth was his mother. Each time he touched her, she gave his strength back.', 'So do not wear him down. Answer him three times, and he will leave the ground.'], again: ['His wife was Tinjis. Some say the city is named for her, and that her son Sufax founded it.'], done: ['You lifted him? Up? On your own?'] },
      rachid: { name: 'Rachid, cave guide', first: ['Hercules slept in this cave, they say, before he went looking for the golden apples.', 'And a Roman general opened the giant\'s grave to measure him. Sixty cubits. He closed it again quickly.'], again: ['Look at the mouth of the cave from inside. The sea has cut it like a map.'], done: ['Tomorrow I will need a new story for the tour. Do you mind if you are in it?'] },
    },
    end: [f('He was never wicked. He was a son who would not leave his mother.'), n('He lies down along the shore, and by the time the beam of the lighthouse comes round again he is a hill.'), n('At the back of the cave, stone closes over stone.')],
  },
  chaouen: {
    name: 'Chefchaouen', boss: 'Lalla Aisha',
    arrive: [n('Chefchaouen, under a white moon. Every wall is blue, and every step is wet.', [400, 200]), n('The spring at Ras el-Maa has run backwards for three weeks. At night the lanes fill, and what walks out of the water is not from here.', [900, 290]), f('There is a name for what lives in water. People lower their voices before they say it.')],
    people: {
      rhimou: { name: 'Rhimou', first: ['Why blue? Ask four doors. To keep the mosquitoes out. For the water. For the sky. Because the Jewish families who came here painted theirs, and it was beautiful.', 'I sell hats. I am not in the argument.'], again: ['Hang a khamsa on the door as well. Five fingers, to turn back the eye. There is one up on the roofs that nobody has claimed.'], done: ['Listen to it, running downhill like a decent spring.'] },
      abdeslam: { name: 'Si Abdeslam, miller', first: ['Do not say her name beside the water. If you must, say Lalla Aisha, and say it politely.', 'You see a beautiful woman alone by the spring. Look at the feet. Hooves.'], again: ['She goes into the water in one place and comes out in another. Watch the ground, not her.'], done: ['The mill is turning the right way round. I had forgotten the noise it makes.'] },
      yamina: { name: 'Yamina, teacher', first: ['I teach history. There is another way to tell her. A countess of El Jadida, whose people were killed by the Portuguese. She drew the soldiers out to the marsh, one by one.', 'A woman fights a war, and they give her hooves. If you see her, tell her that somebody teaches it properly.'], again: ['Nobody can prove either version. I tell the class both, and ask them which one frightens them.'], done: ['Did you tell her? What did she say?'] },
    },
    end: [f('Lalla Aisha. I came to ask, not to look.'), n('She watches him for as long as it takes the spring to fill a jar. Then she is the sound of it, and nothing else.'), f('Somebody turned a fighter into a warning. I would be angry too.')],
  },
  fes: {
    name: 'Fes', boss: 'Boughattat',
    arrive: [n('Fes. Nine thousand lanes, and tonight nobody in them can wake up.', [380, 220]), n('Below the houses the dye pits steam in the dark. Something heavy goes from roof to roof, and sits.', [900, 300]), f('Everyone knows this one. You open your eyes, you see the room, and you cannot lift a finger.')],
    people: {
      driss: { name: 'Driss, tanner', first: ['Before hot water goes down the drain here, we say a word of warning. Somebody may be living there. It is only polite.', 'This month, something answered.'], again: ['Saffron, poppy, indigo, mint. The skins are ours. What walked out of the vats wearing them is not.'], done: ['I slept. Do you understand? I put my head down and it was morning.'] },
      ghita: { name: 'Lalla Ghita, herbalist', first: ['Harmel on the coals, against the eye. Walk through the smoke, it costs nothing.', 'Boughattat is worse than the eye. He sits on your chest until you have no strength to push. Keep moving, and do not let him land on you.'], again: ['In the mountains a cursed mule runs at night. Here we call her Bghilt Lil. Fes has a small name for everything.'], done: ['No more sleeping herbs tonight. I have sold out of the other kind: coffee.'] },
      mehdi: { name: 'Mehdi, clockmaker', first: ['Up that street is the house of the clock. A row of little windows, a row of brass bowls, all run by water. People say a magician built it.', 'Nobody alive knows how it worked. I have been trying for eleven years.'], again: ['One of the bowls is missing. I have looked everywhere except up.'], done: ['It rang. I did not touch anything. I am going to go and sit down.'] },
    },
    end: [n('All along the lane, people breathe in at once. Shutters open. Somebody laughs, at this hour.'), f('It was only ever as heavy as they were tired.'), n('Behind the vats, an iron door drops its own bolt.')],
  },
  atlas: {
    name: 'The High Atlas', boss: 'The Mule of the Graves',
    arrive: [n('The tram stops where there has never been a rail. Snow, cedar, and the long road to Imilchil.', [330, 230]), n('Two lakes lie under the pass, side by side. Nothing has crossed it since the new moon.', [1010, 230]), f('Hooves, and a chain. She runs from dusk until the first light.')],
    people: {
      bilmawen: { name: 'Brahim, in the skins', first: ['Easy! Under the goatskins it is only Brahim. After the feast we dress as Bilmawen and run through the village, and everyone laughs at what frightens them.', 'But since the pass opened, something runs with us. It has horns too, and no seams.'], again: ['If I tap you with the hoof, it is for luck. Ask anyone.'], done: ['The drums are for us again. Come down and dance, faqih. Badly is fine.'] },
      itto: { name: 'Itto', first: ['This ladle in a bride\'s dress is Taghonja. When the rain will not come, we carry her from door to door, and every house pours a little water over her.', 'She is promised to Anzar, who is the rain. The rainbow is his bride.'], again: ['Isli is the groom, Tislit is the bride. Their families would not allow it, and they wept until there were two lakes. Even now the water does not touch.'], done: ['Look at the ice. It has cracked, just there, between them.'] },
      hammou: { name: 'Da Hammou', first: ['Hammou Ounamir loved a woman of the seventh sky, and an eagle carried him up to her. Then he looked down and saw his mother, blind from weeping. He let go of heaven to answer her.', 'I was named for him. My mother thought it was a warning.'], again: ['They say the mule was a widow who broke her mourning. They never say who she was mourning. Meet her when she charges. She has never been met.'], done: ['No chain tonight. I listened until I was cold.'] },
    },
    end: [f('They gave her a chain and a curse. Nobody gave her the rest of the night.'), n('The chain lies open in the snow. Hoofprints run as far as the lake. Past it are the footprints of a woman, walking.'), n('In the rock of the pass, a door that nobody had noticed finishes closing.')],
  },
  desert: {
    name: 'Erg Chebbi', boss: 'The Ghoula',
    arrive: [n('The last stop has no platform. The rails go under a dune and do not come out.', [350, 240]), n('Three weeks of wind have uncovered a roof, then a street. It should not be there.', [980, 290]), f('A village that shut its doors. And something that has been living behind them.')],
    people: {
      moha: { name: 'Moha, camel driver', first: ['A poor woman came to a rich village here with her child, and asked for shelter. Every door stayed shut.', 'Then the sand came, and there was no village. Only the great dune, on top of it. My grandmother told it so that we would open the door.'], again: ['So I do not ask who you are until you have had your tea.'], done: ['The wind has turned. It is covering the roofs again, gently, like a blanket.'] },
      zineb: { name: 'Zineb', first: ['My children want Hdidane every night. His brothers were eaten. He was the youngest, and he asked for a house made of iron.', 'When the ghoula caught him, she felt his finger each day to see if he was fat. He held out a chicken bone. Remember that. She is strong, but she can be fooled.'], again: ['She goes under the sand and comes up where you are standing. So do not be standing there.'], done: ['They will want a new ending now. Hdidane, and a stranger off the night tram.'] },
      salem: { name: 'Salem, of Khamlia', first: ['In Khamlia we play, and people bring what hurts them. Some go home without it.', 'My people were brought across this sand in chains. The songs crossed with them. The songs are still here. Look for the chains.'], again: ['The iron, the drum, the string. You know the order by now.'], done: ['I heard you from my roof. You drag a little on the third beat. Otherwise, not bad.'] },
    },
    end: [n('The sand slides back from a lintel, a step, a row of doors. All of them are open.'), f('She grew in a house that would not share its bread.'), f('Leave a lamp in the window for strangers. That is the whole repair.')],
  },
};
// Small things left where only a climber finds them.
export const KEEPS = {
  feather: ['A stork feather', 'A long white feather, black at the tip. In Rabat a stork on the roof means luck, so nobody chases them, and so they stay.'],
  clay: ['The dove\'s clay', 'A lump of dry clay with the print of a bird\'s foot in it. Tin ja: the clay has come.'],
  khamsa: ['A khamsa', 'An open silver hand on a blue thread. Five fingers, hung on a door to turn back the evil eye.'],
  bowl: ['A brass bowl', 'One of a set that belonged to the water clock. Tapped with a fingernail, it rings a clear hour.'],
  fibula: ['A silver fibula', 'The triangle that pins a cloak at the shoulder. Somebody left it up here for the bride under the lake.'],
  bone: ['Hdidane\'s finger', 'A chicken bone, polished by small hands. Hold it out, and an ogress will think you are still too thin.'],
};
export const LAST = 'Every bell on the line rings at once. In the Old Medina, somebody has put the kettle on.';
export const FINALE = [z('Seven. I counted the bells.'), f('Those bricks on Trench Road were laid from this side. Sixty years ago.'), z('My grandmother laid them. I was nine. I held the lamp, and I told the stories. She said a door stays shut for as long as somebody can say what is behind it.'), z('Then I grew up. There was television. Nobody asked me.'), f('So the doors forgot what they were.'), z('We forgot. The doors were only waiting to be told.'), f('I have seven of them for you. It will take all night.'), z('Then sit down. The tea is hot.')];

// What the seven are called for, under their names, while they get up.
export const KNOWN = {
  casa: 'Who wears the arch that held him', rabat: 'Who counts what is not his', tangier: 'Who is only strong lying down', chaouen: 'Who waits where the water turns',
  fes: 'Who sits on the sleeping', atlas: 'Who runs until first light', desert: 'Who kept the village company',
};
// The first look at each district of the city, once in a save, at whatever hour. [words, where the camera rests]
const seen = (...a) => a.map(([t, look, who]) => ({ t, look, ...(who && { who }) }));
export const SIGHTS = {
  bab: seen(['Bab Marrakech. The wall has a gate in it, and the gate has a market in it.', [330, 260]], ['Everything is sold here but salt. The salt went first, three weeks ago.', [840, 290]]),
  marche: seen(['Marché Central. Fish, flowers, and forty people who all know one another.', [300, 270]], ['Lately they have begun to count each other.', [900, 260]]),
  ville: seen(['Centre-ville. White fronts, iron balconies, and the tram down the middle.', [420, 220]], ['Too many windows. Somebody is always looking down at the street, and at the feet in it.', [880, 230], F]),
  twin: seen(['The Twin Center. Two towers, and at their foot the same terraces as ever.', [300, 250]], ['From up there the Old Medina is a dark patch the size of a hand.', [820, 190]]),
  cathedrale: seen(['The white church has been a hall for exhibitions for longer than most people remember.', [330, 220]], ['Nothing follows me into this garden. I would like to know why.', [700, 260], F]),
  corniche: seen(['The waterfront. The minaret on one side, the Atlantic on the other, and families in between.', [300, 210]], ['It is quiet here, day and night. I will sit for a while.', [800, 270], F]),
  cfc: seen(['Finance City. Glass, clean stone, and nobody who was told the old stories.', [380, 220]], ['A thing with hooves could cross this square at noon. Everyone would be looking at a screen.', [900, 260], F]),
};
