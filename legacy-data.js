/* ============================================================
   The Legacy — data
   ERAS:     the story of Marvel in chapters. beats: [year, headline, text]; art: a drawing in legacy.js;
             watch: title ids (data.js) from or about that era
   PAIRS:    comics the films and series drew on. title: id from data.js
   CREATORS: people beyond those on the Stan Lee page (stanlee-data.js)
   ============================================================ */
window.ERAS = [
  { id: "timely", from: 1939, to: 1949, name: "The Golden Age", c: "#d9482b", art: "press", say: "Ten cents, please!",
    text: "New York publisher Martin Goodman tries a new craze: comic books. The company is called Timely, and its first comic is titled Marvel Comics.",
    beats: [
      ["1939", "Marvel Comics #1", "The first issue introduces Carl Burgos's Human Torch, an android who bursts into flame, and Bill Everett's Namor, a prince of the sea."],
      ["1941", "A punch heard everywhere", "Joe Simon and Jack Kirby put Captain America on the cover hitting Hitler, the better part of a year before the United States enters the war."],
      ["1944", "First on screen", "Captain America becomes a black-and-white film serial, the first time a Marvel hero reaches cinemas."]],
    watch: ["captain-america-first-avenger", "wakanda-forever"] },
  { id: "atlas", from: 1950, to: 1960, name: "The quiet years", c: "#7a6a4a", art: "monster", say: "What… is it?!",
    text: "The war is over and superheroes stop selling. The company, now known as Atlas, fills its pages with cowboys, romance and giant monsters.",
    beats: [
      ["1954", "The Comics Code", "After a public scare about comics and children, publishers agree to strict rules. Many companies close."],
      ["1950s", "Monsters from everywhere", "Kirby, Ditko and Lee make short, strange stories of creatures and aliens. One of them, from 1960, is a walking tree called Groot."]],
    watch: ["werewolf-by-night", "guardians"] },
  { id: "marvel-age", from: 1961, to: 1969, name: "The Marvel Age", c: "#e23636", art: "city", say: "Heroes with problems!",
    text: "Stan Lee, Jack Kirby, Steve Ditko and a small group of artists change the rules. Their heroes argue, worry about rent, and all live in the same New York.",
    beats: [
      ["1961", "Fantastic Four #1", "A family, not a team. They bicker, they have no secret identities, and readers love them."],
      ["1962", "Spider-Man", "A lonely teenager from Queens, in the last issue of a comic that was being cancelled. He becomes Marvel's most famous hero."],
      ["1963", "The Avengers and the X-Men", "Two teams arrive with the same cover date. One is celebrated by the public, the other feared by it."],
      ["1966", "Black Panther", "T'Challa, king of Wakanda, becomes the first Black superhero in mainstream American comics."]],
    watch: ["fantastic-four-first-steps", "homecoming", "avengers", "black-panther"] },
  { id: "bronze", from: 1970, to: 1979, name: "Stranger tales", c: "#c77b12", art: "cosmos", say: "To the stars!",
    text: "A new generation of writers and artists grew up on Marvel, and now they are making it. The stories go to the streets, to space and into the dark.",
    beats: [
      ["1972", "Luke Cage", "Hero for Hire #1 gives a Black superhero his own title for the first time."],
      ["1973", "Thanos arrives", "Jim Starlin introduces the Mad Titan, and Drax, in Iron Man #55. Blade and Shang-Chi debut the same year."],
      ["1975", "Giant-Size X-Men #1", "Len Wein and Dave Cockrum reinvent the X-Men with Storm, Nightcrawler and Colossus, joined by Wolverine."],
      ["1977", "Hulk on television", "Bill Bixby and Lou Ferrigno star in The Incredible Hulk, a hit that runs into the 1980s."]],
    watch: ["shang-chi", "moon-knight", "infinity-war", "blade-1998"] },
  { id: "epics", from: 1980, to: 1995, name: "The great sagas", c: "#6d3bc4", art: "gems", say: "Nothing will be the same!",
    text: "Stories grow longer, bolder and more personal. Many of the films' biggest ideas were first drawn here.",
    beats: [
      ["1980", "The Dark Phoenix Saga", "Chris Claremont and John Byrne give the X-Men their greatest tragedy. Days of Future Past follows a year later."],
      ["1984", "Secret Wars", "Heroes and villains are pulled to a patchwork planet, Battleworld, and made to fight."],
      ["1986", "Daredevil: Born Again", "Frank Miller and David Mazzucchelli take Matt Murdock apart and put him back together."],
      ["1991", "The Infinity Gauntlet", "Thanos gathers six gems and snaps his fingers. The same year, X-Men #1 becomes the best-selling single comic ever printed."]],
    watch: ["days-of-future-past", "daredevil-born-again", "endgame", "secret-wars"] },
  { id: "brink", from: 1996, to: 2007, name: "From the brink to Hollywood", c: "#1f7ec2", art: "film", say: "Lights… camera…",
    text: "The comics boom ends and Marvel files for bankruptcy. To survive, it licenses its heroes to film studios. Then the films work.",
    beats: [
      ["1996", "Bankruptcy", "Marvel files for protection from its creditors. Film rights to its best-known heroes are spread across studios."],
      ["1998", "Blade", "Wesley Snipes proves a Marvel film can be a hit."],
      ["2000", "X-Men", "The film takes its heroes seriously, and audiences do too."],
      ["2002", "Spider-Man", "Sam Raimi's film is the first ever to take $100 million in one weekend in the United States."],
      ["2005", "A gamble", "Marvel borrows money to make its own films, putting up the rights to its characters as security."]],
    watch: ["blade-1998", "x-men-2000", "spider-man-2002", "x2"] },
  { id: "mcu", from: 2008, to: 2019, name: "One big story", c: "#e0a11b", art: "assemble", say: "Bring everyone!",
    text: "Marvel Studios, led by producer Kevin Feige, does on film what the comics did in 1961: it puts everyone in the same world.",
    beats: [
      ["2008", "Iron Man", "Jon Favreau's film opens the Marvel Cinematic Universe, with a scene after the credits that promises more."],
      ["2009", "Disney", "Disney agrees to buy Marvel for about four billion dollars."],
      ["2012", "The Avengers", "Four film series meet in one. Nobody had done it on this scale before."],
      ["2018", "Black Panther", "A worldwide event, and the first superhero film nominated for the Academy Award for Best Picture."],
      ["2019", "Avengers: Endgame", "Twenty-two films of story come to a close, and it becomes, for a time, the highest-grossing film ever."]],
    watch: ["iron-man", "avengers", "black-panther", "endgame"] },
  { id: "now", from: 2020, to: 2026, name: "Every world at once", c: "#8a3fe0", art: "portals", say: "Which universe is this?",
    text: "The story moves to television, opens up the multiverse, and brings heroes from decades of films back to the screen together.",
    beats: [
      ["2021", "WandaVision", "The MCU's first Disney+ series is also a love letter to seventy years of television comedy."],
      ["2021", "No Way Home", "Three generations of Spider-Man share one film."],
      ["2024", "Deadpool & Wolverine", "A farewell to the Fox films that kept Marvel on screen before the MCU."],
      ["2025", "First Steps", "The family that began the Marvel Age finally joins the MCU, in a world that looks like the 1960s."]],
    watch: ["wandavision", "no-way-home", "deadpool-wolverine", "doomsday"] }
];

