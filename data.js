/* Quiz data: traits, godly parents and questions.
   Everything the quiz says and scores lives here; logic is in score.js and app.js.

   Trait values run from -1 (strongly the opposite) to 1 (strongly this).
   Importance: "c" core (most kids share it), "t" typical (many kids do),
   "l" loose (varies a lot from kid to kid). Traits not listed are treated
   as neutral and loose for that god. */
const QUIZ_DATA = {
  importance: { c: 1, t: 0.55, l: 0.2 },

  traits: {
    lead:   { label: "Taking charge", yes: "you step up when a group needs direction", no: "you'd rather back someone up than steer" },
    brave:  { label: "Courage", yes: "you move toward trouble, not away from it", no: "you look hard before you leap" },
    clever: { label: "Strategy", yes: "you think a few moves ahead", no: "you trust your gut over a plan" },
    loyal:  { label: "Loyalty", yes: "your people come first, every time", no: "you keep your options open" },
    art:    { label: "Creativity", yes: "you need to make things that are beautiful or expressive", no: "you're more practical than artsy" },
    make:   { label: "Building", yes: "you understand things by taking them apart and fixing them", no: "you'd rather not get grease on your hands" },
    drive:  { label: "Competitive drive", yes: "you play to win", no: "winning isn't really the point for you" },
    fire:   { label: "Temper", yes: "you feel things hot and fast", no: "you're slow to boil" },
    care:   { label: "Empathy", yes: "you notice who's hurting and you help", no: "you show you care by doing, not by comforting" },
    lone:   { label: "Independence", yes: "you're fine on your own, even on the outside", no: "you recharge around people" },
    charm:  { label: "Charm", yes: "people warm up to you fast", no: "you let your actions do the talking" },
    trick:  { label: "Mischief", yes: "you love a clever shortcut or a good prank", no: "you play it straight" },
    fair:   { label: "Justice", yes: "you keep score and believe things should balance out", no: "you let things go" },
    wild:   { label: "Outdoors", yes: "you feel most alive outside", no: "you're happiest indoors" },
    shadow: { label: "Darkness", yes: "you're at home with the dark and with hard truths", no: "you're drawn to light and warmth" },
    chill:  { label: "Easygoing", yes: "you're relaxed and hard to rattle", no: "you're restless and always moving" },
    luck:   { label: "Risk-taking", yes: "you'll take the long shot", no: "you'd rather prepare than gamble" },
    order:  { label: "Discipline", yes: "you like structure and doing things properly", no: "you'd rather improvise than follow the rules" }
  },

  /* Best camp fit. Riordan contrasts the camps as structure, duty and the
     group (Camp Jupiter) against improvising, individuality and rule-bending
     (Camp Half-Blood). Positive weights lean Roman, negative lean Greek.
     The score is calibrated so random answering splits about evenly. */
  camp: {
    weights: { order: 1, fair: 0.35, drive: 0.35, lead: 0.25, trick: -0.5, lone: -0.35, art: -0.3, chill: -0.3, luck: -0.3, wild: -0.15 },
    greek: { name: "Camp Half-Blood", blurb: "Camp Half-Blood runs on improvising, oddball talents and kids who do things their own way. You'd fit right into the chaos." },
    roman: { name: "Camp Jupiter", blurb: "Camp Jupiter runs on discipline, rank and the legion standing together. You'd thrive where effort is earned and duty matters." },
    border: "You sit right on the line between the camps, the kind of demigod who could understand both sides.",
    romanOnlyMin: 60   // Roman-only gods (Bellona) can only be a result at or above this % Roman
  },

  /* Cabin numbers follow the books. Hera (2) and Artemis (8) have no demigod
     children, so they are never results. */
  gods: [
    { id: "zeus", name: "Zeus", cabin: 1, roman: { name: "Jupiter", note: "Riordan's Jupiter is sterner and more formal than Zeus, the head of a government more than a family. His kids at Camp Jupiter are expected to lead from the front and carry the camp's honor." },
      domain: "Sky and thunder",
      blurb: "The king of the gods is proud, dramatic and used to being obeyed. His kids are rare, and they tend to carry that weight: natural leaders who feel they have something to prove.",
      vary: "Some of Zeus's kids are rebels who fight his rules, and others are dutiful and steady. Leadership is the common thread, not attitude.",
      profile: { lead: [1, "c"], brave: [0.8, "c"], drive: [0.4, "t"], fair: [0.5, "t"], loyal: [0.4, "t"], order: [0.4, "t"], fire: [0.4, "l"], chill: [-0.4, "l"], trick: [-0.3, "l"], shadow: [-0.3, "l"] } },

    { id: "poseidon", name: "Poseidon", cabin: 3, roman: { name: "Neptune", note: "The Romans respect Neptune but keep him at a distance, and his kids are rare and a little feared at Camp Jupiter. A child of Neptune there has to earn trust the hard way." },
      domain: "The sea, earthquakes and horses",
      blurb: "Moody and changeable like the ocean, but warm toward the people he claims. His kids are fiercely loyal, reckless for their friends and allergic to authority.",
      vary: "Sea kids range from laid-back to stormy. What they share is that they'd tear the world apart for a friend.",
      profile: { loyal: [1, "c"], brave: [0.8, "c"], fire: [0.5, "t"], wild: [0.5, "t"], care: [0.4, "t"], lead: [0.4, "t"], trick: [0.3, "l"], drive: [-0.3, "l"], clever: [-0.3, "l"], charm: [0.2, "l"] } },

    { id: "demeter", name: "Demeter", cabin: 4, roman: { name: "Ceres", note: "Ceres is Demeter with a farmer's practicality: crops, fields and keeping everyone fed. Her kids at Camp Jupiter are the steady hands that keep the legion running." },
      domain: "Harvest, plants and growing things",
      blurb: "A practical, nurturing goddess who will absolutely remind you to eat your vegetables. Her kids are grounded, hardworking and happiest with dirt under their nails.",
      vary: "Some of Demeter's kids are gentle and some are famously stubborn. Almost all of them would rather be in a garden than a crowd.",
      profile: { wild: [1, "c"], care: [0.7, "c"], make: [0.4, "t"], loyal: [0.3, "t"], fair: [0.3, "l"], chill: [0.2, "l"], drive: [-0.3, "l"], lead: [-0.2, "l"], shadow: [-0.3, "l"] } },

    { id: "ares", name: "Ares", cabin: 5, roman: { name: "Mars", note: "Mars is the god the Romans honor most, and Riordan writes him as a disciplined soldier and strategist instead of a brawler. His kids are expected to be steady officers, not hotheads." },
      domain: "War and battle",
      blurb: "Loud, aggressive and always spoiling for a fight. His kids are tough, competitive and fearless, and many hide a softer side they'd never admit to.",
      vary: "Ares's kids are tough on the outside, but plenty are deeply loyal and protective underneath. Brains vary more than the stereotype says.",
      profile: { fire: [1, "c"], brave: [0.8, "c"], drive: [0.8, "c"], loyal: [0.4, "t"], lead: [0.3, "l"], chill: [-0.6, "t"], care: [-0.4, "t"], clever: [-0.3, "l"], charm: [-0.3, "l"], art: [-0.4, "l"] } },

    { id: "athena", name: "Athena", cabin: 6, roman: { name: "Minerva", note: "The Romans shrank Minerva down to crafts and learning and don't credit her with battle wisdom, so she has no demigod kids at Camp Jupiter. A child of Athena there would stand out, and not always in a good way." },
      domain: "Wisdom, strategy and crafts",
      blurb: "Brilliant, proud and always thinking. Her kids plan everything, love architecture and design, and sometimes struggle to admit they might be wrong.",
      vary: "Every Athena kid is a thinker, but some are bold battle planners and others are quiet designers. Pride shows up in most of them, one way or another.",
      profile: { clever: [1, "c"], drive: [0.6, "t"], lead: [0.5, "t"], make: [0.5, "t"], brave: [0.5, "t"], loyal: [0.4, "t"], chill: [-0.4, "l"], lone: [0.2, "l"], trick: [0.2, "l"], luck: [-0.4, "l"], order: [0.3, "l"] } },

    { id: "apollo", name: "Apollo", cabin: 7, roman: { name: "Apollo", note: "Apollo keeps his name on both sides. The Romans lean on his gift of prophecy and omens, and the camp takes reading the signs very seriously." },
      domain: "Music, poetry, healing and the sun",
      blurb: "Sunny, talented and more than a little vain. His kids are musicians, healers and sharpshooters who bring warmth to any room.",
      vary: "Apollo's kids split between the artists and the healers, and few are both. Most are bright and social, though some are quieter than their dad.",
      profile: { art: [1, "c"], care: [0.6, "c"], charm: [0.4, "t"], chill: [0.4, "t"], drive: [0.3, "t"], lone: [-0.5, "l"], shadow: [-0.5, "l"], brave: [0.2, "l"], fire: [-0.2, "l"] } },

    { id: "hephaestus", name: "Hephaestus", cabin: 9, roman: { name: "Vulcan", note: "Vulcan is Hephaestus with a soot-and-iron reputation. The Romans value his kids for siege engines and practical engineering more than clever gadgets." },
      domain: "Fire, forges and invention",
      blurb: "The outsider among the gods, happiest in his workshop. His kids are tinkerers and inventors who can fix almost anything, and some use humor to cover feeling left out.",
      vary: "Some of Hephaestus's kids are quiet and steady, others are jokers who never sit still. The common thread is hands that need something to build.",
      profile: { make: [1, "c"], clever: [0.5, "t"], lone: [0.4, "t"], loyal: [0.4, "t"], trick: [0.3, "t"], care: [0.3, "l"], art: [0.3, "l"], charm: [-0.3, "l"], drive: [0.2, "l"] } },

    { id: "aphrodite", name: "Aphrodite", cabin: 10, roman: { name: "Venus", note: "Venus is a little more dignified than Aphrodite, since the Romans counted her as an ancestor of Rome itself. Her kids are expected to carry themselves with grace." },
      domain: "Love and beauty",
      blurb: "Dazzling, dramatic and far more powerful than people assume. Her kids read people instantly, know how to persuade, and are often underestimated.",
      vary: "Aphrodite's cabin holds both the shallow stereotype and its total opposite. Plenty of her kids are fierce, kind and brave, and charm is just one tool.",
      profile: { charm: [1, "c"], lone: [-0.6, "t"], trick: [0.3, "t"], care: [0.4, "t"], fire: [0.3, "l"], brave: [0.3, "l"], wild: [-0.4, "l"], clever: [0.2, "l"] } },

    { id: "hermes", name: "Hermes", cabin: 11, roman: { name: "Mercury", note: "Mercury is the messenger and god of trade, with less of Hermes's mischief. His kids at Camp Jupiter channel those quick wits into deals and diplomacy." },
      domain: "Travelers, thieves and messengers",
      blurb: "Quick, funny and impossible to pin down. His kids are pranksters and talkers who can get into or out of anything, and the cabin is always crowded and loud.",
      vary: "Hermes's kids share a love of mischief, but where it leads varies a lot. Some are lighthearted pranksters and some carry real resentment.",
      profile: { trick: [1, "c"], charm: [0.5, "t"], clever: [0.4, "t"], chill: [0.3, "t"], luck: [0.2, "l"], order: [-0.5, "t"], lone: [-0.4, "l"], fair: [-0.4, "l"], drive: [0.3, "l"], wild: [0.2, "l"] } },

    { id: "dionysus", name: "Dionysus", cabin: 12, roman: { name: "Bacchus", note: "Bacchus is Dionysus with more of a party and a little less of a sulk. His Roman kids are easygoing too, and nobody at Camp Jupiter expects them to march in step." },
      domain: "Wine, theater, revelry and madness",
      blurb: "Grumpy, unimpressed and very hard to motivate, at least on the surface. His kids are easygoing, like games and theater, and have a gift for growing things.",
      vary: "Dionysus's kids are more thoughtful and kind than their dad lets on. Some love a party and others are quiet card players.",
      profile: { chill: [0.8, "c"], wild: [0.6, "c"], art: [0.4, "t"], charm: [0.3, "t"], drive: [-0.4, "t"], luck: [0.3, "l"], clever: [0.3, "l"], fire: [0.3, "l"], fair: [-0.3, "l"], shadow: [0.2, "l"] } },

    { id: "hades", name: "Hades", cabin: 13, roman: { name: "Pluto", note: "Pluto rules the dead and every treasure underground, and the Romans fear him more than the Greeks fear Hades. His kids at Camp Jupiter often carry an unsettling gift tied to riches or the earth." },
      domain: "The Underworld and the dead",
      blurb: "Gloomy, misunderstood and left out of Olympus. His kids are often loners and outsiders who feel the weight of death and loss, and are fiercely devoted to the few they let in.",
      vary: "Some of Hades's kids are brooding and some are warm and gentle. Nearly all of them are comfortable where others would be scared.",
      profile: { shadow: [1, "c"], lone: [0.8, "c"], loyal: [0.5, "t"], brave: [0.4, "t"], fair: [0.2, "l"], fire: [0.4, "l"], charm: [-0.5, "l"], clever: [0.3, "l"], chill: [-0.2, "l"], care: [0.2, "l"] } },

    { id: "iris", name: "Iris", cabin: 14, domain: "Rainbows and messages",
      blurb: "Cheerful, kind and determinedly neutral. Her kids are colorful, peace-loving and helpful, more interested in harmony than glory.",
      vary: "Iris's kids share her calm and kindness, but how creative or outdoorsy they are varies a lot.",
      profile: { art: [0.7, "c"], chill: [0.6, "c"], care: [0.5, "t"], wild: [0.4, "t"], charm: [0.3, "t"], fire: [-0.3, "l"], drive: [-0.2, "l"], make: [0.3, "l"], fair: [0.2, "l"], lone: [-0.2, "l"], shadow: [-0.3, "l"] } },

    { id: "hypnos", name: "Hypnos", cabin: 15, domain: "Sleep",
      blurb: "Drowsy, gentle and always half asleep. His kids are the most relaxed people at camp, can nap anywhere, and sometimes see things in dreams that others miss.",
      vary: "Hypnos's kids aren't all sleepy, but they're nearly all calm and unhurried. Some are surprisingly perceptive.",
      profile: { chill: [1, "c"], drive: [-0.7, "c"], fire: [-0.5, "t"], shadow: [0.3, "t"], lone: [0.3, "t"], care: [0.2, "l"], clever: [-0.2, "l"] } },

    { id: "nemesis", name: "Nemesis", cabin: 16, domain: "Revenge and balance",
      blurb: "Grim and exacting: everything must even out. Her kids keep score, hold grudges and believe deeply in fairness, even when it costs them.",
      vary: "Nemesis's kids care about balance, but some aim it at injustice and others at personal grudges. Many feel like outsiders.",
      profile: { fair: [1, "c"], lone: [0.5, "t"], fire: [0.4, "t"], drive: [0.4, "t"], shadow: [0.3, "l"], brave: [0.3, "l"], charm: [-0.4, "l"], trick: [0.2, "l"], luck: [-0.5, "l"], care: [-0.2, "l"] } },

    { id: "nike", name: "Nike", cabin: 17, domain: "Victory",
      blurb: "Intense and relentless, always keeping a tally. Her kids treat everything as a competition, train harder than anyone and hate to lose.",
      vary: "Nike's kids all want to win, but some are good sports and some are sore losers. Most are rivals even with each other.",
      profile: { drive: [1, "c"], chill: [-0.6, "c"], fair: [0.4, "t"], clever: [0.3, "t"], brave: [0.3, "l"], lead: [0.2, "l"], fire: [0.3, "l"], charm: [0.2, "l"], loyal: [-0.2, "l"] } },

    { id: "hebe", name: "Hebe", cabin: 18, domain: "Youth",
      blurb: "Bright, playful and forever young at heart. Her kids are upbeat and spontaneous, bring energy to every room and refuse to take life too seriously.",
      vary: "Hebe's kids share an optimistic streak. Some are adventurous and loud, and others are simply kind and cheerful.",
      profile: { shadow: [-0.8, "c"], charm: [0.5, "t"], care: [0.4, "t"], luck: [0.4, "t"], lone: [-0.6, "t"], fire: [0.3, "l"], chill: [-0.2, "l"], drive: [-0.2, "l"], wild: [0.3, "l"] } },

    { id: "tyche", name: "Tyche", cabin: 19, roman: { name: "Fortuna", note: "Fortuna is a big deal to the Romans, with a whole festival in her honor at Camp Jupiter. Her kids are treated as good omens, as long as their luck holds." },
      domain: "Luck and fortune",
      blurb: "Breezy and unpredictable, with a coin always in the air. Her kids trust their luck, love a gamble, and somehow land on their feet more often than not.",
      vary: "Tyche's kids all lean on luck, but some are careful card counters and others are pure daredevils.",
      profile: { luck: [1, "c"], chill: [0.4, "t"], clever: [-0.4, "t"], charm: [0.3, "t"], trick: [0.2, "l"], drive: [0.3, "l"], fair: [-0.4, "l"], brave: [0.3, "l"] } },

    { id: "hecate", name: "Hecate", cabin: 20, domain: "Magic, crossroads and the Mist",
      blurb: "Mysterious, powerful and hard to read. Her kids study magic and illusion, love a mystery and enjoy a well-placed trick.",
      vary: "Hecate's kids range from serious scholars of magic to pranksters with spells. Most are a bit of an enigma to everyone else.",
      profile: { clever: [0.7, "c"], trick: [0.6, "t"], shadow: [0.6, "t"], lone: [0.4, "t"], art: [0.3, "l"], drive: [0.3, "l"], fair: [0.1, "l"] } },

    /* Roman-only: no Greek form and no cabin. Only offered to strongly Roman takers. */
    { id: "bellona", name: "Bellona", cabin: null, romanOnly: true, domain: "War, duty and the defense of Rome",
      blurb: "A Roman goddess of war with no Greek twin, all discipline and duty. Her daughters in the books are commanders and queens: composed, demanding of themselves and willing to carry the weight for everyone else.",
      vary: "Bellona's kids all lead, but some lead from a throne and some from the front line. Many carry their burdens alone and rarely let anyone see them struggle.",
      profile: { lead: [1, "c"], order: [0.9, "c"], loyal: [0.5, "t"], fair: [0.5, "t"], lone: [0.4, "t"], brave: [0.5, "t"], drive: [0.4, "t"], fire: [-0.3, "t"], trick: [-0.5, "l"], chill: [-0.4, "l"], charm: [-0.2, "l"], care: [0.2, "l"] } }
  ],

  /* Each answer nudges several traits. Keep answers believable for anyone. */
  questions: [
    { q: "Your group project is due tomorrow and nobody has started. What do you do?", a: [
      ["Split the work and give everyone a clear job", { lead: 2, clever: 1, drive: 1, order: 1 }],
      ["Stay up all night and do most of it yourself so it's done right", { lone: 2, drive: 1, clever: 1 }],
      ["Make sure the stressed-out quiet kid gets a part they feel good about", { care: 2, loyal: 1 }],
      ["Find an old project that just needs a fresh coat of paint", { trick: 2, chill: 1, luck: 1, order: -1 }],
      ["Get everyone over to someone's house, order food and see what happens", { charm: 1, chill: 2, luck: 1 }] ] },

    { q: "A free Saturday with no plans. Where do you end up?", a: [
      ["Outside somewhere with no signal", { wild: 2, lone: 1 }],
      ["At a workbench or desk, taking something apart", { make: 2, clever: 1, lone: 1 }],
      ["Playing music, drawing or writing just for the fun of it", { art: 2, chill: 1 }],
      ["Asleep until noon, then a very slow breakfast", { chill: 2, drive: -1 }],
      ["Wherever your friends are, the louder the better", { charm: 2, lone: -2 }],
      ["Training for something or playing a game you plan to win", { drive: 2, chill: -1 }] ] },

    { q: "Someone cuts in front of you in a long line.", a: [
      ["Call them out right there", { fire: 2, brave: 1, fair: 1 }],
      ["Let it go. It's not worth ruining your day", { chill: 2, fire: -1 }],
      ["Say nothing, but you won't forget it", { fair: 2, shadow: 1, lone: 1 }],
      ["Make a joke loud enough that the whole line laughs at them", { trick: 2, charm: 1 }],
      ["Quietly mention it to whoever is running things", { fair: 1, order: 2, fire: -1 }] ] },

    { q: "A friend tells you a secret that could get them in real trouble.", a: [
      ["You keep it. Period", { loyal: 2, fair: -1 }],
      ["Help them figure out how to fix things before it blows up", { care: 2, clever: 1 }],
      ["Tell them straight that they need to own up", { fair: 2, brave: 1 }],
      ["Stick with them through whatever comes, even the ugly parts", { loyal: 1, shadow: 1, care: 1 }] ] },

    { q: "You walk into a party where you only know the host.", a: [
      ["Introduce yourself around. You'll know half the room in an hour", { charm: 2, lone: -2 }],
      ["Find the dog, the snack table or the bookshelf", { lone: 2, chill: 1 }],
      ["Help the host with whatever is going wrong in the kitchen", { care: 1, make: 1, loyal: 1 }],
      ["Spot the other person who looks out of place and go talk to them", { care: 1, lone: 1, shadow: 1 }],
      ["Start a game and get people competing", { drive: 1, lead: 1, charm: 1 }] ] },

    { q: "A storm knocks the power out for the night. You…", a: [
      ["Light candles and tell creepy stories", { shadow: 2, art: 1, charm: 1 }],
      ["Find the breaker or get the generator running", { make: 2, lead: 1 }],
      ["Check on the neighbors", { care: 2, lead: 1 }],
      ["Finally get some real sleep", { chill: 2, drive: -1 }],
      ["Go out on the porch to watch the lightning", { wild: 2, brave: 1, luck: 1 }] ] },

    { q: "You're losing a game badly.", a: [
      ["Play harder. You don't quit", { drive: 2, brave: 1, fire: 1 }],
      ["Study how they're beating you and change your plan", { clever: 2, drive: 1 }],
      ["Laugh about it. It's a game", { chill: 2, drive: -2 }],
      ["Look for a loophole in the rules", { trick: 2, fair: -1, order: -1 }],
      ["Go for one risky, all-or-nothing move", { luck: 2, brave: 1 }],
      ["Get genuinely, visibly mad", { fire: 2, chill: -1 }] ] },

    { q: "You find a wallet with $200 and an ID in it.", a: [
      ["Return it untouched, obviously", { fair: 2, trick: -1, order: 1 }],
      ["Track down the owner yourself and hand it back in person", { care: 2, fair: 1 }],
      ["Return it, and hope there's a reward", { fair: 1, trick: 1, luck: 1 }],
      ["Finders keepers… though you'd feel a little bad", { trick: 2, fair: -2, luck: 1 }] ] },

    { q: "Your coach or boss gives an instruction you think is wrong.", a: [
      ["Do it anyway. There's probably a reason", { order: 2, loyal: 1, trick: -1, fire: -1 }],
      ["Make your case with evidence", { clever: 2, brave: 1 }],
      ["Do it your way and let the results speak", { lone: 1, drive: 1, order: -1 }],
      ["Rally the others who agree with you", { lead: 2, charm: 1 }],
      ["Quietly ignore it and hope nobody notices", { trick: 1, chill: 1, order: -1 }] ] },

    { q: "How do you feel about the dark: night walks, old cemeteries, scary movies?", a: [
      ["Honestly, I'm comfortable there", { shadow: 2, lone: 1 }],
      ["Curious. I want to know what's out there", { shadow: 1, clever: 1, brave: 1 }],
      ["I'd rather be somewhere sunny and warm", { shadow: -2, chill: 1 }],
      ["Fine, as long as my people are with me", { loyal: 1, charm: 1, shadow: -1 }] ] },

    { q: "You get one blank wall to do anything you want with.", a: [
      ["Paint a mural", { art: 2 }],
      ["Build shelves and hooks, something useful", { make: 2 }],
      ["Hang trophies and a leaderboard", { drive: 2 }],
      ["Cover it in plants", { wild: 2, care: 1 }],
      ["Put a secret door in it", { trick: 2, clever: 1 }],
      ["Fill it with photos of your friends", { loyal: 1, charm: 1, care: 1 }] ] },

    { q: "A friend is being picked on by someone bigger.", a: [
      ["Step in, physically if you have to", { brave: 2, fire: 1, loyal: 1 }],
      ["Shut it down with exactly the right words", { charm: 1, clever: 1, brave: 1 }],
      ["Stay calm, get your friend out and deal with it later", { care: 1, clever: 1, chill: 1 }],
      ["Get even later, in a way they won't see coming", { fair: 1, trick: 1, shadow: 1 }],
      ["Get a crowd to back your friend up", { lead: 2, charm: 1 }] ] },

    { q: "When you're angry, you usually…", a: [
      ["Blow up, then it's over fast", { fire: 2, chill: -1 }],
      ["Go quiet and need to be alone", { lone: 2, shadow: 1 }],
      ["Hold onto it for a long time", { fair: 2, fire: 1 }],
      ["Burn it off with a workout or a project", { make: 1, drive: 1 }],
      ["Hardly ever get angry, honestly", { chill: 2, fire: -2 }],
      ["Write a song, a poem or a long rant about it", { art: 2, fire: 1 }] ] },

    { q: "Pick a trip.", a: [
      ["A cabin deep in the mountains", { wild: 2, lone: 1 }],
      ["A beach town with boats and seafood", { wild: 1, chill: 1, charm: 1 }],
      ["A city of museums, libraries and old buildings", { clever: 2, art: 1 }],
      ["A road trip with no fixed route", { luck: 2, wild: 1, order: -1 }],
      ["A festival with music all night", { art: 1, charm: 1, chill: 1 }],
      ["Anywhere with a race or tournament to enter", { drive: 2, fair: 1 }] ] },

    { q: "When your friends plan something, your role is usually…", a: [
      ["The planner with the spreadsheet", { clever: 2, order: 1 }],
      ["The one who makes the call when everyone's going back and forth", { lead: 2, brave: 1 }],
      ["The one making sure everyone's okay", { care: 2 }],
      ["The wildcard who changes the plan at the last second", { luck: 1, trick: 1, fire: 1, order: -1 }],
      ["The one who shows up late, but always shows up", { loyal: 2, chill: 1 }],
      ["The one bringing the playlist and the snacks", { art: 1, charm: 1, chill: 1 }] ] },

    { q: "You're offered the thing you've always wanted, but you'd have to leave your friends behind.", a: [
      ["No. It's not even a question", { loyal: 2, drive: -1 }],
      ["Tempting. I'd want to know exactly what I'm getting", { clever: 1, drive: 1 }],
      ["Take it. People who care about me would understand", { drive: 2, lone: 1, loyal: -1 }],
      ["Find a way to get both", { trick: 1, clever: 1, luck: 1 }] ] },

    { q: "What do you think about luck?", a: [
      ["Make your own. Preparation beats luck", { order: 1, drive: 1, luck: -2 }],
      ["I'm weirdly lucky, honestly", { luck: 2, chill: 1 }],
      ["I'll take the long shot every time", { luck: 2, brave: 1 }],
      ["It evens out. Everyone gets what's coming to them", { fair: 2, luck: -1 }] ] },

    { q: "Someone beats your best score at something you're proud of.", a: [
      ["Practice until it's yours again", { drive: 2, chill: -1, order: 1 }],
      ["Congratulate them and mean it", { care: 1, chill: 1, drive: -1 }],
      ["Check how they did it. Something doesn't add up", { fair: 2, clever: 1 }],
      ["Shrug. Records are made to be broken", { chill: 2, luck: 1 }],
      ["Challenge them to a rematch right now", { brave: 1, fire: 1, drive: 1 }] ] },

    { q: "You need a group to go with your idea instead of someone else's.", a: [
      ["Win them over. You know what each person wants to hear", { charm: 2, trick: 1 }],
      ["Show the numbers. The facts will do it", { clever: 2 }],
      ["Argue for it until they give in", { fire: 1, drive: 1, lead: 1 }],
      ["Make a quiet deal with the right person beforehand", { trick: 2, clever: 1 }],
      ["Honestly, let the group decide", { care: 1, chill: 1, lead: -1 }] ] },

    { q: "You're lost in a new city without your phone.", a: [
      ["Pick a direction and trust your gut", { luck: 2, brave: 1 }],
      ["Read the signs, find a landmark and map it in your head", { clever: 2, order: 1 }],
      ["Ask a stranger and make a friend while you're at it", { charm: 2, lone: -1 }],
      ["Enjoy being lost for a while", { chill: 1, lone: 1, wild: 1 }] ] }
  ]
};

if (typeof module !== "undefined") module.exports = QUIZ_DATA;
