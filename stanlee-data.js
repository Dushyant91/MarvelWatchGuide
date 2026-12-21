/* ============================================================
   Stan Lee: The Man Behind Marvel — data
   CAMEOS:    title id (from data.js) -> what Stan Lee does on screen
   CREATIONS: characters he co-created, with the artists who shared the work
   ARTISTS:   the co-creators behind the "Marvel Method"
   ============================================================ */
window.CAMEOS = {
  /* Marvel Cinematic Universe */
  "iron-man": "At Tony's party, Tony mistakes him for Hugh Hefner.",
  "incredible-hulk": "A Milwaukee man who drinks a soda laced with Bruce Banner's gamma blood, and pays for it.",
  "iron-man-2": "At the Stark Expo, Tony greets him as Larry King.",
  "thor": "A New Mexico local who ties Mjölnir to his pickup truck and tries to drag it out. The truck loses.",
  "captain-america-first-avenger": "A general at Steve's medal ceremony who decides Cap must have skipped it: \"I thought he'd be taller.\"",
  "avengers": "A New Yorker playing chess in the park, interviewed on TV about superheroes. He isn't impressed.",
  "iron-man-3": "A beauty-pageant judge who holds up a perfect 10.",
  "thor-dark-world": "A patient on Erik Selvig's psychiatric ward who asks for his shoe back.",
  "winter-soldier": "The Smithsonian security guard who finds Cap's old uniform missing: \"I am so fired.\"",
  "guardians": "A ladies' man on Xandar, spotted when Rocket scans the crowd.",
  "age-of-ultron": "A WWII veteran at the Avengers party who tries Thor's Asgardian liquor. His last word: \"Excelsior!\"",
  "ant-man": "The bartender in one of Luis's rambling stories.",
  "civil-war": "The FedEx driver delivering a package to \"Tony Stank\".",
  "doctor-strange": "A man on a New York bus, laughing at a book while the city folds around him.",
  "guardians-2": "Telling stories to the Watchers in space, including the time he was a FedEx man.",
  "homecoming": "Gary, a neighbour who yells at a costumed Peter Parker from his window.",
  "ragnarok": "The Sakaaran barber who cuts off Thor's long hair.",
  "black-panther": "A gambler at the Busan casino who keeps T'Challa's chips.",
  "infinity-war": "Peter Parker's school bus driver: \"What's the matter with you kids? You never seen a spaceship before?\"",
  "ant-man-wasp": "A man whose car gets shrunk in the chase: \"The '60s were fun, but now I'm paying for it.\"",
  "captain-marvel": "A 1995 train passenger running his own lines from the film Mallrats.",
  "endgame": "A 1970 driver yelling \"Make love, not war!\" at Camp Lehigh. His final live-action cameo.",
  /* Other Marvel films */
  "x-men-2000": "A hot dog vendor on the beach when Senator Kelly washes ashore.",
  "spider-man-2002": "Pulls a girl away from falling debris during the Green Goblin's attack.",
  "spider-man-2": "Pulls a woman out of the way during Doctor Octopus's first fight with Spider-Man.",
  "fantastic-four-2005": "Willie Lumpkin, the team's cheerful mail carrier, the role he wrote in the comics.",
  "x-men-last-stand": "A neighbour watering his lawn when young Jean Grey's powers flare up.",
  "spider-man-3": "Stands next to Peter in Times Square: \"I guess one person can make a difference. 'Nuff said.\"",
  "amazing-spider-man": "A school librarian with headphones on, missing the fight behind him (part 1), and a guest at Peter's graduation (part 2).",
  "deadpool": "The strip-club MC.",
  "deadpool-2": "A painted mural on a wall, as Deadpool walks past.",
  "venom": "A man walking his dog who tells Eddie not to give up on Anne.",
  "into-spider-verse": "The costume-shop owner who sells Miles his first suit: \"It always fits. Eventually.\""
};

