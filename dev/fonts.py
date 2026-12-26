"""게임에 나오는 글자만 담아 글꼴을 줄인다"""
import glob,os,subprocess
t=set(map(chr,range(32,127)))|set('·…—–“”‘’「」×°→←↑↓⋮▾ㄱㄴㄷㄹ')
for f in glob.glob('src/*')+glob.glob('pwa/*'):t|=set(open(f,encoding='utf8').read())
t={c for c in t if ord(c)>=32};open('/tmp/g.txt','w',encoding='utf8').write(''.join(sorted(t)))
B='fonts/full/';F={'song':B+'expo-google-fonts-song-myung-0.4.2/package/400Regular/SongMyung_400Regular.ttf','pen':B+'expo-google-fonts-nanum-pen-script-0.4.0/package/400Regular/NanumPenScript_400Regular.ttf'}
for w,n in((400,'400Regular'),(500,'500Medium'),(700,'700Bold')):F[f'plex{w}']=B+f'expo-google-fonts-ibm-plex-sans-kr-0.4.1/package/{n}/IBMPlexSansKR_{n}.ttf'
os.makedirs('dist/fonts',exist_ok=True)
for k,p in F.items():subprocess.run(['pyftsubset',p,'--text-file=/tmp/g.txt','--flavor=woff2','--layout-features=kern,tnum',f'--output-file=dist/fonts/{k}.woff2'],check=True);print(k,os.path.getsize(f'dist/fonts/{k}.woff2'))
for a,b in(('song-myung-0.4.2','SongMyung'),('nanum-pen-script-0.4.0','NanumPenScript'),('ibm-plex-sans-kr-0.4.1','IBMPlexSansKR')):open(f'dist/fonts/OFL-{b}.txt','w').write(open(B+f'expo-google-fonts-{a}/package/LICENSE_FONT').read())
