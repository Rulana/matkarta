#!/usr/bin/env python3
"""МатКарта. Схемы деления, версия для обновлённых уроков."""
from __future__ import annotations
import argparse, asyncio, difflib, json, math, os, re, subprocess, sys, textwrap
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
6:dict(title='Первый шаг деления уголком',subtitle='Подбираем · умножаем · вычитаем'),
7:dict(title='Сносим следующую цифру',subtitle='Деление в несколько шагов без остатка'),
8:dict(title='Деление уголком с остатком',subtitle='Остаток всегда меньше делителя'),
9:dict(title='Деление на двузначное число',subtitle='Подбираем цифры частного и проверяем')}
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

def action_progress(events,tag,t):
 if t is None:return 1.
 for e in events:
  if e['tag']==tag:return ease((t-e['start'])/e['duration'])
 return 1.

def draw_frame(no,sc,idx,total,out,previous=None,events=(),at=None):
 image=Image.new('RGB',(W,H),C['bg']);d=ImageDraw.Draw(image)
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
 highlight=sc['highlight']
 focus=action_progress(events,'focus',at)
 if any(e['tag']=='firstDigit' for e in events) and focus==0:
  highlight=highlight[:1]
  focus=action_progress(events,'firstDigit',at)
 for j,part in enumerate(sc['caption'].split(';')):
  f=fonts(29,True)
  while f.getlength(part)>374:f=fonts(f.size-1,True)
  d.text((109,425+43*j),part,font=f,fill=C['blue'])
 rounded(d,(536,250,1192,572),'#FAFCFC','#D9E7E4',r=20,width=2)
 a,dv=sc['a'],sc['d'];astr=str(a);n=len(astr)
 unitx=835;space=62;topy=282
 xpos=lambda k:unitx-(n-1-k)*space
 same=bool(previous and (sc['a'],sc['d'])==(previous['a'],previous['d']))
 prevq=previous['quot'] if same else ''
 prev_rows={row:(str(num),k) for num,k,row in previous['lines']} if same else {}
 active=astr.find(str(highlight)) if highlight else -1
 if active>=0 and focus>.01:
  last=active+len(str(highlight))-1
  d.rounded_rectangle((xpos(active)-27,topy-7,xpos(last)+31,topy+56),radius=12,
      fill=mix_color('#FAFCFC','#D9F0EA',focus),outline='#5EABA5',width=2)
 for k,ch in enumerate(astr):
  highlighted=active<=k<active+len(str(highlight)) if active>=0 else False
  color=mix_color(C['ink'],C['teal'],focus) if highlighted else C['ink']
  d.text((xpos(k)-20,topy),ch,font=fonts(43,True),fill=color)
 splitx=unitx+36
 d.line((splitx,topy-9,splitx,topy+87),fill=C['ink'],width=4)
 if sc.get('accent') in ['d','q']:
  y=topy-4 if sc['accent']=='d' else topy+58
  rounded(d,(splitx+19,y,splitx+72,y+52),'#FFF0CC','#EDAE47',10)
 d.text((splitx+25,topy),str(dv),font=fonts(39,True),fill=C['ink'])
 d.line((splitx+6,topy+52,splitx+200,topy+52),fill=C['ink'],width=3)
 # The quotient NEVER enters the divisor area. New digits rise only 9 pixels
 # from underneath the bar, and fade directly into their correct cell.
 for i,ch in enumerate(sc['quot']):
  fresh=i>=len(prevq) or prevq[i:i+1]!=ch
  p=action_progress(events,'q'+str(i),at) if fresh else 1.
  if p<.01:continue
  qx=splitx+27+i*61;qy=topy+61+round((1-p)*9)
  color=C['gold'] if ch=='0' else C['teal']
  if ch=='0':
   d.rounded_rectangle((qx-3,topy+58,qx+45,topy+109),radius=10,
                       fill=mix_color('#FAFCFC','#FFF2D9',p))
  d.text((qx,qy),ch,font=fonts(42,True),fill=mix_color('#FAFCFC',color,p))
 posy={1:350,2:407,3:462,4:514}
 def draw_row(num,k,row,progress=1.0,show_minus=True,color=None):
  num=str(num); y=posy[row]
  base=color or (C['blue'] if row in (1,3) else C['ink'])
  for m,ch in enumerate(num):
   pct=clamp((progress-m*.12)/(1.0-m*.12)) if len(num)>1 else progress
   if pct<=.01:continue
   d.text((xpos(k-len(num)+1+m)-17,y+round((1-pct)*5)),ch,font=fonts(34,True),
          fill=mix_color('#FAFCFC',base,pct))
  if row in (1,3) and show_minus and progress>.58:
   x0=xpos(k-len(num)+1)-27; x1=xpos(k)+26
   d.line((x0,y+42,x1,y+42),fill=C['muted'],width=2)
   d.text((x0-32,y+4),'−',font=fonts(24,True),fill=C['red'])
 for number,k,row in sc['lines']:
  number=str(number);old=prev_rows.get(row)
  if old==(number,k):
   draw_row(number,k,row);continue
  has_bring=any(e['tag']=='bring'+str(row) for e in events)
  if has_bring:
   # Keep the older remainder in position, then COPY the final dividend digit
   # down the same column at the spoken verb «сносим».
   if old:
    draw_row(old[0],old[1],row,show_minus=False)
   else:
    prefix=number[:-1]
    if prefix:
     p=action_progress(events,'p'+str(row),at)
     draw_row(prefix,k-1,row,p,show_minus=False)
   p=action_progress(events,'bring'+str(row),at)
   if p>.01:
    ch=number[-1];tx=xpos(k)-17
    y=round(topy+(posy[row]-topy)*p)
    d.rounded_rectangle((tx-8,y-4,tx+42,y+45),radius=9,
                        outline=C['gold'],width=3)
    d.text((tx,y),ch,font=fonts(34,True),fill=mix_color('#FAFCFC',C['teal'],p))
  else:
   p=action_progress(events,'r'+str(row),at)
   if p>.01:draw_row(number,k,row,p)
 # Show a final equality only after the mathematical actions have finished.
 last=max((e['start']+e['duration'] for e in events),default=0)
 answer_visible=at is None or at>max(last+.5,1.1)
 bottom=f'{a} : {dv}'
 if sc['answer'] and answer_visible:
  q,r=divmod(a,dv)
  bottom += f' = {q}' + (f' (ост. {r})' if r else '')
 d.text((91,603),bottom,font=fonts(26,True),fill=C['ink'])
 if sc['answer'] and answer_visible:
  d.text((640,599),f'{dv} × {q} + {r} = {a}' if r else f'{dv} × {q} = {a}',font=fonts(28,True),fill=C['teal'])
 d.line((88,647,1190,647),fill=C['border'],width=2)
 d.text((88,661),'ПОДБЕРИ   ·   УМНОЖЬ   ·   ВЫЧТИ'+('   ·   СНЕСИ' if no!=6 else ''),font=fonts(15,True),fill=C['muted'])
 return image
