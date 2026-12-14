"""Уроки 4 и 5. Сцены в 4.txt и 5.txt. Координаты вместо отдельных картинок."""
from PIL import Image,ImageDraw
from division import fonts, rounded, mix_color, ease
INK='#26213F'
PURPLE='#49318C'
YELLOW='#F5CA45'
PALE='#EEE9FC'
SOFT='#645D7D'
BG='#F8F7F3'

def frame(n,r,index,count,t):
    board,title,text,focus,_,_=r
    duo=True
    expr,rows,carry=(board+'::').split(':')[:3]
    top,bot=expr.split('x')
    a,b=int(top),int(bot)
    assert 10<=b<100 and (b%10!=0)==duo
    keys={k.split('@')[0]:float(k.split('@')[-1]) if '@' in k else 0 for k in focus.split()}
    im=Image.new('RGB',(1280,720),BG)
    d=ImageDraw.Draw(im)
    def label(x,y,s,size,col=INK,w=500,anchor='mm',bold=True):
        f=fonts(size,bold)
        while f.getlength(s)>w: f=fonts(f.size-1,bold)
        d.text((x,y),s,fill=col,font=f,anchor=anchor)
    def appear(key):
        return ease((t-keys[key])/.23) if key in keys and keys[key] else 1
    rounded(d,(54,38,76,60),YELLOW,r=7)
    label(90,49,'МатКарта',23,PURPLE,250,'lm')
    label(53,111,'Умножение на двузначное число' if n==5 else 'Двузначное на двузначное',45,INK,967,'lm')
    rounded(d,(1044,66,1225,123),PURPLE,r=28)
    label(1134,94,'Урок '+str(n),26,'#FFFFFF')
    rounded(d,(50,162,665,651),'#FFFFFF','#E6E1EE',r=30,width=2)
    rounded(d,(691,162,1230,651),'#FFFFFF','#E6E1EE',r=30,width=2)
    width=5 if duo else 4
    gap=80
    x=lambda k:584-gap*k
    ya,yb=(249,317) if duo else (289,365)
    yp=414 if duo else 485
    yq=485
    yz=590
    ybar=353 if duo else 412
    for k in range(width):
        d.line((x(k)-40,197,x(k)-40,617 if duo else 526),fill='#F2F0F7',width=2)
    def digits(s,key,y):
        for k,ch in enumerate(s[::-1]):
            pos=key+str(k)
            p=appear(pos)
            if pos in keys:
                fill=PALE if key in 'ab' or (len(rows.split(','))==3 and key in 'pq') else '#FFEA9A'
                rounded(d,(x(k)-31,y-30,x(k)+31,y+30),fill,r=12)
            else:fill='#FFFFFF'
            if p>0:label(x(k),y-2+(1-p)*5,ch,50,mix_color(fill,PURPLE if pos in keys else INK,p))
    digits(top,'a',ya)
    digits(bot,'b',yb)
    label(x(len(top)-1)-83,yb,'×',45,SOFT)
    d.line((x(width-1)-40,ybar,x(0)+40,ybar),fill=INK,width=4)
    vals=rows.split(',') if rows else []
    expected=[a*(b%10),a*(b//10)*10,a*b] if duo else [a*b]
    for j,s in enumerate(vals):
        assert str(expected[j]).endswith(s),(s,expected)
        digits(s,'pqz'[j],[yp,yq,yz][j])
    if duo:
        if vals:label(131,yp,'× '+bot[1],26,SOFT,122)
        if len(vals)>1:
            label(131,yq,'× '+bot[0]+'0',26,SOFT,122)
            if len(vals)>2:
                label(208,yq,'+',37,SOFT)
                d.line((x(4)-40,533,x(0)+40,533),fill=INK,width=4)
                label(131,yz,'Сумма',24,SOFT,130)
    if carry:
        add=carry.startswith('+')
        pos='t2' if add else 'c1'
        p=appear(pos)
        cx=x(2 if add else 1)
        cy=367 if add else ya-49
        if p>0:
            d.ellipse((cx-17,cy-17,cx+17,cy+17),fill=mix_color('#FFFFFF',YELLOW,p))
            label(cx,cy,carry[-1],23,mix_color('#FFFFFF',INK,p))
    label(961,260,title,33,PURPLE,484)
    chunks=text.split(';')
    eq=chunks[0]
    left,op,right=eq.partition(' = ')
    if '=' in keys and op:
        if t<keys['=']:eq=left+' = ?'
    label(961,385,eq,49,INK,473)
    if len(chunks)>1 and ('=' not in keys or t>=keys['=']):
        for j,part in enumerate(chunks[1:]):
            label(961,524-24*(len(chunks)-2)+j*49,part,32,PURPLE,471)
    rounded(d,(54,677,1226,686),'#E5E0EC',r=4)
    rounded(d,(54,677,54+1172*(index+1)/count,686),PURPLE,r=4)
    return im
