// What a map's search box has besides its text (23 Nov 2026), for the isometric page's box (diorama-home.mjs) and the shared one (map-search.mjs) alike.
// The author, trying the search on his phone: "the search bar needs a X button to clear the text inside it, and a little loader fan while it preloads the trip images".
//   const fx = searchExtras(box, input)   box: the element that holds the input (made position:relative here); input: the text field
//   fx.sync()        show the X when there is text (call it after setting input.value from code; typing is followed here)
//   fx.busy(on)      the fan in place of the X: from the moment a place is chosen until the map says its trip moves (the window event
//                    iso-trip with detail 'go' or 'end', which splat-map.mjs sends) or eight seconds have gone by
// The X empties the box, tells the box's own listeners (an 'input' event) and keeps the keyboard up. The browser's own clear mark of a search field is hidden.
const CSS=`.search-fx{position:relative}.search-fx input[type=search]::-webkit-search-cancel-button{-webkit-appearance:none;appearance:none;display:none}.search-fx input{padding-right:38px!important}
.search-x,.search-fan{position:absolute;right:4px;top:0;width:34px;height:40px;display:none;align-items:center;justify-content:center;box-sizing:border-box}
.search-x{border:0;background:none;padding:0;margin:0;cursor:pointer;color:#5c737b;font:600 18px/1 system-ui,sans-serif;-webkit-tap-highlight-color:transparent;border-radius:8px}.search-x:hover{color:#1f3a44;background:rgba(31,58,68,.08)}
.search-fx.has-text .search-x{display:flex}.search-fx.is-busy .search-x{display:none}.search-fx.is-busy .search-fan{display:flex}
.search-fan i{width:16px;height:16px;border-radius:50%;background:conic-gradient(#2b6f7f 0 16%,transparent 16% 25%,#2b6f7f 25% 41%,transparent 41% 50%,#2b6f7f 50% 66%,transparent 66% 75%,#2b6f7f 75% 91%,transparent 91%);-webkit-mask:radial-gradient(circle,transparent 2.2px,#000 2.7px);mask:radial-gradient(circle,transparent 2.2px,#000 2.7px);animation:search-fan .7s linear infinite}
@keyframes search-fan{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.search-fan i{animation-duration:2.4s}}`;
export const searchExtras=(box,input)=>{if(!document.querySelector('style[data-search-fx]')){const st=document.createElement('style');st.dataset.searchFx='1';st.textContent=CSS;document.head.append(st);}
 const x=document.createElement('button'),fan=document.createElement('span');let off=0;x.type='button';x.className='search-x';x.setAttribute('aria-label','Clear the search');x.textContent='×';fan.className='search-fan search-busy';fan.setAttribute('role','status');fan.setAttribute('aria-label','Loading the way there');fan.append(document.createElement('i'));
 box.classList.add('search-fx');input.after(x,fan);
 const sync=()=>{box.classList.toggle('has-text',!!input.value);if(input.offsetHeight){for(const e of [x,fan]){e.style.top=input.offsetTop+'px';e.style.height=input.offsetHeight+'px';}}},busy=on=>{clearTimeout(off);box.classList.toggle('is-busy',!!on);if(on)off=setTimeout(()=>busy(false),8000);};
 x.addEventListener('pointerdown',e=>e.preventDefault()); /* (the field keeps its focus, and the keyboard stays) */x.addEventListener('click',()=>{input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));sync();input.focus();});
 input.addEventListener('input',sync);input.addEventListener('focus',sync);addEventListener('iso-trip',e=>{if(e.detail==='go'||e.detail==='end')busy(false);});sync();return {sync,busy};};
