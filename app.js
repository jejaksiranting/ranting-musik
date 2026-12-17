'use strict';
/* RANTING Musik — komposisi prosedural Web Audio, deterministik dari seed.
   Gratis, milik sendiri, tanpa server/API. Riwayat di localStorage. */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const fmt=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function hashSeed(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

const GENRES=['Pop','Akustik','Dangdut ringan','Lo-fi','EDM','Rock','Balada','Anak ceria','Reggae'];
const MOODS=['Bahagia','Sedih','Semangat','Tenang','Romantis','Epik','Satir Gelap'];
const DURATIONS=[30,60,120,180,240,300,420];
const EXAMPLES=[
 'Lagu galau tentang rindu yang tak sampai, hujan di malam hari, piano lembut',
 'Lagu semangat pagi untuk memulai usaha, ceria dan penuh harapan',
 'Balada tentang ibu dan doa yang tak pernah putus',
 'Lagu anak ceria tentang bermain di taman bersama teman',
 'Dangdut ringan tentang joget santai di kampung halaman',
 'Reggae slow berat kritik sosial, satir gelap sinis tapi groovy, chorus dinyanyikan ramai'
];
const VOICES={
 'Serak Basah Emosional ★ Viral':{oct:-1,formants:[650,1080,2600],rasp:1,breath:.5,vib:5.2,bright:.55},
 'Serak Basah Galau':{oct:-1,formants:[600,1000,2400],rasp:.9,breath:.55,vib:4.8,bright:.45},
 'Serak Lembut Akustik':{oct:-1,formants:[620,1040,2500],rasp:.55,breath:.4,vib:4.6,bright:.5},
 'Emosional Power':{oct:0,formants:[720,1180,2800],rasp:.8,breath:.35,vib:5.6,bright:.7},
 'Perempuan Lembut':{oct:0,formants:[800,1250,3000],rasp:.08,breath:.25,vib:5.4,bright:.75},
 'Laki-laki Hangat':{oct:-1,formants:[640,1050,2550],rasp:.18,breath:.25,vib:4.9,bright:.55},
 'Anak Ceria':{oct:1,formants:[950,1500,3400],rasp:0,breath:.15,vib:6,bright:.9},
 'Pria Tegas Serak':{oct:-1,formants:[630,1020,2450],rasp:.55,breath:.3,vib:4.7,bright:.5,choirChorus:true},
 'Paduan Suara':{oct:0,formants:[750,1180,2850],rasp:.05,breath:.2,vib:5,bright:.7,choir:true},
 'Instrumental Murni':{oct:0,formants:[700,1100,2600],rasp:0,breath:0,vib:5,bright:.6,off:true}
};
const LEADS=['Piano','Gitar Akustik','Synth Lead','Strings','Suling'];
const BASS_STYLES=['Lembut','Groove','Sub','Walking'];
const KEYS=['Otomatis','C','D','E','F','G','A','B'];
const KEY_OFFSET={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const SCALE_MODES=['Otomatis','Mayor','Minor'];
const STRUCTURES=['Otomatis','Pop Standar','Balada Panjang','EDM Build-Drop'];
const SLIDERS={
 voice:[['rasp','Tingkat Serak',65],['wet','Kebasahan',70],['emotion','Emosi',75],['vibrato','Vibrato',55],['warmth','Kehangatan',60],['brightness','Kecerahan',55],['voiceReverb','Gema Suara',65],['voiceVol','Volume Suara',80]],
 music:[['drum','Intensitas Drum',65],['density','Kepadatan Aransemen',60],['energy','Energi',60],['complexity','Kompleksitas Melodi',55],['swing','Swing / Groove',20]],
 mix:[['mixLead','Volume Melodi',75],['mixBass','Volume Bass',70],['mixDrum','Volume Drum',70],['mixPad','Volume Pad',55],['reverb','Reverb',55],['delay','Delay',35],['eqBass','EQ Bass',50],['eqTreble','EQ Treble',50]]
};
const PRESETS={
 'Galau Viral YouTube':{genre:'Balada',mood:'Sedih',bpm:76,voice:'Serak Basah Emosional ★ Viral',lead:'Piano',bassStyle:'Lembut',structure:'Balada Panjang',modulate:true,rasp:65,wet:78,emotion:82,reverb:72,delay:45,energy:45,drum:45,density:55,prompt:EXAMPLES[0]},
 'Radio Pop':{genre:'Pop',mood:'Bahagia',bpm:104,voice:'Perempuan Lembut',lead:'Synth Lead',bassStyle:'Groove',structure:'Pop Standar',modulate:true,rasp:10,wet:40,emotion:60,energy:75,drum:75,density:70},
 'Akustik Hangat':{genre:'Akustik',mood:'Romantis',bpm:84,voice:'Serak Lembut Akustik',lead:'Gitar Akustik',bassStyle:'Lembut',structure:'Balada Panjang',rasp:45,wet:55,emotion:65,energy:45,drum:35,density:45},
 'Dangdut Modern':{genre:'Dangdut ringan',mood:'Semangat',bpm:112,voice:'Laki-laki Hangat',lead:'Synth Lead',bassStyle:'Groove',structure:'Pop Standar',rasp:25,wet:45,emotion:65,energy:85,drum:85,density:75,swing:35},
 'Lo-fi Santai':{genre:'Lo-fi',mood:'Tenang',bpm:72,voice:'Instrumental Murni',lead:'Piano',bassStyle:'Sub',structure:'Otomatis',rasp:0,wet:35,emotion:40,energy:35,drum:45,density:40,swing:55},
 'EDM Festival':{genre:'EDM',mood:'Semangat',bpm:128,voice:'Emosional Power',lead:'Synth Lead',bassStyle:'Sub',structure:'EDM Build-Drop',modulate:false,rasp:35,wet:50,emotion:80,energy:95,drum:95,density:85},
 'Balada Sinematik':{genre:'Balada',mood:'Epik',bpm:68,voice:'Emosional Power',lead:'Strings',bassStyle:'Lembut',structure:'Balada Panjang',modulate:true,rasp:40,wet:75,emotion:90,energy:60,drum:50,density:70,reverb:80},
 'Anak Ceria':{genre:'Anak ceria',mood:'Bahagia',bpm:116,voice:'Anak Ceria',lead:'Piano',bassStyle:'Walking',structure:'Pop Standar',rasp:0,wet:30,emotion:55,energy:80,drum:65,density:55},
 'Reggae Kritik Sosial':{genre:'Reggae',mood:'Satir Gelap',bpm:72,voice:'Pria Tegas Serak',lead:'Gitar Akustik',bassStyle:'Groove',structure:'Pop Standar',modulate:false,rasp:45,wet:55,emotion:80,vibrato:35,warmth:65,brightness:50,voiceReverb:55,voiceVol:85,drum:70,density:60,energy:70,complexity:50,swing:30,mixLead:70,mixBass:80,mixDrum:75,mixPad:45,reverb:60,delay:55,eqBass:58,eqTreble:50,prompt:'Reggae slow berat satir kritik sosial, gelap sinis tapi groovy, vokal pria tegas sedikit serak, chorus dinyanyikan ramai, dub delay'}
};
const DEFAULT_PRO={voice:'Serak Basah Emosional ★ Viral',lead:'Piano',bassStyle:'Lembut',keyNote:'Otomatis',scaleMode:'Otomatis',structure:'Otomatis',modulate:true};
[...SLIDERS.voice,...SLIDERS.music,...SLIDERS.mix].forEach(([k,,v])=>DEFAULT_PRO[k]=v);

let durationSel=180, current=null, history=[];
const LS_KEY='ranting-musik-history-v1';

/* ---------- Komposisi ---------- */
function moodTheory(mood,scaleMode){
  const minorMoods=['Sedih','Epik','Satir Gelap'];
  let minor=scaleMode==='Minor'?true:scaleMode==='Mayor'?false:minorMoods.includes(mood);
  const prog=minor
    ?(mood==='Epik'||mood==='Satir Gelap'?[[0,'m'],[10,'M'],[8,'M'],[10,'M']]:[[0,'m'],[8,'M'],[3,'M'],[10,'M']])
    :(mood==='Sedih'||mood==='Romantis'?[[9,'m'],[5,'M'],[0,'M'],[7,'M']]:[[0,'M'],[7,'M'],[9,'m'],[5,'M']]);
  return{minor,prog,scale:minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11]};
}
function sectionsFor(structure,totalBars){
  const plans={
    'Pop Standar':[['Intro',.08],['Verse',.22],['Chorus',.22],['Verse',.18],['Bridge',.1],['Chorus',.15],['Outro',.05]],
    'Balada Panjang':[['Intro',.1],['Verse',.24],['Chorus',.2],['Verse',.2],['Bridge',.1],['Chorus',.12],['Outro',.04]],
    'EDM Build-Drop':[['Intro',.12],['Verse',.18],['Chorus',.24],['Verse',.14],['Bridge',.1],['Chorus',.18],['Outro',.04]],
    'Otomatis':[['Intro',.09],['Verse',.23],['Chorus',.21],['Verse',.19],['Bridge',.1],['Chorus',.14],['Outro',.04]]
  };
  const plan=plans[structure]||plans['Otomatis'];
  const secs=[];let used=0;
  plan.forEach(([name,frac],i)=>{
    const bars=i===plan.length-1?totalBars-used:Math.max(1,Math.round(totalBars*frac));
    secs.push({name,startBar:used,bars});used+=bars;
  });
  return secs;
}
function compose(song){
  const p=song.pro,rand=rng(song.seed);
  const spb=60/song.bpm,totalBars=Math.max(4,Math.round(song.duration/(spb*4)));
  const th=moodTheory(song.mood,p.scaleMode);
  const keyOff=p.keyNote==='Otomatis'?[0,2,4,5,7,9][Math.floor(rand()*6)]:KEY_OFFSET[p.keyNote];
  const tonic=60+keyOff-(keyOff>6?12:0);
  const secs=sectionsFor(p.structure,totalBars);
  const secOfBar=b=>secs.find(s=>b>=s.startBar&&b<s.startBar+s.bars)||secs[secs.length-1];
  // Motif melodi 8 langkah (nada skala), dibentuk sekali lalu divariasikan.
  let deg=4;const motif=[];
  for(let i=0;i<8;i++){deg=clamp(deg+Math.floor(rand()*5)-2,0,13);motif.push(deg)}
  const scaleNote=d=>tonic+th.scale[((d%7)+7)%7]+12*Math.floor(d/7);
  const events=[];
  const energyBase={Bahagia:.75,Sedih:.45,Semangat:.9,Tenang:.35,Romantis:.5,Epik:.8,'Satir Gelap':.7}[song.mood]||.6;
  for(let bar=0;bar<totalBars;bar++){
    const sec=secOfBar(bar),barInSec=bar-sec.startBar;
    const lastChorus=sec.name==='Chorus'&&bar>=secs[5].startBar;
    const transpose=(p.modulate&&lastChorus)?2:0;
    const [rootOff,qual]=th.prog[bar%4];
    const root=tonic+rootOff+transpose-12;
    const chordTones=[0,qual==='m'?3:4,7].map(i=>root+12+i);
    const secEnergy={Intro:.35,Verse:.6,Chorus:1,Bridge:.5,Outro:.3}[sec.name];
    const energy=clamp(energyBase*secEnergy*(0.5+p.energy/100),.08,1.15);
    const t0=bar*4*spb;
    const human=()=> (rand()-.5)*0.012;
    // Pad akor
    events.push({t:t0,type:'pad',notes:chordTones,dur:4*spb,vel:.16+.2*energy*(p.density/100)});
    // Arpeggio
    if(p.density>25&&sec.name!=='Outro'){
      const steps=p.density>70?8:4;
      for(let i=0;i<steps;i++){
        if(rand()<.25)continue;
        events.push({t:t0+i*(4/steps)*spb+human(),type:'arp',midi:chordTones[i%3]+12,dur:spb*.9,vel:.10+.12*energy});
      }
    }
    // Skank gitar reggae: stab akor pendek di offbeat (ketuk "dan").
    if(song.genre==='Reggae'&&sec.name!=='Outro'){
      const skankBeats=sec.name==='Bridge'?[1.5,3.5]:[.5,1.5,2.5,3.5];
      skankBeats.forEach(beat=>{
        events.push({t:t0+beat*spb,type:'skank',notes:chordTones,dur:spb*.3,vel:(.16+.3*energy)*(p.density/100+.25)});
      });
    }
    // Bass
    const bassPatterns={'Lembut':[0,2],'Groove':[0,.75,1.5,2.5,3.5],'Sub':[0,2.5],'Walking':[0,1,2,3]};
    (bassPatterns[p.bassStyle]||[0,2]).forEach((beat,i)=>{
      let midi=root;
      if(p.bassStyle==='Walking')midi=root+[0,4,7,11][i%4]-(qual==='m'&&i===1?1:0);
      if(p.bassStyle==='Groove'&&i===3)midi=root+7;
      events.push({t:t0+beat*spb+human(),type:'bass',midi,dur:spb*.95,vel:.35+.4*energy});
    });
    // Drum 16 langkah
    if(sec.name!=='Intro'||barInSec>0){
      const pat=drumPattern(song.genre,sec.name);
      for(let s=0;s<16;s++){
        const kind=pat[s];if(!kind)continue;
        if(kind==='hat'&&rand()>p.drum/100+.25)continue;
        const swing=(s%2===1)?(p.swing/100)*spb*.22:0;
        events.push({t:t0+s*spb/4+swing,type:'drum',kind,vel:(.25+.75*(p.drum/100))*energy*(kind==='hat'?.45:1)});
      }
    }
    // Melodi + suara
    const sparse=sec.name==='Intro'||sec.name==='Outro'||sec.name==='Bridge';
    const shift=sec.name==='Chorus'?2:sec.name==='Bridge'?-1:0;
    const stepsPerBar=(p.complexity>70&&sec.name==='Chorus')?16:8;
    for(let i=0;i<stepsPerBar;i++){
      const mi=motif[Math.floor(i*8/stepsPerBar)%8];
      const restP=sparse?.55:sec.name==='Chorus'?.12:.28;
      if(rand()<restP*(1.2-p.complexity/140))continue;
      let d=mi+shift+(barInSec%2? (rand()<.3?1:0):0);
      let midi=scaleNote(d)+transpose;
      // Nada kuat menempel nada akor terdekat agar enak didengar.
      if(i%4===0){
        const cands=chordTones.concat(chordTones.map(n=>n+12));
        midi=cands.reduce((a,b)=>Math.abs(b-midi)<Math.abs(a-midi)?b:a);
      }
      const dur=spb*(stepsPerBar===16?.42:.85)*(sparse?1.7:1);
      const vel=clamp(.35+.6*energy,0,1);
      events.push({t:t0+i*(4/stepsPerBar)*spb+human(),type:'lead',midi,dur,vel:vel*.8,section:sec.name});
      if(!VOICES[p.voice].off){
        events.push({t:t0+i*(4/stepsPerBar)*spb+human(),type:'voice',midi:midi+12*VOICES[p.voice].oct,dur:dur*1.05,vel,section:sec.name,phraseEnd:i>=stepsPerBar-2});
      }
    }
  }
  events.forEach(e=>{e.t=Math.max(0,e.t)});
  events.sort((a,b)=>a.t-b.t);
  return{events,sections:secs,totalBars,spb};
}
function drumPattern(genre,section){
  const p=new Array(16).fill(null);
  const put=(kind,steps)=>steps.forEach(s=>p[s]=kind);
  const hats=[0,2,4,6,8,10,12,14];
  if(genre==='EDM'){put('kick',[0,4,8,12]);put('clap',[4,12]);put('hat',hats);put('ohat',[14]);}
  else if(genre==='Dangdut ringan'){put('kick',[0,6,8,14]);put('snare',[4,12]);put('hat',hats);put('tom',[10,15]);}
  else if(genre==='Lo-fi'){put('kick',[0,10]);put('snare',[4,12]);put('hat',[0,4,8,12]);}
  else if(genre==='Akustik'||genre==='Balada'){put('kick',[0,8]);put('brush',[4,12]);put('hat',[0,8]);}
  else if(genre==='Rock'){put('kick',[0,8,10]);put('snare',[4,12]);put('hat',hats);}
  else if(genre==='Anak ceria'){put('kick',[0,4,8,12]);put('clap',[4,12]);put('hat',hats);}
  else if(genre==='Reggae'){put('hat',[2,6,10,14]);put('brush',[4,12]);put('onedrop',[8]);}
  else{put('kick',[0,8]);put('snare',[4,12]);put('hat',hats);}
  if(section==='Bridge'&&genre!=='EDM'){for(let i=0;i<16;i++)if(p[i]==='hat'&&i%4)p[i]=null}
  return p;
}

/* ---------- Mesin audio ---------- */
const mtof=m=>440*Math.pow(2,(m-69)/12);
let LITE=false; // render unduhan lagu panjang: node lebih ramping agar cepat
let noiseBufCache=new WeakMap();
function noiseBuffer(ctx){
  if(noiseBufCache.has(ctx))return noiseBufCache.get(ctx);
  const buf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  noiseBufCache.set(ctx,buf);return buf;
}
function impulse(ctx,seconds,decay){
  const rate=ctx.sampleRate,len=Math.floor(rate*seconds),buf=ctx.createBuffer(2,len,rate);
  for(let c=0;c<2;c++){const d=buf.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,decay)}
  return buf;
}
function makeMaster(ctx,song,destination){
  const p=song.pro;
  const comp=ctx.createDynamicsCompressor();
  comp.threshold.value=-14;comp.knee.value=18;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.18;
  const eqLow=ctx.createBiquadFilter();eqLow.type='lowshelf';eqLow.frequency.value=180;eqLow.gain.value=(p.eqBass-50)/5;
  const eqHigh=ctx.createBiquadFilter();eqHigh.type='highshelf';eqHigh.frequency.value=5200;eqHigh.gain.value=(p.eqTreble-50)/5;
  eqLow.connect(eqHigh);eqHigh.connect(comp);comp.connect(destination);
  const verb=ctx.createConvolver();verb.buffer=impulse(ctx,LITE?1.1:1.8,2.8);
  const verbGain=ctx.createGain();verbGain.gain.value=p.reverb/100*.55;
  verb.connect(verbGain);verbGain.connect(eqLow);
  const delay=ctx.createDelay(1);delay.delayTime.value=60/song.bpm*.75;
  const fb=ctx.createGain();fb.gain.value=.32;
  const delayGain=ctx.createGain();delayGain.gain.value=p.delay/100*.4;
  delay.connect(fb);fb.connect(delay);delay.connect(delayGain);delayGain.connect(eqLow);
  const bus=vol=>{const g=ctx.createGain();g.gain.value=vol;g.connect(eqLow);return g};
  const lead=bus(p.mixLead/100*.8),bass=bus(p.mixBass/100),drum=bus(p.mixDrum/100),pad=bus(p.mixPad/100);
  // Bus suara: saturasi serak + basah (reverb/delay khusus suara).
  const voiceIn=ctx.createGain();voiceIn.gain.value=p.voiceVol/100;
  const shaper=ctx.createWaveShaper();
  const raspAmt=(p.rasp/100)*(VOICES[p.voice].rasp||0);
  const curve=new Float32Array(256);
  for(let i=0;i<256;i++){const x=i/128-1;curve[i]=Math.tanh(x*(1+raspAmt*3.2))/(1+raspAmt*.7)}
  shaper.curve=curve;
  const voiceDry=ctx.createGain();voiceDry.gain.value=.9;
  const voiceVerbSend=ctx.createGain();voiceVerbSend.gain.value=(p.wet/100)*.9+(p.voiceReverb/100)*.5;
  const voiceDelaySend=ctx.createGain();voiceDelaySend.gain.value=(p.wet/100)*.45;
  voiceIn.connect(shaper);shaper.connect(voiceDry);voiceDry.connect(eqLow);
  shaper.connect(voiceVerbSend);voiceVerbSend.connect(verb);
  shaper.connect(voiceDelaySend);voiceDelaySend.connect(delay);
  // Kiriman reverb/delay untuk melodi & pad.
  const leadVerb=ctx.createGain();leadVerb.gain.value=.35;lead.connect(leadVerb);leadVerb.connect(verb);
  const padVerb=ctx.createGain();padVerb.gain.value=.6;pad.connect(padVerb);padVerb.connect(verb);
  const leadDelay=ctx.createGain();leadDelay.gain.value=.5;lead.connect(leadDelay);leadDelay.connect(delay);
  return{lead,bass,drum,pad,voiceIn,comp};
}
function env(g,t,peak,a,dur,rel=.08){
  g.gain.setValueAtTime(0.0001,t);
  g.gain.exponentialRampToValueAtTime(Math.max(peak,.0002),t+a);
  g.gain.exponentialRampToValueAtTime(Math.max(peak*.55,.0002),t+Math.min(dur*.6,a+.18));
  g.gain.setTargetAtTime(0.0001,t+Math.max(a,dur-rel),rel/3);
}
function osc(ctx,type,freq,t,dur){
  const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(freq,t);
  o.start(t);o.stop(t+dur+.35);return o;
}
function playLead(ctx,dest,ev,song,sources){
  const p=song.pro,t=ev.t,f=mtof(ev.midi),g=ctx.createGain();g.connect(dest);
  const kind=p.lead;
  if(kind==='Piano'){
    env(g,t,ev.vel*.5,.004,ev.dur,.12);
    [1,2].forEach((h,i)=>{const o=osc(ctx,i?'sine':'triangle',f*h,t,ev.dur);const hg=ctx.createGain();hg.gain.value=[1,.3][i];o.connect(hg);hg.connect(g);sources.push(o)});
  }else if(kind==='Gitar Akustik'){
    env(g,t,ev.vel*.42,.003,ev.dur,.1);
    const flt=ctx.createBiquadFilter();flt.type='lowpass';flt.frequency.setValueAtTime(3200,t);flt.frequency.exponentialRampToValueAtTime(700,t+ev.dur);
    flt.connect(g);const o=osc(ctx,'sawtooth',f,t,ev.dur);o.connect(flt);sources.push(o);
    const o2=osc(ctx,'triangle',f*2,t,ev.dur);const g2=ctx.createGain();g2.gain.value=.25;o2.connect(g2);g2.connect(flt);sources.push(o2);
  }else if(kind==='Strings'){
    env(g,t,ev.vel*.3,.14,ev.dur,.2);
    [-6,0,6].forEach(det=>{const o=osc(ctx,'sawtooth',f,t,ev.dur);o.detune.value=det;const flt=ctx.createBiquadFilter();flt.type='lowpass';flt.frequency.value=2400;o.connect(flt);flt.connect(g);sources.push(o)});
  }else if(kind==='Suling'){
    env(g,t,ev.vel*.42,.05,ev.dur,.12);
    const o=osc(ctx,'sine',f,t,ev.dur);o.connect(g);sources.push(o);
    const vib=ctx.createOscillator();vib.frequency.value=5.4;const vg=ctx.createGain();vg.gain.value=f*.006;vib.connect(vg);vg.connect(o.frequency);vib.start(t+.12);vib.stop(t+ev.dur+.3);sources.push(vib);
    const n=ctx.createBufferSource();n.buffer=noiseBuffer(ctx);const nf=ctx.createBiquadFilter();nf.type='bandpass';nf.frequency.value=f*2;nf.Q.value=6;const ng=ctx.createGain();ng.gain.value=ev.vel*.05;n.connect(nf);nf.connect(ng);ng.connect(g);n.start(t);n.stop(t+ev.dur);sources.push(n);
  }else{ // Synth Lead
    env(g,t,ev.vel*.34,.02,ev.dur,.1);
    const flt=ctx.createBiquadFilter();flt.type='lowpass';flt.frequency.setValueAtTime(900,t);flt.frequency.exponentialRampToValueAtTime(3400,t+.09);flt.frequency.exponentialRampToValueAtTime(1100,t+ev.dur);
    flt.connect(g);
    [-4,4].forEach(det=>{const o=osc(ctx,'sawtooth',f,t,ev.dur);o.detune.value=det;o.connect(flt);sources.push(o)});
  }
}
function playVoice(ctx,dest,ev,song,sources){
  const p=song.pro,ch=VOICES[p.voice],t=ev.t,f=mtof(ev.midi);
  const emotion=p.emotion/100;
  const secBoost=ev.section==='Chorus'?1.25:ev.section==='Verse'?.8:1;
  const peak=ev.vel*.5*secBoost*(0.65+emotion*.55);
  const g=ctx.createGain();g.connect(dest);
  env(g,t,peak,.07,ev.dur,.16);
  const voices=(ch.choir||(ch.choirChorus&&ev.section==='Chorus'))?[-7,0,7]:[0];
  voices.forEach(det=>{
    const o=ctx.createOscillator();o.type='sawtooth';
    // Slide masuk nada + sedikit turun di akhir frasa (emosional).
    o.frequency.setValueAtTime(f*Math.pow(2,-(40+emotion*50)/1200),t);
    o.frequency.exponentialRampToValueAtTime(f,t+.11);
    if(ev.phraseEnd)o.frequency.setTargetAtTime(f*Math.pow(2,-35/1200),t+ev.dur*.75,.08);
    o.detune.value=det;
    // Vibrato muncul di ujung nada panjang.
    const vib=ctx.createOscillator();vib.frequency.value=ch.vib;
    const vg=ctx.createGain();vg.gain.setValueAtTime(0,t);
    vg.gain.linearRampToValueAtTime(f*.008*(p.vibrato/60),t+Math.max(.18,ev.dur*.8));
    vib.connect(vg);vg.connect(o.frequency);vib.start(t);vib.stop(t+ev.dur+.4);sources.push(vib);
    // Formant vokal "aah/ooh".
    const bright=(p.brightness/100)*.6+ch.bright*.6;
    ch.formants.slice(0,LITE?2:3).forEach((ff,i)=>{
      const bp=ctx.createBiquadFilter();bp.type='bandpass';
      bp.frequency.value=ff*(0.85+bright*.35)*(1+(p.warmth-50)/600);
      bp.Q.value=[7,9,11][i];
      const fg=ctx.createGain();fg.gain.value=[1,.55,.22][i]*(i===2?bright:1);
      o.connect(bp);bp.connect(fg);fg.connect(g);
    });
    const body=ctx.createBiquadFilter();body.type='lowpass';body.frequency.value=900+(p.warmth)*9;
    const bg=ctx.createGain();bg.gain.value=.35;o.connect(body);body.connect(bg);bg.connect(g);
    o.start(t);o.stop(t+ev.dur+.4);sources.push(o);
  });
  // Napas serak.
  const rasp=(p.rasp/100)*ch.rasp;
  if(!LITE&&(rasp>.03||ch.breath>0)){
    const n=ctx.createBufferSource();n.buffer=noiseBuffer(ctx);n.loop=true;
    const nf=ctx.createBiquadFilter();nf.type='bandpass';nf.frequency.value=2600;nf.Q.value=.8;
    const ng=ctx.createGain();
    const chorusBoost=ev.section==='Chorus'?1.5:1;
    ng.gain.setValueAtTime(0.0001,t);
    ng.gain.exponentialRampToValueAtTime(Math.max(peak*(rasp*.5+ch.breath*.08)*chorusBoost,.0002),t+.06);
    ng.gain.setTargetAtTime(0.0001,t+ev.dur*.8,.05);
    n.connect(nf);nf.connect(ng);ng.connect(dest);
    n.start(t);n.stop(t+ev.dur+.3);sources.push(n);
  }
}
function playDrum(ctx,dest,ev,sources){
  const t=ev.t,v=ev.vel;
  const noise=(type,freq,q,peak,dur)=>{
    const n=ctx.createBufferSource();n.buffer=noiseBuffer(ctx);
    const flt=ctx.createBiquadFilter();flt.type=type;flt.frequency.value=freq;flt.Q.value=q;
    const g=ctx.createGain();g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    n.connect(flt);flt.connect(g);g.connect(dest);n.start(t);n.stop(t+dur+.05);sources.push(n);
  };
  const tone=(f0,f1,peak,dur,type='sine')=>{
    const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(f1,1),t+dur);
    const g=ctx.createGain();g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+.05);sources.push(o);
  };
  if(ev.kind==='onedrop'){tone(150,45,v*.95,.26);noise('bandpass',1900,.7,v*.5,.16);tone(195,140,v*.3,.1,'triangle')}
  else if(ev.kind==='kick')tone(150,45,v*.9,.24);
  else if(ev.kind==='snare'){noise('bandpass',1900,.7,v*.55,.16);tone(195,140,v*.3,.1,'triangle')}
  else if(ev.kind==='clap'){[0,.012,.024].forEach(d=>{const e={...ev,t:t+d};const n=ctx.createBufferSource();n.buffer=noiseBuffer(ctx);const flt=ctx.createBiquadFilter();flt.type='bandpass';flt.frequency.value=1400;flt.Q.value=1.4;const g=ctx.createGain();g.gain.setValueAtTime(v*.4,e.t);g.gain.exponentialRampToValueAtTime(.0001,e.t+.14);n.connect(flt);flt.connect(g);g.connect(dest);n.start(e.t);n.stop(e.t+.2);sources.push(n)})}
  else if(ev.kind==='hat')noise('highpass',7600,.7,v*.5,.05);
  else if(ev.kind==='ohat')noise('highpass',7600,.7,v*.45,.28);
  else if(ev.kind==='brush')noise('bandpass',3200,.5,v*.4,.2);
  else if(ev.kind==='tom')tone(190,95,v*.55,.22);
}
function scheduleEvent(ctx,master,ev,song,sources){
  if(ev.type==='lead')playLead(ctx,master.lead,ev,song,sources);
  else if(ev.type==='voice')playVoice(ctx,master.voiceIn,ev,song,sources);
  else if(ev.type==='drum')playDrum(ctx,master.drum,ev,sources);
  else if(ev.type==='bass'){
    const g=ctx.createGain();g.connect(master.bass);env(g,ev.t,ev.vel*.55,.008,ev.dur,.08);
    const o=osc(ctx,song.pro.bassStyle==='Sub'?'sine':'triangle',mtof(ev.midi),ev.t,ev.dur);o.connect(g);sources.push(o);
    if(song.pro.bassStyle!=='Sub'){const o2=osc(ctx,'sine',mtof(ev.midi-12),ev.t,ev.dur);const g2=ctx.createGain();g2.gain.value=.5;o2.connect(g2);g2.connect(g);sources.push(o2)}
  }
  else if(ev.type==='pad'){
    ev.notes.slice(0,LITE?2:3).forEach(midi=>{
      const g=ctx.createGain();g.connect(master.pad);env(g,ev.t,ev.vel,.35,ev.dur,.5);
      [-4].forEach(det=>{const o=osc(ctx,'sawtooth',mtof(midi),ev.t,ev.dur);o.detune.value=det;const flt=ctx.createBiquadFilter();flt.type='lowpass';flt.frequency.value=1500;o.connect(flt);flt.connect(g);sources.push(o)});
    });
  }
  else if(ev.type==='skank'){
    ev.notes.forEach((midi,i)=>{
      const t=ev.t+i*.008;
      const g=ctx.createGain();g.connect(master.lead);env(g,t,ev.vel*.4,.003,ev.dur,.05);
      const flt=ctx.createBiquadFilter();flt.type='lowpass';
      flt.frequency.setValueAtTime(2600,t);flt.frequency.exponentialRampToValueAtTime(800,t+ev.dur);
      flt.connect(g);
      const o=osc(ctx,'sawtooth',mtof(midi),t,ev.dur);o.connect(flt);sources.push(o);
    });
  }
  else if(ev.type==='arp'){
    const g=ctx.createGain();g.connect(master.lead);env(g,ev.t,ev.vel,.005,ev.dur,.08);
    const o=osc(ctx,'triangle',mtof(ev.midi),ev.t,ev.dur);o.connect(g);sources.push(o);
  }
}

