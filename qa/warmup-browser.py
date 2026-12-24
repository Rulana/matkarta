"""Run against a fresh local HTTP server, never a pupil's browser."""
import json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
base = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3198/'
prep = ['rules-2510','rules-39','primes','factors','gcd','lcm']
plan = json.loads(Path('practice/plan.js').read_text().split('=',1)[1].strip().rstrip(';'))['items']
name_key = 'matkarta.fractions.equal.v1.name'
def url(l):
    return ('#preparation/'+prep[l['n']-1]+'/lesson' if not l['w'] else
            '#fractions/lesson/'+str(l['n']) if l['w']==1 else '#unit/'+l['id'])
def visit(path, selector):
    p.goto(base+path)
    p.locator(selector).first.wait_for()
def data():
    return p.evaluate('MKWarmStorage.load(MKWarmStorage.learner())')
def run(key):
    return data()['runs'][key]
def answer(key, right=True):
    t = run(key)['task']
    values = t['answer'][:]
    if not right: values[0] = (values[0]+1)%len(t['options']) if 'options' in t else values[0]+1
    p.evaluate("""values=>{
      const options = document.querySelectorAll('#warmContent [data-option]');
      if(options.length) options[values[0]].click();
      else document.querySelectorAll('#warmContent input').forEach((el,i)=>{
        el.value=values[i];el.dispatchEvent(new Event('input',{bubbles:true}));
      });
      document.querySelector('#warmContent button[type=submit]').click();
    }""",values)
def btn(cmd):
    p.locator('[data-wu='+cmd+']').click()
def overflow():
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),p.url
def error(err):
    errors.append(str(err))
    print('JS error',err.stack,flush=True)
def choose(name):
    p.locator('#warmProfile .profile').click()
    p.locator('#warmProfile dialog input').fill(name)
    p.locator('#warmProfile dialog [type=submit]').click()
def at_width(n):
    p.set_viewport_size(dict(width=n,height=840))
def profile(name, known):
    p.goto(base+'#home')
    p.evaluate("""([key,n,known])=>{
        localStorage.setItem(key,JSON.stringify(n));
        for(const id of known) localStorage.setItem('matkarta.course.v1.'+JSON.stringify([n,id]),
             JSON.stringify({mastered:true, last:{score:15}, legacy:{value:123}}));
    }""",[name_key,name,known])
def snapshot(name):
    if os.environ.get('WARM_CAPTURES'):
        p.wait_for_timeout(300)
        p.screenshot(path=os.environ['WARM_CAPTURES']+'/'+name+'.png',full_page=True)

