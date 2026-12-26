"""Build a compact 25 Hz RMS envelope from the actual bundled voice tracks."""
from pathlib import Path
import subprocess, array, math, json, statistics
ROOT=Path(__file__).resolve().parents[1]
DIST=ROOT/'dist' if (ROOT/'dist').is_dir() else ROOT
rows=[]
for track in sorted((DIST/'story-audio').glob('chapter-*.mp3')):
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(track),'-f','s16le','-ac','1','-ar','16000','-'])
    samples=array.array('h');samples.frombytes(raw)
    levels=[math.sqrt(sum(v*v for v in x)/len(x)) for i in range(0,len(samples),640) if (x:=samples[i:i+640])]
    nonquiet=sorted(x for x in levels if x>100)
    norm=nonquiet[int(.85*(len(nonquiet)-1))] if nonquiet else 1
    quantized=[min(9,round(9*max(0,min(1,(v-100)/max(1,norm-100)))**.68)) for v in levels]
    rows.append(''.join(map(str,quantized)))
    print(track.name, len(levels), 'frames', 'peak',max(quantized), 'silent',quantized.count(0))
assert len(rows)==8
(DIST/'speech-envelope.mjs').write_text('// Generated from the actual English MP3 amplitude, not phoneme recognition.\nconst frames='+json.dumps(rows)+';\nexport function speechAmountAt(chapter,time){\n const row=frames[chapter];if(!row||!Number.isFinite(time)||time<0)return 0;\n const p=time*25,i=Math.floor(p),a=Number(row[i]||0),b=Number(row[i+1]||0);\n return (a+(b-a)*(p-i))/9;\n}\n',encoding='utf-8')
