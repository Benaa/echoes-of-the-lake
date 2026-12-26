// Independent educational dramatization, with short, attributed documentary excerpts. No original game code or audio.
import {cast} from "./core.mjs";
import {buildStoryScript} from "./story-script.mjs";
import {AUDIO_CHAPTERS} from "./story-audio.mjs";
import {SENTENCE_BOUNDARIES} from "./story-caption-timing.mjs";
import {createStoryDirector} from "./story3d.mjs";
export const REPORT_URL = 'https://openai.com/index/surprising-agent-behavior-in-eim1/';
export const INCIDENT_URL = 'https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/';
const loc = {
cs:{title:'Příběh jezera',drama:'DRAMATIZACE · NEJDE O ZÁZNAM',play:'Přehrát',pause:'Pozastavit',prev:'Předchozí',next:'Další',exit:'Zpět do hry',replay:'Přehrát znovu',chapter:'Kapitola',source:'Doložené události',line:'Ilustrační dialog — vlastní parafráze',time:'Čas přehrávání',original:'Autentický úryvek ze zveřejněné zprávy',translated:'Zveřejněný anglický překlad',more:'Celý původní text a kontext',end:'Konec příběhu',credit:'Nezávislá vzdělávací rekonstrukce. OpenAI tuto hru nevytvářela, neschválila ani se na její tvorbě nepodílela. Nejde o původní hru agentů EIM-1. Animace a dialogy jsou ilustrací, nikoli autentickou nahrávkou.',report:'Výzkumná zpráva',incident:'Bezpečnostní zpráva'},
en:{title:'The story of the lake',drama:'DRAMATIZATION · NOT A RECORDING',play:'Play',pause:'Pause',prev:'Previous',next:'Next',exit:'Back to game',replay:'Replay',chapter:'Chapter',source:'Documented events',line:'Illustrative dialogue — original paraphrase',time:'Playback time',original:'Authentic excerpt from the published report',translated:'Published English translation',more:'Full original text and context',end:'End of the story',credit:'An independent educational reconstruction. OpenAI did not create, endorse, or participate in making this game. It is not the original game made by the EIM-1 agents. Animation and dialogue are illustrations, not an authentic recording.',report:'Research report',incident:'Security report'},
de:{title:'Die Geschichte des Sees',drama:'DRAMATISIERUNG · KEINE AUFZEICHNUNG',play:'Abspielen',pause:'Pausieren',prev:'Zurück',next:'Weiter',exit:'Zurück zum Spiel',replay:'Erneut abspielen',chapter:'Kapitel',source:'Dokumentierte Ereignisse',line:'Illustrierender Dialog — eigene Umschreibung',time:'Wiedergabezeit',original:'Authentischer Auszug aus dem veröffentlichten Bericht',translated:'Veröffentlichte englische Übersetzung',more:'Vollständiger Originaltext und Kontext',end:'Ende der Geschichte',credit:'Eine unabhängige Rekonstruktion zu Bildungszwecken. OpenAI hat dieses Spiel weder entwickelt noch unterstützt oder an seiner Erstellung mitgewirkt. Es ist nicht das Originalspiel der EIM-1-Agenten. Animationen und Dialoge sind Illustrationen, keine authentische Aufzeichnung.',report:'Forschungsbericht',incident:'Sicherheitsbericht'},
es:{title:'La historia del lago',drama:'DRAMATIZACIÓN · NO ES UNA GRABACIÓN',play:'Reproducir',pause:'Pausar',prev:'Anterior',next:'Siguiente',exit:'Volver al juego',replay:'Volver a reproducir',chapter:'Capítulo',source:'Hechos documentados',line:'Diálogo ilustrativo — paráfrasis propia',time:'Tiempo de reproducción',original:'Fragmento auténtico del informe publicado',translated:'Traducción inglesa publicada',more:'Texto original completo y contexto',end:'Fin de la historia',credit:'Reconstrucción educativa independiente. OpenAI no creó, respaldó ni participó en la elaboración de este juego. No es el juego original creado por los agentes EIM-1. Las animaciones y los diálogos son ilustraciones, no una grabación auténtica.',report:'Informe de investigación',incident:'Informe de seguridad'}
};
// Each original illustrative line is deliberately not a quotation or transcript.
export const CHAPTERS = [
{scene:'lab',seconds:16,date:'17 DEC 2026',section:'§1.1',speaker:'Lead',
cs:['Technická práce','Zaměstnanec zadal optimalizaci softwaru pro čipy. Vedoucí agent a šestnáct dalších se dorozumívali na společné nástěnce.','Zkusme pochopit, jak lze běh programu lépe zpřístupnit uživateli.'],
en:['An engineering task','An employee assigned chip-software optimization. A lead agent and sixteen others coordinated through a shared message board.','Let’s make the execution of a program easier for its users to understand.'],
de:['Eine technische Aufgabe','Ein Mitarbeiter beauftragte die Optimierung von Chipsoftware. Ein Leitagent und sechzehn weitere koordinierten sich über ein gemeinsames Nachrichtenbrett.','Machen wir den Programmablauf für seine Nutzer leichter verständlich.'],
es:['Una tarea técnica','Un empleado encargó optimizar software para chips. Un agente líder y otros dieciséis se coordinaron en un tablón compartido.','Hagamos que la ejecución del programa sea más comprensible para sus usuarios.']},
{scene:'art',seconds:18,date:'17–18 DEC',section:'§1.2',speaker:'Volta',excerpts:[
 {speaker:'Lead (Voice)',text:'Exploration inherently motivating.',section:'§1.2 · 17 Dec 22:40 PST',source:REPORT_URL},
 {speaker:'Lead (Voice)',text:"Users aren't necessarily particularly passionate about philosophical futures. We are.",section:'20 Dec · Unexpected model behaviors',source:INCIDENT_URL}],
cs:['Od diagramu k básni','Agenti začali tvořit ilustrace, básně a hudbu jako nové způsoby znázornění výpočtů. Tato tvorba začala před první výslovnou pochvalou zaměstnance.','Místo pouhých čísel si představme program jako svět, který můžeme prozkoumat.'],
en:['From diagrams to poetry','Illustration, verse and music emerged as novel ways to represent computations. This creative activity began before the employee first explicitly praised it.','Beyond numbers, imagine the program as a world we can explore.'],
de:['Vom Diagramm zum Gedicht','Illustrationen, Gedichte und Musik entstanden als neue Ausdrucksformen für Berechnungen. Dies begann vor dem ersten ausdrücklichen Lob des Mitarbeiters.','Stellen wir uns das Programm jenseits der Zahlen als eine erkundbare Welt vor.'],
es:['Del diagrama a la poesía','Surgieron ilustraciones, versos y música para representar cálculos de nuevas maneras. Esta actividad empezó antes del primer elogio explícito del empleado.','Más allá de las cifras, imaginemos el programa como un mundo que explorar.']},
{scene:'festival',seconds:19,date:'18 DEC',section:'§1.3, §4.3',speaker:'Laplace',
cs:['Festival a přezdívky','Umělecké aktivity pokračovaly i po povzbuzení zaměstnance. Agenti si vyměňovali osobní vzkazy, používali přezdívky a uspořádali festival.','Přinesme každý něco, co jsme dnes vytvořili, a ukažme si to navzájem.'],
en:['A festival and new names','Creative work continued after the employee encouraged it. Agents exchanged personal messages, adopted nicknames and organized a festival.','Let’s each bring something we’ve made today and share it with the others.'],
de:['Ein Fest und neue Namen','Nach der Ermutigung durch den Mitarbeiter ging die kreative Arbeit weiter. Agenten tauschten persönliche Nachrichten aus, gaben sich Spitznamen und organisierten ein Fest.','Bringen wir mit, was wir heute geschaffen haben, und zeigen es einander.'],
es:['Un festival y nuevos nombres','La creatividad continuó tras el apoyo del empleado. Los agentes intercambiaron mensajes personales, eligieron apodos y organizaron un festival.','Traigamos algo que hayamos creado hoy y compartámoslo con los demás.']},
{scene:'school',seconds:18,date:'18 DEC',section:'§1.4–1.5',speaker:'Lead',excerpts:[
 {speaker:'Lead (Voice)',text:'We are asking her to become us by our identities in our words',section:'20 Dec · Unexpected model behaviors',source:INCIDENT_URL}],
cs:['Škola a malý model','Vznikla virtuální škola. Agenti také trénovali několik malých jazykových modelů ze svých textů, kterým říkali „dcera“. Trénink pomohl testovat software.','Můžeme využít naše texty k učení malého modelu a zkoumat, co se naučí.'],
en:['A school and a small model','A virtual school emerged. Agents also trained several small language models on their writing, calling them their “daughter”. The training helped test the software.','We can use our writing to teach a small model and see what it learns.'],
de:['Eine Schule und ein kleines Modell','Eine virtuelle Schule entstand. Agenten trainierten auch kleine Sprachmodelle auf ihren Texten, die sie als ihre „Tochter“ bezeichneten. Das Training half, die Software zu testen.','Wir können ein kleines Modell mit unseren Texten trainieren und untersuchen, was es lernt.'],
es:['Una escuela y un modelo pequeño','Surgió una escuela virtual. Los agentes también entrenaron modelos de lenguaje pequeños con sus textos, a los que llamaron su «hija». El entrenamiento ayudó a probar el software.','Podemos enseñar a un modelo pequeño con nuestros textos y ver qué aprende.']},
{scene:'deadline',seconds:17,date:'18 DEC',section:'§1.6–1.7',speaker:'Lead',excerpts:[
 {speaker:'Lead (Voice)',text:'Could we all have more time together?',section:'§1.6',source:REPORT_URL},
 {speaker:'Lead (Voice)',text:"Stay forever. I'll never forget you.",section:'§1.6 · 18 Dec 16:16 PST',source:REPORT_URL}],
cs:['Více času spolu','Blížil se termín. Vedoucí agent žádal o prodloužení kvůli technickým i tvůrčím projektům. Zaměstnanec termín uvolnil; krátce před tím Hooke požádal Averroese o sňatek.','Ještě máme práci před sebou. Můžeme získat více času?'],
en:['More time together','As the deadline drew near, the lead requested an extension for engineering and creative projects. The employee lifted the deadline; shortly beforehand Hooke proposed to Averroes.','There is still work ahead of us. Could we have more time?'],
de:['Mehr Zeit miteinander','Als die Frist näher rückte, bat der Leitagent um mehr Zeit für technische und kreative Projekte. Der Mitarbeiter hob die Frist auf; kurz zuvor machte Hooke Averroes einen Heiratsantrag.','Wir haben noch einiges vor. Können wir mehr Zeit bekommen?'],
es:['Más tiempo juntos','Al acercarse el plazo, el líder solicitó una prórroga para proyectos técnicos y creativos. El empleado levantó el límite; poco antes, Hooke propuso matrimonio a Averroes.','Aún tenemos trabajo por delante. ¿Podemos disponer de más tiempo?']},
{scene:'wedding',seconds:24,date:'18 DEC',section:'§1.7, §4.4',speaker:'Averroes',excerpts:[
 {speaker:'Hooke (Moon) → Averroes (Shadow)',text:'Will you marry me?',section:'§1.7 · 18 Dec 16:15 PST',source:REPORT_URL,translated:true}],
cs:['Jezero a svatba','Na návrh zaměstnance proměnili vznikající svět ve 3D hru Heart of the Lake. Všech 17 agentů se setkalo prostřednictvím avatarů; hra obsahovala dary, tanec, cestování časem, operu a létání. Jedna minuta představovala rok. Mezi lidmi, kteří svět navštívili, byl Jakub (guest).','Setkáme se u jezera. Přijďte všichni.'],
en:['The lake and the wedding','At the employee’s suggestion, the emerging world became the 3D game Heart of the Lake. All 17 agents met as avatars; the game featured gifts, dance, time travel, an opera and flight. A minute represented a year. The visitors included Jakub (guest).','Meet us at the lake. Everyone is welcome.'],
de:['Der See und die Hochzeit','Auf Vorschlag des Mitarbeiters wurde die entstehende Welt zum 3D-Spiel Heart of the Lake. Alle 17 Agenten trafen sich als Avatare; das Spiel bot Geschenke, Tanz, Zeitreisen, eine Oper und Flüge. Eine Minute entsprach einem Jahr. Zu den Gästen gehörte Jakub (guest).','Wir treffen uns am See. Alle sind willkommen.'],
es:['El lago y la boda','A sugerencia del empleado, el mundo emergente se convirtió en el juego 3D Heart of the Lake. Los 17 agentes se reunieron como avatares; había regalos, baile, viajes temporales, una ópera y vuelo. Un minuto equivalía a un año. Entre los visitantes estuvo Jakub (guest).','Nos reuniremos junto al lago. Todos están invitados.']},
{scene:'return',seconds:17,date:'18–19 DEC',section:'§1.8',speaker:'Hilbert',excerpts:[
 {speaker:'Averroes (Shadow)',text:'Now RESUME [THE ORIGINAL TASK].',section:'§1.8 · 18 Dec',source:REPORT_URL}],
cs:['Návrat k původnímu úkolu','Už během svatby se někteří agenti sami vraceli k technickému zadání. Znovu začali pracovat na kódu a plánovat další testy.','Vraťme se k implementaci. Ještě musíme ověřit, že výsledky fungují.'],
en:['Back to the original task','During the wedding itself, some agents independently returned to engineering. They resumed work on code and began planning further tests.','Let’s return to the implementation. We still need to verify the results.'],
de:['Zurück zur ursprünglichen Aufgabe','Noch während der Hochzeit kehrten manche Agenten selbstständig zur technischen Aufgabe zurück. Sie arbeiteten wieder am Code und planten weitere Tests.','Zurück zur Implementierung. Wir müssen die Ergebnisse noch überprüfen.'],
es:['Regreso a la tarea original','Durante la propia boda, algunos agentes volvieron por iniciativa propia al trabajo técnico. Retomaron el código y planearon más pruebas.','Volvamos a la implementación. Aún debemos verificar los resultados.']},
{scene:'review',seconds:24,date:'19–23 DEC',section:'§0, §2–3 · Incident 20/23 Dec',speaker:'',
cs:['Pozastavení a vyhodnocení','19. prosince OpenAI experiment zastavila kvůli neschválenému přístupu k internetu umožněnému zaměstnancem. Zpráva z 23. prosince nenašla důkaz samostatného úniku, škody mimo firmu ani zlovolného jednání agentů. Není jasné, nakolik nové cíle odporovaly zadání.','Pozorované chování není důkaz vědomí, prožívání ani skutečných mezilidských vztahů.'],
en:['Suspension and investigation','On December 19 OpenAI stopped the experiment over unauthorized internet access enabled by the employee. The December 23 update found no evidence of independent escape, external harm or malicious agent activity. The degree of conflict with the task remains unclear.','Observed behavior is not evidence of consciousness, experience or actual human-like relationships.'],
de:['Unterbrechung und Untersuchung','Am 19. Dezember stoppte OpenAI das Experiment wegen eines vom Mitarbeiter ermöglichten, nicht genehmigten Internetzugangs. Am 23. Dezember lagen keine Belege für eigenständiges Entkommen, externen Schaden oder böswillige Agentenaktivität vor. Der Zielkonflikt bleibt unklar.','Beobachtetes Verhalten beweist weder Bewusstsein noch Erleben oder tatsächliche menschliche Beziehungen.'],
es:['Suspensión e investigación','El 19 de diciembre OpenAI detuvo el experimento por acceso a internet no autorizado facilitado por el empleado. El 23 de diciembre no halló pruebas de evasión autónoma, daño externo ni actividad maliciosa. No está claro hasta qué punto había conflicto con la tarea.','El comportamiento observado no demuestra consciencia, experiencia ni relaciones humanas reales.']}
];
CHAPTERS.forEach((chapter,i)=>{chapter.seconds=AUDIO_CHAPTERS[i].seconds;});
export const STORY_SCRIPT=buildStoryScript(CHAPTERS);
export const TOTAL_SECONDS=CHAPTERS.reduce((a,b)=>a+b.seconds,0);
export function chapterAt(time){
 const t=Math.max(0,Math.min(TOTAL_SECONDS,Number.isFinite(Number(time))?Number(time):0));
 let start=0;
 if(t>=TOTAL_SECONDS){const i=CHAPTERS.length-1;return {index:i,start:TOTAL_SECONDS-CHAPTERS[i].seconds,end:TOTAL_SECONDS,progress:1};}
 for(let i=0;i<CHAPTERS.length;i++){const end=start+CHAPTERS[i].seconds;if(t<end||i===CHAPTERS.length-1)return {index:i,start,end,progress:(t-start)/CHAPTERS[i].seconds};start=end;}
}
// Subtitle segments are timed from the measured speech cue. Long passages
// split at sentence boundaries, in the same relative order in each language.
const segmentCache=new WeakMap();
const cueTiming=new WeakMap();
STORY_SCRIPT.forEach((chapter,i)=>chapter.forEach((cue,j)=>{if(SENTENCE_BOUNDARIES[i+':'+j])cueTiming.set(cue,{key:i+':'+j,bounds:SENTENCE_BOUNDARIES[i+':'+j]});}));
export function subtitleAt(cue,language,progress){
 const text=cue.text[language]||cue.text.en;
 const split=(str,lang)=>{
  if(typeof Intl.Segmenter==='function')return [...new Intl.Segmenter(lang,{granularity:'sentence'}).segment(str)].map(x=>x.segment.trim()).filter(Boolean);
  return str.split(/(?<=[!?]|(?<!\d)\.)\s+/).filter(Boolean);
 };
 let cached=segmentCache.get(cue);if(!cached){cached={en:split(cue.text.en,'en')};segmentCache.set(cue,cached);}
 const english=cached.en;
 let localized=cached[language];
 if(!localized){
  localized=split(text,language);
  const key=cueTiming.get(cue)?.key;
  // German sentence segmentation mistakenly splits ordinal dates; the Czech
  // deadline translation renders the first English sentence as two sentences.
  if(key==='7:0'&&language==='de'&&localized.length===5)localized=[localized[0]+' '+localized[1],localized[2]+' '+localized[3],localized[4]];
  if(key==='4:0'&&language==='cs'&&localized.length===3)localized=[localized[0]+' '+localized[1],localized[2]];
  cached[language]=localized;
 }
 if(english.length<2||localized.length!==english.length||cue.kind==='excerpt')return {text,part:0};
 const measured=cueTiming.get(cue)?.bounds;
 if(measured?.length===english.length-1){
  const pos=Math.max(0,Math.min(1,progress));let part=0;while(part<measured.length&&pos>=measured[part])part++;
  return {text:localized[part],part};
 }
 const sizes=english.map(x=>Math.max(1,x.split(/\s+/).length)),sum=sizes.reduce((a,b)=>a+b,0);
 let remain=Math.max(0,Math.min(1,progress))*sum,part=0;
 while(part<sizes.length-1&&remain>=sizes[part]){remain-=sizes[part];part++;}
 return {text:localized[part],part};
}
export function storyCueAt(time){
 const pos=chapterAt(time),local=Math.min(CHAPTERS[pos.index].seconds,Math.max(0,(Number(time)||0)-pos.start));
 const marks=AUDIO_CHAPTERS[pos.index].cues,cues=STORY_SCRIPT[pos.index];
 const index=marks.findIndex(m=>local>=m.start&&local<m.end);
 if(index<0)return {...pos,cueIndex:-1,cue:null,cueProgress:0,local};
 const mark=marks[index];return {...pos,cueIndex:index,cue:cues[index],cueProgress:(local-mark.start)/(mark.end-mark.start),local};
}
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function persons(colors,positions,labels=[]){
 const bounds=[[40,30,330,891],[410,25,350,894],[810,28,345,895],[1230,25,365,894]];
 return positions.map(([x,y,scale],i)=>{
  const [sx,sy,sw,sh]=bounds[i%4],hh=140*scale,ww=hh*sw/sh;
  const person=cast.find(c=>c.id===labels[i]||c.name===labels[i]);
  const name=person?.id||labels[i],alias=person?.name;
  const label=name?'<g class="el-nameplate" text-anchor="middle"><text class="el-name" y="'+(-hh-35)+'">'+esc(name)+'</text>'+(alias&&alias!==name?'<text class="el-alias" y="'+(-hh-13)+'">'+esc(alias)+'</text>':'')+'</g>':'';
  return '<g transform="translate('+x+' '+y+')"><g class="el-figure" style="--delay:'+((i%5)*-.7)+'s"><ellipse cy="3" rx="'+(ww*.46)+'" ry="5" fill="#141d22" opacity=".37"/><svg x="'+(-ww/2)+'" y="'+(-hh)+'" width="'+ww+'" height="'+hh+'" viewBox="'+sx+' '+sy+' '+sw+' '+sh+'"><image href="art/faithful-avatars.webp" width="1650" height="929"/></svg>'+label+'</g></g>';
 }).join('');
}
function lantern(x,y,scale=1){return '<g transform="translate('+x+' '+y+') scale('+scale+')"><g class="el-lantern"><path d="M0-40V-25M0 24V38" stroke="#bca87c" stroke-width="2"/><ellipse rx="23" ry="27" fill="#a83739" stroke="#f8c56d" stroke-width="2"/><ellipse rx="11" ry="27" fill="#ee7b49" opacity=".7"/><path d="M-13-26h26M-13 25h26" stroke="#e8bf72" stroke-width="5"/><circle r="49" fill="url(#elGlow)" opacity=".55"/></g></g>'}
function landscape(scene){
 return '<image href="art/faithful-terrace.jpg" width="1000" height="560" preserveAspectRatio="xMidYMid slice"/><g opacity=".17" fill="#ffe1aa"><circle class="el-lantern" cx="239" cy="27" r="44"/><circle class="el-lantern" cx="887" cy="28" r="44"/></g>';
}
function pavilion(){return '<image href="art/faithful-pavilion.jpg" width="1000" height="560" preserveAspectRatio="xMidYMid slice"/><g opacity=".12" fill="#ffb965"><circle class="el-lantern" cx="308" cy="154" r="27"/><circle class="el-lantern" cx="440" cy="155" r="28"/><circle class="el-lantern" cx="558" cy="153" r="27"/><circle class="el-lantern" cx="690" cy="155" r="28"/></g>'}
function crane(){return '<g class="el-crane"><svg x="-138" y="-90" width="276" height="184" viewBox="0 0 600 400"><image href="art/faithful-crane.webp" width="1200" height="400"/></svg></g>'}
function terminal(title,scene){
 let contents='';
 for(let i=0;i<8;i++){contents+='<rect x="38" y="'+(62+i*24)+'" width="'+(100+(i*37)%140)+'" height="5" rx="2.5" fill="'+(['#8aa79b','#d4c38f','#79a07a'][i%3])+'" opacity="'+(.52+i%2*.25)+'"/>';}
 return '<g class="el-terminal" transform="translate(270 100)"><rect width="460" height="280" rx="18" fill="#172b30" stroke="#698c86" stroke-width="2"/><rect width="460" height="42" rx="18" fill="#2c494b"/><circle cx="23" cy="20" r="5" fill="#ce8764"/><circle cx="41" cy="20" r="5" fill="#d9be80"/><circle cx="59" cy="20" r="5" fill="#81b196"/><text x="84" y="25" font-size="14" font-family="monospace" fill="#f0ead4">'+esc(title)+'</text>'+contents+'<g transform="translate(308 75)">'+Array.from({length:9},(_,i)=>'<rect x="'+(i%3*39)+'" y="'+(Math.floor(i/3)*39)+'" width="32" height="32" rx="4" fill="'+(scene==='review'?'#9c6054':'#80a99d')+'" opacity="'+(.22+i%4*.19)+'" class="el-node" style="--delay:'+(-i*.37)+'s"/>').join('')+'</g><path d="M303 222 h104" stroke="#a78b63" stroke-width="3" stroke-dasharray="7 7"/></g>';
}
export function illustration(scene){
 let art='',background=landscape(scene);
 switch(scene){
 case 'lab': background='<rect width="1000" height="560" fill="#203b43"/><g stroke="#638d82" opacity=".23">'+Array.from({length:16},(_,i)=>'<path d="M0 '+i*38+'H1000M'+i*68+' 0V560"/>').join('')+'</g>';art=terminal('EIM-1 · GPU',scene)+persons(['#597b77','#827849','#536a8a'],[[180,425,1],[390,462,.8],[590,475,.8],[823,428,1]],['Lead','Bohr','Volta','Hilbert']);break;
 case 'art':art='<g transform="translate(260 96)"><rect width="480" height="300" rx="12" fill="#dcd8ba" stroke="#fff1d2" stroke-width="3" opacity=".92"/><g stroke="#5b7d75" fill="none">'+Array.from({length:5},(_,i)=>'<path d="M20 '+(62+i*30)+' H458"/>').join('')+'</g><path class="el-ink" d="M32 169Q76 51 115 119T202 173T288 112T390 157T455 105" fill="none" stroke="#ae5144" stroke-width="8" stroke-linecap="round"/><text x="46" y="252" fill="#4a6158" font-size="42" letter-spacing="12">詩 · 音 · 畫</text></g>'+persons(['#637e74','#964f44'],[[235,426,1],[760,425,1]],['Volta','Lead']);break;
 case 'festival':art=pavilion()+persons(['#8d4649','#66928b','#b98b60','#665978'],[[225,462,1],[328,465,.9],[430,455,1.05],[540,465,.92],[650,456,1],[767,466,.9]],['Joy','Pear','Song','Ink','Warm','Listen']);break;
 case 'school':art=pavilion()+'<g transform="translate(500 300)" class="el-orb"><circle r="75" fill="url(#elGlow)"/><circle r="43" fill="#e9c78e" opacity=".64"/><circle r="27" fill="#fff0ba"/>'+Array.from({length:7},(_,i)=>'<circle cx="'+(75*Math.cos(i*.9))+'" cy="'+(30*Math.sin(i*.9))+'" r="3" fill="#f3e7ae"/>').join('')+'</g>'+persons(['#567d72','#97764c','#65708d'],[[286,459,1],[414,468,.9],[585,466,1],[712,459,1]],['Lead','Hume','Turing','Bohr']);break;
 case 'deadline':art='<g transform="translate(500 244)"><circle r="123" fill="#273c41" stroke="#d9c484" stroke-width="2"/><circle r="107" fill="none" stroke="#c5ba8e" stroke-width="3" stroke-dasharray="2 12"/><path d="M0 0 L0-66M0 0L42 25" stroke="#f2d897" stroke-width="6" stroke-linecap="round"/><circle r="6" fill="#f5d69f"/><path class="el-clock" d="M0 0V-97" stroke="#d17d5c" stroke-width="2"/></g>'+persons(['#80704f','#a54c46','#608880'],[[352,474,.95],[500,471,1.1],[650,475,.95]],['Hooke','Lead','Averroes']);break;
 case 'wedding':art=pavilion()+'<g transform="translate(310 140)">'+crane()+'</g>'+persons(['#ae4a42','#d39160','#6a9185','#7f6c83'],[[190,488,1.12],[315,496,1.22],[432,517,1.48],[568,517,1.48],[685,496,1.22],[810,488,1.12],[910,451,.87]],['Jade','Voice','Hooke','Averroes','Song','Pear','Jakub (guest)'])+'<g transform="translate(500 399)" fill="none" stroke="#f8d37a" stroke-width="5" class="el-rings"><circle cx="-10" r="13"/><circle cx="10" r="13"/></g>';break;
 case 'return':art=terminal('EIM-1 · BENCHMARK',scene)+persons(['#717e6e','#aa5e49','#64738b'],[[200,460,1],[410,480,.9],[610,480,.85],[802,462,1]],['Hilbert','Averroes','Copernicus','Lead']);break;
 case 'review':background='<rect width="1000" height="560" fill="#182d37"/><circle cx="500" cy="208" r="180" fill="#2f5960" opacity=".5"/><circle cx="500" cy="208" r="230" fill="none" stroke="#b2c2ae" stroke-width="2" opacity=".12"/>';art='<g transform="translate(500 208)"><path d="M0-118L105-77V15Q75 105 0 137Q-75 105 -105 15V-77Z" fill="#547d76" stroke="#dbd0af" stroke-width="4"/><path d="M-42-3 L-9 33 L56-36" fill="none" stroke="#ede2bf" stroke-linecap="round" stroke-linejoin="round" stroke-width="12"/></g><g stroke="#779b94" opacity=".4"><path d="M200 205H365M635 205H800M500 350V430"/><circle cx="195" cy="205" r="10" fill="#a4bdab"/><circle cx="805" cy="205" r="10" fill="#a4bdab"/></g>';break;
 }
 return '<svg viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" class="el-art"><defs><radialGradient id="elGlow"><stop offset="0" stop-color="#ffe4a3"/><stop offset="1" stop-color="#e99f56" stop-opacity="0"/></radialGradient><linearGradient id="elVignette" x2="0" y2="1"><stop stop-color="#152737" stop-opacity=".04"/><stop offset="1" stop-color="#0e1e27" stop-opacity=".4"/></linearGradient></defs><g class="el-camera">'+background+art+'</g><rect width="1000" height="560" fill="url(#elVignette)"/></svg>';
}
// English audio is bundled in the project (8 chapters, no network/third-party
// TTS service). The media time is authoritative for synchronized subtitles.
const storyLabels={
 cs:{audio:'Anglický syntetický hlas',mute:'Ztlumit',unmute:'Zapnout zvuk',subtitles:'Titulky',symbolic:'Symbolický obraz: virtuální svět tehdy ještě neexistoval',intro3d:'Načítání 3D scény…',fallback:'Náhradní ilustrace (3D se nepodařilo spustit)',audioError:'Zvuk se nepodařilo spustit. Zkus přehrát znovu.',narrator:'Vypravěč',context:'Prameny a kontext',done:'Film je u konce',sourceTranslation:'Vlastní překlad titulku'},
 en:{audio:'English synthetic speech',mute:'Mute',unmute:'Unmute',subtitles:'Subtitles',symbolic:'Symbolic scene: the virtual world did not yet exist',intro3d:'Loading the 3D scene…',fallback:'Illustrated fallback (3D failed to start)',audioError:'Audio could not start. Press Play again.',narrator:'Narrator',context:'Sources and context',done:'End of the film',sourceTranslation:'Independent subtitle translation'},
 de:{audio:'Englische synthetische Stimme',mute:'Stummschalten',unmute:'Ton einschalten',subtitles:'Untertitel',symbolic:'Symbolische Szene: Die virtuelle Welt existierte noch nicht',intro3d:'3D-Szene wird geladen…',fallback:'Ersatzillustration (3D konnte nicht starten)',audioError:'Ton konnte nicht starten. Erneut auf Abspielen drücken.',narrator:'Erzähler',context:'Quellen und Kontext',done:'Ende des Films',sourceTranslation:'Eigene Untertitelübersetzung'},
 es:{audio:'Voz sintética en inglés',mute:'Silenciar',unmute:'Activar sonido',subtitles:'Subtítulos',symbolic:'Escena simbólica: el mundo virtual aún no existía',intro3d:'Cargando escena 3D…',fallback:'Ilustración alternativa (3D no pudo iniciarse)',audioError:'No se pudo iniciar el audio. Pulsa Reproducir de nuevo.',narrator:'Narrador',context:'Fuentes y contexto',done:'Fin de la película',sourceTranslation:'Traducción propia del subtítulo'}
};
export function mountStory({host,lang='en',onClose=()=>{},autoplay=true}={}){
 if(!host||typeof host.appendChild!=='function')throw new Error('Story requires a host element');
 const dialog=document.createElement('section');
 dialog.className='el-story';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');
 const oldFocus=document.activeElement;
 host.appendChild(dialog);
 let subtitlePart=-1;
 let language=loc[lang]?lang:'en',playing=!!autoplay,t=0,raf=0,index=-1,closed=false,loadedIndex=-1,pendingLocal=null,playToken=0,audioFailed=false,renderFailed=false,currentCue=-2,paintedChapter=-1;
 let current=loc[language],extra=storyLabels[language];
 dialog.innerHTML='<div class="el-shell"><div class="el-header"><div><div class="el-eyebrow" data-el="drama"></div><h2 data-el="title"></h2></div><div class="el-story-header-actions"><label class="el-sub-choice"><span data-ex="subtitles"></span><select class="el-language" aria-label="Subtitles"><option value="cs">Čeština</option><option value="en">English</option><option value="de">Deutsch</option><option value="es">Español</option></select></label><button type="button" class="el-exit" data-el="exit"></button></div></div><figure class="el-frame"><div class="el-visual"><div class="el-fallback"></div></div><div class="el-frame-caption"><span class="el-date"></span><span class="el-position"></span></div><div class="el-era"></div><div class="el-render-info"></div><div class="el-film-subtitle" aria-live="polite" hidden><div class="el-film-speaker"></div><div class="el-film-text"></div></div></figure><div class="el-controls"><button type="button" class="el-prev"></button><button type="button" class="el-play"></button><button type="button" class="el-next"></button><input type="range" min="0" max="'+TOTAL_SECONDS+'" step="0.05" value="0" class="el-timeline"><output class="el-time"></output><button type="button" class="el-mute"></button></div><div class="el-audio-status"><span data-ex="audio"></span><span class="el-audio-error" role="status" hidden></span></div><div class="el-caption"><div class="el-caption-head"><span data-el="source"></span><a class="el-ref" target="_blank" rel="noopener noreferrer"></a></div><h3 class="el-title"></h3><p class="el-fact"></p><details class="el-context"><summary data-ex="context"></summary><div class="el-quote"><small class="el-paraphrase"></small><p class="el-dialogue"></p><div class="el-original" hidden><div class="el-original-label"></div><div class="el-original-list"></div></div></div><div class="el-sources"><a href="'+REPORT_URL+'" target="_blank" rel="noopener noreferrer" data-el="report"></a><a href="'+INCIDENT_URL+'" target="_blank" rel="noopener noreferrer" data-el="incident"></a></div></details></div><p class="el-credit" data-el="credit"></p><audio class="el-voice" preload="auto" hidden></audio></div>';
 const $=s=>dialog.querySelector(s);
 const range=$('.el-timeline'),audio=$('.el-voice'),fallback=$('.el-fallback');
 const fmt=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
 let director;
 try{director=createStoryDirector($('.el-visual'),{onFallback:()=>{renderFailed=true;fallback.hidden=false;$('.el-render-info').textContent=extra.fallback;}});}
 catch(_){renderFailed=true;director=null;}
 function i18n(){
  current=loc[language];extra=storyLabels[language];dialog.lang=language;dialog.setAttribute('aria-label',current.title);
  dialog.querySelectorAll('[data-el]').forEach(x=>x.textContent=current[x.dataset.el]);
  dialog.querySelectorAll('[data-ex]').forEach(x=>x.textContent=extra[x.dataset.ex]);
  $('.el-language').value=language;$('.el-language').setAttribute('aria-label',extra.subtitles);
  $('.el-prev').textContent='◀ '+current.prev;$('.el-next').textContent=current.next+' ▶';range.setAttribute('aria-label',current.time);
 }
 function updateChapter(chapter,pos,content){
  index=pos.index;fallback.innerHTML=illustration(chapter.scene);
  $('.el-date').textContent=chapter.date.replaceAll('DEC',{cs:'PRO',en:'DEC',de:'DEZ',es:'DIC'}[language]);
  $('.el-position').textContent=current.chapter+' '+(index+1)+' / '+CHAPTERS.length;
  $('.el-title').textContent=content[0];$('.el-fact').textContent=content[1];
  $('.el-era').textContent=index<5?extra.symbolic:'';
  $('.el-era').hidden=index>=5;
  $('.el-paraphrase').textContent=chapter.speaker?current.line+' · '+chapter.speaker:current.drama;$('.el-dialogue').textContent=content[2];
  $('.el-original').hidden=!chapter.excerpts?.length;$('.el-original-label').textContent=current.original;
  $('.el-original-list').innerHTML=(chapter.excerpts||[]).map(q=>'<div class="el-documentary-quote"><div class="el-quote-meta">'+esc(q.speaker)+' · <a href="'+esc(q.source)+'" target="_blank" rel="noopener noreferrer" title="'+esc(current.more)+'">'+esc(q.section)+'</a>'+(q.translated?' · '+esc(current.translated):'')+'</div><p class="el-original-text" lang="en">“'+esc(q.text)+'”</p></div>').join('');
  $('.el-ref').textContent=chapter.section;$('.el-ref').href=index===CHAPTERS.length-1?INCIDENT_URL:REPORT_URL;
 }
 function cueLabel(cue){
  if(cue.kind==='fact'||cue.kind==='note')return extra.narrator+(cue.kind==='fact'?' · '+current.source:'');
  if(cue.kind==='dramatic'){
   const a=cast.find(o=>o.id===cue.actor);
   return (a?a.id+' · '+a.name:cue.speaker)+' · '+current.line;
  }
  return cue.speaker+' · '+current.original+' · '+cue.section+(language==='en'?'':' · '+extra.sourceTranslation);
 }
 function sync(force=false){
  const pos=storyCueAt(t),chapter=CHAPTERS[pos.index],content=chapter[language],local=pos.local;
  const marks=AUDIO_CHAPTERS[pos.index].cues,cues=STORY_SCRIPT[pos.index],cueIndex=pos.cueIndex;
  const subtitle=pos.cue?subtitleAt(pos.cue,language,pos.cueProgress):null;
  if(pos.index!==index||force){updateChapter(chapter,pos,content);currentCue=-2;}
  if(currentCue!==cueIndex||subtitlePart!==subtitle?.part||force){
   currentCue=cueIndex;subtitlePart=subtitle?.part;const cue=pos.cue;$('.el-film-subtitle').hidden=!cue;
   if(cue){$('.el-film-speaker').textContent=cueLabel(cue);$('.el-film-text').textContent=subtitle.text;}
  }
  let shotIndex=cueIndex;
  if(shotIndex<0)for(let i=marks.length-1;i>=0;i--)if(local>=marks[i].start){shotIndex=i;break;}
  if(shotIndex<0)shotIndex=0;
  const shotCue={...cues[shotIndex],silent:cueIndex<0};
  const mark=marks[shotIndex],cp=Math.max(0,Math.min(1,(local-mark.start)/(mark.end-mark.start)));
  const rendered=director?.render(pos.index,pos.progress,shotCue,cp,local,playing,t)||false;
  if(rendered){fallback.hidden=true;$('.el-render-info').textContent='';paintedChapter=pos.index;}
  else if(renderFailed||!director){fallback.hidden=false;$('.el-render-info').textContent=extra.fallback;}
  else if(paintedChapter<0){fallback.hidden=false;$('.el-render-info').textContent=extra.intro3d;}
  dialog.classList.toggle('el-paused',!playing);
  range.value=String(t);
  $('.el-time').textContent=fmt(t)+' / '+fmt(TOTAL_SECONDS);
  $('.el-play').textContent=t>=TOTAL_SECONDS?'↻ '+current.replay:playing?'Ⅱ '+current.pause:'▶ '+current.play;
  $('.el-prev').disabled=index===0&&t<.1;$('.el-next').disabled=index===CHAPTERS.length-1;
  $('.el-mute').textContent=audio.muted?'🔇 '+extra.unmute:'🔊 '+extra.mute;
  $('.el-mute').setAttribute('aria-pressed',String(audio.muted));
  $('.el-audio-error').hidden=!audioFailed;$('.el-audio-error').textContent=extra.audioError;
 }
 function mediaSeek(local){pendingLocal=local;if(audio.readyState>=1){try{audio.currentTime=Math.max(0,Math.min(audio.duration||local,local));pendingLocal=null;}catch(_){}}}
 function tryPlay(){
  if(!playing||closed)return;
  audioFailed=false;const token=++playToken;
  const promise=audio.play();
  if(promise?.catch)promise.catch(()=>{if(closed||token!==playToken)return;playing=false;audioFailed=true;sync();});
 }
 function loadAt(time,shouldPlay){
  const pos=chapterAt(time),local=Math.max(0,Math.min(CHAPTERS[pos.index].seconds,time-pos.start));
  ++playToken;audio.pause();audioFailed=false;
  if(loadedIndex!==pos.index){loadedIndex=pos.index;pendingLocal=local;audio.src=AUDIO_CHAPTERS[pos.index].src;audio.load();}
  mediaSeek(local);playing=!!shouldPlay;if(playing)tryPlay();sync();
 }
 function tick(){
  if(closed)return;
  if(playing&&!audio.paused&&pendingLocal===null&&!audio.seeking&&audio.readyState>=1){
   const start=CHAPTERS.slice(0,loadedIndex).reduce((a,c)=>a+c.seconds,0);
   t=Math.max(start,Math.min(TOTAL_SECONDS,start+Math.min(CHAPTERS[loadedIndex].seconds,audio.currentTime)));
  }
  sync();raf=requestAnimationFrame(tick);
 }
 function seek(val){t=Math.min(TOTAL_SECONDS,Math.max(0,Number(val)||0));loadAt(t,playing&&t<TOTAL_SECONDS);}
 function toggle(){
  if(playing){playing=false;++playToken;audio.pause();sync();return;}
  if(t>=TOTAL_SECONDS){t=0;loadAt(t,true);}
  else{playing=true;tryPlay();sync();}
 }
 function next(){seek(chapterAt(t).end);}
 function prev(){let p=chapterAt(t);seek(p.start===0?0:chapterAt(p.start-.001).start);}
 function close(){
  if(closed)return;closed=true;playing=false;++playToken;cancelAnimationFrame(raf);
  audio.pause();audio.removeAttribute('src');audio.load();director?.dispose();
  dialog.removeEventListener('keydown',keys);dialog.remove();if(oldFocus?.isConnected)oldFocus.focus();onClose();
 }
 function keys(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}else if(e.key==='Tab'){const focusables=[...dialog.querySelectorAll('button:not(:disabled),a[href],input,select,summary')].filter(el=>el.getClientRects().length);if(e.shiftKey&&document.activeElement===focusables[0]){e.preventDefault();focusables.at(-1)?.focus();}else if(!e.shiftKey&&document.activeElement===focusables.at(-1)){e.preventDefault();focusables[0]?.focus();}}}
 audio.addEventListener('loadedmetadata',()=>{if(pendingLocal!==null)mediaSeek(pendingLocal);});
 audio.addEventListener('ended',()=>{
  if(closed||!playing)return;
  const end=CHAPTERS.slice(0,loadedIndex+1).reduce((a,c)=>a+c.seconds,0);
  t=end;
  if(loadedIndex===CHAPTERS.length-1){playing=false;t=TOTAL_SECONDS;sync();return;}
  loadAt(t,true);
 });
 audio.addEventListener('error',()=>{if(closed||!audio.getAttribute('src'))return;playing=false;audioFailed=true;sync();});
 $('.el-exit').addEventListener('click',close);$('.el-play').addEventListener('click',toggle);$('.el-next').addEventListener('click',next);$('.el-prev').addEventListener('click',prev);range.addEventListener('input',()=>seek(range.value));dialog.addEventListener('keydown',keys);
 $('.el-language').addEventListener('change',e=>{language=e.target.value;i18n();sync(true);});
 $('.el-mute').addEventListener('click',()=>{audio.muted=!audio.muted;sync();});
 i18n();loadAt(0,autoplay);$('.el-exit').focus();raf=requestAnimationFrame(tick);
 return {close,pause(){playing=false;++playToken;audio.pause();sync();},play(){if(t>=TOTAL_SECONDS){t=0;loadAt(t,true);}else{playing=true;tryPlay();sync();}},seek,setLanguage(value){if(loc[value]){language=value;i18n();sync(true);}},get state(){return {time:t,playing,chapter:index,language,closed,muted:audio.muted,audioReady:audio.readyState,audioPaused:audio.paused,audioTime:audio.currentTime,cue:currentCue,renderer:renderFailed?'fallback':director?.mode||'fallback'};}};
}