window.CREATIONS = [
  { name: "Fantastic Four", year: 1961, first: "Fantastic Four #1", with: "Jack Kirby", wiki: "Fantastic_Four", watch: "fantastic-four-first-steps" },
  { name: "Doctor Doom", year: 1962, first: "Fantastic Four #5", with: "Jack Kirby", wiki: "Doctor_Doom", watch: "doomsday" },
  { name: "Hulk", year: 1962, first: "The Incredible Hulk #1", with: "Jack Kirby", wiki: "Hulk", watch: "incredible-hulk" },
  { name: "Thor", year: 1962, first: "Journey into Mystery #83", with: "Jack Kirby, Larry Lieber", wiki: "Thor_(Marvel_Comics)", watch: "thor" },
  { name: "Loki", year: 1962, first: "Journey into Mystery #85", with: "Jack Kirby, Larry Lieber", wiki: "Loki_(Marvel_Comics)", watch: "loki" },
  { name: "Spider-Man", year: 1962, first: "Amazing Fantasy #15", with: "Steve Ditko", wiki: "Spider-Man", watch: "homecoming" },
  { name: "Ant-Man", year: 1962, first: "Tales to Astonish #27", with: "Jack Kirby, Larry Lieber", wiki: "Hank_Pym", watch: "ant-man" },
  { name: "Iron Man", year: 1963, first: "Tales of Suspense #39", with: "Larry Lieber, Don Heck, Jack Kirby", wiki: "Iron_Man", watch: "iron-man" },
  { name: "Doctor Strange", year: 1963, first: "Strange Tales #110", with: "Steve Ditko", wiki: "Doctor_Strange", watch: "doctor-strange" },
  { name: "The Avengers", year: 1963, first: "The Avengers #1", with: "Jack Kirby", wiki: "Avengers_(comics)", watch: "avengers" },
  { name: "X-Men", year: 1963, first: "The X-Men #1", with: "Jack Kirby", wiki: "X-Men", watch: "x-men-2000" },
  { name: "Magneto", year: 1963, first: "The X-Men #1", with: "Jack Kirby", wiki: "Magneto_(Marvel_Comics)", watch: "x-men-first-class" },
  { name: "Nick Fury", year: 1963, first: "Sgt. Fury and his Howling Commandos #1", with: "Jack Kirby", wiki: "Nick_Fury", watch: "captain-marvel" },
  { name: "Scarlet Witch", year: 1964, first: "The X-Men #4", with: "Jack Kirby", wiki: "Scarlet_Witch", watch: "wandavision" },
  { name: "Daredevil", year: 1964, first: "Daredevil #1", with: "Bill Everett", wiki: "Daredevil_(Marvel_Comics_character)", watch: "daredevil-born-again" },
  { name: "Black Widow", year: 1964, first: "Tales of Suspense #52", with: "Don Rico, Don Heck", wiki: "Black_Widow_(Natasha_Romanova)", watch: "black-widow" },
  { name: "Hawkeye", year: 1964, first: "Tales of Suspense #57", with: "Don Heck", wiki: "Hawkeye_(Clint_Barton)", watch: "hawkeye" },
  { name: "Silver Surfer", year: 1966, first: "Fantastic Four #48", with: "Jack Kirby", wiki: "Silver_Surfer", watch: "fantastic-four-first-steps" },
  { name: "Black Panther", year: 1966, first: "Fantastic Four #52", with: "Jack Kirby", wiki: "Black_Panther_(character)", watch: "black-panther" },
  { name: "Falcon", year: 1969, first: "Captain America #117", with: "Gene Colan", wiki: "Falcon_(comics)", watch: "falcon-winter-soldier" }
];

window.ARTISTS = [
  { name: "Jack Kirby", years: "1917–1994", wiki: "Jack_Kirby",
    text: "\"The King\" of comics. He drew and plotted the Fantastic Four, Hulk, Thor, X-Men, Avengers, Silver Surfer and Black Panther, and co-created Captain America with Joe Simon back in 1941. His huge, cosmic style defined how Marvel looked." },
  { name: "Steve Ditko", years: "1927–2018", wiki: "Steve_Ditko",
    text: "Co-created Spider-Man and Doctor Strange. He designed Spidey's costume and webbed mask, and filled Strange's world with mind-bending dimensions. Famously private, he rarely gave interviews." },
  { name: "Larry Lieber", years: "1931–", wiki: "Larry_Lieber",
    text: "Stan's younger brother. He scripted the first stories of Thor, Iron Man and Ant-Man from Stan's plots, and gave Thor's alter ego the name Don Blake and Tony Stark his name." },
  { name: "Don Heck", years: "1929–1995", wiki: "Don_Heck",
    text: "The first artist on Iron Man, and co-creator of Black Widow and Hawkeye. He drew The Avengers for years." },
  { name: "Bill Everett", years: "1917–1973", wiki: "Bill_Everett",
    text: "Created Namor the Sub-Mariner for Marvel Comics #1 in 1939, and co-created Daredevil with Stan Lee in 1964." },
  { name: "John Romita Sr.", years: "1930–2023", wiki: "John_Romita_Sr.",
    text: "Took over Spider-Man after Ditko and gave it its classic look, including Mary Jane Watson's famous reveal and the Kingpin." },
  { name: "Gene Colan", years: "1926–2011", wiki: "Gene_Colan",
    text: "Co-created the Falcon, one of the first African-American superheroes in mainstream comics, and Captain Marvel (Mar-Vell)." }
];