def scenarios():
    profile('мария',['4.7','5.2','5.3'])
    key='5.5'
    at_width(375)
    visit('#unit/5.5', '#warmContent input')
    assert run(key)['list'][:2]==['5.3','4.7']
    p.locator('#warmContent [type=submit]').click()
    assert not data()['skills']
    answer(key)
    snapshot('pair')
    overflow()
    p.locator('#warmContent input').first.fill('33')
    before=run(key)
    p.reload()
    p.wait_for_selector('#warmContent input')
    assert run(key)==before
    choose('Кирилл')
    assert run(key)['index']==0 and not data()['skills']
    assert all('.' not in x for x in run(key)['list'])
    choose('  МАРИЯ  ')
    assert run(key)==before
    answer(key,False)
    assert run(key)['mode']=='assisted' and not data()['locked']
    assert run(key)['task']['expr']!=before['task']['expr']
    overflow()
    answer(key,False)
    assert run(key)['mode']=='rule' and not data()['locked']
    snapshot('rule')
    btn('retry')
    assert not p.locator('[data-wu=hint]').count()
    answer(key,False)
    assert run(key)['block']=='4.7' and key in data()['locked']
    snapshot('locked')
    visit('#unit/5.5/card','[data-wu=practice]')
    p.reload()
    btn('practice')
    p.frame_locator('#warmContent iframe').locator('#paper #check').wait_for()
    btn('return')
    answer(key,False)
    assert run(key)['block']=='4.7'
    btn('retry')
    answer(key)
    assert key not in data()['locked'] and run(key)['index']==2
    assert [a['mode'] for a in data()['skills']['4.7']['history']]==['first','assisted','independent','retest','retest']
    answer(key)
    p.locator('#rule-sheet .material').wait_for()
    visit('#unit/5.5','.wu-badge')
    assert p.evaluate('JSON.parse(localStorage.getItem(\'matkarta.course.v1.["мария","4.7"]\')).legacy.value')==123
    print('Critical gap, direct card, recovery, reload, profile isolation OK', flush=True)
    profile('борис',[])
    visit('#preparation/rules-2510/lesson','#warmContent input')
    for _ in range(2): answer('2.1',False)
    btn('retry')
    answer('2.1',False)
    assert run('2.1')['mode']=='optional'
    btn('next')
    btn('hint')
    answer('2.1')
    assert data()['skills']['div']['history'][0]['hint']
    answer('2.1')
    p.locator('#mk-prep .wu-badge').wait_for()
    p.locator('#mk-prep .profile').click()
    p.locator('#mk-prep dialog input').fill('Лена')
    p.locator('#mk-prep dialog [type=submit]').click()
    p.locator('#warmContent input').first.wait_for()
    assert run('2.1')['index']==0
    visit('practice/ravnye-chasti-i-doli.html','#warmContent h2')
    for _ in range(3):answer('3.1')
    p.locator('#paper').wait_for()
    p.locator('#profile').click()
    p.locator('dialog input').fill('Галя')
    p.locator('dialog [type=submit]').click()
    p.locator('#warmContent h2').wait_for()
    assert run('3.1')['index']==0
    visit('practice/course-trainer.html?unit=6.9','#warmContent h2')
    assert run('6.9')['index']==0
    print('Optional gap, hint, direct trainers and name change OK',flush=True)
    profile('катя',[])
    p.evaluate("""localStorage.setItem('matkarta.prepare.v1.["катя","primes"]','{"mastered":true}')""")
    visit('#preparation/factors/lesson','#warmContent h2')
    for _ in range(2):answer('2.4',False)
    btn('retry')
    answer('2.4',False)
    btn('practice')
    p.frame_locator('#warmContent iframe').locator('#mk-prep .board').wait_for()
    btn('return')
    answer('2.4')
    assert run('2.4')['index']==1
    print('Preparation recovery OK',flush=True)

def coverage():
    profile('проверка',[])
    for j,l in enumerate(plan):
        at_width([320,390,768,1280][j%4])
        path=url(l)
        visit(path,'#warmContent h2')
        for n in range(3):
            overflow()
            assert run(l['id'])['index']==n,(l,n)
            answer(l['id'])
        p.locator('.wu-badge:visible').wait_for()
        sel='#mk-prep' if not l['w'] else '#unit-shell'
        card=p.locator(sel+' .lesson-card.secondary').get_attribute('href')
        trainer=p.locator(sel+' .lesson-card.primary').get_attribute('href')
        visit(card, '#mk-prep article.material' if not l['w'] else '#rule-sheet article.material')
        if l['id']=='2.1':
            p.wait_for_function("document.querySelector('#mk-prep').shadowRoot.querySelector('img.sheet').naturalWidth>0")
        if not l['w']:
            visit(trainer,'#mk-prep .board')
            p.locator('#mk-prep [data-do=hint]').click()
        else:
            visit(trainer, '#paper')
            p.locator('#hint').click()
            assert p.locator('#paper').inner_text().strip()
        print(l['id'], 'OK',flush=True)
    assert len(data()['runs'])==37
    at_width(1024)
    visit('#preparation/mix','#mk-prep .board')
    visit('practice/miks-doli-i-smeshannye-chisla.html','#paper #check')
    for k in ['mix2','mix3','mix4','mix5','start']:
        visit('practice/course-trainer.html?unit='+k, '#paper #check')
    print('All course lessons, mixes and diagnostics OK',flush=True)

if __name__=='__main__':
    errors=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
        p=browser.new_page()
        p.set_default_timeout(5000)
        p.on('pageerror',error)
        try:
            scenarios()
            coverage()
            assert not errors,errors
        except Exception:
            print(p.url, p.locator('body').inner_text()[:750])
            snapshot('failure')
            raise
        finally:
            browser.close()
