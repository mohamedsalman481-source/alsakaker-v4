/** Alsakaker sound engine: original score/SFX, bounded Egyptian dialogue.
 * Music and SFX are authored for this project; no third-party music samples.
 * Recorded Egyptian stock-synthetic lines are served locally. Device Arabic speech is a fallback.
 */
export const REGION_TRACKS = ['helwan','western','mansour','gardens','maadi','ain','may','industrial'];
export const VOICE_LINES = {
 start: ['يلا بينا!', 'جاهزين يا سكاكر؟ يلا نبدأ!'],
 boss: ['إيه الوحش العجيب ده؟', 'يا نهار سكاكر! ده عايز شوية شطارة!'],
 win: ['برافو علينا! إحنا قدها!', 'شاطرين يا سكاكر!'],
 hurt: ['آي! بالراحة يا عم!', 'ولا يهمك، نجرّب تاني!'],
 potion: ['هو أنا بقيت إيه كده؟!', 'بصّي! أنا بقيت حيوان شاطر!'],
 checkpoint: ['الحمد لله، وصلنا لنقطة الأمان!', 'ناخد نفس… ونكمّل!'],
 swap: { layla: ['يا ليالي استنّيني!', 'أنا ليلى، سيبي النطّ عليّا!'], layali: ['برافو يا ليلى!', 'دوري بقى! يلا بينا!'] },
 secret: ['إيه ده؟ لقينا كنز!', 'السكاكر مستخبيّة هنا!'],
 race: ['اربطوا الحزام… يلا بينا!', 'على مهلك يا ليلى! إحنا مش في طيّارة!'],
 tank: ['يا نهار سكاكر! دي دبابة بجد؟!', 'الرغوة جاهزة… يلا بينا!'],
 tower: ['واحدة واحدة… هنطلع لفوق!', 'يا ليالي! استنّيني يا بنتي!'],
 combo: ['يا سلام على الشطارة!', 'واحدة واتنين… والسكاكر فين؟'],
 funny: ['أم كلالا ولدت… يلا نروحلها!', 'السكاكر راحت فين؟ في جيب ليالي!'],
 upgrade: ['السلاح بقى جامد أوي!', 'يا سلام! كده اللعب يحلو!'],
 jump: ['هوبا!'],
};
const RECORDED_TEXT = {
 start:'يلا بينا!',boss:'إيه الوحش العجيب ده؟',win:'برافو علينا! إحنا قدها!',hurt:'آي! بالراحة يا عم!',
 potion:'هو أنا بقيت إيه كده؟!',checkpoint:'ناخد نفس، ونكمّل!',secret:'إيه ده؟ لقينا كنز!',
 race:'اربطوا الحزام، يلا بينا!',tank:'يا نهار سكاكر! دي دبابة بجد؟!',tower:'واحدة واحدة، هنطلع لفوق!',
 combo:'يا سلام على الشطارة!',funny:'أم كلالا ولدت، يلا نروحلها!',upgrade:'السلاح بقى جامد أوي!',jump:'هوبا!',
};
const ALIASES = {sakanat:'maadi',ainhelwan:'ain',mayo:'may',mayresidential:'may',factory:'industrial'};
const clamp = (n,a=0,b=1)=>Math.min(b,Math.max(a,Number(n)||0));
const clock = ()=>typeof performance!=='undefined'?performance.now():Date.now();

