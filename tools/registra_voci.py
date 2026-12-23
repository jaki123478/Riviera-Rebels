# Registra tutte le battute del gioco con voci neurali realistiche e le impacchetta in src/assets/voci.
# uso: python -I registra_voci.py provino <cartella>          una battuta per personaggio, per ascoltare le voci
#      python -I registra_voci.py tutto <cartella> [0/2]      tutto il copione (tools/voci/copione.json); riprende da dove era rimasto
#      python -I registra_voci.py pacco <cartella>            unisce le registrazioni in voci.bin + indice.json
# motore: Supertonic 3 (OpenRAIL-M), controllo delle parole: Whisper. Le voci sono sintetiche: non imitano nessuna persona reale.
import sys,os,json,re,hashlib,subprocess,unicodedata
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
QUI=os.path.dirname(os.path.abspath(__file__));RADICE=os.path.dirname(QUI);FF=os.environ.get('FFMPEG','ffmpeg')
# ogni personaggio: miscela delle voci base, altezza in semitoni (cambia anche il timbro), ritmo
CAST={
 'Tu':({'M1':.6,'M4':.4},0,1.06),'Lei':({'F1':.55,'F4':.45},0,1.07),
 'Vera':({'F5':.75,'F3':.25},-.6,.99),'Nico':({'M4':.7,'M1':.3},1.2,1.14),'Alma':({'F3':.6,'F2':.4},.2,1.03),'Conti':({'M3':.8,'M5':.2},-1.2,.94),
 'Ferri':({'M5':.7,'M2':.3},-.3,.97),'Contabile':({'M4':.5,'M5':.5},.6,1.0),'Rocco':({'M2':.8,'M3':.2},-.7,1.06),'Aurelio':({'M3':.55,'M4':.45},-.5,1.02),'Lina':({'F2':.7,'F4':.3},.9,1.12),
 'Dario':({'M1':.7,'M2':.3},.9,1.16),'Sofia':({'F1':.4,'F5':.6},.4,.97),'Il Greco':({'M5':.6,'M3':.4},-1.6,.93),
 'Giulia':({'F4':.6,'F2':.4},-.2,1.08),'Luca':({'M1':.5,'M4':.5},-.6,1.07),'Mamma':({'F3':.7,'F5':.3},-1.1,1.0),
 'Banca':({'F1':.8,'F5':.2},.2,1.02),'Radio':({'F4':.4,'F1':.6},.7,1.05),'Pizza':({'M1':.3,'M2':.7},.7,1.12),'Soccorso':({'M3':.5,'M2':.5},-.4,1.02),'Emergenze':({'M4':.8,'M3':.2},-.5,1.04),
 'Uomo di Conti':({'M3':.5,'M2':.5},-1,1.1),'Uomo di Ferri':({'M5':.5,'M1':.5},-.8,1.1),'Guardiano':({'M2':.6,'M5':.4},-1.3,1.09),'Scorta':({'M3':.7,'M1':.3},-.3,1.1),
 'Max':({'M2':.6,'M3':.4},-.2,1.1),'Elena':({'F1':.45,'F3':.55},.5,1.0),'Tommaso':({'M4':.45,'M2':.55},1.0,1.09),'Uomo con la borsa':({'M1':.6,'M5':.4},.9,1.12),'Ladro':({'M4':.8,'M1':.2},.3,1.12),'Fotografo':({'M1':.4,'M4':.6},1.1,1.1),'Bandito':({'M5':.7,'M2':.3},-1.1,1.08),'Sconosciuto':({'M3':.9,'M4':.1},-.7,1.0),'Picchiatore':({'M2':.3,'M3':.7},-1.7,1.06),
}
# passanti e comparse: sei voci per sesso, scelte in base al nome
FOLLA={'m':[({'M1':1},.6,1.07),({'M4':1},-.3,1.05),({'M2':.5,'M4':.5},0,1.08),({'M5':.5,'M1':.5},.2,1.03),({'M3':.6,'M4':.4},.5,1.06),({'M2':.7,'M5':.3},-.9,1.0)],
       'f':[({'F1':1},0,1.07),({'F2':1},-.4,1.05),({'F4':1},.3,1.08),({'F3':1},.3,1.04),({'F5':.5,'F2':.5},.2,1.05),({'F3':.5,'F1':.5},-.9,1.0)]}
