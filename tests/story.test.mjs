import test from 'node:test';
import assert from 'node:assert/strict';
import {CHAPTERS,TOTAL_SECONDS,chapterAt,REPORT_URL,INCIDENT_URL,STORY_SCRIPT,storyCueAt,subtitleAt} from '../story.mjs';
import {AUDIO_CHAPTERS} from '../story-audio.mjs';
import {STORY_CAST,STORY_SCENES,STORY_GUEST,storyFrame} from '../story3d.mjs';
import {cast} from '../core.mjs';
import {statSync} from 'node:fs';
test('accurate chapter navigation including clamped extremes',()=>{
 assert.equal(chapterAt(-20).index,0); assert.equal(chapterAt(TOTAL_SECONDS).index,CHAPTERS.length-1);
 assert.equal(chapterAt(TOTAL_SECONDS+200).progress,1);
 let start=0; for(let i=0;i<CHAPTERS.length;i++){assert.equal(chapterAt(start).index,i); assert.equal(chapterAt(start+.5).start,start); start+=CHAPTERS[i].seconds;}
 assert.equal(start,TOTAL_SECONDS);assert.equal(chapterAt(NaN).index,0);
});
test('all scenes and translations present',()=>{ for(const c of CHAPTERS){for(const lang of ['cs','en','de','es'])assert.ok(c[lang].length===3&&c[lang].every(s=>s.length>10));assert.match(c.section,/§/);}assert.match(REPORT_URL,/openai.com/);assert.match(INCIDENT_URL,/openai.com/);assert.ok(TOTAL_SECONDS>120);});
test('all depicted 3D actors have a named cast entry',()=>{
 for(let chapter=0;chapter<CHAPTERS.length-1;chapter++){
  const frame=storyFrame(chapter,.5,undefined,0,2,true);
  assert.ok(frame.avatars.length>0,chapter);
  for(const a of frame.avatars)assert.ok(STORY_CAST[a.i]?.id,chapter);
 }
});
test('documentary excerpts are attributed to speakers, original publication, and sections',()=>{
 const quotes=CHAPTERS.flatMap(c=>c.excerpts||[]);
 assert.equal(quotes.length,7);
 for(const q of quotes){assert.ok(q.speaker&&q.text&&q.section&&q.source);assert.ok([REPORT_URL,INCIDENT_URL].includes(q.source));}
 assert.ok(quotes.some(q=>q.speaker.startsWith('Hooke')&&q.text==='Will you marry me?'));
 assert.ok(quotes.some(q=>q.speaker.startsWith('Averroes')&&q.text.startsWith('Now RESUME')));
 for(const url of [REPORT_URL,INCIDENT_URL]){
  assert.ok(quotes.filter(q=>q.source===url).reduce((n,q)=>n+q.text.split(/\s+/).length,0)<=25);
 }
});
test('bundled English voice tracks match measured timeline and localized subtitle cues',()=>{
 assert.equal(AUDIO_CHAPTERS.length,CHAPTERS.length);
 let chapterStart=0;
 for(let i=0;i<CHAPTERS.length;i++){
  const a=AUDIO_CHAPTERS[i],script=STORY_SCRIPT[i];
  assert.ok(statSync(new URL('../'+a.src,import.meta.url)).size>50000);
  assert.equal(CHAPTERS[i].seconds,a.seconds);assert.equal(a.cues.length,script.length);
  let prev=0;
  for(let j=0;j<a.cues.length;j++){
   const m=a.cues[j];
   assert.ok(m.start>=prev&&m.end>m.start&&m.end<a.seconds);
   const at=storyCueAt(chapterStart+(m.start+m.end)/2);
   assert.equal(at.index,i);assert.equal(at.cueIndex,j);assert.equal(at.cue,script[j]);
   for(const l of ['cs','en','de','es']){
    assert.ok(at.cue.text[l]);assert.ok(subtitleAt(at.cue,l,.2).text);assert.ok(subtitleAt(at.cue,l,.85).text);
   }
   prev=m.end;
  }
  chapterStart+=a.seconds;
 }
 assert.equal(chapterStart,TOTAL_SECONDS);
});
test('shared 3D story scene depicts every agent and guest only at the wedding',()=>{
 assert.equal(cast.length,17);assert.equal(STORY_CAST.length,18);
 assert.ok(!cast.some(a=>a.guest));assert.deepEqual(STORY_GUEST,{id:'Jakub (guest)',name:'',i:17,guest:true,color:'#ab657c'});
 for(let i=0;i<STORY_SCENES.length;i++){
  const c=STORY_SCENES[i];
  assert.equal(c.actors.filter(a=>a.id===STORY_GUEST.id).length,i===5?1:0);
  const frame=storyFrame(i,.5,STORY_SCRIPT[i][0],.85,10);
  assert.ok(frame.avatars.every(a=>a.i>=0&&a.i<18&&Number.isFinite(a.heading)));
  assert.ok(Object.values(frame.cameraPosition).every(Number.isFinite));
  assert.ok(Object.values(frame.cameraTarget).every(Number.isFinite));
 }
 const wedding=storyFrame(5,.6,STORY_SCRIPT[5][1],.5,20);
 assert.equal(new Set(wedding.avatars.map(x=>x.i)).size,18);
 assert.equal(wedding.avatars.filter(a=>a.speaking).length,1);
 const quiet=storyFrame(5,.6,{...STORY_SCRIPT[5][1],silent:true},.5,20);
 assert.ok(quiet.avatars.every(a=>!a.speaking));
});