/* ---------- Pemutar realtime (lookahead scheduler) ---------- */
let actx=null,analyser=null,master=null,comp=null;
let playing=false,offset=0,startedAt=0,schedTimer=null,rafId=null,evIndex=0,activeSources=[];
function ensureCtx(){
  if(!actx){
    actx=new (window.AudioContext||window.webkitAudioContext)();
    analyser=actx.createAnalyser();analyser.fftSize=256;analyser.connect(actx.destination);
  }
  if(actx.state==='suspended')actx.resume();
  return actx;
}
function stopSources(){activeSources.forEach(s=>{try{s.stop()}catch(e){}});activeSources=[]}
function startPlayback(from){
  if(!current)return;
  ensureCtx();stopPlayback(false);
  comp=compose(current);
  master=makeMaster(actx,current,analyser);
  offset=clamp(from,0,current.duration-.05);
  startedAt=actx.currentTime+.06;
  evIndex=comp.events.findIndex(e=>e.t>=offset-.01);if(evIndex<0)evIndex=comp.events.length;
  playing=true;$('btnPlay').textContent='Jeda';
  const tick=()=>{
    if(!playing)return;
    const pos=offset+(actx.currentTime-startedAt);
    const ahead=pos+.45;
    while(evIndex<comp.events.length&&comp.events[evIndex].t<ahead){
      const ev={...comp.events[evIndex]};
      ev.t=startedAt+(ev.t-offset);
      if(ev.t>=actx.currentTime-.02)scheduleEvent(actx,master,ev,current,activeSources);
      evIndex++;
    }
    if(activeSources.length>600)activeSources=activeSources.slice(-300);
  };
  tick();schedTimer=setInterval(tick,110);
  drawLoop();
}
function position(){return playing?offset+(actx.currentTime-startedAt):offset}
function pausePlayback(){
  if(!playing)return;
  offset=clamp(position(),0,current.duration);
  stopPlayback(false);$('btnPlay').textContent='Putar';updateProgress();
}
function stopPlayback(reset=true){
  playing=false;
  if(schedTimer)clearInterval(schedTimer);schedTimer=null;
  stopSources();
  if(reset){offset=0;$('btnPlay').textContent='Putar';updateProgress()}
}
function drawLoop(){
  cancelAnimationFrame(rafId);
  const cv=$('visualizer'),c=cv.getContext('2d');
  const draw=()=>{
    const W=cv.width,H=cv.height;c.clearRect(0,0,W,H);
    c.fillStyle='#08130c';c.fillRect(0,0,W,H);
    if(analyser){
      const data=new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(data);
      const bars=48,bw=W/bars;
      for(let i=0;i<bars;i++){
        const v=data[Math.floor(i/bars*data.length*.72)]/255;
        const h=Math.max(3,v*H);
        c.fillStyle=i%6===0?'#f59e0b':'#4ade80';
        c.fillRect(i*bw+2,H-h,bw-4,h);
      }
    }
    if(current){
      const pos=position();
      if(playing&&pos>=current.duration){stopPlayback(true);setStatus('Lagu selesai.');return}
      updateProgress();
    }
    rafId=requestAnimationFrame(draw);
  };
  draw();
}
function updateProgress(){
  if(!current)return;
  const pos=clamp(position(),0,current.duration);
  $('progress').value=Math.round(pos/current.duration*1000);
  $('timeNow').textContent=fmt(pos);$('timeTotal').textContent=fmt(current.duration);
  const lines=[...document.querySelectorAll('#karaoke p')];
  if(lines.length){
    const frac=clamp((pos/current.duration-.06)/.9,0,.999);
    const idx=Math.floor(frac*lines.length);
    lines.forEach((el,i)=>el.classList.toggle('active',i===idx));
  }
}

