#!/usr/bin/env python3
"""Original Alsakaker score. No sampled music, third-party loops, or sound packs.
Regenerate with: python scripts/generate-audio.py
Requires numpy, scipy and ffmpeg. Output is dedicated to CC0-1.0.
"""
from pathlib import Path
import json, math, subprocess, tempfile, wave
import numpy as np
from scipy.signal import butter, sosfilt
from functools import lru_cache

SR=32000
OUT=Path(__file__).resolve().parents[1]/'dist/assets/audio'
OUT.mkdir(parents=True,exist_ok=True)
TRACKS=[
 ('helwan','صباح السكاكر',116,50,'minor',[0,5,3,7],'oud',0),
 ('western','إيقاع الورش',128,52,'minor',[0,0,5,7],'pluck',1),
 ('mansour','شرفات منصور',104,53,'major',[0,5,2,4],'piano',2),
 ('gardens','نسمة الحدائق',100,55,'major',[0,3,5,4],'flute',3),
 ('maadi','حكاية عند الغروب',92,57,'minor',[0,5,3,7],'piano',4),
 ('ain','خطوة عين حلوان',122,48,'minor',[0,3,5,4],'marimba',5),
 ('may','شمس المجاورات',112,48,'major',[0,4,5,3],'marimba',6),
 ('industrial','ماكينات الفوضى',132,52,'minor',[0,1,5,7],'metal',7),
 ('boss','معركة السكاكر',144,50,'minor',[0,1,5,7],'reed',8),
 ('race','يلا على الطريق',156,57,'minor',[0,3,5,7],'pluck',9),
 ('bonus','خزنة الذهب',148,53,'major',[0,4,5,3],'bell',10),
]
MAJOR=[0,2,4,5,7,9,11]
MINOR=[0,2,3,5,7,8,10]

def freq(m):return 440*2**((m-69)/12)
def env(t,d,a=.008,r=.08):
 return np.minimum(1,t/max(.001,a))*np.minimum(1,np.maximum(0,d-t)/max(.001,r))
@lru_cache(maxsize=2048)
def tone(kind,m,d):
 n=max(1,int(d*SR));t=np.arange(n)/SR;f=freq(m);e=env(t,d)
 vibrato=.003*np.sin(2*np.pi*5.1*t)*(1-np.exp(-t*7))
 phase=2*np.pi*f*(t+vibrato/(2*np.pi*5.1))
 if kind in ['oud','pluck']:
  y=sum((1/h**1.25)*np.sin(phase*h+.09*h)*np.exp(-t*(2.1+h*.9)) for h in range(1,9))
  y*=env(t,d,.002,.05)
 elif kind=='marimba':
  y=np.sin(phase)*np.exp(-t*4)+.31*np.sin(phase*3.99)*np.exp(-t*14)+.14*np.sin(phase*10.0)*np.exp(-t*21);y*=env(t,d,.003,.07)
 elif kind=='bell':
  y=np.sin(phase)*np.exp(-t*3.3)+.28*np.sin(phase*2.756)*np.exp(-t*5.5)+.11*np.sin(phase*5.404)*np.exp(-t*7.5);y*=env(t,d,.002,.11)
 elif kind=='piano':
  y=sum((1/h**1.5)*np.sin(phase*h*(1+h*.0003))*np.exp(-t*(1.7+h*.6)) for h in range(1,7));y*=env(t,d,.003,.08)
 elif kind=='flute':
  y=(np.sin(phase)+.14*np.sin(2*phase)+.04*np.sin(3*phase))*env(t,d,.045,.12)
 elif kind=='reed':
  y=(np.sin(phase)+.2*np.sin(2*phase)+.11*np.sin(3*phase)+.06*np.sin(5*phase))*env(t,d,.018,.08)
 elif kind=='metal':
  y=(np.sin(phase)*np.exp(-t*5)+.28*np.sin(phase*2.404)*np.exp(-t*11)+.12*np.sin(phase*5.64)*np.exp(-t*17))*env(t,d,.002,.05)
 elif kind=='bass':
  y=(np.sin(phase)+.18*np.sin(2*phase)+.07*np.sin(3*phase))*np.exp(-t*2.2)*env(t,d,.008,.08)
 elif kind=='pad':
  y=(.8*np.sin(phase)+.2*np.sin(phase*1.003)+.16*np.sin(phase/2)+.08*np.sin(phase*2))*env(t,d,.18,.28)
 else:y=np.sin(phase)*e
 return y.astype(np.float32)