PASSANTI={'m':['Marco','Luca','Dario','Franco','Nino','Pietro','Sergio','Elio'],'f':['Giulia','Sara','Elena','Marta','Chiara','Rosa','Irene','Bianca']}
def h(s):return int(hashlib.sha1(s.encode()).hexdigest()[:8],16)
ALIAS={'Il':'Il Greco','Radio Taxi Riviera':'Radio','Soccorso stradale':'Soccorso'}
def voce(who,sex):return CAST.get(ALIAS.get(who,who)) or FOLLA[sex][h(who)%6]
# come si pronunciano sigle e numeri
DIRE=[(r': # crediti',''),(r'\bBMW\b','bi emme vu'),(r'\bMP5\b','emme pi cinque'),(r'\bAK\b','a kappa'),(r'\bR8\b','erre otto'),(r'\b112\b','centododici'),(r'\b(\d[\d .]*)\s*CR\b',r'\1 crediti'),(r'\bCR\b','crediti'),(r'\bOK\b','okei'),(r'[«»“”"]',''),(r'’',"'"),(r'\bjet ?ski\b','gètschi'),(r'\bSUV\b','suv')]
def testo(s,tono=''):
    for a,b in DIRE:s=re.sub(a,b,s)
    s=re.sub(r'(?<=\d)[. ](?=\d{3}\b)','',s);s=''.join(c for c in s if not unicodedata.category(c) in('So','Cs'));s=re.sub(r'^\s*…\s*','',s);s=s.replace('…','... ').replace(' - ',', ').strip()
    return re.sub(r'\s+',' ',s)
def ritmo(tono):
    t=tono.lower();k=1
    for p,v in(('urla',1.08),('grid',1.08),('fretta',1.08),('agitat',1.07),('arrabb',1.05),('allegr',1.03),('sussurr',.95),('calm',.96),('stanc',.94),('minacc',.95),('seri',.98),('triste',.93),('solenn',.94)):
        if p in t:k*=v
    return max(.88,min(1.14,k))
