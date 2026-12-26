#!/usr/bin/env python3
"""Estimate internal sentence boundaries from actual synthetic speech durations.
No changes to original tracks or existing measured cue boundaries. Individual
sentences use the same local synthesizer and voice; nearby real audio silence
is used when available. Not purported word-level forced alignment.
"""
import json,re,subprocess,tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def out(args):return subprocess.check_output(args,cwd=ROOT)
data=json.loads(out(['node','--input-type=module','-e',"""import {STORY_SCRIPT} from './story.mjs';import{AUDIO_CHAPTERS}from'./story-audio.mjs';console.log(JSON.stringify({script:STORY_SCRIPT.map(ch=>ch.map(c=>({voice:c.voice,kind:c.kind,sentences:[...new Intl.Segmenter('en',{granularity:'sentence'}).segment(c.text.en)].map(s=>s.segment.trim())}))),audio:AUDIO_CHAPTERS}));"""]))
result={}
with tempfile.TemporaryDirectory() as work:
    src=Path(work)/'sentence.txt'; wav=Path(work)/'sentence.wav'
    for i,chapter in enumerate(data['script']):
        media=data['audio'][i]
        proc=subprocess.run(['ffmpeg','-hide_banner','-i',str(ROOT/media['src']),'-af','silencedetect=n=-35dB:d=0.075','-f','null','-'],capture_output=True,text=True,check=True)
        pauses=[(float(e)-float(d)/2,float(d)) for e,d in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)',proc.stderr)]
        for j,c in enumerate(chapter):
            if c['kind']=='excerpt' or len(c['sentences'])<2:continue
            mark=media['cues'][j];start,end=mark['start'],mark['end']
            lengths=[]
            for sentence in c['sentences']:
                src.write_text(sentence.replace('’',"'").replace('“','"').replace('”','"').replace('–','-').replace('[','').replace(']',''))
                subprocess.run(['ffmpeg','-v','error','-y','-f','lavfi','-i',f"flite=textfile={src}:voice={c['voice']}",'-af','atempo=0.96','-ar','24000','-ac','1',str(wav)],check=True)
                probe=float(out(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',str(wav)]))
                lengths.append(max(.2,probe-.32))
            bounds=[];elapsed=0
            for n in lengths[:-1]:
                elapsed+=n
                estimated=start+(end-start)*elapsed/sum(lengths)
                candidates=[(p,d) for p,d in pauses if start+.25<p<end-.25 and abs(p-estimated)<.35 and (not bounds or p>bounds[-1]+.3)]
                chosen=min(candidates,key=lambda x:abs(x[0]-estimated)-.1*x[1])[0] if candidates else estimated
                bounds.append(chosen)
            result[f'{i}:{j}']=[round((b-start)/(end-start),4) for b in bounds]
(ROOT/'story-caption-timing.mjs').write_text('// Approximate sentence timings derived from exact local voice synthesis and nearby detected pauses. Existing cue timings are unchanged.\nexport const SENTENCE_BOUNDARIES='+json.dumps(result,separators=(',',':'))+';\n',encoding='utf-8')
print(result)