def drum(kind,rng):
 d={'kick':.24,'snare':.18,'hat':.065,'shaker':.085,'rim':.08,'tom':.22,'clap':.14}[kind]
 t=np.arange(int(d*SR))/SR;n=rng.uniform(-1,1,len(t))
 if kind=='kick':
  f=48+106*np.exp(-t*32);phase=2*np.pi*np.cumsum(f)/SR;y=np.sin(phase)*np.exp(-t*17)+.1*n*np.exp(-t*110)
 elif kind=='snare':
  hp=sosfilt(butter(2,1000,fs=SR,btype='highpass',output='sos'),n);y=(hp*.62+.22*np.sin(2*np.pi*185*t))*np.exp(-t*24)
 elif kind in ['hat','shaker']:
  hp=sosfilt(butter(2,6500 if kind=='hat' else 3800,fs=SR,btype='highpass',output='sos'),n);y=hp*np.exp(-t*(62 if kind=='hat' else 36))
 elif kind=='rim':y=(np.sin(2*np.pi*820*t)+.5*np.sin(2*np.pi*1730*t))*.5*np.exp(-t*65)
 elif kind=='clap':
  hp=sosfilt(butter(2,900,fs=SR,btype='highpass',output='sos'),n);pulse=np.exp(-t*25)*(1+.6*np.sin(2*np.pi*63*t));y=hp*pulse
 else:
  f=96+60*np.exp(-t*18);y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*16)
 return (y*env(t,d,.001,.015)).astype(np.float32)

# Four hand-written melodic motifs. Subsequent phrases answer and vary them.
MOTIFS=[
 [(0,0,.45),(.5,2,.35),(1,4,.7),(2,3,.4),(2.5,2,.4),(3,0,.75)],
 [(0,4,.55),(.75,5,.3),(1.25,4,.35),(2,2,.65),(3,1,.35),(3.5,0,.35)],
 [(0,0,.8),(1,2,.4),(1.5,4,.4),(2,6,.7),(3,4,.8)],
 [(0,2,.45),(.5,3,.35),(1,4,.7),(2,1,.6),(3,0,.8)],
]

