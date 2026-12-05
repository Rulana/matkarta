#!/usr/bin/env python3
"""Read ACTUAL encoded MP4s, sample frames at the generated word-level timestamps."""
import io,json,subprocess
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageChops

out=Path('qa/video-motion');out.mkdir(parents=True,exist_ok=True)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
interest={
 6:[(4,'q0','Частное'),(5,'r1','Произведение'),(6,'r2','Вычитание')],
 7:[(4,'bring2','Снос шестёрки'),(5,'q1','Вторая цифра'),(8,'q1','Ноль в частном')],
 8:[(2,'q0','Частное'),(3,'r2','Остаток'),(9,'r4','Остаток в два шага')],
 9:[(4,'bring2','Снос шестёрки'),(5,'q1','Вторая цифра'),(10,'q1','Ноль в частном')]
}

def video_frame(path,t):
 c=['ffmpeg','-hide_banner','-loglevel','error','-ss',str(round(t,3)),'-i',str(path),'-frames:v','1','-f','image2pipe','-vcodec','mjpeg','pipe:1']
 data=subprocess.run(c,check=True,capture_output=True).stdout
 return Image.open(io.BytesIO(data)).convert('RGB')

def frac_changed(a,b):
 h=ImageChops.difference(a,b).convert('L').histogram()
 return round(sum(h[17:])/(a.width*a.height),5)

report=[]
for num in range(6,10):
 video=Path(f'lesson-{num}-video.mp4')
 probes=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(video)],text=True))
 streams=probes['streams'];audio=[s for s in streams if s['codec_type']=='audio'];visual=[s for s in streams if s['codec_type']=='video']
 assert audio and visual and (visual[0]['width'],visual[0]['height'])==(1280,720)
 scenes=json.loads(Path(f'qa/timelines/lesson-{num}-events.json').read_text(encoding='utf-8'))
 assert len(scenes)>7
 durations=[s['duration'] for s in scenes]
 total=float(probes['format']['duration'])
 assert abs(sum(durations)-total)<1.9,(num,sum(durations),total)
 contact=Image.new('RGB',(3*440+4*9,3*262+4*13),'#edf2ef');pen=ImageDraw.Draw(contact)
 tests=[]
 for i,(scene_no,tag,name) in enumerate(interest[num]):
  ev=next((x for x in scenes[scene_no-1]['events'] if x['tag']==tag),None)
  assert ev is not None,(num,scene_no,tag)
  base=sum(durations[:scene_no-1])
  start=base+ev['start']
  times=[max(.1,start-.25),start+ev['duration']*.5,start+ev['duration']+.34]
  crops=[]
  for j,t in enumerate(times):
   picture=video_frame(video,t).crop((536,250,1192,572))
   crops.append(picture)
   small=picture.resize((420,205),Image.Resampling.LANCZOS)
   x=10+j*449;y=10+i*275
   contact.paste(small,(x,y+30))
   pen.text((x+4,y+2),f'{name}   {t:.2f} с',font=font,fill='#193b44')
  motion=[frac_changed(crops[z],crops[z+1]) for z in range(2)]
  assert max(motion)>.00025,(num,scene_no,tag,motion)
  tests.append({'scene':scene_no,'tag':tag,'name':name,'speech_anchor':ev['anchor'],'word_time':ev.get('word_time',ev['start']),'video_time':round(start,3),'motion':motion})
 image=out/f'lesson-{num}-actual-frames.jpg';contact.save(image,quality=91)
 report.append({'lesson':num,'duration':round(total,1),'video':visual[0]['codec_name'],'audio':audio[0]['codec_name'],'sampled_motion':tests})
 print('VERIFIED',num,'duration',round(total,1),'motion events',tests,flush=True)
(out/'audit.json').write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding='utf-8')