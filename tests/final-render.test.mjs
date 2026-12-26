import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
test('intro and gameplay use the same world renderer, no legacy drawing or image assets',()=>{
 const game=read('game.mjs');
 assert.doesNotMatch(game,/cinematic|makeCinematic/);
 assert.match(game,/world3d\.render\(/);
 assert.match(game,/await world3d\.ready/);
 for(const name of ['cinematic.mjs','character-art.mjs','art/faithful-terrace.jpg','art/faithful-pavilion.jpg','art/faithful-avatars.webp','art/faithful-backs.webp','art/faithful-crane.webp'])assert.equal(existsSync(new URL('../'+name,import.meta.url)),false,name);
});
test('the story waits for final 3D visuals instead of inserting an old illustration',()=>{
 assert.doesNotMatch(read('story.mjs'),/illustration\(|faithful-terrace|faithful-avatars/);
 assert.match(read('story3d.mjs'),/await renderer\.ready/);
 assert.match(read('story3d.mjs'),/surface\.hidden=false/);
});
