#!/usr/bin/env python3
"""Deterministic infographic Russian long-division lessons 6–9, narrated by ru-RU-SvetlanaNeural.
Usage: python tools/render_lessons.py --outdir . --lessons 6,7,8,9
For local visual QA: python tools/render_lessons.py --dry-run --outdir /tmp/video-preview
Voice requires a working edge-tts (learning preview only; commercial voice license to be obtained).
"""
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
6:{'title':'Первый шаг деления уголком','subtitle':'Подбираем · умножаем · вычитаем','scenes':[
 scene(24,6,'Зачем нужен уголок?', 'Двадцать четыре разделить на шесть можно и в уме. Но мы научимся записывать этот пример уголком. Так нам будет легче делить большие числа.'),
 scene(24,6,'Записываем пример', 'Слева записано делимое: двадцать четыре. Справа от черты — делитель шесть. Частное появится под делителем.'),
 scene(24,6,'С какой цифры начинаем?', 'Смотрим на первую цифру. Два меньше шести, поэтому берём обе цифры — двадцать четыре.',highlight='24'),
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

# Explicit animations anchored to the beginning of a spoken WORD, measured from
# the actual audio generated by Edge TTS. Indices below are zero-based scene IDs.
# Types: q0/q1 = a new quotient digit; r1..r4 = a complete calculation row;
# p2 = the intermediate remainder (before a bring-down); bring2 = a digit
# copied down from the original dividend; focus = highlight the active group.
# A third tuple value is an intentional delay (seconds) from the spoken anchor.
EVENT_CUES={
 6:{
  2:[('firstDigit','первую цифру'),('focus','берём обе цифры')],
  3:[('q0','На четыре')],
  4:[('r1','Записываем произведение')],
  5:[('r2','равно нулю')],
  7:[('q0','Получится восемь'),('r1','Получится восемь',.65),('r2','Получится восемь',1.25)],
 },
 7:{
  1:[('focus','начинаем с пятёрки'),('q0','записываем справа')],
  2:[('r1','Записываем четыре'),('r2','равно одному')],
  3:[('focus','сносим следующую цифру'),('bring2','сносим следующую цифру')],
  4:[('q1','Записываем вторую цифру')],
  5:[('r3','Записываем шестнадцать'),('r4','Получаем ноль')],
  6:[('q0','пишем два'),('r1','Восемь минус восемь'),('bring2','Сносим последнюю цифру')],
  7:[('q1','цифра частного — ноль'),('r3','Получается двадцать',.2),('r4','Получается двадцать',.75)],
 },
 8:{
  1:[('focus','выбираем семь'),('q0','выбираем семь')],
  2:[('r1','Записываем двадцать восемь'),('r2','равно одному')],
  4:[('q0','это слишком много')],
  5:[('r1','вычитаем шестьдесят четыре'),('r2','Получаем три')],
  6:[('q0','— два'),('r1','остаётся один',-.55),('r2','остаётся один')],
  7:[('bring2','Сносим последнюю цифру'),('q1','снова два'),('r3','Дважды шесть — двенадцать')],
  8:[('r4','равно двум')],
 },
 9:{
  1:[('focus','берём первые две цифры')],
  2:[('q0','Пишем один'),('r1','Один умножить на двенадцать')],
  3:[('p2','Остаётся три'),('bring2','Сносим следующую цифру')],
  4:[('q1','Записываем три')],
  5:[('r3','Три умножить на двенадцать'),('r4','получаем ноль')],
  6:[('focus','берём всё число')],
  7:[('r1','равно двумстам шестнадцати'),('q0','Выбираем девять')],
  8:[('r2','— девятнадцать')],
  9:[('q0','— два'),('r1','остаётся два',.05),('p2','остаётся два',.55),
     ('bring2','Сносим ноль'),('q1','записываем ноль')],
  10:[('r3','пятистам'),('r4','остаётся двадцать')],
 },
}

TOKEN_PATTERN=re.compile(r'[а-яёa-z0-9]+',re.I)
def tokens(text):
 return [(m.group().lower().replace('ё','е'),m.start()) for m in TOKEN_PATTERN.finditer(text)]

def aligned_word_times(speech,bounds):
 """Map exact Russian script word indices to timings of the generated MP3.

 Fail if metadata cannot be aligned: an estimated position is NOT voice sync.
 """
 written=tokens(speech)
 spoken=[]
 for b in bounds:
  parts=tokens(b.get('text',''))
  for word,_ in parts:
   spoken.append((word,float(b['offset'])/10_000_000))
 if len(spoken)<max(5,int(len(written)*.65)):
  raise ValueError(f'TTS word timings absent: script={len(written)} spoken={len(spoken)}')
 matcher=difflib.SequenceMatcher(a=[a for a,_ in written],b=[b for b,_ in spoken],autojunk=False)
 index={}
 for m in matcher.get_matching_blocks():
  for k in range(m.size):index[m.a+k]=spoken[m.b+k][1]
 if len(index)<int(len(written)*.86):
  raise ValueError(f'TTS timing alignment too weak: {len(index)}/{len(written)} words')
 return written,index

def cue_time(speech,written,times,anchor):
 pos=speech.lower().replace('ё','е').find(anchor.lower().replace('ё','е'))
 if pos<0:raise ValueError(f'No spoken cue {anchor!r} in: {speech!r}')
 index=next((i for i,(_,at) in enumerate(written) if at>=pos),None)
 if index is None or index not in times:
  raise ValueError(f'No audio word time for cue {anchor!r}')
 return times[index]

def make_events(no,index,sc,previous,bounds,duration,dry_run=False):
 specs=EVENT_CUES.get(no,{}).get(index,[])
 if dry_run:
  written=tokens(sc['speech']);times={i:.38+i*.36 for i in range(len(written))}
 else:
  written,times=aligned_word_times(sc['speech'],bounds)
 items=[]
 for raw in specs:
  tag,anchor=raw[:2];delta=raw[2] if len(raw)>2 else 0
  where=cue_time(sc['speech'],written,times,anchor)
  kind='bring' if tag.startswith('bring') else 'row' if tag.startswith('r') else 'partial' if tag.startswith('p') else 'quot' if tag.startswith('q') else 'focus'
  dur={'bring':.85,'row':.72,'partial':.55,'quot':.55,'focus':.50}[kind]
  t=max(.05,where+delta)
  if t+dur>duration-.28:raise ValueError(f'Action too late: lesson {no}, scene {index+1}, {tag} at {t:.2f} duration {duration:.2f}')
  items.append(dict(tag=tag,kind=kind,start=round(t,3),duration=dur,anchor=anchor,word_time=round(where,3)))
 items.sort(key=lambda e:e['start'])
 tags=[x['tag'] for x in items]
 same=bool(previous and (sc['a'],sc['d'])==(previous['a'],previous['d']))
 old_q=previous['quot'] if same else ''
 old_rows={row:(num,k) for num,k,row in previous['lines']} if same else {}
 for i,ch in enumerate(sc['quot']):
  if i>=len(old_q) or old_q[i]!=ch:
   if 'q'+str(i) not in tags:raise ValueError(f'Missing quotient animation: lesson {no} scene {index+1}, digit {i}')
 for num,k,row in sc['lines']:
  if old_rows.get(row)!=(num,k) and not any(tag in tags for tag in ('r'+str(row),'bring'+str(row))):
   raise ValueError(f'Missing row animation lesson {no} scene {index+1}, row {row}')
 if sc['highlight'] and 'focus' not in tags:raise ValueError(f'Missing highlight cue lesson {no} scene {index+1}')
 return items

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
 if highlight:
  d.text((109,483),'Смотрим на '+highlight,font=fonts(20,True),fill=C['blue'])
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
 if sc['caption'] and answer_visible:
  d.text((670,611),sc['caption'],font=fonts(21,True),fill=C['teal'])
 d.line((88,647,1190,647),fill=C['border'],width=2)
 d.text((88,661),'ПОДБЕРИ   ·   УМНОЖЬ   ·   ВЫЧТИ   ·   СНЕСИ',font=fonts(15,True),fill=C['muted'])
 image.save(out,quality=87 if str(out).endswith('.jpg') else None)

def ffprobe_duration(path):
 x=subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',str(path)],text=True)
 return float(x.strip())

def cmd(args):
 p=subprocess.run(args,text=True,capture_output=True)
 if p.returncode:raise RuntimeError('command failed: '+' '.join(str(v) for v in args[:8])+'\n'+p.stderr[-2500:])

async def speak(text,destination,metadata):
 """Save the MP3 and exact word boundaries FROM THE SAME audio stream."""
 import edge_tts
 for k in range(12):
  try:
   marks=[]
   with destination.open('wb') as audio:
    async for chunk in edge_tts.Communicate(text,'ru-RU-SvetlanaNeural',rate='-6%',boundary='WordBoundary').stream():
     if chunk['type']=='audio':audio.write(chunk['data'])
     elif chunk['type']=='WordBoundary':
      marks.append(dict(text=chunk['text'],offset=chunk['offset'],duration=chunk.get('duration',0)))
   if destination.stat().st_size>1000 and marks:
    metadata.write_text(json.dumps(marks,ensure_ascii=False),encoding='utf-8')
    await asyncio.sleep(1.2)  # prevent short bursts of voice-service requests
    return
   raise RuntimeError(f'Audio or word timing metadata empty: bytes={destination.stat().st_size} words={len(marks)}')
  except Exception as exc:
   destination.unlink(missing_ok=True)
   if k==11:raise
   pause=min(5+3*k,38)
   print('  Voice connection retry',k+1,'after',pause,'seconds:',str(exc)[:155],flush=True)
   await asyncio.sleep(pause)

async def run(outdir,lesson_ids,dry_run):
 outdir=Path(outdir);outdir.mkdir(parents=True,exist_ok=True)
 timeline_dir=outdir/'qa'/'timelines'
 if not dry_run:timeline_dir.mkdir(parents=True,exist_ok=True)
 for no in lesson_ids:
  data=LESSONS[no];clips=[];records=[]
  temp=outdir/f'.lesson-{no}-parts';temp.mkdir(exist_ok=True)
  for i,s in enumerate(data['scenes']):
   prev=data['scenes'][i-1] if i else None
   audio=temp/f'{i:02d}.mp3';meta=temp/f'{i:02d}.words.json';clip=temp/f'{i:02d}.mp4'
   if dry_run:
    dur=30.0;events=make_events(no,i,s,prev,[],dur,dry_run=True)
    for tag,t in [('initial',0),('moving',events[0]['start']+.25 if events else .5),('final',None)]:
     draw_frame(no,s,i,len(data['scenes']),temp/f'{i:02d}-{tag}.png',previous=prev,events=events,at=t)
    print('DRY-OK',no,'scene',i+1,len(events),'events',flush=True)
    continue
   if not audio.exists() or audio.stat().st_size<1000 or not meta.exists():
    await speak(s['speech'],audio,meta)
   duration=ffprobe_duration(audio)+.45
   bounds=json.loads(meta.read_text(encoding='utf-8'))
   events=make_events(no,i,s,prev,bounds,duration)
   records.append(dict(scene=i+1,cue=s['cue'],duration=round(duration,2),events=events))
   if not clip.exists():
    frames=temp/f'frames-{i:02d}';frames.mkdir(exist_ok=True)
    fps=12;cnt=math.ceil(duration*fps)
    cached={}
    for j in range(cnt):
     at=j/fps
     current=tuple((e['tag'],int(at>=e['start']+e['duration'])) for e in events)
     moving=any(e['start']<=at<e['start']+e['duration'] for e in events)
     last=max((e['start']+e['duration'] for e in events),default=0)
     finish=int(at>max(last+.5,1.1))
     key=None if moving else (current,finish)
     target=frames/f'{j:05d}.jpg'
     if key is not None and key in cached:
      os.link(cached[key],target)
     else:
      draw_frame(no,s,i,len(data['scenes']),target,previous=prev,events=events,at=at)
      if key is not None:cached[key]=target
    cmd(['ffmpeg','-hide_banner','-nostdin','-v','error','-y',
         '-framerate',str(fps),'-i',str(frames/'%05d.jpg'),'-i',str(audio),
         '-map','0:v','-map','1:a','-af','aresample=48000,apad=pad_dur=0.5',
         '-t',str(duration),'-r','24','-c:v','libx264','-preset','veryfast','-crf','20',
         '-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart',str(clip)])
   clips.append(clip)
   print('  scene',i+1,'/',len(data['scenes']),round(duration,1),'sec',
         'timed',[(e['tag'],e['start'],e['anchor']) for e in events],flush=True)
  if not dry_run:
   (timeline_dir/f'lesson-{no}-events.json').write_text(
       json.dumps(records,ensure_ascii=False,indent=2),encoding='utf-8')
   manifest=temp/'list.txt'
   manifest.write_text(''.join(f"file '{p.resolve()}'\n" for p in clips),encoding='utf-8')
   final=outdir/f'lesson-{no}-video.mp4'
   cmd(['ffmpeg','-hide_banner','-nostdin','-v','error','-y','-f','concat',
        '-safe','0','-i',str(manifest),'-c','copy','-movflags','+faststart',str(final)])
   duration=ffprobe_duration(final)
   assert final.stat().st_size>150000
   print('FINISHED',no,'duration',round(duration,1),'size',final.stat().st_size,'path',final,flush=True)

def main():
 p=argparse.ArgumentParser();p.add_argument('--outdir',default='.');p.add_argument('--lessons',default='6,7,8,9');p.add_argument('--dry-run',action='store_true');args=p.parse_args()
 validate();asyncio.run(run(args.outdir,[int(x) for x in args.lessons.split(',')],args.dry_run))
if __name__=='__main__':main()