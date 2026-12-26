# Zim Italian Brainrot

A static website: no build step, no server, no paid services. Original Work by Bats Mutamba.

- `index.html` Brainrot Maker: Make, Today, Legends, My Deck, Play
  - `js/strings.js` all Maker text (translate this one file)
  - `js/countries.js` 20 countries with their animals and foods. Local words are unverified suggestions. Add new entries at the END of a list, because share links store positions.
  - `js/core.js` names, stats, rarity, share codes; `js/card.js` card drawing; `js/app.js` screens
- `clash/` Zim Italian Brainrot Clash, also playable alone at `clash/`
  - `js/engine.js` rules, `js/cards.js` the 25 legends, `js/custom.js` loads My Deck characters
  - `js/theme.js` music player, `audio/theme.mp3` the theme loop

## Try it locally
`python3 -m http.server 8000` in this folder, then open http://localhost:8000

## Publish free on GitHub Pages
1. Create a public repository and upload everything in this folder to its root.
2. Settings > Pages > Deploy from a branch > `main`, `/ (root)` > Save.
3. The site appears at `https://<username>.github.io/<repository>/` after a minute or so. All paths are relative.

## Notes
- Rarity is only a look. It never changes strength.
- Decks, scores and uploaded pictures stay in the player's browser. Share links never include an uploaded picture.
- The theme is a 4-bar loop recovered from the roster video soundtrack with the narration removed.
- Fonts: Bungee and Nunito, SIL Open Font License (`clash/fonts/`).
