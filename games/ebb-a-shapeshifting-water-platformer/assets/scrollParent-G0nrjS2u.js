function n(o){for(let e=o.parentElement;e&&e!==document.body;e=e.parentElement){const{overflowY:t}=getComputedStyle(e);if(t==="auto"||t==="scroll"||t==="overlay")return e}return null}export{n as s};
