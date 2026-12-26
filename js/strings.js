/* Every line of text the Maker shows. Translate this one file to add a language. */
(function (root) {
  const T = {
    tabs: { make: 'Make', today: 'Today', legends: 'Legends', deck: 'My Deck', play: 'Play' },
    title: 'Brainrot Maker',
    tagline: 'Pick a country, an animal and a food. Out comes a legend.',
    country: 'Country', animal: 'Animal', food: 'Food',
    animalWord: 'Animal word', foodWord: 'Food word', ownName: 'Your own name for it',
    ownNamePh: 'Leave empty to use the made-up name',
    community: 'Local words are community suggestions. If one looks wrong, type the right word over it.',
    surprise: 'Surprise me', remix: 'Remix name', download: 'Save picture', share: 'Copy share link', shareCode: 'Copy character code',
    save: 'Add to My Deck', saved: 'In My Deck', upload: 'Use your own picture', removeUpload: 'Remove picture',
    uploadNote: 'Your picture stays in this browser. It is never sent anywhere, and share links leave it out.',
    openTitle: 'Got a card from a friend?', openPh: 'Paste their link or code', open: 'Open card', openBad: 'That does not look like a character link or code.',
    todayTitle: "Today's Brainrot", todayText: 'Everyone gets the same character today. A new one arrives at midnight.',
    friendTitle: 'A friend made this', friendText: 'Keep it in your deck, or make a stranger one.',
    makeOwn: 'Make your own', remixThis: 'Remix this one',
    legendsTitle: 'Hall of Legends', legendsText: 'The 25 original Zimbabwean characters. Tap one to meet it.',
    deckTitle: 'My Deck', deckText: 'Saved in this browser only.', deckEmpty: 'No characters yet. Make one and add it here, then take it into a Clash match.',
    deckFull: 'My Deck is full (50). Remove one first.', deckQuota: 'This browser is out of storage space. Remove a character and try again.', noStore: 'This browser is blocking storage, so the deck cannot be saved.',
    playDeck: 'Battle with My Deck', remove: 'Remove', undo: 'Undo', removed: 'removed', close: 'Close',
    copied: 'Copied!', copyFail: 'Copying is blocked here. Select the text and copy it:', downloaded: 'Picture saved', downloadFail: 'The picture could not be saved here.', badImage: 'That file could not be opened as a picture.',
    shareLine: n => 'Meet ' + n + '! Make your own Italian brainrot: ',
    music: 'Music', power: 'PWR', speed: 'SPD', beats: 'Beats', loses: 'Loses to',
    rarity: ['Common', 'Rare', 'Epic', 'Legendary'],
    from: 'from', by: 'Characters by Bats Mutamba. Original Work.',
    footer: 'Zim Italian Brainrot',
    // {F} food word, {A} animal word, {f} food stem in lower case
    lines: ['Mamma mia, che {f}ini!', 'Bombardiro {f}ello, tutti a tavola!', 'Piano piano, {A} mangia {F}!', 'Ma che {F}? Ma che {A}!', 'Tralala {f}ino, bellissimo!', '{F} subito, domande dopo!', 'Attenzione! {A} ha fame!', 'Un poco di {F}, molto caos!', 'Grazie, prego, {f}issimo!', 'Nessuno tocca la {F}!'],
    verbs: { fire: ['Blaze', 'Inferno', 'Sizzle'], water: ['Splash', 'Tsunami', 'Plunge'], earth: ['Smash', 'Stomp', 'Quake'], storm: ['Dash', 'Thunder', 'Swoop'], moon: ['Howl', 'Eclipse', 'Shadow'] },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = T; else root.ZT = T;
})(typeof self !== 'undefined' ? self : this);