export class Soundtrack {
 constructor(){
  this.volume=.34; this.sfx=.65; this.voiceVolume=.8; this.enabled=true;
  this.region='helwan'; this.current='adventure'; this.playing=false;
  this.context=null; this.output=null; this.voiceOutput=null; this.tracks={}; this.activeKey=null; this._voiceBuffers=new Map(); this._voiceSource=null;
  this._fade=null; this._duck=1; this._noise=null; this._lastFx=new Map();
  this._voiceLast=new Map(); this._voiceGlobal=0; this._voiceBusy=false;
  this._voiceQueue=[]; this._voiceSerial=0; this._voices=[]; this._lineIndex={};
  this.onSubtitle=null; this.onVoiceStatus=null; this.voiceSupport='recorded-egyptian'; this.deviceVoiceSupport='unavailable';
  this._unlocked=false; this._suspended=false;
  for(const key of [...REGION_TRACKS,'boss','race','bonus']){
   if(typeof Audio==='undefined')break;
   const a=new Audio(`assets/audio/${key}.mp3`);
   a.loop=true;a.preload='none';a.volume=0;a.setAttribute?.('playsinline','');
   a.setAttribute?.('data-track',key);if(typeof document!=='undefined'&&document.body){a.hidden=true;document.body.appendChild(a);}this.tracks[key]=a;
  }
  if(typeof window!=='undefined'){
   const unlock=()=>this.unlock();
   window.addEventListener('pointerdown',unlock,{once:true,passive:true});
   window.addEventListener('touchend',unlock,{once:true,passive:true});
   window.addEventListener('keydown',unlock,{once:true});
   this._refreshVoices();
   window.speechSynthesis?.addEventListener?.('voiceschanged',()=>this._refreshVoices());
   document.addEventListener('visibilitychange',()=>{
    if(document.hidden){this._suspended=this.playing;this.pause();}
    else this._suspended=false; // Game explicitly resumes; never auto-resume in the background.
   });
  }
 }
 _refreshVoices(){
  const synth=typeof window!=='undefined'?window.speechSynthesis:null;
  this._voices=(synth?.getVoices?.()||[]).filter(v=>/^ar(?:-|_)/i.test(v.lang));
  this.deviceVoiceSupport=this._voices.some(v=>/^ar[-_]EG/i.test(v.lang))?'egyptian-device':this._voices.length?'arabic-device':'unavailable';
  this.onVoiceStatus?.(this.voiceSupport);
 }
 unlock(){
  if(typeof window==='undefined')return Promise.resolve(false);
  try{
   const C=window.AudioContext||window.webkitAudioContext;
   if(C&&!this.context){
    this.context=new C();this.output=this.context.createGain();this.output.gain.value=this.sfx;
    const compressor=this.context.createDynamicsCompressor();
    compressor.threshold.value=-12;compressor.knee.value=15;compressor.ratio.value=5;
    compressor.attack.value=.003;compressor.release.value=.15;
    this.output.connect(compressor);compressor.connect(this.context.destination);this.voiceOutput=this.context.createGain();this.voiceOutput.gain.value=this.voiceVolume;this.voiceOutput.connect(compressor);
    const n=this.context.createBuffer(1,this.context.sampleRate,this.context.sampleRate),d=n.getChannelData(0);
    let seed=71623;for(let i=0;i<d.length;i++){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;d[i]=((seed>>>0)/4294967295)*2-1;}this._noise=n;
   }
   this._unlocked=true;const pending=this.context?.resume?.();
   this._refreshVoices();
   if(this.context)for(const hero of ['layla','layali'])this._loadVoice(hero,'start').catch(()=>{});
   if(this.playing&&this.enabled){const a=this.tracks[this.activeKey];if(a)a.play().catch(()=>{});}
   return Promise.resolve(pending).then(()=>true).catch(()=>false);
  }catch{return Promise.resolve(false);}
 }
 _resolve(kind){
  if(kind==='adventure'||kind==='region'||!kind)return this.region;
  return ALIASES[kind]||kind;
 }
 setRegion(key){
  const resolved=ALIASES[key]||key;
  this.region=REGION_TRACKS.includes(resolved)?resolved:'helwan';
  if(this.playing&&!['boss','race','bonus'].includes(this.current))this.play('adventure');
 }
 play(kind='adventure'){
  const key=this._resolve(kind);
  this.current=kind;this.playing=true;
  if(!this.tracks[key])return;
  const old=this.activeKey;this.activeKey=key;
  if(!this.enabled)return;
  const a=this.tracks[key];a.preload='auto';
  a.play().catch(()=>{});
  if(old!==key){
   if(!this._fade)a.volume=0;
   this._crossfade(old,key,650);
  }else this._levels();
 }
 _crossfade(oldKey,newKey,duration=500){
  if(this._fade)clearInterval(this._fade);
  const start=clock(),old=this.tracks[oldKey],a=this.tracks[newKey];
  const from=old?.volume||0;
  this._fade=setInterval(()=>{
   const k=clamp((clock()-start)/duration),target=this.enabled&&this.playing?this.volume*this._duck:0;
   if(old&&old!==a)old.volume=clamp(from*(1-k));
   if(a)a.volume=clamp(target*k);
   if(k>=1){
    clearInterval(this._fade);this._fade=null;
    for(const [name,track]of Object.entries(this.tracks))if(name!==this.activeKey){track.pause();track.volume=0;}
   }
  },32);
 }
 _levels(){
  if(this._fade)return;
  for(const [key,a]of Object.entries(this.tracks))a.volume=key===this.activeKey&&this.enabled&&this.playing?clamp(this.volume*this._duck):0;
 }
 pause(){
  this.playing=false;
  if(this._fade){clearInterval(this._fade);this._fade=null;}
  Object.values(this.tracks).forEach(a=>a.pause());
  this.stopVoice();
 }
 setVolume(v){this.volume=clamp(v);this._levels();}
 setSfxVolume(v){this.sfx=clamp(v);if(this.output&&this.context)this.output.gain.setTargetAtTime(this.sfx,this.context.currentTime,.025);}
 setVoiceVolume(v){this.voiceVolume=clamp(v);if(this.voiceOutput&&this.context)this.voiceOutput.gain.setTargetAtTime(this.voiceVolume,this.context.currentTime,.025);if(!this.voiceVolume)this.stopVoice();}
 toggle(){
  this.enabled=!this.enabled;
  if(!this.enabled)Object.values(this.tracks).forEach(a=>a.pause());
  else if(this.playing)this.play(this.current);
  return this.enabled;
 }
 _pan(node,pan=0){
  if(!this.context||!this.output)return;
  if(this.context.createStereoPanner){const p=this.context.createStereoPanner();p.pan.value=clamp(pan,-1,1);node.connect(p);p.connect(this.output);return p;}
  else node.connect(this.output);return null;
 }
 _tone(f,end,d,volume=.1,type='sine',delay=0,pan=0){
  const c=this.context;if(!c)return;
  const now=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();
  o.type=type;o.frequency.setValueAtTime(Math.max(20,f),now);
  o.frequency.exponentialRampToValueAtTime(Math.max(20,end),now+d);
  g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(Math.max(.001,volume),now+.006);
  g.gain.exponentialRampToValueAtTime(.0001,now+d);
  o.connect(g);const panner=this._pan(g,pan);o.onended=()=>{o.disconnect();g.disconnect();panner?.disconnect();};o.start(now);o.stop(now+d+.02);
 }
 _wash(d,volume=.1,cutoff=1700,delay=0,type='bandpass',pan=0){
  const c=this.context;if(!c||!this._noise)return;
  const now=c.currentTime+delay,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
  s.buffer=this._noise;s.loop=true;f.type=type;f.frequency.setValueAtTime(cutoff,now);f.Q.value=type==='bandpass'?1.2:.7;
  g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(Math.max(.001,volume),now+.008);
  g.gain.exponentialRampToValueAtTime(.0001,now+d);
  s.connect(f);f.connect(g);const panner=this._pan(g,pan);s.onended=()=>{s.disconnect();f.disconnect();g.disconnect();panner?.disconnect();};s.start(now);s.stop(now+d+.015);
 }
 fx(type,options={}){
  if(!this.sfx)return;
  if(!this.context){this.unlock();if(!this.context)return;}
  if(this.context.state==='suspended')this.context.resume().catch(()=>{});
  const now=clock(),last=this._lastFx.get(type)||-1000;
  const minGap=['coin','candy'].includes(type)?45:['footstep','engine'].includes(type)?95:25;
  if(now-last<minGap)return;this._lastFx.set(type,now);
  const strength=clamp(options.strength??1,.2,1.5),pan=options.pan??0;
  const tone=(f,e,d,v,t='sine',delay=0)=>this._tone(f,e,d,v*strength,t,delay,pan);
  const wash=(d,v,f,delay=0,kind='bandpass')=>this._wash(d,v*strength,f,delay,kind,pan);
  let kind=String(type).toLowerCase();
  if(options.weapon&&(kind==='weapon'||kind==='throw'||kind==='shoot'))kind=String(options.weapon).toLowerCase();
  const weaponAliases={w1:'slingshot',w2:'staff',w3:'boomerang',w4:'foam',w5:'magnet',w6:'light',weapon1:'slingshot',weapon2:'staff',weapon3:'boomerang',weapon4:'foam',weapon5:'magnet',weapon6:'light'};
  kind=weaponAliases[kind]||kind;
  switch(kind){
   case'jump':tone(280,670,.16,.10,'triangle');wash(.08,.025,3500);break;
   case'land':tone(110,48,.12,.17,'sine');wash(.105,.055,1000);break;
   case'footstep':wash(.055,.045,this.region==='gardens'?2700:1500);tone(190,90,.05,.035,'triangle');break;
   case'dash':case'spin':case'staff':wash(.19,.13,1200);tone(170,390,.15,.095,'triangle');tone(600,190,.1,.04,'sine',.05);break;
   case'throw':case'slingshot':tone(190,440,.09,.11,'triangle');tone(780,280,.055,.065,'sine',.015);wash(.055,.05,2800);break;
   case'boomerang':for(let i=0;i<3;i++){wash(.12,.055,1100+i*900,i*.055);tone(330+i*140,220,.12,.04,'triangle',i*.05);}break;
   case'foam':for(let i=0;i<5;i++)tone(430+i*130,800+i*90,.09,.06,'sine',i*.023);wash(.1,.045,2400);break;
   case'magnet':tone(85,150,.3,.12,'triangle');tone(230,460,.22,.045,'sine');tone(1100,1600,.07,.04,'sine',.15);break;
   case'light':case'charge':tone(350,1800,.23,.08,'triangle');[0,1,2].forEach(i=>tone(740+i*240,2400,.15,.045,'sine',i*.035));wash(.13,.03,6200,.12,'highpass');break;
   case'coin':case'candy':tone(1174,1396,.095,.045,'sine');tone(1760,2093,.11,.032,'sine',.045);break;
   case'impact':case'box':case'break':wash(.14,.19,1250);tone(180,45,.16,.18,'triangle');tone(660,240,.065,.055,'sine');break;
   case'bosshit':case'boss-hit':wash(.22,.22,1350);tone(110,35,.22,.24,'triangle');tone(480,130,.16,.07,'sine');break;
   case'hit':case'hurt':tone(150,51,.24,.16,'sawtooth');wash(.16,.08,680);break;
   case'guard':tone(1280,620,.25,.10,'sine');tone(2030,1170,.18,.05,'sine');wash(.07,.05,4500);break;
   case'potion':for(let i=0;i<8;i++)tone(300*2**(i/5),1000*2**(i/8),.2,.05,'sine',i*.047);wash(.44,.035,3200);break;
   case'checkpoint':case'badge':case'upgrade':case'unlock':case'win':{
    const notes=kind==='win'?[523,659,784,1047,1318]:[523,659,784,1047];
    notes.forEach((f,i)=>{tone(f,f*1.003,.29,.085,'sine',i*.09);tone(f*2,f*2,.18,.025,'triangle',i*.09);});break;
   }
   case'engine':tone(65,82,.16,.075,'sawtooth');wash(.14,.025,540);break;
   case'brake':wash(.2,.075,2200);tone(440,240,.17,.025,'sine');break;
   case'click':tone(780,1060,.07,.045,'sine');break;
   case'lose':[220,196,164,130].forEach((f,i)=>tone(f,f*.96,.2,.075,'triangle',i*.13));break;
   default:tone(610,900,.095,.045,'sine');
  }
 }
 voice(key,hero='layla',options={}){
  const bank=VOICE_LINES[key];if(!bank)return false;
  const now=clock(),last=this._voiceLast.get(key)||-100000;
  const important=['boss','win','start'].includes(key);
  if(!options.force&&(now-last<(important?7000:18000)||now-this._voiceGlobal<3800))return false;
  this._voiceLast.set(key,now);this._voiceGlobal=now;
  const lines=Array.isArray(bank)?bank:(bank[hero]||bank.layla);
  const n=this._lineIndex[key]||0;this._lineIndex[key]=n+1;
  const text=RECORDED_TEXT[key]||(key==='swap'?(hero==='layla'?'يا ليالي استنّيني!':'برافو يا ليلى!'):lines[n%lines.length]);
  const item={text,hero,at:now,key};
  if(this._voiceBusy){
   if(important)this._voiceQueue=[item];
   return important;
  }
  this._say(item);return true;
 }
 _loadVoice(hero,key){
  const cacheKey=`${hero}-${key}`;
  if(this._voiceBuffers.has(cacheKey))return this._voiceBuffers.get(cacheKey);
  if(!this.context)return Promise.reject(new Error('Audio not unlocked'));
  const promise=fetch(`assets/audio/voices/${cacheKey}.mp3`)
   .then(r=>{if(!r.ok)throw new Error('Voice clip unavailable');return r.arrayBuffer();})
   .then(b=>this.context.decodeAudioData(b));
  this._voiceBuffers.set(cacheKey,promise);
  return promise;
 }
 _say(item){
  const {text,hero,key}=item;
  const duration=Math.max(1800,Math.min(6000,text.length*84));
  this.onSubtitle?.(text,hero,duration);
  if(!this.voiceVolume)return;
  this._voiceBusy=true;this._duck=.30;this._levels();const serial=++this._voiceSerial;let completed=false;
  const done=()=>{
   if(serial!==this._voiceSerial||completed)return;
   completed=true;this._voiceBusy=false;this._voiceSource=null;this._duck=1;this._levels();
   const next=this._voiceQueue.shift();
   if(next&&clock()-next.at<8000)setTimeout(()=>{if(serial===this._voiceSerial)this._say(next);},350);
  };
  if(!this.context)this.unlock();
  if(this.context&&this.voiceOutput){
   this._loadVoice(hero,key).then(buffer=>{
    if(serial!==this._voiceSerial||completed)return;
    const source=this.context.createBufferSource();source.buffer=buffer;source.connect(this.voiceOutput);
    this.voiceOutput.gain.value=this.voiceVolume;this._voiceSource=source;source.onended=done;
    this.onSubtitle?.(text,hero,Math.max(1800,buffer.duration*1000+350));
    source.start();
   }).catch(()=>{
    if(serial===this._voiceSerial)this._speakDevice(item,serial,done);
   });
  }else this._speakDevice(item,serial,done);
  setTimeout(()=>{if(serial===this._voiceSerial&&this._voiceBusy)done();},10000);
 }
 _speakDevice(item,serial,done){
  const {text,hero}=item,synth=typeof window!=='undefined'?window.speechSynthesis:null;
  this._refreshVoices();
  if(!synth||!this._voices.length||typeof SpeechSynthesisUtterance==='undefined'){done();return;}
  const u=new SpeechSynthesisUtterance(text);u.lang='ar-EG';
  u.voice=this._voices.find(v=>/^ar[-_]EG/i.test(v.lang))||this._voices[0];
  u.pitch=hero==='layla'?1.28:1.1;u.rate=hero==='layla'?1.04:.98;u.volume=this.voiceVolume;
  u.onend=done;u.onerror=done;
  try{synth.speak(u);}catch{done();}
 }
 stopVoice(){
  this._voiceSerial++;this._voiceQueue=[];this._voiceBusy=false;try{this._voiceSource?.stop();}catch{}this._voiceSource=null;
  if(typeof window!=='undefined')window.speechSynthesis?.cancel?.();
  this._duck=1;this._levels();
 }
}
