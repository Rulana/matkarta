"""Generate 1280x720 H.264 + AAC files. Render only changing frames, keep static maths still."""
import subprocess,sys,os,wave,io,json,re
from pathlib import Path
from PIL import Image,ImageDraw
from speech import read,path_for
from division import fonts,wrap_pixels,rounded,scene,draw_frame,mix_color,clamp,ease
ink='#203452';blue='#427DE0';teal='#158F89';orange='#DE834C';muted='#596F89'
cols=[orange,blue,teal,'#8272C2','#497786']
fps=24
titles=['','Таблица умножения','Умножение в столбик','Перенос десятков','Умножаем на десятки','Умножение на двузначное число']
def label(d,xy,s,size,col=ink,w=550,b=True,anchor='mm'):
 f=fonts(size,b)
 while f.getlength(s)>w:f=fonts(f.size-1,b)
 d.text(xy,s,font=f,fill=col,anchor=anchor)
def mult(n,r,old,idx,total,t):
 expr,title,lines,focus,_,_=r
 a=expr.split(':');prev=old[0].split(':') if old else ['']
 im=Image.new('RGB',(1280,720),'#FEF6EF' if n==1 else '#F7F9F6');d=ImageDraw.Draw(im)
 d.ellipse((1115,-110,1370,145),fill='#E2EFEC')
 d.ellipse((-130,540,160,832),fill='#EAF0FB')
 label(d,(65,47),'АДАПТИВНАЯ МАТЕМАТИКА   ·   '+('ТАБЛИЦА' if n==1 else 'УМНОЖЕНИЕ'),18,teal,650,True,'lm')
 label(d,(65,108),titles[n],44,ink,970,True,'lm')
 rounded(d,(1063,72,1212,125),'#FFEDD9',r=26)
 label(d,(1137,99),f'УРОК {n:02}',21,'#985626',130)
 d.line((62,155,1218,155),fill='#DCE4E3',width=2)
 for x,w in [(64,613),(702,512)]:
  rounded(d,(x,192,x+w,651),'white','#E5EBEC',r=28,width=2)
 if a[0]=='end':
  label(d,(372,385),'15 из 15',90,teal)
  label(d,(372,480),'Тренажёр',40,ink)
 elif n==1 and idx==11:
  label(d,(372,418),'8 × 7 = ?',84,ink,490)
  lines='Подумай несколько секунд'
 elif n==1:
  m,l=map(int,a[0].split('x'));gap=min(55,525//l,378//m)
  split=int(a[1]) if len(a)>1 else l
  for i in range(m):
   for j in range(l):
    x=370+(j-l/2)*gap;y=425+(i-m/2)*gap
    p=ease((t-i*.024-j*.015)/.36)
    c=blue if j<split else orange
    if a[0]!=prev[0]:c=mix_color('#F8FBFF',c,p)
    elif j>=split:c=mix_color(blue,c,p)
    rounded(d,(x+3,y+3,x+gap-3,y+gap-3),c,r=9)
    if j>=split and l==10 and p>.5:
     for e in [1,-1]:d.line((x+10,y+gap/2+(gap/2-10)*e,x+gap-10,y+gap/2-(gap/2-10)*e),'white',5)
 else:
  top,bot=a[0].split('x');duo=n==5
  sz=49 if duo else 67;gap=83 if duo else 92
  rows=a[1].split(',') if len(a)>1 else []
  oldrows=prev[1].split(',') if prev[0]==a[0] and len(prev)>1 else []
  carry=a[2] if len(a)>2 else ''
  w=5 if duo else (4 if n==4 else len(top))
  x0=396+(w-1)*gap/2
  x=lambda i:x0-gap*i
  for k in range(w):
   if str(k) in focus and 'c' not in focus:rounded(d,(x(k)-gap*.43,248,x(k)+gap*.43,620),['#FFF1E6','#ECF3FF','#E4F6F1','#F1ECFC','#EBF2F1'][k],r=15)
   label(d,(x(k),225),['единицы','десятки','сотни','тысячи','дес. тыс.'][k],15,muted,gap-4)
  def digits(text,y,row=-1):
   for k,ch in enumerate(text[::-1]):
    p=1
    if row>=0 and not (row<len(oldrows) and oldrows[row][::-1][k:k+1]==ch):
     p=ease((t-.05-.12*k-.17*row)/.36)
    if p>0:label(d,(x(k),y+(1-p)*9),ch,sz,mix_color('#FFFFFF',cols[k] if row>=0 or text==top else ink,p))
  digits(top,320 if duo else 338);digits(bot,382 if duo else 431)
  label(d,(x(w-1)-74,382 if duo else 431),'×',44,muted)
  y1=417 if duo else 493;d.line((x(w-1)-99,y1,x0+44,y1),muted,3)
  if duo:
   label(d,(x(w-1)-44,526),'+',37,muted)
   d.line((x(w-1)-99,562,x0+44,562),muted,3)
   label(d,(124,482),'× '+bot[1],19,orange,65)
   label(d,(124,537),'× '+bot[0]+'0',19,blue,65)
  for j,part in enumerate(rows):digits(part,[482,537,604][j] if duo else 558,j)
  if carry:
   k=2 if carry.startswith('+') or n==4 else 1
   yc=440 if carry.startswith('+') else (268 if duo else 275)
   xc=x(k)
   d.ellipse((xc-18,yc-18,xc+18,yc+18),fill='#FFE5AE' if focus.startswith('c') else '#FFF1CC',outline='#E7A949',width=2)
   label(d,(xc,yc),carry[-1],22,'#954F16')
   if not carry.startswith('+'):label(d,(xc-72,yc),'перенос',17,'#954F16',94)
 parts=wrap_pixels(title,fonts(30,True),465)
 for j,part in enumerate(parts):label(d,(958,263+38*j),part,30,teal,469)
 lines=lines.split(';')
 for j,s in enumerate(lines):
  size=46 if len(lines)<4 else 30
  y=463+(j-(len(lines)-1)/2)*(62 if len(lines)>3 else 82)
  label(d,(958,y),s,size,blue if j==len(lines)-1 and len(lines)>1 else ink,448)
 if n==3 and idx==13:label(d,(394,616),'1 × 3 + 2 = 5',27,blue)
 rounded(d,(67,682,1215,689),'#DDE5E6',r=3)
 rounded(d,(67,682,67+1148*(idx+1)/total,689),blue,r=3)
 return im
def division(r):
 stmt,title,caption,accent,_,_=r;done=stmt.endswith('!')
 vals=stmt.rstrip('!').split(':')+['','']
 a,b=map(int,vals[0].split('/'));q=vals[1]
 n=len(str(a));p=n-len(str(a//b))
 rows=[(v,p if j==0 or (j==1 and len(vals[2].split(','))==2 and len(str(int(v)))==len(v) and v==str(int(str(a)[:p+1])%b)) else n-1,j+1) for j,v in enumerate(vals[2].split(',')) if v]
 if len(str(a//b))==2 and len(rows)>1 and ((a,b)==(80,4) or rows[1][0]!=str(int(str(a)[:p+1])%b)):rows[1]=(rows[1][0],n-1,2)
 sc=scene(a,b,title,r[-1],q,rows,done,accent if accent.isdigit() else None,caption)
 sc['accent']=accent
 return sc
def frame(n,r,old,i,count,t):
 if n<6:return mult(n,r,old,i,count,t)
 sc=division(r);prev=division(old) if old else None
 if n==9 and i==17:sc['answer']=False
 if prev and prev['a']!=sc['a']:prev=None
 ev=[]
 def event(tag,start):ev.append(dict(tag=tag,start=start,duration=.48))
 for j in range(len(sc['quot'])):
  if not prev or len(prev['quot'])<=j:event('q'+str(j),.25)
 for v,k,j in sc['lines']:
  past=prev['lines'][j-1] if prev and len(prev['lines'])>=j else None
  if past and past==[v,k,j]:continue
  if j==2 and k==len(str(sc['a']))-1 and len(str(sc['a']//sc['d']))==2 and sc['highlight']:
   event('bring2',.22)
  else:event('r'+str(j),.25+len(ev)*.54)
 # Time changes on the lesson 7 board to the short spoken instructions.
 if n==7:
  starts={
    ('56/4:1','q0'):1.48,
    ('56/4:1:4','r1'):2.55,
    ('56/4:1:4,1','r2'):1.16,
    ('56/4:14:4,16,16','r3'):2.12,
    ('56/4:14:4,16,16,0!','r4'):1.28,
    ('80/4:2:8','r1'):.94,
    ('80/4:2:8,0','bring2'):2.34,
    ('80/4:20:8,0','q1'):.43,
    ('80/4:20:8,0,0','r3'):.87,
    ('80/4:20:8,0,0,0!','r4'):1.23,
    ('84/3:2:6','r1'):.99,
    ('84/3:2:6,2','r2'):1.20,
    ('84/3:28:6,24','q1'):.7
  }
  for e in ev:e['start']=starts.get((r[0],e['tag']),e['start'])
 return draw_frame(n,sc,i,count,None,prev,ev,t)
def run(n,voice,out):
 rows=read(n)
 tmp=voice/f'all{n}.wav';info=[];work=voice/f'pics{n}';work.mkdir(exist_ok=True)
 with wave.open(str(tmp),'w') as w:
  w.setparams((1,2,24000,0,'NONE',''))
  for i,r in enumerate(rows):
   with wave.open(str(path_for(voice,n,i)),'r') as a:
    assert a.getparams()[:3]==(1,2,24000)
    pcm=a.readframes(a.getnframes())
   pause=float(r[-2]);dur=round((len(pcm)/48000+pause)*fps)
   info.append([i+1,w.tell()/24000,dur/fps, r[0],r[1],r[2],r[-1]])
   w.writeframes(pcm.ljust(dur*2000,b'\0'))
 (out/'tools'/'revision'/f'{n}.json').write_text(json.dumps(info,ensure_ascii=False,indent=2))
 cmd=['ffmpeg','-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',str(fps),'-i','-','-i',str(tmp),'-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-threads','3','-crf','19','-g','96','-c:a','aac','-b:a','88k','-movflags','+faststart',str(out/f'lesson-{n}-video.mp4')]
 proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
 for i,r in enumerate(rows):
  num=round(info[i][2]*fps);b=None
  for j in range(num):
   if j<=int((1.45 if n<6 else 3.25)*fps) and j%2==0:
    im=frame(n,r,rows[i-1] if i else None,i,len(rows),j/fps)
    buf=io.BytesIO();im.save(buf,format='JPEG',quality=96,subsampling=0);b=buf.getvalue()
   proc.stdin.write(b)
  (work/f'{i+1}.jpg').write_bytes(b)
 proc.stdin.close();assert proc.wait()==0
 print('video',n,round(info[-1][1]+info[-1][2],2),flush=True)
if __name__=='__main__':
 for n in sys.argv[3:]:run(int(n),Path(sys.argv[1]),Path(sys.argv[2]))
