import {clamp} from './util.js';

/* Standard W3C Gamepad API wrapper with radial stick deadzone and rising-edge button detection. */
const DEADZONE=.18;
function stick(x=0,y=0){
  const m=Math.hypot(x,y);
  if(m<=DEADZONE)return [0,0];
  const s=clamp((m-DEADZONE)/(1-DEADZONE),0,1)/m;
  return [x*s,y*s];
}

let connected=false,active=false,virtual=null;
const prev=new Uint8Array(18),curr=new Uint8Array(18);
const latch={light:false,heavy:false,dodge:false,blockPressed:false};
const state={connected:false,active:false,lx:0,ly:0,rx:0,ry:0,
  light:false,heavy:false,block:false,blockPressed:false,dodge:false,focus:false,pause:false,confirm:false,back:false,
  dpad:{up:false,down:false,left:false,right:false}};

addEventListener('gamepadconnected',()=>{connected=true;});
addEventListener('gamepaddisconnected',()=>{
  const gps=navigator.getGamepads?.()||[];
  connected=Array.from(gps).some(Boolean);
  if(!connected)active=false;
});

function firstPad(){
  if(virtual)return virtual;
  const gps=navigator.getGamepads?.();if(!gps)return null;
  for(const g of gps)if(g&&g.connected)return g;
  return null;
}

export const Pad={
  get connected(){return connected||!!virtual;},
  get active(){return active;},
  setKeyboard(){active=false;},
  setVirtual(v){virtual=v;if(v)connected=true;},
  state,
  poll(){
    prev.set(curr);curr.fill(0);
    const g=firstPad();
    state.connected=!!g;
    if(!g){
      state.lx=state.ly=state.rx=state.ry=0;
      state.light=state.heavy=state.block=state.blockPressed=state.dodge=state.focus=state.pause=state.confirm=state.back=false;
      state.dpad.up=state.dpad.down=state.dpad.left=state.dpad.right=false;
      state.active=active;
      return state;
    }
    const [lx,ly]=stick(g.axes?.[0],g.axes?.[1]);
    const [rx,ry]=stick(g.axes?.[2],g.axes?.[3]);
    let anyBtn=false;
    for(let i=0;i<Math.min(18,g.buttons?.length||0);i++){
      const b=g.buttons[i],on=!!(b&&(b.pressed||b.value>.35));
      curr[i]=on?1:0;if(on)anyBtn=true;
    }
    if(anyBtn||Math.abs(lx)>.01||Math.abs(ly)>.01||Math.abs(rx)>.01||Math.abs(ry)>.01)active=true;
    const just=i=>curr[i]===1&&prev[i]===0,held=i=>curr[i]===1;
    state.lx=lx;state.ly=ly;state.rx=rx;state.ry=ry;
    state.light=just(5)||just(2);
    state.heavy=just(7)||just(3);
    state.block=held(4)||held(6);
    state.blockPressed=just(4)||just(6);
    state.dodge=just(0)||just(1);
    state.focus=just(11);
    state.pause=just(9);
    state.confirm=just(0);
    state.back=just(1);
    state.dpad.up=just(12);state.dpad.down=just(13);state.dpad.left=just(14);state.dpad.right=just(15);
    state.active=active;
    return state;
  },
  latchCombat(){
    if(state.light)latch.light=true;
    if(state.heavy)latch.heavy=true;
    if(state.dodge)latch.dodge=true;
    if(state.blockPressed)latch.blockPressed=true;
  },
  consumeCombat(){
    const out={light:latch.light,heavy:latch.heavy,dodge:latch.dodge,blockPressed:latch.blockPressed};
    latch.light=latch.heavy=latch.dodge=latch.blockPressed=false;
    return out;
  },
  clearLatch(){latch.light=latch.heavy=latch.dodge=latch.blockPressed=false;},
  rumble(strength=.5,durationMs=85){
    const g=firstPad();if(!g?.vibrationActuator?.playEffect)return;
    try{g.vibrationActuator.playEffect('dual-rumble',{startDelay:0,duration:durationMs,weakMagnitude:clamp(strength*.65,0,1),strongMagnitude:clamp(strength,0,1)});}catch(e){}
  },
};
