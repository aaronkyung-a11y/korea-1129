import json,subprocess,sys,os
from concurrent.futures import ThreadPoolExecutor
def api(u):return json.loads(subprocess.run(['curl','-s','-m','60',u],capture_output=True).stdout)
def dl(u,p):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    if not(os.path.exists(p) and os.path.getsize(p)>500):subprocess.run(['curl','-s','-m','300','-o',p,u])
    return p
def tex(k,res='2k'):
    f=api(f'https://api.polyhaven.com/files/{k}');o={}
    for m,a in [('Diffuse','diff'),('diffuse','diff'),('nor_gl','nor'),('Displacement','disp'),('Rough','rough'),('AO','ao')]:
        if m in f:
            r=f[m].get(res) or f[m]['1k'];u=(r.get('jpg') or r.get('png'))['url'];o[a]=dl(u,f'tex/{k}/{a}'+os.path.splitext(u)[1])
    return o
def model(k,res='1k'):
    f=api(f'https://api.polyhaven.com/files/{k}')['gltf'][res]['gltf'];d=f'mdl/{k}/'
    J=[(f['url'],d+k+'.gltf')]+[(v['url'],d+n) for n,v in f['include'].items()]
    with ThreadPoolExecutor(8) as e:list(e.map(lambda a:dl(*a),J))
    return d+k+'.gltf'
if __name__=='__main__':
    for k in sys.argv[2:]:print(k,(tex if sys.argv[1]=='t' else model)(k))