/* tag: the group it is listed under */
window.PAIRS = [
  { comic: "Captain America Comics #1", year: 1941, by: "Joe Simon, Jack Kirby", title: "captain-america-first-avenger", tag: "Classic", note: "Steve Rogers, Bucky and the Red Skull are all in the very first issue." },
  { comic: "Demon in a Bottle", year: 1979, by: "David Michelinie, Bob Layton, John Romita Jr.", title: "iron-man-2", tag: "Classic", note: "Tony Stark against himself. The film borrows its mood and Justin Hammer." },
  { comic: "Days of Future Past", year: 1981, by: "Chris Claremont, John Byrne", title: "days-of-future-past", tag: "Classic", note: "In the comic it is Kitty Pryde who is sent back, not Wolverine." },
  { comic: "The Dark Phoenix Saga", year: 1980, by: "Chris Claremont, John Byrne", title: "x-men-last-stand", tag: "Classic", note: "Jean Grey's story, told across months of X-Men comics." },
  { comic: "Secret Wars", year: 2015, by: "Jonathan Hickman, Esad Ribić", title: "secret-wars", tag: "Modern", note: "The film shares its name with two comics events, from 1984 and 2015." },
  { comic: "Daredevil: Born Again", year: 1986, by: "Frank Miller, David Mazzucchelli", title: "daredevil-born-again", tag: "Classic", note: "The series takes the title, and the long war between Murdock and Fisk." },
  { comic: "The Infinity Gauntlet", year: 1991, by: "Jim Starlin, George Pérez, Ron Lim", title: "infinity-war", tag: "Classic", note: "In the comic, Thanos wants to impress Death herself." },
  { comic: "Extremis", year: 2005, by: "Warren Ellis, Adi Granov", title: "iron-man-3", tag: "Modern", note: "Granov also helped design the first film's armour." },
  { comic: "The Winter Soldier", year: 2005, by: "Ed Brubaker, Steve Epting", title: "winter-soldier", tag: "Modern", note: "It brought back a character comics had left dead for decades." },
  { comic: "Planet Hulk", year: 2006, by: "Greg Pak, Carlo Pagulayan", title: "ragnarok", tag: "Modern", note: "The arena planet Sakaar, and a rocky gladiator called Korg." },
  { comic: "Civil War", year: 2006, by: "Mark Millar, Steve McNiven", title: "civil-war", tag: "Modern", note: "The comic's fight is over secret identities. The film's is about who the Avengers answer to." },
  { comic: "Old Man Logan", year: 2008, by: "Mark Millar, Steve McNiven", title: "logan", tag: "Modern", note: "An ageing Wolverine in a worn-out future. The film keeps the feeling and tells its own story." },
  { comic: "Guardians of the Galaxy", year: 2008, by: "Dan Abnett, Andy Lanning, Paul Pelletier", title: "guardians", tag: "Modern", note: "The team as we know it: Star-Lord, Gamora, Drax, Rocket and Groot." },
  { comic: "Ultimate Fallout #4", year: 2011, by: "Brian Michael Bendis, Sara Pichelli", title: "into-spider-verse", tag: "Modern", note: "Miles Morales puts on the mask for the first time." },
  { comic: "Hawkeye", year: 2012, by: "Matt Fraction, David Aja", title: "hawkeye", tag: "Modern", note: "Kate Bishop, the Tracksuit Mafia and Pizza Dog all come from here." },
  { comic: "Ms. Marvel", year: 2014, by: "G. Willow Wilson, Adrian Alphona", title: "ms-marvel", tag: "Modern", note: "Kamala Khan was co-created with editors Sana Amanat and Stephen Wacker." },
  { comic: "Thor: God of Thunder", year: 2012, by: "Jason Aaron, Esad Ribić", title: "thor-love-thunder", tag: "Modern", note: "Gorr the God Butcher begins here. Aaron later made Jane Foster Thor too." },
  { comic: "Vision", year: 2015, by: "Tom King, Gabriel Hernandez Walta", title: "wandavision", tag: "Modern", note: "Vision builds a family in the suburbs, and something is wrong." }
];