/* ---------- Render unduhan WAV/MP3 ---------- */
async function renderBuffer(song,onProgress){
  LITE=song.duration>120;
  const sr=song.duration>120?22050:44100;
  const ctx=new OfflineAudioContext(2,Math.ceil(sr*(song.duration+1.2)),sr);
  const m=makeMaster(ctx,song,ctx.destination);
  const c=compose(song),sources=[];
  c.events.forEach(ev=>{if(ev.t<song.duration)scheduleEvent(ctx,m,ev,song,sources)});
  const steps=20;
  for(let i=1;i<steps;i++){
    ctx.suspend(song.duration*i/steps).then(()=>{onProgress(Math.round(i/steps*70));ctx.resume()});
  }
  const buf=await ctx.startRendering();LITE=false;
  onProgress(72);
  return buf;
}
function bufferToWav(buf){
  const nCh=2,sr=buf.sampleRate,len=buf.length,bytes=44+len*nCh*2;
  const ab=new ArrayBuffer(bytes),v=new DataView(ab);
  const wstr=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  wstr(0,'RIFF');v.setUint32(4,bytes-8,true);wstr(8,'WAVEfmt ');
  v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,nCh,true);
  v.setUint32(24,sr,true);v.setUint32(28,sr*nCh*2,true);v.setUint16(32,nCh*2,true);v.setUint16(34,16,true);
  wstr(36,'data');v.setUint32(40,len*nCh*2,true);
  const L=buf.getChannelData(0),R=buf.getChannelData(1);
  let o=44;
  for(let i=0;i<len;i++){
    v.setInt16(o,clamp(L[i],-1,1)*32767,true);o+=2;
    v.setInt16(o,clamp(R[i],-1,1)*32767,true);o+=2;
  }
  return new Blob([ab],{type:'audio/wav'});
}
async function bufferToMp3(buf,onProgress){
  const sr=buf.sampleRate,kbps=sr>22050?160:128;
  const enc=new lamejs.Mp3Encoder(2,sr,kbps);
  const L=buf.getChannelData(0),R=buf.getChannelData(1),chunk=1152*40,parts=[];
  const to16=f=>{const a=new Int16Array(f.length);for(let i=0;i<f.length;i++)a[i]=clamp(f[i],-1,1)*32767;return a};
  for(let i=0;i<buf.length;i+=chunk){
    const end=Math.min(buf.length,i+chunk);
    const data=enc.encodeBuffer(to16(L.subarray(i,end)),to16(R.subarray(i,end)));
    if(data.length)parts.push(new Uint8Array(data));
    onProgress(72+Math.round(i/buf.length*26));
    await new Promise(r=>setTimeout(r,0));
  }
  const end=enc.flush();if(end.length)parts.push(new Uint8Array(end));
  return new Blob(parts,{type:'audio/mpeg'});
}
function saveBlob(blob,name){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
const fileBase=t=>(t||'ranting-musik').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'ranting-musik';
async function download(kind){
  if(!current){setStatus('Buat atau pilih lagu dulu sebelum mengunduh.');return}
  const btn=kind==='wav'?$('btnWav'):$('btnMp3');
  btn.disabled=true;
  setStatus('Menyiapkan '+kind.toUpperCase()+'… 0%');
  try{
    const buf=await renderBuffer(current,p=>setStatus('Menyiapkan '+kind.toUpperCase()+'… '+p+'%'));
    let blob;
    if(kind==='wav'){blob=bufferToWav(buf);setStatus('Menyiapkan WAV… 100%')}
    else blob=await bufferToMp3(buf,p=>setStatus('Menyiapkan MP3… '+p+'%'));
    saveBlob(blob,fileBase(current.title)+'.'+kind);
    setStatus(kind.toUpperCase()+' selesai dan sedang diunduh ('+(blob.size/1048576).toFixed(1)+' MB).');
  }catch(e){setStatus('Unduhan gagal: '+e.message)}
  btn.disabled=false;
}

/* ---------- UI & riwayat ---------- */
function setStatus(msg){$('status').textContent=msg}
function fillSelect(id,items){const el=$(id);el.innerHTML='';items.forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v;el.appendChild(o)})}
function buildSliders(containerId,defs){
  const box=$(containerId);box.innerHTML='';
  defs.forEach(([key,label,val])=>{
    const row=document.createElement('div');row.className='slider-row';
    row.innerHTML='<label for="sl-'+key+'">'+label+'</label><input id="sl-'+key+'" type="range" min="0" max="100" value="'+val+'"><output id="out-'+key+'">'+val+'</output>';
    box.appendChild(row);
    row.querySelector('input').addEventListener('input',e=>{$('out-'+key).textContent=e.target.value});
  });
}
function readPro(){
  const pro={voice:$('voice').value,lead:$('lead').value,bassStyle:$('bassStyle').value,
    keyNote:$('keyNote').value,scaleMode:$('scaleMode').value,structure:$('structure').value,
    modulate:$('modulate').checked};
  [...SLIDERS.voice,...SLIDERS.music,...SLIDERS.mix].forEach(([k])=>pro[k]=Number($('sl-'+k).value));
  return pro;
}
function applyPro(pro){
  const p={...DEFAULT_PRO,...(pro||{})};
  $('voice').value=p.voice;$('lead').value=p.lead;$('bassStyle').value=p.bassStyle;
  $('keyNote').value=p.keyNote;$('scaleMode').value=p.scaleMode;$('structure').value=p.structure;
  $('modulate').checked=!!p.modulate;
  [...SLIDERS.voice,...SLIDERS.music,...SLIDERS.mix].forEach(([k])=>{
    $('sl-'+k).value=p[k];$('out-'+k).textContent=p[k];
  });
}
function autoTitle(prompt){
  const words=(prompt||'Lagu Baru').replace(/[^\p{L}\p{N} ]/gu,'').split(/\s+/).filter(Boolean).slice(0,6);
  return words.map(w=>w[0].toUpperCase()+w.slice(1)).join(' ')||'Lagu Baru';
}
function makeSong(variation){
  const prompt=$('prompt').value.trim()||'Lagu galau tentang rindu dan harapan';
  const pro=readPro();
  const base=[prompt,$('genre').value,$('mood').value,$('bpm').value,durationSel,pro.voice,pro.lead].join('|');
  const seed=variation?Math.floor(Math.random()*4294967295):hashSeed(base);
  return{
    id:'lagu-'+Date.now()+'-'+Math.floor(Math.random()*9999),
    title:$('title').value.trim()||autoTitle(prompt),prompt,
    lyrics:$('lyrics').value.trim(),genre:$('genre').value,mood:$('mood').value,
    bpm:Number($('bpm').value),duration:durationSel,seed,pro,
    createdAt:new Date().toISOString(),favorite:false
  };
}
function summary(song){
  return song.genre+' · '+song.mood+' · '+song.bpm+' BPM · '+fmt(song.duration)+
    ' · Suara: '+song.pro.voice+' · Lead: '+song.pro.lead+' · Bass: '+song.pro.bassStyle+
    (song.pro.modulate?' · Naik nada di chorus terakhir':'');
}
function setCurrent(song,autoplay){
  current=song;offset=0;
  $('nowTitle').textContent=song.title;
  $('nowMeta').textContent=summary(song);
  $('btnFav').textContent=song.favorite?'★ Favorit':'Favoritkan';
  const sr=song.duration>120?22050:44100;
  $('downloadInfo').textContent='Perkiraan ukuran: WAV ±'+(sr*song.duration*4/1048576).toFixed(1)+' MB'+
    (song.duration>120?' (lagu panjang dirender 22,05 kHz agar ringan)':'')+
    ' · MP3 ±'+(song.duration*(sr>22050?160:128)/8/1024).toFixed(1)+' MB';
  const lines=song.lyrics?song.lyrics.split('\n').map(s=>s.trim()).filter(Boolean):[];
  $('karaoke').innerHTML=lines.map(l=>'<p>'+l.replace(/</g,'&lt;')+'</p>').join('');
  updateProgress();drawLoop();
  if(autoplay)startPlayback(0);
}
function saveHistory(){try{localStorage.setItem(LS_KEY,JSON.stringify(history))}catch(e){setStatus('Riwayat gagal disimpan: penyimpanan browser penuh.')}}
function loadHistory(){
  try{history=JSON.parse(localStorage.getItem(LS_KEY)||'[]')}catch(e){history=[]}
  if(!Array.isArray(history))history=[];
  renderHistory();
}
function renderHistory(){
  const box=$('history');
  if(!history.length){box.innerHTML='<div class="empty">Belum ada lagu di riwayat. Buat lagu pertamamu di atas.</div>';return}
  box.innerHTML='';
  history.forEach(song=>{
    const el=document.createElement('div');el.className='history-item';
    const when=new Date(song.createdAt).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'});
    el.innerHTML='<div><h3>'+(song.favorite?'★ ':'')+escapeHtml(song.title)+'</h3><p>'+escapeHtml(summary(song))+'</p><p>'+when+'</p></div>';
    const acts=document.createElement('div');acts.className='history-actions';
    const mk=(label,fn)=>{const b=document.createElement('button');b.className='btn ghost';b.type='button';b.textContent=label;b.onclick=fn;acts.appendChild(b)};
    mk('Putar',()=>{loadSongToForm(song);setCurrent(song,true);setStatus('Memutar dari riwayat: '+song.title)});
    mk(song.favorite?'★ Favorit':'Favoritkan',()=>{song.favorite=!song.favorite;saveHistory();renderHistory();if(current&&current.id===song.id)setCurrent(song,false)});
    mk('Hapus',()=>{
      if(current&&current.id===song.id){stopPlayback(true);current=null;$('nowTitle').textContent='Belum ada lagu';$('nowMeta').textContent='Buat lagu pertamamu, atau pilih dari riwayat di bawah.';$('karaoke').innerHTML=''}
      history=history.filter(h=>h.id!==song.id);saveHistory();renderHistory();setStatus('Lagu dihapus dari riwayat.');
    });
    el.appendChild(acts);box.appendChild(el);
  });
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function loadSongToForm(song){
  $('prompt').value=song.prompt;$('title').value=song.title;$('lyrics').value=song.lyrics||'';
  $('genre').value=song.genre;$('mood').value=song.mood;$('bpm').value=song.bpm;
  $('bpmLabel').textContent=song.bpm+' BPM';
  durationSel=song.duration;markDurations();applyPro(song.pro);
  setMode(true);
}
function markDurations(){
  [...$('durations').children].forEach(ch=>ch.classList.toggle('active',Number(ch.dataset.sec)===durationSel));
}
function setMode(pro){
  $('proPanel').classList.toggle('hidden',!pro);
  $('modePro').classList.toggle('active',pro);
  $('modeSimple').classList.toggle('active',!pro);
}
function applyPreset(name){
  const p=PRESETS[name];if(!p)return;
  if(p.prompt)$('prompt').value=p.prompt;
  $('genre').value=p.genre;$('mood').value=p.mood;$('bpm').value=p.bpm;
  $('bpmLabel').textContent=p.bpm+' BPM';
  const pro={...DEFAULT_PRO,...p};delete pro.genre;delete pro.mood;delete pro.bpm;delete pro.prompt;
  applyPro(pro);setMode(true);
  setStatus('Preset "'+name+'" terpasang. Tekan Buat Musik untuk mendengarnya.');
}
function makeLyrics(){
  const prompt=$('prompt').value.trim()||'rindu yang tak sampai';
  const tema=prompt.replace(/^(lagu|balada|dangdut|pop)\s+/i,'').split(',')[0];
  $('lyrics').value=[
    'Di malam sunyi kuingat '+tema,
    'Bayangmu hadir di setiap doa',
    'Hati ini masih menyimpan nama',
    'Meski jarak memisahkan kita','',
    'Biarlah rindu ini jadi lagu',
    'Serak suaraku memanggil namamu',
    'Jika takdir mempertemukan lagi',
    'Kan kujaga cinta sepenuh hati'
  ].join('\n');
  setStatus('Contoh lirik dibuat dari prompt. Silakan edit sesukamu.');
}
let previewSources=[];
function previewVoice(){
  ensureCtx();
  if(previewSources.length){previewSources.forEach(s=>{try{s.stop()}catch(e){}});previewSources=[];$('btnPreview').textContent='Dengar Contoh Suara';return}
  const pro=readPro();
  const song={bpm:76,pro};
  const m=makeMaster(actx,song,analyser);
  const notes=[64,62,60,62,64,67,64];
  const t0=actx.currentTime+.08;
  notes.forEach((midi,i)=>{
    scheduleEvent(actx,m,{t:t0+i*.42,type:'voice',midi:midi+12*VOICES[pro.voice].oct,dur:.5,vel:.85,section:i>4?'Chorus':'Verse',phraseEnd:i===notes.length-1},song,previewSources);
    scheduleEvent(actx,m,{t:t0+i*.42,type:'lead',midi,dur:.5,vel:.35,section:'Verse'},song,previewSources);
  });
  $('btnPreview').textContent='Hentikan Contoh';
  setStatus('Memutar contoh karakter: '+pro.voice);
  setTimeout(()=>{previewSources=[];$('btnPreview').textContent='Dengar Contoh Suara'},notes.length*420+900);
}
function createAndPlay(variation){
  const song=makeSong(variation);
  history.unshift(song);saveHistory();renderHistory();
  setCurrent(song,true);
  setStatus((variation?'Variasi baru':'Lagu')+' "'+song.title+'" dibuat dan langsung diputar. Tersimpan di riwayat.');
}
function init(){
  fillSelect('genre',GENRES);fillSelect('mood',MOODS);
  fillSelect('voice',Object.keys(VOICES));fillSelect('lead',LEADS);
  fillSelect('bassStyle',BASS_STYLES);fillSelect('keyNote',KEYS);
  fillSelect('scaleMode',SCALE_MODES);fillSelect('structure',STRUCTURES);
  $('genre').value='Balada';$('mood').value='Sedih';
  buildSliders('voiceSliders',SLIDERS.voice);
  buildSliders('musicSliders',SLIDERS.music);
  buildSliders('mixSliders',SLIDERS.mix);
  applyPro({...DEFAULT_PRO,...PRESETS['Galau Viral YouTube']});
  EXAMPLES.forEach(ex=>{
    const b=document.createElement('button');b.className='chip';b.type='button';b.textContent=ex;
    b.onclick=()=>{$('prompt').value=ex;setStatus('Contoh prompt terpasang.')};
    $('examples').appendChild(b);
  });
  DURATIONS.forEach(sec=>{
    const b=document.createElement('button');b.className='chip';b.type='button';b.dataset.sec=sec;
    b.textContent=sec<60?sec+' detik':(sec/60)+' menit';
    b.onclick=()=>{durationSel=sec;markDurations()};
    $('durations').appendChild(b);
  });
  markDurations();
  Object.keys(PRESETS).forEach(name=>{
    const b=document.createElement('button');b.className='chip';b.type='button';b.textContent=name;
    b.onclick=()=>applyPreset(name);$('presets').appendChild(b);
  });
  $('bpm').addEventListener('input',e=>$('bpmLabel').textContent=e.target.value+' BPM');
  $('btnLyrics').onclick=makeLyrics;
  $('modeSimple').onclick=()=>setMode(false);
  $('modePro').onclick=()=>setMode(true);
  $('btnPreview').onclick=previewVoice;
  $('btnCreate').onclick=()=>createAndPlay(false);
  $('btnVariation').onclick=()=>createAndPlay(true);
  $('btnPlay').onclick=()=>{
    if(!current){setStatus('Buat atau pilih lagu dulu.');return}
    if(playing)pausePlayback();else startPlayback(offset>=current.duration-.1?0:offset);
  };
  $('btnStop').onclick=()=>stopPlayback(true);
  $('btnFav').onclick=()=>{
    if(!current)return;
    current.favorite=!current.favorite;
    const h=history.find(x=>x.id===current.id);if(h)h.favorite=current.favorite;
    saveHistory();renderHistory();setCurrent(current,false);
  };
  $('btnWav').onclick=()=>download('wav');
  $('btnMp3').onclick=()=>download('mp3');
  $('progress').addEventListener('input',e=>{
    if(!current)return;
    const target=Number(e.target.value)/1000*current.duration;
    if(playing)startPlayback(target);else{offset=target;updateProgress()}
  });
  $('btnExport').onclick=()=>{
    saveBlob(new Blob([JSON.stringify(history,null,2)],{type:'application/json'}),'ranting-musik-cadangan.json');
    setStatus('Cadangan riwayat diekspor ('+history.length+' lagu).');
  };
  $('importFile').addEventListener('change',async e=>{
    const file=e.target.files[0];if(!file)return;
    try{
      const data=JSON.parse(await file.text());
      if(!Array.isArray(data))throw new Error('format tidak dikenal');
      const ids=new Set(history.map(h=>h.id));
      const added=data.filter(s=>s&&s.id&&!ids.has(s.id));
      history=[...added,...history];saveHistory();renderHistory();
      setStatus('Impor selesai: '+added.length+' lagu ditambahkan.');
    }catch(err){setStatus('Impor gagal: '+err.message)}
    e.target.value='';
  });
  loadHistory();drawLoop();
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  }
  let deferredPrompt=null;
  window.addEventListener('beforeinstallprompt',e=>{
    e.preventDefault();deferredPrompt=e;$('btnInstall').classList.remove('hidden');
  });
  $('btnInstall').onclick=async()=>{
    if(!deferredPrompt)return;
    deferredPrompt.prompt();await deferredPrompt.userChoice;
    deferredPrompt=null;$('btnInstall').classList.add('hidden');
  };
}
document.addEventListener('DOMContentLoaded',init);
