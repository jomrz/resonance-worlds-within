// Local pressure-driven damped modes and nonlinear beat detector.
export function mode(hz,q=12){return {hz,q,u:0,v:0,energy:0,dc:0,beat:0,bv:0,be:0}}
export function advance(m,p,dt){const w=2*Math.PI*m.hz;m.v+=(w*w*(p-m.u)-w/m.q*m.v)*dt;m.u+=m.v*dt;m.energy+=(.5*(m.u*m.u+(m.v/w)**2)-m.energy)*Math.min(1,dt*15);const e=p*p;m.dc+=(e-m.dc)*Math.min(1,dt*3);const b=2*Math.PI*4;m.bv+=(b*b*(e-m.dc-m.beat)-b/5*m.bv)*dt;m.beat+=m.bv*dt;m.be+=(.5*(m.beat*m.beat+(m.bv/b)**2)-m.be)*Math.min(1,dt*8);return m}
export function level(m){return Math.min(1,Math.sqrt(Math.max(0,m.energy))*24)}
export function beatLevel(m){return Math.min(1,Math.sqrt(Math.max(0,m.be))*900)}
