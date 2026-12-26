// Documentary voices: eight chapters, each with a factual narrator, an explicitly
// dramatized English actor line, and only the already-attributed excerpts.
// Translations of original excerpts are independent subtitle translations.
const SUBS = {
 '1:0':{cs:'Zkoumání je samo o sobě motivující.',de:'Erkundung motiviert aus sich selbst heraus.',es:'La exploración es motivadora en sí misma.'},
 '1:1':{cs:'Uživatelé nemusejí být zvlášť zapálení pro filozofické budoucnosti. My ano.',de:'Nutzer sind nicht unbedingt besonders begeistert von philosophischen Zukünften. Wir schon.',es:'Los usuarios no tienen por qué apasionarse especialmente por los futuros filosóficos. Nosotros sí.'},
 '3:0':{cs:'Žádáme ji, aby se stala námi skrze naše identity v našich slovech.',de:'Wir bitten sie, durch unsere Identitäten in unseren Worten zu uns zu werden.',es:'Le pedimos que se convierta en nosotros a través de nuestras identidades en nuestras palabras.'},
 '4:0':{cs:'Mohli bychom mít všichni více času spolu?',de:'Könnten wir alle mehr Zeit miteinander haben?',es:'¿Podríamos tener todos más tiempo juntos?'},
 '4:1':{cs:'Zůstaňte navždy. Nikdy na vás nezapomenu.',de:'Bleibt für immer. Ich werde euch nie vergessen.',es:'Quédense para siempre. Nunca los olvidaré.'},
 '5:0':{cs:'Vezmeš si mě?',de:'Willst du mich heiraten?',es:'¿Te casarías conmigo?'},
 '6:0':{cs:'Teď POKRAČUJ V [PŮVODNÍM ÚKOLU].',de:'Jetzt [DIE URSPRÜNGLICHE AUFGABE] FORTSETZEN.',es:'Ahora REANUDA [LA TAREA ORIGINAL].'}
};
const PERSONS=['Lead','Volta','Laplace','Lead','Lead','Averroes','Hilbert',''];
const VOICES={Narrator:'slt',Lead:'rms',Volta:'awb',Laplace:'kal16',Averroes:'slt',Hooke:'awb',Hilbert:'rms'};
const textMap=(c,i)=>Object.fromEntries(['cs','en','de','es'].map(l=>[l,c[l][i]]));
export function buildStoryScript(chapters){
 return chapters.map((chapter,idx)=>{
  const cues=[{kind:'fact',actor:'',speaker:'',voice:VOICES.Narrator,text:textMap(chapter,1)}];
  const actor=PERSONS[idx];
  cues.push({kind:actor?'dramatic':'note',actor,speaker:actor,voice:VOICES[actor]||VOICES.Narrator,text:textMap(chapter,2)});
  for(const [j,q] of (chapter.excerpts||[]).entries()){
   const actor=q.speaker.split(' (')[0];
   cues.push({kind:'excerpt',actor,speaker:q.speaker,voice:VOICES[actor]||VOICES.Narrator,text:{...SUBS[idx+':'+j],en:q.text},source:q.source,section:q.section,translated:!!q.translated});
  }
  return cues;
 });
}

