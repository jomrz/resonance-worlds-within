// The house and Baths share progress on this origin. Keep a session fallback
// for browsers which restrict persistent storage.
const key='resonance.undertone.1'
export function progress(){
 for(const name of ['localStorage','sessionStorage']){
  try{const v=window[name].getItem(key);if(v==='crossed'||v==='tuned'||v==='called')return v}catch{}
 }
 return ''
}
export function remember(stage){
 for(const name of ['localStorage','sessionStorage']){
  try{window[name].setItem(key,stage)}catch{}
 }
}

export const origin=-90
export const inWing=p=>p.x<origin+10
export const floor=z=>-Math.min(3.6,Math.max(0,z-17)*.45)
export function passage(x,z,open,r=.34){
 const a=Math.abs(x-origin)
 if(z<8+r||z>44-r)return false
 if(z<25+r)return a<(z<17-r?2.1:1.85)-r
 if(a>5.68-r)return false
 if(z>29-r&&z<37+r)return open&&a<1.55-r
 return true
}
export function resonance(saved=progress()){
 let called=!!saved,stable=saved==='tuned'||saved==='crossed',crossed=saved==='crossed'
 let observing=false,hz=2,hold=0,raised=stable?1:0
 return {
  get called(){return called},get stable(){return stable},get crossed(){return crossed},
  get observing(){return observing},get hz(){return hz},get hold(){return hold},
  get raised(){return raised},get open(){return raised===1&&stable},
  call(){if(!called){called=true;remember('called')}},
  observe(on){observing=on&&called&&(!stable||raised===1);hold=0},
  tune(n){if(observing&&(!stable||raised===1))hz=Math.max(1,Math.min(7,Math.round(n*10)/10))},
  step(dt){
   if(observing&&Math.abs(hz-4)<.21)hold+=dt
   else hold=0
   if(hold>=1.25&&!stable){stable=true;hz=4;remember('tuned')}
   if(stable&&raised<1){
    raised=Math.min(1,raised+dt*.85)
    if(raised===1)observing=false
   }
  },
  enter(){if(!this.open)return false;crossed=true;remember('crossed');return true}
 }
}