window.LIFE = [
  { y: "1922", t: "Born in New York", d: "Stanley Martin Lieber is born on December 28 to Romanian-Jewish immigrants. The family is poor through the Great Depression." },
  { y: "1939", t: "His first job in comics", d: "As a teenager he joins Timely Comics, the company that becomes Marvel, as an assistant: filling inkwells, erasing pencils and fetching lunch." },
  { y: "1941", t: "\"Stan Lee\" appears", d: "His first published story is a text filler in Captain America Comics #3. He signs it \"Stan Lee\", saving his real name for a serious novel. Later that year, still a teenager, he becomes the interim editor." },
  { y: "1942", t: "Army years", d: "He serves in the U.S. Army Signal Corps, writing training manuals, films and posters. The Army lists his job as \"playwright\"." },
  { y: "1947", t: "Marries Joan", d: "He marries Joan Boocock. They stay together for almost 70 years." },
  { y: "1950s", t: "The quiet years", d: "Superheroes fade. As Atlas Comics, the company makes westerns, romance and monster comics, and the 1954 Comics Code shrinks the whole industry." },
  { y: "1961", t: "The Marvel Age begins", d: "Close to quitting, he follows Joan's advice and writes one comic his own way. Fantastic Four #1 with Jack Kirby has heroes who argue, worry and feel real.", big: true },
  { y: "1962–64", t: "A universe in three years", d: "Hulk, Thor, Spider-Man, Ant-Man, Iron Man, Doctor Strange, the X-Men, the Avengers and Daredevil all arrive, all in one shared New York." },
  { y: "1966", t: "Galactus and Black Panther", d: "The Galactus Trilogy introduces the Silver Surfer, and Fantastic Four #52 introduces Black Panther, the first Black superhero in mainstream American comics." },
  { y: "1967", t: "Stan's Soapbox", d: "His monthly column speaks straight to readers, \"True Believers\", about comics and, more and more, about prejudice and doing the right thing." },
  { y: "1971", t: "Taking on the Comics Code", d: "Asked by the government to warn about drugs, he publishes a Spider-Man story without the Code's seal. The Code is soon updated." },
  { y: "1972", t: "Publisher of Marvel", d: "He hands day-to-day editing to others and becomes Marvel's publisher and public face." },
  { y: "1981", t: "Hollywood", d: "He moves to Los Angeles to bring Marvel's characters to film and television." },
  { y: "2008", t: "The MCU begins", d: "Iron Man launches the Marvel Cinematic Universe. The same year he receives the National Medal of Arts.", big: true },
  { y: "2011", t: "A star on the Walk of Fame", d: "He gets his star on the Hollywood Walk of Fame." },
  { y: "2018", t: "Excelsior!", d: "Stan Lee dies on November 12 in Los Angeles, aged 95, a year after Joan." },
  { y: "2019", t: "Thank you, Stan", d: "Captain Marvel replaces the Marvel Studios logo with a tribute to him, and Avengers: Endgame carries his last live-action cameo.", big: true }
];

window.QUOTES = [
  { q: "With great power there must also come — great responsibility!", s: "Amazing Fantasy #15, 1962" },
  { q: "Bigotry and racism are among the deadliest social ills plaguing the world today.", s: "Stan's Soapbox, 1968" },
  { q: "Face front, True Believers!", s: "His greeting to readers" },
  { q: "'Nuff said!", s: "How he ended an argument" },
  { q: "Make Mine Marvel!", s: "The slogan he gave readers" },
  { q: "Excelsior!", s: "His sign-off, meaning \"ever upward\"" }
];
