#!/usr/bin/env python3
"""Inspect frames from the actual published lesson MP4 files, not renderer previews."""
import json, subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageChops, ImageStat

durs={
 6:[12.0,10.7,11.7,12.4,9.4,11.8,10.3,13.6],
 7:[11.5,14.0,10.4,9.9,12.8,10.6,14.0,12.7,12.3],
 8:[11.7,12.1,9.2,11.4,12.1,12.3,13.6,12.5,13.7],
 9:[12.5,10.6,9.2,12.4,10.5,12.4,11.9,11.5,10.8,17.1,14.3],
}
select={
 6:[(4,"Частное"),(5,"Произведение"),(6,"Вычитание")],
 7:[(4,"Сносим шестёрку"),(5,"Вторая цифра частного"),(8,"Ноль в частном")],
 8:[(2,"Подбор частного"),(3,"Вычитание"),(9,"Остаток в два шага")],
 9:[(4,"Сносим шестёрку"),(5,"Новая цифра частного"),(10,"Ноль в частном")],
}
offsets=(0.45,1.36,2.06,3.35)
out=Path("qa/video-motion");out.mkdir(parents=True,exist_ok=True)
font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",19)
report=[]
def frame_at(mp4,t):
 command=["ffmpeg","-hide_banner","-loglevel","error","-ss",str(round(t,3)),"-i",str(mp4),"-frames:v","1","-f","image2pipe","-vcodec","mjpeg","pipe:1"]
 p=subprocess.run(command,capture_output=True,check=True)
 import io
 return Image.open(io.BytesIO(p.stdout)).convert("RGB")

def fraction_changed(a,b):
 diff=ImageChops.difference(a,b).convert("L")
 hist=diff.histogram()
 return round(sum(hist[18:])/(a.width*a.height),5)

for no in [6,7,8,9]:
 mp4=Path(f"lesson-{no}-video.mp4")
 assert mp4.exists(),mp4
 probe=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(mp4)],text=True))
 audio=[s for s in probe["streams"] if s["codec_type"]=="audio"]
 video=[s for s in probe["streams"] if s["codec_type"]=="video"]
 assert audio and video,(no,"missing media stream")
 w,h=int(video[0]["width"]),int(video[0]["height"])
 assert (w,h)==(1280,720),((w,h),no)
 lengths=durs[no]
 total=round(float(probe["format"]["duration"]),2)
 sheet=Image.new("RGB",(4*420+5*10,3*250+4*14),"#edf2ef")
 pen=ImageDraw.Draw(sheet)
 samples=[]
 for row,(i,label) in enumerate(select[no]):
  start=sum(lengths[:i-1])
  crops=[]
  for j,off in enumerate(offsets):
   t=start+off
   raw=frame_at(mp4,t)
   cr=raw.crop((536,250,1192,572))
   crops.append(cr)
   small=cr.resize((420,205),Image.Resampling.LANCZOS)
   x=10+j*430; y=10+row*254
   sheet.paste(small,(x,y+27))
   pen.text((x+5,y+3),f"Шаг {i}, +{off:.2f} сек.",font=font,fill="#193b44")
  changed=[fraction_changed(crops[z],crops[z+1]) for z in range(len(crops)-1)]
  samples.append({"step":i,"name":label,"scene_start_estimated":round(start,2),"frame_timestamps":[round(start+x,2) for x in offsets],"changed_fraction_per_interval":changed})
 path=out/f"lesson-{no}-actual-frames.jpg"
 sheet.save(path,quality=88,optimize=True)
 report.append({"lesson":no,"duration_s":total,"audio_codec":audio[0]["codec_name"],"video_codec":video[0]["codec_name"],"selected_scenes":samples,"contact_sheet":str(path)})
 print("AUDITED",no,total,"seconds",[(x["step"],x["changed_fraction_per_interval"]) for x in samples],flush=True)
(out/"audit.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
