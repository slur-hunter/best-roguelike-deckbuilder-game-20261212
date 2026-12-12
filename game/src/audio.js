// audio.js — WebAudio blips, no assets. Silent until first user gesture.
let ctx = null;
export function blip(freq=440, dur=0.09, type='square', gain=0.04){
  try{
    if(!ctx) ctx = new (window.AudioContext||window.webkitAudioContext)();
    if(ctx.state==='suspended') ctx.resume();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime+dur);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime+dur);
  }catch(e){ /* audio is decoration, never a crash */ }
}
export const sfx = {
  card:()=>blip(660,0.07), hit:()=>blip(180,0.12,'sawtooth',0.06),
  block:()=>blip(320,0.1,'triangle'), coin:()=>{blip(990,0.08);setTimeout(()=>blip(1320,0.1),70);},
  hurt:()=>blip(120,0.16,'sawtooth',0.07), win:()=>{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>blip(f,0.14,'triangle',0.06),i*110));},
};
