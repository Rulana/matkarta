"""Локальная озвучка. Сохраняет отдельные звуковые дорожки для каждого шага."""
from pathlib import Path
import sys,hashlib,wave
root=Path(__file__).parent
def read(n):
    rows=[line.split('|') for line in (root/f'{n}.txt').read_text().splitlines() if line.strip() and not line.startswith('#')]
    assert all(len(s)==6 for s in rows)
    return rows
def path_for(root,n,k):return root/f'{n}-{k+1:02}.wav'
if __name__=='__main__':
    import torch,numpy as np
    torch.set_num_threads(3)
    v=Path(sys.argv[2]);v.mkdir(exist_ok=True,parents=True)
    model=torch.package.PackageImporter(sys.argv[1]).load_pickle("tts_models","model")
    for n in sys.argv[3:]:
        for k,r in enumerate(read(n)):
            p=path_for(v,n,k)
            if p.exists():continue
            s=r[-1].replace('В каждом ряду','В каждом ряд+у').replace('рядов','ряд+ов').replace('Рядов','Ряд+ов').replace('поделим','под+елим').replace('Снесли','Снесл+и')
            torch.manual_seed(73+int(n)*100+k)
            t=model.apply_tts(text=s,speaker='xenia',sample_rate=24000,put_accent=True,put_yo=True).numpy()
            # Trim exterior silence, never intra-sentence pauses.
            active=np.where(abs(t)>.002)[0]; t=t[max(active[0]-2200,0):active[-1]+3100]
            print(n,k+1,round(len(t)/24000,2),s[:22],flush=True)
            with wave.open(str(p),'w') as f:
                f.setparams((1,2,24000,0,'NONE',''))
                f.writeframes((t*28000/max(abs(t))).astype('<i2').tobytes())
