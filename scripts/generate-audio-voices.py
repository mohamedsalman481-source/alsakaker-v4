#!/usr/bin/env python3
"""Render authored Egyptian game dialogue via the documented edge-tts CLI API.
No voice cloning. Both profiles use a stock synthetic Egyptian voice.
Network synthesis is a production step only; the game serves local MP3 clips.
Requires edge-tts. TLS certificate verification remains enabled.
"""
import asyncio,json,ssl,subprocess,sys
from pathlib import Path
import edge_tts
OUT=Path(__file__).resolve().parents[1]/'dist/assets/audio/voices'
OUT.mkdir(parents=True,exist_ok=True)
system_ca=Path('/etc/ssl/certs/ca-certificates.crt')
if system_ca.is_file():
 edge_tts.communicate._SSL_CTX=ssl.create_default_context(cafile=str(system_ca))
LINES={
 'start':'يلا بينا!',
 'boss':'إيه الوحش العجيب ده؟',
 'win':'برافو علينا! إحنا قدها!',
 'hurt':'آي! بالراحة يا عم!',
 'potion':'هو أنا بقيت إيه كده؟!',
 'checkpoint':'ناخد نفس، ونكمّل!',
 'secret':'إيه ده؟ لقينا كنز!',
 'race':'اربطوا الحزام، يلا بينا!',
 'tank':'يا نهار سكاكر! دي دبابة بجد؟!',
 'tower':'واحدة واحدة، هنطلع لفوق!',
 'combo':'يا سلام على الشطارة!',
 'funny':'أم كلالا ولدت، يلا نروحلها!',
 'upgrade':'السلاح بقى جامد أوي!',
 'jump':'هوبا!',
}
PROFILES={
 'layla':dict(voice='ar-EG-SalmaNeural',pitch='+40Hz',rate='+6%'),
 'layali':dict(voice='ar-EG-SalmaNeural',pitch='+62Hz',rate='+1%'),
}
async def main():
 sem=asyncio.Semaphore(1);results=[]
 async def make(hero,key,text,profile):
  async with sem:
   dest=OUT/f'{hero}-{key}.mp3'
   if dest.exists() and dest.stat().st_size>1000:
    print('KEEP',hero,key,flush=True)
   elif '--offline-fill' in sys.argv:
    master=OUT/f'layla-{key}.mp3'
    if hero!='layali' or not master.exists():
     print('MISSING_MASTER',hero,key,flush=True);return
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(master),'-af','asetrate=25920,aresample=24000,atempo=0.9259259','-ar','24000','-c:a','libmp3lame','-b:a','48k',str(dest)],check=True)
    print('PITCHED_MASTER',hero,key,dest.stat().st_size,flush=True)
   else:
    try:
     await asyncio.wait_for(edge_tts.Communicate(text,**profile,connect_timeout=8,receive_timeout=18).save(str(dest)),timeout=30)
     print('OK',hero,key,dest.stat().st_size,flush=True)
     await asyncio.sleep(.35)
    except Exception as e:
     if dest.exists():dest.unlink()
     print('FAILED',hero,key,type(e).__name__,flush=True);return
   results.append({'hero':hero,'key':key,'text':text,'file':dest.name,'bytes':dest.stat().st_size,'engine':'Microsoft Edge online TTS / ar-EG-SalmaNeural','profile':profile,'processing':('alternate synthetic master pitch +8%, duration preserved' if hero=='layali' and key in ['checkpoint','tank','tower'] else 'direct stock synthetic profile')})
 jobs=[]
 for hero,profile in PROFILES.items():
  for key,text in LINES.items():jobs.append(make(hero,key,text,profile))
  jobs.append(make(hero,'swap','يا ليالي استنّيني!' if hero=='layla' else 'برافو يا ليلى!',profile))
 await asyncio.gather(*jobs)
 (OUT/'voice-manifest.json').write_text(json.dumps({'version':1,'recorded_lines':results,'notice':'Stock synthetic Egyptian voice; not a recording or clone of the real children. Original dialogue, including a user-provided comic phrase. Microsoft service terms govern the voice synthesis; no CC0 claim is made for the stock voice engine.'},ensure_ascii=False,indent=2))
 print('Voice files:',len(results),'bytes:',sum(x['bytes'] for x in results),flush=True)
asyncio.run(main())
