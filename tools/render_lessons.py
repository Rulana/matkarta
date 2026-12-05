#!/usr/bin/env python3
"""Deterministic infographic Russian long-division lessons 6–9, narrated by ru-RU-SvetlanaNeural.
Usage: python tools/render_lessons.py --outdir . --lessons 6,7,8,9
For local visual QA: python tools/render_lessons.py --dry-run --outdir /tmp/video-preview
Voice requires a working edge-tts (learning preview only; commercial voice license to be obtained).
"""
from __future__ import annotations
import argparse, asyncio, json, math, os, re, subprocess, sys, textwrap
from functools import lru_cache
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

W,H=1280,720
C={'bg':'#F5F7F2','ink':'#233B45','muted':'#5E7680','teal':'#23858A','blue':'#35789C','gold':'#EBB66B','card':'#FFFFFF','pale':'#E3F0EC','border':'#D7E4DF','red':'#B8664E'}
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; BOLD='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

# line tuples: (text, right-end-index of dividend digit, row-index 1–4)
def line(v,k,row): return [str(v),int(k),int(row)]

def scene(a,d,cue,speech,quot='',lines=None,answer=False,highlight=None,caption=''):
    assert 10<=int(a)<=999 and 2<=int(d)<=99
    s=dict(a=int(a),d=int(d),cue=cue,speech=speech,quot=str(quot),lines=lines or [],answer=answer,highlight=highlight,caption=caption)
    assert int(a)//int(d) in range(0,100)
    if answer: assert str(a//d)==str(quot)
    for number,index,row in s['lines']:
        assert 1<=row<=4 and index<len(str(a)) and index-len(str(number))+1>=0,(a,d,number,index,row)
    return s

LESSONS={
6:{'title':'Первый шаг деления уголком','subtitle':'Подбираем · умножаем · вычитаем','scenes':[
 scene(24,6,'Зачем нужен уголок?', 'Двадцать четыре разделить на шесть можно и в уме. Но мы научимся записывать этот пример уголком. Так нам будет легче делить большие числа.'),
 scene(24,6,'Записываем пример', 'Слева записано делимое: двадцать четыре. Справа от черты — делитель шесть. Частное появится под делителем.'),
 scene(24,6,'С какой цифры начинаем?', 'Первая цифра числа двадцать четыре — два. Она меньше шести. Значит, для деления берём обе цифры, число двадцать четыре.',highlight='24'),
 scene(24,6,'Находим частное', 'Шесть умножить на какое число получится двадцать четыре? На четыре. Записываем четвёрку под делителем. Это частное.',quot='4'),
 scene(24,6,'Умножаем', 'Проверяем: шесть умножить на четыре равно двадцать четыре. Записываем произведение двадцать четыре точно под делимым.',quot='4',lines=[line('24',1,1)]),
 scene(24,6,'Вычитаем', 'Теперь вычитаем. Двадцать четыре минус двадцать четыре равно нулю. Все цифры делимого использованы, поэтому вычисление закончено.',quot='4',lines=[line('24',1,1),line('0',1,2)]),
 scene(24,6,'Три действия', 'Запомни порядок: подбери цифру частного, умножь, вычти. В нашем примере остаток ноль, а частное четыре.',quot='4',lines=[line('24',1,1),line('0',1,2)],answer=True),
 scene(56,7,'Попробуй самостоятельно', 'А теперь попробуй: пятьдесят шесть разделить на семь. Какую цифру запишешь в частном? Получится восемь. В тренажёре тебя ждут пятнадцать заданий.',quot='8',lines=[line('56',1,1),line('0',1,2)],answer=True)
]},
7:{'title':'Сносим следующую цифру','subtitle':'Деление в несколько шагов без остатка','scenes':[
 scene(56,4,'Зачем нужен второй шаг?', 'Попробуем пятьдесят шесть разделить на четыре. Здесь одной цифры частного недостаточно. Придётся повторить деление два раза.'),
 scene(56,4,'Начинаем с первой цифры', 'Пять больше четырёх. Поэтому начинаем с пятёрки. Четыре помещается в пяти один раз. Первую цифру частного — один — записываем справа.',quot='1',highlight='5'),
 scene(56,4,'Умножаем и вычитаем', 'Один умножить на четыре равно четырём. Записываем четыре под пятёркой. Пять минус четыре равно одному.',quot='1',lines=[line('4',0,1),line('1',0,2)]),
 scene(56,4,'Сносим следующую цифру', 'Сейчас самое важное: сносим следующую цифру делимого, шесть. Рядом с оставшейся единицей получаем шестнадцать.',quot='1',lines=[line('4',0,1),line('16',1,2)],highlight='6'),
 scene(56,4,'Делим ещё раз', 'Шестнадцать разделить на четыре равно четырём. Записываем вторую цифру частного — четыре. Теперь частное состоит из двух цифр: четырнадцать.',quot='14',lines=[line('4',0,1),line('16',1,2)]),
 scene(56,4,'Проверяем второй шаг', 'Четыре умножить на четыре равно шестнадцати. Записываем шестнадцать под шестнадцатью и вычитаем. Получаем ноль.',quot='14',lines=[line('4',0,1),line('16',1,2),line('16',1,3),line('0',1,4)],answer=True),
 scene(80,4,'А если после сноса ноль?', 'Рассмотрим восемьдесят разделить на четыре. Восемь делим на четыре: пишем два. Восемь минус восемь равно нулю. Сносим последнюю цифру — ноль.',quot='2',lines=[line('8',0,1),line('0',1,2)]),
 scene(80,4,'Ноль в частном обязателен', 'Ноль меньше четырёх. Значит, следующая цифра частного — ноль. Не пропускаем её! Получается двадцать, а не два.',quot='20',lines=[line('8',0,1),line('0',1,2),line('0',1,3),line('0',1,4)],answer=True),
 scene(84,3,'Твой ход', 'Попробуй сам: восемьдесят четыре разделить на три. Сначала делим восемь, потом сносим четыре. В тренажёре ты закрепишь этот алгоритм.',quot='',lines=[])
]},
8:{'title':'Деление уголком с остатком','subtitle':'Остаток всегда меньше делителя','scenes':[
 scene(29,4,'А если не делится нацело?', 'Двадцать девять разделить на четыре. Таблица умножения не даёт точного ответа. Но уголок поможет найти частное и остаток.'),
 scene(29,4,'Подбираем цифру частного', 'Четыре умножить на семь равно двадцать восемь. А четыре умножить на восемь уже тридцать два: это слишком много. Значит, выбираем семь.',quot='7',highlight='29'),
 scene(29,4,'Вычитаем', 'Записываем двадцать восемь под двадцатью девятью. Вычитаем: двадцать девять минус двадцать восемь равно одному.',quot='7',lines=[line('28',1,1),line('1',1,2)]),
 scene(29,4,'Проверяем остаток', 'Единица меньше делителя четыре. Больше цифр у делимого нет. Деление закончено: частное семь, остаток один.',quot='7',lines=[line('28',1,1),line('1',1,2)],answer=True,caption='29 = 4 × 7 + 1'),
 scene(67,8,'Ещё один пример', 'Шестьдесят семь разделить на восемь. Восемь умножить на восемь — шестьдесят четыре. Девятка уже дала бы семьдесят два, это слишком много.',quot='8'),
 scene(67,8,'Снова остаток', 'Из шестидесяти семи вычитаем шестьдесят четыре. Получаем три. Три меньше восьми. Частное восемь, остаток три.',quot='8',lines=[line('64',1,1),line('3',1,2)],answer=True,caption='67 = 8 × 8 + 3'),
 scene(134,6,'Остаток в двух шагах', 'А теперь сто тридцать четыре разделить на шесть. Первую цифру один взять нельзя. Начинаем с тринадцати: тринадцать разделить на шесть — два, остаётся один.',quot='2',lines=[line('12',1,1),line('1',1,2)]),
 scene(134,6,'Сносим четвёрку', 'Сносим последнюю цифру четыре. Получаем четырнадцать. Делим на шесть: снова два. Дважды шесть — двенадцать.',quot='22',lines=[line('12',1,1),line('14',2,2),line('12',2,3)]),
 scene(134,6,'Проверка', 'Четырнадцать минус двенадцать равно двум. Два меньше шести, значит, это правильный остаток. Сто тридцать четыре разделить на шесть — двадцать два, остаток два.',quot='22',lines=[line('12',1,1),line('14',2,2),line('12',2,3),line('2',2,4)],answer=True,caption='134 = 6 × 22 + 2')
]},
9:{'title':'Деление на двузначное число','subtitle':'Подбираем цифры частного и проверяем','scenes':[
 scene(156,12,'Что изменилось?', 'Мы уже умеем делить уголком на однозначное число. Теперь делитель состоит из двух цифр. Например, сто пятьдесят шесть разделить на двенадцать.'),
 scene(156,12,'С чего начинаем?', 'Сначала смотрим на цифру один. Она меньше двенадцати. Поэтому берём первые две цифры делимого, пятнадцать.',highlight='15'),
 scene(156,12,'Первая цифра частного', 'В пятнадцати число двенадцать помещается один раз. Пишем один. Один умножить на двенадцать — двенадцать.',quot='1',lines=[line('12',1,1)]),
 scene(156,12,'Вычитаем и сносим', 'Из пятнадцати вычитаем двенадцать. Остаётся три. Сносим следующую цифру, шесть. Получается тридцать шесть.',quot='1',lines=[line('12',1,1),line('36',2,2)]),
 scene(156,12,'Вторая цифра частного', 'Тридцать шесть разделить на двенадцать — три. Записываем три рядом с единицей. Частное — тринадцать.',quot='13',lines=[line('12',1,1),line('36',2,2)]),
 scene(156,12,'Проверяем', 'Три умножить на двенадцать равно тридцати шести. Вычитаем и получаем ноль. Значит, сто пятьдесят шесть разделить на двенадцать равно тринадцати.',quot='13',lines=[line('12',1,1),line('36',2,2),line('36',2,3),line('0',2,4)],answer=True),
 scene(235,24,'Если частное однозначное', 'Двести тридцать пять разделить на двадцать четыре. Первые две цифры, двадцать три, меньше двадцати четырёх. Поэтому берём всё число.',highlight='235'),
 scene(235,24,'Подбираем ближайшее произведение', 'Двадцать четыре умножить на девять равно двумстам шестнадцати. На десять было бы двести сорок, слишком много. Выбираем девять.',quot='9',lines=[line('216',2,1)]),
 scene(235,24,'Остаток', 'Двести тридцать пять минус двести шестнадцать — девятнадцать. Девятнадцать меньше двадцати четырёх. Это остаток.',quot='9',lines=[line('216',2,1),line('19',2,2)],answer=True,caption='235 = 24 × 9 + 19'),
 scene(520,25,'Ноль в частном', 'Пятьсот двадцать разделить на двадцать пять. Пятьдесят два делим на двадцать пять — два, остаётся два. Сносим ноль, получаем двадцать. Двадцать меньше делителя, значит, в частном записываем ноль.',quot='20',lines=[line('50',1,1),line('20',2,2)],caption='520 = 25 × 20 + 20'),
 scene(520,25,'Последняя проверка', 'Двадцать пять умножить на двадцать равно пятистам. От пятисот двадцати остаётся двадцать. Остаток меньше делителя. Теперь можешь переходить к тренажёру.',quot='20',lines=[line('50',1,1),line('20',2,2),line('0',2,3),line('20',2,4)],answer=True,caption='520 = 25 × 20 + 20')
]}
}

def validate():
 for no,lesson in LESSONS.items():
  for i,s in enumerate(lesson['scenes']):
   a,d=s['a'],s['d'];q,r=divmod(a,d)
   assert q>=0 and 0<=r<d
   if s['answer']: assert s['quot']==str(q)
   assert len(s['lines'])<=4
   assert s['speech'] and len(s['speech'])>35
  print('lesson',no,'scenes',len(lesson['scenes']),'sample',[str(x['a'])+'÷'+str(x['d']) for x in lesson['scenes'][:2]])

@lru_cache(maxsize=24)
def fonts(sz,bold=False): return ImageFont.truetype(BOLD if bold else FONT,sz)
def rounded(d,rect,fill,outline=None,r=22,width=1): d.rounded_rectangle(rect,radius=r,fill=fill,outline=outline,width=width)

def wrap_pixels(s, font, max_width):
 """Wrap mathematical cues by actual glyph width to avoid card overflow."""
 words=s.split();out=[];cur=''
 for word in words:
  candidate=(cur+' '+word).strip()
  if font.getlength(candidate)>max_width and cur:out.append(cur);cur=word
  else:cur=candidate
 if cur:out.append(cur)
 return out

def clamp(v, low=0.0, high=1.0): return min(high,max(low,v))
def ease(v):
 v=clamp(v)
 return 1-(1-v)**3

def mix_color(src, dst, t):
 """Fade a digit in without changing its final color."""
 a=tuple(int(src.lstrip('#')[i:i+2],16) for i in (0,2,4))
 b=tuple(int(dst.lstrip('#')[i:i+2],16) for i in (0,2,4))
 return '#'+''.join(f'{round(x+(y-x)*t):02x}' for x,y in zip(a,b))

def make_animation_plan(sc, previous):
 """Find the exact new quotient digits and calculation rows for this spoken step."""
 same=bool(previous and (sc['a'],sc['d'])==(previous['a'],previous['d']))
 prev_q=previous['quot'] if same else ''
 prior_lines={row:(text,index) for text,index,row in previous['lines']} if same else {}
 newq={i for i,ch in enumerate(sc['quot']) if i>=len(prev_q) or (prev_q[i:i+1]!=ch)}
 changes={}
 last_digit=str(sc['a'])[-1]
 for number,end,row in sc['lines']:
  old=prior_lines.get(row)
  if old==(number,end):continue
  # In a bring-down step, move a COPY of the last dividend digit down to the
  # same units column, keeping the dividend visible in the original row.
  bring=(row==2 and 'снос' in (sc['cue']+' '+sc['speech']).lower()
         and number.endswith(last_digit)
         and (old is None or (number[:-1],end-1)==old))
  changes[row]='bring' if bring else 'write'
 return {'newq':newq,'rows':changes,'prior_lines':prior_lines}

def draw_frame(no,sc,idx,total,out,motion=None,previous=None):
 image=Image.new('RGB',(W,H),C['bg']);d=ImageDraw.Draw(image)
 # Topographic subtle geometric decoration
 d.ellipse((1115,-110,1370,145),fill='#E2EFEC')
 d.ellipse((-140,530,155,825),fill='#E9F0EA')
 rounded(d,(42,32,1238,688),C['card'],'#E0EAE5',r=27,width=2)
 d.text((88,69),'МАТКАРТА',font=fonts(24,True),fill=C['teal'])
 d.text((1125,73),f'УРОК {no:02d}',font=fonts(21,True),fill=C['muted'])
 d.line((88,116,1190,116),fill=C['border'],width=2)
 name=LESSONS[no]
 d.text((88,146),name['title'],font=fonts(35,True),fill=C['ink'])
 d.text((91,195),name['subtitle'],font=fonts(20),fill=C['muted'])
 rounded(d,(84,250,506,569),'#ECF4F1',r=19)
 d.text((110,273),f'ШАГ {idx+1:02d} / {total:02d}',font=fonts(17,True),fill=C['teal'])
 for j,part in enumerate(wrap_pixels(sc['cue'],fonts(27,True),367)):
  d.text((109,323+42*j),part,font=fonts(27,True),fill=C['ink'])
 if sc['highlight']:
  d.text((109,483),'Смотрим на '+sc['highlight'],font=fonts(20,True),fill=C['blue'])
 rounded(d,(536,250,1192,572),'#FAFCFC','#D9E7E4',r=20,width=2)
 # Mathematical division corner, top row and quotient
 a,dv=sc['a'],sc['d'];astr=str(a);n=len(astr)
 unitx=835;space=62; topy=282
 xpos=lambda k:unitx-(n-1-k)*space
 # A soft bracket follows the ACTIVE group of digits, not every equal digit.
 if sc['highlight']:
  begin=astr.find(str(sc['highlight']))
  if begin>=0:
   last=begin+len(str(sc['highlight']))-1
   d.rounded_rectangle((xpos(begin)-27,topy-7,xpos(last)+31,topy+56),
                       radius=12,fill='#D9F0EA',outline='#5EABA5',width=2)
 for k,ch in enumerate(astr):
  color=C['teal'] if sc['highlight'] and astr.find(str(sc['highlight']))<=k<astr.find(str(sc['highlight']))+len(str(sc['highlight'])) else C['ink']
  d.text((xpos(k)-20,topy),ch,font=fonts(43,True),fill=color)
 splitx=unitx+36
 d.line((splitx,topy-9,splitx,topy+87),fill=C['ink'],width=4)
 # quotient horizontal underline to the right of divide bar
 d.text((splitx+25,topy),str(dv),font=fonts(39,True),fill=C['ink'])
 d.line((splitx+6,topy+52,splitx+200,topy+52),fill=C['ink'],width=3)
 plan=make_animation_plan(sc,previous) if motion is not None else None
 progress=ease(motion) if motion is not None else 1.0
 for i,ch in enumerate(sc['quot']):
  incoming=bool(plan and i in plan['newq'])
  # A newly selected quotient digit physically DESCENDS beneath the divider.
  offset=round((1-progress)*62) if incoming else 0
  background='#FAFCFC'
  color=C['gold'] if ch=='0' else C['teal']
  if incoming: color=mix_color(background,color,progress)
  if ch=='0' and (not incoming or progress>.35):
   d.rounded_rectangle((splitx+24+i*61,topy+58,splitx+72+i*61,topy+109),
                       radius=10,fill='#FFF2D9')
  d.text((splitx+27+i*61,topy+61-offset),ch,font=fonts(42,True),fill=color)
 # Pull the lower subtraction row upward: keep the final zero INSIDE the card.
 posy={1:350,2:407,3:462,4:514}
 for j,(number,k,row) in enumerate(sc['lines']):
  y=posy[row]
  kind=plan['rows'].get(row) if plan else None
  previous_line=plan['prior_lines'].get(row) if plan else None
  for m,ch in enumerate(number):
   p=k-len(number)+1+m
   is_new=bool(kind)
   # The new units digit is brought DOWN from the dividend to the
   # intermediate number; older remainder digits remain anchored in place.
   if kind=='bring' and m==len(number)-1:
    source_y=topy
    text_y=round(source_y+(y-source_y)*progress)
    text_x=xpos(p)-17
    d.rounded_rectangle((text_x-8,text_y-4,text_x+42,text_y+45),
                        radius=9,outline=C['gold'],width=3)
    color=mix_color(C['muted'],C['teal'],progress)
    d.text((text_x,text_y),ch,font=fonts(34,True),fill=color)
    continue
   if kind=='bring' and m<len(number)-1:
    is_new=not (previous_line and previous_line==(number[:-1],k-1))
   shift=round(34*(1-progress)) if is_new else 0
   color=C['blue'] if row in (1,3) else C['ink']
   if is_new:color=mix_color('#FAFCFC',color,progress)
   d.text((xpos(p)-17,y-shift),ch,font=fonts(34,True),fill=color)
  if row in (1,3):
   x0=xpos(k-len(number)+1)-27; x1=xpos(k)+26
   # Show the subtraction stroke only after the product has reached its row.
   if not kind or progress>.60:
    d.line((x0,y+42,x1,y+42),fill=C['muted'],width=2)
    d.text((x0-32,y+4),'−',font=fonts(24,True),fill=C['red'])
 bottom=f'{a} : {dv}'
 if sc['answer']:
  q,r=divmod(a,dv)
  bottom += f' = {q}' + (f' (ост. {r})' if r else '')
 d.text((91,603),bottom,font=fonts(26,True),fill=C['ink'])
 if sc['caption']:
  d.text((670,611),sc['caption'],font=fonts(21,True),fill=C['teal'])
 d.line((88,647,1190,647),fill=C['border'],width=2)
 d.text((88,661),'ПОДБЕРИ   ·   УМНОЖЬ   ·   ВЫЧТИ   ·   СНЕСИ',font=fonts(15,True),fill=C['muted'])
 image.save(out,optimize=not str(out).endswith('.jpg'), quality=90 if str(out).endswith('.jpg') else None)

def ffprobe_duration(path):
 x=subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',str(path)],text=True)
 return float(x.strip())

def cmd(args):
 p=subprocess.run(args,text=True,capture_output=True)
 if p.returncode:raise RuntimeError('command failed: '+' '.join(str(v) for v in args[:8])+'\n'+p.stderr[-2500:])

async def speak(text,destination):
 import edge_tts
 for k in range(2):
  try:
   await edge_tts.Communicate(text,'ru-RU-SvetlanaNeural',rate='-6%').save(str(destination))
   if destination.stat().st_size>1000:return
   raise RuntimeError('no audio data')
  except Exception:
   if k==1:raise
   await asyncio.sleep(4)

async def run(outdir,lesson_ids,dry_run):
 outdir=Path(outdir);outdir.mkdir(parents=True,exist_ok=True)
 for no in lesson_ids:
  data=LESSONS[no]; clips=[]
  temp=outdir/f'.lesson-{no}-parts';temp.mkdir(exist_ok=True)
  for i,s in enumerate(data['scenes']):
   pic=temp/f'{i:02d}.png';draw_frame(no,s,i,len(data['scenes']),pic)
   prev=data['scenes'][i-1] if i else None
   if dry_run:
    # Animation QA: save start/middle/finish for each scene, without speech.
    for phase,suffix in [(0,'initial'),(.5,'moving'),(1,'final')]:
     draw_frame(no,s,i,len(data['scenes']),temp/f'{i:02d}-{suffix}.png',motion=phase,previous=prev)
    continue
   audio=temp/f'{i:02d}.mp3'; clip=temp/f'{i:02d}.mp4'
   if not audio.exists() or audio.stat().st_size<1000: await speak(s['speech'],audio)
   dur=ffprobe_duration(audio)+0.4
   if not clip.exists():
    # The mathematical motion starts after a short spoken introduction.
    # Only a brief motion burst is rendered at 12fps; the remainder is a
    # crisp, static worked state. This avoids retiming the spoken narration.
    lead=1.10;fps=12;frames=20;move=frames/fps
    assert dur>lead+move+1,(no,i,dur)
    seq=temp/f'motion-{i:02d}';seq.mkdir(exist_ok=True)
    base=temp/f'{i:02d}-before.png'
    draw_frame(no,s,i,len(data['scenes']),base,motion=0,previous=prev)
    for j in range(frames):
     draw_frame(no,s,i,len(data['scenes']),seq/f'{j:03d}.jpg',
                motion=j/(frames-1),previous=prev)
    still=round(dur-lead-move,3)
    filters=("[0:v]fps=24,format=yuv420p,setsar=1[v0];"
             "[1:v]fps=24,format=yuv420p,setsar=1[v1];"
             "[2:v]fps=24,format=yuv420p,setsar=1[v2];"
             "[v0][v1][v2]concat=n=3:v=1:a=0[v]")
    cmd(['ffmpeg','-hide_banner','-nostdin','-v','error','-y',
         '-loop','1','-framerate','24','-t',str(lead),'-i',str(base),
         '-framerate',str(fps),'-i',str(seq/'%03d.jpg'),
         '-loop','1','-framerate','24','-t',str(still),'-i',str(pic),
         '-i',str(audio),'-filter_complex',filters,'-map','[v]','-map','3:a',
         '-af','aresample=48000,apad=pad_dur=0.6','-t',str(dur),
         '-c:v','libx264','-preset','veryfast','-crf','20',
         '-pix_fmt','yuv420p','-c:a','aac','-b:a','128k',
         '-movflags','+faststart',str(clip)])
   clips.append(clip)
   print('  scene',i+1,'/',len(data['scenes']),round(dur,1),'sec',flush=True)
  if not dry_run:
   concat=temp/'list.txt';concat.write_text(''.join(f"file '{p.resolve()}'\n" for p in clips),encoding='utf-8')
   final=outdir/f'lesson-{no}-video.mp4'
   cmd(['ffmpeg','-hide_banner','-nostdin','-v','error','-y','-f','concat','-safe','0','-i',str(concat),'-c','copy','-movflags','+faststart',str(final)])
   duration=ffprobe_duration(final)
   assert final.stat().st_size>150000
   print('FINISHED',no,'duration',round(duration,1),'size',final.stat().st_size,'path',final,flush=True)
  else:
   print('DRY-OK',no,'frames',len(data['scenes']),flush=True)

def main():
 p=argparse.ArgumentParser();p.add_argument('--outdir',default='.');p.add_argument('--lessons',default='6,7,8,9');p.add_argument('--dry-run',action='store_true');args=p.parse_args()
 validate();asyncio.run(run(args.outdir,[int(x) for x in args.lessons.split(',')],args.dry_run))
if __name__=='__main__':main()