var e=(e,t,n)=>Math.min(n,Math.max(t,e)),t=class t{el;home;minDistance;static EL_MIN=-1.2;static EL_MAX=1.35;static DIST_MIN=.5;static DIST_MAX=2.4;fovY=26*Math.PI/180;target;current;pointers=new Map;pinchDist=0;fit=1;static FIT_ASPECT=.78;constructor(e,n={az:.32,el:.08,dist:.88},r=t.DIST_MIN){this.el=e,this.home=n,this.minDistance=r,this.target={...n},this.current={...n},e.addEventListener(`pointerdown`,this.onDown),e.addEventListener(`pointermove`,this.onMove),e.addEventListener(`pointerup`,this.onUp),e.addEventListener(`pointercancel`,this.onUp),e.addEventListener(`wheel`,this.onWheel,{passive:!1}),e.addEventListener(`dblclick`,()=>this.setPose(this.home,!1)),e.addEventListener(`contextmenu`,e=>e.preventDefault()),e.addEventListener(`keydown`,this.onKey)}get pose(){return{...this.current}}setPose(n,r=!0){this.target={az:n.az??this.target.az,el:e(n.el??this.target.el,t.EL_MIN,t.EL_MAX),dist:e(n.dist??this.target.dist,this.minDistance,t.DIST_MAX)},r&&(this.current={...this.target})}update(e){let t=1-Math.exp(-e*11),n=this.current,r=this.target,i=n.az+n.el*3.1+n.dist*7.3;return n.az+=(r.az-n.az)*t,n.el+=(r.el-n.el)*t,n.dist+=(r.dist-n.dist)*t,Math.abs(r.az-n.az)<2e-5&&(n.az=r.az),Math.abs(r.el-n.el)<2e-5&&(n.el=r.el),Math.abs(r.dist-n.dist)<2e-5&&(n.dist=r.dist),n.az+n.el*3.1+n.dist*7.3!==i}setAspect(e){this.fit=Math.max(1,t.FIT_ASPECT/Math.max(e,.1))}basis(){let{az:e,el:t}=this.current,n=this.current.dist*this.fit,r=Math.cos(t),i=[n*r*Math.sin(e),n*Math.sin(t),n*r*Math.cos(e)],a=Math.hypot(i[0],i[1],i[2]),o=[-i[0]/a,-i[1]/a,-i[2]/a],s=-o[2],c=o[0],l=Math.hypot(s,c)||1;s/=l,c/=l;let u=[s,0,c];return{pos:i,right:u,up:[u[1]*o[2]-u[2]*o[1],u[2]*o[0]-u[0]*o[2],u[0]*o[1]-u[1]*o[0]],fwd:o,tanHalfFov:Math.tan(this.fovY/2)}}onDown=e=>{this.el.setPointerCapture(e.pointerId),this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY}),this.pointers.size===2&&(this.pinchDist=this.currentPinch()),this.el.classList.add(`dragging`)};onMove=e=>{let t=this.pointers.get(e.pointerId);if(!t)return;let n=e.clientX-t.x,r=e.clientY-t.y;if(t.x=e.clientX,t.y=e.clientY,this.pointers.size===1){let e=5.2/Math.max(320,this.el.clientHeight);this.setPose({az:this.target.az-n*e,el:this.target.el+r*e},!1)}else if(this.pointers.size===2){let e=this.currentPinch();this.pinchDist>0&&e>0&&this.setPose({dist:this.target.dist*(this.pinchDist/e)},!1),this.pinchDist=e}};onUp=e=>{this.pointers.delete(e.pointerId),this.pointers.size<2&&(this.pinchDist=0),this.pointers.size===0&&this.el.classList.remove(`dragging`)};onWheel=e=>{e.preventDefault();let t=e.deltaMode===1?32:1;this.setPose({dist:this.target.dist*Math.exp(e.deltaY*t*.0011)},!1)};onKey=e=>{let t=.12;if(e.key===`ArrowLeft`)this.setPose({az:this.target.az-t},!1);else if(e.key===`ArrowRight`)this.setPose({az:this.target.az+t},!1);else if(e.key===`ArrowUp`)this.setPose({el:this.target.el+t},!1);else if(e.key===`ArrowDown`)this.setPose({el:this.target.el-t},!1);else if(e.key===`+`||e.key===`=`)this.setPose({dist:this.target.dist*.9},!1);else if(e.key===`-`)this.setPose({dist:this.target.dist/.9},!1);else return;e.preventDefault()};currentPinch(){let[e,t]=[...this.pointers.values()];return e&&t?Math.hypot(e.x-t.x,e.y-t.y):0}},n=[];function r(e){n.push(e),console.error(`[icedfire]`,e)}var i=class extends Error{};function a(){if(!(`gpu`in navigator))throw new i(`This demo needs WebGPU, which this browser does not provide.
Please open it in a recent version of Chrome, Edge or Safari.`)}async function o(e,t){a();let n=await navigator.gpu.requestAdapter({powerPreference:`high-performance`});if(!n)throw new i(`No GPU that can run this demo was found on this device.`);let o=await n.requestDevice();o.addEventListener(`uncapturederror`,e=>{r(`uncaptured: ${e.error.message}`)}),o.lost.then(e=>{r(`device lost (${e.reason}): ${e.message}`),t(e.reason,e.message)});let s=e.getContext(`webgpu`);if(!s)throw new i(`This browser could not give the page a WebGPU canvas.`);let c=navigator.gpu.getPreferredCanvasFormat();return s.configure({device:o,format:c,alphaMode:`opaque`}),{adapter:n,device:o,canvas:e,context:s,format:c}}async function s(e,t,n){let i=e.createShaderModule({label:t,code:n}),a=await i.getCompilationInfo();if(a.messages.length>0){let e=n.split(`
`);for(let n of a.messages){let i=[n.lineNum-1,n.lineNum,n.lineNum+1].filter(t=>t>=1&&t<=e.length).map(t=>`${t===n.lineNum?`>`:` `} ${String(t).padStart(4)} | ${e[t-1]}`).join(`
`),a=`shader "${t}" ${n.type} at ${n.lineNum}:${n.linePos}: ${n.message}\n${i}`;n.type===`error`?r(a):console.warn(`[icedfire]`,a)}}return i}var c=class e{constructor(t,n,r,i,a=`div`){this.parent=t,this.object=n,this.property=r,this._disabled=!1,this._hidden=!1,this.initialValue=this.getValue(),this.domElement=document.createElement(a),this.domElement.classList.add(`lil-controller`),this.domElement.classList.add(i),this.$name=document.createElement(`div`),this.$name.classList.add(`lil-name`),e.nextNameID=e.nextNameID||0,this.$name.id=`lil-gui-name-${++e.nextNameID}`,this.$widget=document.createElement(`div`),this.$widget.classList.add(`lil-widget`),this.$disable=this.$widget,this.domElement.appendChild(this.$name),this.domElement.appendChild(this.$widget),this.domElement.addEventListener(`keydown`,e=>e.stopPropagation()),this.domElement.addEventListener(`keyup`,e=>e.stopPropagation()),this.parent.children.push(this),this.parent.controllers.push(this),this.parent.$children.appendChild(this.domElement),this._listenCallback=this._listenCallback.bind(this),this.name(r)}name(e){return this._name=e,this.$name.textContent=e,this}onChange(e){return this._onChange=e,this}_callOnChange(){this.parent._callOnChange(this),this._onChange!==void 0&&this._onChange.call(this,this.getValue()),this._changed=!0}onFinishChange(e){return this._onFinishChange=e,this}_callOnFinishChange(){this._changed&&(this.parent._callOnFinishChange(this),this._onFinishChange!==void 0&&this._onFinishChange.call(this,this.getValue())),this._changed=!1}reset(){return this.setValue(this.initialValue),this._callOnFinishChange(),this}enable(e=!0){return this.disable(!e)}disable(e=!0){return e===this._disabled||(this._disabled=e,this.domElement.classList.toggle(`lil-disabled`,e),this.$disable.toggleAttribute(`disabled`,e)),this}show(e=!0){return this._hidden=!e,this.domElement.style.display=this._hidden?`none`:``,this}hide(){return this.show(!1)}options(e){let t=this.parent.add(this.object,this.property,e);return t.name(this._name),this.destroy(),t}min(e){return this}max(e){return this}step(e){return this}decimals(e){return this}listen(e=!0){return this._listening=e,this._listenCallbackID!==void 0&&(cancelAnimationFrame(this._listenCallbackID),this._listenCallbackID=void 0),this._listening&&this._listenCallback(),this}_listenCallback(){this._listenCallbackID=requestAnimationFrame(this._listenCallback);let e=this.save();e!==this._listenPrevValue&&this.updateDisplay(),this._listenPrevValue=e}getValue(){return this.object[this.property]}setValue(e){return this.getValue()!==e&&(this.object[this.property]=e,this._callOnChange(),this.updateDisplay()),this}updateDisplay(){return this}load(e){return this.setValue(e),this._callOnFinishChange(),this}save(){return this.getValue()}destroy(){this.listen(!1),this.parent.children.splice(this.parent.children.indexOf(this),1),this.parent.controllers.splice(this.parent.controllers.indexOf(this),1),this.parent.$children.removeChild(this.domElement)}},l=class extends c{constructor(e,t,n){super(e,t,n,`lil-boolean`,`label`),this.$input=document.createElement(`input`),this.$input.setAttribute(`type`,`checkbox`),this.$input.setAttribute(`aria-labelledby`,this.$name.id),this.$widget.appendChild(this.$input),this.$input.addEventListener(`change`,()=>{this.setValue(this.$input.checked),this._callOnFinishChange()}),this.$disable=this.$input,this.updateDisplay()}updateDisplay(){return this.$input.checked=this.getValue(),this}};function u(e){let t,n;return(t=e.match(/(#|0x)?([a-f0-9]{6})/i))?n=t[2]:(t=e.match(/rgb\(\s*(\d*)\s*,\s*(\d*)\s*,\s*(\d*)\s*\)/))?n=parseInt(t[1]).toString(16).padStart(2,0)+parseInt(t[2]).toString(16).padStart(2,0)+parseInt(t[3]).toString(16).padStart(2,0):(t=e.match(/^#?([a-f0-9])([a-f0-9])([a-f0-9])$/i))&&(n=t[1]+t[1]+t[2]+t[2]+t[3]+t[3]),n?`#`+n:!1}var d={isPrimitive:!0,match:e=>typeof e==`string`,fromHexString:u,toHexString:u},f={isPrimitive:!0,match:e=>typeof e==`number`,fromHexString:e=>parseInt(e.substring(1),16),toHexString:e=>`#`+e.toString(16).padStart(6,0)},p=[d,f,{isPrimitive:!1,match:e=>Array.isArray(e)||ArrayBuffer.isView(e),fromHexString(e,t,n=1){let r=f.fromHexString(e);t[0]=(r>>16&255)/255*n,t[1]=(r>>8&255)/255*n,t[2]=(r&255)/255*n},toHexString([e,t,n],r=1){r=255/r;let i=e*r<<16^t*r<<8^(n*r|0);return f.toHexString(i)}},{isPrimitive:!1,match:e=>Object(e)===e,fromHexString(e,t,n=1){let r=f.fromHexString(e);t.r=(r>>16&255)/255*n,t.g=(r>>8&255)/255*n,t.b=(r&255)/255*n},toHexString({r:e,g:t,b:n},r=1){r=255/r;let i=e*r<<16^t*r<<8^(n*r|0);return f.toHexString(i)}}];function m(e){return p.find(t=>t.match(e))}var h=class extends c{constructor(e,t,n,r){super(e,t,n,`lil-color`),this.$input=document.createElement(`input`),this.$input.setAttribute(`type`,`color`),this.$input.setAttribute(`tabindex`,-1),this.$input.setAttribute(`aria-labelledby`,this.$name.id),this.$text=document.createElement(`input`),this.$text.setAttribute(`type`,`text`),this.$text.setAttribute(`spellcheck`,`false`),this.$text.setAttribute(`aria-labelledby`,this.$name.id),this.$display=document.createElement(`div`),this.$display.classList.add(`lil-display`),this.$display.appendChild(this.$input),this.$widget.appendChild(this.$display),this.$widget.appendChild(this.$text),this._format=m(this.initialValue),this._rgbScale=r,this._initialValueHexString=this.save(),this._textFocused=!1,this.$input.addEventListener(`input`,()=>{this._setValueFromHexString(this.$input.value)}),this.$input.addEventListener(`blur`,()=>{this._callOnFinishChange()}),this.$text.addEventListener(`input`,()=>{let e=u(this.$text.value);e&&this._setValueFromHexString(e)}),this.$text.addEventListener(`focus`,()=>{this._textFocused=!0,this.$text.select()}),this.$text.addEventListener(`blur`,()=>{this._textFocused=!1,this.updateDisplay(),this._callOnFinishChange()}),this.$disable=this.$text,this.updateDisplay()}reset(){return this._setValueFromHexString(this._initialValueHexString),this}_setValueFromHexString(e){if(this._format.isPrimitive){let t=this._format.fromHexString(e);this.setValue(t)}else this._format.fromHexString(e,this.getValue(),this._rgbScale),this._callOnChange(),this.updateDisplay()}save(){return this._format.toHexString(this.getValue(),this._rgbScale)}load(e){return this._setValueFromHexString(e),this._callOnFinishChange(),this}updateDisplay(){return this.$input.value=this._format.toHexString(this.getValue(),this._rgbScale),this._textFocused||(this.$text.value=this.$input.value.substring(1)),this.$display.style.backgroundColor=this.$input.value,this}},g=class extends c{constructor(e,t,n){super(e,t,n,`lil-function`),this.$button=document.createElement(`button`),this.$button.appendChild(this.$name),this.$widget.appendChild(this.$button),this.$button.addEventListener(`click`,e=>{e.preventDefault(),this.getValue().call(this.object),this._callOnChange()}),this.$button.addEventListener(`touchstart`,()=>{},{passive:!0}),this.$disable=this.$button}},_=class extends c{constructor(e,t,n,r,i,a){super(e,t,n,`lil-number`),this._initInput(),this.min(r),this.max(i);let o=a!==void 0;this.step(o?a:this._getImplicitStep(),o),this.updateDisplay()}decimals(e){return this._decimals=e,this.updateDisplay(),this}min(e){return this._min=e,this._onUpdateMinMax(),this}max(e){return this._max=e,this._onUpdateMinMax(),this}step(e,t=!0){return this._step=e,this._stepExplicit=t,this}updateDisplay(){let e=this.getValue();if(this._hasSlider){let t=(e-this._min)/(this._max-this._min);t=Math.max(0,Math.min(t,1)),this.$fill.style.width=t*100+`%`}return this._inputFocused||(this.$input.value=this._decimals===void 0?e:e.toFixed(this._decimals)),this}_initInput(){this.$input=document.createElement(`input`),this.$input.setAttribute(`type`,`text`),this.$input.setAttribute(`aria-labelledby`,this.$name.id),window.matchMedia(`(pointer: coarse)`).matches&&(this.$input.setAttribute(`type`,`number`),this.$input.setAttribute(`step`,`any`)),this.$widget.appendChild(this.$input),this.$disable=this.$input;let e=()=>{let e=parseFloat(this.$input.value);isNaN(e)||(this._stepExplicit&&(e=this._snap(e)),this.setValue(this._clamp(e)))},t=e=>{let t=parseFloat(this.$input.value);isNaN(t)||(this._snapClampSetValue(t+e),this.$input.value=this.getValue())},n=e=>{e.key===`Enter`&&this.$input.blur(),e.code===`ArrowUp`&&(e.preventDefault(),t(this._step*this._arrowKeyMultiplier(e))),e.code===`ArrowDown`&&(e.preventDefault(),t(this._step*this._arrowKeyMultiplier(e)*-1))},r=e=>{this._inputFocused&&(e.preventDefault(),t(this._step*this._normalizeMouseWheel(e)))},i=!1,a,o,s,c,l,u=e=>{a=e.clientX,o=s=e.clientY,i=!0,c=this.getValue(),l=0,window.addEventListener(`mousemove`,d),window.addEventListener(`mouseup`,f)},d=e=>{if(i){let t=e.clientX-a,n=e.clientY-o;Math.abs(n)>5?(e.preventDefault(),this.$input.blur(),i=!1,this._setDraggingStyle(!0,`vertical`)):Math.abs(t)>5&&f()}if(!i){let t=e.clientY-s;l-=t*this._step*this._arrowKeyMultiplier(e),c+l>this._max?l=this._max-c:c+l<this._min&&(l=this._min-c),this._snapClampSetValue(c+l)}s=e.clientY},f=()=>{this._setDraggingStyle(!1,`vertical`),this._callOnFinishChange(),window.removeEventListener(`mousemove`,d),window.removeEventListener(`mouseup`,f)};this.$input.addEventListener(`input`,e),this.$input.addEventListener(`keydown`,n),this.$input.addEventListener(`wheel`,r,{passive:!1}),this.$input.addEventListener(`mousedown`,u),this.$input.addEventListener(`focus`,()=>{this._inputFocused=!0}),this.$input.addEventListener(`blur`,()=>{this._inputFocused=!1,this.updateDisplay(),this._callOnFinishChange()})}_initSlider(){this._hasSlider=!0,this.$slider=document.createElement(`div`),this.$slider.classList.add(`lil-slider`),this.$fill=document.createElement(`div`),this.$fill.classList.add(`lil-fill`),this.$slider.appendChild(this.$fill),this.$widget.insertBefore(this.$slider,this.$input),this.domElement.classList.add(`lil-has-slider`);let e=(e,t,n,r,i)=>(e-t)/(n-t)*(i-r)+r,t=t=>{let n=this.$slider.getBoundingClientRect(),r=e(t,n.left,n.right,this._min,this._max);this._snapClampSetValue(r)},n=e=>{this._setDraggingStyle(!0),t(e.clientX),window.addEventListener(`mousemove`,r),window.addEventListener(`mouseup`,i)},r=e=>{t(e.clientX)},i=()=>{this._callOnFinishChange(),this._setDraggingStyle(!1),window.removeEventListener(`mousemove`,r),window.removeEventListener(`mouseup`,i)},a=!1,o,s,c=e=>{e.preventDefault(),this._setDraggingStyle(!0),t(e.touches[0].clientX),a=!1},l=e=>{e.touches.length>1||(this._hasScrollBar?(o=e.touches[0].clientX,s=e.touches[0].clientY,a=!0):c(e),window.addEventListener(`touchmove`,u,{passive:!1}),window.addEventListener(`touchend`,d))},u=e=>{if(a){let t=e.touches[0].clientX-o,n=e.touches[0].clientY-s;Math.abs(t)>Math.abs(n)?c(e):(window.removeEventListener(`touchmove`,u),window.removeEventListener(`touchend`,d))}else e.preventDefault(),t(e.touches[0].clientX)},d=()=>{this._callOnFinishChange(),this._setDraggingStyle(!1),window.removeEventListener(`touchmove`,u),window.removeEventListener(`touchend`,d)},f=this._callOnFinishChange.bind(this),p;this.$slider.addEventListener(`mousedown`,n),this.$slider.addEventListener(`touchstart`,l,{passive:!1}),this.$slider.addEventListener(`wheel`,e=>{if(Math.abs(e.deltaX)<Math.abs(e.deltaY)&&this._hasScrollBar)return;e.preventDefault();let t=this._normalizeMouseWheel(e)*this._step;this._snapClampSetValue(this.getValue()+t),this.$input.value=this.getValue(),clearTimeout(p),p=setTimeout(f,400)},{passive:!1})}_setDraggingStyle(e,t=`horizontal`){this.$slider&&this.$slider.classList.toggle(`lil-active`,e),document.body.classList.toggle(`lil-dragging`,e),document.body.classList.toggle(`lil-${t}`,e)}_getImplicitStep(){return this._hasMin&&this._hasMax?(this._max-this._min)/1e3:.1}_onUpdateMinMax(){!this._hasSlider&&this._hasMin&&this._hasMax&&(this._stepExplicit||this.step(this._getImplicitStep(),!1),this._initSlider(),this.updateDisplay())}_normalizeMouseWheel(e){let{deltaX:t,deltaY:n}=e;return Math.floor(e.deltaY)!==e.deltaY&&e.wheelDelta&&(t=0,n=-e.wheelDelta/120,n*=this._stepExplicit?1:10),t+-n}_arrowKeyMultiplier(e){let t=this._stepExplicit?1:10;return e.shiftKey?t*=10:e.altKey&&(t/=10),t}_snap(e){let t=0;return this._hasMin?t=this._min:this._hasMax&&(t=this._max),e-=t,e=Math.round(e/this._step)*this._step,e+=t,e=parseFloat(e.toPrecision(15)),e}_clamp(e){return e<this._min&&(e=this._min),e>this._max&&(e=this._max),e}_snapClampSetValue(e){this.setValue(this._clamp(this._snap(e)))}get _hasScrollBar(){let e=this.parent.root.$children;return e.scrollHeight>e.clientHeight}get _hasMin(){return this._min!==void 0}get _hasMax(){return this._max!==void 0}},v=class extends c{constructor(e,t,n,r){super(e,t,n,`lil-option`),this.$select=document.createElement(`select`),this.$select.setAttribute(`aria-labelledby`,this.$name.id),this.$display=document.createElement(`div`),this.$display.classList.add(`lil-display`),this.$select.addEventListener(`change`,()=>{this.setValue(this._values[this.$select.selectedIndex]),this._callOnFinishChange()}),this.$select.addEventListener(`focus`,()=>{this.$display.classList.add(`lil-focus`)}),this.$select.addEventListener(`blur`,()=>{this.$display.classList.remove(`lil-focus`)}),this.$widget.appendChild(this.$select),this.$widget.appendChild(this.$display),this.$disable=this.$select,this.options(r)}options(e){return this._values=Array.isArray(e)?e:Object.values(e),this._names=Array.isArray(e)?e:Object.keys(e),this.$select.replaceChildren(),this._names.forEach(e=>{let t=document.createElement(`option`);t.textContent=e,this.$select.appendChild(t)}),this.updateDisplay(),this}updateDisplay(){let e=this.getValue(),t=this._values.indexOf(e);return this.$select.selectedIndex=t,this.$display.textContent=t===-1?e:this._names[t],this}},y=class extends c{constructor(e,t,n){super(e,t,n,`lil-string`),this.$input=document.createElement(`input`),this.$input.setAttribute(`type`,`text`),this.$input.setAttribute(`spellcheck`,`false`),this.$input.setAttribute(`aria-labelledby`,this.$name.id),this.$input.addEventListener(`input`,()=>{this.setValue(this.$input.value)}),this.$input.addEventListener(`keydown`,e=>{e.code===`Enter`&&this.$input.blur()}),this.$input.addEventListener(`blur`,()=>{this._callOnFinishChange()}),this.$widget.appendChild(this.$input),this.$disable=this.$input,this.updateDisplay()}updateDisplay(){return this.$input.value=this.getValue(),this}},b=`.lil-gui {
  font-family: var(--font-family);
  font-size: var(--font-size);
  line-height: 1;
  font-weight: normal;
  font-style: normal;
  text-align: left;
  color: var(--text-color);
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  --background-color: #1f1f1f;
  --text-color: #ebebeb;
  --title-background-color: #111111;
  --title-text-color: #ebebeb;
  --widget-color: #424242;
  --hover-color: #4f4f4f;
  --focus-color: #595959;
  --number-color: #2cc9ff;
  --string-color: #a2db3c;
  --font-size: 11px;
  --input-font-size: 11px;
  --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
  --font-family-mono: Menlo, Monaco, Consolas, "Droid Sans Mono", monospace;
  --padding: 4px;
  --spacing: 4px;
  --widget-height: 20px;
  --title-height: calc(var(--widget-height) + var(--spacing) * 1.25);
  --name-width: 45%;
  --slider-knob-width: 2px;
  --slider-input-width: 27%;
  --color-input-width: 27%;
  --slider-input-min-width: 45px;
  --color-input-min-width: 45px;
  --folder-indent: 7px;
  --widget-padding: 0 0 0 3px;
  --widget-border-radius: 2px;
  --checkbox-size: calc(0.75 * var(--widget-height));
  --scrollbar-width: 5px;
}
.lil-gui, .lil-gui * {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
.lil-gui.lil-root {
  width: var(--width, 245px);
  display: flex;
  flex-direction: column;
  background: var(--background-color);
}
.lil-gui.lil-root > .lil-title {
  background: var(--title-background-color);
  color: var(--title-text-color);
}
.lil-gui.lil-root > .lil-children {
  overflow-x: hidden;
  overflow-y: auto;
}
.lil-gui.lil-root > .lil-children::-webkit-scrollbar {
  width: var(--scrollbar-width);
  height: var(--scrollbar-width);
  background: var(--background-color);
}
.lil-gui.lil-root > .lil-children::-webkit-scrollbar-thumb {
  border-radius: var(--scrollbar-width);
  background: var(--focus-color);
}
@media (pointer: coarse) {
  .lil-gui.lil-allow-touch-styles, .lil-gui.lil-allow-touch-styles .lil-gui {
    --widget-height: 28px;
    --padding: 6px;
    --spacing: 6px;
    --font-size: 13px;
    --input-font-size: 16px;
    --folder-indent: 10px;
    --scrollbar-width: 7px;
    --slider-input-min-width: 50px;
    --color-input-min-width: 65px;
  }
}
.lil-gui.lil-force-touch-styles, .lil-gui.lil-force-touch-styles .lil-gui {
  --widget-height: 28px;
  --padding: 6px;
  --spacing: 6px;
  --font-size: 13px;
  --input-font-size: 16px;
  --folder-indent: 10px;
  --scrollbar-width: 7px;
  --slider-input-min-width: 50px;
  --color-input-min-width: 65px;
}
.lil-gui.lil-auto-place, .lil-gui.autoPlace {
  max-height: 100%;
  position: fixed;
  top: 0;
  right: 15px;
  z-index: 1001;
}

.lil-controller {
  display: flex;
  align-items: center;
  padding: 0 var(--padding);
  margin: var(--spacing) 0;
}
.lil-controller.lil-disabled {
  opacity: 0.5;
}
.lil-controller.lil-disabled, .lil-controller.lil-disabled * {
  pointer-events: none !important;
}
.lil-controller > .lil-name {
  min-width: var(--name-width);
  flex-shrink: 0;
  white-space: pre;
  padding-right: var(--spacing);
  line-height: var(--widget-height);
}
.lil-controller .lil-widget {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  min-height: var(--widget-height);
}
.lil-controller.lil-string input {
  color: var(--string-color);
}
.lil-controller.lil-boolean {
  cursor: pointer;
}
.lil-controller.lil-color .lil-display {
  width: 100%;
  height: var(--widget-height);
  border-radius: var(--widget-border-radius);
  position: relative;
}
@media (hover: hover) {
  .lil-controller.lil-color .lil-display:hover:before {
    content: " ";
    display: block;
    position: absolute;
    border-radius: var(--widget-border-radius);
    border: 1px solid #fff9;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
  }
}
.lil-controller.lil-color input[type=color] {
  opacity: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}
.lil-controller.lil-color input[type=text] {
  margin-left: var(--spacing);
  font-family: var(--font-family-mono);
  min-width: var(--color-input-min-width);
  width: var(--color-input-width);
  flex-shrink: 0;
}
.lil-controller.lil-option select {
  opacity: 0;
  position: absolute;
  width: 100%;
  max-width: 100%;
}
.lil-controller.lil-option .lil-display {
  position: relative;
  pointer-events: none;
  border-radius: var(--widget-border-radius);
  height: var(--widget-height);
  line-height: var(--widget-height);
  max-width: 100%;
  overflow: hidden;
  word-break: break-all;
  padding-left: 0.55em;
  padding-right: 1.75em;
  background: var(--widget-color);
}
@media (hover: hover) {
  .lil-controller.lil-option .lil-display.lil-focus {
    background: var(--focus-color);
  }
}
.lil-controller.lil-option .lil-display.lil-active {
  background: var(--focus-color);
}
.lil-controller.lil-option .lil-display:after {
  font-family: "lil-gui";
  content: "↕";
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  padding-right: 0.375em;
}
.lil-controller.lil-option .lil-widget,
.lil-controller.lil-option select {
  cursor: pointer;
}
@media (hover: hover) {
  .lil-controller.lil-option .lil-widget:hover .lil-display {
    background: var(--hover-color);
  }
}
.lil-controller.lil-number input {
  color: var(--number-color);
}
.lil-controller.lil-number.lil-has-slider input {
  margin-left: var(--spacing);
  width: var(--slider-input-width);
  min-width: var(--slider-input-min-width);
  flex-shrink: 0;
}
.lil-controller.lil-number .lil-slider {
  width: 100%;
  height: var(--widget-height);
  background: var(--widget-color);
  border-radius: var(--widget-border-radius);
  padding-right: var(--slider-knob-width);
  overflow: hidden;
  cursor: ew-resize;
  touch-action: pan-y;
}
@media (hover: hover) {
  .lil-controller.lil-number .lil-slider:hover {
    background: var(--hover-color);
  }
}
.lil-controller.lil-number .lil-slider.lil-active {
  background: var(--focus-color);
}
.lil-controller.lil-number .lil-slider.lil-active .lil-fill {
  opacity: 0.95;
}
.lil-controller.lil-number .lil-fill {
  height: 100%;
  border-right: var(--slider-knob-width) solid var(--number-color);
  box-sizing: content-box;
}

.lil-dragging .lil-gui {
  --hover-color: var(--widget-color);
}
.lil-dragging * {
  cursor: ew-resize !important;
}
.lil-dragging.lil-vertical * {
  cursor: ns-resize !important;
}

.lil-gui .lil-title {
  height: var(--title-height);
  font-weight: 600;
  padding: 0 var(--padding);
  width: 100%;
  text-align: left;
  background: none;
  text-decoration-skip: objects;
}
.lil-gui .lil-title:before {
  font-family: "lil-gui";
  content: "▾";
  padding-right: 2px;
  display: inline-block;
}
.lil-gui .lil-title:active {
  background: var(--title-background-color);
  opacity: 0.75;
}
@media (hover: hover) {
  body:not(.lil-dragging) .lil-gui .lil-title:hover {
    background: var(--title-background-color);
    opacity: 0.85;
  }
  .lil-gui .lil-title:focus {
    text-decoration: underline var(--focus-color);
  }
}
.lil-gui.lil-root > .lil-title:focus {
  text-decoration: none !important;
}
.lil-gui.lil-closed > .lil-title:before {
  content: "▸";
}
.lil-gui.lil-closed > .lil-children {
  transform: translateY(-7px);
  opacity: 0;
}
.lil-gui.lil-closed:not(.lil-transition) > .lil-children {
  display: none;
}
.lil-gui.lil-transition > .lil-children {
  transition-duration: 300ms;
  transition-property: height, opacity, transform;
  transition-timing-function: cubic-bezier(0.2, 0.6, 0.35, 1);
  overflow: hidden;
  pointer-events: none;
}
.lil-gui .lil-children:empty:before {
  content: "Empty";
  padding: 0 var(--padding);
  margin: var(--spacing) 0;
  display: block;
  height: var(--widget-height);
  font-style: italic;
  line-height: var(--widget-height);
  opacity: 0.5;
}
.lil-gui.lil-root > .lil-children > .lil-gui > .lil-title {
  border: 0 solid var(--widget-color);
  border-width: 1px 0;
  transition: border-color 300ms;
}
.lil-gui.lil-root > .lil-children > .lil-gui.lil-closed > .lil-title {
  border-bottom-color: transparent;
}
.lil-gui + .lil-controller {
  border-top: 1px solid var(--widget-color);
  margin-top: 0;
  padding-top: var(--spacing);
}
.lil-gui .lil-gui .lil-gui > .lil-title {
  border: none;
}
.lil-gui .lil-gui .lil-gui > .lil-children {
  border: none;
  margin-left: var(--folder-indent);
  border-left: 2px solid var(--widget-color);
}
.lil-gui .lil-gui .lil-controller {
  border: none;
}

.lil-gui label, .lil-gui input, .lil-gui button {
  -webkit-tap-highlight-color: transparent;
}
.lil-gui input {
  border: 0;
  outline: none;
  font-family: var(--font-family);
  font-size: var(--input-font-size);
  border-radius: var(--widget-border-radius);
  height: var(--widget-height);
  background: var(--widget-color);
  color: var(--text-color);
  width: 100%;
}
@media (hover: hover) {
  .lil-gui input:hover {
    background: var(--hover-color);
  }
  .lil-gui input:active {
    background: var(--focus-color);
  }
}
.lil-gui input:disabled {
  opacity: 1;
}
.lil-gui input[type=text],
.lil-gui input[type=number] {
  padding: var(--widget-padding);
  -moz-appearance: textfield;
}
.lil-gui input[type=text]:focus,
.lil-gui input[type=number]:focus {
  background: var(--focus-color);
}
.lil-gui input[type=checkbox] {
  appearance: none;
  width: var(--checkbox-size);
  height: var(--checkbox-size);
  border-radius: var(--widget-border-radius);
  text-align: center;
  cursor: pointer;
}
.lil-gui input[type=checkbox]:checked:before {
  font-family: "lil-gui";
  content: "✓";
  font-size: var(--checkbox-size);
  line-height: var(--checkbox-size);
}
@media (hover: hover) {
  .lil-gui input[type=checkbox]:focus {
    box-shadow: inset 0 0 0 1px var(--focus-color);
  }
}
.lil-gui button {
  outline: none;
  cursor: pointer;
  font-family: var(--font-family);
  font-size: var(--font-size);
  color: var(--text-color);
  width: 100%;
  border: none;
}
.lil-gui .lil-controller button {
  height: var(--widget-height);
  text-transform: none;
  background: var(--widget-color);
  border-radius: var(--widget-border-radius);
}
@media (hover: hover) {
  .lil-gui .lil-controller button:hover {
    background: var(--hover-color);
  }
  .lil-gui .lil-controller button:focus {
    box-shadow: inset 0 0 0 1px var(--focus-color);
  }
}
.lil-gui .lil-controller button:active {
  background: var(--focus-color);
}

@font-face {
  font-family: "lil-gui";
  src: url("data:application/font-woff2;charset=utf-8;base64,d09GMgABAAAAAALkAAsAAAAABtQAAAKVAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHFQGYACDMgqBBIEbATYCJAMUCwwABCAFhAoHgQQbHAbIDiUFEYVARAAAYQTVWNmz9MxhEgodq49wYRUFKE8GWNiUBxI2LBRaVnc51U83Gmhs0Q7JXWMiz5eteLwrKwuxHO8VFxUX9UpZBs6pa5ABRwHA+t3UxUnH20EvVknRerzQgX6xC/GH6ZUvTcAjAv122dF28OTqCXrPuyaDER30YBA1xnkVutDDo4oCi71Ca7rrV9xS8dZHbPHefsuwIyCpmT7j+MnjAH5X3984UZoFFuJ0yiZ4XEJFxjagEBeqs+e1iyK8Xf/nOuwF+vVK0ur765+vf7txotUi0m3N0m/84RGSrBCNrh8Ee5GjODjF4gnWP+dJrH/Lk9k4oT6d+gr6g/wssA2j64JJGP6cmx554vUZnpZfn6ZfX2bMwPPrlANsB86/DiHjhl0OP+c87+gaJo/gY084s3HoYL/ZkWHTRfBXvvoHnnkHvngKun4KBE/ede7tvq3/vQOxDXB1/fdNz6XbPdcr0Vhpojj9dG+owuSKFsslCi1tgEjirjXdwMiov2EioadxmqTHUCIwo8NgQaeIasAi0fTYSPTbSmwbMOFduyh9wvBrESGY0MtgRjtgQR8Q1bRPohn2UoCRZf9wyYANMXFeJTysqAe0I4mrherOekFdKMrYvJjLvOIUM9SuwYB5DVZUwwVjJJOaUnZCmcEkIZZrKqNvRGRMvmFZsmhP4VMKCSXBhSqUBxgMS7h0cZvEd71AWkEhGWaeMFcNnpqyJkyXgYL7PQ1MoSq0wDAkRtJIijkZSmqYTiSImfLiSWXIZwhRh3Rug2X0kk1Dgj+Iu43u5p98ghopcpSo0Uyc8SnjlYX59WUeaMoDqmVD2TOWD9a4pCRAzf2ECgwGcrHjPOWY9bNxq/OL3I/QjwEAAAA=") format("woff2");
}`;function x(e){let t=document.createElement(`style`);t.innerHTML=e;let n=document.querySelector(`head link[rel=stylesheet], head style`);n?document.head.insertBefore(t,n):document.head.appendChild(t)}var S=!1,C=class e{constructor({parent:e,autoPlace:t=e===void 0,container:n,width:r,title:i=`Controls`,closeFolders:a=!1,injectStyles:o=!0,touchStyles:s=!0}={}){this.parent=e,this.root=e?e.root:this,this.children=[],this.controllers=[],this.folders=[],this._closed=!1,this._hidden=!1,this.domElement=document.createElement(`div`),this.domElement.classList.add(`lil-gui`),this.$title=document.createElement(`button`),this.$title.classList.add(`lil-title`),this.$title.setAttribute(`aria-expanded`,!0),this.$title.addEventListener(`click`,()=>this.openAnimated(this._closed)),this.$title.addEventListener(`touchstart`,()=>{},{passive:!0}),this.$children=document.createElement(`div`),this.$children.classList.add(`lil-children`),this.domElement.appendChild(this.$title),this.domElement.appendChild(this.$children),this.title(i),this.parent?(this.parent.children.push(this),this.parent.folders.push(this),this.parent.$children.appendChild(this.domElement)):(this.domElement.classList.add(`lil-root`),s&&this.domElement.classList.add(`lil-allow-touch-styles`),!S&&o&&(x(b),S=!0),n?n.appendChild(this.domElement):t&&(this.domElement.classList.add(`lil-auto-place`,`autoPlace`),document.body.appendChild(this.domElement)),r&&this.domElement.style.setProperty(`--width`,r+`px`),this._closeFolders=a)}add(e,t,n,r,i){if(Object(n)===n)return new v(this,e,t,n);let a=e[t];switch(typeof a){case`number`:return new _(this,e,t,n,r,i);case`boolean`:return new l(this,e,t);case`string`:return new y(this,e,t);case`function`:return new g(this,e,t)}console.error(`gui.add failed
	property:`,t,`
	object:`,e,`
	value:`,a)}addColor(e,t,n=1){return new h(this,e,t,n)}addFolder(t){let n=new e({parent:this,title:t});return this.root._closeFolders&&n.close(),n}load(e,t=!0){return e.controllers&&this.controllers.forEach(t=>{t instanceof g||t._name in e.controllers&&t.load(e.controllers[t._name])}),t&&e.folders&&this.folders.forEach(t=>{t._title in e.folders&&t.load(e.folders[t._title])}),this}save(e=!0){let t={controllers:{},folders:{}};return this.controllers.forEach(e=>{if(!(e instanceof g)){if(e._name in t.controllers)throw Error(`Cannot save GUI with duplicate property "${e._name}"`);t.controllers[e._name]=e.save()}}),e&&this.folders.forEach(e=>{if(e._title in t.folders)throw Error(`Cannot save GUI with duplicate folder "${e._title}"`);t.folders[e._title]=e.save()}),t}open(e=!0){return this._setClosed(!e),this.$title.setAttribute(`aria-expanded`,!this._closed),this.domElement.classList.toggle(`lil-closed`,this._closed),this}close(){return this.open(!1)}_setClosed(e){this._closed!==e&&(this._closed=e,this._callOnOpenClose(this))}show(e=!0){return this._hidden=!e,this.domElement.style.display=this._hidden?`none`:``,this}hide(){return this.show(!1)}openAnimated(e=!0){return this._setClosed(!e),this.$title.setAttribute(`aria-expanded`,!this._closed),requestAnimationFrame(()=>{let t=this.$children.clientHeight;this.$children.style.height=t+`px`,this.domElement.classList.add(`lil-transition`);let n=e=>{e.target===this.$children&&(this.$children.style.height=``,this.domElement.classList.remove(`lil-transition`),this.$children.removeEventListener(`transitionend`,n))};this.$children.addEventListener(`transitionend`,n);let r=e?this.$children.scrollHeight:0;this.domElement.classList.toggle(`lil-closed`,!e),requestAnimationFrame(()=>{this.$children.style.height=r+`px`})}),this}title(e){return this._title=e,this.$title.textContent=e,this}reset(e=!0){return(e?this.controllersRecursive():this.controllers).forEach(e=>e.reset()),this}onChange(e){return this._onChange=e,this}_callOnChange(e){this.parent&&this.parent._callOnChange(e),this._onChange!==void 0&&this._onChange.call(this,{object:e.object,property:e.property,value:e.getValue(),controller:e})}onFinishChange(e){return this._onFinishChange=e,this}_callOnFinishChange(e){this.parent&&this.parent._callOnFinishChange(e),this._onFinishChange!==void 0&&this._onFinishChange.call(this,{object:e.object,property:e.property,value:e.getValue(),controller:e})}onOpenClose(e){return this._onOpenClose=e,this}_callOnOpenClose(e){this.parent&&this.parent._callOnOpenClose(e),this._onOpenClose!==void 0&&this._onOpenClose.call(this,e)}destroy(){this.parent&&(this.parent.children.splice(this.parent.children.indexOf(this),1),this.parent.folders.splice(this.parent.folders.indexOf(this),1)),this.domElement.parentElement&&this.domElement.parentElement.removeChild(this.domElement),Array.from(this.children).forEach(e=>e.destroy())}controllersRecursive(){let e=Array.from(this.controllers);return this.folders.forEach(t=>{e=e.concat(t.controllersRecursive())}),e}foldersRecursive(){let e=Array.from(this.folders);return this.folders.forEach(t=>{e=e.concat(t.foldersRecursive())}),e}},w=[{name:`exposure`,label:`露出 (EV)`,folder:`カメラ`,value:5.15,min:-6,max:8,step:.05},{name:`contrast`,label:`コントラスト`,folder:`カメラ`,value:1.18,min:.8,max:1.6,step:.01},{name:`saturation`,label:`彩度`,folder:`カメラ`,value:1.15,min:.5,max:1.8,step:.01},{name:`glare`,label:`レンズのグレア`,folder:`カメラ`,value:.02,min:0,max:.4,step:.005},{name:`glareSpread`,label:`グレアの広がり`,folder:`カメラ`,value:.65,min:.2,max:.95,step:.01,gpu:!1,rebuild:!0},{name:`grain`,label:`フィルムグレイン`,folder:`カメラ`,value:.012,min:0,max:.2,step:.001,gpu:!1},{name:`renderScale`,label:`内部解像度の上限`,folder:`カメラ`,value:1,min:.25,max:1,step:.05,gpu:!1,rebuild:!0},{name:`maxDensity`,label:`1 CSS 画素あたりの画素数の上限 (スマートフォンは既定 2)`,folder:`カメラ`,value:3,min:1,max:3,step:.25,gpu:!1,rebuild:!0},{name:`pixelBudget`,label:`画素数の上限 (百万)`,folder:`カメラ`,value:24,min:.3,max:24,step:.1,gpu:!1,rebuild:!0},{name:`motionScale`,label:`操作中の解像度 (1=落とさない)`,folder:`カメラ`,value:1,min:.4,max:1,step:.01,gpu:!1},{name:`motionTarget`,label:`操作中の 1 コマの目標 (ms、0=合わせない。スマートフォンは既定 50)`,folder:`カメラ`,value:0,min:0,max:200,step:1,gpu:!1},{name:`motionMin`,label:`操作中の解像度の下限 (目標に合わせるとき)`,folder:`カメラ`,value:.5,min:.25,max:1,step:.05,gpu:!1},{name:`stripPixels`,label:`静止後に1コマで描く画素数 (百万)`,folder:`カメラ`,value:.5,min:.2,max:24,step:.1,gpu:!1},{name:`maxSamples`,label:`蓄積サンプル上限`,folder:`カメラ`,value:64,min:1,max:1024,step:1,gpu:!1},{name:`fNumber`,label:`絞り (F値)`,folder:`カメラ`,value:64,min:.7,max:64,step:.1,gpu:!1},{name:`focusShift`,label:`ピントの前後 (m)`,folder:`カメラ`,value:0,min:-.15,max:.15,step:.001,gpu:!1},{name:`ior`,label:`屈折率`,folder:`氷`,value:1.31,min:1,max:1.6,step:.005},{name:`absorb`,label:`吸収の強さ (1=実物)`,folder:`氷`,value:1,min:0,max:30,step:.1},{name:`maxBounces`,label:`内部反射の上限`,folder:`氷`,value:8,min:1,max:16,step:1},{name:`bumpMeso`,label:`うねり(中)`,folder:`氷`,value:0,min:0,max:.4,step:.005},{name:`bumpMesoFreq`,label:`うねり(中)の細かさ`,folder:`氷`,value:34,min:5,max:300,step:1},{name:`bumpRunnel`,label:`溶け筋の深さ`,folder:`氷`,value:0,min:0,max:.3,step:.005},{name:`bumpRunnelFreq`,label:`溶け筋の細かさ`,folder:`氷`,value:95,min:20,max:400,step:1},{name:`bumpMicro`,label:`うねり(細)`,folder:`氷`,value:.01,min:0,max:.2,step:.002},{name:`bumpMicroFreq`,label:`うねり(細)の細かさ`,folder:`氷`,value:330,min:20,max:1200,step:5},{name:`frostCover`,label:`霜の厚み (全体の倍率)`,folder:`霜`,value:1,min:0,max:3,step:.01},{name:`frostFilm`,label:`薄い霜の膜の厚み (倍率)`,folder:`霜`,value:1,min:0,max:4,step:.05},{name:`frostPile`,label:`積もった粒の厚み (倍率)`,folder:`霜`,value:1,min:0,max:4,step:.05},{name:`frostWhite`,label:`霜が返す光の割合 (1=実物)`,folder:`霜`,value:1,min:0,max:1.2,step:.01},{name:`rimeFringe`,label:`霜の粒の立ち上がり (倍率)`,folder:`霜`,value:1,min:0,max:3,step:.05},{name:`frostGrain`,label:`霜の粒のコントラスト`,folder:`霜`,value:.8,min:0,max:1.5,step:.05},{name:`frostFuzz`,label:`霜の輪郭の毛羽立ち`,folder:`霜`,value:.7,min:0,max:3,step:.05},{name:`frostFerns`,label:`羊歯模様の濃さ`,folder:`霜`,value:.9,min:0,max:1,step:.01},{name:`frostWrap`,label:`結晶の立ち具合`,folder:`霜`,value:.3,min:0,max:1.5,step:.01},{name:`frostDepth`,label:`霜の厚みの見え方 (倍率)`,folder:`霜`,value:0,min:0,max:3,step:.05},{name:`frostThrough`,label:`氷越しの照明`,folder:`霜`,value:.55,min:0,max:1,step:.01},{name:`sparkle`,label:`結晶のきらめき`,folder:`霜`,value:2,min:0,max:40,step:.1},{name:`frostFernScale`,label:`羊歯模様の大きさ (m)`,folder:`霜`,value:.13,min:.03,max:.4,step:.005},{name:`wallRelief`,label:`空洞の壁の凹凸`,folder:`氷の内部`,value:1,min:0,max:3,step:.05},{name:`wallScatter`,label:`空洞の壁の散乱`,folder:`氷の内部`,value:0,min:0,max:.3,step:.001},{name:`bubbleSize`,label:`気泡の大きさ`,folder:`氷の内部`,value:1,min:.3,max:3,step:.05},{name:`coreHaze`,label:`中心部の白濁 (1/m)`,folder:`氷の内部`,value:1.1,min:0,max:40,step:.1},{name:`hazeForward`,label:`白濁の前方散乱 (0=等方)`,folder:`氷の内部`,value:.8,min:0,max:.95,step:.01},{name:`bodyHaze`,label:`氷全体の濁り (1/m)`,folder:`氷の内部`,value:.1,min:0,max:20,step:.1},{name:`crackStrength`,label:`クラックの強さ`,folder:`氷の内部`,value:1,min:0,max:1,step:.01},{name:`crackGap`,label:`クラックの開き (µm)`,folder:`氷の内部`,value:140,min:.2,max:200,step:.1},{name:`crackRelief`,label:`クラック面の起伏`,folder:`氷の内部`,value:1,min:0,max:3,step:.05},{name:`crackRim`,label:`クラックの縁の高さ (mm)`,folder:`氷の内部`,value:.14,min:0,max:.6,step:.01},{name:`crackRimStudio`,label:`クラックの縁に映る照明`,folder:`氷の内部`,value:2,min:0,max:12,step:.1},{name:`crackRimGain`,label:`クラックの縁の明るさ`,folder:`氷の内部`,value:1,min:0,max:8,step:.05},{name:`rimL`,label:`リム光 左`,folder:`照明`,value:.075,min:0,max:5,step:.002},{name:`rimR`,label:`リム光 右`,folder:`照明`,value:.1,min:0,max:5,step:.005},{name:`topLight`,label:`トップ光`,folder:`照明`,value:.2,min:0,max:5,step:.005},{name:`fillLight`,label:`フィル光`,folder:`照明`,value:.12,min:0,max:5,step:.005},{name:`frontLight`,label:`手前上のカード`,folder:`照明`,value:.14,min:0,max:1,step:.005},{name:`ambient`,label:`環境光`,folder:`照明`,value:.0015,min:0,max:.1,step:5e-4},{name:`lightAround`,label:`回り込む炎の光`,folder:`照明`,value:.35,min:0,max:3,step:.01},{name:`lightFill`,label:`氷の中を満たす照明の光`,folder:`照明`,value:.9,min:0,max:3,step:.01},{name:`rigFollow`,label:`照明のカメラ追従`,folder:`照明`,value:1,min:0,max:1,step:.01,gpu:!1},{name:`timeScale`,label:`時間の速さ`,folder:`炎の動き`,value:1,min:0,max:2,step:.01,gpu:!1},{name:`pressureIters`,label:`圧力解法の反復`,folder:`炎の動き`,value:6,min:4,max:60,step:1,gpu:!1},{name:`buoyancy`,label:`浮力 (1=実物)`,folder:`炎の動き`,value:1,min:0,max:2,step:.01},{name:`expansion`,label:`熱膨張 (1=実物)`,folder:`炎の動き`,value:1,min:0,max:1.5,step:.01},{name:`fuelFlow`,label:`燃料の量 (cm³/s)`,folder:`炎の動き`,value:13.5,min:0,max:20,step:.05},{name:`burnerRadius`,label:`火元の太さ (m)`,folder:`炎の動き`,value:.0065,min:.0018,max:.012,step:1e-4},{name:`wickLength`,label:`火元の長さ (m)`,folder:`炎の動き`,value:.002,min:0,max:.03,step:5e-4},{name:`burnerY`,label:`火元の高さ (m)`,folder:`炎の動き`,value:-.04,min:-.06,max:0,step:.001},{name:`zStoich`,label:`量論混合分率`,folder:`炎の動き`,value:.06,min:.02,max:.6,step:.005},{name:`tFlame`,label:`火炎温度 (K)`,folder:`炎の動き`,value:1800,min:1200,max:2400,step:10},{name:`tFuel`,label:`燃料蒸気の温度 (K)`,folder:`炎の動き`,value:620,min:280,max:1200,step:10},{name:`tAmbient`,label:`周囲温度 (K)`,folder:`炎の動き`,value:290,min:250,max:400,step:1},{name:`diffusion`,label:`拡散 (×1e-5 m²/s)`,folder:`炎の動き`,value:2,min:0,max:20,step:.05},{name:`diffuseIters`,label:`拡散の反復`,folder:`炎の動き`,value:4,min:2,max:8,step:2,gpu:!1},{name:`viscosity`,label:`粘性 (×1e-5 m²/s)`,folder:`炎の動き`,value:1.6,min:0,max:20,step:.05},{name:`viscIters`,label:`粘性の反復`,folder:`炎の動き`,value:2,min:2,max:8,step:2,gpu:!1},{name:`velDamp`,label:`流れの減衰 (1/s)`,folder:`炎の動き`,value:.2,min:0,max:10,step:.05},{name:`zDecay`,label:`生成物の消失 (1/s)`,folder:`炎の動き`,value:1,min:0,max:10,step:.05},{name:`wallSink`,label:`壁での吸収 (1/s)`,folder:`炎の動き`,value:300,min:0,max:2e3,step:10},{name:`sway`,label:`ゆらぎの強さ`,folder:`炎の動き`,value:2,min:0,max:8,step:.05},{name:`flicker`,label:`燃料の脈動`,folder:`炎の動き`,value:.12,min:0,max:.6,step:.01,gpu:!1},{name:`sootForm`,label:`煤の生成 (1/s)`,folder:`炎の動き`,value:40,min:0,max:600,step:1},{name:`sootStrain`,label:`根元の煤の抑制`,folder:`炎の動き`,value:900,min:0,max:3e3,step:10},{name:`sootOxid`,label:`煤の酸化 (1/s)`,folder:`炎の動き`,value:900,min:0,max:2e3,step:5},{name:`sootDecay`,label:`煤の減衰 (1/s)`,folder:`炎の動き`,value:.5,min:0,max:20,step:.1},{name:`radLoss`,label:`放射による冷却 (1/s)`,folder:`炎の動き`,value:16,min:0,max:40,step:.1},{name:`flameGain`,label:`炎の明るさ`,folder:`炎の見た目`,value:9.5,min:0,max:40,step:.05},{name:`blueGain`,label:`青い反応帯`,folder:`炎の見た目`,value:110,min:0,max:600,step:1},{name:`wick`,label:`芯を見せる (0/1)`,folder:`炎の見た目`,value:1,min:0,max:1,step:1},{name:`coreCool`,label:`芯の温度低下 (K)`,folder:`炎の見た目`,value:420,min:0,max:900,step:10},{name:`coreDark`,label:`芯の暗さ`,folder:`炎の見た目`,value:.95,min:0,max:1,step:.01},{name:`shellGlow`,label:`縁の明るさ`,folder:`炎の見た目`,value:1.2,min:0,max:3,step:.05},{name:`flameKnee`,label:`炎の階調を残し始める明るさ`,folder:`炎の見た目`,value:.2,min:.05,max:4,step:.05},{name:`flameCompress`,label:`炎の階調の圧縮 (1=なし)`,folder:`炎の見た目`,value:.33,min:.15,max:1,step:.01},{name:`sheetWidth`,label:`反応帯の厚み`,folder:`炎の見た目`,value:.5,min:.1,max:1.5,step:.01},{name:`edgeWidth`,label:`輪郭の幅(小さいほど鋭い)`,folder:`炎の見た目`,value:.14,min:.05,max:1,step:.01},{name:`sootAbsorb`,label:`煤の遮光`,folder:`炎の見た目`,value:.03,min:0,max:.5,step:.002},{name:`flameStep`,label:`積分ステップ (m)`,folder:`炎の見た目`,value:.001,min:4e-4,max:.004,step:1e-4},{name:`showCracks`,label:`クラックを描く`,folder:`デバッグ`,value:1,min:0,max:1,step:1},{name:`showBubbles`,label:`気泡を描く`,folder:`デバッグ`,value:1,min:0,max:1,step:1},{name:`debugView`,label:`デバッグ表示`,folder:`デバッグ`,value:0,min:0,max:11,step:1}],T=class{values={};gpuDefs=w.filter(e=>e.gpu!==!1);onChange=()=>{};constructor(e=!1){for(let e of w)this.values[e.name]=e.value;e&&Object.assign(this.values,{fNumber:5,grain:.005,glare:.01,flameKnee:.55,flameCompress:.53,rimL:.02,rimR:.03,topLight:.053,fillLight:.022,frontLight:.018});let t=new URLSearchParams(location.search);for(let[e,n]of t){if(!e.startsWith(`p.`))continue;let t=e.slice(2),r=Number(n);t in this.values&&Number.isFinite(r)&&(this.values[t]=r)}}get gpuFloatCount(){return Math.ceil(this.gpuDefs.length/4)*4}wgslStruct(){let e=this.gpuDefs.map(e=>`  ${e.name}: f32,`);for(let t=this.gpuDefs.length;t<this.gpuFloatCount;t++)e.push(`  pad${t}_: f32,`);return`struct Params {\n${e.join(`
`)}\n}\n`}write(e,t){for(let n=0;n<this.gpuDefs.length;n++)e[t+n]=this.values[this.gpuDefs[n].name]}set(e,t){let n=w.find(t=>t.name===e);if(!n)throw Error(`unknown param: ${e}`);this.values[e]=t,this.onChange(e,n.rebuild===!0)}buildGui(e=!1){let t=new C({title:e?`Sparkler in Ice`:`Fire in Ice`}),n=new Map;for(let r of w){if(e&&(r.name===`wallRelief`||r.name===`wallScatter`)||e&&(r.folder===`炎の見た目`||r.folder===`炎の動き`&&r.name!==`timeScale`))continue;let i=e&&r.name===`timeScale`?`線香花火`:r.folder,a=n.get(i);a||(a=t.addFolder(i),n.set(i,a)),a.add(this.values,r.name,r.min,r.max,r.step).name(r.label).onChange(()=>this.onChange(r.name,r.rebuild===!0))}for(let e of n.values())e.close();return t.close(),t}},E=`// Hashing and procedural noise. Used by the one-time bake passes, where cost
// does not matter and exact (non-texture) noise keeps the baked fields smooth.

fn pcg3d(p: vec3u) -> vec3u {
  var v = p * 1664525u + 1013904223u;
  v.x += v.y * v.z;
  v.y += v.z * v.x;
  v.z += v.x * v.y;
  v ^= v >> vec3u(16u);
  v.x += v.y * v.z;
  v.y += v.z * v.x;
  v.z += v.x * v.y;
  return v;
}

// Uniform random in [0,1)^3 for an integer lattice point.
fn hash3(p: vec3i) -> vec3f {
  return vec3f(pcg3d(vec3u(p))) * (1.0 / 4294967296.0);
}

fn grad3(p: vec3i) -> vec3f {
  return hash3(p) * 2.0 - 1.0;
}

// Gradient noise, roughly in [-0.7, 0.7].
fn gnoise(x: vec3f) -> f32 {
  let p = floor(x);
  let w = x - p;
  let ip = vec3i(p);
  let u = w * w * w * (w * (w * 6.0 - 15.0) + 10.0);
  let va = dot(grad3(ip + vec3i(0, 0, 0)), w - vec3f(0.0, 0.0, 0.0));
  let vb = dot(grad3(ip + vec3i(1, 0, 0)), w - vec3f(1.0, 0.0, 0.0));
  let vc = dot(grad3(ip + vec3i(0, 1, 0)), w - vec3f(0.0, 1.0, 0.0));
  let vd = dot(grad3(ip + vec3i(1, 1, 0)), w - vec3f(1.0, 1.0, 0.0));
  let ve = dot(grad3(ip + vec3i(0, 0, 1)), w - vec3f(0.0, 0.0, 1.0));
  let vf = dot(grad3(ip + vec3i(1, 0, 1)), w - vec3f(1.0, 0.0, 1.0));
  let vg = dot(grad3(ip + vec3i(0, 1, 1)), w - vec3f(0.0, 1.0, 1.0));
  let vh = dot(grad3(ip + vec3i(1, 1, 1)), w - vec3f(1.0, 1.0, 1.0));
  return mix(mix(mix(va, vb, u.x), mix(vc, vd, u.x), u.y), mix(mix(ve, vf, u.x), mix(vg, vh, u.x), u.y), u.z);
}

fn wrapi(p: vec3i, period: i32) -> vec3i {
  return ((p % period) + period) % period;
}

// Periodic gradient noise with analytic derivatives: (d/dx, d/dy, d/dz, value).
fn gnoisedPeriodic(x: vec3f, period: i32) -> vec4f {
  let p = floor(x);
  let w = x - p;
  let ip = vec3i(p);
  let u = w * w * w * (w * (w * 6.0 - 15.0) + 10.0);
  let du = 30.0 * w * w * (w * (w - 2.0) + 1.0);

  let ga = grad3(wrapi(ip + vec3i(0, 0, 0), period));
  let gb = grad3(wrapi(ip + vec3i(1, 0, 0), period));
  let gc = grad3(wrapi(ip + vec3i(0, 1, 0), period));
  let gd = grad3(wrapi(ip + vec3i(1, 1, 0), period));
  let ge = grad3(wrapi(ip + vec3i(0, 0, 1), period));
  let gf = grad3(wrapi(ip + vec3i(1, 0, 1), period));
  let gg = grad3(wrapi(ip + vec3i(0, 1, 1), period));
  let gh = grad3(wrapi(ip + vec3i(1, 1, 1), period));

  let va = dot(ga, w - vec3f(0.0, 0.0, 0.0));
  let vb = dot(gb, w - vec3f(1.0, 0.0, 0.0));
  let vc = dot(gc, w - vec3f(0.0, 1.0, 0.0));
  let vd = dot(gd, w - vec3f(1.0, 1.0, 0.0));
  let ve = dot(ge, w - vec3f(0.0, 0.0, 1.0));
  let vf = dot(gf, w - vec3f(1.0, 0.0, 1.0));
  let vg = dot(gg, w - vec3f(0.0, 1.0, 1.0));
  let vh = dot(gh, w - vec3f(1.0, 1.0, 1.0));

  let k1 = va - vb - vc + vd;
  let k2 = va - vc - ve + vg;
  let k3 = va - vb - ve + vf;
  let k4 = -va + vb + vc - vd + ve - vf - vg + vh;

  let value = va + u.x * (vb - va) + u.y * (vc - va) + u.z * (ve - va)
    + u.x * u.y * k1 + u.y * u.z * k2 + u.z * u.x * k3 + u.x * u.y * u.z * k4;

  let deriv = ga + u.x * (gb - ga) + u.y * (gc - ga) + u.z * (ge - ga)
    + u.x * u.y * (ga - gb - gc + gd) + u.y * u.z * (ga - gc - ge + gg) + u.z * u.x * (ga - gb - ge + gf)
    + u.x * u.y * u.z * (-ga + gb + gc - gd + ge - gf - gg + gh)
    + du * (vec3f(vb, vc, ve) - va + u.yzx * vec3f(k1, k2, k3) + u.zxy * vec3f(k3, k1, k2) + u.yzx * u.zxy * k4);

  return vec4f(deriv, value);
}

// Cellular noise: (F1, F2) distances to the nearest two feature points.
fn worley(x: vec3f) -> vec2f {
  let p = floor(x);
  let w = x - p;
  let ip = vec3i(p);
  var f1 = 8.0;
  var f2 = 8.0;
  for (var k = -1; k <= 1; k++) {
    for (var j = -1; j <= 1; j++) {
      for (var i = -1; i <= 1; i++) {
        let o = vec3i(i, j, k);
        let d = vec3f(o) + hash3(ip + o) - w;
        let dist = dot(d, d);
        if (dist < f1) {
          f2 = f1;
          f1 = dist;
        } else if (dist < f2) {
          f2 = dist;
        }
      }
    }
  }
  return sqrt(vec2f(f1, f2));
}

// Periodic cellular noise: x = F2 - F1 (0 on the walls between cells),
// y = F1, z = a random value per cell.
fn worleyPeriodic(x: vec3f, period: i32) -> vec3f {
  let p = floor(x);
  let w = x - p;
  let ip = vec3i(p);
  var f1 = 8.0;
  var f2 = 8.0;
  var id = 0.0;
  for (var k = -1; k <= 1; k++) {
    for (var j = -1; j <= 1; j++) {
      for (var i = -1; i <= 1; i++) {
        let o = vec3i(i, j, k);
        let h = hash3(wrapi(ip + o, period));
        let d = vec3f(o) + h - w;
        let dist = dot(d, d);
        if (dist < f1) {
          f2 = f1;
          f1 = dist;
          id = h.x;
        } else if (dist < f2) {
          f2 = dist;
        }
      }
    }
  }
  return vec3f(sqrt(f2) - sqrt(f1), sqrt(f1), id);
}

// ---------------------------------------------------------------- the reference's noise
//
// The offline reference (offline/build_scene.py) shapes its block with these
// functions. They are repeated here bit for bit, so that the block baked for
// the web piece is the block modelled there.

fn rhash(i: vec3i, seed: u32) -> f32 {
  var h = (bitcast<u32>(i.x) * 73856093u) ^ (bitcast<u32>(i.y) * 19349663u) ^ (bitcast<u32>(i.z) * 83492791u) ^ (seed * 2654435761u);
  h = (h ^ (h >> 15u)) * 2246822519u;
  h = (h ^ (h >> 13u)) * 3266489917u;
  h ^= h >> 16u;
  return f32(h) * (1.0 / 4294967296.0);
}

// Value noise in [-1, 1].
fn rvnoise(p: vec3f, seed: u32) -> f32 {
  let fl = floor(p);
  let i = vec3i(fl);
  let f = p - fl;
  let u = f * f * (3.0 - 2.0 * f);
  let a = mix(rhash(i, seed), rhash(i + vec3i(1, 0, 0), seed), u.x);
  let b = mix(rhash(i + vec3i(0, 1, 0), seed), rhash(i + vec3i(1, 1, 0), seed), u.x);
  let c = mix(rhash(i + vec3i(0, 0, 1), seed), rhash(i + vec3i(1, 0, 1), seed), u.x);
  let d = mix(rhash(i + vec3i(0, 1, 1), seed), rhash(i + vec3i(1, 1, 1), seed), u.x);
  return mix(mix(a, b, u.y), mix(c, d, u.y), u.z) * 2.0 - 1.0;
}

fn rfbm(p: vec3f, octaves: i32, seed: u32) -> f32 {
  var s = 0.0;
  var a = 1.0;
  var tot = 0.0;
  for (var o = 0; o < octaves; o++) {
    s += a * rvnoise(p * exp2(f32(o)) + 13.7 * f32(o), seed + 31u * u32(o));
    tot += a;
    a *= 0.5;
  }
  return s / tot;
}

// Cellular noise: x = distance to the nearest feature point, y = an id of its cell in [0, 1).
fn rworley(p: vec3f, seed: u32) -> vec2f {
  let fl = floor(p);
  let i = vec3i(fl);
  let f = p - fl;
  var best = vec2f(9.0, 0.0);
  for (var dz = -1; dz <= 1; dz++) {
    for (var dy = -1; dy <= 1; dy++) {
      for (var dx = -1; dx <= 1; dx++) {
        let c = i + vec3i(dx, dy, dz);
        let j = vec3f(rhash(c, seed), rhash(c, seed + 1u), rhash(c, seed + 2u));
        let d = length(vec3f(f32(dx), f32(dy), f32(dz)) + j - f);
        if (d < best.x) {
          best = vec2f(d, j.x);
        }
      }
    }
  }
  return best;
}
`,D=`// Signed distance description of the ice. Evaluated once per voxel when the
// field is baked; the renderer only ever samples the baked texture.
// Units are metres, +Y up, the flame sits near the origin.

#include "cavity"
#include "ice_geometry"
#include "ice_data"

const ICE_HALF: vec3f = vec3f(0.110, 0.158, 0.094);

fn smin(a: f32, b: f32, k: f32) -> f32 {
  let h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

fn smax(a: f32, b: f32, k: f32) -> f32 {
  let h = max(k - abs(a - b), 0.0) / k;
  return max(a, b) + h * h * k * 0.25;
}

fn sdRoundBox(p: vec3f, b: vec3f, r: f32) -> f32 {
  let q = abs(p) - b + r;
  return length(max(q, vec3f(0.0))) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

// Where frost has settled, as in the offline reference: x = rime, which crusts
// a few corners of the block away from the flame; y = the stretches around them
// where it thins out into feathery ferns. Frost has also taken in uneven
// patches all over the faces: blotches a few centimetres across, broken up at
// the centimetre, heavier towards the edges and in two bands across the block,
// thin or absent in front of the flame.
fn frostZones(p: vec3f) -> vec2f {
  let a = ICE_HALF - abs(p);
  let mid = a.x + a.y + a.z - min(a.x, min(a.y, a.z)) - max(a.x, max(a.y, a.z));
  let edge = exp(-max(mid, 0.0) / 0.018);
  var zone = 0.0;
  for (var i = 0; i < FROST_COUNT; i++) {
    let d = length(p - FROST_CORNER[i].xyz * ICE_HALF) / FROST_CORNER[i].w;
    zone = max(zone, FROST_WEIGHT[i] * (1.0 - smoothstep(0.25, 1.0, d)));
  }
  let warm = length(p - vec3f(0.0, -0.005, 0.0)); // how far from the flame
  let away = smoothstep(0.075, 0.15, warm);
  let n1 = rfbm(p * 15.0, 4, REF_SEED + 300u);
  let n2 = rfbm(p * 7.0 + 2.0, 3, REF_SEED + 320u);
  let rime = smoothstep(0.42, 0.78, zone + 0.30 * n1 + 0.22 * edge * (0.3 + zone)) * away;
  let ferns = smoothstep(0.10, 0.36, zone + 0.22 * n2 + 0.10 * edge) * away;
  let n3 = rfbm(p * 22.0 + 4.0, 4, REF_SEED + 340u);
  let n4 = rfbm(p * 60.0 + 9.0, 3, REF_SEED + 360u);
  let band = 0.5 + 0.5 * cos((p.y - 0.045) * (6.28318531 / 0.21));
  // (The patches come closer to the flame than the crust does: a clear window a
  // hand's breadth across is left in front of it.)
  let patches = smoothstep(-0.02, 0.55, 1.2 * n3 + 0.5 * n4 + 0.16 * band + 0.30 * edge - 0.04) * smoothstep(0.100, 0.122, warm);
  return vec2f(
    max(rime, FROST_PATCHES * 0.7 * smoothstep(0.55, 1.0, patches)),
    max(ferns, FROST_PATCHES * patches));
}

// Where the air went, as in the offline reference (air_in_ice, with the same
// noise). The outside of a block freezes first, slowly, and clear; the air the
// water held is driven inwards and comes out where the last of it froze, as
// clouds of fine bubbles. Here that is above and below the hollow: at its own
// height the flame has kept the ice clear. x = where the clouds' veils of
// bubbles may lie, and how whole they are there, y = where their knots and
// sheets may lie, z = where their clots, chains and loose bubbles may (the
// bubbles themselves are data: see bubbles.wgsl, and cloud_grains in the
// reference builder). Each 0..1.
fn airInIce(p: vec3f) -> vec3f {
  let a = ICE_HALF - abs(p);
  let inset = min(a.x, min(a.y, a.z)); // how far in from the nearest face
  if (inset < -0.012) {
    return vec3f(0.0);
  }
  let core = smoothstep(0.012, 0.040, inset + 0.024 * rfbm(p * 11.0 + 5.0, 3, REF_SEED + 400u));
  var clear = 1.0;
  if (HAS_CAVITY) {
    clear = smoothstep(0.012, 0.036, cavityDistance(p));
  }
  let y = p.y + 0.034 * rfbm(vec3f(p.x * 9.0, 0.0, p.z * 9.0) + 7.0, 3, REF_SEED + 410u);
  let mass = max(smoothstep(0.036, 0.092, y), 1.0 - smoothstep(-0.104, -0.056, y));
  // (Lumps a few centimetres across with clear ice between them, not a layer.)
  let cloud = core * clear * mass * smoothstep(0.06, 0.36, rfbm(p * 15.0 + 1.7, 4, REF_SEED + 420u));
  // Away from the clouds, a puff of bubbles here and there.
  let puff = core * clear * smoothstep(0.30, 0.56, rfbm(p * 30.0 + 11.0, 3, REF_SEED + 440u));
  // The bubbles lie in layers a few millimetres apart: where the freezing
  // front stood for a while.
  let layer = inset / 0.0075 + 1.3 * rfbm(p * 26.0 + 3.0, 2, REF_SEED + 430u);
  let strata = smoothstep(0.30, 0.80, 0.5 + 0.5 * cos(6.28318531 * layer));
  let lump = smoothstep(0.15, 0.75, cloud);
  // (No veil is whole.)
  let torn = smoothstep(-0.10, 0.25, rfbm(p * 13.0 + 9.0, 2, REF_SEED + 470u));
  return vec3f(
    lump * torn,
    lump,
    max(smoothstep(0.02, 0.40, cloud), 0.7 * puff) * (0.30 + 0.70 * strata));
}

// Outer surface: a hand-cut block that has been sitting out for a while. The
// recipe is the offline reference's (offline/build_scene.py, build_block),
// with the same noise, so the two blocks are the same block.
fn sdOuter(p0: vec3f) -> f32 {
  // Nothing hand-cut is flat: a slow warp of a few millimetres.
  let w = vec3f(
    rfbm(p0 * 7.0, 3, REF_SEED),
    rfbm(p0 * 7.0 + 11.0, 3, REF_SEED + 5u),
    rfbm(p0 * 7.0 + 22.0, 3, REF_SEED + 10u));
  let p = p0 - 0.0035 * w;
  let q = abs(p) - ICE_HALF;
  var d = length(max(q, vec3f(0.0))) + min(max(q.x, max(q.y, q.z)), 0.0);
  // The facets it was cut along.
  for (var i = 0; i < CUT_COUNT; i++) {
    d = max(d, dot(p, CUTS[i].xyz) - CUTS[i].w);
  }
  // Surface detail only matters near the surface.
  if (abs(d) < 0.012) {
    // Flake scars left by the chisel: shallow bowls meeting in sharp ridges.
    var mask = smoothstep(-0.25, 0.25, rfbm(p0 * 6.0, 3, REF_SEED + 40u));
    var cell = rworley(p0 / 0.042 * vec3f(1.0, 0.7, 1.0), REF_SEED + 50u);
    var bowl = cell.x / 0.85;
    d += 0.0030 * (0.5 + cell.y) * mask * max(0.0, 1.0 - bowl * bowl);
    // Melt dimples.
    mask = smoothstep(-0.1, 0.4, rfbm(p0 * 9.0 + 3.0, 3, REF_SEED + 60u));
    cell = rworley(p0 / 0.012, REF_SEED + 70u);
    bowl = cell.x / 0.8;
    d += 0.00055 * (0.4 + cell.y) * mask * max(0.0, 1.0 - bowl * bowl);
    // Runnels where meltwater has trickled down.
    mask = smoothstep(0.0, 0.5, rfbm(p0 * 5.0 + 8.0, 3, REF_SEED + 80u));
    let ridge = 1.0 - abs(rvnoise(p0 * vec3f(150.0, 7.0, 150.0), REF_SEED + 90u));
    d += 0.00045 * mask * ridge * ridge;
  }
  // Chips along the edges.
  for (var i = 0; i < CHIP_COUNT; i++) {
    d = max(d, CHIPS[i].w - length(p0 - CHIPS[i].xyz));
  }
  return d;
}

// The hollow the flame has melted for itself (cavity.wgsl). Its relief
// (dimples, runnels, beads of water) is a fraction of a millimetre and is not
// part of this field: the camera pass takes it from a map of the wall
// (bake_faces.wgsl).
fn sdCavity(p0: vec3f) -> f32 {
  let d = cavityDistance(p0);
  // Meltwater has collected at the bottom. Water bends light almost exactly as
  // ice does, so optically the pool belongs to the ice; what shows is its flat
  // surface, creeping a little way up the wall where it wets it.
  return smax(d, POOL_Y - p0.y, 0.002);
}

// Negative inside ice, positive in air (outside the block or inside the hollow).
fn sdSolid(p: vec3f) -> f32 {
  let outer = sdOuter(p);
  if (HAS_CAVITY) { return max(outer, -sdCavity(p)); }
  return outer;
}
`,O=`#include "params"

struct Globals {
  camPos: vec4f,   // xyz = eye, w = time (s)
  camRight: vec4f, // xyz = right * tan(fov/2) * aspect, w = frame index
  camUp: vec4f,    // xyz = up * tan(fov/2), w = samples already accumulated
  camFwd: vec4f,   // xyz = forward, w = angular width of one pixel (rad)
  res: vec4f,      // internal w, h, 1/w, 1/h
  jitter: vec4f,   // xy = sub-pixel offset (px), z = light-rig yaw, w = 1 while the camera is moving
  bmin: vec4f,     // xyz = SDF volume min, w = voxel size
  bmax: vec4f,     // xyz = SDF volume max
  sdfRes: vec4f,   // xyz = SDF resolution
  simMin: vec4f,   // xyz = simulation volume min, w = cell size
  simRes: vec4f,   // xyz = simulation resolution, w = time step (s)
  simAux: vec4f,   // x = simulation time, y = flame history blend, z = 1 when only the flame layer is drawn, w = fuel pulse
  lens: vec4f,     // xyz = where on the lens this sample's ray starts (offset from the eye), w = distance of the plane in focus
  aperture: vec4f, // x = analytic aperture radius (m), y = refresh live mask, z = refresh moving tip
  p: Params,
}

@group(0) @binding(0) var<uniform> g: Globals;

const PI: f32 = 3.14159265358979;
`,k=`@vertex
fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  return vec4f(p * 2.0 - 1.0, 0.0, 1.0);
}
`,A=`#include "noise"
#include "shape"

struct BakeU {
  bmin: vec4f, // xyz = volume min, w = voxel size
  bmax: vec4f,
  res: vec4f,
}

@group(0) @binding(0) var<uniform> u: BakeU;
@group(0) @binding(1) var outField: texture_storage_3d<r32float, write>;
// Where this batch starts: the volume is baked a slab at a time (see bake in renderer.ts).
@group(0) @binding(2) var<uniform> slab: vec4u;

@compute @workgroup_size(4, 4, 4)
fn main(@builtin(global_invocation_id) gid: vec3u) {
  let id = gid + slab.xyz;
  let res = vec3u(u.res.xyz);
  if (any(id >= res)) {
    return;
  }
  let p = mix(u.bmin.xyz, u.bmax.xyz, (vec3f(id) + 0.5) / u.res.xyz);
  textureStore(outField, id, vec4f(sdSolid(p), 0.0, 0.0, 1.0));
}
`,j=`// Second bake pass.
//
// 1. Turns the raw implicit field into (unit gradient, distance). Dividing by
//    the gradient length makes the stored value a first-order true distance, so
//    the renderer can sphere-trace with a step factor close to 1.
// 2. Writes an auxiliary volume describing where things live in the block:
//      r, g = where frost has settled: rime, and the stretches of ferns round it
//      b, a = the clouds of bubbles: where their veils may lie, and where
//             their knots and sheets may (see airInIce)
// 3. Writes, for the light bake, what the clouds' bubbles scatter on the whole
//    (green, against the most they do anywhere).

#include "noise"
#include "shape"

struct BakeU {
  bmin: vec4f, // xyz = volume min, w = voxel size
  bmax: vec4f,
  res: vec4f,
}

@group(0) @binding(0) var<uniform> u: BakeU;
@group(0) @binding(1) var field: texture_3d<f32>;
@group(0) @binding(2) var outSdf: texture_storage_3d<rgba16float, write>;
@group(0) @binding(3) var outAux: texture_storage_3d<rgba16float, write>;
@group(0) @binding(4) var outAir: texture_storage_3d<rgba8unorm, write>;
// Where this batch starts: the volume is baked a slab at a time (see bake in renderer.ts).
@group(0) @binding(5) var<uniform> slab: vec4u;

fn f(i: vec3i) -> f32 {
  let m = vec3i(u.res.xyz) - vec3i(1);
  return textureLoad(field, clamp(i, vec3i(0), m), 0).x;
}

// Central differences, falling back to one-sided differences on the faces of
// the volume. (Dividing a clamped difference by two cells there would halve the
// gradient, inflate the normalised distance, and send rays that start on the
// volume boundary straight through the surface.)
fn grad(i: vec3i) -> vec3f {
  let m = vec3i(u.res.xyz) - vec3i(1);
  let lo = max(i - vec3i(1), vec3i(0));
  let hi = min(i + vec3i(1), m);
  let span = vec3f(hi - lo) * u.bmin.w;
  return vec3f(
    f(vec3i(hi.x, i.y, i.z)) - f(vec3i(lo.x, i.y, i.z)),
    f(vec3i(i.x, hi.y, i.z)) - f(vec3i(i.x, lo.y, i.z)),
    f(vec3i(i.x, i.y, hi.z)) - f(vec3i(i.x, i.y, lo.z))) / span;
}

fn normalAt(i: vec3i) -> vec3f {
  let gq = grad(i);
  return gq / max(length(gq), 1e-6);
}

@compute @workgroup_size(4, 4, 4)
fn main(@builtin(global_invocation_id) gid: vec3u) {
  let id = gid + slab.xyz;
  let res = vec3u(u.res.xyz);
  if (any(id >= res)) {
    return;
  }
  let i = vec3i(id);
  let d = f(i);
  let gr = grad(i);
  let gl = length(gr);
  let n = gr / max(gl, 1e-5);
  textureStore(outSdf, id, vec4f(n, d / clamp(gl, 0.7, 1.6)));

  let p = mix(u.bmin.xyz, u.bmax.xyz, (vec3f(id) + 0.5) / u.res.xyz);
  let zones = frostZones(p);
  let air = airInIce(p);
  textureStore(outAux, id, vec4f(zones.x, zones.y, air.x, air.y));
  // For the light bake: what the clouds' bubbles scatter there on the whole,
  // against the most they do anywhere.
  let all = AIR_GRAIN_MEAN.x + AIR_GRAIN_MEAN.y + AIR_GRAIN_MEAN.z;
  textureStore(outAir, id, vec4f(0.0, min(dot(air, AIR_GRAIN_MEAN) / all, 1.0), 0.0, 1.0));
}
`,M=`#include "noise"

// Tiling gradient-noise volume with analytic derivatives: (dn/dx, dn/dy, dn/dz, n)
// in lattice units. Sampled at render time for surface relief. (The offline
// reference rebuilds the same volume, noise_volume in offline/build_scene.py,
// and cuts the clouds of bubbles out of it: where their knots, sheets and
// clots lie.)

struct NoiseU {
  res: vec4f, // xyz = resolution, w = period in lattice cells
}

@group(0) @binding(0) var<uniform> u: NoiseU;
@group(0) @binding(1) var outNoise: texture_storage_3d<rgba16float, write>;

@compute @workgroup_size(4, 4, 4)
fn main(@builtin(global_invocation_id) id: vec3u) {
  let res = vec3u(u.res.xyz);
  if (any(id >= res)) {
    return;
  }
  let x = (vec3f(id) + 0.5) / u.res.xyz * u.res.w;
  textureStore(outNoise, id, gnoisedPeriodic(x, i32(u.res.w)));
}
`,ee=`// Third bake pass: a coarse map of where the ice holds clouds of bubbles (in
// blue). One cell covers 4x4x4 voxels plus a one-voxel skirt. Most of the block
// holds none, and the light bake, which takes the clouds' bubbles as a mist,
// uses this map to skip it.

@group(0) @binding(1) var outOcc: texture_storage_3d<rgba8unorm, write>;
@group(0) @binding(3) var airTex: texture_3d<f32>;

@compute @workgroup_size(4, 4, 4)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if (any(id >= textureDimensions(outOcc))) {
    return;
  }
  let top = vec3i(textureDimensions(airTex)) - vec3i(1);
  let base = vec3i(id) * 4;
  var grains = 0.0;
  for (var k = -1; k <= 4; k++) {
    for (var j = -1; j <= 4; j++) {
      for (var i = -1; i <= 4; i++) {
        grains = max(grains, textureLoad(airTex, clamp(base + vec3i(i, j, k), vec3i(0), top), 0).g);
      }
    }
  }
  textureStore(outOcc, id, vec4f(0.0, 0.0, step(0.003, grains), 1.0));
}
`,te=`// Third bake: the outer surface as height maps, one per face of the block,
// and the wall of the hollow as a seventh.
//
// The distance field has 2 mm voxels. What makes a face of melting ice look the
// way it does is finer than that: a reflection breaks up over dimples half a
// millimetre deep. So for every 0.3 mm of every face the exact surface is found
// here once (\`heights\`), and its slopes are kept (\`slopes\`); the camera pass
// takes its normals from them.

#include "noise"
#include "shape"
#include "faces"

@group(0) @binding(0) var outHeight: texture_storage_2d_array<r32float, write>;
@group(0) @binding(1) var inHeight: texture_2d_array<f32>;
@group(0) @binding(2) var outFace: texture_storage_2d_array<rgba16float, write>;
// Where this batch starts (y = first row, z = layer): the maps are baked a band of a layer at a time (see bake in renderer.ts).
@group(0) @binding(3) var<uniform> slab: vec4u;

// A seventh layer holds the wall of the hollow in the same way: across, once
// round the axis; down, the wall's profile from its lowest point to its top
// (see cavity.wgsl). What it holds is how far the wall stands into the ice off
// its smooth outline, as the offline reference shapes it (build_hollow): dimples
// where it melts unevenly, fine runnels where water runs down it, and the same
// beads of meltwater, which stand into the hollow.
fn hollowRelief(phi: f32, s: f32) -> f32 {
  let w = hollowProfile(s);
  let P = vec3f(w.r * cos(phi), w.y, w.r * sin(phi));
  let cell = rworley(P / 0.011, REF_SEED + 200u);
  let bowl = cell.x / 0.8;
  var h = -0.00055 * (0.4 + cell.y) * max(0.0, 1.0 - bowl * bowl);
  let ridge = 1.0 - abs(rvnoise(P * vec3f(260.0, 14.0, 260.0), REF_SEED + 210u));
  h += 0.00030 * ridge * ridge;
  for (var i = 0; i < BEAD_COUNT; i++) {
    let b = BEADS[i];
    var dp = phi - b.y;
    dp -= 6.28318531 * round(dp / 6.28318531);
    let da = dp * b.w;
    var ds = s - b.x;
    if (ds < 0.0) {
      ds *= 0.72; // hanging: longer below its middle
    }
    let d2 = (da * da + ds * ds) / (b.z * b.z);
    if (d2 < 1.0) {
      h -= 0.62 * b.z * sqrt(1.0 - d2);
    }
  }
  return h;
}

// How far out along the face's axis the surface lies, or -1 where the line
// through this texel never meets the block.
@compute @workgroup_size(8, 8, 1)
fn heights(@builtin(global_invocation_id) gid: vec3u) {
  let id = gid + slab.xyz;
  if (any(id.xy >= vec2u(FACE_SIZE))) {
    return;
  }
  if (id.z == 6u) {
    let at = (vec2f(id.xy) + 0.5) / FACE_SIZE;
    textureStore(outHeight, id.xy, id.z, vec4f(hollowRelief(at.x * 6.28318531, at.y * HOLLOW_S3), 0.0, 0.0, 0.0));
    return;
  }
  let axis = i32(id.z) / 2;
  let s = select(-1.0, 1.0, (id.z & 1u) == 1u);
  let uv = (vec2f(id.xy) + 0.5 - 0.5 * FACE_SIZE) * FACE_TEXEL;
  var lo = FACE_HALF[axis] - 0.045;
  var hi = FACE_HALF[axis] + 0.008;
  var flo = sdOuter(facePoint(uv, s * lo, axis));
  var fhi = sdOuter(facePoint(uv, s * hi, axis));
  var h = -1.0;
  if (flo < 0.0 && fhi > 0.0) {
    for (var k = 0; k < 14; k++) {
      let mid = 0.5 * (lo + hi);
      let fm = sdOuter(facePoint(uv, s * mid, axis));
      if (fm < 0.0) {
        lo = mid;
        flo = fm;
      } else {
        hi = mid;
        fhi = fm;
      }
    }
    h = lo + (hi - lo) * flo / (flo - fhi);
  }
  textureStore(outHeight, id.xy, id.z, vec4f(h, 0.0, 0.0, 0.0));
}

fn heightAt(i: vec2i, layer: i32) -> f32 {
  return textureLoad(inHeight, clamp(i, vec2i(0), vec2i(FACE_SIZE) - 1), layer, 0).x;
}

// rg = slope of the height along the map's two coordinates, b = the height
// itself less the face's nominal distance, a = 1 where all of this is known.
@compute @workgroup_size(8, 8, 1)
fn slopes(@builtin(global_invocation_id) gid: vec3u) {
  let id = gid + slab.xyz;
  if (any(id.xy >= vec2u(FACE_SIZE))) {
    return;
  }
  let i = vec2i(id.xy);
  let layer = i32(id.z);
  if (layer == 6) {
    // The wall of the hollow: slopes per metre round the wall and up its profile.
    let w = i32(FACE_SIZE.x);
    let left = textureLoad(inHeight, vec2i((i.x + w - 1) % w, i.y), layer, 0).x;
    let right = textureLoad(inHeight, vec2i((i.x + 1) % w, i.y), layer, 0).x;
    let round = 6.28318531 / FACE_SIZE.x * max(hollowProfile((f32(i.y) + 0.5) / FACE_SIZE.y * HOLLOW_S3).r, 0.002);
    let rise = HOLLOW_S3 / FACE_SIZE.y;
    textureStore(outFace, id.xy, id.z, vec4f(
      (right - left) / (2.0 * round),
      (heightAt(i + vec2i(0, 1), layer) - heightAt(i - vec2i(0, 1), layer)) / (2.0 * rise),
      heightAt(i, layer), 1.0));
    return;
  }
  let h = heightAt(i, layer);
  let a0 = heightAt(i - vec2i(1, 0), layer);
  let a1 = heightAt(i + vec2i(1, 0), layer);
  let b0 = heightAt(i - vec2i(0, 1), layer);
  let b1 = heightAt(i + vec2i(0, 1), layer);
  var o = vec4f(0.0);
  if (min(h, min(min(a0, a1), min(b0, b1))) >= 0.0) {
    o = vec4f((a1 - a0) / (2.0 * FACE_TEXEL), (b1 - b0) / (2.0 * FACE_TEXEL), h - FACE_HALF[layer / 2], 1.0);
  }
  textureStore(outFace, id.xy, id.z, o);
}
`,ne=`// Light bake: how the flame's light gets about inside the ice.
//
// Which way light from the flame reaches a crystal of frost or a wisp of haze
// does not depend on where the camera is, so it is worked out once, when the
// piece loads, and looked up by the camera pass afterwards (see lights.wgsl).
// Light is followed out from each zone of the flame, some tens of millions of
// paths per zone (\`photons\`): through the wet wall of the hollow, where it is
// bent; through fractures, which mirror what meets them obliquely; to the
// faces of the block, which let it out, or keep it in by total reflection and
// lead it along to the edges; to frost, which throws back as much of it as it
// is deep (see frost.wgsl); and through the clouds of bubbles, which turn it,
// a little at a time and mostly onwards, again and again. How
// often each 4 mm voxel of the ice is crossed is counted, separately for
//
//   direct   - light that has only been let through (the hollow's wall,
//              fractures), and so still travels roughly straight from the
//              flame: its direction is known, shadows are sharp in it;
//   indirect - light that has been thrown back by something or turned by a
//              bubble, and arrives from all sides.
//
// \`resolve\` turns the counts into light: the direct part as a share of what
// would arrive from the zone in empty space, the other in absolute terms.

#include "globals"

@group(0) @binding(1) var sdfTex: texture_3d<f32>;
@group(0) @binding(2) var noiseTex: texture_3d<f32>;
@group(0) @binding(3) var sampClamp: sampler;
@group(0) @binding(4) var sampRepeat: sampler;
@group(0) @binding(5) var auxTex: texture_3d<f32>;
@group(0) @binding(6) var frostTex: texture_2d<f32>;
@group(0) @binding(7) var sampFrost: sampler;
@group(0) @binding(8) var<storage, read> zones: array<i32, 32>;
@group(0) @binding(9) var crackTex: texture_2d<f32>;
@group(0) @binding(10) var faceTex: texture_2d_array<f32>;
@group(0) @binding(11) var<storage, read> crackSheets: array<CrackSheet>;
@group(0) @binding(12) var crystalTex: texture_2d<f32>;
@group(0) @binding(13) var airTex: texture_3d<f32>;
@group(0) @binding(14) var occTex: texture_3d<f32>;

struct BakeU {
  zone: u32,    // which zone's light is being followed
  seed: u32,
  paths: f32,   // paths followed per zone so far (resolve)
  pad: f32,
}

@group(1) @binding(0) var outDirect: texture_storage_3d<rgba16float, write>;
@group(1) @binding(1) var<storage, read_write> counts: array<atomic<u32>>;
@group(1) @binding(2) var<uniform> u: BakeU;
@group(1) @binding(3) var outIndirect: texture_storage_3d<rgba16float, write>;

#include "optics"
#include "noise"
#include "ice_field"
#include "relief"
#include "cavity"
#include "walls"
#include "zones"
#include "frost"
#include "ice_data"
#include "cracks"
#include "air"

fn flameZone(k: i32) -> Zone {
  return loadZone(k);
}

// The light volumes: half the resolution of the distance field, same bounds.
const LIGHT_RES: vec3u = vec3u(80u, 98u, 70u);
const LIGHT_CELLS: u32 = 548800u;
// Spacing of the counts along a path (m).
const STRIDE: f32 = 0.004;
#include "source_dimensions"

// What a film of air lets through, of light crossing it along d.
fn filmPasses(ck: CrackHit, d: vec3f) -> f32 {
  if (ck.edge <= 0.0) {
    return 1.0;
  }
  let cn = faceForward(ck.n, d, ck.n);
  return 1.0 - airGapReflectance(dot(-d, cn), g.p.crackGap).g * g.p.crackStrength;
}

// ---------------------------------------------------------------- following the light

var<private> rng: u32;

fn rnd() -> f32 {
  rng = rng * 747796405u + 2891336453u;
  var w = ((rng >> ((rng >> 28u) + 4u)) ^ rng) * 277803737u;
  w = (w >> 22u) ^ w;
  return min(f32(w) * (1.0 / 4294967296.0), 0.99999994);
}

fn anyDirection() -> vec3f {
  let z = 1.0 - 2.0 * rnd();
  let r = sqrt(max(1.0 - z * z, 0.0));
  let a = 2.0 * PI * rnd();
  return vec3f(r * cos(a), z, r * sin(a));
}

fn bell() -> vec2f {
  let r = sqrt(-2.0 * log(max(rnd(), 1e-7)));
  let a = 2.0 * PI * rnd();
  return r * vec2f(cos(a), sin(a));
}

// How far along a stretch of ice, from \`a\` along \`d\` and \`len\` long, the light
// gets before a bubble turns it: \`len\` if it gets through. The clouds' bubbles
// are taken here as a mist that scatters as much as they do on the whole.
//
// Bubbles send most of the light they turn almost straight on, and light
// turned that little is as good as not turned at all. So the mist is taken as
// a thinner one that turns light more broadly (the delta-Eddington form): of
// what it scatters, with an asymmetry gg, the share gg^2 counts as passed, and
// the rest is spread with the asymmetry gg / (1 + gg).
fn turnedAfter(a: vec3f, d: vec3f, len: f32) -> f32 {
  let thin = 1.0 - g.p.hazeForward * g.p.hazeForward;
  let grains = (AIR_GRAIN_MEAN.x + AIR_GRAIN_MEAN.y + AIR_GRAIN_MEAN.z) * step(0.5, g.p.showBubbles) * thin;
  if (grains <= 0.0) {
    return len;
  }
  let want = -log(max(rnd(), 1e-7)); // the optical depth this light gets through
  var depth = 0.0;
  var t = 0.0;
  var before = -1.0; // what the air scatters at t, once it has been looked up
  for (var i = 0; i < 96; i++) {
    let tn = min(t + 2.0 * STRIDE, len);
    // (Most of the ice holds no clouds at all: the coarse map says where to look.)
    if (textureSampleLevel(occTex, sampClamp, sdfUVW(a + d * (0.5 * (t + tn))), 0.0).b > 0.0) {
      if (before < 0.0) {
        before = airAt(a + d * t).g * grains;
      }
      let here = airAt(a + d * tn).g * grains;
      let add = 0.5 * (before + here) * (tn - t);
      if (depth + add >= want) {
        return t + (tn - t) * (want - depth) / add;
      }
      depth += add;
      before = here;
    } else {
      before = -1.0;
    }
    t = tn;
    if (t >= len) {
      break;
    }
  }
  return len;
}

// The way light goes on after a bubble has turned it: mostly onwards
// (Henyey-Greenstein, with the broader asymmetry of the form turnedAfter takes
// the bubbles in).
fn turned(d: vec3f) -> vec3f {
  let gg = g.p.hazeForward / (1.0 + g.p.hazeForward);
  var mu = 1.0 - 2.0 * rnd();
  if (abs(gg) > 1e-3) {
    let q = (1.0 - gg * gg) / (1.0 - gg + 2.0 * gg * rnd());
    mu = clamp((1.0 + gg * gg - q * q) / (2.0 * gg), -1.0, 1.0);
  }
  let s = sqrt(max(1.0 - mu * mu, 0.0));
  let a = 2.0 * PI * rnd();
  let u = normalize(cross(d, select(vec3f(1.0, 0.0, 0.0), vec3f(0.0, 1.0, 0.0), abs(d.x) > 0.7)));
  let v = cross(d, u);
  return normalize(d * mu + (u * cos(a) + v * sin(a)) * s);
}

// Counts the stretch of a path from \`a\` along \`d\`, \`len\` long: one count per
// STRIDE of it, in the voxels where they fall. Slots 0-3 hold the zones'
// direct light, 4-7 their indirect light.
fn count(a: vec3f, d: vec3f, len: f32, slot: u32) {
  var t = STRIDE * rnd();
  for (var i = 0; i < 160; i++) {
    if (t >= len) {
      break;
    }
    let c = vec3i(floor(sdfUVW(a + d * t) * vec3f(LIGHT_RES)));
    if (all(c >= vec3i(0)) && all(c < vec3i(LIGHT_RES))) {
      atomicAdd(&counts[slot * LIGHT_CELLS + u32((c.z * i32(LIGHT_RES.y) + c.y) * i32(LIGHT_RES.x) + c.x)], 1u);
    }
    t += STRIDE;
  }
}

@compute @workgroup_size(64)
fn photons(@builtin(global_invocation_id) id: vec3u) {
  rng = (id.x * 9781u + 0x9e3779b9u) ^ (u.seed * 6271u + 0x7f4a7c15u);
  rnd();
  rng ^= id.x * 0x85ebca6bu;
  let zone = u.zone;
  if (zones[zone * 8u + 3u] < 64) {
    return; // nothing burns in this zone
  }

  // Out of the zone, any way.
  let c = flameZone(i32(zone)).pos;
  let b = bell();
  var pos = c + vec3f(b.x * ZONE_WIDE, bell().x * ZONE_TALL, b.y * ZONE_WIDE);
  // Emit photons on the source side of the interface. For the sparkler the
  // source is already embedded in ice and its light starts travelling there.
  let mediumSign = select(-1.0, 1.0, HAS_CAVITY);
  if (sdf(pos).w * mediumSign < PUSH) { pos = c; }
  if (sdf(pos).w * mediumSign < PUSH) { return; }
  var dir = anyDirection();
  var inAir = HAS_CAVITY;
  // Light that has only crossed the wall of the hollow (after glancing off it,
  // perhaps) and whatever fractures let it through is the direct light.
  var straight = true;

  for (var hop = 0; hop < 48; hop++) {
    if (inAir) {
      let q = pos + dir * marchCavity(pos, dir);
      var nn = normalize(sdf(q).xyz); // into the hollow
      let wet = wetWallNormal(q, nn);
      if (dot(wet, dir) < -0.02) {
        nn = wet;
      }
      nn = faceForward(nn, dir, nn);
      if (rnd() < fresnel(dot(-dir, nn), g.p.ior)) {
        // Thrown back across the hollow: it will enter the ice from the other
        // side, still travelling outwards from the flame's place.
        dir = reflect(dir, nn);
        pos = q + nn * PUSH;
      } else {
        dir = refract(dir, nn, 1.0 / g.p.ior);
        pos = q - nn * PUSH;
        inAir = false;
      }
      continue;
    }

    let s = marchIce(pos, dir);
    let ck = crackHit(pos, dir, 0.0008, s, 0.0);
    // A bubble may turn the light before it gets to the crack or the wall.
    let free = turnedAfter(pos, dir, min(s, ck.t));
    if (free < min(s, ck.t)) {
      count(pos, dir, free, select(4u, 0u, straight) + zone);
      pos += dir * free;
      dir = turned(dir);
      straight = false;
      continue;
    }
    if (ck.t < s) {
      count(pos, dir, ck.t, select(4u, 0u, straight) + zone);
      pos += dir * ck.t;
      if (rnd() >= filmPasses(ck, dir)) {
        let cn = faceForward(ck.n, dir, ck.n);
        dir = reflect(dir, cn);
        pos += cn * 0.0004;
        straight = false;
      } else {
        pos += dir * 0.0006;
      }
      continue;
    }
    count(pos, dir, s, select(4u, 0u, straight) + zone);
    let q = pos + dir * s;
    let geo = normalize(sdf(q).xyz); // out of the ice
    if (inCavity(q)) {
      // The wall of the hollow, met from the ice.
      var nn = geo;
      let wet = wetWallNormal(q, geo);
      if (dot(wet, dir) > 0.02) {
        nn = wet;
      }
      if (dot(dir, nn) <= 0.0) {
        pos = q + dir * 0.002;
        continue;
      }
      if (rnd() < fresnel(dot(dir, nn), 1.0 / g.p.ior)) {
        dir = reflect(dir, nn);
        pos = q - nn * PUSH;
      } else {
        dir = refract(dir, -nn, g.p.ior);
        pos = q + nn * PUSH;
        inAir = true;
      }
      straight = false;
      continue;
    }
    // An outer face, met from within.
    // Frost: of the light that meets its crystals, what the frost throws back
    // returns into the ice in all directions; the rest leaves through it.
    // The film of frost on the face takes the light whatever its angle: what
    // it throws back returns into the ice in all directions, the rest leaves.
    let fr = frostAt(q, geo, 0.5, vec3f(0.0));
    if (rnd() < fr.film) {
      if (rnd() * fr.cover >= fr.refl) {
        return;
      }
      dir = normalize(anyDirection() - geo * 1.001);
      pos = q - geo * PUSH;
      straight = false;
      continue;
    }
    var nn = faceNormal(q, geo);
    if (dot(dir, nn) <= 0.02) {
      nn = geo;
    }
    if (dot(dir, nn) <= 0.0) {
      pos = q + dir * 0.002;
      continue;
    }
    if (rnd() >= fresnel(dot(dir, nn), 1.0 / g.p.ior)) {
      // Out of the block: into the dark, unless crystals standing on the face
      // there throw it back in.
      let standing = (fr.cover - fr.film) / max(1.0 - fr.film, 1e-3);
      if (rnd() < standing * fr.refl / max(fr.cover, 1e-3)) {
        dir = normalize(anyDirection() - geo * 1.001);
        pos = q - geo * PUSH;
        straight = false;
        continue;
      }
      return;
    }
    dir = reflect(dir, nn);
    pos = q - nn * PUSH;
    straight = false;
  }
}

// ---------------------------------------------------------------- resolve

// The light a slot's count at voxel c stands for, per unit intensity of its
// zone (1/m^2); negative where the voxel holds too little ice to tell. Every
// path carries 4 pi / paths of that intensity, and a count stands for STRIDE of
// path in a voxel STRIDE^3 big.
fn lightAt(c: vec3i, slot: u32) -> f32 {
  if (any(c < vec3i(0)) || any(c >= vec3i(LIGHT_RES))) {
    return -1.0;
  }
  let p = mix(g.bmin.xyz, g.bmax.xyz, (vec3f(c) + 0.5) / vec3f(LIGHT_RES));
  // How much of this voxel is ice: counts only fall in that part of it.
  let ice = clamp(0.5 - sdf(p).w / STRIDE, 0.0, 1.0);
  if (ice < 0.12) {
    return -1.0;
  }
  let n = atomicLoad(&counts[slot * LIGHT_CELLS + u32((c.z * i32(LIGHT_RES.y) + c.y) * i32(LIGHT_RES.x) + c.x)]);
  return f32(n) * (4.0 * PI / max(u.paths, 1.0)) / (STRIDE * STRIDE) / ice;
}

@compute @workgroup_size(4, 4, 4)
fn resolve(@builtin(global_invocation_id) id: vec3u) {
  if (any(id >= LIGHT_RES)) {
    return;
  }
  let c = vec3i(id);
  var direct = vec4f(0.0);
  var around = vec4f(0.0);
  for (var zone = 0u; zone < 4u; zone++) {
    let lamp = flameZone(i32(zone)).pos;
    // A light smoothing over the neighbours that hold ice; a voxel with none
    // of its own takes theirs, so the fields carry on a little way past the
    // surface. The direct light is smoothed as a share of what would arrive in
    // empty space, which varies far more gently than the light itself.
    var sums = vec2f(0.0);
    var wsum = 0.0;
    for (var dz = -1; dz <= 1; dz++) {
      for (var dy = -1; dy <= 1; dy++) {
        for (var dx = -1; dx <= 1; dx++) {
          let cc = c + vec3i(dx, dy, dz);
          let v = lightAt(cc, zone);
          if (v >= 0.0) {
            let d = mix(g.bmin.xyz, g.bmax.xyz, (vec3f(cc) + 0.5) / vec3f(LIGHT_RES)) - lamp;
            let w = exp2(-f32(abs(dx) + abs(dy) + abs(dz)));
            sums += w * vec2f(v * dot(d, d), lightAt(cc, zone + 4u));
            wsum += w;
          }
        }
      }
    }
    if (wsum > 0.0) {
      direct[zone] = sums.x / wsum;
      around[zone] = sums.y / wsum;
    }
  }
  textureStore(outDirect, id, direct);
  textureStore(outIndirect, id, around);
}
`,re=`// Camera pass. Follows refraction and total internal reflection through the
// ice deterministically: no random numbers, so the result is noise-free every
// frame. Along the way it picks up
//   - the studio lights, seen through and reflected in the ice,
//   - frost, lit as a diffuse layer by the studio lights and by the flame,
//   - the flame itself, as a glowing volume inside the hollow.
// It writes three images:
//   0 "static"   - everything lit by the studio. Depends only on the camera, so
//                  it is accumulated with sub-pixel jitter while the camera rests.
//   1 "flame"    - the flame itself, seen through the ice or mirrored in it.
//                  Refreshed every frame.
//   2 "transfer" - how strongly each of the four flame zones lights what this
//                  pixel sees by diffuse scattering. Accumulated like "static";
//                  multiplied by the zones' live colour when displayed.

#include "globals"
#include "flame_common"

@group(0) @binding(1) var sdfTex: texture_3d<f32>;
@group(0) @binding(2) var noiseTex: texture_3d<f32>;
@group(0) @binding(3) var sampClamp: sampler;
@group(0) @binding(4) var sampRepeat: sampler;
@group(0) @binding(5) var flameTex: texture_3d<f32>;
@group(0) @binding(6) var bbLut: texture_2d<f32>;
@group(0) @binding(7) var auxTex: texture_3d<f32>;
@group(0) @binding(8) var frostTex: texture_2d<f32>;
@group(0) @binding(9) var sampFrost: sampler;
@group(0) @binding(10) var<storage, read> zones: array<i32, 32>;
@group(0) @binding(13) var crackTex: texture_2d<f32>;
@group(0) @binding(12) var<storage, read> bubbleLight: array<BubbleLight>;
@group(0) @binding(14) var<storage, read> bubbleData: array<Bubble>;
@group(0) @binding(15) var<storage, read> bubbleGrid: array<u32>;
@group(0) @binding(16) var faceTex: texture_2d_array<f32>;
@group(0) @binding(17) var lightDirectTex: texture_3d<f32>;
@group(0) @binding(18) var lightIndirectTex: texture_3d<f32>;
@group(0) @binding(19) var<storage, read> crackSheets: array<CrackSheet>;
@group(0) @binding(20) var crystalTex: texture_2d<f32>;
@group(1) @binding(0) var prevStatic: texture_2d<f32>;
@group(1) @binding(1) var prevXfer: texture_2d<f32>;
@group(2) @binding(0) var prevFlame: texture_2d<f32>;

// The cloudy middle of the block: where it is centred and how far it reaches (m).
const CORE_MID: vec3f = vec3f(0.0, 0.0, 0.0);
const CORE_SIZE: f32 = 0.05;

var<private> dbg: vec3f;
var<private> flameL: vec3f; // images of the flame, seen directly or mirrored, as developed (live)
var<private> flameX: f32;   // the brightness developing took out of those images: the lens still flares by it
var<private> xfer: vec4f;   // flame light scattered diffusely, as per-zone transfer
var<private> stepJitter: f32;
// Set by emitters whose next frame may light a currently dark ray.
var<private> sourcePath: bool;
var<private> cameraAirDistance: f32;
var<private> cameraRayCos: f32;
var<private> burnTipRay: bool;

// A compact emitter crossed during one straight stretch of ice.
struct IceSource {
  light: vec3f,
  depth: f32,
  cover: f32,
}
// The flame's four zones, read once per pixel: nearly everything asks for them.
var<private> zoneNow: array<Zone, 4>;

fn flameZone(k: i32) -> Zone {
  return zoneNow[k];
}

// Where the flame is, taken as a whole: the middle of its zones by brightness.
var<private> flameMid: vec3f;

#include "optics"
#include "noise"
#include "ice_field"
#include "relief"
#include "cavity"
#include "walls"
#include "lights"
#include "frost"
#include "ice_data"
#include "cracks"
#include "bubble_data"
#include "bubbles"
#include "emitter"

// ---------------------------------------------------------------- marching

struct AirHit {
  t: f32,
  cov: f32,  // pixel coverage, < 1 along silhouettes
  miss: f32, // 1 = the ray only grazes the surface
}

// Frost is not part of the block's shape: its crystals stand on the surface, a
// millimetre or so out of it, far finer than the baked field can hold. Where a
// ray comes near a frosted surface the height of the pile there is taken off
// the distance, so the block's outline is ragged with them, and they slide
// against what is behind them as it turns. \`n\` = the field's normal at p,
// \`pixel\` = the size of a pixel there. Returns how far the frost stands out (m).
fn rimeFringe(p: vec3f, n: vec3f, pixel: f32) -> f32 {
  let aux = auxAt(p);
  if (max(aux.x, aux.y) <= 0.06) {
    return 0.0;
  }
  return g.p.rimeFringe * FROST_TALL * crystalsAt(p, n, pixel).r;
}

// The frost has no hard outline. The crystals that stand furthest out are the
// thinnest, needles and the edges of plates, and they are glass: past the pile
// itself there is a fringe of them that thins away. How much of a pixel that
// fringe fills where a sight line passes \`clear\` metres clear of the pile at p
// (n = the field's normal there). The crystals stand along the normal, so the
// map is read at the foot of that normal, and the fringe comes out as fine
// hairs standing off the surface.
fn frostFringe(p: vec3f, n: vec3f, clear: f32, pixel: f32) -> f32 {
  let reach = 0.0022 * g.p.rimeFringe;
  if (clear >= reach) {
    return 0.0;
  }
  let aux = auxAt(p);
  if (max(aux.x, aux.y) <= 0.02) {
    return 0.0;
  }
  let cm = crystalsAt(p - n * sdf(p).w, n, 0.5 * pixel);
  let thin = 1.0 - clear / reach;
  // (Only where rime is piled: the thin frost round it has nothing standing that far out.)
  return clamp((0.35 * (1.0 - exp(-grainLayers(cm.g))) + 0.9 * cm.b) * thin * thin * smoothstep(0.15, 0.6, aux.x) * g.p.frostFuzz, 0.0, 0.9);
}

// Camera ray through air up to the ice. Tracks the closest approach so that
// silhouettes are antialiased analytically even with one sample per pixel.
fn marchAir(ro: vec3f, rd: vec3f, t0: f32, t1: f32, pixW: f32) -> AirHit {
  var t = t0;
  var bestT = t0;
  var bestK = 1e9;
  var bestN = vec3f(0.0, 1.0, 0.0);
  for (var i = 0; i < 128; i++) {
    let here = sdf(ro + rd * t);
    var d = here.w;
    let near = d < 0.0055;
    if (near) {
      d -= rimeFringe(ro + rd * t, here.xyz, pixW * t);
    }
    let k = d / (pixW * t);
    if (k < bestK) {
      bestK = k;
      bestT = t;
      bestN = here.xyz;
    }
    if (k < 0.15) {
      // If the last step landed inside the ice, walk back out to the surface.
      var dd = d;
      for (var j = 0; j < 3; j++) {
        if (dd > -0.00005) {
          break;
        }
        t += dd;
        let back = sdf(ro + rd * t);
        dd = back.w - rimeFringe(ro + rd * t, back.xyz, pixW * t);
      }
      return AirHit(t, 1.0, 0.0);
    }
    // (The lumps are not a true distance: tread more carefully among them.)
    t += max(d * select(0.92, 0.6, near), pixW * t * 0.2);
    if (t > t1) {
      break;
    }
  }
  var cov = clamp((1.0 - bestK) / 0.85, 0.0, 1.0);
  // Past the outline of frost, its fringe.
  let pixel = pixW * bestT;
  if (bestK * pixel < 0.0025 * g.p.rimeFringe) {
    cov = max(cov, frostFringe(ro + rd * bestT, bestN, max(bestK, 0.0) * pixel, pixel));
  }
  if (cov > 0.0) {
    return AirHit(bestT, cov, 1.0);
  }
  return AirHit(-1.0, 0.0, 0.0);
}

// ---------------------------------------------------------------- developing the flame

fn lum(c: vec3f) -> f32 {
  return dot(c, vec3f(0.2126, 0.7152, 0.0722));
}

// The flame is some five hundred times brighter than anything it lights. An
// exposure that shows the ice by its light burns the flame out to a white
// shape, as a camera would; the eye does not see it that way, and a print
// would be dodged. So an image of the flame is developed as it arrives at the
// film: above a knee its brightness is compressed, hue kept. That is applied to
// what arrives, not to the flame itself: a reflection of the flame in the wet
// wall of the hollow or in a fracture, a few per cent of it, is still brighter
// than anything else in the picture, and stays a brilliant glint. Those glints
// are what shows that the surfaces they sit on are uneven. The lens still
// flares by the full brightness (flameX).
fn developFlame(f: vec3f) -> vec3f {
  let x = lum(f) * exp2(g.p.exposure);
  let knee = g.p.flameKnee;
  if (x <= knee) {
    return f;
  }
  return f * (knee * pow(x / knee, g.p.flameCompress) / x);
}

// Adds an image of the flame, seen along a path that has let the share T through.
fn addFlameImage(T: vec3f, f: vec3f) {
  let full = T * f;
  let d = developFlame(full);
  flameL += d;
  flameX += lum(full - d);
}

// Ray against a capsule: xyz = outward normal, w = distance (1e9 if missed).
fn capsuleHit(ro: vec3f, rd: vec3f, pa: vec3f, pb: vec3f, ra: f32) -> vec4f {
  let ba = pb - pa;
  let oa = ro - pa;
  let baba = dot(ba, ba);
  let bard = dot(ba, rd);
  let baoa = dot(ba, oa);
  let rdoa = dot(rd, oa);
  let a = baba - bard * bard;
  var b = baba * rdoa - baoa * bard;
  var c = baba * dot(oa, oa) - baoa * baoa - ra * ra * baba;
  var h = b * b - a * c;
  if (h < 0.0 || a < 1e-12) {
    return vec4f(0.0, 0.0, 0.0, 1e9);
  }
  var t = (-b - sqrt(h)) / a;
  let y = baoa + t * bard;
  if (y <= 0.0 || y >= baba) {
    // one of the rounded ends
    let oc = select(ro - pb, oa, y <= 0.0);
    b = dot(rd, oc);
    c = dot(oc, oc) - ra * ra;
    h = b * b - c;
    if (h <= 0.0) {
      return vec4f(0.0, 0.0, 0.0, 1e9);
    }
    t = -b - sqrt(h);
  }
  if (t <= 0.0) {
    return vec4f(0.0, 0.0, 0.0, 1e9);
  }
  let p = ro + rd * t;
  let along = clamp(dot(p - pa, ba) / baba, 0.0, 1.0);
  return vec4f((p - pa - ba * along) / ra, t);
}

// ---------------------------------------------------------------- side glances

fn iceAbsorption() -> vec3f {
  return vec3f(0.30, 0.06, 0.012) * g.p.absorb;
}

// What a small mirror inside the ice shows along \`dir\`: the studio lights, if
// the line of sight gets out through the outer surface, and the flame. One
// look, no further bounces. Used for the weaker of two branches at a fracture
// and for the rims of bubbles.
struct Peek {
  stat: vec3f,
  flame: vec3f,
  xf: vec4f, // flame light scattered back by frost where the look ends, as per-zone transfer
}

fn peek(pos: vec3f, dir: vec3f, travelled: f32, liveOnly: bool) -> Peek {
  var o: Peek;
  o.stat = vec3f(0.0);
  o.flame = flameGlint(pos, dir, travelled);
  o.xf = vec4f(0.0);
  if (liveOnly) {
    return o;
  }
  let s = marchIce(pos, dir);
  let q = pos + dir * s;
  if (inCavity(q)) {
    return o;
  }
  var nn = normalize(sdf(q).xyz);
  let fine = faceNormal(q, nn);
  if (dot(dir, fine) > 0.02) {
    nn = fine;
  }
  let ci = dot(dir, nn);
  if (ci <= 0.0) {
    return o;
  }
  let through = exp(-iceAbsorption() * s);
  let Fr = fresnel(ci, 1.0 / g.p.ior);
  // Frost on the face the look ends at glows; the rest of the face lets the
  // studio in. (Of the frost, what only stands on the surface is seen as far
  // as the surface lets this look out.)
  var clear = 1.0;
  let fb = frostAt(q, nn, s, vec3f(0.0));
  if (fb.cover > 0.002) {
    let fl = frostLight(q, nn, fb, true);
    let seen = fb.film + (fb.cover - fb.film) * (1.0 - Fr);
    o.stat = through * (seen / fb.cover) * fl.stat;
    o.xf = lum(through) * (seen / fb.cover) * fl.flame;
    clear = 1.0 - seen;
  }
  if (Fr < 1.0) {
    o.stat += clear * (1.0 - Fr) * through * envRadiance(q, refract(dir, -nn, g.p.ior));
  }
  return o;
}

// ---------------------------------------------------------------- shading

// Diffuse light leaving a frosted patch of the outer surface, as radiance:
// what the frost there throws back of the light on the viewer's side of it,
// and what it lets through, scattered, of the light on the other side.
// \`n\` is the outward normal, \`fromInside\` says which side the viewer is on.
struct FrostLight {
  stat: vec3f,  // studio-lit radiance
  flame: vec4f, // flame-lit radiance as per-zone transfer
}

// \`n\` is the outward surface normal, \`fr\` the frost there.
fn frostLight(p: vec3f, n: vec3f, fr: Frost, fromInside: bool) -> FrostLight {
  // Built-up crystals are white; thin ones are glassy and bluish.
  let tint = mix(vec3f(0.70, 0.85, 1.0), vec3f(0.88, 0.94, 1.0), fr.thick);
  // (Frost is matt and the lights are broad and far: each is taken as a lamp of
  // the same power, which is a tenth of the work of adding up its whole area
  // and now that frost lies over much of the block has to be done for most of
  // the picture.)
  let outside = rigIrradianceFar(p, fr.n, g.p.frostWrap);                  // studio light landing on the frost
  let inside = rigIrradianceFar(p, -n, g.p.frostWrap) * g.p.frostThrough; // studio light that crossed the block
  let fire = zoneFrostlight(p, n, fr.film / max(fr.cover, 1e-3));         // always arrives from within
  var r: FrostLight;
  if (fromInside) {
    r.stat = tint * (fr.thru * outside + fr.refl * inside) * INV_PI;
    r.flame = fr.refl * fire * INV_PI;
  } else {
    r.stat = tint * (fr.refl * outside + fr.thru * inside) * INV_PI;
    r.flame = fr.thru * fire * INV_PI;
  }
  return r;
}

fn luma(c: vec3f) -> f32 {
  return dot(c, vec3f(0.2126, 0.7152, 0.0722));
}

struct MediumLight {
  light: vec3f,
  through: vec3f,
}

// Integrate only the ice in front of a source before adding its emission.
// The remaining stretch can then contribute through the visible part of the
// pixel if the bead partially covers it.
fn iceMedium(pos: vec3f, dir: vec3f, s: f32, dist: f32, incoming: vec3f, searchBubbles: bool, liveOnly: bool) -> MediumLight {
  var L = vec3f(0.0);
  var T = incoming;
  if (searchBubbles) {
    let bu = bubblesAlong(pos, dir, s, dist, rigAround(dir), liveOnly);
    L += T * bu.stat;
    addFlameImage(T, bu.flame);
    xfer += lum(T) * bu.glow;
    T *= bu.tr;
  }
  {
    // Even clear ice is faintly cloudy all through, and block ice is cloudier
    // towards its middle, where the last water froze and the air it held came
    // out as a mist of tiny bubbles. Such bubbles send light mostly straight
    // on, so the mist glows where it lies between a light and the eye: lit by
    // the flame, it is the soft aureole around the hollow. The core is taken as uniform over the part of
    // this stretch that lies within it, which gives its glow a closed form.
    let tc = clamp(dot(CORE_MID - pos, dir), 0.0, s);
    let near = pos + dir * tc;
    let off = near - CORE_MID;
    let cloud = clamp(0.75 + 1.6 * textureSampleLevel(noiseTex, sampRepeat, near * (13.0 / NOISE_PERIOD) + vec3f(0.21, 0.67, 0.45), 0.0).w, 0.15, 2.0);
    let sigBody = g.p.bodyHaze * cloud;
    let sigCore = g.p.coreHaze * cloud * exp(-dot(off, off) / (2.0 * CORE_SIZE * CORE_SIZE));
    let ta = max(tc - 1.25 * CORE_SIZE, 0.0);
    let tb = max(min(tc + 1.25 * CORE_SIZE, s), ta);
    let depth = sigBody * s + sigCore * (tb - ta);
    if (!liveOnly) {
      let fwd = g.p.hazeForward;
      xfer += luma(T) * (sigBody * zoneMistlight(pos, dir, s, fwd) + sigCore * zoneMistlight(pos + dir * ta, dir, tb - ta, fwd));
      L += T * depth * rigMistlight(near, dir, fwd);
    }
    T *= exp(-depth);
  }
  return MediumLight(L, T * exp(-iceAbsorption() * s));
}

// Returns the static radiance; flame light is left in \`flameL\` and \`xfer\`.
fn shade(ro: vec3f, rd: vec3f, hit: AirHit) -> vec3f {
  cameraAirDistance = hit.t;
  cameraRayCos = max(dot(rd, g.camFwd.xyz), 0.2);
  var p = ro + rd * hit.t;
  let s0 = sdfCubic(p);
  var n = normalize(s0.xyz);
  if (hit.miss > 0.5 || s0.w > 0.0) {
    p -= n * s0.w;
  }
  let geoN = n;
  let nb0 = bump(p, faceNormal(p, n), 1.0);
  if (dot(nb0, rd) < -0.02) {
    n = nb0;
  }
  dbg = n * 0.5 + 0.5;

  // Once the accumulated layers have converged only the live flame layer is
  // refreshed, and everything that feeds the other two can be skipped.
  let liveOnly = g.simAux.z > 0.5;

  // Frost hides part of the surface and glows diffusely; the rest is clear ice.
  var dist = hit.t;
  let fr = frostAt(p, geoN, dist, rd);
  var L = vec3f(0.0);
  if (fr.cover > 0.002 && !liveOnly) {
    let fl = frostLight(p, geoN, fr, false);
    // A pile of grains: the ones that stand tall catch the light, the gaps between them are dark.
    // (Gently: seen from here the pile is many grains deep, and reads as a soft speckle.)
    let relief = clamp(1.0 + g.p.frostGrain * (fr.tall - 1.0), 0.3, 1.8);
    L += relief * fl.stat;
    xfer += relief * fl.flame;
    // Sparkle: here and there a crystal face mirrors a studio light at the eye.
    let facet = crystalFacet(p, geoN);
    if (facet.w > 0.0 && dot(facet.xyz, rd) < 0.0) {
      // (Hoar glints; rime, whose grains are too rough, hardly does.)
      L += fr.cover * (g.p.sparkle * facet.w * (0.15 + 1.6 * fr.hoar)) * fresnel(dot(-rd, facet.xyz), g.p.ior) * envRadiance(p, reflect(rd, facet.xyz));
    }
  }
  if (g.p.debugView > 5.5 && g.p.debugView < 6.5) {
    dbg = vec3f(fr.cover, fr.refl, fr.thru);
  } else if (g.p.debugView > 6.5 && g.p.debugView < 7.5) {
    dbg = auxAt(p).xyw;
  } else if (g.p.debugView > 7.5) {
    // How far the first hit sits from the true surface: red = inside the ice,
    // green = outside, full scale 5 mm. Should be black.
    dbg = vec3f(max(-s0.w, 0.0), max(s0.w, 0.0), 0.0) * 200.0;
  }
  let clear = 1.0 - fr.cover;

  let cosi = max(dot(-rd, n), 0.0);
  let F = fresnel(cosi, g.p.ior);
  L += clear * F * envRadiance(p, reflect(rd, n));
  var T = vec3f(clear * (1.0 - F));
  if (cosi < 1e-3 || clear < 0.002) {
    return L;
  }

  var dir = refract(rd, n, 1.0 / g.p.ior);
  var pos = p - n * PUSH;
  // While the camera moves, deep reflections and far haze are cut short to keep
  // the motion smooth; the full depth returns as soon as it rests.
  let moving = g.jitter.w > 0.5;
  let bounces = select(i32(g.p.maxBounces), min(i32(g.p.maxBounces), 4), moving);
  let crackDepth = select(4, 2, moving);
  // What is left of the light after a faint reflection is not followed further.
  // While the camera moves that is anything under a twentieth: all that could
  // still show in it is the flame, and that is looked for without a march.
  let faint = select(0.003, 0.05, moving);
  var used = 0.0;

  // How often the line of sight has been turned so far, by a wall or by a
  // fracture that mirrored it. What lies along it is drawn in less detail the
  // more often that is; a fracture it merely passes through does not count: the
  // ice beyond it is seen as directly as the ice in front of it.
  var turns = 0;
  for (var b = 0; b < bounces; b++) {
    used += 1.0;
    var s = marchIce(pos, dir);
    // A crack may lie across this stretch of ice before the wall does. (Looked
    // for only in the first few stretches: deeper reflections are too faint to
    // show what they cross.)
    var ck: CrackHit;
    ck.t = 1e9;
    if (b < crackDepth && g.p.showCracks > 0.5) {
      ck = crackHit(pos, dir, 0.002, s, dist);
    }
    let onCrack = ck.t < s;
    if (onCrack) {
      s = ck.t;
    }
    // A sparkler's upper paper is frozen into the solid ice along its full length.
    var paper = vec4f(0.0, 0.0, 0.0, 1e9);
    if (HAS_EMBEDDED_PAPER) {
      paper = wickHit(pos, dir);
      s = min(s, paper.w);
    }
    let onPaper = HAS_EMBEDDED_PAPER && paper.w <= s;
    let quick = moving || liveOnly;
    let searchBubbles = turns < select(2, 1, quick) && b < select(4, 3, quick) && g.p.showBubbles > 0.5;
    if (!HAS_CAVITY) {
      if (!liveOnly && g.aperture.z > 0.5 && !burnTipRay) {
        let tip = rayBox(pos, dir, vec3f(-0.0045, -0.017, -0.0045), vec3f(0.0045, 0.006, 0.0045));
        burnTipRay = max(0.0, tip.x) <= min(s, tip.y);
      }
      let source = sampleIceSource(pos, dir, s, dist);
      if (source.cover > 0.0 || any(source.light > vec3f(0.0))) {
        let front = iceMedium(pos, dir, source.depth, dist, T, searchBubbles, liveOnly);
        L += front.light;
        addFlameImage(front.through, source.light);
        T = front.through * (1.0 - source.cover);
        if (max3(T) < 1e-5) { break; }
        pos += dir * source.depth;
        dist += source.depth;
        s -= source.depth;
      }
    }
    let medium = iceMedium(pos, dir, s, dist, T, searchBubbles, liveOnly);
    L += medium.light;
    T = medium.through;
    pos += dir * s;
    dist += s;

    if (onPaper) {
      L += sourceSurface(pos, paper.xyz, T, liveOnly);
      break;
    }

    if (onCrack) {
      let cn = faceForward(ck.n, dir, ck.n); // faces the incoming ray
      let cosn = max(dot(-dir, cn), 0.06);
      // How much of this pixel looks at the film of air, and how much at the
      // rim where the film ends. Measured along \`inward\`, the direction in the
      // sheet that leads away from its outline, the pixel covers 2a of the
      // sheet; the rim, a wall g.p.crackRim high, is seen across a band 2b.
      var film = 1.0;
      var rim = 0.0;
      var inward = vec3f(0.0);
      let pix = dist * g.camFwd.w;
      let rimHigh = 0.001 * g.p.crackRim;
      if (ck.edge < (0.5 * pix + 0.5 * rimHigh) / cosn) {
        inward = crackInward(ck);
        let dm = dot(dir, inward);
        let a = 0.5 * pix * sqrt(1.0 + dm * dm / (cosn * cosn));
        let b = 0.5 * rimHigh * abs(dm) / cosn;
        rim = clamp((min(ck.edge + a, b) - max(ck.edge - a, -b)) / (2.0 * a), 0.0, 1.0);
        film = max(clamp((ck.edge + a) / (2.0 * a), 0.0, 1.0) - 0.5 * rim, 0.0);
      }
      if (rim > 0.002) {
        // The rim stands square to the sheet, ice on one side and the gap's
        // air on the other: a thread of mirror following the outline, jagged
        // at the scale the crack advanced by. Like a hair it shows the flame
        // as a highlight along the stretches that lie the right way, and the
        // broad studio lights more evenly.
        if (!liveOnly) {
          let cell = vec2i(floor(ck.uv * crackSheets[ck.sheet].tile.z));
          let jag = hash3(vec3i(cell.x, ck.sheet + 211, cell.y)).xy - 0.5;
          let along = normalize(cross(cn, inward) + inward * (0.7 * jag.x) + cn * (0.4 * jag.y));
          let k = rim * g.p.crackRimGain;
          L += T * k * g.p.crackRimStudio * rigThread(pos, along, dir, 0.3);
          xfer += lum(T) * k * zoneThread(pos, along, dir, 0.07);
        }
        T *= 1.0 - rim;
      }
      // The film itself, over the share of the remaining view that it covers.
      let R = airGapReflectance(dot(-dir, cn), g.p.crackGap) * (g.p.crackStrength * clamp(film / max(1.0 - rim, 1e-3), 0.0, 1.0));
      let mirror = reflect(dir, cn);
      if (R.g > 0.5) {
        // Seen more obliquely than the critical angle: a mirror. The little
        // that passes through is only glanced at.
        let pk = peek(pos + dir * 0.0006, dir, dist, liveOnly || max3(1.0 - R) < 0.02);
        L += T * (1.0 - R) * pk.stat;
        addFlameImage(T * (1.0 - R), pk.flame);
        xfer += lum(T * (1.0 - R)) * pk.xf;
        T *= R;
        dir = mirror;
        pos += cn * 0.0004;
        turns++;
      } else {
        // Mostly see-through: carry on, with a faint reflection. Where it is
        // faintest, only the flame is bright enough to show in it, and only
        // the flame is looked for: an even sheen over the whole sheet, which is
        // what any estimate of "the light around" would add, is exactly what
        // makes a crack read as a pane of glass.
        let pk = peek(pos + cn * 0.0004, mirror, dist, liveOnly || R.g < 0.25);
        L += T * R * pk.stat;
        addFlameImage(T * R, pk.flame);
        xfer += lum(T * R) * pk.xf;
        T *= 1.0 - R;
        pos += dir * 0.0006;
      }
      if (max3(T) < faint) {
        if (moving && max3(T) >= 0.003) {
          addFlameImage(T, flameGlint(pos, dir, dist));
        }
        break;
      }
      continue;
    }

    let geo = normalize(sdf(pos).xyz);
    var nn = geo;
    let cav = inCavity(pos);
    var nnb = nn;
    if (cav) {
      nnb = wetWallNormal(pos, nn);
    } else {
      nnb = bump(pos, faceNormal(pos, nn), 1.0);
    }
    if (dot(nnb, dir) > 0.02) {
      nn = nnb;
    }
    let ci = dot(dir, nn);
    if (ci <= 0.0) {
      // Numerically inconsistent normal (thin sliver): step past it.
      pos += dir * 0.002;
      continue;
    }
    let Fr = fresnel(ci, 1.0 / g.p.ior);

    if (cav) {
      // The melting wall is not an optically perfect surface: the unsettled
      // film of water on it scatters a little of the flame light that crosses
      // it, so the hollow itself glows faintly. (Not the still pool.)
      let pool = geo.y > 0.8 && pos.y < POOL_Y + 0.005;
      if (!liveOnly && !pool && g.p.wallScatter > 0.0) {
        xfer += luma(T) * (g.p.wallScatter * INV_PI) * zoneWallIrradiance(pos, geo);
      }
      if (Fr > 0.5) {
        // Near or beyond the critical angle the hollow is a mirror.
        T *= Fr;
        dir = reflect(dir, nn);
        pos -= nn * PUSH;
      } else {
        // Into the hollow. Its wall is wet, so from inside it reflects like
        // water: weakly when met squarely, like a mirror at a glancing angle
        // (the meltwater pool seen from just above, most of all).
        T *= 1.0 - Fr;
        var d2 = refract(dir, -nn, g.p.ior);
        var q = pos + nn * PUSH;
        for (var hop = 0; hop < 3; hop++) {
          var tc = marchCavity(q, d2);
          let wk = wickHit(q, d2);
          if (wk.w < tc) {
            tc = wk.w;
          }
          let fl = flameSegment(q, d2, tc);
          addFlameImage(T, fl.rgb);
          T *= fl.a;
          if (wk.w <= tc) {
            L += sourceSurface(q + d2 * tc, wk.xyz, T, liveOnly);
            T = vec3f(0.0);
            break;
          }
          q += d2 * tc;
          dist += tc;
          var nc = normalize(sdf(q).xyz);
          if (!liveOnly && g.p.wallScatter > 0.0 && !(nc.y > 0.8 && q.y < POOL_Y + 0.005)) {
            xfer += luma(T) * (g.p.wallScatter * INV_PI) * zoneWallIrradiance(q, nc);
          }
          let ncb = wetWallNormal(q, nc);
          if (dot(ncb, d2) < -0.02) {
            nc = ncb;
          }
          nc = faceForward(nc, d2, nc);
          let Fw = fresnel(dot(-d2, nc), g.p.ior);
          let mirror = reflect(d2, nc);
          if (Fw > 0.5 && hop < 2) {
            // Glancing: stay in the hollow and see what the wet surface mirrors.
            T *= Fw;
            d2 = mirror;
            q += nc * PUSH;
            continue;
          }
          // The weaker part: the flame mirrored in the wet wall. On a wall
          // this uneven it is what the hollow is lit up with.
          if (Fw > 0.004) {
            let q2 = q + nc * PUSH;
            addFlameImage(T * Fw, flameSegment(q2, mirror, min(marchCavity(q2, mirror), wickHit(q2, mirror).w)).rgb);
          }
          T *= 1.0 - Fw;
          dir = refract(d2, nc, 1.0 / g.p.ior);
          pos = q - nc * PUSH;
          break;
        }
      }
    } else {
      // Outer wall seen from within. Frost there scatters instead of mirroring.
      let fb = frostAt(pos, geo, dist, vec3f(0.0));
      if (fb.cover > 0.002) {
        // (What only stands on the surface is seen from in here as far as the
        // surface lets this line of sight out: not at all where it mirrors.)
        let seen = fb.film + (fb.cover - fb.film) * (1.0 - Fr);
        if (!liveOnly) {
          let fl = frostLight(pos, geo, fb, true);
          // (Grainy from this side too: it is the same pile.)
          let grainy = clamp(1.0 + g.p.frostGrain * (fb.tall - 1.0), 0.3, 1.8) * seen / fb.cover;
          L += T * grainy * fl.stat;
          xfer += luma(T) * grainy * fl.flame;
        }
        T *= 1.0 - seen;
      }
      if (Fr < 1.0) {
        L += T * (1.0 - Fr) * envRadiance(pos, refract(dir, -nn, g.p.ior));
      }
      T *= Fr;
      dir = reflect(dir, nn);
      pos -= nn * PUSH;
    }
    turns++;
    if (max3(T) < faint) {
      if (moving && max3(T) >= 0.003) {
        addFlameImage(T, flameGlint(pos, dir, dist));
      }
      break;
    }
  }

  if (g.p.debugView > 1.5 && g.p.debugView < 2.5) {
    dbg = vec3f(used / max(g.p.maxBounces, 1.0));
  } else if (g.p.debugView > 2.5 && g.p.debugView < 3.5) {
    dbg = vec3f(F);
  } else if (g.p.debugView > 3.5 && g.p.debugView < 4.5) {
    dbg = T;
  }
  return L;
}

// Debug: the baked light on the vertical plane through the flame, zones 0-2 as
// red, green, blue. \`around\` = the light that has gone round (white = as much
// as arrives directly 7 cm from a zone); otherwise how much arrives directly.
fn lightSlice(fc: vec2f, around: bool) -> vec3f {
  let uv = vec2f(fc.x * g.res.z, 1.0 - fc.y * g.res.w);
  let span = g.bmax.y - g.bmin.y;
  let z = (0.5 - uv.x) * span * g.res.x / g.res.y;
  let p = vec3f(0.0, mix(g.bmin.y, g.bmax.y, uv.y), z);
  if (abs(z) > g.bmax.z) {
    return vec3f(0.0);
  }
  let v = select(zoneReach(p).rgb * 0.5, zoneAround(p).rgb * 0.005, around);
  return v * 0.02 * select(0.25, 1.0, sdf(p).w < 0.0);
}

// Debug: vertical slice through the middle of the simulation volume.
// red = glowing soot, green = mixture fraction, blue = reaction shell.
fn simSlice(fc: vec2f) -> vec3f {
  let h = g.res.y * 0.9;
  let w = h * g.simRes.x / g.simRes.y;
  let uv = vec2f((fc.x - 0.5 * (g.res.x - w)) / w, 1.0 - (fc.y - 0.05 * g.res.y) / h);
  if (any(uv < vec2f(0.0)) || any(uv > vec2f(1.0))) {
    return vec3f(0.0);
  }
  let s = textureSampleLevel(flameTex, sampClamp, vec3f(uv, 0.5), 0.0);
  let wall = step(sdf(g.simMin.xyz + vec3f(uv, 0.5) * g.simRes.xyz * g.simMin.w).w, 0.0);
  // red = soot inside the flame sheet (dimmed by heat loss), green = mixture
  // fraction (full scale at three times stoichiometric), blue = reaction sheet.
  return vec3f(s.y * sootEdge(s.x) * (1.0 - s.w), min(s.x / (3.0 * g.p.zStoich), 1.0) * 0.7, min(blueShell(s.x, s.z) * 40.0, 1.0)) + wall * 0.08;
}

// Debug: the baked ice field on the plane x = 0.05, seen from +X (front on the
// left). Bright = ice, stripes every 5 mm of distance, tint = gradient direction.
fn sdfSlice(fc: vec2f) -> vec3f {
  let uv = vec2f(fc.x * g.res.z, 1.0 - fc.y * g.res.w);
  let span = g.bmax.y - g.bmin.y;
  let z = (0.5 - uv.x) * span * g.res.x / g.res.y;
  let y = mix(g.bmin.y, g.bmax.y, uv.y);
  let p = vec3f(0.05, y, z);
  if (abs(z) > g.bmax.z) {
    return vec3f(0.0);
  }
  let s = sdf(p);
  let stripe = 0.75 + 0.25 * step(0.5, fract(abs(s.w) * 200.0));
  let body = select(vec3f(0.12), vec3f(0.55), s.w < 0.0);
  return body * stripe + 0.25 * (s.xyz * 0.5 + 0.5);
}

struct FragOut {
  @location(0) stat: vec4f,
  @location(1) flame: vec4f,
  @location(2) xfer: vec4f,
}

// What does not change within a frame is worked out at the three corners of
// the picture and handed to every pixel as it is: the studio's light on each
// of the block's faces (see rigAround).
struct Corner {
  @builtin(position) pos: vec4f,
  @location(0) @interpolate(flat) face0: vec3f,
  @location(1) @interpolate(flat) face1: vec3f,
  @location(2) @interpolate(flat) face2: vec3f,
  @location(3) @interpolate(flat) face3: vec3f,
  @location(4) @interpolate(flat) face4: vec3f,
  @location(5) @interpolate(flat) face5: vec3f,
}

@vertex
fn vs(@builtin(vertex_index) i: u32) -> Corner {
  let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  rigSetup();
  var o: Corner;
  o.pos = vec4f(p * 2.0 - 1.0, 0.0, 1.0);
  o.face0 = rigFace(vec3f(1.0, 0.0, 0.0));
  o.face1 = rigFace(vec3f(-1.0, 0.0, 0.0));
  o.face2 = rigFace(vec3f(0.0, 1.0, 0.0));
  o.face3 = rigFace(vec3f(0.0, -1.0, 0.0));
  o.face4 = rigFace(vec3f(0.0, 0.0, 1.0));
  o.face5 = rigFace(vec3f(0.0, 0.0, -1.0));
  return o;
}

@fragment
fn fs(corner: Corner) -> FragOut {
  let fc = corner.pos;
  rigSetup();
  rigFaces = array<vec3f, 6>(corner.face0, corner.face1, corner.face2, corner.face3, corner.face4, corner.face5);
  let px = fc.xy + g.jitter.xy;
  let ndc = vec2f(px.x * g.res.z * 2.0 - 1.0, 1.0 - px.y * g.res.w * 2.0);
  // A real lens, not a pinhole: each sample's ray starts somewhere on the
  // aperture and heads for the point the pixel sees in the plane of focus, so
  // whatever lies nearer or farther spreads into a disc as samples accumulate.
  let pin = g.camFwd.xyz + ndc.x * g.camRight.xyz + ndc.y * g.camUp.xyz;
  let ro = g.camPos.xyz + g.lens.xyz;
  let rd = normalize(pin * g.lens.w - g.lens.xyz);

  let prevF = textureLoad(prevFlame, vec2i(fc.xy), 0);
  if (g.simAux.z > 0.5 && g.aperture.y < 0.5) {
    // Only the flame layer is being redrawn. Most pixels never show the flame
    // or a mirror image of it: those are left alone.
    var seen = prevF.a;
    let lim = vec2i(g.res.xy) - vec2i(1);
    for (var i = 0; i < 8; i++) {
      let a = f32(i) * 0.785398;
      let o = vec2i(round(vec2f(cos(a), sin(a)) * select(7.0, 4.0, (i & 1) == 1)));
      seen = max(seen, textureLoad(prevFlame, clamp(vec2i(fc.xy) + o, vec2i(0), lim), 0).a);
    }
    if (seen <= 0.0) {
      var idle: FragOut;
      idle.stat = vec4f(0.0);
      idle.flame = vec4f(0.0);
      idle.xfer = vec4f(0.0);
      return idle;
    }
  }

  var mid = vec4f(0.0);
  for (var k = 0; k < 4; k++) {
    zoneNow[k] = loadZone(k);
    let bright = dot(zoneNow[k].col, vec3f(0.2126, 0.7152, 0.0722)) + 1e-6;
    mid += vec4f(zoneNow[k].pos * bright, bright);
  }
  flameMid = mid.xyz / mid.w;
  var col = vec3f(0.0);
  dbg = vec3f(0.0);
  flameL = vec3f(0.0);
  flameX = 0.0;
  xfer = vec4f(0.0);
  stepJitter = ign(fc.xy + 5.588238 * (g.camRight.w % 64.0));

  let tb = rayBox(ro, rd, g.bmin.xyz, g.bmax.xyz);
  if (tb.x < tb.y && tb.y > 0.0) {
    let hit = marchAir(ro, rd, max(tb.x, 0.0) + 1e-4, tb.y, g.camFwd.w);
    if (hit.t > 0.0) {
      col = shade(ro, rd, hit) * hit.cov;
      flameL *= hit.cov;
      flameX *= hit.cov;
      xfer *= hit.cov;
      dbg *= hit.cov;
    }
  }
  if (g.p.debugView > 4.5 && g.p.debugView < 5.5) {
    col = simSlice(fc.xy);
    flameL = vec3f(0.0);
    xfer = vec4f(0.0);
  } else if (g.p.debugView > 9.5) {
    col = lightSlice(fc.xy, g.p.debugView > 10.5);
    flameL = vec3f(0.0);
    xfer = vec4f(0.0);
  } else if (g.p.debugView > 8.5) {
    col = sdfSlice(fc.xy);
    flameL = vec3f(0.0);
    xfer = vec4f(0.0);
  } else if (g.p.debugView > 0.5) {
    col = dbg;
    flameL = vec3f(0.0);
    xfer = vec4f(0.0);
  }
  col = clamp(col, vec3f(0.0), vec3f(4000.0));
  flameL = clamp(flameL, vec3f(0.0), vec3f(4000.0));

  xfer = clamp(xfer, vec4f(0.0), vec4f(1e6));

  let prevS = textureLoad(prevStatic, vec2i(fc.xy), 0).rgb;
  let prevX = textureLoad(prevXfer, vec2i(fc.xy), 0);
  let baseWeight = 1.0 / (g.camUp.w + 1.0);
  let k = select(baseWeight, max(baseWeight, 0.26), burnTipRay);
  var out: FragOut;
  out.stat = vec4f(mix(prevS, col, k), 1.0);
  // rgb = the developed images of the flame, a = what developing took out of
  // them. A pixel that has once shown the flame keeps a trace in a, which is
  // how the pass that redraws only the flame knows where to work.
  flameX = min(flameX, 4000.0);
  var flameOut = mix(prevF, vec4f(flameL, flameX), g.simAux.y);
  let shown = lum(flameL) * exp2(g.p.exposure) > 2e-4;
  if (sourcePath || shown || (prevF.a > 0.0 && g.jitter.w < 0.5)) {
    flameOut.a = max(flameOut.a, 1e-4);
  }
  out.flame = flameOut;
  out.xfer = mix(prevX, xfer, k);
  return out;
}
`,ie=`// Scene-referred HDR -> display-referred. AgX keeps the hue of very bright
// saturated light (the flame) instead of skewing it the way per-channel curves do.

#include "globals"
#include "fullscreen"

@group(0) @binding(1) var hdrTex: texture_2d<f32>;
@group(0) @binding(2) var glareTex: texture_2d<f32>;
@group(0) @binding(3) var samp: sampler;

// AgX, minimal formulation after Benjamin Wrensch (MIT), based on Troy Sobotka's AgX.
const AGX_IN: mat3x3f = mat3x3f(
  0.842479062253094, 0.0423282422610123, 0.0423756549057051,
  0.0784335999999992, 0.878468636469772, 0.0784336,
  0.0792237451477643, 0.0791661274605434, 0.879142973793104);
const AGX_OUT: mat3x3f = mat3x3f(
  1.19687900512017, -0.0528968517574562, -0.0529716355144438,
  -0.0980208811401368, 1.15190312990417, -0.0980434501171241,
  -0.0989611768448433, -0.0989796501756231, 1.15107367264116);
const AGX_MIN_EV: f32 = -12.47393;
const AGX_MAX_EV: f32 = 4.026069;

fn agxCurve(x: vec3f) -> vec3f {
  let x2 = x * x;
  let x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
}

fn agx(c: vec3f) -> vec3f {
  var v = AGX_IN * max(c, vec3f(0.0));
  v = clamp(log2(max(v, vec3f(1e-10))), vec3f(AGX_MIN_EV), vec3f(AGX_MAX_EV));
  v = (v - AGX_MIN_EV) / (AGX_MAX_EV - AGX_MIN_EV);
  v = clamp(agxCurve(v), vec3f(0.0), vec3f(1.0));

  // Look: contrast (power) and saturation, applied in the encoded space.
  v = pow(v, vec3f(g.p.contrast));
  let luma = dot(v, vec3f(0.2126, 0.7152, 0.0722));
  v = luma + g.p.saturation * (v - luma);

  // Outset back to display primaries. The result is display-encoded (2.2).
  return clamp(AGX_OUT * v, vec3f(0.0), vec3f(1.0));
}

@fragment
fn fs(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let c = textureLoad(hdrTex, vec2i(fc.xy), 0).rgb;
  if (g.p.debugView > 0.5) {
    return vec4f(c, 1.0);
  }
  // The glare image is half size; a 3x3 tent keeps its enlargement smooth.
  let uv = fc.xy * g.res.zw;
  let t = g.res.zw * 2.0;
  var glare = textureSampleLevel(glareTex, samp, uv, 0.0).rgb * 4.0;
  glare += (textureSampleLevel(glareTex, samp, uv + vec2f(t.x, 0.0), 0.0).rgb + textureSampleLevel(glareTex, samp, uv - vec2f(t.x, 0.0), 0.0).rgb
    + textureSampleLevel(glareTex, samp, uv + vec2f(0.0, t.y), 0.0).rgb + textureSampleLevel(glareTex, samp, uv - vec2f(0.0, t.y), 0.0).rgb) * 2.0;
  glare += textureSampleLevel(glareTex, samp, uv + t, 0.0).rgb + textureSampleLevel(glareTex, samp, uv - t, 0.0).rgb
    + textureSampleLevel(glareTex, samp, uv + vec2f(t.x, -t.y), 0.0).rgb + textureSampleLevel(glareTex, samp, uv + vec2f(-t.x, t.y), 0.0).rgb;
  glare *= 1.0 / 16.0;
  // Energy is redistributed, not added: the lens takes this share of the light
  // out of the sharp image and spreads it.
  let lit = mix(c, glare, g.p.glare);
  return vec4f(agx(lit * exp2(g.p.exposure)), 1.0);
}
`,ae=`// Display pass: resample the internal-resolution image to the canvas and dither
// to 8 bits. Dithering matters here: most of the frame is a near-black gradient.

#include "fullscreen"

struct FinalU {
  src: vec4f,  // w, h, 1/w, 1/h of the source image
  dst: vec4f,  // w, h, 1/w, 1/h of the canvas
  misc: vec4f, // x = frame index, y = 1 when the image is being resampled, z = grain strength
}

@group(0) @binding(0) var<uniform> u: FinalU;
@group(0) @binding(1) var srcTex: texture_2d<f32>;
@group(0) @binding(2) var samp: sampler;

fn tap(uv: vec2f) -> vec3f {
  return textureSampleLevel(srcTex, samp, uv, 0.0).rgb;
}

// Catmull-Rom in 9 bilinear taps.
fn catmullRom(uv: vec2f) -> vec3f {
  let pos = uv * u.src.xy;
  let p1 = floor(pos - 0.5) + 0.5;
  let f = pos - p1;
  let w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  let w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  let w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  let w3 = f * f * (-0.5 + 0.5 * f);
  let w12 = w1 + w2;
  let t0 = (p1 - 1.0) * u.src.zw;
  let t3 = (p1 + 2.0) * u.src.zw;
  let t12 = (p1 + w2 / w12) * u.src.zw;
  var c = vec3f(0.0);
  c += tap(vec2f(t0.x, t0.y)) * w0.x * w0.y;
  c += tap(vec2f(t12.x, t0.y)) * w12.x * w0.y;
  c += tap(vec2f(t3.x, t0.y)) * w3.x * w0.y;
  c += tap(vec2f(t0.x, t12.y)) * w0.x * w12.y;
  c += tap(vec2f(t12.x, t12.y)) * w12.x * w12.y;
  c += tap(vec2f(t3.x, t12.y)) * w3.x * w12.y;
  c += tap(vec2f(t0.x, t3.y)) * w0.x * w3.y;
  c += tap(vec2f(t12.x, t3.y)) * w12.x * w3.y;
  c += tap(vec2f(t3.x, t3.y)) * w3.x * w3.y;
  return c;
}

fn hash21(p: vec2f) -> f32 {
  var p3 = fract(vec3f(p.x, p.y, p.x) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

@fragment
fn fs(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let uv = fc.xy * u.dst.zw;
  var c: vec3f;
  if (u.misc.y > 0.5) {
    c = catmullRom(uv);
  } else {
    c = tap(uv);
  }
  // Film grain: luminance noise, strongest in the mid-tones, absent from pure
  // black so the background stays clean.
  let luma = dot(c, vec3f(0.2126, 0.7152, 0.0722));
  let grainPos = floor(fc.xy / 1.5);
  let grain = hash21(grainPos + u.misc.x * 7.31) + hash21(grainPos * 1.91 + 3.7 + u.misc.x * 3.17) - 1.0;
  c += grain * u.misc.z * (0.35 + 2.6 * luma * (1.0 - luma)) * smoothstep(0.0, 0.02, luma);

  // Triangular-PDF dither, +-1 LSB.
  let n = hash21(fc.xy + u.misc.x * 1.618) + hash21(fc.xy * 1.37 + 17.0 + u.misc.x * 2.71) - 1.0;
  // Leave exact black alone, so the background stays truly black.
  c += n / 255.0 * smoothstep(0.0, 0.5 / 255.0, max(c.r, max(c.g, c.b)));
  return vec4f(clamp(c, vec3f(0.0), vec3f(1.0)), 1.0);
}
`,oe=`// Adds the layers of the camera pass into one filterable HDR image. This is
// where the light groups come together: the accumulated per-zone transfer is
// multiplied by what each flame zone is emitting right now.

#include "fullscreen"

@group(0) @binding(0) var staticTex: texture_2d<f32>;
@group(0) @binding(1) var flameTex: texture_2d<f32>;
@group(0) @binding(2) var xferTex: texture_2d<f32>;
@group(0) @binding(3) var<storage, read> zones: array<i32, 32>;

fn zoneColour(k: i32) -> vec3f {
  let o = k * 8;
  return vec3f(f32(zones[o]), f32(zones[o + 1]), f32(zones[o + 2])) * 1e-9;
}

@fragment
fn fs(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let p = vec2i(fc.xy);
  let w = textureLoad(xferTex, p, 0);
  let glow = zoneColour(0) * w.x + zoneColour(1) * w.y + zoneColour(2) * w.z + zoneColour(3) * w.w;
  // rgb = the picture; a = the brightness that developing the flame took out of
  // its images, which the lens glare still has to account for.
  let flame = textureLoad(flameTex, p, 0);
  return vec4f(textureLoad(staticTex, p, 0).rgb + flame.rgb + glow, flame.a);
}
`,se=`// Lens glare. Light scattered inside a real lens spreads every bright point
// into a soft halo with a very long tail. The image is repeatedly halved and
// then built back up, so the halo is the sum of blurs at every scale.

#include "fullscreen"

struct BloomU {
  texel: vec4f, // xy = 1/size of the texture being read, zw = 1/size of the target
  misc: vec4f,  // x = how much of the wider blur carries into the next level up
}

@group(0) @binding(0) var<uniform> u: BloomU;
@group(0) @binding(1) var texA: texture_2d<f32>;
@group(0) @binding(2) var texB: texture_2d<f32>;
@group(0) @binding(3) var samp: sampler;

// The picture's alpha carries flame brightness that was taken out of the image
// when it was developed (see developFlame in the trace shader); the lens
// flares by it all the same. Levels of the pyramid are written with alpha 0.
const FLARE_TINT: vec3f = vec3f(1.48, 0.92, 0.41);

fn tap(uv: vec2f) -> vec3f {
  let t = textureSampleLevel(texA, samp, uv, 0.0);
  return t.rgb + FLARE_TINT * t.a;
}

// Halve the image: 13 taps, wide enough not to shimmer (Jimenez 2014).
@fragment
fn fs_down(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let uv = fc.xy * u.texel.zw;
  let t = u.texel.xy;
  let a = tap(uv + t * vec2f(-2.0, -2.0));
  let b = tap(uv + t * vec2f(0.0, -2.0));
  let c = tap(uv + t * vec2f(2.0, -2.0));
  let d = tap(uv + t * vec2f(-2.0, 0.0));
  let e = tap(uv);
  let f = tap(uv + t * vec2f(2.0, 0.0));
  let gg = tap(uv + t * vec2f(-2.0, 2.0));
  let h = tap(uv + t * vec2f(0.0, 2.0));
  let i = tap(uv + t * vec2f(2.0, 2.0));
  let j = tap(uv + t * vec2f(-1.0, -1.0));
  let k = tap(uv + t * vec2f(1.0, -1.0));
  let l = tap(uv + t * vec2f(-1.0, 1.0));
  let m = tap(uv + t * vec2f(1.0, 1.0));
  let sum = e * 0.125 + (a + c + gg + i) * 0.03125 + (b + d + f + h) * 0.0625 + (j + k + l + m) * 0.125;
  return vec4f(sum, 0.0);
}

// Build back up: blur the smaller level with a 3x3 tent and blend it into the
// level of this size (texB).
@fragment
fn fs_up(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let uv = fc.xy * u.texel.zw;
  let t = u.texel.xy;
  var wide = tap(uv) * 4.0;
  wide += (tap(uv + vec2f(t.x, 0.0)) + tap(uv - vec2f(t.x, 0.0)) + tap(uv + vec2f(0.0, t.y)) + tap(uv - vec2f(0.0, t.y))) * 2.0;
  wide += tap(uv + t) + tap(uv - t) + tap(uv + vec2f(t.x, -t.y)) + tap(uv + vec2f(-t.x, t.y));
  wide *= 1.0 / 16.0;
  let here = textureSampleLevel(texB, samp, uv, 0.0).rgb;
  return vec4f(mix(here, wide, u.misc.x), 0.0);
}
`,ce=`// Shared by the simulation and the renderer.
//
// The flame is described by a mixture fraction Z (1 = pure fuel vapour, 0 = air).
// Chemistry is assumed fast, so the temperature the gas would reach is a
// function of Z alone and peaks on the stoichiometric surface: the thin shell
// where fuel meets oxygen. A second scalar, the heat-loss fraction, lowers it
// where glowing soot has radiated energy away.
//
// Scalar texture: x = Z, y = soot, z = |grad Z|^2 (cell units), w = heat loss.

fn flameTempAdiabatic(Z: f32) -> f32 {
  let zst = g.p.zStoich;
  if (Z <= zst) {
    // Lean side: combustion products diluted with air.
    return mix(g.p.tAmbient, g.p.tFlame, clamp(Z / zst, 0.0, 1.0));
  }
  // Rich side: products mixed with fuel vapour, which leaves the source warm.
  return mix(g.p.tFlame, g.p.tFuel, clamp((Z - zst) / (1.0 - zst), 0.0, 1.0));
}

fn flameTemp(Z: f32, loss: f32) -> f32 {
  return g.p.tAmbient + (flameTempAdiabatic(Z) - g.p.tAmbient) * (1.0 - loss);
}

// Soot only exists on the fuel side of the flame sheet; it burns out as it
// crosses. This is what gives a flame its sharp luminous edge. Z varies
// smoothly, so a steep function of it stays crisp below the grid spacing.
fn sootEdge(Z: f32) -> f32 {
  let zst = g.p.zStoich;
  return smoothstep(zst * (1.0 - g.p.edgeWidth), zst * (1.0 + g.p.edgeWidth), Z);
}

// Blue chemiluminescence of the reaction sheet itself. It scales with how fast
// fuel and air are meeting (the squared gradient of Z), so it shows where the
// sheet is strained: the cup at the base of the flame.
fn blueShell(Z: f32, grad2: f32) -> f32 {
  let x = (Z - g.p.zStoich) / (g.p.zStoich * g.p.sheetWidth);
  // Below a small threshold the reaction is too gentle to see (no blue haze
  // trailing above the tip).
  return exp(-x * x) * max(grad2 - 3e-4, 0.0);
}

// What a parcel of the flame glows with, apart from the colour of soot at its
// temperature: x = temperature of the soot (K), y = how much soot is glowing,
// z = blue of the reaction sheet.
//
// A small flame is not a uniform blob of light. Just above its source the core
// is fuel vapour that has not met air yet: it is being cracked, which takes
// heat, and it has not had time to form soot, so the flame is dark there and
// one sees through it. Soot is hottest, and glows brightest, just inside the
// sheet where it burns out: the bright rim.
fn flameGlow(s: vec4f) -> vec3f {
  let zst = g.p.zStoich;
  let rich = smoothstep(1.5 * zst, 3.3 * zst, s.x);
  let temp = flameTemp(s.x, s.w) - g.p.coreCool * rich;
  let x = (s.x - 1.3 * zst) / (0.45 * zst);
  let shell = 1.0 + g.p.shellGlow * exp(-x * x);
  let soot = max(s.y, 0.0) * sootEdge(s.x) * (1.0 - g.p.coreDark * rich) * shell;
  return vec3f(temp, soot, blueShell(s.x, max(s.z, 0.0)));
}

// The fuel source: a short vertical line, like a wick without the wick.
// 1 on the line, falling to 0 at burnerRadius from it.
fn wickWeight(pw: vec3f) -> f32 {
  let y0 = g.p.burnerY;
  let q = pw - vec3f(0.0, clamp(pw.y, y0, y0 + g.p.wickLength), 0.0);
  return 1.0 - smoothstep(0.5, 1.0, length(q) / g.p.burnerRadius);
}

// Rate at which fresh fuel vapour appears at pw, as volume per volume per
// second. The constants are the volume integral of wickWeight.
fn fuelRate(pw: vec3f) -> f32 {
  let r = g.p.burnerRadius;
  let vol = 1.806 * r * r * g.p.wickLength + 1.885 * r * r * r;
  return g.p.fuelFlow * 1e-6 * g.simAux.w / vol * wickWeight(pw);
}
`,le=`const INV_PI: f32 = 0.31830988618;

fn max3(v: vec3f) -> f32 {
  return max(v.x, max(v.y, v.z));
}

// Interleaved gradient noise (Jimenez): well distributed over neighbouring pixels.
fn ign(p: vec2f) -> f32 {
  return fract(52.9829189 * fract(dot(p, vec2f(0.06711056, 0.00583715))));
}

// Unpolarised Fresnel reflectance. cosi = cosine of the angle of incidence,
// eta = n_transmitted / n_incident. Returns 1 on total internal reflection.
fn fresnel(cosIn: f32, eta: f32) -> f32 {
  let cosi = clamp(cosIn, 0.0, 1.0);
  let sint2 = (1.0 - cosi * cosi) / (eta * eta);
  if (sint2 >= 1.0) {
    return 1.0;
  }
  let cost = sqrt(1.0 - sint2);
  let rs = (cosi - eta * cost) / (cosi + eta * cost);
  let rp = (eta * cosi - cost) / (eta * cosi + cost);
  return 0.5 * (rs * rs + rp * rp);
}

fn rotY(v: vec3f, a: f32) -> vec3f {
  let c = cos(a);
  let s = sin(a);
  return vec3f(v.x * c + v.z * s, v.y, -v.x * s + v.z * c);
}
`,ue=`// Lookups into the baked ice volumes. Expects sdfTex, auxTex and sampClamp.

#include "ice_geometry"

fn sdfUVW(p: vec3f) -> vec3f {
  return (p - g.bmin.xyz) / (g.bmax.xyz - g.bmin.xyz);
}

// xyz = unit gradient (points from ice into air), w = distance (negative in ice).
fn sdf(p: vec3f) -> vec4f {
  return textureSampleLevel(sdfTex, sampClamp, sdfUVW(p), 0.0);
}

// r, g = where frost has settled (rime, ferns); b, a = the clouds of bubbles: where their veils may lie, where their knots and sheets.
fn auxAt(p: vec3f) -> vec4f {
  return textureSampleLevel(auxTex, sampClamp, sdfUVW(p), 0.0);
}

// Tricubic B-spline lookup (8 trilinear taps). C2-smooth, used where the normal
// is seen directly: the first surface the camera ray meets.
fn sdfCubic(p: vec3f) -> vec4f {
  let size = g.sdfRes.xyz;
  let coord = sdfUVW(p) * size - 0.5;
  let index = floor(coord);
  let f = coord - index;
  let f2 = f * f;
  let omf = 1.0 - f;
  let omf2 = omf * omf;
  let w0 = (1.0 / 6.0) * omf2 * omf;
  let w1 = (2.0 / 3.0) - 0.5 * f2 * (2.0 - f);
  let w2 = (2.0 / 3.0) - 0.5 * omf2 * (2.0 - omf);
  let w3 = (1.0 / 6.0) * f2 * f;
  let g0 = w0 + w1;
  let g1 = w2 + w3;
  let h0 = ((w1 / g0) - 0.5 + index) / size;
  let h1 = ((w3 / g1) + 1.5 + index) / size;

  var t000 = textureSampleLevel(sdfTex, sampClamp, vec3f(h0.x, h0.y, h0.z), 0.0);
  let t100 = textureSampleLevel(sdfTex, sampClamp, vec3f(h1.x, h0.y, h0.z), 0.0);
  t000 = mix(t100, t000, g0.x);
  var t010 = textureSampleLevel(sdfTex, sampClamp, vec3f(h0.x, h1.y, h0.z), 0.0);
  let t110 = textureSampleLevel(sdfTex, sampClamp, vec3f(h1.x, h1.y, h0.z), 0.0);
  t010 = mix(t110, t010, g0.x);
  t000 = mix(t010, t000, g0.y);
  var t001 = textureSampleLevel(sdfTex, sampClamp, vec3f(h0.x, h0.y, h1.z), 0.0);
  let t101 = textureSampleLevel(sdfTex, sampClamp, vec3f(h1.x, h0.y, h1.z), 0.0);
  t001 = mix(t101, t001, g0.x);
  var t011 = textureSampleLevel(sdfTex, sampClamp, vec3f(h0.x, h1.y, h1.z), 0.0);
  let t111 = textureSampleLevel(sdfTex, sampClamp, vec3f(h1.x, h1.y, h1.z), 0.0);
  t011 = mix(t111, t011, g0.x);
  t001 = mix(t011, t001, g0.y);
  return mix(t001, t000, g0.z);
}

// True for points on the wall of the hollow rather than the outside of the block
// (CAVITY_MID, CAVITY_RAD: an ellipsoid that holds the hollow and none of the
// block's faces; from ice_data).
fn inCavity(p: vec3f) -> bool {
  let q = (p - CAVITY_MID) / CAVITY_RAD;
  return HAS_CAVITY && dot(q, q) < 1.0;
}

fn rayBox(ro: vec3f, rd: vec3f, bmin: vec3f, bmax: vec3f) -> vec2f {
  let safe = select(rd, vec3f(1e-6), abs(rd) < vec3f(1e-6));
  let inv = 1.0 / safe;
  let a = (bmin - ro) * inv;
  let b = (bmax - ro) * inv;
  let lo = min(a, b);
  let hi = max(a, b);
  return vec2f(max(lo.x, max(lo.y, lo.z)), min(hi.x, min(hi.y, hi.z)));
}
`,de=`// Relief of the block's outer surface. Expects noiseTex, faceTex and the samplers.

#include "faces"

const NOISE_PERIOD: f32 = 8.0;

// Slope of the finest relief at p (world-space gradient of a height field): the
// wet grain of the surface, far below what the face maps resolve. The broader
// terms (swells, runnels, ripples) are off by default: the surface's real
// shape, which the face maps carry, has those already.
fn detailGrad(p: vec3f) -> vec3f {
  let grain = textureSampleLevel(noiseTex, sampRepeat, p.zxy * (g.p.bumpMicroFreq / NOISE_PERIOD) + vec3f(0.71, 0.29, 0.83), 0.0).xyz;
  var gr = grain.yzx * g.p.bumpMicro;
  if (g.p.bumpMeso + g.p.bumpRunnel > 0.0) {
    let swell = textureSampleLevel(noiseTex, sampRepeat, p * (g.p.bumpMesoFreq / NOISE_PERIOD) + vec3f(0.13, 0.57, 0.31), 0.0).xyz;
    // Runnels: the pattern is stretched vertically, so it varies across the face
    // but hardly along the direction water runs.
    let rs = vec3f(1.0, 0.07, 1.0);
    let runnel = textureSampleLevel(noiseTex, sampRepeat, p * rs * (g.p.bumpRunnelFreq / NOISE_PERIOD) + vec3f(0.47, 0.09, 0.66), 0.0).xyz * rs;
    let ripple = textureSampleLevel(noiseTex, sampRepeat, p.yzx * (g.p.bumpMesoFreq * 2.7 / NOISE_PERIOD) + vec3f(0.29, 0.83, 0.05), 0.0).xyz;
    gr += swell * g.p.bumpMeso + runnel * g.p.bumpRunnel + ripple.zxy * (g.p.bumpMeso * 0.45);
  }
  return gr;
}

fn bump(p: vec3f, n: vec3f, k: f32) -> vec3f {
  let gr = detailGrad(p) * k;
  return normalize(n - (gr - n * dot(gr, n)));
}

// The normal of the block's outer surface at p, from the face maps. \`n\` is the
// normal of the distance field there: it says which face p is on, and stands in
// where the maps have nothing to say (off their edge, or where the surface
// folds over and the map holds another fold than the one p is on).
fn faceNormal(p: vec3f, n: vec3f) -> vec3f {
  let an = abs(n);
  var axis = 2;
  if (an.x >= an.y && an.x >= an.z) {
    axis = 0;
  } else if (an.y >= an.z) {
    axis = 1;
  }
  let out = n[axis] > 0.0;
  let s = select(-1.0, 1.0, out);
  let st = faceUV(p, axis) / (FACE_TEXEL * FACE_SIZE) + 0.5;
  let t = textureSampleLevel(faceTex, sampClamp, st, axis * 2 + select(0, 1, out), 0.0);
  if (t.a < 0.995 || abs(t.b + FACE_HALF[axis] - s * p[axis]) > 0.0025) {
    return n;
  }
  // The surface is s * p[axis] = height(uv): its outward normal has -slope
  // along the map's coordinates.
  return normalize(facePoint(-t.rg, s, axis));
}
`,fe=`// The block's six faces as height maps, baked at start-up far more finely than
// the distance field can hold (see bake_faces.wgsl): flake scars, melt dimples
// and runnels are a fraction of a millimetre deep and a few millimetres across.
// Layer = axis * 2 + (0: the face on the negative side, 1: the positive side).
// The sizes are repeated in renderer.ts.

const FACE_TEXEL: f32 = 0.0003;                // metres per texel
const FACE_SIZE: vec2f = vec2f(1088.0, 768.0); // texels of a layer; its middle is the block's middle
const FACE_HALF: vec3f = vec3f(0.110, 0.158, 0.094);

// The two coordinates a face map is laid out on (the longer one first).
fn faceUV(p: vec3f, axis: i32) -> vec2f {
  if (axis == 0) {
    return p.yz;
  }
  if (axis == 1) {
    return p.xz;
  }
  return p.yx;
}

// The point at those coordinates, \`h\` along the axis.
fn facePoint(uv: vec2f, h: f32, axis: i32) -> vec3f {
  if (axis == 0) {
    return vec3f(h, uv.x, uv.y);
  }
  if (axis == 1) {
    return vec3f(uv.x, h, uv.y);
  }
  return vec3f(uv.y, uv.x, h);
}
`,pe=`// The hollow around the flame: its outline, shared by the bakes (the shape
// itself, and the relief of its wall) and by whoever meets its wall afterwards.
//
// The outline is not drawn by hand. It is what a model of the melting leaves
// after a candle's worth of heat has burnt in the ice for a quarter of an hour
// (offline/melt_hollow.py): widest about level with the flame's tip, drawing in
// above it to a blunt point and below it to the pool. The offline reference
// reads the same outline (Hollow in offline/build_scene.py) and writes it into
// ice_data.wgsl as the tables used here.

#include "ice_data"

struct HollowAt {
  r: f32,   // the wall's radius there
  y: f32,   // and its height
  n: vec2f, // its normal, into the ice, in the plane of (radius, height)
}

// The wall s metres of arc up its profile from its lowest point. Its relief is
// laid out by this and by how far round the axis a point is (phi).
fn hollowProfile(s: f32) -> HollowAt {
  let x = clamp(s / HOLLOW_S3, 0.0, 1.0) * f32(HOLLOW_N - 1);
  let i = min(i32(x), HOLLOW_N - 2);
  let m = mix(HOLLOW_PROFILE[i], HOLLOW_PROFILE[i + 1], x - f32(i));
  var o: HollowAt;
  o.r = m.x;
  o.y = m.y;
  o.n = normalize(m.zw);
  return o;
}

// How far up the profile the wall lies in the direction of q from the hollow's
// middle. For a point on the wall that is where it is.
fn hollowArc(q: vec3f) -> f32 {
  let x = atan2(length(q.xz), HOLLOW_MID - q.y) * (f32(HOLLOW_M - 1) / 3.14159265);
  let i = clamp(i32(x), 0, HOLLOW_M - 2);
  return mix(HOLLOW_ARC[i], HOLLOW_ARC[i + 1], x - f32(i));
}

// Distance from p to the wall of the hollow without its ripples, negative
// inside. Only the bakes ask: it goes through the whole outline.
fn cavityDistance(p: vec3f) -> f32 {
  let q = vec2f(length(p.xz), p.y);
  let v = q - vec2f(0.0, HOLLOW_MID);
  let far = length(v) - HOLLOW_BOUND;
  if (far > 0.05) {
    return far; // (never more than the truth, and nobody asks how far beyond a few centimetres)
  }
  var d2 = 1e9;
  for (var i = 0; i < HOLLOW_N - 1; i++) {
    let a = HOLLOW_PROFILE[i].xy;
    let ab = HOLLOW_PROFILE[i + 1].xy - a;
    let e = q - a - ab * clamp(dot(q - a, ab) / dot(ab, ab), 0.0, 1.0);
    d2 = min(d2, dot(e, e));
  }
  // Which side of the wall: nearer the middle than the wall is in that direction, or not.
  let th = atan2(v.x, -v.y);
  var wall = 0.0;
  for (var n = 0; n < HOLLOW_K; n++) {
    wall += HOLLOW_COEF[n] * cos(f32(n) * th);
  }
  return select(1.0, -1.0, length(v) < wall) * sqrt(d2);
}
`,me=`// Finding the walls of the ice from inside it, and the wet wall of the hollow.
// Shared by the camera pass and the light bake. Expects faceTex, sampRepeat and
// the ice_field, relief, cavity and noise chunks.

// How far a path is moved off a surface it has just met, so that it does not
// meet it again at once.
const PUSH: f32 = 0.0008;

// From a point inside ice to the next ice/air boundary. Returns distance.
fn marchIce(ro: vec3f, rd: vec3f) -> f32 {
  var t = 0.0015;
  for (var i = 0; i < 80; i++) {
    let d = sdf(ro + rd * t).w;
    if (d > -0.00006) {
      break;
    }
    t += max(-d * 0.92, 0.0003);
    if (t > 0.9) {
      break;
    }
  }
  return t;
}

// Across the hollow, from wall to wall.
fn marchCavity(ro: vec3f, rd: vec3f) -> f32 {
  var t = 0.0015;
  for (var i = 0; i < 64; i++) {
    let d = sdf(ro + rd * t).w;
    if (d < 0.00006) {
      break;
    }
    t += max(d * 0.92, 0.0003);
    if (t > 0.3) {
      break;
    }
  }
  return t;
}

// Normal of the hollow's wall at q. \`n\` is the smooth normal of the baked
// surface, pointing into the hollow. The wall is melting: it is dimpled, water
// runs down it in fine runnels and gathers into beads that cling to it. All of
// that is in the map of the wall (the seventh layer of the face maps), and all
// of it is what breaks the flame's light up on the wall: each bead is a little
// dome that carries its own image of the flame, each runnel draws it out.
fn wetWallNormal(q: vec3f, n: vec3f) -> vec3f {
  // The pool is still water: flat.
  if (n.y > 0.8 && q.y < POOL_Y + 0.005) {
    return n;
  }
  let s = hollowArc(q);
  let phi = atan2(q.z, q.x);
  let w = hollowProfile(s);
  // (The map is finer than the reference's mesh of the wall, which is what
  // gives its ripples their soft roll: read over as much of the wall as one of
  // that mesh's faces, half a millimetre.)
  let at = vec2f(phi / 6.28318531, clamp(s / HOLLOW_S3, 0.002, 0.998));
  let e = 1.25 / FACE_SIZE;
  let t = 0.25 * (textureSampleLevel(faceTex, sampRepeat, at + vec2f(e.x, e.y), 6, 0.0)
    + textureSampleLevel(faceTex, sampRepeat, at + vec2f(-e.x, e.y), 6, 0.0)
    + textureSampleLevel(faceTex, sampRepeat, at + vec2f(e.x, -e.y), 6, 0.0)
    + textureSampleLevel(faceTex, sampRepeat, at + vec2f(-e.x, -e.y), 6, 0.0));
  let cs = vec2f(cos(phi), sin(phi));
  let toIce = vec3f(w.n.x * cs.x, w.n.y, w.n.x * cs.y);
  let round = vec3f(-cs.y, 0.0, cs.x);
  let up = vec3f(-w.n.y * cs.x, w.n.x, -w.n.y * cs.y);
  // The wall stands t.b into the ice here: its normal leans against the slopes.
  let m = normalize(toIce - (round * t.r + up * t.g) * g.p.wallRelief);
  return bump(q, -m, 0.3);
}
`,he=`// The two kinds of light in the scene.
//
// 1. A dark-field studio rig: cool strip lights behind the subject, a weak top
//    light, and a broad card above and behind the camera. It is never visible
//    to the camera directly.
//    Mirror-like paths look the lights up by ray (envRadiance); diffuse
//    surfaces integrate them as area sources (rigIrradiance).
// 2. The flame, summarised every frame as four small lamps (see sim_zones.wgsl).
//    Expects \`zones\`, the baked light volumes and the ice_field chunk.

const LIGHT_COUNT: i32 = 5;
const LIGHT_POS = array<vec3f, 5>(
  vec3f(0.95, 0.12, -0.80),   // rim, behind right
  vec3f(-1.00, 0.06, -0.72),  // rim, behind left
  vec3f(0.05, 1.35, 0.30),    // top, slightly in front: whitens frost without glaring off upright faces
  vec3f(-0.35, 1.05, 1.00),   // fill, high in front: lights frost, barely mirrors in clear ice
  // A card above and behind the camera. The faces that look at the camera
  // mirror nothing else: without it they are a clean window, and nothing shows
  // that they are uneven. It sits just high enough that a flat face still
  // mirrors only darkness, and the slopes of its dimples and runnels catch it.
  vec3f(0.10, 0.62, 1.45));
const LIGHT_HALF = array<vec2f, 5>(vec2f(0.17, 0.62), vec2f(0.15, 0.58), vec2f(0.60, 0.50), vec2f(0.75, 0.55), vec2f(0.70, 0.36));
const LIGHT_TINT = array<vec3f, 5>(vec3f(0.62, 0.82, 1.0), vec3f(0.62, 0.82, 1.0), vec3f(0.80, 0.91, 1.0), vec3f(0.84, 0.93, 1.0), vec3f(0.84, 0.93, 1.0));
// Mean of the softbox falloff pattern, for when a light is treated as uniform.
const SOFTBOX_MEAN: f32 = 0.55;
const AMBIENT_TINT: vec3f = vec3f(0.55, 0.75, 1.0);

// The rig turns with the camera, about the vertical. The cosine and sine of
// its turn are worked out once for each pixel (rigSetup), not wherever a light
// is asked for.
var<private> rigTurn: vec2f;

fn rigSetup() {
  rigTurn = vec2f(cos(g.jitter.z), sin(g.jitter.z));
}

// A point or direction of the scene, in the rig's own frame.
fn toRig(v: vec3f) -> vec3f {
  return vec3f(v.x * rigTurn.x - v.z * rigTurn.y, v.y, v.x * rigTurn.y + v.z * rigTurn.x);
}

fn lightLevel(i: i32) -> f32 {
  switch i {
    case 0 { return g.p.rimR; }
    case 1 { return g.p.rimL; }
    case 2 { return g.p.topLight; }
    case 3 { return g.p.fillLight; }
    default { return g.p.frontLight; }
  }
}

struct LightFrame {
  n: vec3f,
  u: vec3f,
  v: vec3f,
}

// A softbox faces the origin.
fn lightFrame(c: vec3f) -> LightFrame {
  let n = normalize(-c);
  let refAxis = select(vec3f(0.0, 1.0, 0.0), vec3f(1.0, 0.0, 0.0), abs(n.y) > 0.95);
  let u = normalize(cross(refAxis, n));
  return LightFrame(n, u, cross(n, u));
}

// Radiance of softbox i along a ray. Only its front face emits. \`blur\` (radians)
// is for a look by way of something that smears directions, such as a matt
// mirror: the light's edges spread accordingly.
fn softbox(ro: vec3f, rd: vec3f, i: i32, blur: f32) -> f32 {
  let c = LIGHT_POS[i];
  let f = lightFrame(c);
  let denom = dot(rd, f.n);
  if (denom > -1e-4) {
    return 0.0;
  }
  let t = dot(c - ro, f.n) / denom;
  if (t <= 0.0) {
    return 0.0;
  }
  let h = ro + rd * t - c;
  let a = vec2f(dot(h, f.u), dot(h, f.v)) / LIGHT_HALF[i];
  let spread = vec2f(t * blur) / LIGHT_HALF[i];
  let edge = (1.0 - smoothstep(0.86 - spread.x, 1.0 + spread.x, abs(a.x))) * (1.0 - smoothstep(0.92 - spread.y, 1.0 + spread.y, abs(a.y)));
  let hot = mix(0.32, 1.0, exp(-2.0 * dot(a, a) / (1.0 + dot(spread, spread))));
  return edge * hot;
}

// Light arriving along a ray that has left the ice. Uses the true ray origin so
// reflections of the softboxes show parallax.
fn envRadiance(roW: vec3f, rdW: vec3f) -> vec3f {
  return envBlurred(roW, rdW, 0.0);
}

// The same, smeared over directions by \`blur\` radians.
fn envBlurred(roW: vec3f, rdW: vec3f, blur: f32) -> vec3f {
  if (g.simAux.z > 0.5) {
    return vec3f(0.0);
  }
  let ro = toRig(roW);
  let rd = toRig(rdW);
  var L = vec3f(0.0);
  for (var i = 0; i < LIGHT_COUNT; i++) {
    let level = lightLevel(i);
    if (level > 0.0) {
      L += LIGHT_TINT[i] * (level * softbox(ro, rd, i, blur));
    }
  }
  // Faint spill from the room, strongest above and behind.
  let up = rd.y * 0.5 + 0.5;
  let back = clamp(0.5 - rd.z * 0.5, 0.0, 1.0);
  L += AMBIENT_TINT * g.p.ambient * (0.15 + 0.85 * up * up) * (0.4 + 0.6 * back);
  return L;
}

fn edgeTerm(a: vec3f, b: vec3f, n: vec3f) -> f32 {
  let c = cross(a, b);
  let l = length(c);
  if (l < 1e-6) {
    return 0.0;
  }
  return dot(c, n) / l * acos(clamp(dot(a, b), -1.0, 1.0));
}

// Irradiance, per unit radiance, that rectangular light i casts on a surface at
// x with normal n (Lambert's polygon formula). The part of the light below the
// surface's horizon is not clipped exactly; a negative total is clamped away.
fn rectIrradiance(x: vec3f, n: vec3f, i: i32) -> f32 {
  let c = LIGHT_POS[i];
  let f = lightFrame(c);
  let a = f.u * LIGHT_HALF[i].x;
  let b = f.v * LIGHT_HALF[i].y;
  let p0 = normalize(c - a - b - x);
  let p1 = normalize(c + a - b - x);
  let p2 = normalize(c + a + b - x);
  let p3 = normalize(c - a + b - x);
  // This winding is anticlockwise as seen from the surface, for which the sum
  // comes out negative when the light is in front.
  let s = edgeTerm(p0, p1, n) + edgeTerm(p1, p2, n) + edgeTerm(p2, p3, n) + edgeTerm(p3, p0, n);
  return max(-0.5 * s, 0.0);
}

// Irradiance from the whole rig on a surface at x facing n. \`wrap\` bends the
// normal towards each light: 0 for a flat matt surface, more for something
// bristly like frost, whose crystals stand up and catch light that only grazes
// the surface they grow on.
fn rigIrradiance(xW: vec3f, nW: vec3f, wrap: f32) -> vec3f {
  if (g.simAux.z > 0.5) {
    return vec3f(0.0);
  }
  let x = toRig(xW);
  let n = toRig(nW);
  var E = vec3f(0.0);
  for (var i = 0; i < LIGHT_COUNT; i++) {
    let level = lightLevel(i);
    if (level > 0.0) {
      let toLight = normalize(LIGHT_POS[i] - x);
      // Light from behind the surface still cannot reach it.
      let facing = smoothstep(-0.25, 0.1, dot(n, toLight));
      let nw = normalize(n + toLight * wrap);
      E += LIGHT_TINT[i] * (level * SOFTBOX_MEAN * facing * rectIrradiance(x, nw, i));
    }
  }
  let up = n.y * 0.5 + 0.5;
  E += AMBIENT_TINT * g.p.ambient * PI * (0.3 + 0.5 * up);
  return E;
}

// The same for light that has crossed the block to reach the back of the
// frost. By then it is too scrambled for the lights' outlines to matter: each
// is taken as a small lamp of the same power.
fn rigIrradianceFar(xW: vec3f, nW: vec3f, wrap: f32) -> vec3f {
  if (g.simAux.z > 0.5) {
    return vec3f(0.0);
  }
  let x = toRig(xW);
  let n = toRig(nW);
  var E = vec3f(0.0);
  for (var i = 0; i < LIGHT_COUNT; i++) {
    let level = lightLevel(i);
    if (level > 0.0) {
      let c = LIGHT_POS[i];
      let d = c - x;
      let r2 = dot(d, d);
      let l = d * inverseSqrt(r2);
      let facing = max(dot(normalize(c), l), 0.0);
      let cosS = max((dot(n, l) + wrap) / (1.0 + wrap), 0.0);
      E += LIGHT_TINT[i] * (level * SOFTBOX_MEAN * 4.0 * LIGHT_HALF[i].x * LIGHT_HALF[i].y * facing * cosS / r2);
    }
  }
  let up = n.y * 0.5 + 0.5;
  return E + AMBIENT_TINT * g.p.ambient * PI * (0.3 + 0.5 * up);
}

// Studio light that has come in through the block's faces and goes about
// inside the ice. It fills the ice from all sides, and it is what a bubble's
// rim mirrors where no lamp shows in it. The rim mirrors what lies ahead of
// the line of sight, up to some 80 degrees off it: the faces the eye is
// looking towards, each the more of it the more squarely the line of sight
// heads for it. A face is taken as lit evenly; g.p.lightFill is the share of
// the light falling on it that ends up going about inside, spread over all
// directions. (Light spread evenly inside a body of ice is brighter there, by
// the square of the index, than the same light outside: 1.7 times. The value
// is the one that makes the bubbles as bright here as in the offline
// reference, which follows that light.)
//
// The light on a face does not change within a frame: it is worked out for the
// six faces at the corners of the picture (rigFace, from vs in trace.wgsl) and
// handed to every pixel as it is (rigFaces: +x, -x, +y, -y, +z, -z).
var<private> rigFaces: array<vec3f, 6>;

fn rigFace(n: vec3f) -> vec3f {
  return rigIrradianceFar(n * g.bmax.xyz, n, 0.0) * (g.p.lightFill * INV_PI);
}

// As radiance, for a line of sight along rd.
fn rigAround(rd: vec3f) -> vec3f {
  let w = rd * rd;
  return w.x * rigFaces[select(0, 1, rd.x < 0.0)] + w.y * rigFaces[select(2, 3, rd.y < 0.0)] + w.z * rigFaces[select(4, 5, rd.z < 0.0)];
}

// Studio light passing through a point inside the ice, from all directions.
// Refraction at the surface is ignored; the lights are large and soft.
fn rigFluence(xW: vec3f) -> vec3f {
  if (g.simAux.z > 0.5) {
    return vec3f(0.0);
  }
  let x = toRig(xW);
  var E = vec3f(0.0);
  for (var i = 0; i < LIGHT_COUNT; i++) {
    let level = lightLevel(i);
    if (level > 0.0) {
      let c = LIGHT_POS[i];
      let d = x - c;
      let r2 = dot(d, d);
      let facing = max(dot(normalize(-c), d) * inverseSqrt(r2), 0.0);
      let area = 4.0 * LIGHT_HALF[i].x * LIGHT_HALF[i].y;
      E += LIGHT_TINT[i] * (level * SOFTBOX_MEAN * area * facing / r2);
    }
  }
  // (0.92: what gets through the surface on the way in.)
  return E * 0.92 + AMBIENT_TINT * g.p.ambient * 4.0;
}

#include "zones"
#include "source_dimensions"

// ---- Light groups ----
// Diffuse scattering of flame light (by frost, haze, fracture faces) depends on
// geometry that does not change while the camera rests, times the brightness of
// each zone, which changes every frame. The camera pass therefore records only
// the geometric part, one number per zone (a "transfer"), and accumulates it
// like any other static quantity; the display step multiplies it by the zones'
// current colour. The glow converges to a clean image yet follows the flame
// without lag. The functions below return those four per-zone weights.

// What the light bake found (bake_light.wgsl). How much of each zone's light
// reaches x more or less straight from the flame, past the wall of the hollow
// and the fractures on the way, as a share of what would arrive in empty space
// (the wall bends the light, so here and there it is more than all of it):
fn zoneReach(x: vec3f) -> vec4f {
  return textureSampleLevel(lightDirectTex, sampClamp, sdfUVW(x), 0.0);
}

// and each zone's light at x that has come some other way (thrown back by
// fractures and frost, led along the block by its faces), from all sides.
fn zoneAround(x: vec3f) -> vec4f {
  return textureSampleLevel(lightIndirectTex, sampClamp, sdfUVW(x), 0.0) * g.p.lightAround;
}

// Irradiance weights on the inner side of the ice surface at x (outward normal n).
fn zoneIrradiance(x: vec3f, n: vec3f) -> vec4f {
  let under = x - n * 0.002;
  let reach = zoneReach(under);
  // Of light arriving evenly from all sides, a quarter lands on a face.
  var w = 0.25 * zoneAround(under);
  for (var k = 0; k < 4; k++) {
    let d = x - flameZone(k).pos;
    let r2 = max(dot(d, d), 4e-4);
    w[k] += reach[k] * max(dot(n, d) * inverseSqrt(r2), 0.0) / r2;
  }
  return w;
}

// The flame's light as it reaches frost on the outer surface at x from within
// (outward normal n): the same irradiance, but the crystals that only stand on
// the surface get no more of it than the surface lets out, which beyond the
// critical angle is nothing. \`film\` = the share of the frost there that is in
// touch with the ice and takes the light at any angle.
fn zoneFrostlight(x: vec3f, n: vec3f, film: f32) -> vec4f {
  let under = x - n * 0.002;
  let reach = zoneReach(under);
  // (Of light arriving evenly from all sides a quarter lands on a face, and
  // rather more than half of that is within the cone that gets out.)
  var w = 0.25 * zoneAround(under) * mix(0.55, 1.0, film);
  for (var k = 0; k < 4; k++) {
    let d = x - flameZone(k).pos;
    let r2 = max(dot(d, d), 4e-4);
    let c = max(dot(n, d) * inverseSqrt(r2), 0.0);
    w[k] += reach[k] * c / r2 * mix(1.0 - fresnel(c, 1.0 / g.p.ior), 1.0, film);
  }
  return w;
}

// Irradiance weights on the wall of the hollow at x (n points into the hollow).
// The flame is close here, so no floor is put under the distance beyond 1 cm.
fn zoneWallIrradiance(x: vec3f, n: vec3f) -> vec4f {
  var w = vec4f(0.0);
  for (var k = 0; k < 4; k++) {
    let d = flameZone(k).pos - x;
    let r2 = max(dot(d, d), 1e-4);
    w[k] = max(dot(n, d) * inverseSqrt(r2), 0.0) / r2;
  }
  return w;
}

// Fluence weights at a point inside the ice (light from all directions).
fn zoneFluence(x: vec3f) -> vec4f {
  let reach = zoneReach(x);
  var w = zoneAround(x);
  for (var k = 0; k < 4; k++) {
    let d = x - flameZone(k).pos;
    w[k] += reach[k] / max(dot(d, d), 4e-4);
  }
  return w;
}

// Studio light glancing off a thread of mirror at x that lies along \`axis\`,
// towards an eye that looks along rd, per unit of the pixel the thread fills
// (see zoneThread for the flame's). The lights are broad, so a stretch of
// thread may lie a good way off square and still show one; but it has to lie
// more or less the right way for some light, and most stretches do not.
fn rigThread(xW: vec3f, axisW: vec3f, rdW: vec3f, spread: f32) -> vec3f {
  if (g.simAux.z > 0.5) {
    return vec3f(0.0);
  }
  let x = toRig(xW);
  let axis = toRig(axisW);
  let rd = toRig(rdW);
  var E = vec3f(0.0);
  for (var i = 0; i < LIGHT_COUNT; i++) {
    let level = lightLevel(i);
    if (level > 0.0) {
      let c = LIGHT_POS[i];
      let d = c - x;
      let r2 = dot(d, d);
      let l = d * inverseSqrt(r2);
      let h = l - rd;
      let off = dot(axis, h) / spread;
      let lobe = min(2.0 * length(h) / (spread * 1.7725), 12.0) * exp(-off * off);
      let facing = max(dot(normalize(c), l), 0.0);
      E += LIGHT_TINT[i] * (lobe * level * SOFTBOX_MEAN * 4.0 * LIGHT_HALF[i].x * LIGHT_HALF[i].y * facing / (4.0 * PI * r2));
    }
  }
  return E * 0.92;
}

// Flame light glancing off a thread of mirror at x that lies along \`axis\`,
// towards an eye that looks along rd: per-zone transfer, per unit of the
// pixel the thread fills. A thread mirrors a lamp at the eye only from the
// stretches of it that lie square to the bisector of the two directions (the
// highlight on a hair); \`spread\` is how far off square, as a sine, a stretch
// may be and still do so. Averaged over all the ways a thread can lie, this
// is the light passing through x from all sides, over 4 pi.
fn zoneThread(x: vec3f, axis: vec3f, rd: vec3f, spread: f32) -> vec4f {
  var w = vec4f(0.0);
  for (var k = 0; k < 4; k++) {
    let d = flameZone(k).pos - x;
    let r2 = max(dot(d, d), 4e-4);
    let h = d * inverseSqrt(r2) - rd;
    let c = dot(axis, h) / spread;
    w[k] = min(2.0 * length(h) / (spread * 1.7725), 40.0) * exp(-c * c) / (4.0 * PI * r2);
  }
  // (Of the light that has gone round, a thread shows a part: the rest of what
  // it mirrors is the dark outside the block.)
  return w * zoneReach(x) + zoneAround(x) * (0.03 * INV_PI);
}

// Flame light reflected towards the viewer by a matt (finely rough) mirror at
// x, per unit reflectance: a microfacet highlight (GGX) from each zone, as
// per-zone transfer. n faces the viewer, v points from x to the viewer.
fn flameGloss(x: vec3f, n: vec3f, v: vec3f, alpha: f32) -> vec4f {
  var L = vec4f(0.0);
  let nv = max(dot(n, v), 0.08);
  for (var k = 0; k < 4; k++) {
    let z = flameZone(k);
    let d = z.pos - x;
    let r2 = max(dot(d, d), 2.5e-4);
    let l = d * inverseSqrt(r2);
    if (dot(n, l) <= 0.0) {
      continue;
    }
    // A zone is not a point: its angular size adds to the spread.
    let a2 = alpha * alpha + SOURCE_GLOSS_AREA / r2;
    let nh = dot(n, normalize(l + v));
    let den = nh * nh * (a2 - 1.0) + 1.0;
    L[k] = a2 / (PI * den * den * 4.0 * nv * r2);
  }
  return L;
}

// Henyey-Greenstein phase function: how strongly a mist of small bubbles sends
// light on at an angle from its original direction (mu = cosine of that angle).
// Bubbles much larger than the wavelength scatter mostly straight on (gg near 1).
fn phaseHG(mu: f32, gg: f32) -> f32 {
  let k = 1.0 + gg * gg - 2.0 * gg * mu;
  let r = inverseSqrt(k);
  return (1.0 - gg * gg) * (0.25 / PI) * r * r * r;
}

// Flame light scattered towards the eye by a uniform mist along a straight
// stretch of ice, per unit scattering coefficient (per-zone weights). The eye
// looks along rd from ro. In terms of the angle a that the stretch subtends at
// the lamp, the integral is (1/d) * integral of phase(-sin a) da; it is done
// here by the midpoint rule, over six equal steps of the angle.
// (The sines at the six midpoints are reached by turning a unit vector on by
// one step at a time, not by asking for each angle anew: one arctangent and two
// sines per lamp instead of two and six. The same sums; it matters on GPUs that
// are slow at trigonometry, which many in phones are. On the M1 Max it made no
// difference that could be measured.)
fn zoneMistlight(ro: vec3f, rd: vec3f, len: f32, gg: f32) -> vec4f {
  var w = vec4f(0.0);
  for (var k = 0; k < 4; k++) {
    let oc = flameZone(k).pos - ro;
    let s0 = dot(oc, rd);                               // where the line passes closest to the lamp
    let d = sqrt(max(dot(oc, oc) - s0 * s0, 1.5e-4));   // and how close
    // The angles at the two ends, as (cos, sin), and the angle between them.
    let e0 = vec2f(d, -s0) * inverseSqrt(d * d + s0 * s0);
    let e1 = vec2f(d, len - s0) * inverseSqrt(d * d + (len - s0) * (len - s0));
    let da = atan2(e0.x * e1.y - e0.y * e1.x, dot(e0, e1)) / 6.0;
    let half = vec2f(cos(0.5 * da), sin(0.5 * da));
    let turn = vec2f(half.x * half.x - half.y * half.y, 2.0 * half.x * half.y);
    // The first midpoint, half a step on from the start.
    var e = vec2f(e0.x * half.x - e0.y * half.y, e0.y * half.x + e0.x * half.y);
    var sum = 0.0;
    for (var i = 0; i < 6; i++) {
      sum += phaseHG(-e.y, gg);
      e = vec2f(e.x * turn.x - e.y * turn.y, e.y * turn.x + e.x * turn.y);
    }
    w[k] = sum * da / d;
  }
  // Shadows fall across the stretch too (looked up where it passes the flame
  // most closely and at its middle), and the mist is lit from all sides by the
  // light that has gone round.
  let mid = ro + rd * (0.5 * len);
  let near = ro + rd * clamp(dot(flameZone(1).pos - ro, rd), 0.0, len);
  return w * (0.5 * (zoneReach(near) + zoneReach(mid))) + zoneAround(mid) * (len * 0.25 * INV_PI);
}

// Studio light scattered towards the eye (which looks along rd) by a mist at x,
// per unit scattering coefficient and path length.
fn rigMistlight(xW: vec3f, rdW: vec3f, gg: f32) -> vec3f {
  if (g.simAux.z > 0.5) {
    return vec3f(0.0);
  }
  let x = toRig(xW);
  let rd = toRig(rdW);
  var E = vec3f(0.0);
  for (var i = 0; i < LIGHT_COUNT; i++) {
    let level = lightLevel(i);
    if (level > 0.0) {
      let c = LIGHT_POS[i];
      let d = x - c;
      let r2 = dot(d, d);
      let dn = d * inverseSqrt(r2); // the way the light is travelling
      let facing = max(dot(normalize(-c), dn), 0.0);
      let area = 4.0 * LIGHT_HALF[i].x * LIGHT_HALF[i].y;
      E += LIGHT_TINT[i] * (level * SOFTBOX_MEAN * area * facing / r2 * phaseHG(dot(dn, -rd), gg));
    }
  }
  return E * 0.92 + AMBIENT_TINT * g.p.ambient * INV_PI;
}
`,ge=`// The flame as four small lamps, measured every frame (see sim_zones.wgsl).
// Expects \`zones\`, and flameZone(k) from whoever includes this: the camera pass
// reads the four zones once per pixel and keeps them; the light bake reads them
// where it needs them.

struct Zone {
  pos: vec3f,
  col: vec3f, // radiant intensity
}

fn loadZone(k: i32) -> Zone {
  let o = k * 8;
  let lum = max(f32(zones[o + 3]), 1.0);
  var z: Zone;
  z.col = vec3f(f32(zones[o]), f32(zones[o + 1]), f32(zones[o + 2])) * 1e-9;
  z.pos = vec3f(f32(zones[o + 4]), f32(zones[o + 5]), f32(zones[o + 6])) / (16.0 * lum);
  return z;
}
`,_e=`// Frost on the outer surface. Expects frostTex (r = feathery fronds), crystalTex,
// sampFrost, noiseTex, sampRepeat, ice_data and the ice_field and faces chunks.

// Frost is ice too: clear crystals that absorb nothing. It is white only in
// as far as light is turned back among them, and that takes depth. A sheer
// veil of it lets nearly all the light through, most of that unscattered, and
// the ice shows through it; a heap many grains deep is opaque and white. So
// its whiteness is not a colour it has but follows from how deep it lies:
// \`depth\` below is its optical depth as far as turning light back goes. A
// layer that scatters without absorbing throws back depth / (depth + 1.4) of
// the light (the two-stream solution); clear crystals send nearly all the
// light they scatter onwards, so FROST_ONWARD times as much of it is scattered
// at all. (The depths themselves are the ones that make this frost as white as
// the offline reference's piled crystals under the same light.)
//
// One more thing follows from frost being crystals on a surface. The film of
// fine frost has grown on the ice and is in touch with it: light inside the ice
// passes into it at any angle. The grains piled on top only stand on the
// surface, with air under them: light inside the ice that meets the surface
// more obliquely than the critical angle is turned back by the surface itself
// and never reaches them. Seen from within, and for the flame's light, they
// count only as far as the surface lets light out (see zoneFrostlight).
struct Frost {
  cover: f32, // share of the light that meets crystals here at all (the rest sees the bare ice)
  film: f32,  // the part of that which is the film, in touch with the ice
  refl: f32,  // share of the light the frost throws back, diffusely
  thru: f32,  // share that gets through it scattered
  thick: f32, // how built-up it is, 0..1
  tall: f32,  // how far the top of the pile stands out here, against how far it does round about (about 1)
  hoar: f32,  // plates and needles here, which glint
  n: vec3f,   // normal to light the crystals with
}

// How many grains of rime lie over a spot, in layers, from the green of the crystal map.
fn grainLayers(green: f32) -> f32 {
  return FROST_LAYERS * green * green;
}

// Frost pattern projected along the three axes and blended by the normal.
fn frostTexels(p: vec3f, n: vec3f, scale: f32, lod: f32) -> vec2f {
  var w = pow(abs(n), vec3f(8.0));
  w /= w.x + w.y + w.z;
  var s = vec2f(0.0);
  if (w.x > 0.01) {
    s += w.x * textureSampleLevel(frostTex, sampFrost, (p.zy / scale + vec2f(0.37, 0.11)) * vec2f(1.0, -1.0), lod).rg;
  }
  if (w.y > 0.01) {
    s += w.y * textureSampleLevel(frostTex, sampFrost, (p.xz / scale + vec2f(0.63, 0.29)) * vec2f(1.0, -1.0), lod).rg;
  }
  if (w.z > 0.01) {
    s += w.z * textureSampleLevel(frostTex, sampFrost, (p.xy / scale + vec2f(0.05, 0.71)) * vec2f(1.0, -1.0), lod).rg;
  }
  return s;
}

// The frost's crystals, as the offline reference placed them: every grain of
// rime, every plate and needle of hoar, drawn into a map of each face of the
// block (crystals.png, laid out like the face maps: see faces.wgsl).
// r = how far the pile stands out of the ice here (x FROST_TALL metres),
// g = how many grains of rime lie over the spot (see grainLayers), b = hoar.
// \`pixel\` = the size of a pixel at p (m), which sets how finely the map is read.
fn crystalsAt(p: vec3f, n: vec3f, pixel: f32) -> vec3f {
  return crystalsLod(p, n, clamp(log2(max(pixel / FROST_TEXEL, 1e-3)), 0.0, 3.0));
}

// The same, averaged over 2^lod texels of the map (a quarter of a millimetre each).
fn crystalsLod(p: vec3f, n: vec3f, lod: f32) -> vec3f {
  let an = abs(n);
  var axis = 2;
  if (an.x >= an.y && an.x >= an.z) {
    axis = 0;
  } else if (an.y >= an.z) {
    axis = 1;
  }
  let layer = axis * 2 + select(0, 1, n[axis] > 0.0);
  let st = clamp(faceUV(p, axis) / (FROST_TEXEL * FROST_TILE) + 0.5, vec2f(0.003), vec2f(0.997));
  let uv = (vec2f(f32(layer % 2), f32(layer / 2)) + st) / vec2f(2.0, 3.0);
  return textureSampleLevel(crystalTex, sampFrost, uv, lod).rgb;
}

// dist = distance travelled from the eye, which sets the texture footprint.
// view = direction of sight when the frost is seen from outside (zero from
// within the ice, where its depth does not show).
//
// Where the frost lies is the offline reference's: rime crusts a few corners of
// the block, and around them it thins out into ferns (the baked zones in the
// auxiliary volume). The ferns grow in the pattern of the fern texture; the
// rime is the reference's own grains.
fn frostAt(p: vec3f, n: vec3f, dist: f32, view: vec3f) -> Frost {
  var f: Frost;
  f.cover = 0.0;
  f.film = 0.0;
  f.refl = 0.0;
  f.thru = 0.0;
  f.thick = 0.0;
  f.tall = 1.0;
  f.hoar = 0.0;
  f.n = n;
  let aux = auxAt(p);
  let rimeZone = aux.x;
  let fernZone = aux.y;
  if (max(rimeZone, fernZone) <= 0.004) {
    return f;
  }
  let pixel = g.camFwd.w * dist;
  let lodFern = log2(max(pixel * 1024.0 / g.p.frostFernScale, 1.0)) - 0.3;
  // Depth: the crystals stand a millimetre or two proud of the ice. The line of
  // sight meets the top of a crystal before it would reach the ice beneath, so
  // the map is looked up a little way back along it; turning the block then
  // shifts the crystals against the surface they stand on.
  var q = p;
  let cosv = -dot(view, n);
  if (cosv > 0.05 && g.p.frostDepth > 0.0) {
    // (Capped at glancing angles, where a single look-up would smear the pattern.)
    q = p - (view + n * cosv) / max(cosv, 0.62) * (crystalsAt(p, n, pixel).r * FROST_TALL * g.p.frostDepth);
  }
  let cm = crystalsAt(q, n, pixel);
  // The frost has not built up evenly: here it is piled grains deep, there a
  // grain lies here and there. What lies round about (over a few millimetres)
  // says which.
  let about = crystalsLod(q, n, 3.6);
  let layers = grainLayers(cm.g);
  let heaped = smoothstep(0.25, 2.6, grainLayers(about.g));
  let fern = frostTexels(q, n, g.p.frostFernScale, lodFern).x;
  // The film of fine frost under the crystals: grainy where it is rime, and
  // only where a frond lies where it is fern.
  let rimeCover = clamp(rimeZone * (1.3 + 0.6 * (1.0 - exp(-layers))) - 0.2, 0.0, 1.0);
  let fernCover = fernZone * smoothstep(0.34, 0.60, fern) * g.p.frostFerns;
  // (The film is itself made of crystals too small to place one by one: it is
  // never an even wash, it is mottled at the scale of a millimetre.)
  let fine = textureSampleLevel(noiseTex, sampRepeat, q * (1700.0 / NOISE_PERIOD) + vec3f(0.31, 0.77, 0.12), 0.0).w;
  let film = max(rimeCover, fernCover) * clamp(0.72 + 1.5 * fine, 0.15, 1.25);
  // How deep it all lies: the film, as deep as the frost has built up here;
  // the grains over this spot; a little for the hoar standing on them.
  let filmDepth = g.p.frostCover * g.p.frostFilm * FROST_FILM * film * mix(0.06, 1.0, heaped);
  let depth = filmDepth + g.p.frostCover * (g.p.frostPile * FROST_PILE * layers + 0.08 * cm.b);
  let back = depth / (depth + 1.4);
  f.cover = 1.0 - exp(-FROST_ONWARD * depth);
  f.film = 1.0 - exp(-FROST_ONWARD * filmDepth);
  f.refl = g.p.frostWhite * back;
  f.thru = max(f.cover - back, 0.0);
  f.thick = clamp(depth / 0.35, 0.0, 1.0);
  // How far the top of the pile stands out here against the pile round about:
  // the grains that stand tall catch the light.
  f.tall = cm.r / max(about.r, 0.04);
  f.hoar = cm.b;
  return f;
}

fn hash3u(v: vec3u) -> vec3f {
  var x = v * vec3u(1664525u, 1013904223u, 2246822519u) + vec3u(374761393u, 3266489917u, 668265263u);
  x.x += x.y * x.z;
  x.y += x.z * x.x;
  x.z += x.x * x.y;
  x ^= x >> vec3u(16u);
  x.x += x.y * x.z;
  x.y += x.z * x.x;
  x.z += x.x * x.y;
  return vec3f(x) * (1.0 / 4294967296.0);
}

// The one crystal face that dominates a tiny patch of frost: xyz = which way it
// faces, w = how well it mirrors (0 for most patches, whose crystals are too
// small or too jumbled to give a clean glint). Patches are fixed to the ice, so
// sparkles stay put and twinkle as the view turns.
fn crystalFacet(p: vec3f, n: vec3f) -> vec4f {
  let cell = vec3u(vec3i(floor(p * 2200.0)) + vec3i(4096));
  let h = hash3u(cell);
  let h2 = hash3u(cell + vec3u(977u, 131u, 53u));
  let strength = smoothstep(0.72, 1.0, h2.x) * (0.3 + 1.7 * h2.y * h2.y);
  return vec4f(normalize(n + (h * 2.0 - 1.0) * 0.9), strength);
}
`,ve=`// Internal fractures: hairline air gaps inside the ice.
//
// The fractures themselves are data: the same sheets as in the offline
// reference (see docs/target.md), exported by offline/build_scene.py. Each is a
// gently curved surface through the point on a face of the block or on the wall
// of the hollow where it started. An atlas holds, for every sheet, how far each
// point of that surface lies from the sheet's outline and how the surface is
// tilted there: a fracture face is never flat. It undulates by a few degrees
// and is ridged along the way the crack ran (hackle).
//
// Optically a crack is a film of air. Seen squarely it reflects a few per cent
// at most; seen more obliquely than the critical angle it is a perfect mirror.
// Because the face undulates, a sheet near that angle is a mirror in patches
// and clear in between, and the patches wander over it as the block turns.
// Where the sheet ends, the gap ends in a rim a fraction of a millimetre high:
// a thread of mirror that follows the outline and shows as a hairline.
// Expects crackTex, crackSheets, the samplers, the optics and noise chunks and ice_data.

// One sheet, as exported (cracks.bin).
struct CrackSheet {
  o: vec4f,    // xyz = where the fracture started, w = half the side of the square it is mapped on (m)
  u: vec4f,    // xyz = first tangent, w = radius of curvature (m, signed)
  v: vec4f,    // xyz = second tangent, w = how far it ran (m)
  tile: vec4f, // its tile in the atlas: xy = corner, z = side (texels)
  mark: vec4f, // hackle: x = seed of its noise, y = strength, z = spokes of the reference's mesh
  ball: vec4f, // a ball holding all of the sheet that is open: xyz = centre, w = radius (m)
}

struct CrackHit {
  t: f32,     // distance along the ray, or a huge value
  n: vec3f,   // normal of the fracture surface here, relief included
  edge: f32,  // how far inside the sheet's outline this point lies, metres (negative: outside)
  sheet: i32, // which sheet
  uv: vec2f,  // where on the square the sheet is mapped on
}

// The atlas at uv of sheet i: r = distance to the outline, gb = slope of the relief.
fn crackTexel(i: i32, uv: vec2f) -> vec3f {
  let tile = crackSheets[i].tile;
  let st = (tile.xy + clamp(uv * tile.z, vec2f(0.5), vec2f(tile.z - 0.5))) / CRACK_ATLAS;
  return textureSampleLevel(crackTex, sampClamp, st, 0.0).rgb;
}

// Hackle: fine ridges along the way the crack ran, standing higher towards its
// front. In the reference they are carried by the spokes of the mesh laid out
// round the crack's origin, crackSheets[i].mark.z of them, and the face is smooth in
// between; the same is done here with the same noise, so that the ridges are
// the same ridges. Returns the slope they add along the sheet's two tangents.
fn crackHackle(i: i32, h: vec2f) -> vec2f {
  let par = crackSheets[i].mark;
  let seed = u32(par.x);
  let rr = length(h);
  if (rr < 1e-4) {
    return vec2f(0.0);
  }
  let tt = atan2(h.y, h.x);
  // How far the crack ran this way, and how near its front this point is.
  let front = crackSheets[i].v.w * (0.72 + 0.55 * rfbm(vec3f(cos(tt) * 1.7, sin(tt) * 1.7, 0.0) + f32(seed) * 3.1, 2, seed));
  let amp = par.y * 0.00014 * smoothstep(0.45, 1.0, clamp(rr / max(front, 1e-6), 0.0, 1.5));
  if (amp <= 0.0) {
    return vec2f(0.0);
  }
  let step = 2.0 * PI / par.z;
  let at = tt / step;
  let j = floor(at);
  var hgt: array<f32, 4>;
  for (var k = 0; k < 4; k++) {
    let a = (j + f32(k) - 1.0) * step;
    let r = 1.0 - abs(rvnoise(vec3f(cos(a) * 40.0, sin(a) * 40.0, rr * 25.0), seed + 3u));
    hgt[k] = r * r;
  }
  // The slope across the spokes, as the smooth-shaded mesh shows it.
  let across = mix(hgt[2] - hgt[0], hgt[3] - hgt[1], at - j) * 0.5 * amp / (rr * step);
  return across * vec2f(-sin(tt), cos(tt));
}

// Nearest crack along a ray inside the ice, between tMin and tMax. \`travelled\`
// is the length of the path up to ro: with it the size of a pixel at the hit is
// known, and with that how far outside a sheet's outline a ray may pass and
// still have the outline within its pixel.
fn crackHit(ro: vec3f, rd: vec3f, tMin: f32, tMax: f32, travelled: f32) -> CrackHit {
  var best: CrackHit;
  best.t = 1e9;
  best.n = vec3f(0.0, 1.0, 0.0);
  best.edge = 0.0;
  best.sheet = 0;
  best.uv = vec2f(0.0);
  var spot = vec2f(0.0); // the hit in the sheet's own frame
  var tilt = vec2f(0.0);  // the face's slope there, hackle apart
  for (var i = 0; i < CRACK_COUNT; i++) {
    // Does the ray come near what is open of the sheet at all, and soon enough?
    let ball = crackSheets[i].ball;
    let ob = ro - ball.xyz;
    let bs = dot(ob, rd);
    let cs = dot(ob, ob) - ball.w * ball.w;
    if ((cs > 0.0 && (bs > 0.0 || bs * bs < cs)) || -bs - ball.w > min(tMax, best.t)) {
      continue;
    }
    let half = crackSheets[i].o.w;
    let oc = ro - crackSheets[i].o.xyz;
    let u = crackSheets[i].u.xyz;
    let v = crackSheets[i].v.xyz;
    let n = cross(u, v);
    let curve = crackSheets[i].u.w;
    // The sheet is the paraboloid z = -(x^2 + y^2) / (2 curve) in its own frame.
    let lo = vec3f(dot(oc, u), dot(oc, v), dot(oc, n));
    let ld = vec3f(dot(rd, u), dot(rd, v), dot(rd, n));
    let a = dot(ld.xy, ld.xy) / (2.0 * curve);
    let b = ld.z + dot(lo.xy, ld.xy) / curve;
    let c = lo.z + dot(lo.xy, lo.xy) / (2.0 * curve);
    var roots = vec2f(-1.0);
    if (abs(a) < 1e-6) {
      if (abs(b) > 1e-7) {
        roots.x = -c / b;
      }
    } else {
      let disc = b * b - 4.0 * a * c;
      if (disc < 0.0) {
        continue;
      }
      let q = -0.5 * (b + select(-1.0, 1.0, b >= 0.0) * sqrt(disc));
      roots = vec2f(q / a, select(-1.0, c / q, abs(q) > 1e-12));
    }
    for (var k = 0; k < 2; k++) {
      let t = roots[k];
      if (t <= tMin || t >= tMax || t >= best.t) {
        continue;
      }
      let h = lo.xy + ld.xy * t;
      if (max(abs(h.x), abs(h.y)) >= half) {
        continue;
      }
      let uv = h / (2.0 * half) + 0.5;
      let tx = crackTexel(i, uv);
      let edge = (tx.r - 0.5) * (2.0 * CRACK_SPAN);
      let bend = h / curve;
      let cosn = max(abs(dot(rd, normalize(u * bend.x + v * bend.y + n))), 0.06);
      let reach = min((0.5 * (travelled + t) * g.camFwd.w + 0.0005 * g.p.crackRim) / cosn, 0.8 * CRACK_SPAN);
      if (edge < -reach) {
        continue;
      }
      best.t = t;
      best.edge = edge;
      best.sheet = i;
      best.uv = uv;
      spot = h;
      tilt = bend - (tx.gb - 0.5) * (2.0 * CRACK_SLOPE) * g.p.crackRelief;
    }
  }
  if (best.t < 1e8) {
    // (The hackle takes some working out: only for the crack that is met.)
    let i = best.sheet;
    let u = crackSheets[i].u.xyz;
    let v = crackSheets[i].v.xyz;
    let slope = tilt - crackHackle(i, spot) * g.p.crackRelief;
    best.n = normalize(u * slope.x + v * slope.y + cross(u, v));
  }
  return best;
}

// The direction, within the sheet, that leads straight away from its outline
// into the sheet. Only meaningful near the outline.
fn crackInward(ck: CrackHit) -> vec3f {
  let e = vec2f(0.75 / crackSheets[ck.sheet].tile.z, 0.0);
  let gx = crackTexel(ck.sheet, ck.uv + e.xy).r - crackTexel(ck.sheet, ck.uv - e.xy).r;
  let gy = crackTexel(ck.sheet, ck.uv + e.yx).r - crackTexel(ck.sheet, ck.uv - e.yx).r;
  let m = crackSheets[ck.sheet].u.xyz * gx + crackSheets[ck.sheet].v.xyz * gy;
  // Keep it in the plane of the face as it is tilted here.
  let p = m - ck.n * dot(m, ck.n);
  let l = length(p);
  if (l < 1e-5) {
    return normalize(crackSheets[ck.sheet].u.xyz - ck.n * dot(crackSheets[ck.sheet].u.xyz, ck.n));
  }
  return p / l;
}

fn sinhc(x: vec3f) -> vec3f {
  let big = sinh(min(x, vec3f(15.0))) / max(x, vec3f(1e-3));
  return select(big, 1.0 + x * x / 6.0, x < vec3f(0.05));
}

// Reflectance, per colour channel, of an air gap \`gap\` micrometres wide between
// two bodies of ice, for light meeting it at cosine \`cosi\` inside the ice.
fn airGapReflectance(cosIn: f32, gap: f32) -> vec3f {
  let n = g.p.ior;
  let cosi = clamp(cosIn, 0.02, 1.0);
  let s2 = n * n * (1.0 - cosi * cosi); // sin^2 of the angle inside the gap
  let lambda = vec3f(0.610, 0.550, 0.465); // micrometres
  if (s2 < 1.0) {
    // Below the critical angle: the reflections from the two faces interfere.
    let cosg = sqrt(1.0 - s2);
    let F = fresnel(cosi, 1.0 / n);
    let c = cos(4.0 * PI * gap * cosg / lambda);
    let fringes = 2.0 * F * (1.0 - c) / (1.0 + F * F - 2.0 * F * c);
    // Only the first order or so of fringes is ever seen as colour: beyond
    // that they crowd together, far finer than a pixel, and average to an
    // even sheen.
    return mix(fringes, vec3f(2.0 * F / (1.0 + F)), smoothstep(0.22, 0.6, gap * cosg));
  }
  // Beyond it: total reflection, frustrated where the gap is thin enough for
  // the light to tunnel across.
  let k0 = 2.0 * PI * gap / lambda;
  let q = (n * n - 1.0) * (n * n - 1.0) / (4.0 * n * n * cosi * cosi);
  let sc = sinhc(k0 * sqrt(s2 - 1.0));
  return 1.0 - 1.0 / (1.0 + q * k0 * k0 * sc * sc);
}
`,ye=`// Air bubbles frozen into the ice, the ones big enough to see singly: strings
// of beads, worms drawn out along the direction the ice grew, the bubbles of
// the clouds above and below the hollow, the combs of needles under the faces.
// They are data, the same bubbles as in the offline reference (see
// docs/target.md): a list of ellipsoids, round or drawn out along one of the
// axes, in the order of the cells of a grid laid over them, and for each cell
// where its bubbles start in the list and how many they are (start * 64 +
// count).
//
// A bubble is a small mirror wherever light meets it more obliquely than the
// critical angle, which is most of its disc: it shows whatever lies in the
// mirrored direction, and near the flame that is the flame, as a glint. Seen
// from far enough that it is smaller than a pixel, all that is left of it is
// how much of the flame's light it sends this way, and for a mirror ball that
// is the same in every direction: its disc times the light falling on it, over
// 4 pi.
//
// Rays are not bent by the bubbles; only their mirror reflection and the light
// their rims block are accounted for.
// Expects bubbleData, bubbleLight, bubbleGrid, the bubble_data chunk, ice_data,
// fresnel, flameMid, the lights chunk and peek().

const AXES = array<vec3f, 3>(vec3f(1.0, 0.0, 0.0), vec3f(0.0, 1.0, 0.0), vec3f(0.0, 0.0, 1.0));

struct Bubbles {
  stat: vec3f,  // studio light mirrored towards the eye
  flame: vec3f, // images of the flame in the bubbles' rims (live)
  glow: vec4f,  // flame light the bubbles send this way (glints, and what their rims pass on), as per-zone transfer
  tr: f32,      // share of the light from beyond that still gets through
}

// Flame light a small mirror ball at c sends along \`toEye\`, per unit of the
// light falling on it (how much of each zone's falls on it was worked out when
// the piece loaded: BubbleLight).
// Over the ball's whole disc it comes to the light falling on it over 4 pi; but
// the ball does not glow evenly. It shows the flame as a glint, at the one
// spot on it that faces half way between the flame and the eye, and is dark
// elsewhere. \`off\` is where on the disc this line of sight passes
// (from its middle, square to the line of sight), \`r\` the radius the disc is
// drawn with, \`spot\` the radius the glint is drawn with: no smaller than a
// pixel can show, so it neither flickers nor aliases.
//
// A bubble drawn out into a worm or a needle (\`tall\` times longer than wide,
// along \`axis\`) is a mirror rod instead: it keeps the light's climb or fall
// along its length, so it only sends light to an eye that looks along the same
// slope, and then more of it, all along its length: as a bright line down the
// rod, where its side faces half way between the lamp and the eye.
fn bubbleGlow(c: vec3f, toEye: vec3f, tall: f32, axis: vec3f, off: vec3f, r: f32, spot: f32) -> f32 {
  // (The flame's zones stand a centimetre or so apart: in a bubble their four
  // glints all but coincide. One is drawn, where the flame as a whole would
  // show, and shared out among the zones by how much of their light arrives.)
  let toLamp = normalize(flameMid - c);
  // Angle of incidence on the ball for light that ends up going to the eye.
  let turn = dot(toLamp, toEye);
  let cosi = sqrt(max(0.5 * (1.0 + turn), 0.0));
  // Where the glint sits: towards the lamp, as far out as the ball's
  // surface faces half way (kept inside the disc that is drawn).
  let side = toLamp - toEye * turn;
  let at = side * (min(r * sqrt(max(1.0 - cosi * cosi, 0.0)), max(r - spot, 0.0)) / max(length(side), 1e-5));
  let gap = off - at;
  var glint = exp(-dot(gap, gap) / (spot * spot)) * (r * r) / (spot * spot);
  let rod = smoothstep(1.5, 5.0, tall);
  if (rod > 0.0) {
    let slope = dot(toEye + toLamp, axis) / 0.16;
    glint = mix(glint, 7.05 * exp(-slope * slope) * rodLine(toEye + toLamp, axis, rodAcross(toEye, axis), off, r, spot), rod);
  }
  return glint * fresnel(cosi, 1.0 / g.p.ior) / (4.0 * PI);
}

// For a rod along \`axis\` seen along -toEye: the direction across it, in the
// plane of the picture.
fn rodAcross(toEye: vec3f, axis: vec3f) -> vec3f {
  let c = cross(toEye, axis);
  return c / max(length(c), 1e-4);
}

// How a rod's glint is spread across its width: a line where its side faces
// along \`half\` (the sum of the directions to the lamp and to the eye), \`spot\`
// wide, as bright as makes the rod send the same light in all.
fn rodLine(half: vec3f, axis: vec3f, across: vec3f, off: vec3f, r: f32, spot: f32) -> f32 {
  let h = half - axis * dot(half, axis);
  let at = r * dot(h, across) / max(length(h), 1e-4);
  let gap = (dot(off, across) - clamp(at, spot - r, r - spot)) / spot;
  return exp(-gap * gap) * 1.128 * r / spot;
}

// The same for the studio lights: each softbox, taken as a lamp of the same
// power, shows in the ball as a glint. The two strips behind the block are the
// ones that count: a bubble turns light that glances off it towards the eye
// completely, light that would have to come back from in front hardly at all.
// A softbox is no point, though. Its image lies on the bubble's rim and is
// drawn out along it: lit from behind against the dark, every bubble carries a
// cool crescent on either side, and the two crescents are what show it to be
// round. They are what picks the bubbles out where the flame's light does not
// reach.
fn bubbleRig(cW: vec3f, toEyeW: vec3f, tall: f32, axisW: vec3f, offW: vec3f, r: f32, spotIn: f32) -> vec3f {
  if (g.simAux.z > 0.5) {
    return vec3f(0.0);
  }
  let c = toRig(cW);
  let toEye = toRig(toEyeW);
  let axis = toRig(axisW);
  let off = toRig(offW);
  let rod = smoothstep(1.5, 5.0, tall);
  // (A softbox fills a fiftieth of all directions, and so its image a fiftieth
  // of the ball's disc: narrow across the rim, a third of the radius along it.)
  let spot = max(spotIn, 0.07 * r);
  let along = max(spotIn, 0.34 * r);
  var L = vec3f(0.0);
  for (var i = 0; i < LIGHT_COUNT; i++) {
    let level = lightLevel(i);
    if (level <= 0.0) {
      continue;
    }
    let lc = LIGHT_POS[i];
    let d = lc - c;
    let r2 = dot(d, d);
    let toLamp = d * inverseSqrt(r2);
    let turn = dot(toLamp, toEye);
    let cosi = sqrt(max(0.5 * (1.0 + turn), 0.0));
    // (A light the bubble would have to send back the way it came hardly shows in it.)
    let mirror = fresnel(cosi, 1.0 / g.p.ior);
    if (mirror < 0.06) {
      continue;
    }
    let out = (toLamp - toEye * turn) / max(length(toLamp - toEye * turn), 1e-5);
    let at = out * min(r * sqrt(max(1.0 - cosi * cosi, 0.0)), max(r - spot, 0.0));
    let gap = off - at;
    let gapOut = dot(gap, out);
    let gapAlong = dot(gap, cross(toEye, out));
    var glint = exp(-gapOut * gapOut / (spot * spot) - gapAlong * gapAlong / (along * along)) * (r * r) / (spot * along);
    if (rod > 0.0) {
      let slope = dot(toEye + toLamp, axis) / 0.45;
      glint = mix(glint, 2.5 * exp(-slope * slope) * rodLine(toEye + toLamp, axis, rodAcross(toEye, axis), off, r, spot), rod);
    }
    let E = level * SOFTBOX_MEAN * 4.0 * LIGHT_HALF[i].x * LIGHT_HALF[i].y * max(dot(normalize(lc), toLamp), 0.0) / r2;
    L += LIGHT_TINT[i] * (E * glint * mirror / (4.0 * PI));
  }
  // (0.92: what gets through the block's surface on the way in.)
  return L * 0.92;
}

// The bubbles along a straight stretch of ice, from ro along rd and \`len\` long.
// \`travelled\` is how far the light has come from the eye to ro (sets how large
// a bubble looks), \`filled\` the studio's light that fills the ice ahead
// (rigAround).
fn bubblesAlong(ro: vec3f, rd: vec3f, len: f32, travelled: f32, filled: vec3f, liveOnly: bool) -> Bubbles {
  var o = Bubbles(vec3f(0.0), vec3f(0.0), vec4f(0.0), 1.0);

  let safe = select(rd, vec3f(1e-6), abs(rd) < vec3f(1e-6));
  let inv = 1.0 / safe;
  // Enter the grid.
  let lo = (BUBBLE_ORIGIN - ro) * inv;
  let hi = (BUBBLE_ORIGIN + vec3f(BUBBLE_DIMS) * BUBBLE_CELL - ro) * inv;
  let tn = min(lo, hi);
  let tf = max(lo, hi);
  let t0 = max(max(max(tn.x, tn.y), tn.z), 0.0);
  let t1 = min(min(min(tf.x, tf.y), tf.z), len);
  if (t1 <= t0) {
    return o;
  }
  let start = (ro + rd * (t0 + 1e-5) - BUBBLE_ORIGIN) / BUBBLE_CELL;
  var cell = clamp(vec3i(floor(start)), vec3i(0), BUBBLE_DIMS - 1);
  let stepv = vec3i(select(vec3f(-1.0), vec3f(1.0), rd >= vec3f(0.0)));
  var tNext = ((vec3f(cell) + max(vec3f(stepv), vec3f(0.0))) * BUBBLE_CELL + BUBBLE_ORIGIN - ro) * inv;
  let tDelta = abs(BUBBLE_CELL * inv);
  var found = 0;

  for (var it = 0; it < 132; it++) {
    let ci = u32((cell.z * BUBBLE_DIMS.y + cell.y) * BUBBLE_DIMS.x + cell.x);
    let entry = bubbleGrid[ci];
    let count = min(entry & 63u, 40u);
    if (count > 0u) {
      let first = entry >> 6u;
      for (var j = 0u; j < count; j++) {
        let b = bubbleData[first + j];
        let rTrue = b.r * g.p.bubbleSize;
        // A bubble smaller than a pixel is drawn as a disc one pixel wide, and
        // counted for the share of that disc it really covers: it neither
        // sparkles on and off between frames nor shows as a jagged dot.
        let apart = ro - b.p;
        let nearest = -dot(apart, rd);
        let pix = (travelled + clamp(nearest, 0.0, len)) * g.camFwd.w;
        let r = max(rTrue, 0.75 * pix);
        // (Most bubbles of a cell the ray passes well clear of.)
        if (dot(apart, apart) - nearest * nearest > r * r * b.k * b.k) {
          continue;
        }
        // (A ball loses area as the square of its width; a needle, only as its width.)
        let rod = smoothstep(1.5, 5.0, b.k);
        let share = mix(rTrue / r, 1.0, rod) * rTrue / r;
        let axis = AXES[i32(b.axis)];
        let sc = vec3f(1.0) - axis * (1.0 - 1.0 / b.k);
        let oc = (ro - b.p) * sc;
        let dd = rd * sc;
        let qa = dot(dd, dd);
        let qb = dot(oc, dd);
        let disc = qb * qb - qa * (dot(oc, oc) - r * r);
        if (disc <= 0.0) {
          continue;
        }
        let th = (-qb - sqrt(disc)) / qa;
        if (th < 0.0004 || th > len) {
          continue;
        }
        let p = ro + rd * th;
        // A bubble lies in every cell it touches: count it in the one where it is met.
        if (any(clamp(vec3i(floor((p - BUBBLE_ORIGIN) / BUBBLE_CELL)), vec3i(0), BUBBLE_DIMS - 1) != cell)) {
          continue;
        }
        let n = normalize((p - b.p) * sc * sc);
        let cosi = dot(-rd, n);
        if (cosi <= 0.0) {
          continue;
        }
        let R = fresnel(cosi, 1.0 / g.p.ior);
        // How many pixels across it is. Below a couple, only its average is
        // left. Above that its rim shows: the ring where light meets it too
        // obliquely to pass, and mirrors. What the ring mirrors is half of all
        // there is round the bubble, squeezed into a pixel or two's width:
        // followed pixel by pixel it would break up into specks that jump
        // about as the block turns. So it is drawn as what it is on the
        // whole: the lights as points where they would show (bubbleGlow,
        // bubbleRig), and for the rest the average of the light round about.
        // Only a bubble that fills a fair part of the picture has its mirror
        // image looked up for real.
        let across = rTrue / max(pix, 1e-6);
        let big = smoothstep(1.5, 3.5, across);
        let huge = smoothstep(9.0, 15.0, across);
        let rel = p - b.p;
        // The bubbles in front of it dim it.
        let seen = o.tr;
        var flame = vec3f(0.0);
        // How much of this spot of the disc mirrors: on the whole the rim is
        // 0.44 of it; where the rim shows, the rim.
        let mirrors = share * mix(0.44, R, big);
        // In the thick of a cloud what the rim mirrors is more of the cloud,
        // lit as this bubble is: there a bubble is hardly darker than what it
        // hides. Elsewhere it mirrors a view much like the one it hides,
        // lights apart: it is taken to dim what is behind it by half, not to
        // black it out.
        let lightOf = bubbleLight[first + j];
        let hides = 0.5 * (1.0 - 0.85 * clamp(lightOf.swarm / 36.0, 0.0, 1.0));
        var block = mirrors * hides;
        if (!liveOnly) {
          // Light that comes from all sides is passed on by the rim as it is:
          // the flame's that has gone round, and the studio's that the frost
          // on the faces ahead sends in.
          o.glow += seen * mirrors * lightOf.around * (g.p.lightAround * 0.25 * INV_PI);
          o.stat += seen * mirrors * filled;
          if (huge < 1.0) {
            let off = rel - rd * dot(rel, rd);
            let spot = max(0.6 * pix, 0.1 * rTrue);
            let few = seen * share * (1.0 - huge);
            // (No two needles stand quite the same way. Each leans a few degrees
            // its own way, and so they catch a light one here and one there, not
            // all of a comb at once.)
            var shine = axis;
            if (rod > 0.0) {
              let lean = (hash3(vec3i(i32(b.seed), 71, 13)) - 0.5) * (0.36 * rod);
              shine = normalize(axis + lean - axis * dot(lean, axis));
            }
            // The flame's light as it reaches the bubble, past whatever lies between.
            o.glow += few * lightOf.glow * bubbleGlow(b.p, -rd, b.k, shine, off, r, spot);
            o.stat += few * bubbleRig(b.p, -rd, b.k, shine, off, r, spot);
          }
        }
        if (huge > 0.0) {
          let pk = peek(p + n * 0.0003, reflect(rd, n), travelled + th, liveOnly);
          o.stat += seen * R * huge * pk.stat;
          o.glow += seen * R * huge * pk.xf;
          flame += huge * R * pk.flame;
        }
        o.flame += seen * flame;
        o.tr *= 1.0 - block;
        found++;
      }
    }
    if (found >= 6) {
      break;
    }
    var t = 0.0;
    if (tNext.x < tNext.y && tNext.x < tNext.z) {
      t = tNext.x;
      tNext.x += tDelta.x;
      cell.x += stepv.x;
    } else if (tNext.y < tNext.z) {
      t = tNext.y;
      tNext.y += tDelta.y;
      cell.y += stepv.y;
    } else {
      t = tNext.z;
      tNext.z += tDelta.z;
      cell.z += stepv.z;
    }
    if (t > t1 || any(cell < vec3i(0)) || any(cell >= BUBBLE_DIMS)) {
      break;
    }
  }
  return o;
}
`,be=`// A bubble as exported (bubbles.bin), and what is worked out about its light
// when the piece loads (bake_bubbles.wgsl): the part that does not depend on
// where the eye is.

struct Bubble {
  p: vec3f,   // centre
  r: f32,     // radius across
  k: f32,     // how many times longer than wide
  axis: f32,  // the axis it is drawn out along (0 = x, 1 = y, 2 = z)
  seed: f32,  // a number of its own
}

struct BubbleLight {
  glow: vec4f,   // the flame's light as it reaches the bubble, past whatever lies between: per zone, per unit of the zone's intensity (1/m^2)
  around: vec4f, // each zone's light there that has gone round (as in the light volumes)
  swarm: f32,    // what the bubbles of the cloud round it scatter on the whole (1/m)
}
`,xe=`// How much of the flame's light reaches each bubble does not depend on where
// the eye is: it is read off the light volumes once, when they have been
// baked, and kept with the bubble. The camera pass then has nothing to look up
// for a bubble it meets.

#include "globals"
#include "bubble_data"
#include "ice_data"

@group(0) @binding(1) var lightDirectTex: texture_3d<f32>;
@group(0) @binding(2) var lightIndirectTex: texture_3d<f32>;
@group(0) @binding(3) var auxTex: texture_3d<f32>;
@group(0) @binding(4) var sampClamp: sampler;
@group(0) @binding(5) var<storage, read> zones: array<i32, 32>;
@group(0) @binding(6) var<storage, read> bubbleData: array<Bubble>;
@group(0) @binding(7) var<storage, read_write> bubbleLight: array<BubbleLight>;

#include "zones"

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= arrayLength(&bubbleLight)) {
    return;
  }
  let p = bubbleData[id.x].p;
  let uvw = (p - g.bmin.xyz) / (g.bmax.xyz - g.bmin.xyz);
  let reach = textureSampleLevel(lightDirectTex, sampClamp, uvw, 0.0);
  let env = textureSampleLevel(auxTex, sampClamp, uvw, 0.0).zw;
  var glow = vec4f(0.0);
  for (var k = 0; k < 4; k++) {
    let d = p - loadZone(k).pos;
    glow[k] = reach[k] / max(dot(d, d), 1e-4);
  }
  bubbleLight[id.x] = BubbleLight(
    glow,
    textureSampleLevel(lightIndirectTex, sampClamp, uvw, 0.0),
    env.x * AIR_GRAIN_MEAN.x + env.y * AIR_GRAIN_MEAN.y);
}
`,Se=`// The air in the ice, as baked (see airInIce in shape.wgsl and bake_sdf.wgsl):
// g = what the clouds' bubbles scatter on the whole (against the sum of
// AIR_GRAIN_MEAN), 0..1. For the light bake, which follows the light through
// the clouds without their structure; the camera pass draws the bubbles one by
// one. Expects airTex, sampClamp and the ice_field chunk.

fn airAt(p: vec3f) -> vec4f {
  return textureSampleLevel(airTex, sampClamp, sdfUVW(p), 0.0);
}
`,Ce=`// Generated by \`python3 offline/build_scene.py -- export=1\`. Do not edit: the fractures and
// bubbles here are the ones in the offline reference (docs/target.md).

const CRACK_COUNT: i32 = 39;
// the atlas of the sheets (cracks.png): its size, and what its channels span
const CRACK_ATLAS: vec2f = vec2f(2048.0, 1480.0);
const CRACK_SPAN: f32 = 0.0030;   // red: distance to the outline, metres either way
const CRACK_SLOPE: f32 = 0.250;  // green, blue: slope of the relief either way

// The block's shape: seed of its noise, the planes it was cut along (xyz = normal, w = offset),
// the chips knocked out of its edges (xyz = centre of the scoop, w = radius).
const REF_SEED: u32 = 7u;
const CUT_COUNT: i32 = 9;
const CUTS = array<vec4f, 9>(
  vec4f(0.600330, 0.550303, 0.580319, 0.183534),
  vec4f(-0.500651, 0.750977, -0.430560, 0.195199),
  vec4f(-0.621743, -0.501406, 0.601687, 0.183172),
  vec4f(0.749775, 0.049985, -0.659802, 0.139394),
  vec4f(0.079964, 0.719676, 0.689690, 0.177336),
  vec4f(-0.982114, 0.170367, 0.080173, 0.135487),
  vec4f(0.550303, -0.600330, -0.580319, 0.183935),
  vec4f(-0.698569, 0.099796, 0.708549, 0.151214),
  vec4f(0.299940, -0.799840, 0.519896, 0.196238));
const CHIP_COUNT: i32 = 57;
const CHIPS = array<vec4f, 57>(
  vec4f(-0.060454, -0.162035, -0.103490, 0.015664),
  vec4f(-0.043333, -0.161725, -0.097782, 0.008617),
  vec4f(0.064386, -0.161717, -0.098391, 0.011195),
  vec4f(-0.102150, -0.161977, -0.097346, 0.007178),
  vec4f(-0.055547, -0.160871, -0.096543, 0.006410),
  vec4f(0.072611, -0.160697, -0.096454, 0.005282),
  vec4f(0.053190, -0.163447, 0.103249, 0.015013),
  vec4f(-0.096965, -0.161163, 0.098415, 0.008696),
  vec4f(0.019798, -0.162294, 0.097208, 0.008933),
  vec4f(-0.021450, -0.159492, 0.097492, 0.005834),
  vec4f(0.035687, -0.161227, 0.099165, 0.007905),
  vec4f(0.094139, 0.160137, -0.095443, 0.003535),
  vec4f(-0.019590, 0.161970, -0.096697, 0.006844),
  vec4f(0.055291, 0.159839, -0.096635, 0.006672),
  vec4f(-0.015792, 0.163967, -0.102441, 0.016573),
  vec4f(0.004202, 0.160640, -0.098410, 0.007733),
  vec4f(0.068316, 0.159870, -0.095444, 0.004067),
  vec4f(0.002861, 0.163153, 0.098068, 0.012170),
  vec4f(0.098587, 0.159576, 0.095930, 0.003799),
  vec4f(0.003415, 0.162344, 0.098983, 0.009778),
  vec4f(-0.019438, 0.163011, 0.096930, 0.009546),
  vec4f(0.067329, 0.162598, 0.099550, 0.009817),
  vec4f(-0.112277, -0.141978, -0.096192, 0.005507),
  vec4f(-0.112696, 0.029920, -0.098393, 0.007109),
  vec4f(-0.117149, -0.099891, -0.099247, 0.012165),
  vec4f(-0.114499, 0.130620, -0.097548, 0.008094),
  vec4f(0.111265, -0.151612, -0.095009, 0.002764),
  vec4f(0.111824, -0.105540, -0.096151, 0.004507),
  vec4f(0.113034, 0.049936, -0.099757, 0.010999),
  vec4f(0.115553, 0.111867, -0.098998, 0.014422),
  vec4f(-0.113480, 0.114648, 0.099244, 0.008620),
  vec4f(-0.112481, 0.043845, 0.097697, 0.006565),
  vec4f(-0.115478, -0.054615, 0.101605, 0.014711),
  vec4f(-0.111824, -0.090162, 0.095587, 0.004347),
  vec4f(0.114670, -0.126053, 0.099235, 0.009935),
  vec4f(0.112334, 0.012489, 0.096107, 0.005339),
  vec4f(0.111601, 0.024981, 0.096793, 0.005060),
  vec4f(0.111413, -0.132321, 0.095595, 0.003439),
  vec4f(0.112064, -0.020599, 0.098084, 0.007235),
  vec4f(-0.117031, -0.164181, 0.032750, 0.014094),
  vec4f(-0.111302, -0.159471, 0.006791, 0.003889),
  vec4f(-0.117693, -0.165240, 0.041543, 0.014394),
  vec4f(-0.114540, -0.161910, -0.059324, 0.009135),
  vec4f(-0.112403, -0.160203, -0.087732, 0.005350),
  vec4f(-0.113242, 0.161368, 0.062160, 0.008029),
  vec4f(-0.113447, 0.161545, 0.039983, 0.010145),
  vec4f(-0.115304, 0.161532, -0.060760, 0.010105),
  vec4f(-0.112581, 0.162321, 0.050593, 0.009533),
  vec4f(-0.112871, 0.163489, -0.008457, 0.008059),
  vec4f(0.111529, -0.160309, -0.070518, 0.005474),
  vec4f(0.114607, -0.161022, -0.059464, 0.009112),
  vec4f(0.114975, -0.162332, 0.006807, 0.010710),
  vec4f(0.112309, -0.158969, 0.090164, 0.003463),
  vec4f(0.112600, -0.160357, 0.078012, 0.006351),
  vec4f(0.112109, 0.160134, 0.071601, 0.004245),
  vec4f(0.118006, 0.163104, 0.044308, 0.015046),
  vec4f(0.118632, 0.161939, -0.032066, 0.015953));
// Corners where frost has built up: xyz = which corner (signs), w = reach (m); and how heavily.
const FROST_COUNT: i32 = 6;
const FROST_CORNER = array<vec4f, 6>(
  vec4f(-1.000000, 1.000000, 1.000000, 0.125000),
  vec4f(1.000000, -1.000000, 1.000000, 0.105000),
  vec4f(1.000000, 1.000000, -1.000000, 0.095000),
  vec4f(-1.000000, -1.000000, -1.000000, 0.090000),
  vec4f(1.000000, 1.000000, 1.000000, 0.050000),
  vec4f(-1.000000, -1.000000, 1.000000, 0.060000));
const FROST_WEIGHT = array<f32, 6>(1.000, 0.900, 0.800, 0.700, 0.550, 0.600);
// How heavily frost has also taken in uneven patches all over the faces.
const FROST_PATCHES: f32 = 0.850;

// The hollow (cavity.wgsl), as the melt model leaves it (offline/melt_hollow.py). Its wall's distance
// from the point on the axis at height HOLLOW_MID is the sum of HOLLOW_COEF[n] * cos(n * angle), the
// angle measured from straight down. HOLLOW_PROFILE: the wall at HOLLOW_N points evenly spaced along
// its profile, from its lowest point to its top, HOLLOW_S3 metres of arc in all: xy = radius and
// height, zw = the normal into the ice. HOLLOW_ARC: how far along the profile the wall is at
// HOLLOW_M angles evenly spaced from straight down to straight up. Then the level of the meltwater
// pooled in it, its top, the radius of a sphere about (0, HOLLOW_MID, 0) that holds it, and an
// ellipsoid that holds it and none of the block's faces.
const HOLLOW_MID: f32 = -0.002500;
const HOLLOW_K: i32 = 11;
const HOLLOW_COEF = array<f32, 11>(0.0407355, -0.0002334, 0.0112611, 0.0000428, 0.0032859, -0.0000667, 0.0010340, 0.0001487, 0.0004383, 0.0000679, 0.0002288);
const HOLLOW_S3: f32 = 0.139835;
const HOLLOW_N: i32 = 129;
const HOLLOW_PROFILE = array<vec4f, 129>(
  vec4f(0.000000, -0.059443, 0.00000, -1.00000),
  vec4f(0.001091, -0.059396, 0.08522, -0.99636),
  vec4f(0.002174, -0.059257, 0.16839, -0.98572),
  vec4f(0.003243, -0.059030, 0.24770, -0.96884),
  vec4f(0.004289, -0.058718, 0.32178, -0.94681),
  vec4f(0.005310, -0.058329, 0.38976, -0.92092),
  vec4f(0.006301, -0.057869, 0.45124, -0.89240),
  vec4f(0.007259, -0.057345, 0.50621, -0.86241),
  vec4f(0.008185, -0.056765, 0.55495, -0.83188),
  vec4f(0.009077, -0.056135, 0.59789, -0.80157),
  vec4f(0.009936, -0.055461, 0.63556, -0.77205),
  vec4f(0.010764, -0.054748, 0.66849, -0.74372),
  vec4f(0.011562, -0.054002, 0.69721, -0.71687),
  vec4f(0.012331, -0.053226, 0.72220, -0.69168),
  vec4f(0.013074, -0.052425, 0.74390, -0.66829),
  vec4f(0.013792, -0.051602, 0.76270, -0.64675),
  vec4f(0.014488, -0.050759, 0.77894, -0.62710),
  vec4f(0.015163, -0.049901, 0.79291, -0.60933),
  vec4f(0.015820, -0.049028, 0.80489, -0.59343),
  vec4f(0.016460, -0.048143, 0.81510, -0.57933),
  vec4f(0.017086, -0.047247, 0.82376, -0.56694),
  vec4f(0.017699, -0.046343, 0.83107, -0.55617),
  vec4f(0.018302, -0.045432, 0.83724, -0.54683),
  vec4f(0.018895, -0.044514, 0.84249, -0.53872),
  vec4f(0.019479, -0.043591, 0.84702, -0.53157),
  vec4f(0.020056, -0.042664, 0.85107, -0.52505),
  vec4f(0.020626, -0.041732, 0.85492, -0.51876),
  vec4f(0.021190, -0.040796, 0.85882, -0.51228),
  vec4f(0.021745, -0.039855, 0.86304, -0.50513),
  vec4f(0.022293, -0.038910, 0.86783, -0.49686),
  vec4f(0.022830, -0.037959, 0.87338, -0.48704),
  vec4f(0.023356, -0.037001, 0.87980, -0.47534),
  vec4f(0.023868, -0.036036, 0.88713, -0.46152),
  vec4f(0.024364, -0.035063, 0.89527, -0.44553),
  vec4f(0.024841, -0.034080, 0.90404, -0.42745),
  vec4f(0.025297, -0.033087, 0.91318, -0.40756),
  vec4f(0.025731, -0.032085, 0.92238, -0.38629),
  vec4f(0.026141, -0.031072, 0.93132, -0.36420),
  vec4f(0.026527, -0.030050, 0.93972, -0.34195),
  vec4f(0.026888, -0.029019, 0.94733, -0.32024),
  vec4f(0.027227, -0.027981, 0.95400, -0.29980),
  vec4f(0.027544, -0.026935, 0.95962, -0.28130),
  vec4f(0.027842, -0.025884, 0.96416, -0.26531),
  vec4f(0.028125, -0.024829, 0.96765, -0.25229),
  vec4f(0.028395, -0.023770, 0.97016, -0.24248),
  vec4f(0.028656, -0.022710, 0.97178, -0.23591),
  vec4f(0.028911, -0.021647, 0.97266, -0.23225),
  vec4f(0.029164, -0.020585, 0.97298, -0.23087),
  vec4f(0.029416, -0.019522, 0.97301, -0.23078),
  vec4f(0.029668, -0.018459, 0.97302, -0.23072),
  vec4f(0.029920, -0.017395, 0.97335, -0.22933),
  vec4f(0.030168, -0.016332, 0.97428, -0.22536),
  vec4f(0.030411, -0.015266, 0.97598, -0.21786),
  vec4f(0.030643, -0.014199, 0.97848, -0.20636),
  vec4f(0.030860, -0.013128, 0.98159, -0.19100),
  vec4f(0.031059, -0.012054, 0.98502, -0.17241),
  vec4f(0.031236, -0.010976, 0.98843, -0.15170),
  vec4f(0.031390, -0.009895, 0.99149, -0.13020),
  vec4f(0.031521, -0.008810, 0.99401, -0.10933),
  vec4f(0.031630, -0.007723, 0.99592, -0.09029),
  vec4f(0.031719, -0.006634, 0.99726, -0.07396),
  vec4f(0.031793, -0.005544, 0.99816, -0.06065),
  vec4f(0.031853, -0.004453, 0.99874, -0.05011),
  vec4f(0.031903, -0.003362, 0.99914, -0.04149),
  vec4f(0.031944, -0.002270, 0.99944, -0.03351),
  vec4f(0.031976, -0.001178, 0.99970, -0.02467),
  vec4f(0.031997, -0.000086, 0.99991, -0.01353),
  vec4f(0.032004, 0.001006, 1.00000, 0.00108),
  vec4f(0.031993, 0.002099, 0.99980, 0.01984),
  vec4f(0.031959, 0.003191, 0.99908, 0.04287),
  vec4f(0.031898, 0.004281, 0.99756, 0.06975),
  vec4f(0.031806, 0.005370, 0.99503, 0.09956),
  vec4f(0.031680, 0.006455, 0.99139, 0.13098),
  vec4f(0.031519, 0.007535, 0.98671, 0.16248),
  vec4f(0.031325, 0.008611, 0.98130, 0.19248),
  vec4f(0.031100, 0.009679, 0.97561, 0.21951),
  vec4f(0.030847, 0.010742, 0.97017, 0.24244),
  vec4f(0.030572, 0.011799, 0.96547, 0.26053),
  vec4f(0.030280, 0.012852, 0.96185, 0.27359),
  vec4f(0.029976, 0.013901, 0.95943, 0.28194),
  vec4f(0.029665, 0.014949, 0.95812, 0.28636),
  vec4f(0.029351, 0.015995, 0.95764, 0.28797),
  vec4f(0.029036, 0.017041, 0.95762, 0.28804),
  vec4f(0.028722, 0.018088, 0.95768, 0.28783),
  vec4f(0.028407, 0.019134, 0.95750, 0.28842),
  vec4f(0.028091, 0.020179, 0.95685, 0.29059),
  vec4f(0.027772, 0.021224, 0.95555, 0.29483),
  vec4f(0.027446, 0.022267, 0.95352, 0.30132),
  vec4f(0.027112, 0.023307, 0.95073, 0.31003),
  vec4f(0.026768, 0.024344, 0.94717, 0.32073),
  vec4f(0.026411, 0.025376, 0.94290, 0.33307),
  vec4f(0.026040, 0.026404, 0.93799, 0.34666),
  vec4f(0.025653, 0.027426, 0.93254, 0.36108),
  vec4f(0.025251, 0.028441, 0.92665, 0.37592),
  vec4f(0.024832, 0.029450, 0.92046, 0.39083),
  vec4f(0.024397, 0.030452, 0.91408, 0.40553),
  vec4f(0.023946, 0.031447, 0.90761, 0.41981),
  vec4f(0.023480, 0.032435, 0.90113, 0.43355),
  vec4f(0.022999, 0.033416, 0.89468, 0.44671),
  vec4f(0.022504, 0.034390, 0.88826, 0.45934),
  vec4f(0.021996, 0.035357, 0.88185, 0.47153),
  vec4f(0.021474, 0.036317, 0.87538, 0.48344),
  vec4f(0.020939, 0.037270, 0.86875, 0.49526),
  vec4f(0.020392, 0.038215, 0.86184, 0.50718),
  vec4f(0.019831, 0.039153, 0.85453, 0.51940),
  vec4f(0.019257, 0.040082, 0.84666, 0.53214),
  vec4f(0.018668, 0.041002, 0.83807, 0.54557),
  vec4f(0.018064, 0.041913, 0.82859, 0.55985),
  vec4f(0.017444, 0.042812, 0.81806, 0.57513),
  vec4f(0.016807, 0.043700, 0.80628, 0.59153),
  vec4f(0.016152, 0.044573, 0.79306, 0.60914),
  vec4f(0.015476, 0.045432, 0.77818, 0.62804),
  vec4f(0.014779, 0.046273, 0.76140, 0.64828),
  vec4f(0.014059, 0.047095, 0.74247, 0.66988),
  vec4f(0.013315, 0.047894, 0.72109, 0.69284),
  vec4f(0.012545, 0.048669, 0.69695, 0.71712),
  vec4f(0.011747, 0.049416, 0.66971, 0.74263),
  vec4f(0.010922, 0.050131, 0.63898, 0.76923),
  vec4f(0.010066, 0.050811, 0.60436, 0.79671),
  vec4f(0.009181, 0.051450, 0.56546, 0.82478),
  vec4f(0.008264, 0.052044, 0.52187, 0.85302),
  vec4f(0.007317, 0.052588, 0.47327, 0.88092),
  vec4f(0.006340, 0.053077, 0.41941, 0.90780),
  vec4f(0.005334, 0.053503, 0.36020, 0.93287),
  vec4f(0.004303, 0.053862, 0.29581, 0.95525),
  vec4f(0.003248, 0.054147, 0.22666, 0.97397),
  vec4f(0.002176, 0.054355, 0.15354, 0.98814),
  vec4f(0.001091, 0.054482, 0.07753, 0.99699),
  vec4f(0.000000, 0.054524, 0.00000, 1.00000));
const HOLLOW_M: i32 = 129;
const HOLLOW_ARC = array<f32, 129>(
  0.000000, 0.001399, 0.002804, 0.004223, 0.005659, 0.007116, 0.008592, 0.010087,
  0.011595, 0.013113, 0.014634, 0.016150, 0.017655, 0.019144, 0.020609, 0.022047,
  0.023455, 0.024830, 0.026172, 0.027480, 0.028756, 0.030002, 0.031220, 0.032412,
  0.033581, 0.034729, 0.035859, 0.036971, 0.038068, 0.039150, 0.040219, 0.041274,
  0.042315, 0.043343, 0.044356, 0.045354, 0.046336, 0.047303, 0.048252, 0.049185,
  0.050102, 0.051003, 0.051889, 0.052762, 0.053622, 0.054472, 0.055311, 0.056143,
  0.056967, 0.057786, 0.058599, 0.059408, 0.060213, 0.061015, 0.061813, 0.062609,
  0.063402, 0.064193, 0.064982, 0.065768, 0.066554, 0.067338, 0.068121, 0.068904,
  0.069688, 0.070473, 0.071260, 0.072049, 0.072841, 0.073636, 0.074434, 0.075236,
  0.076041, 0.076849, 0.077660, 0.078474, 0.079292, 0.080112, 0.080935, 0.081762,
  0.082593, 0.083427, 0.084267, 0.085111, 0.085963, 0.086822, 0.087691, 0.088569,
  0.089460, 0.090365, 0.091284, 0.092220, 0.093172, 0.094143, 0.095133, 0.096141,
  0.097169, 0.098216, 0.099283, 0.100369, 0.101474, 0.102599, 0.103745, 0.104912,
  0.106101, 0.107313, 0.108549, 0.109811, 0.111099, 0.112415, 0.113758, 0.115128,
  0.116525, 0.117947, 0.119392, 0.120857, 0.122337, 0.123829, 0.125327, 0.126826,
  0.128321, 0.129807, 0.131281, 0.132741, 0.134185, 0.135614, 0.137029, 0.138435,
  0.139835);
const POOL_Y: f32 = -0.05250;
const HOLLOW_TOP: f32 = 0.05452;
const HOLLOW_BOUND: f32 = 0.05752;
const CAVITY_MID: vec3f = vec3f(0.0, -0.00250, 0.0);
const CAVITY_RAD: vec3f = vec3f(0.06000, 0.08498, 0.06000);

// Beads of meltwater on the wall of the hollow: x = how far up the wall's profile (m of arc from
// its lowest point), y = azimuth (rad), z = radius of the bead (m), w = the wall's radius there (m).
const BEAD_COUNT: i32 = 170;
const BEADS = array<vec4f, 170>(
  vec4f(0.131222, 3.615194, 0.001216, 0.008156),
  vec4f(0.111760, 4.416086, 0.001723, 0.020776),
  vec4f(0.067953, 2.608078, 0.001815, 0.031863),
  vec4f(0.056248, 4.207579, 0.000538, 0.030287),
  vec4f(0.107879, 0.410386, 0.001130, 0.022629),
  vec4f(0.130380, 2.944739, 0.001277, 0.008868),
  vec4f(0.078635, 4.592059, 0.000397, 0.031682),
  vec4f(0.082775, 5.856644, 0.000345, 0.030907),
  vec4f(0.091454, 3.460445, 0.000385, 0.028498),
  vec4f(0.042822, 1.228672, 0.001302, 0.026956),
  vec4f(0.070427, 4.714192, 0.001106, 0.031960),
  vec4f(0.112384, 2.926809, 0.001679, 0.020462),
  vec4f(0.097046, 4.032727, 0.000763, 0.026826),
  vec4f(0.063504, 4.676526, 0.000734, 0.031536),
  vec4f(0.106248, 3.164563, 0.001142, 0.023358),
  vec4f(0.061705, 5.307589, 0.001195, 0.031313),
  vec4f(0.101185, 0.216077, 0.001241, 0.025405),
  vec4f(0.085324, 3.504923, 0.001763, 0.030249),
  vec4f(0.085807, 2.642892, 0.000509, 0.030115),
  vec4f(0.051234, 2.706450, 0.001439, 0.029138),
  vec4f(0.069605, 2.335005, 0.001605, 0.031933),
  vec4f(0.122140, 2.369633, 0.001007, 0.014918),
  vec4f(0.075130, 4.307382, 0.000639, 0.031969),
  vec4f(0.053618, 3.107205, 0.000526, 0.029688),
  vec4f(0.114882, 5.199834, 0.001400, 0.019164),
  vec4f(0.070876, 2.345867, 0.000922, 0.031972),
  vec4f(0.054045, 4.439251, 0.001178, 0.029787),
  vec4f(0.103556, 5.136064, 0.000808, 0.024489),
  vec4f(0.097619, 1.546692, 0.001033, 0.026642),
  vec4f(0.092178, 1.621909, 0.000843, 0.028289),
  vec4f(0.091446, 1.276541, 0.001397, 0.028500),
  vec4f(0.052792, 1.610458, 0.000377, 0.029498),
  vec4f(0.108196, 4.458341, 0.000523, 0.022484),
  vec4f(0.054624, 4.827089, 0.001427, 0.029920),
  vec4f(0.094464, 3.901272, 0.001959, 0.027620),
  vec4f(0.057290, 1.614831, 0.000799, 0.030514),
  vec4f(0.033250, 2.772972, 0.001029, 0.023061),
  vec4f(0.032812, 1.091524, 0.001038, 0.022849),
  vec4f(0.019461, 1.154467, 0.000488, 0.015698),
  vec4f(0.018186, 2.878787, 0.000486, 0.014926),
  vec4f(0.110647, 1.156528, 0.001004, 0.021324),
  vec4f(0.066062, 5.132391, 0.000806, 0.031755),
  vec4f(0.122666, 4.199191, 0.000594, 0.014577),
  vec4f(0.087799, 4.851913, 0.000906, 0.029550),
  vec4f(0.121798, 0.718527, 0.000659, 0.015137),
  vec4f(0.115227, 5.749710, 0.002381, 0.018979),
  vec4f(0.095606, 4.262548, 0.001583, 0.027276),
  vec4f(0.088693, 2.109429, 0.000885, 0.029293),
  vec4f(0.102521, 4.360035, 0.001300, 0.024898),
  vec4f(0.106256, 2.115452, 0.000388, 0.023355),
  vec4f(0.038311, 1.909573, 0.001350, 0.025327),
  vec4f(0.049509, 5.645980, 0.001793, 0.028737),
  vec4f(0.064357, 0.020588, 0.001197, 0.031620),
  vec4f(0.033340, 5.023354, 0.001082, 0.023104),
  vec4f(0.048220, 5.901292, 0.001010, 0.028431),
  vec4f(0.031803, 5.121021, 0.000434, 0.022353),
  vec4f(0.020582, 3.456245, 0.001265, 0.016359),
  vec4f(0.049014, 4.804708, 0.000993, 0.028621),
  vec4f(0.091196, 2.857029, 0.001283, 0.028572),
  vec4f(0.106518, 3.994059, 0.001144, 0.023239),
  vec4f(0.102616, 4.388341, 0.000742, 0.024861),
  vec4f(0.130923, 4.483684, 0.000889, 0.008411),
  vec4f(0.049540, 2.948607, 0.001280, 0.028745),
  vec4f(0.050649, 1.919457, 0.000388, 0.029003),
  vec4f(0.048639, 1.086797, 0.000372, 0.028532),
  vec4f(0.041894, 4.641832, 0.001352, 0.026655),
  vec4f(0.084457, 3.183851, 0.000386, 0.030483),
  vec4f(0.121630, 2.979185, 0.001217, 0.015244),
  vec4f(0.087141, 5.436915, 0.001288, 0.029738),
  vec4f(0.078447, 2.318525, 0.001166, 0.031706),
  vec4f(0.047904, 5.105985, 0.000835, 0.028355),
  vec4f(0.131594, 2.009932, 0.000348, 0.007835),
  vec4f(0.034636, 0.514542, 0.001579, 0.023718),
  vec4f(0.085308, 4.065941, 0.000669, 0.030253),
  vec4f(0.105866, 3.702586, 0.001215, 0.023524),
  vec4f(0.039961, 3.661377, 0.000860, 0.025971),
  vec4f(0.090037, 5.133114, 0.000454, 0.028905),
  vec4f(0.103659, 2.532234, 0.000608, 0.024447),
  vec4f(0.080823, 4.314414, 0.000937, 0.031328),
  vec4f(0.113673, 5.804782, 0.000415, 0.019801),
  vec4f(0.037051, 5.335399, 0.001338, 0.024801),
  vec4f(0.055932, 1.209479, 0.001392, 0.030217),
  vec4f(0.024740, 1.076178, 0.000855, 0.018685),
  vec4f(0.105064, 2.750062, 0.000461, 0.023867),
  vec4f(0.133204, 4.716926, 0.000721, 0.006409),
  vec4f(0.053375, 4.909659, 0.000524, 0.029632),
  vec4f(0.035699, 2.863565, 0.001054, 0.024206),
  vec4f(0.036066, 0.874107, 0.000624, 0.024370),
  vec4f(0.042149, 0.817474, 0.000830, 0.026740),
  vec4f(0.086192, 1.764814, 0.000339, 0.030008),
  vec4f(0.106215, 1.607479, 0.001269, 0.023373),
  vec4f(0.064764, 5.573965, 0.001347, 0.031657),
  vec4f(0.103929, 1.590381, 0.000459, 0.024337),
  vec4f(0.088052, 5.878491, 0.000777, 0.029477),
  vec4f(0.072945, 0.827554, 0.002348, 0.032003),
  vec4f(0.031720, 5.691029, 0.000418, 0.022312),
  vec4f(0.055828, 5.893371, 0.000563, 0.030194),
  vec4f(0.089139, 0.421298, 0.000948, 0.029164),
  vec4f(0.083474, 4.631986, 0.001789, 0.030736),
  vec4f(0.035028, 5.107321, 0.001281, 0.023900),
  vec4f(0.122462, 6.232908, 0.000603, 0.014709),
  vec4f(0.128528, 5.942249, 0.001208, 0.010368),
  vec4f(0.064670, 2.354725, 0.001163, 0.031649),
  vec4f(0.069702, 2.426057, 0.000793, 0.031936),
  vec4f(0.023653, 4.737479, 0.001573, 0.018093),
  vec4f(0.111824, 1.445800, 0.000567, 0.020744),
  vec4f(0.052542, 4.779562, 0.000727, 0.029440),
  vec4f(0.092075, 1.172257, 0.000702, 0.028318),
  vec4f(0.106365, 1.862114, 0.001025, 0.023307),
  vec4f(0.064483, 3.631419, 0.000589, 0.031632),
  vec4f(0.088894, 3.706437, 0.000793, 0.029235),
  vec4f(0.025912, 6.092960, 0.000531, 0.019315),
  vec4f(0.040217, 6.229772, 0.001045, 0.026066),
  vec4f(0.134220, 5.969452, 0.000348, 0.005476),
  vec4f(0.087913, 4.413278, 0.000683, 0.029517),
  vec4f(0.016903, 0.221399, 0.000927, 0.014123),
  vec4f(0.040477, 2.094009, 0.000380, 0.026161),
  vec4f(0.126642, 2.734496, 0.000889, 0.011809),
  vec4f(0.017517, 1.539489, 0.002325, 0.014511),
  vec4f(0.092031, 0.585610, 0.000663, 0.028331),
  vec4f(0.042464, 0.159807, 0.000740, 0.026842),
  vec4f(0.028340, 0.978688, 0.001329, 0.020593),
  vec4f(0.056000, 0.543744, 0.002012, 0.030232),
  vec4f(0.081470, 3.882461, 0.000414, 0.031199),
  vec4f(0.085812, 5.983050, 0.002053, 0.030114),
  vec4f(0.078102, 0.095078, 0.001315, 0.031747),
  vec4f(0.031746, 4.354698, 0.002043, 0.022325),
  vec4f(0.070203, 1.112474, 0.000567, 0.031953),
  vec4f(0.132681, 1.533949, 0.001287, 0.006879),
  vec4f(0.053425, 3.173978, 0.000309, 0.029644),
  vec4f(0.040129, 4.476501, 0.001455, 0.026033),
  vec4f(0.123041, 1.990255, 0.001033, 0.014329),
  vec4f(0.076339, 0.606425, 0.000587, 0.031906),
  vec4f(0.085279, 0.342389, 0.000883, 0.030261),
  vec4f(0.068179, 5.977071, 0.001382, 0.031874),
  vec4f(0.034439, 2.560326, 0.002085, 0.023626),
  vec4f(0.103200, 3.619482, 0.000899, 0.024631),
  vec4f(0.018061, 4.388706, 0.000522, 0.014849),
  vec4f(0.132376, 3.386862, 0.000365, 0.007150),
  vec4f(0.094926, 0.356299, 0.000588, 0.027482),
  vec4f(0.080629, 2.396894, 0.000874, 0.031365),
  vec4f(0.094514, 1.087532, 0.002223, 0.027605),
  vec4f(0.075030, 2.924132, 0.001280, 0.031972),
  vec4f(0.111915, 1.805207, 0.001121, 0.020698),
  vec4f(0.088067, 5.817402, 0.000603, 0.029473),
  vec4f(0.080841, 2.381752, 0.000699, 0.031325),
  vec4f(0.047125, 3.915285, 0.000685, 0.028162),
  vec4f(0.130844, 6.162398, 0.002190, 0.008477),
  vec4f(0.037559, 6.095670, 0.000885, 0.025017),
  vec4f(0.120808, 3.907565, 0.000894, 0.015760),
  vec4f(0.078179, 1.826019, 0.000444, 0.031739),
  vec4f(0.111685, 5.795631, 0.000462, 0.020813),
  vec4f(0.047750, 0.844705, 0.000515, 0.028317),
  vec4f(0.066621, 2.696926, 0.000891, 0.031791),
  vec4f(0.050828, 2.507914, 0.001380, 0.029044),
  vec4f(0.045695, 4.515512, 0.001088, 0.027792),
  vec4f(0.063265, 3.174025, 0.002167, 0.031510),
  vec4f(0.027616, 0.859765, 0.001429, 0.020216),
  vec4f(0.052179, 6.024911, 0.000317, 0.029356),
  vec4f(0.041771, 0.542809, 0.000838, 0.026613),
  vec4f(0.054255, 0.682666, 0.002041, 0.029835),
  vec4f(0.083250, 0.865459, 0.001530, 0.030792),
  vec4f(0.067335, 5.427814, 0.000745, 0.031832),
  vec4f(0.029970, 3.540894, 0.001956, 0.021431),
  vec4f(0.046959, 6.232079, 0.001121, 0.028120),
  vec4f(0.065743, 4.896646, 0.000834, 0.031733),
  vec4f(0.101893, 3.244260, 0.001295, 0.025139),
  vec4f(0.071688, 1.788695, 0.001348, 0.031990),
  vec4f(0.099089, 2.572040, 0.002277, 0.026151),
  vec4f(0.019966, 6.248839, 0.000990, 0.015998));

// The frost's crystals as maps of the block's faces (crystals.png): metres per texel, the texels
// of one face's tile, and the height its red channel is scaled by.
const FROST_TEXEL: f32 = 0.00025;
const FROST_TILE: vec2f = vec2f(1304.0, 920.0);
const FROST_TALL: f32 = 0.0050;
const FROST_LAYERS: f32 = 12.0;  // layers of grains that green = 1 stands for (green = sqrt(layers / this))
// How deep frost lies, as far as it turns light back: the film at its deepest, and a layer of grains.
const FROST_FILM: f32 = 0.110;
const FROST_PILE: f32 = 0.040;
const FROST_ONWARD: f32 = 20.0;  // and how many times as much light it scatters at all

// The clouds of bubbles (air_in_ice, cloud_parts in the reference builder): their bubbles are
// in the list below. For the light bake, which follows light through the clouds without their
// structure: what the bubbles scatter on the whole, per unit of their envelopes (1/m): those
// of the veils, of the knots and sheets, and the clots, chains and loose ones.
const AIR_GRAIN_MEAN: vec3f = vec3f(2.08, 7.14, 4.37);

const BUBBLE_COUNT: i32 = 33579;
const BUBBLE_CELL: f32 = 0.0050;
const BUBBLE_ORIGIN: vec3f = vec3f(-0.1120, -0.1600, -0.0960);
const BUBBLE_DIMS: vec3i = vec3i(45, 64, 39);
`,we=`// The flame as a glowing, slightly absorbing gas. Expects flameTex, bbLut,
// sampClamp, the flame_common chunk and a private \`stepJitter\`.

const BB_TMIN: f32 = 600.0;
const BB_TMAX: f32 = 2600.0;

// Smooth (tricubic B-spline) reconstruction of the simulation fields. The grid
// is coarser than the detail the eye expects in a flame; a smooth interpolant
// lets the sharp functions of Z below draw a clean edge.
fn flameCubic(uvw: vec3f) -> vec4f {
  let size = g.simRes.xyz;
  let coord = uvw * size - 0.5;
  let index = floor(coord);
  let f = coord - index;
  let f2 = f * f;
  let omf = 1.0 - f;
  let omf2 = omf * omf;
  let w0 = (1.0 / 6.0) * omf2 * omf;
  let w1 = (2.0 / 3.0) - 0.5 * f2 * (2.0 - f);
  let w2 = (2.0 / 3.0) - 0.5 * omf2 * (2.0 - omf);
  let w3 = (1.0 / 6.0) * f2 * f;
  let g0 = w0 + w1;
  let g1 = w2 + w3;
  let h0 = ((w1 / g0) - 0.5 + index) / size;
  let h1 = ((w3 / g1) + 1.5 + index) / size;

  var t000 = textureSampleLevel(flameTex, sampClamp, vec3f(h0.x, h0.y, h0.z), 0.0);
  let t100 = textureSampleLevel(flameTex, sampClamp, vec3f(h1.x, h0.y, h0.z), 0.0);
  t000 = mix(t100, t000, g0.x);
  var t010 = textureSampleLevel(flameTex, sampClamp, vec3f(h0.x, h1.y, h0.z), 0.0);
  let t110 = textureSampleLevel(flameTex, sampClamp, vec3f(h1.x, h1.y, h0.z), 0.0);
  t010 = mix(t110, t010, g0.x);
  t000 = mix(t010, t000, g0.y);
  var t001 = textureSampleLevel(flameTex, sampClamp, vec3f(h0.x, h0.y, h1.z), 0.0);
  let t101 = textureSampleLevel(flameTex, sampClamp, vec3f(h1.x, h0.y, h1.z), 0.0);
  t001 = mix(t101, t001, g0.x);
  var t011 = textureSampleLevel(flameTex, sampClamp, vec3f(h0.x, h1.y, h1.z), 0.0);
  let t111 = textureSampleLevel(flameTex, sampClamp, vec3f(h1.x, h1.y, h1.z), 0.0);
  t011 = mix(t111, t011, g0.x);
  t001 = mix(t011, t001, g0.y);
  return mix(t001, t000, g0.z);
}

// Light emitted per millimetre of path (rgb) and soot extinction per millimetre (a).
fn flameEmission(s: vec4f) -> vec4f {
  // Glowing soot: black-body colour at its temperature.
  let glow = flameGlow(s);
  let bb = textureSampleLevel(bbLut, sampClamp, vec2f((glow.x - BB_TMIN) / (BB_TMAX - BB_TMIN), 0.5), 0.0).rgb;
  let j = bb * (glow.y * g.p.flameGain) + vec3f(0.13, 0.35, 1.0) * (glow.z * g.p.blueGain);
  return vec4f(j, max(s.y, 0.0) * sootEdge(s.x) * g.p.sootAbsorb);
}

// Emission and self-absorption of the flame along a segment inside the hollow.
// rgb = radiance arriving at the start of the segment, a = transmittance.
fn flameSegment(ro: vec3f, rd: vec3f, tMax: f32) -> vec4f {
  let smin = g.simMin.xyz;
  let smax = smin + g.simRes.xyz * g.simMin.w;
  let tb = rayBox(ro, rd, smin, smax);
  let t1 = min(tb.y, tMax);
  var t = max(tb.x, 0.0);
  if (t1 <= t) {
    return vec4f(0.0, 0.0, 0.0, 1.0);
  }
  let inv = 1.0 / (smax - smin);
  // Stride through the empty hollow, tread carefully in and near the flame.
  // (Longer strides while the camera is moving.)
  let hurry = select(1.0, 1.7, g.jitter.w > 0.5);
  let coarse = g.p.flameStep * 1.8 * hurry;
  let fine = g.p.flameStep * 0.55 * hurry;
  let near = 0.35 * g.p.zStoich;
  t += stepJitter * fine;
  var L = vec3f(0.0);
  var tr = 1.0;
  for (var i = 0; i < 240; i++) {
    if (t >= t1) {
      break;
    }
    let uvw = (ro + rd * t - smin) * inv;
    var ds = coarse;
    if (textureSampleLevel(flameTex, sampClamp, uvw, 0.0).x > near) {
      ds = fine;
      let e = flameEmission(flameCubic(uvw));
      let mm = ds * 1000.0;
      L += tr * e.rgb * mm;
      tr *= exp(-e.a * mm);
    }
    t += ds;
  }
  return vec4f(L, tr);
}
`,Te=`#include "flame_volume"

const HAS_EMBEDDED_PAPER: bool = false;

fn sampleIceSource(ro: vec3f, rd: vec3f, limit: f32, travelled: f32) -> IceSource {
  return IceSource(vec3f(0.0), limit, 0.0);
}

// ---------------------------------------------------------------- the wick

// What is burning: a charred thread standing in the pool at the bottom of the
// hollow, leaning over a little at the top as wicks do, its tip glowing. It
// stands in the dark core of the flame and shows through it.
const WICK_FOOT: vec3f = vec3f(0.0, -0.0545, 0.0);
const WICK_BEND: vec3f = vec3f(0.0003, -0.0445, 0.0002);
const WICK_TIP: vec3f = vec3f(0.0016, -0.0388, 0.0008);
const WICK_RADIUS: f32 = 0.0008;

fn wickHit(ro: vec3f, rd: vec3f) -> vec4f {
  if (g.p.wick < 0.5) {
    return vec4f(0.0, 0.0, 0.0, 1e9);
  }
  let lower = capsuleHit(ro, rd, WICK_FOOT, WICK_BEND, WICK_RADIUS);
  let upper = capsuleHit(ro, rd, WICK_BEND, WICK_TIP, WICK_RADIUS);
  if (upper.w < lower.w) {
    return upper;
  }
  return lower;
}

// The glow of the wick's tip, where it reaches into the flame and smoulders.
fn wickEmber(p: vec3f) -> vec3f {
  let d = p - WICK_TIP;
  return vec3f(1.0, 0.24, 0.035) * (1.6 * exp(-dot(d, d) / (0.0016 * 0.0016)));
}

fn sourceSurface(p: vec3f, n: vec3f, T: vec3f, liveOnly: bool) -> vec3f {
  addFlameImage(T, wickEmber(p));
  if (!liveOnly) {
    xfer += luma(T) * (0.035 * INV_PI) * zoneIrradiance(p, n);
  }
  return vec3f(0.0);
}

// Radiance of the flame as seen in a small mirror at x looking along dir. Each
// zone is treated as a glowing spindle about as wide and as tall as the piece
// of flame it stands for.
const ZONE_HALF_WIDTH: f32 = 0.004;
const ZONE_HALF_HEIGHT: f32 = 0.008;

fn flameGlint(x: vec3f, dir: vec3f, travelled: f32) -> vec3f {
  var L = vec3f(0.0);
  for (var k = 0; k < 4; k++) {
    let z = flameZone(k);
    let d = z.pos - x;
    let along = dot(d, dir);
    if (along <= 0.0) {
      continue;
    }
    let off = d - dir * along; // from the line of sight to the zone's centre
    let side2 = off.x * off.x + off.z * off.z;
    let fall = exp(-side2 / (ZONE_HALF_WIDTH * ZONE_HALF_WIDTH) - off.y * off.y / (ZONE_HALF_HEIGHT * ZONE_HALF_HEIGHT));
    // radiant intensity / projected area = radiance
    L += z.col * (fall / (PI * ZONE_HALF_WIDTH * ZONE_HALF_HEIGHT));
  }
  return L;
}
`,Ee=`// Distances are in metres. All geometry below is evaluated along the current
// optical path, including reflection at fractures and refraction at the ice surface.
struct SparkTrack {
  past: vec4f,    // position at shutter open, droplet radius
  present: vec4f, // position at shutter close, packed tail heat / head heat / exposure
}
struct SparklerFrame {
  bead: vec4f,
  state: vec4f, // heat, charred tip height, time within the burn, track count
  frameMin: vec4f,
  frameMax: vec4f,
  cycleMin: vec4f,
  cycleMax: vec4f,
  tracks: array<SparkTrack>,
}
@group(0) @binding(21) var<storage, read> spark: SparklerFrame;
const HAS_EMBEDDED_PAPER: bool = true;
const PAPER_TOP: f32 = 0.143;
const PAPER_BASE: f32 = -0.009;
const PAPER_SLOPE = vec2f(0.105, -0.064);

// The upper end is an open fold, the middle a compressed twist, and the
// bottom a few blackened fibres drawn together where the hot bead hangs.
fn paperTurn(height: f32) -> f32 {
  let y = height - PAPER_BASE;
  let open = smoothstep(0.083, 0.140, height);
  return y * 485.0 + 0.82 * sin(y * 134.0) + 0.31 * sin(y * 261.0 + 0.4)
         - open * (height - 0.093) * 355.0;
}

fn paperSection(p: vec3f) -> vec2f {
  let y = p.y - PAPER_BASE;
  let fromTip = p.y - spark.state.y;
  let curve = vec2f(0.00085, 0.00036) * sin(y * 37.0)
            + vec2f(0.00013, -0.00021) * sin(y * 106.0);
  let bend = 1.0 - smoothstep(0.0, 0.010, fromTip);
  let attachment = (spark.state.y - PAPER_BASE) * PAPER_SLOPE;
  let crossSection = p.xz - y * PAPER_SLOPE - curve + bend * attachment;
  let angle = paperTurn(p.y);
  let twist = vec2f(cos(angle), sin(angle));
  return vec2f(dot(crossSection, twist), dot(crossSection, vec2f(-twist.y, twist.x)));
}

fn paperDistance(p: vec3f) -> f32 {
  let y = p.y - PAPER_BASE;
  let fromTip = p.y - spark.state.y;
  let open = smoothstep(0.083, 0.140, p.y);
  let neck = smoothstep(0.0013, 0.009, fromTip);
  let wide = mix(0.00029, 0.00096, neck) * (1.0 + 0.08 * sin(y * 183.0)) + 0.00192 * open;
  let thick = mix(0.00024, 0.00057, neck) * (1.0 - 0.60 * open);
  let q = paperSection(p);
  // An overlapping sheet folded slightly off its centre line. Its two faces
  // and rolled edge survive the winding and catch different amounts of light.
  let fold = (abs(q.x - 0.18 * wide) - 0.38 * wide) * mix(0.19, 0.30, open);
  let localThick = thick * (0.93 + 0.13 * smoothstep(-0.16, 0.20, q.x / wide));
  let corner = localThick * mix(0.73, 0.40, open);
  let edge = abs(vec2f(q.x, q.y - fold)) - vec2f(wide, localThick) + corner;
  let side = length(max(edge, vec2f(0.0))) + min(max(edge.x, edge.y), 0.0) - corner;
  return max(side, max(-fromTip, p.y - PAPER_TOP + open * 0.27 * q.x));
}

fn wickHit(ro: vec3f, rd: vec3f) -> vec4f {
  let miss = vec4f(0.0, 0.0, 0.0, 1e9);
  // In coordinates sheared along the paper the bounding box is only 9 mm
  // across. Most rays miss it before any evaluations of the twisted section.
  let a = vec3f(ro.x - (ro.y - PAPER_BASE) * PAPER_SLOPE.x, ro.y, ro.z - (ro.y - PAPER_BASE) * PAPER_SLOPE.y);
  let d = vec3f(rd.x - rd.y * PAPER_SLOPE.x, rd.y, rd.z - rd.y * PAPER_SLOPE.y);
  let bounds = rayBox(a, d, vec3f(-0.0046, spark.state.y - 0.0001, -0.0046), vec3f(0.0046, PAPER_TOP + 0.0013, 0.0046));
  var t = max(0.00001, bounds.x);
  for (var i = 0; i < 72; i++) {
    if (t > bounds.y) { break; }
    let p = ro + t * rd;
    let gap = paperDistance(p);
    if (gap < 0.000025) {
      let e = vec2f(0.000025, 0.0);
      let n = vec3f(paperDistance(p + e.xyy) - paperDistance(p - e.xyy),
                    paperDistance(p + e.yxy) - paperDistance(p - e.yxy),
                    paperDistance(p + e.yyx) - paperDistance(p - e.yyx));
      return vec4f(n / max(length(n), 1e-7), t);
    }
    t += max(0.000022, 0.68 * gap);
  }
  return miss;
}

fn sourceSurface(p: vec3f, n: vec3f, T: vec3f, liveOnly: bool) -> vec3f {
  if (liveOnly) { return vec3f(0.0); }
  let y = p.y - spark.state.y;
  let q = paperSection(p);
  let pixel = g.camFwd.w * distance(g.camPos.xyz, p);
  // Fibre bundles follow the sheet as it twists. The coarser bundles remain
  // visible farther away; individual fibres fade within one camera pixel.
  let sheet = vec3f(q.x, p.y, q.y);
  let bundle = textureSampleLevel(noiseTex, sampRepeat, sheet * vec3f(3200.0, 380.0, 2600.0) / NOISE_PERIOD, 0.0).w;
  let strand = textureSampleLevel(noiseTex, sampRepeat, sheet * vec3f(11200.0, 740.0, 6200.0) / NOISE_PERIOD + 0.31, 0.0).w;
  let fine = strand * (1.0 - smoothstep(0.00009, 0.00038, pixel));
  let fibres = 0.89 + 0.31 * bundle + 0.42 * fine;
  let dye = smoothstep(0.042, 0.044, p.y + bundle * 0.0014) * (1.0 - smoothstep(0.093, 0.097, p.y));
  let sheetColour = mix(vec3f(0.59, 0.44, 0.29), vec3f(0.38, 0.062, 0.049), dye);
  // Brown paper progresses to near-black char and flecks of grey ash on the
  // constricted neck. The uneven burnt edge follows the fibre bundles.
  let height = y + 0.0011 * bundle + 0.00045 * fine;
  let charColour = mix(vec3f(0.010, 0.008, 0.007), vec3f(0.082, 0.061, 0.046), smoothstep(0.12, 0.42, bundle + fine));
  let browned = mix(charColour, vec3f(0.18, 0.073, 0.027), smoothstep(0.0020, 0.0058, height));
  let albedo = fibres * mix(browned, sheetColour, smoothstep(0.0045, 0.011, height));
  let E = rigIrradianceFar(p, n, 0.46);
  // The paper faces light arriving through the surrounding solid ice.
  xfer += luma(T * albedo) * INV_PI * zoneIrradiance(p, -n);
  return T * albedo * E * INV_PI;
}

// Colour and visible radiance both change as a hot particle cools. Values
// are scene-referred and share the calibration of the four lighting zones.
fn emberRadiance(heat: f32, scale: f32) -> vec3f {
  let h = clamp(heat, 0.0, 1.0);
  let hue = vec3f(1.0, 0.065 + 0.215 * h * h, 0.004 + 0.038 * h * h * h);
  return hue * (scale * h * h * h * sqrt(h));
}

struct BeadHit {
  light: vec3f,
  cover: f32,
  t: f32,
}

// Coordinates are in undeformed bead radii. The underside is heavier and the
// upper shoulder draws in towards the paper. Positive pressure swells the
// patch that will rupture; a negative impulse opens and cools that patch.
fn beadDistance(p: vec3f, event: vec4f, drift: vec2f) -> f32 {
  let q = p - vec3f(0.071 * p.y + drift.x, -0.080, -0.052 * p.y + drift.y);
  let upper = smoothstep(-0.20, 1.06, q.y);
  let width = 1.035 - 0.28 * upper;
  let shell = vec3f(q.x / width, q.y / 1.12, q.z / (0.95 * width));
  let radial = q / max(0.0001, length(q));
  let alignment = max(dot(radial, event.xyz), 0.0);
  let lobe = alignment * alignment * alignment * alignment;
  let valve = 0.17 * max(event.w, 0.0) * lobe - 0.12 * max(-event.w, 0.0) * lobe * lobe;
  let relief = 0.047 * sin(dot(radial, vec3f(3.4, 1.8, 2.7)) + 0.3)
             + 0.031 * sin(dot(radial, vec3f(-1.9, 4.4, 2.1)) - 0.8);
  return (length(shell) - 1.0 - relief - valve) * width;
}

// Fraction of a uniform aperture disc covered by the image of a round emitter.
// Both distances are measured in bead radii, so the in-focus source has radius 1.
fn beadApertureCoverage(d: f32, b: f32) -> f32 {
  if (d >= 1.0 + b) { return 0.0; }
  let b2 = b * b;
  if (d <= abs(1.0 - b)) { return min(1.0, 1.0 / b2); }
  let x = (d * d + 1.0 - b2) / (2.0 * d);
  let y = d - x;
  let area = acos(clamp(x, -1.0, 1.0)) + b2 * acos(clamp(y / b, -1.0, 1.0)) - d * sqrt(max(0.0, 1.0 - x * x));
  return clamp(area / (PI * b2), 0.0, 1.0);
}

fn beadHit(ro: vec3f, rd: vec3f, limit: f32, pixel: f32, blur: f32) -> BeadHit {
  var hit = BeadHit(vec3f(0.0), 0.0, limit);
  let r = spark.bead.w;
  if (r < 1e-6) { return hit; }
  let o = (ro - spark.bead.xyz) / r;
  let closest = -dot(o, rd);
  let perp = o + rd * closest;
  let footprint = pixel / r;
  // Reflected images can be much farther behind the focus plane than the
  // direct bead. Integrate its unresolved surface over the entrance pupil.
  let relativeBlur = blur / r;
  let unresolved = smoothstep(0.38, 1.55, relativeBlur);
  var diffuse = BeadHit(vec3f(0.0), 0.0, limit);
  if (unresolved > 0.0 && closest > 0.0 && closest * r < limit) {
    let covered = beadApertureCoverage(length(perp), relativeBlur);
    let distanceToBead = min(limit, closest * r);
    let meanLight = vec3f(1.65, 0.229, 0.019) * pow(max(spark.state.x, 0.0), 3.5);
    diffuse = BeadHit(covered * meanLight, covered, distanceToBead);
    if (unresolved >= 1.0) { return diffuse; }
    hit = BeadHit(unresolved * diffuse.light, unresolved * diffuse.cover, diffuse.t);
  }
  let bound = 1.45 + footprint;
  let span2 = bound * bound - dot(perp, perp);
  if (span2 < 0.0) { return hit; }
  let span = sqrt(span2);
  let first = max(0.0, closest - span);
  let last = min(limit / r, closest + span);
  if (first >= last) { return hit; }

  let event = vec4f(spark.frameMin.w, spark.frameMax.w, spark.cycleMin.w, spark.cycleMax.w);
  let time = spark.state.z;
  let drift = vec2f(sin(time * 10.3 + sin(time * 3.7)), sin(time * 12.1 + 0.5)) * 0.026;
  // Resolve partial pixel coverage at the deformed silhouette and then find
  // its near surface before any fracture or paper terminating this path.
  var lo = first;
  var hi = last;
  for (var i = 0; i < 7; i++) {
    let a = mix(lo, hi, 0.333333);
    let b = mix(lo, hi, 0.666667);
    if (beadDistance(o + rd * a, event, drift) < beadDistance(o + rd * b, event, drift)) { hi = b; }
    else { lo = a; }
  }
  let nearest = 0.5 * (lo + hi);
  let gap = beadDistance(o + rd * nearest, event, drift);
  if (gap >= 0.55 * footprint) { return hit; }
  lo = first;
  hi = nearest;
  if (gap < 0.0) {
    for (var i = 0; i < 8; i++) {
      let t = 0.5 * (lo + hi);
      if (beadDistance(o + rd * t, event, drift) > 0.0) { lo = t; }
      else { hi = t; }
    }
  }
  let surface = o + rd * hi;
  let e = vec2f(0.014, 0.0);
  let n = normalize(vec3f(
    beadDistance(surface + e.xyy, event, drift) - beadDistance(surface - e.xyy, event, drift),
    beadDistance(surface + e.yxy, event, drift) - beadDistance(surface - e.yxy, event, drift),
    beadDistance(surface + e.yyx, event, drift) - beadDistance(surface - e.yyx, event, drift)));
  let direction = surface / max(length(surface), 0.001);
  let skin = surface * 0.153 + vec3f(0.29, -0.007 * time, 0.35);
  let broad = textureSampleLevel(noiseTex, sampRepeat, skin, 0.0).w;
  let grain = textureSampleLevel(noiseTex, sampRepeat, surface * 0.68 + vec3f(0.45, 0.16, 0.012 * time), 0.0).w;
  let pits = textureSampleLevel(noiseTex, sampRepeat, surface * 1.31 + vec3f(0.18, 0.37, 0.57), 0.0).w;
  let detail = 1.0 - smoothstep(0.10, 0.43, footprint);
  let rupture = max(-event.w, 0.0) * smoothstep(0.66, 0.95, dot(direction, event.xyz));
  // Thin glowing seams surround cooler plates of skin; the liquid directly
  // below the next ejection is freshly exposed just after it bursts.
  let crustField = broad + 0.30 * grain + 0.09 * detail * pits + 0.085 * direction.y;
  let boundary = 0.030 + 0.18 * min(footprint, 0.75);
  let exposed = 1.0 - smoothstep(-0.16 - boundary, -0.16 + boundary, crustField);
  let seam = 1.0 - smoothstep(0.020, 0.084 + 0.10 * footprint, abs(crustField - 0.13 + 0.17 * grain));
  let liquid = clamp(0.72 * exposed + 0.14 * seam + 0.98 * rupture, 0.0, 1.0);
  let heat = spark.state.x;
  let glaze = emberRadiance(heat * clamp(0.92 + 0.12 * grain + 0.08 * rupture, 0.0, 1.0), 7.2) * vec3f(1.0, 0.56, 0.34);
  let shellGlow = emberRadiance(heat * (0.33 + 0.12 * smoothstep(-0.35, 0.35, grain)), 0.95);
  let pos = spark.bead.xyz + surface * r;
  let ash = vec3f(0.036, 0.025, 0.019) * rigIrradianceFar(pos, n, 0.28) * INV_PI;
  let coverage = 1.0 - smoothstep(-0.55 * footprint, 0.55 * footprint, gap);
  hit.light = mix(mix(shellGlow + ash, glaze, liquid) * coverage, diffuse.light, unresolved);
  hit.cover = mix(coverage, diffuse.cover, unresolved);
  hit.t = hi * r;
  return hit;
}

// Apparent depth along the actual reflected/refracted ray. An optical path
// within a plane slab appears shallower by its index. A reflection adds the
// distance travelled before that bounce to the depth of the virtual image.
fn defocusRadius(travelled: f32, local: f32) -> f32 {
  let air = cameraAirDistance;
  let apparent = (air + (travelled + local - air) / g.p.ior) * cameraRayCos;
  return g.aperture.x * (apparent / g.lens.w - 1.0);
}

struct Sweep {
  depth: vec2f,               // depth at shutter open, change during the chord
  heat: vec2f,                // initial heat, change over this chord
  area: vec3f,                // constant, linear and quadratic terms of image radius squared
  disc2: f32,                 // projected area of the physical droplet / pi
  duty: f32,
}

// Integrand of the shutter exposure. The energy a hot disc emits is spread
// over its aperture image; a defocused glint grows larger and fainter.
// Keeping this calculation in the local plane of the subject incorporates the
// distance scaling of projected area without another inverse-square factor.
fn sweepSample(s: Sweep, u: f32) -> vec4f {
  let heat = clamp(s.heat.x + u * s.heat.y, 0.0, 1.0);
  let area = s.area.x + u * (s.area.y + u * s.area.z);
  // Effective colour temperature, sampled in the existing spectral LUT.
  // Cooling reduces visible output much faster than it reduces temperature.
  let temp = 1050.0 + 1280.0 * sqrt(heat * sqrt(heat)) + 70.0 * smoothstep(0.90, 1.0, heat);
  let bb = textureSampleLevel(bbLut, sampClamp, vec2f((temp - 600.0) / 2000.0, 0.5), 0.0).rgb;
  let rgb = bb * (44.0 * s.duty * s.disc2 / area);
  return vec4f(rgb, lum(rgb) * (s.depth.x + u * s.depth.y));
}

fn shutterIntegral(s: Sweep, start: f32, end: f32) -> vec4f {
  let dt = end - start;
  if (dt <= 0.0) { return vec4f(0.0); }
  // Two-point Gaussian quadrature of the time-varying radiance over exactly
  // the time the pixel is inside the moving aperture disc. Constant light
  // integrates to (exit - entry) with no approximation.
  let middle = 0.5 * (start + end);
  let step = 0.288675135 * dt;
  return (sweepSample(s, middle - step) + sweepSample(s, middle + step)) * (0.5 * dt);
}

fn visibleExposure(s: Sweep, start: f32, end: f32, bead: BeadHit) -> vec4f {
  if (start >= end) { return vec4f(0.0); }
  if (bead.cover <= 0.0) { return shutterIntegral(s, start, end); }
  // A track directed towards the lens may cross the depth of the opaque
  // bead during this very exposure. Clip its two parts in time.
  if (abs(s.depth.y) < 1e-8) {
    let transmission = select(1.0, 1.0 - bead.cover, s.depth.x > bead.t);
    return transmission * shutterIntegral(s, start, end);
  }
  let crossing = clamp((bead.t - s.depth.x) / s.depth.y, start, end);
  let first = shutterIntegral(s, start, crossing);
  let last = shutterIntegral(s, crossing, end);
  return select(first * (1.0 - bead.cover) + last, first + last * (1.0 - bead.cover), s.depth.y > 0.0);
}

fn trackLight(ro: vec3f, rd: vec3f, limit: f32, travelled: f32, track: SparkTrack, bead: BeadHit) -> vec4f {
  let rel = track.past.xyz - ro;
  let axis = track.present.xyz - track.past.xyz;
  let z = dot(rel, rd);
  let dz = dot(axis, rd);
  if (max(z, z + dz) < 0.0 || min(z, z + dz) > limit) { return vec4f(0.0); }
  let off = rel - z * rd;
  let d = axis - dz * rd;
  let d2 = dot(d, d);
  let od = dot(off, d);
  let radius2 = track.past.w * track.past.w;
  // Match the area represented by a subpixel disc to its energy integrated
  // over a pixel. At macro magnification the droplet's own diameter wins.
  let scale = g.camFwd.w * 0.67;
  let w0 = vec2f(max(0.000025, (travelled + z) * scale), defocusRadius(travelled, z));
  let w1 = vec2f(max(0.000025, (travelled + z + dz) * scale), defocusRadius(travelled, z + dz));
  let near = off + d * clamp(-od / max(d2, 1e-16), 0.0, 1.0);
  if (dot(near, near) > radius2 + max(dot(w0,w0), dot(w1,w1))) { return vec4f(0.0); }

  let packed = u32(track.present.w);
  let h0 = f32(packed & 255u) / 255.0;
  let h1 = f32((packed >> 8u) & 255u) / 255.0;
  let dw = w1 - w0;
  let area = vec3f(radius2 + dot(w0, w0), 2.0 * dot(w0, dw), dot(dw, dw));
  let sweep = Sweep(vec2f(z, dz), vec2f(h0, h1 - h0), area, radius2, f32(packed >> 16u) / 255.0);

  var lo = 0.0;
  var hi = 1.0;
  if (abs(dz) > 1e-8) {
    let ends = vec2f(-z, limit - z) / dz;
    lo = max(lo, min(ends.x, ends.y));
    hi = min(hi, max(ends.x, ends.y));
  }
  // Inside the swept disc when |off + d*u|² <= disc² + |w0 + dw*u|².
  // Solve for entry and exit instead of giving the entire capsule one
  // intensity. This also covers head-on motion and crossing the focus plane.
  let A = d2 - area.z;
  let B = od - 0.5 * area.y;
  let C = dot(off, off) - area.x;
  if (abs(A) < 1e-15) {
    if (abs(B) < 1e-15) {
      if (C > 0.0) { return vec4f(0.0); }
    } else {
      let root = -C / (2.0 * B);
      if (B > 0.0) { hi = min(hi, root); } else { lo = max(lo, root); }
    }
    return visibleExposure(sweep, lo, hi, bead);
  }
  let discriminant = B * B - A * C;
  if (discriminant <= 0.0) {
    if (A > 0.0) { return vec4f(0.0); }
    return visibleExposure(sweep, lo, hi, bead);
  }
  // Find the farther root first to avoid cancellation on the edge of a thin
  // track. The second follows from the product of the roots.
  let q = -B - select(-1.0, 1.0, B >= 0.0) * sqrt(discriminant);
  let u0 = q / A;
  let u1 = C / q;
  let enter = min(u0, u1);
  let leave = max(u0, u1);
  if (A > 0.0) { return visibleExposure(sweep, max(lo, enter), min(hi, leave), bead); }
  return visibleExposure(sweep, lo, min(hi, enter), bead) + visibleExposure(sweep, max(lo, leave), hi, bead);
}

// Bounds include the defocused image, even along a deep mirror path where
// the actual geometry misses the ray. Use the depth span of the box to keep
// this conservative test tight for thin, in-focus sprays.
fn meetsSource(ro: vec3f, rd: vec3f, limit: f32, lo: vec3f, hi: vec3f, travelled: f32) -> bool {
  let middle = dot((0.5 * (lo + hi) - ro), rd);
  let extent = dot(0.5 * (hi - lo), abs(rd));
  let bounds = clamp(vec2f(middle - extent, middle + extent), vec2f(0.0), vec2f(limit));
  let blur = max(abs(defocusRadius(travelled, bounds.x)), abs(defocusRadius(travelled, bounds.y)));
  let pad = blur + max(0.00008, g.camFwd.w * (travelled + bounds.y) * 1.5);
  let span = rayBox(ro, rd, lo - pad, hi + pad);
  return min(limit, span.y) >= max(span.x, 0.0);
}

fn sampleIceSource(ro: vec3f, rd: vec3f, limit: f32, travelled: f32) -> IceSource {
  let empty = IceSource(vec3f(0.0), limit, 0.0);
  if (!meetsSource(ro, rd, limit, spark.cycleMin.xyz, spark.cycleMax.xyz, travelled)) { return empty; }
  // Retain eligible rays even between ejections; the static ice can converge
  // while a new branch flashes somewhere it has not been before.
  sourcePath = true;
  if (!meetsSource(ro, rd, limit, spark.frameMin.xyz, spark.frameMax.xyz, travelled)) { return empty; }
  let approximateDepth = clamp(dot(spark.bead.xyz - ro, rd), 0.0, limit);
  let pixel = max(0.000035, g.camFwd.w * (travelled + approximateDepth) * 0.92);
  let bead = beadHit(ro, rd, limit, pixel, abs(defocusRadius(travelled, approximateDepth)));
  var emission = vec4f(bead.light, lum(bead.light) * bead.t);
  for (var k = 0u; k < u32(spark.state.w); k++) {
    emission += trackLight(ro, rd, limit, travelled, spark.tracks[k], bead);
  }
  // Crossings of separate luminous trails inside one pixel use their
  // radiance-weighted depth for the short intervening ice path. The opaque
  // bead clips the background at its actual front surface.
  let meanDepth = clamp(emission.w / max(lum(emission.rgb), 1e-12), 0.0, limit);
  return IceSource(emission.rgb, select(meanDepth, bead.t, bead.cover > 0.0), bead.cover);
}

fn flameSegment(ro: vec3f, rd: vec3f, limit: f32) -> vec4f {
  let source = sampleIceSource(ro, rd, limit, distance(g.camPos.xyz, ro));
  return vec4f(source.light, 1.0 - source.cover);
}

// A weak reflection is followed for one more straight stretch. The main
// path handles the stronger branch, including successive internal reflections.
fn flameGlint(x: vec3f, dir: vec3f, travelled: f32) -> vec3f {
  if (!meetsSource(x, dir, 0.5, spark.cycleMin.xyz, spark.cycleMax.xyz, travelled)) { return vec3f(0.0); }
  sourcePath = true;
  if (!meetsSource(x, dir, 0.5, spark.frameMin.xyz, spark.frameMax.xyz, travelled)) { return vec3f(0.0); }
  let limit = min(marchIce(x, dir), wickHit(x, dir).w);
  let source = sampleIceSource(x, dir, limit, travelled);
  if (!any(source.light > vec3f(0.0))) { return vec3f(0.0); }
  var through = exp(-iceAbsorption() * source.depth);
  if (g.p.showCracks > 0.5) {
    let ck = crackHit(x, dir, 0.001, source.depth, travelled);
    if (ck.t < source.depth) {
      let cn = faceForward(ck.n, dir, ck.n);
      through *= 1.0 - airGapReflectance(dot(-dir, cn), g.p.crackGap) * g.p.crackStrength;
    }
  }
  return through * source.light;
}
`,De=`// One-time: marks which simulation cells are ice. Bit 0 = this cell is solid,
// bits 1..6 = the -x, +x, -y, +y, -z, +z neighbour is solid (or outside the grid),
// bit 7 = vent: a pinhole at the very top of the hollow, held at ambient pressure.

#include "globals"
#include "ice_data"

@group(0) @binding(1) var sdfTex: texture_3d<f32>;
@group(0) @binding(2) var samp: sampler;
@group(0) @binding(3) var maskOut: texture_storage_3d<r32uint, write>;

// (The vent is the patch of ceiling right over the flame.)
const VENT_BELOW_TOP: f32 = 0.0045;
const VENT_RADIUS: f32 = 0.009;

fn solidAt(c: vec3i) -> bool {
  let res = vec3i(g.simRes.xyz);
  if (any(c < vec3i(0)) || any(c >= res)) {
    return true;
  }
  let p = g.simMin.xyz + (vec3f(c) + 0.5) * g.simMin.w;
  let uvw = (p - g.bmin.xyz) / (g.bmax.xyz - g.bmin.xyz);
  return textureSampleLevel(sdfTex, samp, uvw, 0.0).w < g.simMin.w * 0.35;
}

@compute @workgroup_size(4, 4, 4)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if (any(id >= vec3u(g.simRes.xyz))) {
    return;
  }
  let c = vec3i(id);
  var m = 0u;
  if (solidAt(c)) { m |= 1u; }
  if (solidAt(c + vec3i(-1, 0, 0))) { m |= 2u; }
  if (solidAt(c + vec3i(1, 0, 0))) { m |= 4u; }
  if (solidAt(c + vec3i(0, -1, 0))) { m |= 8u; }
  if (solidAt(c + vec3i(0, 1, 0))) { m |= 16u; }
  if (solidAt(c + vec3i(0, 0, -1))) { m |= 32u; }
  if (solidAt(c + vec3i(0, 0, 1))) { m |= 64u; }
  let at = g.simMin.xyz + (vec3f(c) + 0.5) * g.simMin.w;
  if ((m & 1u) == 0u && (m & 16u) != 0u && at.y > HOLLOW_TOP - VENT_BELOW_TOP && length(at.xz) < VENT_RADIUS) {
    m |= 128u;
  }
  textureStore(maskOut, c, vec4u(m, 0u, 0u, 0u));
}
`,Oe=`// Simulation step 1: transport, forcing and flame chemistry on a staggered grid.
//
// Velocity component i of texel c lives on the lower face of cell c along axis
// i; scalars live at cell centres (see flame_common for the channels). This
// pass leaves in z the temperature the gas has before this step's mixing, in
// units of 4096 K: the divergence pass needs it to work out the expansion.

#include "globals"
#include "flame_common"

@group(0) @binding(1) var velIn: texture_3d<f32>;
@group(0) @binding(2) var scalIn: texture_3d<f32>;
@group(0) @binding(3) var samp: sampler;
@group(0) @binding(4) var maskTex: texture_3d<u32>;
@group(0) @binding(5) var velOut: texture_storage_3d<rgba16float, write>;
@group(0) @binding(6) var scalOut: texture_storage_3d<rgba16float, write>;
@group(0) @binding(7) var<storage, read> bricks: array<u32>;

#include "sim_brick"

const GRAVITY: f32 = 9.81;

// Velocity at a position in grid units (cell c spans [c, c+1]).
fn sampleVel(gp: vec3f) -> vec3f {
  let inv = 1.0 / g.simRes.xyz;
  return vec3f(
    textureSampleLevel(velIn, samp, (gp + vec3f(0.5, 0.0, 0.0)) * inv, 0.0).x,
    textureSampleLevel(velIn, samp, (gp + vec3f(0.0, 0.5, 0.0)) * inv, 0.0).y,
    textureSampleLevel(velIn, samp, (gp + vec3f(0.0, 0.0, 0.5)) * inv, 0.0).z);
}

fn worldOf(gp: vec3f) -> vec3f {
  return g.simMin.xyz + gp * g.simMin.w;
}

fn cellTemp(c: vec3i) -> f32 {
  let s = textureLoad(scalIn, c, 0);
  return flameTemp(s.x, s.w);
}

// Unsteady side draught (m/s^2). It varies with height, so it shears the gas
// rather than pushing it as a block, and its ripples travel upwards like the
// eddies that make a real flame lick. A slow envelope makes it come in gusts.
fn draught(y: f32, t: f32, phase: f32) -> f32 {
  let ripple = 0.6 * sin(y * 70.0 - t * 9.0 + phase) + 0.4 * sin(y * 160.0 - t * 23.0 + 1.3 + phase * 1.7);
  let gust = 0.6 + 0.4 * sin(t * 1.3 + phase) * sin(t * 0.7 + 1.0 + phase * 0.5);
  // Leave the base alone so the flame stays anchored to its source.
  let top = g.p.burnerY + g.p.wickLength;
  let lift = smoothstep(top, top + 0.02, y);
  return g.p.sway * ripple * gust * lift;
}

@compute @workgroup_size(4, 4, 4)
fn main(@builtin(workgroup_id) wg: vec3u, @builtin(local_invocation_id) li: vec3u) {
  let id = brickCell(wg, li);
  if (any(id >= vec3u(g.simRes.xyz))) {
    return;
  }
  let c = vec3i(id);
  let m = textureLoad(maskTex, c, 0).x;
  if ((m & 1u) != 0u) {
    textureStore(velOut, c, vec4f(0.0));
    textureStore(scalOut, c, vec4f(0.0));
    return;
  }

  let dt = g.simRes.w;
  let k = dt / g.simMin.w; // metres/second -> cells/step
  let time = g.simAux.x;
  let cf = vec3f(c);
  var v = vec3f(0.0);

  // --- x face
  if ((m & 2u) == 0u) {
    let gp = cf + vec3f(0.0, 0.5, 0.5);
    let back = gp - sampleVel(gp) * k;
    v.x = textureSampleLevel(velIn, samp, (back + vec3f(0.5, 0.0, 0.0)) / g.simRes.xyz, 0.0).x;
    v.x += dt * draught(worldOf(gp).y, time, 0.0);
  }
  // --- y face. Hot gas is light: per unit mass it is pushed up by
  // g * (T / T_ambient - 1), over fifty m/s^2 at flame temperature.
  if ((m & 8u) == 0u) {
    let gp = cf + vec3f(0.5, 0.0, 0.5);
    let back = gp - sampleVel(gp) * k;
    v.y = textureSampleLevel(velIn, samp, (back + vec3f(0.0, 0.5, 0.0)) / g.simRes.xyz, 0.0).y;
    let tFace = 0.5 * (cellTemp(c) + cellTemp(c - vec3i(0, 1, 0)));
    v.y += dt * GRAVITY * g.p.buoyancy * (tFace / g.p.tAmbient - 1.0);
  }
  // --- z face
  if ((m & 32u) == 0u) {
    let gp = cf + vec3f(0.5, 0.5, 0.0);
    let back = gp - sampleVel(gp) * k;
    v.z = textureSampleLevel(velIn, samp, (back + vec3f(0.0, 0.0, 0.5)) / g.simRes.xyz, 0.0).z;
    v.z += dt * draught(worldOf(gp).y, time, 2.4);
  }
  v *= exp(-dt * g.p.velDamp);

  // --- scalars follow the gas
  let gc = cf + 0.5;
  let backC = gc - sampleVel(gc) * k;
  let s = textureSampleLevel(scalIn, samp, backC / g.simRes.xyz, 0.0);
  var Z = s.x;
  var soot = s.y;
  var loss = s.w;

  // Combustion products slowly vanish (stands in for the ice absorbing them),
  // so the sealed hollow never fills up and smothers the flame.
  Z *= exp(-dt * g.p.zDecay);

  // Fresh fuel vapour displaces part of the gas at the source.
  let fresh = 1.0 - exp(-dt * fuelRate(worldOf(gc)));
  Z = mix(Z, 1.0, fresh);
  soot *= 1.0 - fresh;
  loss *= 1.0 - fresh;

  let zst = g.p.zStoich;
  let temp = flameTemp(Z, loss);

  // Soot forms in hot fuel-rich gas a little inside the flame sheet, keeps
  // growing as the gas rises, and burns off when it reaches the sheet.
  // Where the sheet is strained (steep gradient of Z: the base of the flame)
  // the gas has too little time at temperature for soot to start, which is why
  // the bottom of a flame is blue and transparent.
  let hot = smoothstep(1300.0, 1650.0, temp);
  let forming = smoothstep(zst, 1.8 * zst, Z) * (1.0 - smoothstep(0.25, 0.6, Z));
  let strained = 1.0 / (1.0 + g.p.sootStrain * max(s.z, 0.0));
  soot += dt * g.p.sootForm * forming * hot * strained * (1.0 - soot);
  let burning = 1.0 - smoothstep(0.75 * zst, 1.1 * zst, Z);
  soot *= exp(-dt * (g.p.sootOxid * burning + g.p.sootDecay));

  // Glowing soot radiates heat away (as T^4), so the gas cools on its way up:
  // the tip of a flame is redder than its flanks.
  let rel = temp / g.p.tFlame;
  loss += dt * g.p.radLoss * (soot + 0.03) * rel * rel * rel * rel * (1.0 - loss);

  textureStore(velOut, c, vec4f(v, 0.0));
  textureStore(scalOut, c, vec4f(clamp(Z, 0.0, 1.0), clamp(soot, 0.0, 1.0), temp / 4096.0, clamp(loss, 0.0, 0.7)));
}
`,ke=`// Simulation step 1b: molecular diffusion of the mixture fraction.
//
// A small flame is laminar and its shape is set by diffusion: fuel spreads
// outwards until it meets enough air to burn. Diffusivity rises steeply with
// temperature (about T^1.7), so the step is solved implicitly with a few Jacobi
// sweeps, which stays stable however large the coefficient gets.

#include "globals"
#include "flame_common"

@group(0) @binding(1) var rhsTex: texture_3d<f32>;  // scalars straight after advection
@group(0) @binding(2) var prevTex: texture_3d<f32>; // previous Jacobi iterate
@group(0) @binding(3) var maskTex: texture_3d<u32>;
@group(0) @binding(4) var outTex: texture_storage_3d<rgba16float, write>;
@group(0) @binding(5) var<storage, read> bricks: array<u32>;

#include "sim_brick"

// Mixture fraction of a neighbour. The ice soaks up whatever reaches it, so a
// solid neighbour counts as clean air.
fn nb(c: vec3i, solid: bool) -> f32 {
  if (solid) {
    return 0.0;
  }
  return textureLoad(prevTex, c, 0).x;
}

@compute @workgroup_size(4, 4, 4)
fn main(@builtin(workgroup_id) wg: vec3u, @builtin(local_invocation_id) li: vec3u) {
  let id = brickCell(wg, li);
  if (any(id >= vec3u(g.simRes.xyz))) {
    return;
  }
  let c = vec3i(id);
  let m = textureLoad(maskTex, c, 0).x;
  if ((m & 1u) != 0u) {
    textureStore(outTex, c, vec4f(0.0));
    return;
  }
  let r = textureLoad(rhsTex, c, 0);
  let zxm = nb(c + vec3i(-1, 0, 0), (m & 2u) != 0u);
  let zxp = nb(c + vec3i(1, 0, 0), (m & 4u) != 0u);
  let zym = nb(c + vec3i(0, -1, 0), (m & 8u) != 0u);
  let zyp = nb(c + vec3i(0, 1, 0), (m & 16u) != 0u);
  let zzm = nb(c + vec3i(0, 0, -1), (m & 32u) != 0u);
  let zzp = nb(c + vec3i(0, 0, 1), (m & 64u) != 0u);

  let diffusivity = g.p.diffusion * 1e-5 * pow(flameTemp(r.x, r.w) / g.p.tAmbient, 1.7);
  let a = diffusivity * g.simRes.w / (g.simMin.w * g.simMin.w);
  var z = (r.x + a * (zxm + zxp + zym + zyp + zzm + zzp)) / (1.0 + 6.0 * a);
  // Gas touching the ice is chilled and scrubbed almost at once, so hot
  // products cannot pool under the roof of the hollow.
  if ((m & 126u) != 0u) {
    z *= exp(-g.simRes.w * g.p.wallSink);
  }

  // Squared gradient of Z in cell units: where it is steep, fuel and air meet
  // fast and the reaction is intense. Drives the blue emission of the sheet.
  let gz = 0.5 * vec3f(zxp - zxm, zyp - zym, zzp - zzm);
  textureStore(outTex, c, vec4f(clamp(z, 0.0, 1.0), r.y, dot(gz, gz), r.w));
}
`,Ae=`// Simulation step 1c: viscosity.
//
// Gas at flame temperature is some 25 times more viscous than cold air, which
// is why a small flame is smooth and slow rather than a turbulent jet. Solved
// implicitly (Jacobi), per velocity component on its own face lattice, with
// no-slip walls (solid faces hold zero).

#include "globals"
#include "flame_common"

@group(0) @binding(1) var rhsTex: texture_3d<f32>;  // velocity straight after advection
@group(0) @binding(2) var prevTex: texture_3d<f32>; // previous Jacobi iterate
@group(0) @binding(3) var scalTex: texture_3d<f32>;
@group(0) @binding(4) var maskTex: texture_3d<u32>;
@group(0) @binding(5) var outTex: texture_storage_3d<rgba16float, write>;
@group(0) @binding(6) var<storage, read> bricks: array<u32>;

#include "sim_brick"

fn inGrid(c: vec3i) -> bool {
  return all(c >= vec3i(0)) && all(c < vec3i(g.simRes.xyz));
}

fn velAt(c: vec3i) -> vec3f {
  if (!inGrid(c)) {
    return vec3f(0.0);
  }
  return textureLoad(prevTex, c, 0).xyz;
}

fn tempAt(c: vec3i) -> f32 {
  if (!inGrid(c)) {
    return g.p.tAmbient;
  }
  let s = textureLoad(scalTex, c, 0);
  return flameTemp(s.x, s.w);
}

// nu * dt / dx^2 on the face between two cells.
fn coef(ta: f32, tb: f32) -> f32 {
  return g.p.viscosity * 1e-5 * pow(0.5 * (ta + tb) / g.p.tAmbient, 1.7) * g.simRes.w / (g.simMin.w * g.simMin.w);
}

@compute @workgroup_size(4, 4, 4)
fn main(@builtin(workgroup_id) wg: vec3u, @builtin(local_invocation_id) li: vec3u) {
  let id = brickCell(wg, li);
  if (any(id >= vec3u(g.simRes.xyz))) {
    return;
  }
  let c = vec3i(id);
  let m = textureLoad(maskTex, c, 0).x;
  var v = vec3f(0.0);
  if ((m & 1u) == 0u) {
    let r = textureLoad(rhsTex, c, 0).xyz;
    let sum = velAt(c + vec3i(-1, 0, 0)) + velAt(c + vec3i(1, 0, 0))
      + velAt(c + vec3i(0, -1, 0)) + velAt(c + vec3i(0, 1, 0))
      + velAt(c + vec3i(0, 0, -1)) + velAt(c + vec3i(0, 0, 1));
    let tc = tempAt(c);
    if ((m & 2u) == 0u) {
      let a = coef(tc, tempAt(c + vec3i(-1, 0, 0)));
      v.x = (r.x + a * sum.x) / (1.0 + 6.0 * a);
    }
    if ((m & 8u) == 0u) {
      let a = coef(tc, tempAt(c + vec3i(0, -1, 0)));
      v.y = (r.y + a * sum.y) / (1.0 + 6.0 * a);
    }
    if ((m & 32u) == 0u) {
      let a = coef(tc, tempAt(c + vec3i(0, 0, -1)));
      v.z = (r.z + a * sum.z) / (1.0 + 6.0 * a);
    }
  }
  textureStore(outTex, c, vec4f(v, 0.0));
}
`,je=`// Simulation step 2: right-hand side of the pressure equation.
//
// Gas is not incompressible here: at constant pressure its volume is
// proportional to its temperature, so wherever it is being heated it expands
// (div u = (1/T) DT/Dt), and where it cools it contracts. This is what gives a
// flame its body: the hot shell pushes outwards before buoyancy draws it up
// into a point. Fresh fuel vapour at the source is a source of volume too.

#include "globals"
#include "flame_common"

@group(0) @binding(1) var velTex: texture_3d<f32>;
@group(0) @binding(2) var maskTex: texture_3d<u32>;
@group(0) @binding(3) var divOut: texture_storage_3d<r32float, write>;
@group(0) @binding(4) var scalNow: texture_3d<f32>;  // after this step's mixing
@group(0) @binding(5) var scalBase: texture_3d<f32>; // z = temperature before it
@group(0) @binding(6) var<storage, read> bricks: array<u32>;

#include "sim_brick"

@compute @workgroup_size(4, 4, 4)
fn main(@builtin(workgroup_id) wg: vec3u, @builtin(local_invocation_id) li: vec3u) {
  let id = brickCell(wg, li);
  if (any(id >= vec3u(g.simRes.xyz))) {
    return;
  }
  let c = vec3i(id);
  let m = textureLoad(maskTex, c, 0).x;
  var rhs = 0.0;
  if ((m & 1u) == 0u) {
    let dx = g.simMin.w;
    let v = textureLoad(velTex, c, 0).xyz;
    // Upper faces belong to the next cell; a solid or missing neighbour means zero flux.
    var hi = vec3f(0.0);
    if ((m & 4u) == 0u) { hi.x = textureLoad(velTex, c + vec3i(1, 0, 0), 0).x; }
    if ((m & 16u) == 0u) { hi.y = textureLoad(velTex, c + vec3i(0, 1, 0), 0).y; }
    if ((m & 64u) == 0u) { hi.z = textureLoad(velTex, c + vec3i(0, 0, 1), 0).z; }

    let now = textureLoad(scalNow, c, 0);
    let tNow = flameTemp(now.x, now.w);
    let tBase = textureLoad(scalBase, c, 0).z * 4096.0;
    var expansion = (tNow - tBase) / (max(tNow, 200.0) * g.simRes.w) * g.p.expansion;
    let pw = g.simMin.xyz + (vec3f(c) + 0.5) * dx;
    expansion = clamp(expansion + fuelRate(pw), -600.0, 600.0);

    // dx^2 * (div u - wanted divergence)
    rhs = dx * ((hi.x - v.x) + (hi.y - v.y) + (hi.z - v.z)) - dx * dx * expansion;
  }
  textureStore(divOut, c, vec4f(rhs, 0.0, 0.0, 0.0));
}
`,Me=`// Simulation step 3: red-black successive over-relaxation, updated in place.
// Each dispatch touches one colour and reads only the other, so there is no race.

struct PressU {
  parity: u32,
  omega: f32,
  pad0: f32,
  pad1: f32,
}

@group(0) @binding(0) var<uniform> u: PressU;
@group(0) @binding(1) var divTex: texture_3d<f32>;
@group(0) @binding(2) var maskTex: texture_3d<u32>;
@group(0) @binding(3) var pTex: texture_storage_3d<r32float, read_write>;
@group(0) @binding(4) var<storage, read> bricks: array<u32>;

#include "sim_brick"

// Half a brick per workgroup: of each pair of cells along x, the one of this
// dispatch's colour. (Bricks start on even coordinates, so which one that is
// follows from y, z and the colour alone.)
@compute @workgroup_size(2, 4, 4)
fn main(@builtin(workgroup_id) wg: vec3u, @builtin(local_invocation_id) li: vec3u) {
  let pair = brickCell(wg, vec3u(0u, li.y, li.z));
  let id = pair + vec3u(2u * li.x + ((u.parity + li.y + li.z) & 1u), 0u, 0u);
  if (any(id >= textureDimensions(maskTex))) {
    return;
  }
  let c = vec3i(id);
  let m = textureLoad(maskTex, c, 0).x;
  // Solid cells have no pressure. Vent cells (bit 7) are held at zero: they
  // take up or give back whatever volume the expanding gas needs.
  if ((m & 129u) != 0u) {
    return;
  }
  var sum = 0.0;
  var n = 0.0;
  if ((m & 2u) == 0u) { sum += textureLoad(pTex, c + vec3i(-1, 0, 0)).x; n += 1.0; }
  if ((m & 4u) == 0u) { sum += textureLoad(pTex, c + vec3i(1, 0, 0)).x; n += 1.0; }
  if ((m & 8u) == 0u) { sum += textureLoad(pTex, c + vec3i(0, -1, 0)).x; n += 1.0; }
  if ((m & 16u) == 0u) { sum += textureLoad(pTex, c + vec3i(0, 1, 0)).x; n += 1.0; }
  if ((m & 32u) == 0u) { sum += textureLoad(pTex, c + vec3i(0, 0, -1)).x; n += 1.0; }
  if ((m & 64u) == 0u) { sum += textureLoad(pTex, c + vec3i(0, 0, 1)).x; n += 1.0; }
  if (n < 0.5) {
    return;
  }
  let pc = textureLoad(pTex, c).x;
  let pNew = (sum - textureLoad(divTex, c, 0).x) / n;
  textureStore(pTex, c, vec4f(mix(pc, pNew, u.omega), 0.0, 0.0, 0.0));
}
`,Ne=`// Simulation step 4: subtract the pressure gradient so the flow is divergence-free.

#include "globals"

@group(0) @binding(1) var velIn: texture_3d<f32>;
@group(0) @binding(2) var pTex: texture_3d<f32>;
@group(0) @binding(3) var maskTex: texture_3d<u32>;
@group(0) @binding(4) var velOut: texture_storage_3d<rgba16float, write>;
@group(0) @binding(5) var<storage, read> bricks: array<u32>;

#include "sim_brick"

@compute @workgroup_size(4, 4, 4)
fn main(@builtin(workgroup_id) wg: vec3u, @builtin(local_invocation_id) li: vec3u) {
  let id = brickCell(wg, li);
  if (any(id >= vec3u(g.simRes.xyz))) {
    return;
  }
  let c = vec3i(id);
  let m = textureLoad(maskTex, c, 0).x;
  var v = vec3f(0.0);
  if ((m & 1u) == 0u) {
    let vin = textureLoad(velIn, c, 0).xyz;
    let p = textureLoad(pTex, c, 0).x;
    let inv = 1.0 / g.simMin.w;
    if ((m & 2u) == 0u) { v.x = vin.x - (p - textureLoad(pTex, c + vec3i(-1, 0, 0), 0).x) * inv; }
    if ((m & 8u) == 0u) { v.y = vin.y - (p - textureLoad(pTex, c + vec3i(0, -1, 0), 0).x) * inv; }
    if ((m & 32u) == 0u) { v.z = vin.z - (p - textureLoad(pTex, c + vec3i(0, 0, -1), 0).x) * inv; }
  }
  textureStore(velOut, c, vec4f(v, 0.0));
}
`,Pe=`// Measures the flame as a light source. The flame's height is cut into four
// zones; for each one this sums the light it emits and where that light sits.
// The renderer treats every zone as a small lamp with exactly that power and
// position, so the glow on the ice flickers and wanders with the real flame.
//
// Per zone (8 integers): r, g, b, luminance, luminance * x, * y, * z, unused.
// Sums are fixed point: one count is INTENSITY_UNIT of radiant intensity.

#include "globals"
#include "flame_common"

@group(0) @binding(1) var scalTex: texture_3d<f32>;
@group(0) @binding(2) var bbLut: texture_2d<f32>;
@group(0) @binding(3) var samp: sampler;
@group(0) @binding(4) var<storage, read_write> zones: array<atomic<i32>, 32>;
@group(0) @binding(5) var<storage, read> bricks: array<u32>;

#include "sim_brick"

const BB_TMIN: f32 = 600.0;
const BB_TMAX: f32 = 2600.0;
const INTENSITY_UNIT: f32 = 1e-9;
const ZONE_HEIGHT: f32 = 0.014;

@compute @workgroup_size(1)
fn main(@builtin(workgroup_id) wg: vec3u) {
  let res = vec3i(g.simRes.xyz);
  let base = vec3i(brickCell(wg, vec3u(0u)));
  let dx = g.simMin.w;
  // radiance per millimetre of path -> radiant intensity of one cell
  let cellScale = 1000.0 * dx * dx * dx / INTENSITY_UNIT;

  var rgb: array<vec3f, 4>;
  var mom: array<vec4f, 4>; // luminance, luminance * position
  for (var z = 0; z < 4; z++) {
    rgb[z] = vec3f(0.0);
    mom[z] = vec4f(0.0);
  }

  for (var k = 0; k < 4; k++) {
    for (var j = 0; j < 4; j++) {
      for (var i = 0; i < 4; i++) {
        let c = base + vec3i(i, j, k);
        if (any(c >= res)) {
          continue;
        }
        let s = textureLoad(scalTex, c, 0);
        if (s.x < 0.004) {
          continue;
        }
        let glow = flameGlow(s);
        let bb = textureSampleLevel(bbLut, samp, vec2f((glow.x - BB_TMIN) / (BB_TMAX - BB_TMIN), 0.5), 0.0).rgb;
        let e = (bb * (glow.y * g.p.flameGain) + vec3f(0.13, 0.35, 1.0) * (glow.z * g.p.blueGain)) * cellScale;
        let pos = g.simMin.xyz + (vec3f(c) + 0.5) * dx;
        let zi = clamp(i32(floor((pos.y - (g.p.burnerY - 0.004)) / ZONE_HEIGHT)), 0, 3);
        let lum = dot(e, vec3f(0.2126, 0.7152, 0.0722));
        rgb[zi] += e;
        mom[zi] += vec4f(lum, lum * pos * 16.0);
      }
    }
  }

  for (var z = 0; z < 4; z++) {
    if (mom[z].x < 0.5) {
      continue;
    }
    let o = z * 8;
    atomicAdd(&zones[o], i32(rgb[z].x));
    atomicAdd(&zones[o + 1], i32(rgb[z].y));
    atomicAdd(&zones[o + 2], i32(rgb[z].z));
    atomicAdd(&zones[o + 3], i32(mom[z].x));
    atomicAdd(&zones[o + 4], i32(mom[z].y));
    atomicAdd(&zones[o + 5], i32(mom[z].z));
    atomicAdd(&zones[o + 6], i32(mom[z].w));
  }
}
`,Fe=`// One-time: lists the bricks of the simulation grid (4 x 4 x 4 cells, one
// workgroup each) that hold any gas. Four fifths of the grid is ice: its cells
// are zero in every field and stay zero, so the solver's passes are dispatched
// over this list only (see brickCell in sim_brick.wgsl) and leave the rest
// alone. The list's length goes straight into the arguments of an indirect
// dispatch: [count, 1, 1].

@group(0) @binding(0) var maskTex: texture_3d<u32>;
@group(0) @binding(1) var<storage, read_write> bricks: array<u32>;
@group(0) @binding(2) var<storage, read_write> args: array<atomic<u32>, 3>;

@compute @workgroup_size(1)
fn main(@builtin(global_invocation_id) id: vec3u) {
  let res = textureDimensions(maskTex);
  let base = id * 4u;
  if (any(base >= res)) {
    return;
  }
  var gas = false;
  for (var k = 0u; k < 4u; k++) {
    for (var j = 0u; j < 4u; j++) {
      for (var i = 0u; i < 4u; i++) {
        let c = base + vec3u(i, j, k);
        if (all(c < res) && (textureLoad(maskTex, c, 0).x & 1u) == 0u) {
          gas = true;
        }
      }
    }
  }
  if (gas) {
    let slot = atomicAdd(&args[0], 1u);
    bricks[slot] = id.x | (id.y << 8u) | (id.z << 16u);
  }
}
`,Ie={noise:E,shape:D,globals:O,fullscreen:k,flame_common:ce,optics:le,ice_field:ue,relief:de,faces:fe,cavity:pe,walls:me,lights:he,zones:ge,frost:_e,cracks:ve,bubbles:ye,bubble_data:be,air:Se,ice_data:Ce,flame_volume:we,emitter:Te,ice_geometry:`const HAS_CAVITY = true;`,source_dimensions:`
    const ZONE_WIDE: f32 = 0.002;
    const ZONE_TALL: f32 = 0.004;
    const SOURCE_GLOSS_AREA: f32 = 3.6e-5;
  `,sim_brick:`// The solver's passes run one workgroup per brick of 4 x 4 x 4 cells that holds
// gas (listed once by sim_bricks.wgsl), not over the whole grid: the cells of
// the ice around the hollow are zero and stay so. Expects \`bricks\`.

fn brickCell(wg: vec3u, li: vec3u) -> vec3u {
  let b = bricks[wg.x];
  return vec3u(b & 255u, (b >> 8u) & 255u, b >> 16u) * 4u + li;
}
`},Le={emitter:Ee,ice_geometry:`const HAS_CAVITY = false;`,source_dimensions:`
    const ZONE_WIDE: f32 = 0.0009;
    const ZONE_TALL: f32 = 0.0010;
    const SOURCE_GLOSS_AREA: f32 = 3.2e-6;
  `},N={bakeField:A,bakeSdf:j,bakeNoise:M,bakeOccupancy:ee,bakeFaces:te,bakeLight:ne,bakeBubbles:xe,trace:re,tonemap:ie,final:ae,compose:oe,bloom:se,simMask:De,simAdvect:Oe,simDiffuse:ke,simViscosity:Ae,simDivergence:je,simPressure:Me,simProject:Ne,simZones:Pe,simBricks:Fe};function P(e,t={}){let n={...Ie,...t},r=new Set,i=e=>e.replace(/^[ \t]*#include\s+"([\w.-]+)"[ \t]*$/gm,(e,t)=>{if(r.has(t))return``;r.add(t);let a=n[t];if(a===void 0)throw Error(`shader chunk not found: ${t}`);return i(a)});return i(e)}var Re=[`g.p.showBubbles > 0.5`,`false`],ze=[`g.p.showCracks > 0.5`,`false`],Be=[`let cav = inCavity(pos);`,`let cav = false;`],Ve=[`fn frostAt(p: vec3f, n: vec3f, dist: f32, view: vec3f) -> Frost {`,`fn frostAt(p: vec3f, n: vec3f, dist: f32, view: vec3f) -> Frost {
  if (true) { var e: Frost; e.cover = 0.0; e.film = 0.0; e.refl = 0.0; e.thru = 0.0; e.thick = 0.0; e.tall = 1.0; e.hoar = 0.0; e.n = n; return e; }`],He=[{name:`core (no hollow, frost, cracks, bubbles)`,cuts:[Be,Ve,ze,Re]},{name:`+ hollow and flame`,cuts:[Ve,ze,Re]},{name:`+ frost`,cuts:[ze,Re]},{name:`+ cracks`,cuts:[Re]},{name:`+ bubbles (the whole camera pass)`,cuts:[]}];async function Ue(e){e.style.display=`none`;let t=document.createElement(`pre`);t.style.cssText=`position:fixed;inset:0;margin:0;padding:24px 16px;color:#c9d1d9;background:#000;font:12px/1.5 ui-monospace,monospace;white-space:pre-wrap;overflow:auto`,document.body.append(t);let n=[navigator.userAgent,``],r=e=>{e!==void 0&&n.push(e),t.textContent=n.join(`
`)},i=()=>new Promise(e=>setTimeout(e,120));r(`compiling the camera pass in stages...`),await i();let{device:a}=await o(e,(e,t)=>r(`GPU lost: ${e} ${t}`));a.addEventListener(`uncapturederror`,e=>r(`error: ${e.error.message.split(`
`)[0]}`));let s={params:new T().wgslStruct()},c=P(N.trace,s),l=[{format:`rgba32float`},{format:`rgba16float`},{format:`rgba16float`}];for(let e of He){let t=c;for(let[n,i]of e.cuts)t.includes(n)?t=t.replace(n,i):r(`${e.name}: could not be made (no "${n}")`);r(`${e.name}: compiling...`),await i();let o=performance.now(),s=a.createShaderModule({label:e.name,code:t}),u=performance.now(),d=await s.getCompilationInfo(),f=performance.now(),p=d.messages.filter(e=>e.type===`error`),m=``;try{await a.createRenderPipelineAsync({label:e.name,layout:`auto`,vertex:{module:s,entryPoint:`vs`},fragment:{module:s,entryPoint:`fs`,targets:l},primitive:{topology:`triangle-list`}}),m=`${Math.round(performance.now()-f)} ms`}catch(e){m=`failed: ${String(e instanceof Error?e.message:e).split(`
`)[0]}`}n.pop(),r(`${e.name}: module ${Math.round(u-o)} ms + ${Math.round(f-u)} ms, pipeline ${m}${p.length?`, ${p.length} errors: ${p[0].message}`:``}`),await i()}r(``),r(`done`),new URLSearchParams(location.search).get(`report`)}var We=1900;function F(e,t,n,r){let i=(e-t)/(e<t?n:r);return Math.exp(-.5*i*i)}function Ge(e){return[1.056*F(e,599.8,37.9,31)+.362*F(e,442,16,26.7)-.065*F(e,501.1,20.4,26.2),.821*F(e,568.8,46.9,40.5)+.286*F(e,530.9,16.3,31.1),1.217*F(e,437,11.8,36)+.681*F(e,459,26,13.8)]}function Ke(e){let t=0,n=0,r=0;for(let i=380;i<=780;i+=5){let a=1/((i/1e3)**5*(Math.exp(14387769/(i*e))-1))*(550/i),[o,s,c]=Ge(i);t+=a*o,n+=a*s,r+=a*c}return[t,n,r]}function qe(e){let[t,n,r]=Ke(e);return[3.2404542*t-1.5371385*n-.4985314*r,-.969266*t+1.8760108*n+.041556*r,.0556434*t-.2040259*n+1.0572252*r]}var Je=new Float32Array(1),Ye=new Uint32Array(Je.buffer);function Xe(e){Je[0]=e;let t=Ye[0],n=t>>>16&32768,r=(t>>>23&255)-112,i=t&8388607;return r<=0?r<-10?n:n|((i|8388608)>>1-r)+4096>>13:r>=31?n|31744:(n|r<<10)+(i+4096>>13)}function Ze(){let e=Ke(We)[1],t=new Uint16Array(1024);for(let n=0;n<256;n++){let r=qe(600+2e3*n/255);for(let i=0;i<3;i++)t[n*4+i]=Xe(Math.max(0,r[i]/e));t[n*4+3]=Xe(1)}return t}function Qe(e){let t=Ke(We)[1],n=qe(e);return[Math.max(0,n[0]/t),Math.max(0,n[1]/t),Math.max(0,n[2]/t)]}var $e=class{count;onProgress;files=[];constructor(e,t){this.count=e,this.onProgress=t}async bytes(e){let t=()=>new i(`The demo's data could not be loaded.
Check the connection and reload the page.`),n;try{n=await fetch(e)}catch{throw t()}if(!n.ok)throw new i(`The demo's data could not be loaded (error ${n.status}).\nReload the page to try again.`);let r={size:n.headers.get(`content-encoding`)?0:Number(n.headers.get(`content-length`))||0,got:0};this.files.push(r),this.report();let a=[];try{let e=n.body?.getReader();if(!e)a.push(new Uint8Array(await n.arrayBuffer()));else for(;;){let{done:t,value:n}=await e.read();if(t)break;a.push(n),r.got+=n.length,this.report()}}catch{throw t()}let o=new Uint8Array(a.reduce((e,t)=>e+t.length,0)),s=0;for(let e of a)o.set(e,s),s+=e.length;return r.got=r.size,this.report(),o}report(){let e=this.files.filter(e=>e.size>0),t=e.reduce((e,t)=>e+t.size,0);this.files.length<this.count||t===0?this.onProgress(null):this.onProgress(Math.min(1,e.reduce((e,t)=>e+t.got,0)/t))}},et=36.5,tt=34.75,nt=1/30,rt=9.81,it=320,I=1.15;function L(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function at(e){return Math.round(255*Math.min(1,Math.max(0,e)))}function R(e,t,n,r){for(let i=0;i<3;i++)e[i]=Math.min(e[i],n[i]-r),t[i]=Math.max(t[i],n[i]+r)}function ot(e){let t=Math.min(e,tt),n=L(0,3.8,t),r=L(4,12,t)*(1-L(24,33.5,t)),i=L(23,34.5,t),a=Math.sin(t*32.3+1.6*Math.sin(t*4.4))+.5*Math.sin(t*47.9),o=(65e-5+.00136*n+28e-5*r-4e-4*i)*(1+(.012+.035*r)*a),s=-.009+.004*L(0,tt,t),c=9e-5+17e-5*r,l=c*(Math.sin(t*18.7)+.7*Math.sin(t*33.5+.8)),u=c*(Math.sin(t*22.1+1.2)+.6*Math.sin(t*37.2)),d=1-L(tt,35.23,e),f=s-o*(.8+.05*a),p=(.26+.6*n+.06*r-.45*i)*(1+.027*a+.018*Math.sin(t*8));return{at:[l,f,u],radius:o*Math.sqrt(d),heat:p*d,tip:s}}function z(e,t){let n=-Math.expm1(-e.drag*t)/e.drag;return[e.origin[0]+e.speed[0]*n,e.origin[1]+e.speed[1]*n-rt*(t-n)/e.drag,e.origin[2]+e.speed[2]*n]}function st(e,t){let n=Math.exp(-e.drag*t);return[e.speed[0]*n,e.speed[1]*n-rt*(1-n)/e.drag,e.speed[2]*n]}function ct(e,t){return e.heat*Math.exp(-e.cooling*t)}function lt(e){let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]}function ut(e){let t=15791803+Math.imul(e,2654435769)>>>0,n=()=>(t=Math.imul(t,1664525)+1013904223>>>0,(t+.5)/4294967296),r=(e,t)=>e+n()*(t-e),i=()=>{let e=r(-1,1),t=Math.sqrt(1-e*e),n=r(0,2*Math.PI);return[t*Math.cos(n),e,t*Math.sin(n)]},a=[],o=[],s=0,c=[-.0045,-.017,-.0045],l=[.0045,.001,.0045];function u(e,t,d,f,p,m,h,g){let _=.00135/f,v=.00185/f,y=h<8&&f>12e-6&&n()<g,b=Math.log(p/.2)/v,x=b;if(y){let e=h===0&&(m<.45||f>75e-6)?r(.011,.03):h===0?r(.0042,.011):r(.0014,.0062);x=Math.min(b,e*Math.sqrt(f/52e-6))}let S={birth:e,origin:t,speed:d,radius:f,heat:p,drag:_,cooling:v,life:x};a.push(S),h===0&&o.push(S),s=Math.max(s,x);let C=z(S,x);if(R(c,l,t,I*f),R(c,l,C,I*f),d[1]>0){let e=Math.log1p(d[1]*_/rt)/_;e<x&&R(c,l,z(S,e),I*f)}if(!y)return;let w=Math.floor(h===0?r(3,5.9):r(2,4.3)),T=i(),E=[],D=[],O=0,k=[0,0,0];for(let e=0;e<w;e++){let t=e===0?r(1.8,3.2):r(.22,1)**2,n=i(),a=.72*(n[0]*T[0]+n[1]*T[1]+n[2]*T[2]),o=(e===0?r(.11,.37):r(.54,1.14))*t**-.15*.94**h,s=[(n[0]-a*T[0])*o,(n[1]-a*T[1])*o,(n[2]-a*T[2])*o];E.push(t),D.push(s),O+=t;for(let e=0;e<3;e++)k[e]+=t*s[e]}let A=st(S,x),j=ct(S,x);for(let t=0;t<w;t++){let n=D[t].map((e,t)=>A[t]+e-k[t]/O),i=f*Math.cbrt(E[t]/O),a=j+(p-j)*r(.72,.99),o=m*(t===0?.95-.028*h:h<2?.27:.035);u(e+x,C,n,i,a,m,h+1,o)}}let d=[0,0,0],f=0,p=0;for(let e=4;e<34.6&&(e-=Math.log(n())/92,!(e>=34.6));){let t=L(8.5,14,e)*(1-L(22.5,27,e)),a=L(23.5,34.6,e),o=.35+1.45*L(-.75,.67,Math.sin(7.3*e+1.7*Math.sin(3.13*e))+.48*Math.sin(16.4*e)),s=(1.8+3.6*L(4,10.5,e)+39*t)*o*(1-.89*a);if(n()*92>s||e-p<.004)continue;p=e,e>f&&(d=i(),f=e+r(.045,.21)*t);let c=i(),l=r(.15,1.05)*t,m=lt([c[0]+l*d[0],c[1]+l*d[1]-1.14*a,c[2]+l*d[2]]),h=ot(e),g=1-L(8.5,12,e),_=r(.8,1.62)*(1+.2*g)*(1-.68*a),v=(n()<.055+.12*g?r(75e-6,91e-6):r(34e-6,6e-5))*(1-.3*a),y=m.map((e,t)=>h.at[t]+e*h.radius*.96);u(e,y,m.map(e=>e*_),v,r(.87,1)*(1-.26*a),t,0,(.33+.63*t)*(1-a))}return a.sort((e,t)=>e.birth-t.birth),{tracks:a,ejections:o,maxLife:s,min:c,max:l}}function dt(e,t){let n=0,r=e.length;for(;n<r;){let i=n+r>>>1;e[i].birth<=t?n=i+1:r=i}return n}var ft=Array.from({length:256},(e,t)=>{let n=t/255,[r,i,a]=Qe(1050+1280*n**.75+70*L(.9,1,n));return[44*r,44*i,44*a]}),pt=[1.65,.229,.019],mt=[.2126,.7152,.0722],ht=class{data=new Float32Array(2584);zones=new Int32Array(32);light=new Float64Array(32);cycleIndex=0;cycle=ut(0);time=0;constructor(){this.draw(0)}get phase(){let e=this.time%et;return e<4?`蕾`:e<11.5?`牡丹`:e<25?`松葉`:e<35.23?`散り菊`:`余韻`}reset(){this.time=0,this.advance(0)}advance(e){this.time+=Math.max(0,e);let t=Math.floor(this.time/et);t!==this.cycleIndex&&(this.cycle=ut(t),this.cycleIndex=t),this.draw(this.time%et)}addLight(e,t,n,r,i){let a=e*8,o=Math.PI*n*n*r**3.5*1e9,s=o*(i[0]*mt[0]+i[1]*mt[1]+i[2]*mt[2]);for(let e=0;e<3;e++)this.light[a+e]+=o*i[e],this.light[a+4+e]+=16*s*t[e];this.light[a+3]+=s}draw(e){let t=this.data,n=ot(e);t.set(n.at,0),t[3]=n.radius,t[4]=n.heat,t[5]=n.tip,t[6]=e,this.light.fill(0),this.addLight(0,n.at,n.radius,n.heat,pt);let r=0,i=[...n.at],a=[...n.at];R(i,a,n.at,1.45*n.radius);let{tracks:o,ejections:s,maxLife:c}=this.cycle,l=dt(o,e-c-nt),u=dt(o,e),d=0;for(let t=l;t<u;t++){let n=e-o[t].birth;n>0&&n-nt<o[t].life&&d++}for(let n=l;n<u;n++){let s=o[n],c=e-s.birth,l=Math.max(0,c-nt),u=Math.min(c,s.life);if(u<=l)continue;d--;let f=z(s,l),p=z(s,u),m=z(s,(l+u)*.5),h=[p[0]-f[0],p[1]-f[1],p[2]-f[2]],g=h[0]**2+h[1]**2+h[2]**2,_=m.map((e,t)=>e-f[t]),v=(h[0]*_[0]+h[1]*_[1]+h[2]*_[2])/Math.max(1e-14,g),y=Math.hypot(_[0]-h[0]*v,_[1]-h[1]*v,_[2]-h[2]*v),b=Math.ceil(Math.sqrt(y/(4e-5+.55*s.radius))),x=Math.ceil(s.drag*(u-l)/.45),S=Math.max(1,it-r-d),C=Math.min(8,S,Math.max(1,b,x)),w=(u-l)/C,T=w/nt,E=f,D=at(ct(s,l)),O=at(T);for(let e=0;e<C&&r<it;e++){let n=l+w*(e+1),o=e+1===C?p:z(s,n),c=at(ct(s,n)),u=[(E[0]+o[0])*.5,(E[1]+o[1])*.5,(E[2]+o[2])*.5],d=Math.floor((Math.atan2(u[2],u[0])+Math.PI)*(3/(2*Math.PI)))%3,f=ct(s,n-w*.5);this.addLight(1+d,u,s.radius*Math.sqrt(T),1,ft[at(f)]),R(i,a,E,I*s.radius),R(i,a,o,I*s.radius);let m=24+8*r++;t.set(E,m),t[m+3]=s.radius,t.set(o,m+4),t[m+7]=D+256*c+65536*O,E=o,D=c}}t[7]=r,t.set(i,8),t.set(a,12),t.set(this.cycle.min,16),t.set(this.cycle.max,20);let f=0,p=[0,0,0];for(let t=dt(s,e-.072);t<s.length&&s[t].birth<=e+.018;t++){let n=s[t],r=e-n.birth,i=(r<0?.82*L(-.018,0,r):-Math.exp(-r/.022))*Math.min(1,(n.radius/56e-6)**2);Math.abs(i)>Math.abs(f)&&(f=i,p=lt(n.speed))}t[11]=p[0],t[15]=p[1],t[19]=p[2],t[23]=f;for(let e=0;e<4;e++){let t=8*e;for(let e=0;e<8;e++)this.zones[t+e]=Math.round(this.light[t+e]);if(this.light[t+3]<1){let r=(e-.5)/3*2*Math.PI-Math.PI,i=e===0?0:.011;this.zones[t+3]=65536,this.zones[t+4]=Math.round(1048576*Math.cos(r)*i),this.zones[t+5]=Math.round(1048576*(e===0?n.at[1]:n.tip-.004)),this.zones[t+6]=Math.round(1048576*Math.sin(r)*i)}}}},B=[64,104,64],gt=.0014,_t=[-.0448,-.066,-.0448],V=1/480,H=B.map(e=>Math.ceil(e/4)),vt=class{device;globalsBuf;sdfTex;sampClamp;bbTex;flameTex;time=0;zonesBuf;vel;scal;div;pressure;mask;bricks;brickArgs;advectPipe;diffusePipe;viscPipe;divPipe;pressPipe;projectPipe;zonesPipe;zonesBG;advectBG;diffuseBG;viscBG;divBG;pressBG;projectBG;constructor(e,t,n,r,i){this.device=e,this.globalsBuf=t,this.sdfTex=n,this.sampClamp=r,this.bbTex=i}async init(e){let{device:t}=this;navigator.gpu.wgslLanguageFeatures.has(`readonly_and_readwrite_storage_textures`)||r(`This browser cannot run the flame simulation: it has no read-write storage textures.`);let n=GPUTextureUsage.STORAGE_BINDING|GPUTextureUsage.TEXTURE_BINDING,i=(e,n,r)=>t.createTexture({label:e,dimension:`3d`,size:[...B],format:n,usage:r});this.vel=[i(`vel0`,`rgba16float`,n|GPUTextureUsage.COPY_DST|GPUTextureUsage.COPY_SRC),i(`vel1`,`rgba16float`,n),i(`vel2`,`rgba16float`,n),i(`vel3`,`rgba16float`,n)],this.scal=[i(`scal0`,`rgba16float`,n|GPUTextureUsage.COPY_DST|GPUTextureUsage.COPY_SRC),i(`scal1`,`rgba16float`,n),i(`scal2`,`rgba16float`,n)],this.flameTex=this.scal[0],this.div=i(`div`,`r32float`,n),this.pressure=i(`pressure`,`r32float`,n|GPUTextureUsage.COPY_DST),this.mask=i(`mask`,`r32uint`,n);let[a,o,c,l,u,d,f,p,m]=await Promise.all([s(t,`sim-mask`,P(N.simMask,e)),s(t,`sim-bricks`,P(N.simBricks,e)),s(t,`sim-advect`,P(N.simAdvect,e)),s(t,`sim-diffuse`,P(N.simDiffuse,e)),s(t,`sim-viscosity`,P(N.simViscosity,e)),s(t,`sim-divergence`,P(N.simDivergence,e)),s(t,`sim-pressure`,P(N.simPressure,e)),s(t,`sim-project`,P(N.simProject,e)),s(t,`sim-zones`,P(N.simZones,e))]),h=(e,n)=>t.createComputePipelineAsync({label:e,layout:`auto`,compute:{module:n,entryPoint:`main`}}),[g,_,v,y,b,x,S,C,w]=await Promise.all([h(`sim-mask`,a),h(`sim-bricks`,o),h(`sim-advect`,c),h(`sim-diffuse`,l),h(`sim-viscosity`,u),h(`sim-divergence`,d),h(`sim-pressure`,f),h(`sim-project`,p),h(`sim-zones`,m)]);this.advectPipe=v,this.diffusePipe=y,this.viscPipe=b,this.divPipe=x,this.pressPipe=S,this.projectPipe=C,this.zonesPipe=w;let T={buffer:this.globalsBuf},E=e=>e.createView(),D=H[0]*H[1]*H[2];this.bricks=t.createBuffer({label:`sim-bricks`,size:D*4,usage:GPUBufferUsage.STORAGE}),this.brickArgs=t.createBuffer({label:`sim-brick-args`,size:12,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.INDIRECT|GPUBufferUsage.COPY_DST}),t.queue.writeBuffer(this.brickArgs,0,new Uint32Array([0,1,1]));let O={buffer:this.bricks};this.advectBG=t.createBindGroup({label:`sim-advect`,layout:v.getBindGroupLayout(0),entries:[{binding:0,resource:T},{binding:1,resource:E(this.vel[0])},{binding:2,resource:E(this.scal[0])},{binding:3,resource:this.sampClamp},{binding:4,resource:E(this.mask)},{binding:5,resource:E(this.vel[1])},{binding:6,resource:E(this.scal[1])},{binding:7,resource:O}]});let k=(e,n)=>t.createBindGroup({label:`sim-diffuse${e}${n}`,layout:y.getBindGroupLayout(0),entries:[{binding:0,resource:T},{binding:1,resource:E(this.scal[1])},{binding:2,resource:E(this.scal[e])},{binding:3,resource:E(this.mask)},{binding:4,resource:E(this.scal[n])},{binding:5,resource:O}]});this.diffuseBG=[k(1,2),k(2,0),k(0,2)];let A=(e,n)=>t.createBindGroup({label:`sim-viscosity${e}${n}`,layout:b.getBindGroupLayout(0),entries:[{binding:0,resource:T},{binding:1,resource:E(this.vel[1])},{binding:2,resource:E(this.vel[e])},{binding:3,resource:E(this.scal[0])},{binding:4,resource:E(this.mask)},{binding:5,resource:E(this.vel[n])},{binding:6,resource:O}]});this.viscBG=[A(1,2),A(2,3),A(3,2)],this.divBG=t.createBindGroup({label:`sim-divergence`,layout:x.getBindGroupLayout(0),entries:[{binding:0,resource:T},{binding:1,resource:E(this.vel[3])},{binding:2,resource:E(this.mask)},{binding:3,resource:E(this.div)},{binding:4,resource:E(this.scal[0])},{binding:5,resource:E(this.scal[1])},{binding:6,resource:O}]}),this.pressBG=[0,1].map(e=>{let n=t.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),r=new ArrayBuffer(16);return new Uint32Array(r,0,1)[0]=e,new Float32Array(r,4,1)[0]=1.72,t.queue.writeBuffer(n,0,r),t.createBindGroup({label:`sim-pressure${e}`,layout:S.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:n}},{binding:1,resource:E(this.div)},{binding:2,resource:E(this.mask)},{binding:3,resource:E(this.pressure)},{binding:4,resource:O}]})}),this.projectBG=t.createBindGroup({label:`sim-project`,layout:C.getBindGroupLayout(0),entries:[{binding:0,resource:T},{binding:1,resource:E(this.vel[3])},{binding:2,resource:E(this.pressure)},{binding:3,resource:E(this.mask)},{binding:4,resource:E(this.vel[0])},{binding:5,resource:O}]}),this.zonesBuf=t.createBuffer({label:`flame-zones`,size:128,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this.zonesBG=t.createBindGroup({label:`sim-zones`,layout:w.getBindGroupLayout(0),entries:[{binding:0,resource:T},{binding:1,resource:E(this.scal[0])},{binding:2,resource:E(this.bbTex)},{binding:3,resource:this.sampClamp},{binding:4,resource:{buffer:this.zonesBuf}},{binding:5,resource:O}]});let j=t.createCommandEncoder({label:`sim-mask`}),M=j.beginComputePass();M.setPipeline(g),M.setBindGroup(0,t.createBindGroup({layout:g.getBindGroupLayout(0),entries:[{binding:0,resource:T},{binding:1,resource:E(this.sdfTex)},{binding:2,resource:this.sampClamp},{binding:3,resource:E(this.mask)}]})),M.dispatchWorkgroups(...H),M.setPipeline(_),M.setBindGroup(0,t.createBindGroup({layout:_.getBindGroupLayout(0),entries:[{binding:0,resource:E(this.mask)},{binding:1,resource:O},{binding:2,resource:{buffer:this.brickArgs}}]})),M.dispatchWorkgroups(...H),M.end(),t.queue.submit([j.finish()]),this.reset()}reset(){let{device:e}=this,[t,n,r]=B,i=e=>({bytesPerRow:t*e,rowsPerImage:n}),a=new Uint8Array(t*n*r*8);e.queue.writeTexture({texture:this.vel[0]},a,i(8),[t,n,r]),e.queue.writeTexture({texture:this.scal[0]},a,i(8),[t,n,r]),e.queue.writeTexture({texture:this.pressure},a.subarray(0,t*n*r*4),i(4),[t,n,r]),this.time=0}async readVolume(e){let{device:t}=this,[n,r,i]=B,a=t.createBuffer({size:n*r*i*8,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),o=t.createCommandEncoder({label:`sim-readback`});o.copyTextureToBuffer({texture:e===`scalars`?this.scal[0]:this.vel[0]},{buffer:a,bytesPerRow:n*8,rowsPerImage:r},[n,r,i]),t.queue.submit([o.finish()]),await a.mapAsync(GPUMapMode.READ);let s=new Uint16Array(a.getMappedRange().slice(0));a.unmap(),a.destroy();let c=new Float32Array(s.length);for(let e=0;e<s.length;e++){let t=s[e],n=t>>10&31,r=t&1023,i=n===0?r*2**-24:n===31?r?NaN:1/0:(r+1024)*2**(n-25);c[e]=t&32768?-i:i}return c}encodeZones(e){e.clearBuffer(this.zonesBuf);let t=e.beginComputePass({label:`sim-zones`});t.setPipeline(this.zonesPipe),t.setBindGroup(0,this.zonesBG),t.dispatchWorkgroupsIndirect(this.brickArgs,0),t.end()}encode(e,t,n,r){if(t<=0)return;let i=e=>Math.max(2,2*Math.round(e/2)),a=i(n.diffuse),o=i(n.viscosity),s=Math.max(1,Math.round(n.pressure));{let n=e.beginComputePass({label:`sim`});for(let e=0;e<t;e++){n.setPipeline(this.advectPipe),n.setBindGroup(0,this.advectBG),n.dispatchWorkgroupsIndirect(this.brickArgs,0),n.setPipeline(this.diffusePipe);for(let e=0;e<a;e++)n.setBindGroup(0,this.diffuseBG[e===0?0:e%2==1?1:2]),n.dispatchWorkgroupsIndirect(this.brickArgs,0);n.setPipeline(this.viscPipe);for(let e=0;e<o;e++)n.setBindGroup(0,this.viscBG[e===0?0:e%2==1?1:2]),n.dispatchWorkgroupsIndirect(this.brickArgs,0);n.setPipeline(this.divPipe),n.setBindGroup(0,this.divBG),n.dispatchWorkgroupsIndirect(this.brickArgs,0),n.setPipeline(this.pressPipe);for(let e=0;e<s;e++)n.setBindGroup(0,this.pressBG[0]),n.dispatchWorkgroupsIndirect(this.brickArgs,0),n.setBindGroup(0,this.pressBG[1]),n.dispatchWorkgroupsIndirect(this.brickArgs,0);n.setPipeline(this.projectPipe),n.setBindGroup(0,this.projectBG),n.dispatchWorkgroupsIndirect(this.brickArgs,0)}n.end(),this.time+=t*r}}};async function yt(e,t,n){let r=await createImageBitmap(new Blob([n],{type:`image/png`}),{colorSpaceConversion:`none`,premultiplyAlpha:`none`}),i=Math.floor(Math.log2(Math.max(r.width,r.height)))+1,a=e.createTexture({label:t,size:[r.width,r.height],format:`rgba8unorm`,mipLevelCount:i,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});e.queue.copyExternalImageToTexture({source:r},{texture:a,mipLevel:0},[r.width,r.height]);let o=r.width,s=r.height,c=r;for(let t=1;t<i;t++){o=Math.max(1,o>>1),s=Math.max(1,s>>1);let n=new OffscreenCanvas(o,s),r=n.getContext(`2d`);if(!r)break;r.imageSmoothingEnabled=!0,r.imageSmoothingQuality=`high`,r.drawImage(c,0,0,o,s),e.queue.copyExternalImageToTexture({source:n},{texture:a,mipLevel:t},[o,s]),c=n}return r.close(),a}var bt=new URL(`bubble-grid-CHFX49gA.bin`,import.meta.url).href,xt=new URL(`bubbles-Dhb7BCWl.bin`,import.meta.url).href,St=new URL(`cracks-EyYG8vEI.bin`,import.meta.url).href,Ct=new URL(`cracks-D6wfm_Vq.png`,import.meta.url).href,wt=new URL(`crystals-Bq4YsSjq.png`,import.meta.url).href,Tt=new URL(`frost-DLCqnsXO.png`,import.meta.url).href,Et=.002,U=[-.16,-.196,-.14],W=[.16,.196,.14],G=[160,196,140],Dt=16,Ot=8,kt=16,At=[1088,768],K=[80,98,70],jt=80,Mt=4096,q=64,Nt=8,J=56,Pt=.012,Ft=[0,-.012,0],It=[.11,.158,.094],Lt=.03,Rt=2.399963229728653,zt=.02,Bt=.1,Vt=.05,Ht=.75,Ut=.85,Wt=1.3,Gt=.6,Kt=1.5,qt=96;function Jt(e,t,n){return e}var Yt=class{gpu;params;camera;sparkler;samples=0;frameIndex=0;bakeMs=0;marks={};doing=``;sim;zonesBuf;sparkGeometry;lastPaperHeight=0;refreshTip=!1;refreshSourceMask=!1;get simTime(){return this.sparkler?.time??this.sim?.time??0}resetSim(){this.simDebt=0,this.sim?.reset(),this.sparkler?.reset(),this.uploadSparkler(),this.sparkler?(this.lastPaperHeight=this.sparkler.data[5],this.refreshSourceMask=!0,this.refreshSparklerTip()):this.resetAccum()}refreshSparklerTip(){this.haveImage&&(this.refreshTip=!0,this.strip=0,this.samples=Math.min(this.samples,Math.max(0,Math.round(this.params.values.maxSamples)-12)))}uploadSparkler(){if(!this.sparkler||!this.sparkGeometry)return;let{data:e,zones:t}=this.sparkler;this.device.queue.writeBuffer(this.sparkGeometry,0,e,0,24+8*e[7]),this.device.queue.writeBuffer(this.zonesBuf,0,t)}device;globalsData;globalsBuf;finalData=new Float32Array(12);finalBuf;sdfTex;noiseTex;auxTex;occTex;airTex;frostTex;crackTex;crackBuf;crystalTex;faceTex;lightDirectTex;lightIndirectTex;extra={};lightMs=0;lightBaked=!1;lightBakePrograms;bubbleBuf;bubbleLightBuf;bubbleGridBuf;sampFrost;bbTex;sampClamp;sampRepeat;sceneBGL;historyBGL;historyPairBGL;tonemapBGL;composeBGL;bloomBGL;finalBGL;sceneBG;tracePipe;traceFlamePipe;tonemapPipe;composePipe;bloomDownPipe;bloomUpPipe;finalPipe;targets=null;statIndex=0;simDebt=0;inMotion=!1;stillFrames=0;motionFit=Ht;movingCount=0;movingInterval=0;budgetFactor=1;slowFrames=0;lastKind=`whole`;restInterval=0;quickestStrip=1/0;stripScale=1;strip=0;haveImage=!1;timedFrames=0;flameIndex=0;constructor(e,t,n,r){this.gpu=e,this.params=t,this.camera=n,this.sparkler=r,this.device=e.device,this.globalsData=new Float32Array(J+t.gpuFloatCount)}get frameKind(){return this.lastKind}get internalSize(){return this.targets?[this.targets.width,this.targets.height]:[0,0]}async init(e){let{device:t}=this,n={params:this.params.wgslStruct(),...this.sparkler&&Le};this.extra=n,this.globalsBuf=t.createBuffer({label:`globals`,size:this.globalsData.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.finalBuf=t.createBuffer({label:`final`,size:this.finalData.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.sampClamp=t.createSampler({magFilter:`linear`,minFilter:`linear`,addressModeU:`clamp-to-edge`,addressModeV:`clamp-to-edge`,addressModeW:`clamp-to-edge`}),this.sampRepeat=t.createSampler({magFilter:`linear`,minFilter:`linear`,addressModeU:`repeat`,addressModeV:`repeat`,addressModeW:`repeat`}),this.sampFrost=t.createSampler({magFilter:`linear`,minFilter:`linear`,mipmapFilter:`linear`,addressModeU:`repeat`,addressModeV:`repeat`,maxAnisotropy:8}),this.bbTex=t.createTexture({label:`blackbody`,size:[256,1],format:`rgba16float`,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),t.queue.writeTexture({texture:this.bbTex},Ze(),{bytesPerRow:2048},[256,1]);let r=performance.now(),i=e=>this.marks[e]=Math.round(performance.now()-r),a=new $e(6,t=>e?.(t)),o=e=>{let t=a.bytes(e);return t.catch(()=>{}),t},c={frost:o(Tt),crystals:o(wt),cracks:o(Ct),crackSheets:o(St),bubbles:o(xt),bubbleGrid:o(bt)},l=GPUShaderStage.FRAGMENT;this.sceneBGL=t.createBindGroupLayout({label:`scene`,entries:[{binding:0,visibility:l|GPUShaderStage.VERTEX,buffer:{type:`uniform`}},{binding:1,visibility:l,texture:{viewDimension:`3d`,sampleType:`float`}},{binding:2,visibility:l,texture:{viewDimension:`3d`,sampleType:`float`}},{binding:3,visibility:l,sampler:{type:`filtering`}},{binding:4,visibility:l,sampler:{type:`filtering`}},{binding:5,visibility:l,texture:{viewDimension:`3d`,sampleType:`float`}},{binding:6,visibility:l,texture:{sampleType:`float`}},{binding:7,visibility:l,texture:{viewDimension:`3d`,sampleType:`float`}},{binding:8,visibility:l,texture:{sampleType:`float`}},{binding:9,visibility:l,sampler:{type:`filtering`}},{binding:10,visibility:l,buffer:{type:`read-only-storage`}},{binding:12,visibility:l,buffer:{type:`read-only-storage`}},{binding:13,visibility:l,texture:{sampleType:`float`}},{binding:14,visibility:l,buffer:{type:`read-only-storage`}},{binding:15,visibility:l,buffer:{type:`read-only-storage`}},{binding:16,visibility:l,texture:{viewDimension:`2d-array`,sampleType:`float`}},{binding:17,visibility:l,texture:{viewDimension:`3d`,sampleType:`float`}},{binding:18,visibility:l,texture:{viewDimension:`3d`,sampleType:`float`}},{binding:19,visibility:l,buffer:{type:`read-only-storage`}},{binding:20,visibility:l,texture:{sampleType:`float`}},...this.sparkler?[{binding:21,visibility:l,buffer:{type:`read-only-storage`}}]:[]]}),this.historyBGL=t.createBindGroupLayout({label:`history`,entries:[{binding:0,visibility:l,texture:{sampleType:`unfilterable-float`}}]}),this.historyPairBGL=t.createBindGroupLayout({label:`history-pair`,entries:[{binding:0,visibility:l,texture:{sampleType:`unfilterable-float`}},{binding:1,visibility:l,texture:{sampleType:`unfilterable-float`}}]}),this.tonemapBGL=t.createBindGroupLayout({label:`tonemap`,entries:[{binding:0,visibility:l,buffer:{type:`uniform`}},{binding:1,visibility:l,texture:{sampleType:`float`}},{binding:2,visibility:l,texture:{sampleType:`float`}},{binding:3,visibility:l,sampler:{type:`filtering`}}]}),this.composeBGL=t.createBindGroupLayout({label:`compose`,entries:[{binding:0,visibility:l,texture:{sampleType:`unfilterable-float`}},{binding:1,visibility:l,texture:{sampleType:`unfilterable-float`}},{binding:2,visibility:l,texture:{sampleType:`unfilterable-float`}},{binding:3,visibility:l,buffer:{type:`read-only-storage`}}]}),this.bloomBGL=t.createBindGroupLayout({label:`bloom`,entries:[{binding:0,visibility:l,buffer:{type:`uniform`}},{binding:1,visibility:l,texture:{sampleType:`float`}},{binding:2,visibility:l,texture:{sampleType:`float`}},{binding:3,visibility:l,sampler:{type:`filtering`}}]}),this.finalBGL=t.createBindGroupLayout({label:`final`,entries:[{binding:0,visibility:l,buffer:{type:`uniform`}},{binding:1,visibility:l,texture:{sampleType:`float`}},{binding:2,visibility:l,sampler:{type:`filtering`}}]}),this.doing=`compiling the camera pass`;let u=(e,n,r,i,a=`fs`)=>t.createRenderPipelineAsync({label:e,layout:t.createPipelineLayout({bindGroupLayouts:r}),vertex:{module:n,entryPoint:`vs`},fragment:{module:n,entryPoint:a,targets:i},primitive:{topology:`triangle-list`}}),d=Jt(P(N.trace,n),`  let fc = corner.pos;
`,`discard;`),f=[this.sceneBGL,this.historyPairBGL,this.historyBGL];this.tracePipe=await u(`trace`,await s(t,`trace`,d),f,[{format:`rgba32float`},{format:`rgba16float`},{format:`rgba16float`}]),i(`camera pipeline 1`),this.traceFlamePipe=await u(`trace-flame`,await s(t,`trace-flame`,d),f,[{format:`rgba32float`,writeMask:0},{format:`rgba16float`},{format:`rgba16float`,writeMask:0}]),i(`camera pass compiled`),this.doing=`compiling the display passes`;let p=[{format:`rgba16float`}];this.composePipe=await u(`compose`,await s(t,`compose`,P(N.compose,n)),[this.composeBGL],p);let m=P(N.bloom,n);this.bloomDownPipe=await u(`bloom-down`,await s(t,`bloom-down`,m),[this.bloomBGL],p,`fs_down`),this.bloomUpPipe=await u(`bloom-up`,await s(t,`bloom-up`,m),[this.bloomBGL],p,`fs_up`),this.tonemapPipe=await u(`tonemap`,await s(t,`tonemap`,P(N.tonemap,n)),[this.tonemapBGL],p),this.finalPipe=await u(`final`,await s(t,`final`,P(N.final,n)),[this.finalBGL],[{format:this.gpu.format}]),this.doing=`compiling the light bake`,await this.compileLightBake(),i(`programs compiled`),this.doing=`loading the data`;let h=new Set,g=async(e,n)=>{let r=await e;i(`got ${n}`),h.add(n);let a=await yt(t,n,r);return h.delete(n),i(`decoded ${n}`),a},_=async(e,n)=>{let r=await e,i=t.createBuffer({label:n,size:Math.max(16,Math.ceil(r.byteLength/4)*4),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});return t.queue.writeBuffer(i,0,r),i};[this.frostTex,this.crystalTex,this.crackTex,this.crackBuf,this.bubbleBuf,this.bubbleGridBuf]=await Promise.all([g(c.frost,`frost`),g(c.crystals,`frost crystals`),g(c.cracks,`crack atlas`),_(c.crackSheets,`crack sheets`),_(c.bubbles,`bubbles`),_(c.bubbleGrid,`bubble grid`),this.bake().then(()=>{i(`baked volumes`),h.size>0&&(this.doing=`decoding ${[...h].join(`, `)}`)})]),i(`data and volumes`),this.bubbleLightBuf=t.createBuffer({label:`bubble light`,size:Math.max(48,this.bubbleBuf.size/32*48),usage:GPUBufferUsage.STORAGE}),this.writeStaticGlobals(),this.writeSimGlobals(V,0,1,!1),this.params.write(this.globalsData,J),t.queue.writeBuffer(this.globalsBuf,0,this.globalsData);let v;if(this.sparkler){let e=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST;this.zonesBuf=t.createBuffer({label:`sparkler light zones`,size:this.sparkler.zones.byteLength,usage:e}),this.sparkGeometry=t.createBuffer({label:`sparkler motion exposure`,size:this.sparkler.data.byteLength,usage:e}),this.uploadSparkler(),v=t.createTexture({label:`empty flame field`,dimension:`3d`,size:[1,1,1],format:`rgba16float`,usage:GPUTextureUsage.TEXTURE_BINDING})}else this.sim=new vt(t,this.globalsBuf,this.sdfTex,this.sampClamp,this.bbTex),this.doing=`setting up the flame`,await this.sim.init(n),this.zonesBuf=this.sim.zonesBuf,v=this.sim.flameTex;await t.queue.onSubmittedWorkDone(),i(`simulation ready`),this.bakeMs=performance.now()-r,this.sceneBG=t.createBindGroup({label:`scene`,layout:this.sceneBGL,entries:[{binding:0,resource:{buffer:this.globalsBuf}},{binding:1,resource:this.sdfTex.createView()},{binding:2,resource:this.noiseTex.createView()},{binding:3,resource:this.sampClamp},{binding:4,resource:this.sampRepeat},{binding:5,resource:v.createView()},{binding:6,resource:this.bbTex.createView()},{binding:7,resource:this.auxTex.createView()},{binding:8,resource:this.frostTex.createView()},{binding:9,resource:this.sampFrost},{binding:10,resource:{buffer:this.zonesBuf}},{binding:12,resource:{buffer:this.bubbleLightBuf}},{binding:13,resource:this.crackTex.createView()},{binding:14,resource:{buffer:this.bubbleBuf}},{binding:15,resource:{buffer:this.bubbleGridBuf}},{binding:16,resource:this.faceTex.createView({dimension:`2d-array`})},{binding:17,resource:this.lightDirectTex.createView()},{binding:18,resource:this.lightIndirectTex.createView()},{binding:19,resource:{buffer:this.crackBuf}},{binding:20,resource:this.crystalTex.createView()},...this.sparkGeometry?[{binding:21,resource:{buffer:this.sparkGeometry}}]:[]]}),this.doing=``}async bake(){let{device:e}=this;this.doing=`compiling the bakes`;let t=(t,n,r=`main`)=>e.createComputePipelineAsync({label:t,layout:`auto`,compute:{module:n,entryPoint:r}}),n=await t(`bake-noise`,await s(e,`bake-noise`,P(N.bakeNoise))),r=this.sparkler?6:7,i=await t(`bake-field`,await s(e,`bake-field`,P(N.bakeField,this.extra))),a=await t(`bake-sdf`,await s(e,`bake-sdf`,P(N.bakeSdf,this.extra))),o=await t(`bake-occupancy`,await s(e,`bake-occupancy`,P(N.bakeOccupancy))),c=P(N.bakeFaces,this.extra),l=await t(`bake-face-heights`,await s(e,`bake-face-heights`,c),`heights`),u=await t(`bake-face-slopes`,await s(e,`bake-face-slopes`,c),`slopes`),d=GPUTextureUsage.STORAGE_BINDING|GPUTextureUsage.TEXTURE_BINDING;this.noiseTex=e.createTexture({label:`noise`,dimension:`3d`,size:[q,q,q],format:`rgba16float`,usage:d}),this.sdfTex=e.createTexture({label:`sdf`,dimension:`3d`,size:[...G],format:`rgba16float`,usage:d}),this.auxTex=e.createTexture({label:`aux`,dimension:`3d`,size:[...G],format:`rgba16float`,usage:d}),this.airTex=e.createTexture({label:`air`,dimension:`3d`,size:[...G],format:`rgba8unorm`,usage:d});let f=G.map(e=>Math.ceil(e/4));this.occTex=e.createTexture({label:`cloud-occupancy`,dimension:`3d`,size:f,format:`rgba8unorm`,usage:d}),this.lightDirectTex=e.createTexture({label:`light-direct`,dimension:`3d`,size:[...K],format:`rgba16float`,usage:d}),this.lightIndirectTex=e.createTexture({label:`light-indirect`,dimension:`3d`,size:[...K],format:`rgba16float`,usage:d}),this.faceTex=e.createTexture({label:`faces`,size:[...At,r],format:`rgba16float`,usage:d});let p=e.createTexture({label:`face-heights`,size:[...At,r],format:`r32float`,usage:d}),m=e.createTexture({label:`sdf-field`,dimension:`3d`,size:[...G],format:`r32float`,usage:d}),h=t=>{let n=e.createBuffer({size:t.length*4,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return e.queue.writeBuffer(n,0,new Float32Array(t)),n},g=h([q,q,q,Nt]),_=h([...U,Et,...W,0,...G,0]),v=t=>{let n=e.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return e.queue.writeBuffer(n,0,new Uint32Array([...t,0])),n},y=[g,_],b=async(t,n,r,i,a=[[0,0,0]],o=-1)=>{let s=performance.now(),c=0;for(let[s,l,u]of a){let a=performance.now();this.doing=`baking ${t} ${s},${l},${u}`;let d=[...r];if(o>=0){let e=v([s,l,u]);y.push(e),d.push({binding:o,resource:{buffer:e}})}let f=e.createCommandEncoder({label:t}),p=f.beginComputePass({label:t});p.setPipeline(n),p.setBindGroup(0,e.createBindGroup({layout:n.getBindGroupLayout(0),entries:d})),p.dispatchWorkgroups(...i),p.end(),e.queue.submit([f.finish()]),await e.queue.onSubmittedWorkDone(),c=Math.max(c,performance.now()-a)}this.marks[`bake ${t}`]=Math.round(performance.now()-s),this.marks[`bake ${t}, longest batch`]=Math.round(c)},x=e=>e.map(e=>Math.ceil(e/4)),S=(e,t)=>{let[n,r,i]=x(e),a=Math.ceil(i/t),o=[];for(let e=0;e<i;e+=a)o.push([0,0,e*4]);return{groups:[n,r,a],slabs:o}};await b(`noise`,n,[{binding:0,resource:{buffer:g}},{binding:1,resource:this.noiseTex.createView()}],x([q,q,q]));{let e=S(G,Dt);await b(`field`,i,[{binding:0,resource:{buffer:_}},{binding:1,resource:m.createView()}],e.groups,e.slabs,2)}{let e=S(G,Ot);await b(`sdf`,a,[{binding:0,resource:{buffer:_}},{binding:1,resource:m.createView()},{binding:2,resource:this.sdfTex.createView()},{binding:3,resource:this.auxTex.createView()},{binding:4,resource:this.airTex.createView()}],e.groups,e.slabs,5)}await b(`occupancy`,o,[{binding:1,resource:this.occTex.createView()},{binding:3,resource:this.airTex.createView()}],x(f));let C=e=>{let t=[Math.ceil(At[0]/8),Math.ceil(Math.ceil(At[1]/8)/e),1],n=[];for(let i=0;i<r;i++)for(let r=0;r<e;r++)n.push([0,r*t[1]*8,i]);return{groups:t,slabs:n}};{let e=C(kt);await b(`face heights`,l,[{binding:0,resource:p.createView({dimension:`2d-array`})}],e.groups,e.slabs,3)}{let e=C(1);await b(`face slopes`,u,[{binding:1,resource:p.createView({dimension:`2d-array`})},{binding:2,resource:this.faceTex.createView({dimension:`2d-array`})}],e.groups,e.slabs,3)}p.destroy(),m.destroy();for(let e of y)e.destroy()}async compileLightBake(){let{device:e}=this,t=GPUShaderStage.COMPUTE,n=e.createBindGroupLayout({label:`light-bake-scene`,entries:[{binding:0,visibility:t,buffer:{type:`uniform`}},{binding:1,visibility:t,texture:{viewDimension:`3d`,sampleType:`float`}},{binding:2,visibility:t,texture:{viewDimension:`3d`,sampleType:`float`}},{binding:3,visibility:t,sampler:{type:`filtering`}},{binding:4,visibility:t,sampler:{type:`filtering`}},{binding:5,visibility:t,texture:{viewDimension:`3d`,sampleType:`float`}},{binding:6,visibility:t,texture:{sampleType:`float`}},{binding:7,visibility:t,sampler:{type:`filtering`}},{binding:8,visibility:t,buffer:{type:`read-only-storage`}},{binding:9,visibility:t,texture:{sampleType:`float`}},{binding:10,visibility:t,texture:{viewDimension:`2d-array`,sampleType:`float`}},{binding:11,visibility:t,buffer:{type:`read-only-storage`}},{binding:12,visibility:t,texture:{sampleType:`float`}},{binding:13,visibility:t,texture:{viewDimension:`3d`,sampleType:`float`}},{binding:14,visibility:t,texture:{viewDimension:`3d`,sampleType:`float`}}]}),r=e.createBindGroupLayout({label:`light-bake-work`,entries:[{binding:0,visibility:t,storageTexture:{access:`write-only`,format:`rgba16float`,viewDimension:`3d`}},{binding:1,visibility:t,buffer:{type:`storage`}},{binding:2,visibility:t,buffer:{type:`uniform`}},{binding:3,visibility:t,storageTexture:{access:`write-only`,format:`rgba16float`,viewDimension:`3d`}}]}),i=Jt(P(N.bakeLight,this.extra),`fn photons(@builtin(global_invocation_id) id: vec3u) {
`,`return;`),a=e.createPipelineLayout({bindGroupLayouts:[n,r]}),o=await e.createComputePipelineAsync({label:`bake-light-photons`,layout:a,compute:{module:await s(e,`bake-light-photons`,i),entryPoint:`photons`}}),c=await e.createComputePipelineAsync({label:`bake-light-resolve`,layout:a,compute:{module:await s(e,`bake-light-resolve`,i),entryPoint:`resolve`}}),l=await s(e,`bake-bubbles`,P(N.bakeBubbles,this.extra)),u=await e.createComputePipelineAsync({label:`bake-bubbles`,layout:`auto`,compute:{module:l,entryPoint:`main`}});this.lightBakePrograms={sceneL:n,workL:r,photonPipe:o,resolvePipe:c,bubblePipe:u}}async bakeLight(e){if(this.lightBaked)throw Error(`the light is baked once: the volumes of air it reads are freed afterwards`);let{device:t}=this,n=performance.now(),{sceneL:r,workL:i,photonPipe:a,resolvePipe:o,bubblePipe:s}=this.lightBakePrograms,c=K[0]*K[1]*K[2],l=t.createBuffer({label:`light-counts`,size:c*8*4,usage:GPUBufferUsage.STORAGE}),u=t.createBuffer({label:`light-bake`,size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),d=t.createBindGroup({layout:r,entries:[{binding:0,resource:{buffer:this.globalsBuf}},{binding:1,resource:this.sdfTex.createView()},{binding:2,resource:this.noiseTex.createView()},{binding:3,resource:this.sampClamp},{binding:4,resource:this.sampRepeat},{binding:5,resource:this.auxTex.createView()},{binding:6,resource:this.frostTex.createView()},{binding:7,resource:this.sampFrost},{binding:8,resource:{buffer:this.zonesBuf}},{binding:9,resource:this.crackTex.createView()},{binding:10,resource:this.faceTex.createView({dimension:`2d-array`})},{binding:11,resource:{buffer:this.crackBuf}},{binding:12,resource:this.crystalTex.createView()},{binding:13,resource:this.airTex.createView()},{binding:14,resource:this.occTex.createView()}]}),f=t.createBindGroup({layout:i,entries:[{binding:0,resource:this.lightDirectTex.createView()},{binding:1,resource:{buffer:l}},{binding:2,resource:{buffer:u}},{binding:3,resource:this.lightIndirectTex.createView()}]}),p=(e,n,r,i=0)=>{let a=new ArrayBuffer(16);new Uint32Array(a,0,2).set(r),new Float32Array(a,8,2).set([i,0]),t.queue.writeBuffer(u,0,a);let o=t.createCommandEncoder(),s=o.beginComputePass();s.setPipeline(e),s.setBindGroup(0,d),s.setBindGroup(1,f),s.dispatchWorkgroups(...n),s.end(),t.queue.submit([o.finish()])},m=0,h=async()=>{m++,(m%4==0||m===320)&&(await t.queue.onSubmittedWorkDone(),e?.(m/320))};if(this.sim){let e=t.createCommandEncoder({label:`zones-for-bake`});this.sim.encodeZones(e),t.queue.submit([e.finish()])}for(let e=0;e<4;e++)for(let t=0;t<jt;t++)this.doing=`tracing light, zone ${e} round ${t}`,p(a,[Mt,1,1],[e,1+e*jt+t]),await h();p(o,[Math.ceil(K[0]/4),Math.ceil(K[1]/4),Math.ceil(K[2]/4)],[0,0],jt*Mt*64);{let e=t.createCommandEncoder({label:`bake-bubbles`}),n=e.beginComputePass();n.setPipeline(s),n.setBindGroup(0,t.createBindGroup({layout:s.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.globalsBuf}},{binding:1,resource:this.lightDirectTex.createView()},{binding:2,resource:this.lightIndirectTex.createView()},{binding:3,resource:this.auxTex.createView()},{binding:4,resource:this.sampClamp},{binding:5,resource:{buffer:this.zonesBuf}},{binding:6,resource:{buffer:this.bubbleBuf}},{binding:7,resource:{buffer:this.bubbleLightBuf}}]})),n.dispatchWorkgroups(Math.ceil(this.bubbleLightBuf.size/48/64)),n.end(),t.queue.submit([e.finish()])}await t.queue.onSubmittedWorkDone(),l.destroy(),u.destroy(),this.doing=``,this.airTex.destroy(),this.occTex.destroy(),this.lightBaked=!0,this.resetAccum(),this.lightMs=performance.now()-n}simIters(){let e=this.params.values;return{pressure:e.pressureIters,diffuse:e.diffuseIters,viscosity:e.viscIters}}resetAccum(){this.refreshTip=!1,this.samples=0,this.strip=0}noteFrameTime(e){if(this.lastKind===`rest`)this.restInterval=this.restInterval>0?this.restInterval+(e-this.restInterval)*.1:e;else if(this.lastKind===`moving`&&this.params.values.motionTarget>0){let t=this.params.values;if(++this.movingCount>0&&(this.movingInterval=this.movingCount===1?e:this.movingInterval+(e-this.movingInterval)*.25,this.movingCount>=6)){let e=t.motionTarget/1e3,n=this.motionFit;this.movingInterval>Wt*e?n=Math.max(t.motionMin,n*Ut):this.movingInterval<Gt*e&&(n=Math.min(1,n/Ut)),n!==this.motionFit&&(this.motionFit=n,this.movingCount=-1)}}else if(this.lastKind===`strip`){this.quickestStrip=Math.min(this.quickestStrip*1.02,e);let t=this.restInterval>0?this.restInterval:this.quickestStrip,n=Math.max(Vt,Kt*t);e>1.2*n?this.stripScale=Math.max(1/64,this.stripScale*.75):e<.75*n&&(this.stripScale=Math.min(1,this.stripScale*1.1))}this.timedFrames++,e>.16&&this.slowFrames++,this.timedFrames<45||(this.slowFrames>30&&this.budgetFactor>.3&&(this.budgetFactor*=.8,this.resize()),this.timedFrames=0,this.slowFrames=0)}rebuild(){this.resize(),this.targets&&this.buildTargets(this.targets.width,this.targets.height)}async advanceSim(e){if(this.sparkler){this.sparkler.advance(e),this.lastPaperHeight=this.sparkler.data[5],this.refreshSourceMask=!0,this.uploadSparkler();return}if(!this.sim)throw Error(`The flame solver has not been initialized.`);let{device:t,params:n}=this,r=Math.round(e/V),i=0;for(this.writeStaticGlobals(),n.write(this.globalsData,J);r>0;){let e=Math.min(r,8);this.writeSimGlobals(V,this.sim.time,1,!1),t.queue.writeBuffer(this.globalsBuf,0,this.globalsData);let n=t.createCommandEncoder({label:`sim-advance`});this.sim.encode(n,e,this.simIters(),V),t.queue.submit([n.finish()]),r-=e,i+=e,i>=48&&(i=0,await t.queue.onSubmittedWorkDone())}await t.queue.onSubmittedWorkDone()}resize(){let{canvas:e}=this.gpu,t=this.params.values,n=Math.min(window.devicePixelRatio||1,3),r=Math.min(1,t.maxDensity/n),i=Math.max(1,Math.round(e.clientWidth*n)),a=Math.max(1,Math.round(e.clientHeight*n));(e.width!==i||e.height!==a)&&(e.width=i,e.height=a),this.camera.setAspect(i/a);let o=t.pixelBudget*1e6*this.budgetFactor,s=this.inMotion?t.motionTarget>0?Math.min(t.motionScale,this.motionFit):t.motionScale:1,c=Math.min(t.renderScale,r,Math.sqrt(o/(i*a)))*s,l=Math.max(8,Math.round(i*c)),u=Math.max(8,Math.round(a*c));this.targets&&this.targets.width===l&&this.targets.height===u||this.buildTargets(l,u)}buildTargets(e,t){this.haveImage=!1,this.strip=0;let{device:n}=this;if(this.targets){let e=this.targets;for(let t of[...e.stat,...e.flame,...e.xfer,e.hdr,e.ldr,e.spare16])t.destroy();for(let t of e.bloom)t.down.destroy(),t.up?.destroy();for(let t of e.scratch)t.destroy()}let r=GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING,i=(i,a,o=e,s=t)=>n.createTexture({label:i,size:[o,s],format:a,usage:r}),a=[i(`static0`,`rgba32float`),i(`static1`,`rgba32float`)],o=[i(`flame0`,`rgba16float`),i(`flame1`,`rgba16float`)],s=[i(`xfer0`,`rgba16float`),i(`xfer1`,`rgba16float`)],c=i(`hdr`,`rgba16float`),l=i(`ldr`,`rgba16float`),u=n.createTexture({label:`spare16`,size:[e,t],format:`rgba16float`,usage:GPUTextureUsage.RENDER_ATTACHMENT}),d=a.map(e=>e.createView()),f=o.map(e=>e.createView()),p=s.map(e=>e.createView()),m=c.createView(),h=l.createView(),g=[],_=e=>n.createBindGroup({layout:this.historyBGL,entries:[{binding:0,resource:e}]}),v=e=>n.createBindGroup({layout:this.historyPairBGL,entries:[{binding:0,resource:d[e]},{binding:1,resource:p[e]}]}),y=(e,t)=>n.createBindGroup({layout:this.composeBGL,entries:[{binding:0,resource:d[e]},{binding:1,resource:f[t]},{binding:2,resource:p[e]},{binding:3,resource:{buffer:this.zonesBuf}}]}),b=(e,t,r,i)=>{let a=n.createBuffer({size:32,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return n.queue.writeBuffer(a,0,new Float32Array([1/e,1/t,1/r,1/i,this.params.values.glareSpread,0,0,0])),g.push(a),a},x=(e,t,r)=>n.createBindGroup({layout:this.bloomBGL,entries:[{binding:0,resource:{buffer:e}},{binding:1,resource:t},{binding:2,resource:r},{binding:3,resource:this.sampClamp}]}),S=Math.max(2,Math.min(7,Math.floor(Math.log2(Math.min(e,t)))-3)),C=[],w=m,T=e,E=t;for(let e=0;e<S;e++){let t=Math.max(1,T>>1),n=Math.max(1,E>>1),r=i(`bloom-down${e}`,`rgba16float`,t,n),a=r.createView();C.push({width:t,height:n,down:r,downView:a,downBG:x(b(T,E,t,n),w,w)}),w=a,T=t,E=n}for(let e=S-2;e>=0;e--){let t=C[e],n=C[e+1],r=n.upView??n.downView;t.up=i(`bloom-up${e}`,`rgba16float`,t.width,t.height),t.upView=t.up.createView(),t.upBG=x(b(n.width,n.height,t.width,t.height),r,t.downView)}this.targets={width:e,height:t,stat:a,flame:o,xfer:s,hdr:c,ldr:l,spare16:u,spare16View:u.createView(),statViews:d,flameViews:f,xferViews:p,hdrView:m,ldrView:h,prevStatBG:[v(0),v(1)],prevFlameBG:[_(f[0]),_(f[1])],composeBG:[[y(0,0),y(0,1)],[y(1,0),y(1,1)]],bloom:C,tonemapBG:n.createBindGroup({label:`tonemap`,layout:this.tonemapBGL,entries:[{binding:0,resource:{buffer:this.globalsBuf}},{binding:1,resource:m},{binding:2,resource:C[0].upView??C[0].downView},{binding:3,resource:this.sampClamp}]}),finalBG:n.createBindGroup({label:`final`,layout:this.finalBGL,entries:[{binding:0,resource:{buffer:this.finalBuf}},{binding:1,resource:h},{binding:2,resource:this.sampClamp}]}),scratch:g},this.statIndex=0,this.flameIndex=0,this.samples=0}frame(e,t={}){t.moved?(this.stillFrames=0,this.inMotion||(this.movingCount=-2),this.inMotion=!0):this.inMotion&&(t.frozen||++this.stillFrames>=3)&&(this.inMotion=!1),this.resize();let n=this.targets;if(!n)return!1;let{device:r,params:i}=this,a=t.frozen===!0,o=Math.max(1,Math.round(i.values.maxSamples));if((i.values.debugView>.5||t.moved)&&(this.samples=0),a&&this.samples>=o)return!1;if(!a){let e=Math.max(0,t.simDt??0);if(this.sparkler){let t=this.sparkler.data[3]>0,n=this.sparkler.data[6];this.sparkler.advance(e);let r=this.sparkler.data[5],i=this.sparkler.data[6]<n;i&&(this.refreshSourceMask=!0),(i||t!==this.sparkler.data[3]>0||Math.abs(r-this.lastPaperHeight)>55e-5)&&(this.refreshSparklerTip(),this.lastPaperHeight=r),this.uploadSparkler()}else this.simDebt=Math.min(this.simDebt+e,Bt)}let s=a?0:Math.floor(this.simDebt/V+1e-6);this.simDebt-=s*V;let c=V,l=this.samples<o;(!l||t.moved)&&(this.refreshTip=!1),this.globalsData[53]=!a&&this.refreshSourceMask?1:0,this.globalsData[54]=!a&&this.refreshTip?1:0,a||(this.refreshSourceMask=!1);let u=1;a?u=1/(this.samples+1):!this.sparkler&&!t.moved&&this.samples>0&&(u=1-Math.exp(-(t.frameDt??1/60)/zt)),this.writeStaticGlobals();let d=t.moved===!0||!a&&i.values.motionTarget>0&&(this.inMotion||!this.haveImage);this.writeCameraGlobals(e,n,l,d,!a&&(!l||this.samples===0)),this.writeSimGlobals(c,this.simTime,u,!l),i.write(this.globalsData,J),r.queue.writeBuffer(this.globalsBuf,0,this.globalsData);let f=this.gpu.context.getCurrentTexture(),p=f.width!==n.width||f.height!==n.height;this.finalData.set([n.width,n.height,1/n.width,1/n.height,f.width,f.height,1/f.width,1/f.height,this.frameIndex,+!!p,this.params.values.grain,0]),r.queue.writeBuffer(this.finalBuf,0,this.finalData);let m=this.scissor(n),h=m?Math.max(1,Math.min(qt,Math.ceil(m[2]*m[3]/(i.values.stripPixels*1e6*this.stripScale)))):1,g=l&&!a&&!t.moved&&this.haveImage&&(h>1||!!this.sparkler)&&i.values.debugView<.5;g||(this.strip=0),this.lastKind=g?`strip`:t.moved?`moving`:l?`whole`:`rest`;let _=r.createCommandEncoder({label:`frame`});if(this.sim&&(this.sim.encode(_,s,this.simIters(),c),this.sim.encodeZones(_)),g&&m){let a=1-this.statIndex,o=this.strip===0,s=_.beginRenderPass({label:`trace-strip`,colorAttachments:[{view:n.statViews[a],loadOp:o?`clear`:`load`,clearValue:[0,0,0,1],storeOp:`store`},{view:n.spare16View,loadOp:`clear`,clearValue:[0,0,0,0],storeOp:`discard`},{view:n.xferViews[a],loadOp:o?`clear`:`load`,clearValue:[0,0,0,0],storeOp:`store`}]}),l=m[1]+this.strip,u=Math.min(m[1]+m[3],l+Math.ceil(m[3]/h));u>l&&(s.setPipeline(this.tracePipe),s.setBindGroup(0,this.sceneBG),s.setBindGroup(1,n.prevStatBG[this.statIndex]),s.setBindGroup(2,n.prevFlameBG[1-this.flameIndex]),s.setScissorRect(m[0],l,m[2],u-l),s.draw(3)),s.end(),r.queue.submit([_.finish()]),this.strip=u-m[1],this.strip>=m[3]&&(this.strip=0,this.statIndex=a,this.samples++),this.writeCameraGlobals(e,n,!1,!1,!0),this.writeSimGlobals(c,this.simTime,this.sparkler?1:1-Math.exp(-(t.frameDt??1/60)/zt),!0),i.write(this.globalsData,J),r.queue.writeBuffer(this.globalsBuf,0,this.globalsData),_=r.createCommandEncoder({label:`frame-flame`})}{let e=l&&!g,t=e?1-this.statIndex:this.statIndex,r=1-t,i=1-this.flameIndex,a=_.beginRenderPass({label:e?`trace`:`trace-flame`,colorAttachments:[{view:n.statViews[t],loadOp:e?`clear`:`load`,clearValue:[0,0,0,1],storeOp:`store`},{view:n.flameViews[i],loadOp:`clear`,clearValue:[0,0,0,0],storeOp:`store`},{view:n.xferViews[t],loadOp:e?`clear`:`load`,clearValue:[0,0,0,0],storeOp:`store`}]});m&&(a.setPipeline(e?this.tracePipe:this.traceFlamePipe),a.setBindGroup(0,this.sceneBG),a.setBindGroup(1,n.prevStatBG[r]),a.setBindGroup(2,n.prevFlameBG[this.flameIndex]),a.setScissorRect(m[0],m[1],m[2],m[3]),a.draw(3)),a.end(),e&&(this.statIndex=t,this.samples++,this.haveImage=!0),this.flameIndex=i}let v=(e,t,n,r)=>{let i=_.beginRenderPass({label:e,colorAttachments:[{view:t,loadOp:`clear`,clearValue:[0,0,0,1],storeOp:`store`}]});i.setPipeline(n),i.setBindGroup(0,r),i.draw(3),i.end()};v(`compose`,n.hdrView,this.composePipe,n.composeBG[this.statIndex][this.flameIndex]);for(let e of n.bloom)v(`bloom-down`,e.downView,this.bloomDownPipe,e.downBG);for(let e=n.bloom.length-2;e>=0;e--){let t=n.bloom[e];t.upView&&t.upBG&&v(`bloom-up`,t.upView,this.bloomUpPipe,t.upBG)}v(`tonemap`,n.ldrView,this.tonemapPipe,n.tonemapBG);{let e=_.beginRenderPass({label:`final`,colorAttachments:[{view:f.createView(),loadOp:`clear`,clearValue:[0,0,0,1],storeOp:`store`}]});e.setPipeline(this.finalPipe),e.setBindGroup(0,n.finalBG),e.draw(3),e.end()}return r.queue.submit([_.finish()]),this.frameIndex++,!0}writeStaticGlobals(){let e=this.globalsData;e.set([...U,Et],24),e.set([...W,0],28),e.set([...G,0],32)}writeSimGlobals(e,t,n,r){let i=this.globalsData;i.set([..._t,gt],36),i.set([...B,e],40);let a=2*Math.PI,o=.5*Math.sin(a*4.3*t)+.3*Math.sin(a*7.1*t+1)+.2*Math.sin(a*11.3*t+2);i.set([t,n,+!!r,1+this.params.values.flicker*o],44)}writeCameraGlobals(e,t,n,r,i){let a=this.globalsData,o=this.camera.basis(),s=t.width/t.height,c=o.tanHalfFov,l=0,u=0;if(n&&this.samples>0){let e=(.5+this.samples*.7548776662466927)%1,t=(.5+this.samples*.5698402909980532)%1,n=Math.min(1.5,.45*Math.sqrt(-2*Math.log(Math.max(e,1e-6))));l=n*Math.cos(2*Math.PI*t),u=n*Math.sin(2*Math.PI*t)}let d=this.camera.pose.az*this.params.values.rigFollow,f=this.lens(o),p=0,m=0;if(n&&this.samples>0){let e=Math.max(2,Math.round(this.params.values.maxSamples)),t=Math.min(this.samples,e-1),n=t<e/2?2*t:2*(e-1-t)+1,r=this.sparkler?(.5+t*.4142135623730951)%1:n/e,i=Rt*(this.sparkler?t:n),a=f.radius*Math.sqrt(r);p=a*Math.cos(i),m=a*Math.sin(i)}a.set([o.right[0]*p+o.up[0]*m,o.right[1]*p+o.up[1]*m,o.right[2]*p+o.up[2]*m,f.focus],48),a[52]=this.sparkler&&i?f.radius:0,a.set([o.pos[0],o.pos[1],o.pos[2],e],0),a.set([o.right[0]*c*s,o.right[1]*c*s,o.right[2]*c*s,this.frameIndex],4),a.set([o.up[0]*c,o.up[1]*c,o.up[2]*c,this.samples],8),a.set([o.fwd[0],o.fwd[1],o.fwd[2],2*c/t.height],12),a.set([t.width,t.height,1/t.width,1/t.height],16),a.set([l,u,d,+!!r],20)}lens(e){let t=this.params.values,n=Pt/e.tanHalfFov/(2*Math.max(t.fNumber,.5)),r=[e.pos[0]-Ft[0],e.pos[1]-Ft[1],e.pos[2]-Ft[2]],i=Math.hypot(r[0],r[1],r[2]),a=i;for(let e=0;e<3;e++){let t=r[e]/i;Math.abs(t)>1e-6&&(a=Math.min(a,(It[e]-Math.sign(t)*Ft[e])/Math.abs(t)))}this.sparkler||(a=Math.max(0,a-Lt));let o=-(r[0]*e.fwd[0]+r[1]*e.fwd[1]+r[2]*e.fwd[2]),s=o-a*(1-1/t.ior)*(o/i)+t.focusShift;return{radius:n,focus:Math.max(.05,s)}}scissor(e){let t=this.params.values.debugView;if(t>4.5&&t<5.5||t>8.5)return[0,0,e.width,e.height];let n=this.camera.basis(),r=e.width/e.height,i=1/0,a=1/0,o=-1/0,s=-1/0,c=1/0,l=0;for(let t=0;t<8;t++){let u=[(t&1?W:U)[0]-n.pos[0],(t&2?W:U)[1]-n.pos[1],(t&4?W:U)[2]-n.pos[2]],d=u[0]*n.fwd[0]+u[1]*n.fwd[1]+u[2]*n.fwd[2];if(d<=.01)return[0,0,e.width,e.height];c=Math.min(c,d),l=Math.max(l,d);let f=(u[0]*n.right[0]+u[1]*n.right[1]+u[2]*n.right[2])/(d*n.tanHalfFov*r),p=(u[0]*n.up[0]+u[1]*n.up[1]+u[2]*n.up[2])/(d*n.tanHalfFov),m=(f*.5+.5)*e.width,h=(.5-p*.5)*e.height;i=Math.min(i,m),o=Math.max(o,m),a=Math.min(a,h),s=Math.max(s,h)}let u=this.lens(n),d=u.radius*Math.max(Math.abs(1/u.focus-1/c),Math.abs(1/u.focus-1/l)),f=4+Math.ceil(d*e.height/(2*n.tanHalfFov)),p=Math.max(0,Math.floor(i-f)),m=Math.max(0,Math.floor(a-f)),h=Math.min(e.width,Math.ceil(o+f)),g=Math.min(e.height,Math.ceil(s+f));return h<=p||g<=m?null:[p,m,h-p,g-m]}},Xt={hero:{az:.55,el:.14,dist:.98},front:{az:0,el:.04,dist:.95},macro:{az:.3,el:.1,dist:.56},top:{az:.6,el:.85,dist:1},back:{az:3.6,el:.2,dist:1},flame:{az:.18,el:.05,dist:.5}},Zt=3.5,Qt={az:.21,el:.075,dist:.89},$t={az:.08,el:.035,dist:.295},en=14.6,Y=document.getElementById(`view`),X=document.getElementById(`status`),tn=document.getElementById(`status-text`),nn=document.getElementById(`status-bar`),Z=document.getElementById(`status-go`),rn=document.getElementById(`status-step`),Q=new URLSearchParams(location.search),an=document.documentElement.dataset.study===`sparkler`,on=0,$=!1,sn=`Starting`,cn;function ln(e,t){sn=e,X.className=``,Z.hidden=!0,tn.textContent=e,nn.style.setProperty(`--share`,String(Math.min(1,Math.max(0,t)))),nn.hidden=!1,rn.hidden=!1,X.hidden=!1}var un=``,dn=performance.now(),fn=window.setInterval(()=>{let e=cn?.doing||``;e!==un&&(un=e,dn=performance.now());let t=Math.floor((performance.now()-dn)/1e3);rn.textContent=e&&t>=3?`${e} · ${t} s`:e},500);function pn(e){clearTimeout(on),clearInterval(fn),rn.hidden=!0,X.className=`problem`,Z.hidden=!0,tn.textContent=e,nn.hidden=!0,X.hidden=!1,Y.classList.remove(`live`);let t=document.getElementById(`sparkler-controls`);t&&(t.hidden=!0)}function mn(){Y.classList.contains(`live`)||X.className===`problem`||(Y.classList.add(`live`),clearInterval(fn),X.classList.add(`gone`),on=window.setTimeout(()=>X.hidden=!0,800))}function hn(e,t){return X.className=`notice`,tn.textContent=e,nn.hidden=!0,Z.textContent=t,Z.hidden=!1,X.hidden=!1,new Promise(e=>Z.addEventListener(`click`,()=>e(),{once:!0}))}function gn(e){let t=e.split(`
`)[0];return t.length>220?`${t.slice(0,220)}…`:t}function _n(){return navigator.userAgentData?.mobile===!0||/iPhone|iPod|Android.+Mobile|Mobile.+Firefox/.test(navigator.userAgent)}var vn=performance.now();function yn(e,t){let n=document.createElement(`div`);n.style.cssText=`position:fixed;left:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:2;color:#8f98a1;font:10px/1.4 ui-monospace,monospace;pointer-events:none;white-space:pre`,document.body.append(n);let r=performance.now(),i=0,a=e.simTime;return(o,s)=>{i++;let c=(o-r)/1e3;if(c<.5)return;let[l,u]=e.internalSize,d=s?`moving`:e.frameKind;n.textContent=`${l}x${u}  ${(i/c).toFixed(1)} fps ${d}  ${an?`sparkler`:`flame`} x${((e.simTime-a)/c).toFixed(2)}  ready ${(t/1e3).toFixed(1)} s`,r=o,i=0,a=e.simTime}}async function bn(){a(),_n()&&!Q.has(`anyway`)&&(await hn(`A heavy demo for a phone:
it loads about 11 MB of data
and may take a minute to get ready.
It runs best on a recent model.`,`Start`),vn=performance.now()),ln(`Loading data`,0);let e=await o(Y,(e,t)=>{$=!0;let n=gn(t).trim(),r=cn?.doing?` / ${cn.doing}`:``;pn(`The GPU stopped responding, so the demo has stopped.\nReload the page to start it again.\n\n(${sn}${r}: ${n||e})`)}),r=new T(an);_n()&&(Q.has(`p.maxDensity`)||(r.values.maxDensity=2),Q.has(`p.motionTarget`)||(r.values.motionTarget=50));let s=an?new ht:void 0,c=s?new t(Y,$t,.24):new t(Y),l=new Yt(e,r,c,s);cn=l;let u=Q.get(`shot`);if(u&&Xt[u]&&c.setPose(Xt[u]),await l.init(e=>ln(e!==null&&e>=1?`Preparing the scene`:`Loading data`,.3*(e??0))),$)return;if(n.length>0)throw new i(`The demo could not start.\n${gn(n[0])}`);ln(`Preparing the scene`,.34);let d=performance.now();l.doing=s?`preparing the sparkler`:`starting the flame`,await l.advanceSim(s?en:Zt),l.doing=``,l.marks.preroll=Math.round(performance.now()-d);let f=s?`Tracing light through the ice`:`Tracing the flame's light`;if(ln(f,.4),await l.bakeLight(e=>ln(f,.4+.6*e)),l.marks.light=Math.round(l.lightMs),sn=`Running, first frame`,$)return;if(n.length>0)throw new i(`The demo could not start.\n${gn(n[0])}`);r.onChange=(e,t)=>{t&&l.rebuild(),l.resetAccum()},Q.has(`gui`)&&Q.get(`gui`)!==`0`&&r.buildGui(an);let p=document.getElementById(`sparkler-controls`),m=document.getElementById(`sparkler-phase`),h=document.getElementById(`sparkler-zoom`);s&&(h?.addEventListener(`click`,()=>{let e=c.pose.dist<.55?Qt:$t;c.setPose(e,window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)}),document.getElementById(`sparkler-replay`)?.addEventListener(`click`,()=>l.resetSim()));let g=!1,_=performance.now(),v=_;s&&document.addEventListener(`visibilitychange`,()=>{_=performance.now()});let y=Q.has(`stats`)?yn(l,performance.now()-vn):null,b=e=>{if($||(requestAnimationFrame(b),g))return;let t=Math.max(0,(e-_)/1e3),n=Math.min(.1,t);_=e,l.noteFrameTime((e-v)/1e3),v=e;let i=c.update(n),a=s?document.hidden?0:t:n;if(l.frame(e/1e3,{simDt:a*r.values.timeScale,frameDt:n,moved:i}),sn=`Running, ${l.frameKind} frame at ${l.internalSize.join(`x`)}`,y?.(e,i),mn(),s&&p&&m){p.hidden=!1;let e=c.pose.dist<.55?`全景を見る`:`火花を拡大`;h&&h.textContent!==e&&(h.textContent=e),m.textContent!==s.phase&&(m.textContent=s.phase)}};requestAnimationFrame(b),new ResizeObserver(()=>l.resize()).observe(Y);let x=()=>e.device.queue.onSubmittedWorkDone(),S=window.__icedfire;S.camera=c,S.params=r,S.renderer=l,S.setShot=e=>{let t=Xt[e];if(!t)throw Error(`unknown shot: ${e}`);c.setPose(t),l.resetAccum()};let C=async e=>{e.shot&&S.setShot(e.shot),e.simTime!==void 0&&(l.resetSim(),await l.advanceSim(e.simTime)),e.advance&&await l.advanceSim(e.advance);let t=e.moving?1:e.samples??Math.round(r.values.maxSamples),n=r.values.maxSamples,i=s&&!e.moving;r.values.maxSamples=i?Math.max(1,t):t+1,l.resetAccum();let a=performance.now(),o=a/1e3;for(let n=0;n<t;n++)l.frame(o,{frozen:!0,moved:e.moving}),n%8==7&&await x();l.frame(o,i?{simDt:0}:{frozen:!0,moved:e.moving}),await new Promise(e=>Y.toBlob(e,`image/png`)),await x();let c=performance.now()-a;r.values.maxSamples=n,l.resetAccum();let u;return{file:u,ms:c,size:[Y.width,Y.height]}},w=async e=>{g=!0,mn();try{return await e()}finally{g=!1,_=performance.now()}};S.still=(e={})=>w(()=>C(e)),S.sequence=e=>w(async()=>{let t=[],n=e.name??`seq`;for(let r=0;r<e.frames;r++){let i=await C({...e,simTime:r===0?e.simTime:void 0,advance:r===0?e.advance:e.interval,name:`${n}-${String(r).padStart(2,`0`)}`});i.file&&t.push(i.file)}return t}),S.probe=()=>w(async()=>{if(s)return{simTime:s.time,beadRadiusMm:s.data[3]*1e3,heat:s.data[4],streaks:s.data[7]};if(!l.sim)throw Error(`The flame solver has not been initialized.`);let e=await l.sim.readVolume(`scalars`),t=await l.sim.readVolume(`velocity`),[n,i,a]=B,o=r.values,c=(e,t,r)=>((r*i+t)*n+e)*4,u=e=>e<=o.zStoich?o.tAmbient+(o.tFlame-o.tAmbient)*(e/o.zStoich):o.tFlame+(o.tFuel-o.tFlame)*((e-o.zStoich)/(1-o.zStoich)),d=e=>{let t=Math.min(1,Math.max(0,(e-o.zStoich*(1-o.edgeWidth))/(2*o.zStoich*o.edgeWidth)));return t*t*(3-2*t)},f=i,p=-1,m=i,h=-1,g=0,_=0,v=0,y=0,b=0,x=0,S=0,C=0,w=0;for(let r=0;r<i;r++){let i=n,s=-1,l=n,x=-1;for(let g=0;g<a;g++)for(let _=0;_<n;_++){let n=c(_,r,g),v=e[n];if(v<=.002)continue;w+=v;let T=e[n+1]*d(v);v>o.zStoich&&(f=Math.min(f,r),p=Math.max(p,r),(g===a/2||g===a/2-1)&&(i=Math.min(i,_),s=Math.max(s,_))),T>.05&&(m=Math.min(m,r),h=Math.max(h,r),b=Math.max(b,e[n+1]),(g===a/2||g===a/2-1)&&(l=Math.min(l,_),x=Math.max(x,_))),y=Math.max(y,o.tAmbient+(u(v)-o.tAmbient)*(1-e[n+3])),S=Math.max(S,t[n+1]),C=Math.max(C,Math.hypot(t[n],t[n+2]))}s>=i&&s-i+1>g&&(g=s-i+1,v=r),x>=l&&(_=Math.max(_,x-l+1))}h>=0&&(x=e[c(n/2,h,a/2)+3]);let T=gt*1e3,E=e=>Math.round(e*10)/10;return{sheetHeight:p>=f?E((p-f+1)*T):0,sheetWidth:E(g*T),sheetWidestAt:E((v-f)*T),sheetBaseY:E((_t[1]+f*gt)*1e3),luminousHeight:h>=m?E((h-m+1)*T):0,luminousWidth:E(_*T),maxTemp:Math.round(y),maxSoot:Math.round(b*100)/100,heatLossAtTip:Math.round(x*100)/100,maxUpSpeed:Math.round(S*100)/100,maxSideSpeed:Math.round(C*100)/100,fuelVolume:Math.round(w*gt**3*1e8)/100,simTime:E(l.simTime)}}),S.benchSim=(e=1)=>w(async()=>{await x();let t=performance.now();return await l.advanceSim(e),Math.round((performance.now()-t)/e)}),S.bench=(e=30,t=`moving`)=>w(async()=>{let n=1/30,i=r.values.maxSamples,a=performance.now()/1e3;if(t===`rest`){r.values.maxSamples=2,l.resetAccum();for(let e=0;e<6;e++)l.frame(a,{frozen:!0})}else if(t===`settling`){r.values.maxSamples=e+16,l.resetAccum();for(let e=0;e<4;e++)l.frame(a,{frozen:!0})}else l.frame(a,{moved:!0});await x();let o=l.internalSize,s=performance.now();for(let i=0;i<e;i++)a+=n,l.frame(a,{simDt:n*r.values.timeScale,frameDt:n,moved:t===`moving`});await x();let c=(performance.now()-s)/e;return r.values.maxSamples=i,l.resetAccum(),{ms:Math.round(c*10)/10,size:o}})}var xn,Sn;window.__icedfire={ready:new Promise((e,t)=>{xn=e,Sn=t}),errors:n,shots:Object.keys(Xt)},(Q.has(`probe`)?Ue(Y):bn()).then(xn,e=>{if(console.error(e),$)return Sn(e);pn(e instanceof i?e.message:`The demo could not start.\n${gn(e instanceof Error?e.message:String(e))}`),Sn(e)});