class Studio:
    def __init__(s):
        from supertonic import TTS;from supertonic.core import Style
        s.t=TTS(auto_download=True);s.S=Style;s.base={n:s.t.get_voice_style(voice_name=n) for n in s.t.voice_style_names};s.sr=s.t.sample_rate;s.w=None
    def stile(s,mix):
        return s.S(sum(s.base[n].ttl*np.float32(k) for n,k in mix.items()),sum(s.base[n].dp*np.float32(k) for n,k in mix.items()))
    def di(s,frase,cast,tono='',passi=12):
        mix,semi,vel=cast;r=2**(semi/12);w,_=s.t.synthesize(frase,voice_style=s.stile(mix),lang='it',total_steps=passi,speed=vel*ritmo(tono)/r,silence_duration=.22);x=np.asarray(w).squeeze().astype(np.float64)
        # altezza e timbro insieme, come una corporatura diversa: niente effetti artificiali
        if abs(r-1)>1e-3:n=int(len(x)/r);x=np.interp(np.arange(n)*r,np.arange(len(x)),x)
        return s.pulisci(x)
    def pulisci(s,x):
        n=int(s.sr*.01);e=np.sqrt(np.convolve(x*x,np.ones(n)/n,'same'));v=np.where(e>max(.004,e.max()*.018))[0]
        if len(v):x=x[max(0,v[0]-int(s.sr*.03)):min(len(x),v[-1]+int(s.sr*.09))]
        a=np.abs(x);att=e[e>e.max()*.1] if len(e) else a;x=x*(.105/max(1e-4,np.sqrt((att**2).mean())))
        # compressione morbida: presenza costante anche col motore acceso
        x=np.tanh(x*1.15)/1.05;f=min(len(x)//4,int(s.sr*.008));x[:f]*=np.linspace(0,1,f);x[-f*3:]*=np.linspace(1,0,f*3);return x.astype(np.float32)
    def ascolta(s,x):
        if s.w is None:
            from faster_whisper import WhisperModel;s.w=WhisperModel('base',device='cpu',compute_type='int8',cpu_threads=3)
        n=int(len(x)*16000/s.sr);y=np.interp(np.arange(n)*s.sr/16000,np.arange(len(x)),x).astype(np.float32);seg,_=s.w.transcribe(y,language='it',beam_size=2,condition_on_previous_text=False,without_timestamps=True);return ' '.join(g.text for g in seg)
def parole(t):return re.findall(r"[a-zàèéìòù0-9]+",unicodedata.normalize('NFC',t.lower().replace("'",' ')))
def errore(a,b):
    # quante lettere sbagliate rispetto alla battuta (0 = identica)
    a,b=''.join(parole(a)),''.join(parole(b));d=list(range(len(b)+1))
    for i,c in enumerate(a,1):
        p,d[0]=d[0],i
        for j,e in enumerate(b,1):p,d[j]=d[j],min(d[j]+1,d[j-1]+1,p+(c!=e))
    return d[-1]/max(1,len(a))
def salva(x,sr,f,br='24k'):
    subprocess.run([FF,'-y','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-']+(['-c:a','libopus','-b:a',br,'-application','voip','-ar','48000'] if f.endswith('.ogg') else ['-b:a','128k'])+[f],input=x.tobytes(),check=True)
chiave=lambda v,t:v+'|'+t
def voci_di(r):
    # i passanti dicono la stessa battuta con sei voci diverse
    if r.get('folla') or r['who'] in('Passante','Passanti'):return [('%s%d'%(r['sex'],i),FOLLA[r['sex']][i]) for i in range(6)]
    w='Lei' if r['who']=='Tu' and r['sex']=='f' else r['who'];return [(w,voce(w,r['sex']))]
def main():
    cosa,dove=sys.argv[1:3];os.makedirs(dove,exist_ok=True)
    if cosa=='provino':
        st=Studio();P=json.load(open(os.path.join(dove,'provino.json'),encoding='utf-8'));tot=[]
        for who,sex,t,tono in P:
            x=st.di(testo(t),voce(who,sex),tono);u=st.ascolta(x);print(f'{who:14s} err {errore(testo(t),u):.2f}  {len(x)/st.sr:4.1f}s  {u}',flush=True);salva(x,st.sr,os.path.join(dove,re.sub(r"\W","_",who)+'.mp3'));tot+=[x,np.zeros(int(st.sr*.7),np.float32)]
        salva(np.concatenate(tot),st.sr,os.path.join(dove,'tutti.mp3'))
    elif cosa=='tutto':
        R=json.load(open(os.path.join(QUI,'voci','copione.json'),encoding='utf-8'));parte=sys.argv[3] if len(sys.argv)>3 else '0/1';a,b=map(int,parte.split('/'));I=os.path.join(dove,'indice%d.json'%a);ind=json.load(open(I,encoding='utf-8')) if os.path.exists(I) else {};st=Studio();fatte=0;lim=10**9
        for r in R[a::b]:
            for v,cast in voci_di(r):
                k=chiave(v,r['text'])
                if k in ind or fatte>=lim:continue
                t=testo(r['text'],r.get('tone',''));best=None
                if not parole(t):continue
                for presa in range(3):
                    x=st.di(t,cast,r.get('tone',''));e=errore(t,st.ascolta(x))
                    if best is None or e<best[0]:best=(e,x)
                    if e<.12:break
                f=hashlib.sha1(k.encode()).hexdigest()[:14]+'.ogg';salva(best[1],st.sr,os.path.join(dove,f));ind[k]={'f':f,'e':round(best[0],3),'s':round(len(best[1])/st.sr,2)};fatte+=1
                if fatte%10==0:json.dump(ind,open(I,'w',encoding='utf-8'),ensure_ascii=False,indent=0);print(fatte,len(ind),flush=True)
        json.dump(ind,open(I,'w',encoding='utf-8'),ensure_ascii=False,indent=0);print('FINITO',len(ind),'peggiori',sorted(((d['e'],k) for k,d in ind.items()),reverse=True)[:12])
    elif cosa=='pacco':
        ind={}
        for f in sorted(os.listdir(dove)):
            if re.match(r'indice\d+\.json$',f):ind.update(json.load(open(os.path.join(dove,f),encoding='utf-8')))
        out=os.path.join(RADICE,'src','assets','voci');os.makedirs(out,exist_ok=True);b=bytearray();j={}
        for k in sorted(ind):d=open(os.path.join(dove,ind[k]['f']),'rb').read();j[k]=[len(b),len(d),ind[k]['s']];b+=d
        open(os.path.join(out,'voci.bin'),'wb').write(b);json.dump(j,open(os.path.join(out,'indice.json'),'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'));print('PACCO',len(j),'battute',len(b)//1024,'KB')
main()