window.CREATORS = [
  { n: "Joe Simon", r: "Writer, artist, editor", d: "Created Captain America with Jack Kirby and was Timely's first editor.", c: "#d9482b" },
  { n: "Carl Burgos", r: "Writer, artist", d: "Created the original Human Torch, the star of Marvel Comics #1.", c: "#d9482b" },
  { n: "Marie Severin", r: "Artist, colourist", d: "Drew Hulk and Doctor Strange, and designed Spider-Woman's costume.", c: "#e23636" },
  { n: "Roy Thomas", r: "Writer, editor", d: "Followed Stan Lee as editor-in-chief. Co-created Vision, Ultron and Carol Danvers.", c: "#c77b12" },
  { n: "Jim Starlin", r: "Writer, artist", d: "Created Thanos, Gamora and Drax, and wrote The Infinity Gauntlet.", c: "#c77b12" },
  { n: "Len Wein", r: "Writer", d: "Co-created Wolverine, Storm, Nightcrawler and Colossus.", c: "#c77b12" },
  { n: "Dave Cockrum", r: "Artist", d: "Designed Storm, Nightcrawler and Colossus, the look of the new X-Men.", c: "#c77b12" },
  { n: "Chris Claremont", r: "Writer", d: "Wrote the X-Men for sixteen years and made them the best-selling comic in America.", c: "#6d3bc4" },
  { n: "Louise Simonson", r: "Editor, writer", d: "Edited the X-Men at their height, then co-created Apocalypse as a writer.", c: "#6d3bc4" },
  { n: "Walter Simonson", r: "Writer, artist", d: "His run on Thor in the 1980s is still the one others are measured against.", c: "#6d3bc4" },
  { n: "Frank Miller", r: "Writer, artist", d: "Made Daredevil a crime story and created Elektra.", c: "#6d3bc4" },
  { n: "Ann Nocenti", r: "Writer, editor", d: "Co-created Typhoid Mary and Longshot, and wrote Daredevil with a conscience.", c: "#6d3bc4" },
  { n: "Christopher Priest", r: "Writer", d: "Reinvented Black Panther in 1998, and co-created the Dora Milaje.", c: "#1f7ec2" },
  { n: "Brian Michael Bendis", r: "Writer", d: "Co-created Miles Morales, Jessica Jones and Riri Williams.", c: "#1f7ec2" },
  { n: "Sara Pichelli", r: "Artist", d: "Co-created Miles Morales and designed his first look.", c: "#e0a11b" },
  { n: "Kelly Sue DeConnick", r: "Writer", d: "Made Carol Danvers Captain Marvel in 2012.", c: "#e0a11b" },
  { n: "G. Willow Wilson", r: "Writer", d: "Wrote Kamala Khan's first years as Ms. Marvel.", c: "#e0a11b" },
  { n: "Sana Amanat", r: "Editor", d: "Co-created Kamala Khan, drawing on her own childhood.", c: "#e0a11b" }
];
