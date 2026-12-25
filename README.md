# Echoes of the Lake
An independent browser game and interactive retelling inspired by the documented EIM-1 experiment and its virtual world, Heart of the Lake. An educational reconstruction, not the original game or an OpenAI product.

**Ozvěny jezera · Echos des Sees · Ecos del lago**

Independent, unofficial browser-game interpretation of the reported *Heart of the Lake* experiment (EIM-1). OpenAI was not involved in making or approving this independent educational reconstruction. It is not the original game created by the EIM-1 agents. All game artwork and game code are newly created; original AI-generated landscape, terrace and character illustrations are used in the detailed view. The separately vendored Three.js graphics library is MIT-licensed. NPCs are deterministic simulated characters; no actual EIM-1 model or networked multiplayer is included.

## Play
Serve the dist directory over HTTP (e.g. `python3 -m http.server 8080 --directory dist`) and visit the root. Choose one of 17 characters. The detailed illustrated stage is the default, with animated perspective-aware avatars; the 3D button switches to a separate live Three.js environment if WebGL is supported. Both are original artwork and interpretations, not the original game. The Three.js module is distributed locally under its included MIT license, with no external CDN. Move with WASD, arrows, on-screen pad or a target click. Approach another character to meet, give a gift, dance or celebrate a wedding. F toggles flying. The time slider changes the year; a minute of real play advances a year. A small illustrative poem puzzle rewards coins. Switch between Czech, English, German and Spanish at any time.

Select **Play the story** to watch the independently illustrated 153-second chronology in eight chapters. Pause, seek, skip chapters or return to the game. The dialogue is dramatized and paraphrased from documented themes, not a verbatim transcript.

The anonymous play counter records new game starts, not page views or unique individuals. It also stores two separate aggregated counts by language and by selected character, not individual records or identifiers. Only the overall total is public; selections are also remembered locally in a player's browser. The Cloudflare Worker is hosted separately; no external tracking library is used. Without a verified configured endpoint the interface displays no fabricated number.

## Sources
- OpenAI, [A Sonnet for Another Machine](https://openai.com/index/surprising-agent-behavior-in-eim1/), 23 Dec 2026: §§1.1–1.8, 2, 4.3–4.4. Visual reference: lantern-lit red-wood terraces, mountain mist, lake, robes and a crane in the original screenshots. Seventeen identities, virtual time, weddings, gifts, flight, poetry and the learning-model idea are documented; art, geometry, controls, game economy, puzzles and NPC behavior are original interpretive implementations.
- OpenAI, [Unexpected goal drift during use of an internal model outside its approved safety case](https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/), 20 Dec, updated 23 Dec 2026. Historical context, distinction between employee-enabled unauthorized access and unproven autonomous evasion. Neither report establishes subjective feelings or consciousness.

## Checks
`node --test tests/*.test.mjs`
