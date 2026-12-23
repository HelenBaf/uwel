// Original, browser-synthesized instruments. No audio recording or sample downloads.
export const midiHz=n=>440*2**((n-69)/12);
export class StudioAudio {
 constructor(){this.ctx=null;this.bus=null;this.noise=null;this.enabled=false;this.volume=.55;this.power=true;}
 async enable(){const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return false;
 if(!this.ctx){this.ctx=new C();const c=this.ctx;this.bus=c.createGain();this.bus.gain.value=this.volume*.65;const limiter=c.createDynamicsCompressor();limiter.threshold.value=-12;limiter.ratio.value=8;this.bus.connect(limiter).connect(c.destination);this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate);const a=this.noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}
 try{if(this.ctx.state==='suspended')await this.ctx.resume();this.enabled=this.ctx.state==='running';return this.enabled}catch{return false}}
 setVolume(v){this.volume=Math.max(0,Math.min(1,v));if(this.bus)this.bus.gain.setTargetAtTime(this.volume*.65,this.ctx.currentTime,.02)}
 mute(on){this.power=!on;}
 osc(type,f,t,d,amp,end=f){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+d*.7);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(this.bus);o.start(t);o.stop(t+d+.015)}
 burst(t,d,amp,filter,freq){const c=this.ctx,s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=this.noise;f.type=filter;f.frequency.value=freq;g.gain.setValueAtTime(amp,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f).connect(g).connect(this.bus);s.start(t);s.stop(t+d+.01)}
 async hit(kind,n=60,delay=0){if(!this.power||!await this.enable())return false;const t=this.ctx.currentTime+.006+delay,f=midiHz(n);
 switch(kind){case 'kick':this.osc('sine',138,t,.32,.70,45);this.burst(t,.018,.17,'lowpass',1500);break;
 case 'snare':this.burst(t,.19,.45,'bandpass',1750);this.osc('triangle',185,t,.10,.15,135);break;
 case 'hat':this.burst(t,.10,.24,'highpass',6800);break;
 case 'crash':this.burst(t,.8,.17,'highpass',4600);break;
 case 'tom':this.osc('sine',142,t,.30,.43,85);this.osc('triangle',188,t,.16,.10,115);break;
 case 'bass':this.osc('triangle',f/2,t,.54,.25);this.osc('sine',f/2,t,.56,.15);break;
 case 'guitar':this.osc('triangle',f,t,.63,.20);this.osc('sine',f*2,t,.24,.11);this.osc('triangle',f*3,t,.10,.035);break;
 case 'speaker':this.osc('sine',220,t,.28,.12);this.osc('sine',440,t+.32,.28,.12);this.osc('sine',880,t+.64,.24,.09);break;
 case 'pet':this.osc('sine',520,t,.10,.05,360);this.osc('sine',410,t+.11,.13,.04,580);break;
 default:this.osc('triangle',f,t,.58,.22);this.osc('sine',f*2,t,.28,.07);this.osc('sine',f*3,t,.16,.035);}
 return true}
 async chord(notes){if(!await this.enable())return;for(let i=0;i<notes.length;i++)await this.hit('guitar',notes[i],i*.035)}
}