def render(spec):
 key,title,bpm,root,mode,progression,lead,seed=spec
 rng=np.random.default_rng(8741+seed);beat=60/bpm;bars=32;duration=bars*4*beat;n=int(round(duration*SR));mix=np.zeros((n,2),np.float32)
 scale=MAJOR if mode=='major' else MINOR
 def put(y,at,amp,pan=0):
  start=int(round(at*SR));y=y*amp;L=math.cos((pan+1)*math.pi/4);R=math.sin((pan+1)*math.pi/4)
  # Wrap release tails into the beginning to preserve the loop boundary.
  for offset in range(0,len(y),n):
   yy=y[offset:offset+n];s=(start+offset)%n;k=min(len(yy),n-s)
   mix[s:s+k,0]+=yy[:k]*L;mix[s:s+k,1]+=yy[:k]*R
   if k<len(yy):mix[:len(yy)-k,0]+=yy[k:]*L;mix[:len(yy)-k,1]+=yy[k:]*R
 def note(kind,m,at,d,amp,pan=0):put(tone(kind,int(m),round(d,4)),at,amp,pan)
 kit={k:drum(k,rng) for k in ['kick','snare','hat','shaker','rim','tom','clap']}
 for bar in range(bars):
  start=bar*4*beat;deg=progression[(bar//2)%4];chroot=root+scale[deg%7]+12*(deg//7);section=bar//8
  chord=[chroot,chroot+(3 if mode=='minor' and deg in [0,3,4] else 4),chroot+7]
  # Warm sustained harmony with alternating inversion and gentle stereo motion.
  for j,m in enumerate(chord):note('pad',m-12,start,4.4*beat,.026 if key!='boss' else .033,(j-1)*.58)
  bassbeats=[0,1.5,2,3.25] if seed%2 else [0,1,2.5,3.5]
  for j,b in enumerate(bassbeats):note('bass',chroot-24+(7 if j==2 else 0),start+b*beat,.6*beat,.20 if key!='maadi' else .15,-.05)
  # Continuous articulated accompaniment: ostinato changes register and instrument.
  ac='marimba' if lead=='flute' else 'oud' if key in ['mansour','gardens','maadi'] else 'pluck'
  for step in range(8):
   m=chord[[0,1,2,1,0,2,1,2][step]]+(12 if (step+bar)%5==0 else 0)
   note(ac,m,start+(step*.5+(0.035 if step%2 and seed%3 else 0))*beat,.38*beat,.075 if key!='boss' else .06,(-.45 if step%2 else .4))
  # A/B/C melodic phrases; deliberate spaces prevent constant noodling.
  motif=MOTIFS[(bar+seed+section)%4]
  if bar%8!=7:
   for j,(b,dg,hold) in enumerate(motif):
    mdg=(dg+(2 if section==1 else 0)+(1 if section==3 and bar%2 else 0))
    octave=12+(12 if key=='bonus' and j%3==0 else 0)
    m=root+scale[mdg%7]+12*(mdg//7)+octave
    if bar%4==3 and j==len(motif)-1:m=chroot+12
    note(lead,m,start+b*beat,hold*beat,.15 if lead!='flute' else .125,.12)
  else:
   for j,dg in enumerate([4,3,2,1,0]):note(lead,root+scale[dg]+12,start+j*.5*beat,.38*beat,.14,.16)
  # Countermelody in second half, sparse and lyrical.
  if section>=2 and bar%2:
   for b,dg in [(1,4),(3,2)]:note('flute' if lead!='flute' else 'bell',root+scale[dg]+24,start+b*beat,.8*beat,.045,-.48)
  # Varied drums, darbuka-like tom accents, stereo shakers.
  if key=='maadi':
   kick=[0,2.5];sn=[1,3];hatamp=.022
  elif key in ['boss','race','industrial']:
   kick=[0,1.5,2,2.75];sn=[1,3];hatamp=.045
  else:kick=[0,2];sn=[1,3];hatamp=.033
  for b in kick:put(kit['kick'],start+b*beat,.29 if key!='gardens' else .19,0)
  for b in sn:put(kit['rim'] if key in ['gardens','mansour','maadi'] else kit['snare'],start+b*beat,.13 if key!='boss' else .2,.1)
  for i in range(16):
   if i%2==0 or key in ['western','race','industrial']:
    put(kit['shaker'] if seed%2==0 else kit['hat'],start+(i*.25+.015*(i%2))*beat,hatamp*(1.3 if i%4==0 else .7),.55 if i%2 else -.55)
  if key in ['helwan','western','gardens','may']:
   for b in [1.75,3.5]:put(kit['tom'],start+b*beat,.065,-.25)
  if bar%8==7:
   for j in range(4):put(kit['tom'],start+(3+j*.25)*beat,.09+j*.01,j*.3-.45)
  if section in [1,3] and bar%2==0:put(kit['clap'],start+3*beat,.065,.25)
 # Circular stereo room and dotted delay. No fade-out; energy flows through loop boundary.
 dry=mix.copy()
 for delay,amp in [(.071,.1),(.131,.075),(.241,.05),(.375*beat,.08)]:
  shift=int(delay*SR);mix[:,0]+=np.roll(dry[:,1],shift)*amp;mix[:,1]+=np.roll(dry[:,0],shift+91)*amp
 mix=np.tanh(mix*1.18)
 peak=np.max(np.abs(mix));mix*=.88/max(.88,peak)
 # Only remove DC, preserving articulation.
 mix-=mix.mean(axis=0)
 pcm=(np.clip(mix,-.98,.98)*32767).astype('<i2')
 with tempfile.TemporaryDirectory(prefix='alsakaker-score-') as td:
  wav=Path(td)/'score.wav'
  with wave.open(str(wav),'wb') as f:f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes(pcm.tobytes())
  dest=OUT/(key+'.mp3')
  subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-c:a','libmp3lame','-b:a','96k','-ar','32000','-metadata','title='+title,'-metadata','artist=Alsakaker original procedural score','-metadata','copyright=CC0-1.0',str(dest)],check=True)
 return dict(key=key,title=title,bpm=bpm,duration=round(duration,3),bars=bars,sample_rate=SR,file=key+'.mp3',bytes=dest.stat().st_size,license='CC0-1.0',origin='Original procedural composition; no third-party samples',lead=lead)

if __name__=='__main__':
 manifest=[]
 for t in TRACKS:
  info=render(t);manifest.append(info);print(info['key'],info['duration'],info['bytes'],flush=True)
 (OUT/'score-manifest.json').write_text(json.dumps({'version':1,'license':'CC0-1.0','tracks':manifest},ensure_ascii=False,indent=2))
 print('Total music bytes:',sum(x['bytes'] for x in manifest),flush=True)