test('wedding excerpt stages the two documented characters face to face with a two-shot',()=>{
 const frame=storyFrame(5,.95,{actor:'Hooke',kind:'excerpt'},.6,22);
 const a=frame.avatars.find(x=>x.i===cast.find(x=>x.id==='Hooke').i);
 const b=frame.avatars.find(x=>x.i===cast.find(x=>x.id==='Averroes').i);
 assert.ok(Math.abs(a.x-b.x)<1.9);
 assert.equal(a.activity,'vow');assert.equal(b.activity,'vow');
 assert.ok(Math.abs(a.heading-Math.PI/2)<.01&&Math.abs(b.heading+Math.PI/2)<.01);
 assert.ok(frame.cameraPosition.z<frame.cameraTarget.z);
});
test('the only guest label is exactly Jakub (guest), in every language and the 3D scene',()=>{
 for(const lang of ['cs','en','de','es']){
  assert.match(CHAPTERS[5][lang][1],/Jakub \(guest\)/);
  assert.doesNotMatch(CHAPTERS[5][lang][1],/Pachocki/);
 }
 assert.ok(storyFrame(5,.5).avatars.some(a=>STORY_CAST[a.i].id==='Jakub (guest)'));
});

import {SENTENCE_BOUNDARIES} from '../story-caption-timing.mjs';
test('estimated sentence boundaries are ordered and four-language caption bands match',()=>{
 assert.equal(Object.keys(SENTENCE_BOUNDARIES).length,11);
 assert.equal(STORY_SCRIPT.flat().length,23);
 for(const [key,bounds] of Object.entries(SENTENCE_BOUNDARIES)){
  const [ch,c]=key.split(':').map(Number),cue=STORY_SCRIPT[ch][c];
  let prev=0;
  for(let n=0;n<bounds.length;n++){
   const b=bounds[n];assert.ok(b>prev&&b<1);
   for(const lang of ['cs','en','de','es']){
    assert.equal(subtitleAt(cue,lang,b-.00001).part,n,key+' '+lang);
    assert.equal(subtitleAt(cue,lang,b+.00001).part,n+1,key+' '+lang);
   }prev=b;
  }
  for(const lang of ['cs','en','de','es']){
   const parts=[0,...bounds].map(b=>subtitleAt(cue,lang,b+.00001).text);
   assert.equal(parts.join(' ').replace(/\s+/g,' ').trim(),cue.text[lang].replace(/\s+/g,' ').trim(),key+' '+lang);
  }
 }
});

import {storyVisualMode} from '../story.mjs';
test('four minute documentary reveals 3D only after creation of the wedding game',()=>{
 assert.ok(TOTAL_SECONDS>=235&&TOTAL_SECONDS<=245);
 for(let i=0;i<5;i++)assert.equal(storyVisualMode(i),'black');
 for(let i=5;i<CHAPTERS.length;i++)assert.equal(storyVisualMode(i),'3d');
 assert.equal(CHAPTERS[5].scene,'wedding');
 const frame=storyFrame(5,.4,STORY_SCRIPT[5][0],.63,12);
 const guest=frame.avatars.find(a=>a.i===STORY_GUEST.i);
 assert.equal(frame.focus.x,guest.x);
});
