var e=Object.defineProperty,t=(t,n)=>{let r={};for(var i in t)e(r,i,{get:t[i],enumerable:!0});return n||e(r,Symbol.toStringTag,{value:`Module`}),r};(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var n=1e3,r=1001,i=1002,a=1003,o=1004,s=1005,c=1006,l=1007,u=1008,d=1009,f=1010,p=1011,m=1012,h=1013,g=1014,_=1015,v=1016,y=1017,b=1018,x=1020,S=35902,C=35899,w=1021,T=1022,E=1023,D=1026,O=1027,k=1028,A=1029,ee=1030,te=1031,ne=1033,j=33776,re=33777,M=33778,ie=33779,ae=35840,oe=35841,se=35842,ce=35843,le=36196,ue=37492,N=37496,de=37488,fe=37489,pe=37490,me=37491,he=37808,ge=37809,_e=37810,ve=37811,ye=37812,be=37813,xe=37814,Se=37815,Ce=37816,we=37817,Te=37818,Ee=37819,De=37820,Oe=37821,ke=36492,Ae=36494,je=36495,Me=36283,Ne=36284,Pe=36285,Fe=36286,P=2300,Ie=2301,Le=2302,Re=2303,F=2400,ze=2401,I=2402,L=3200,Be=`srgb`,Ve=`srgb-linear`,He=`linear`,Ue=`srgb`,We=7680,Ge=35044,Ke=2e3;function qe(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function Je(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function Ye(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function Xe(){let e=Ye(`canvas`);return e.style.display=`block`,e}var Ze={};function Qe(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function $e(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function R(...e){e=$e(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function z(...e){e=$e(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function et(...e){let t=e.join(` `);t in Ze||(Ze[t]=!0,R(...e))}function tt(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var nt={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},rt=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},it=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),at=1234567,ot=Math.PI/180,st=180/Math.PI;function ct(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(it[e&255]+it[e>>8&255]+it[e>>16&255]+it[e>>24&255]+`-`+it[t&255]+it[t>>8&255]+`-`+it[t>>16&15|64]+it[t>>24&255]+`-`+it[n&63|128]+it[n>>8&255]+`-`+it[n>>16&255]+it[n>>24&255]+it[r&255]+it[r>>8&255]+it[r>>16&255]+it[r>>24&255]).toLowerCase()}function B(e,t,n){return Math.max(t,Math.min(n,e))}function lt(e,t){return(e%t+t)%t}function ut(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function dt(e,t,n){return e===t?0:(n-e)/(t-e)}function ft(e,t,n){return(1-n)*e+n*t}function pt(e,t,n,r){return ft(e,t,1-Math.exp(-n*r))}function mt(e,t=1){return t-Math.abs(lt(e,t*2)-t)}function ht(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function gt(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function _t(e,t){return e+Math.floor(Math.random()*(t-e+1))}function vt(e,t){return e+Math.random()*(t-e)}function yt(e){return e*(.5-Math.random())}function bt(e){e!==void 0&&(at=e);let t=at+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function xt(e){return e*ot}function St(e){return e*st}function Ct(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function wt(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function Tt(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function Et(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:R(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function Dt(e){switch(e.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Ot(e,t){if(t.constructor===Float32Array)return e;let n=Dt(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function kt(e,t){if(t.constructor===Float32Array)return e;let n=Dt(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var At={DEG2RAD:ot,RAD2DEG:st,generateUUID:ct,clamp:B,euclideanModulo:lt,mapLinear:ut,inverseLerp:dt,lerp:ft,damp:pt,pingpong:mt,smoothstep:ht,smootherstep:gt,randInt:_t,randFloat:vt,randFloatSpread:yt,seededRandom:bt,degToRad:xt,radToDeg:St,isPowerOfTwo:Ct,ceilPowerOfTwo:wt,floorPowerOfTwo:Tt,setQuaternionFromProperEuler:Et,normalize:kt,denormalize:Ot},V=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=B(this.x,e.x,t.x),this.y=B(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=B(this.x,e,t),this.y=B(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(B(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(B(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},jt=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:R(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(B(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},H=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Nt.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Nt.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=B(this.x,e.x,t.x),this.y=B(this.y,e.y,t.y),this.z=B(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=B(this.x,e,t),this.y=B(this.y,e,t),this.z=B(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(B(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Mt.copy(this).projectOnVector(e),this.sub(Mt)}reflect(e){return this.sub(Mt.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(B(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Mt=new H,Nt=new jt,U=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return et(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(Pt.makeScale(e,t)),this}rotate(e){return et(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(Pt.makeRotation(-e)),this}translate(e,t){return et(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(Pt.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Pt=new U,Ft=new U().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),It=new U().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Lt(){let e={enabled:!0,workingColorSpace:Ve,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=zt(e.r),e.g=zt(e.g),e.b=zt(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=Bt(e.r),e.g=Bt(e.g),e.b=Bt(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?He:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[Ve]:{primaries:t,whitePoint:r,transfer:He,toXYZ:Ft,fromXYZ:It,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:Be},outputColorSpaceConfig:{drawingBufferColorSpace:Be}},[Be]:{primaries:t,whitePoint:r,transfer:Ue,toXYZ:Ft,fromXYZ:It,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:Be}}}),e}var Rt=Lt();function zt(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Bt(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Vt,Ht=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Vt===void 0&&(Vt=Ye(`canvas`)),Vt.width=e.width,Vt.height=e.height;let t=Vt.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=Vt}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=Ye(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=zt(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(zt(t[e]/255)*255):t[e]=zt(t[e]);return{data:t,width:e.width,height:e.height}}return R(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Ut=0,Wt=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Ut++}),this.uuid=ct(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Gt(r[t].image)):e.push(Gt(r[t]))}else e=Gt(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Gt(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Ht.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(R(`Texture: Unable to serialize Texture.`),{})}var Kt=0,qt=new H,Jt=class e extends rt{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,i=r,a=r,o=c,s=u,l=E,f=d,p=e.DEFAULT_ANISOTROPY,m=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Kt++}),this.uuid=ct(),this.name=``,this.source=new Wt(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=a,this.magFilter=o,this.minFilter=s,this.anisotropy=p,this.format=l,this.internalFormat=null,this.type=f,this.offset=new V(0,0),this.repeat=new V(1,1),this.center=new V(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new U,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=m,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(qt).x}get height(){return this.source.getSize(qt).y}get depth(){return this.source.getSize(qt).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){R(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?R(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case n:e.x-=Math.floor(e.x);break;case r:e.x=e.x<0?0:1;break;case i:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case n:e.y-=Math.floor(e.y);break;case r:e.y=e.y<0?0:1;break;case i:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Jt.DEFAULT_IMAGE=null,Jt.DEFAULT_MAPPING=300,Jt.DEFAULT_ANISOTROPY=1;var Yt=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=B(this.x,e.x,t.x),this.y=B(this.y,e.y,t.y),this.z=B(this.z,e.z,t.z),this.w=B(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=B(this.x,e,t),this.y=B(this.y,e,t),this.z=B(this.z,e,t),this.w=B(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(B(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Xt=class extends rt{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:c,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Yt(0,0,e,t),this.scissorTest=!1,this.viewport=new Yt(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new Jt({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:c,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Wt(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},Zt=class extends Xt{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Qt=class extends Jt{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=a,this.minFilter=a,this.wrapR=r,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},$t=class extends Jt{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=a,this.minFilter=a,this.wrapR=r,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},en=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/tn.setFromMatrixColumn(e,0).length(),i=1/tn.setFromMatrixColumn(e,1).length(),a=1/tn.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(rn,e,an)}lookAt(e,t,n){let r=this.elements;return cn.subVectors(e,t),cn.lengthSq()===0&&(cn.z=1),cn.normalize(),on.crossVectors(n,cn),on.lengthSq()===0&&(Math.abs(n.z)===1?cn.x+=1e-4:cn.z+=1e-4,cn.normalize(),on.crossVectors(n,cn)),on.normalize(),sn.crossVectors(cn,on),r[0]=on.x,r[4]=sn.x,r[8]=cn.x,r[1]=on.y,r[5]=sn.y,r[9]=cn.y,r[2]=on.z,r[6]=sn.z,r[10]=cn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],ee=r[10],te=r[14],ne=r[3],j=r[7],re=r[11],M=r[15];return i[0]=a*x+o*T+s*k+c*ne,i[4]=a*S+o*E+s*A+c*j,i[8]=a*C+o*D+s*ee+c*re,i[12]=a*w+o*O+s*te+c*M,i[1]=l*x+u*T+d*k+f*ne,i[5]=l*S+u*E+d*A+f*j,i[9]=l*C+u*D+d*ee+f*re,i[13]=l*w+u*O+d*te+f*M,i[2]=p*x+m*T+h*k+g*ne,i[6]=p*S+m*E+h*A+g*j,i[10]=p*C+m*D+h*ee+g*re,i[14]=p*w+m*O+h*te+g*M,i[3]=_*x+v*T+y*k+b*ne,i[7]=_*S+v*E+y*A+b*j,i[11]=_*C+v*D+y*ee+b*re,i[15]=_*w+v*O+y*te+b*M,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=tn.set(r[0],r[1],r[2]).length(),o=tn.set(r[4],r[5],r[6]).length(),s=tn.set(r[8],r[9],r[10]).length();i<0&&(a=-a),nn.copy(this);let c=1/a,l=1/o,u=1/s;return nn.elements[0]*=c,nn.elements[1]*=c,nn.elements[2]*=c,nn.elements[4]*=l,nn.elements[5]*=l,nn.elements[6]*=l,nn.elements[8]*=u,nn.elements[9]*=u,nn.elements[10]*=u,t.setFromRotationMatrix(nn),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=Ke,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=Ke,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},tn=new H,nn=new en,rn=new H(0,0,0),an=new H(1,1,1),on=new H,sn=new H,cn=new H,ln=new en,un=new jt,dn=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(B(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-B(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(B(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-B(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(B(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-B(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:R(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ln.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ln,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return un.setFromEuler(this),this.setFromQuaternion(un,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};dn.DEFAULT_ORDER=`XYZ`;var fn=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},pn=0,mn=new H,hn=new jt,gn=new en,_n=new H,vn=new H,yn=new H,bn=new jt,xn=new H(1,0,0),Sn=new H(0,1,0),Cn=new H(0,0,1),wn={type:`added`},Tn={type:`removed`},En={type:`childadded`,child:null},Dn={type:`childremoved`,child:null},On=class e extends rt{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:pn++}),this.uuid=ct(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new H,n=new dn,r=new jt,i=new H(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new en},normalMatrix:{value:new U}}),this.matrix=new en,this.matrixWorld=new en,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new fn,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return hn.setFromAxisAngle(e,t),this.quaternion.multiply(hn),this}rotateOnWorldAxis(e,t){return hn.setFromAxisAngle(e,t),this.quaternion.premultiply(hn),this}rotateX(e){return this.rotateOnAxis(xn,e)}rotateY(e){return this.rotateOnAxis(Sn,e)}rotateZ(e){return this.rotateOnAxis(Cn,e)}translateOnAxis(e,t){return mn.copy(e).applyQuaternion(this.quaternion),this.position.add(mn.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(xn,e)}translateY(e){return this.translateOnAxis(Sn,e)}translateZ(e){return this.translateOnAxis(Cn,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(gn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?_n.copy(e):_n.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),vn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?gn.lookAt(vn,_n,this.up):gn.lookAt(_n,vn,this.up),this.quaternion.setFromRotationMatrix(gn),r&&(gn.extractRotation(r.matrixWorld),hn.setFromRotationMatrix(gn),this.quaternion.premultiply(hn.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(z(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(wn),En.child=e,this.dispatchEvent(En),En.child=null):z(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Tn),Dn.child=e,this.dispatchEvent(Dn),Dn.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),gn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),gn.multiply(e.parent.matrixWorld)),e.applyMatrix4(gn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(wn),En.child=e,this.dispatchEvent(En),En.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vn,e,yn),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vn,bn,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};On.DEFAULT_UP=new H(0,1,0),On.DEFAULT_MATRIX_AUTO_UPDATE=!0,On.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var kn=class extends On{constructor(){super(),this.isGroup=!0,this.type=`Group`}},An={type:`move`},jn=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new kn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new kn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new H,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new H),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new kn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new H,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new H,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(An)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new kn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Mn={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Nn={h:0,s:0,l:0},Pn={h:0,s:0,l:0};function Fn(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var In=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Be){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Rt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Rt.workingColorSpace){return this.r=e,this.g=t,this.b=n,Rt.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Rt.workingColorSpace){if(e=lt(e,1),t=B(t,0,1),n=B(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=Fn(i,r,e+1/3),this.g=Fn(i,r,e),this.b=Fn(i,r,e-1/3)}return Rt.colorSpaceToWorking(this,r),this}setStyle(e,t=Be){function n(t){t!==void 0&&parseFloat(t)<1&&R(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:R(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);R(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Be){let n=Mn[e.toLowerCase()];return n===void 0?R(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=zt(e.r),this.g=zt(e.g),this.b=zt(e.b),this}copyLinearToSRGB(e){return this.r=Bt(e.r),this.g=Bt(e.g),this.b=Bt(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Be){return Rt.workingToColorSpace(Ln.copy(this),e),Math.round(B(Ln.r*255,0,255))*65536+Math.round(B(Ln.g*255,0,255))*256+Math.round(B(Ln.b*255,0,255))}getHexString(e=Be){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Rt.workingColorSpace){Rt.workingToColorSpace(Ln.copy(this),t);let n=Ln.r,r=Ln.g,i=Ln.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Rt.workingColorSpace){return Rt.workingToColorSpace(Ln.copy(this),t),e.r=Ln.r,e.g=Ln.g,e.b=Ln.b,e}getStyle(e=Be){Rt.workingToColorSpace(Ln.copy(this),e);let t=Ln.r,n=Ln.g,r=Ln.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(Nn),this.setHSL(Nn.h+e,Nn.s+t,Nn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Nn),e.getHSL(Pn);let n=ft(Nn.h,Pn.h,t),r=ft(Nn.s,Pn.s,t),i=ft(Nn.l,Pn.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ln=new In;In.NAMES=Mn;var Rn=class extends On{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new dn,this.environmentIntensity=1,this.environmentRotation=new dn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},zn=new H,Bn=new H,Vn=new H,Hn=new H,Un=new H,Wn=new H,Gn=new H,Kn=new H,qn=new H,Jn=new H,Yn=new Yt,Xn=new Yt,Zn=new Yt,Qn=class e{constructor(e=new H,t=new H,n=new H){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),zn.subVectors(e,t),r.cross(zn);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){zn.subVectors(r,t),Bn.subVectors(n,t),Vn.subVectors(e,t);let a=zn.dot(zn),o=zn.dot(Bn),s=zn.dot(Vn),c=Bn.dot(Bn),l=Bn.dot(Vn),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Hn)!==null&&Hn.x>=0&&Hn.y>=0&&Hn.x+Hn.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Hn)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Hn.x),s.addScaledVector(a,Hn.y),s.addScaledVector(o,Hn.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return Yn.setScalar(0),Xn.setScalar(0),Zn.setScalar(0),Yn.fromBufferAttribute(e,t),Xn.fromBufferAttribute(e,n),Zn.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Yn,i.x),a.addScaledVector(Xn,i.y),a.addScaledVector(Zn,i.z),a}static isFrontFacing(e,t,n,r){return zn.subVectors(n,t),Bn.subVectors(e,t),zn.cross(Bn).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return zn.subVectors(this.c,this.b),Bn.subVectors(this.a,this.b),zn.cross(Bn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Un.subVectors(r,n),Wn.subVectors(i,n),Kn.subVectors(e,n);let s=Un.dot(Kn),c=Wn.dot(Kn);if(s<=0&&c<=0)return t.copy(n);qn.subVectors(e,r);let l=Un.dot(qn),u=Wn.dot(qn);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(Un,a);Jn.subVectors(e,i);let f=Un.dot(Jn),p=Wn.dot(Jn);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Wn,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Gn.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Gn,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Un,a).addScaledVector(Wn,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},$n=class{constructor(e=new H(1/0,1/0,1/0),t=new H(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(tr.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(tr.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=tr.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,tr):tr.fromBufferAttribute(r,t),tr.applyMatrix4(e.matrixWorld),this.expandByPoint(tr);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),nr.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),nr.copy(e.boundingBox)),nr.applyMatrix4(e.matrixWorld),this.union(nr)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,tr),tr.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(lr),ur.subVectors(this.max,lr),rr.subVectors(e.a,lr),ir.subVectors(e.b,lr),ar.subVectors(e.c,lr),or.subVectors(ir,rr),sr.subVectors(ar,ir),cr.subVectors(rr,ar);let t=[0,-or.z,or.y,0,-sr.z,sr.y,0,-cr.z,cr.y,or.z,0,-or.x,sr.z,0,-sr.x,cr.z,0,-cr.x,-or.y,or.x,0,-sr.y,sr.x,0,-cr.y,cr.x,0];return!pr(t,rr,ir,ar,ur)||(t=[1,0,0,0,1,0,0,0,1],!pr(t,rr,ir,ar,ur))?!1:(dr.crossVectors(or,sr),t=[dr.x,dr.y,dr.z],pr(t,rr,ir,ar,ur))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,tr).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(tr).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(er[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),er[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),er[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),er[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),er[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),er[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),er[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),er[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(er)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},er=[new H,new H,new H,new H,new H,new H,new H,new H],tr=new H,nr=new $n,rr=new H,ir=new H,ar=new H,or=new H,sr=new H,cr=new H,lr=new H,ur=new H,dr=new H,fr=new H;function pr(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){fr.fromArray(e,a);let o=i.x*Math.abs(fr.x)+i.y*Math.abs(fr.y)+i.z*Math.abs(fr.z),s=t.dot(fr),c=n.dot(fr),l=r.dot(fr);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var mr=new H,hr=new V,gr=0,_r=class extends rt{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:gr++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=Ge,this.updateRanges=[],this.gpuType=_,this.version=0,this._normalizationScale=e===void 0?void 0:Dt(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)hr.fromBufferAttribute(this,t),hr.applyMatrix3(e),this.setXY(t,hr.x,hr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)mr.fromBufferAttribute(this,t),mr.applyMatrix3(e),this.setXYZ(t,mr.x,mr.y,mr.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)mr.fromBufferAttribute(this,t),mr.applyMatrix4(e),this.setXYZ(t,mr.x,mr.y,mr.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)mr.fromBufferAttribute(this,t),mr.applyNormalMatrix(e),this.setXYZ(t,mr.x,mr.y,mr.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)mr.fromBufferAttribute(this,t),mr.transformDirection(e),this.setXYZ(t,mr.x,mr.y,mr.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?Ot(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?kt(e,this.array):Math.round(e*t)}},vr=class extends _r{constructor(e,t,n){super(new Uint16Array(e),t,n)}},yr=class extends _r{constructor(e,t,n){super(new Uint32Array(e),t,n)}},br=class extends _r{constructor(e,t,n){super(new Float32Array(e),t,n)}},xr=new $n,Sr=new H,Cr=new H,wr=class{constructor(e=new H,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?xr.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Sr.subVectors(e,this.center);let t=Sr.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(Sr,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Cr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Sr.copy(e.center).add(Cr)),this.expandByPoint(Sr.copy(e.center).sub(Cr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Tr=0,Er=new en,Dr=new On,Or=new H,kr=new $n,Ar=new $n,jr=new H,Mr=class e extends rt{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Tr++}),this.uuid=ct(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(qe(e)?yr:vr)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new U().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Er.makeRotationFromQuaternion(e),this.applyMatrix4(Er),this}rotateX(e){return Er.makeRotationX(e),this.applyMatrix4(Er),this}rotateY(e){return Er.makeRotationY(e),this.applyMatrix4(Er),this}rotateZ(e){return Er.makeRotationZ(e),this.applyMatrix4(Er),this}translate(e,t,n){return Er.makeTranslation(e,t,n),this.applyMatrix4(Er),this}scale(e,t,n){return Er.makeScale(e,t,n),this.applyMatrix4(Er),this}lookAt(e){return Dr.lookAt(e),Dr.updateMatrix(),this.applyMatrix4(Dr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Or).negate(),this.translate(Or.x,Or.y,Or.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new br(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&R(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new $n);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)z(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new H(-1/0,-1/0,-1/0),new H(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];kr.setFromBufferAttribute(n),this.morphTargetsRelative?(jr.addVectors(this.boundingBox.min,kr.min),this.boundingBox.expandByPoint(jr),jr.addVectors(this.boundingBox.max,kr.max),this.boundingBox.expandByPoint(jr)):(this.boundingBox.expandByPoint(kr.min),this.boundingBox.expandByPoint(kr.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&z(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new wr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)z(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new H,1/0);else if(e){let n=this.boundingSphere.center;if(kr.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Ar.setFromBufferAttribute(n),this.morphTargetsRelative?(jr.addVectors(kr.min,Ar.min),kr.expandByPoint(jr),jr.addVectors(kr.max,Ar.max),kr.expandByPoint(jr)):(kr.expandByPoint(Ar.min),kr.expandByPoint(Ar.max))}kr.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)jr.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(jr));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)jr.fromBufferAttribute(a,t),o&&(Or.fromBufferAttribute(e,t),jr.add(Or)),r=Math.max(r,n.distanceToSquared(jr))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&z(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){z(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new _r(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new H,s[e]=new H;let l=new H,u=new H,d=new H,f=new V,p=new V,m=new V,h=new H,g=new H;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new H,b=new H,x=new H,S=new H;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new _r(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new H,i=new H,a=new H,o=new H,s=new H,c=new H,l=new H,u=new H;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)jr.fromBufferAttribute(e,t),jr.normalize(),e.setXYZ(t,jr.x,jr.y,jr.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new _r(a,r,i)}if(this.index===null)return R(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=i[e],o=t(a,r);n.setAttribute(e,o)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=o[e],a=t(n,r);i.push(a)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},Nr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=Ge,this.updateRanges=[],this.version=0,this.uuid=ct()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Pr(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Pr(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Pr(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=ct()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var Fr=new H,Ir=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:Dt(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Fr.fromBufferAttribute(this,t),Fr.applyMatrix4(e),this.setXYZ(t,Fr.x,Fr.y,Fr.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Fr.fromBufferAttribute(this,t),Fr.applyNormalMatrix(e),this.setXYZ(t,Fr.x,Fr.y,Fr.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Fr.fromBufferAttribute(this,t),Fr.transformDirection(e),this.setXYZ(t,Fr.x,Fr.y,Fr.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){Qe(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new _r(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Qe(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?Ot(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?kt(e,this.data.array):Math.round(e*t)}},Lr=new H,Rr=new H,zr=new U,Br=class{constructor(e=new H(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Lr.subVectors(n,t).cross(Rr.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Lr),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||zr.getNormalMatrix(e),r=this.coplanarPoint(Lr).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Vr=0,Hr=class extends rt{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Vr++}),this.uuid=ct(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new In(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=We,this.stencilZFail=We,this.stencilZPass=We,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){R(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?R(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new In().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Br().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new V().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new V().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Ur=class extends Hr{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new In(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Wr,Gr=new H,Kr=new H,qr=new H,Jr=new V,Yr=new V,Xr=new en,Zr=new H,Qr=new H,$r=new H,ei=new V,ti=new V,ni=new V,ri=class extends On{constructor(e=new Ur){if(super(),this.isSprite=!0,this.type=`Sprite`,Wr===void 0){Wr=new Mr;let e=new Nr(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);Wr.setIndex([0,1,2,0,2,3]),Wr.setAttribute(`position`,new Ir(e,3,0,!1)),Wr.setAttribute(`uv`,new Ir(e,2,3,!1))}this.geometry=Wr,this.material=e,this.center=new V(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&z(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),Kr.setFromMatrixScale(this.matrixWorld),Xr.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),qr.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Kr.multiplyScalar(-qr.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;ii(Zr.set(-.5,-.5,0),qr,a,Kr,r,i),ii(Qr.set(.5,-.5,0),qr,a,Kr,r,i),ii($r.set(.5,.5,0),qr,a,Kr,r,i),ei.set(0,0),ti.set(1,0),ni.set(1,1);let o=e.ray.intersectTriangle(Zr,Qr,$r,!1,Gr);if(o===null&&(ii(Qr.set(-.5,.5,0),qr,a,Kr,r,i),ti.set(0,1),o=e.ray.intersectTriangle(Zr,$r,Qr,!1,Gr),o===null))return;let s=e.ray.origin.distanceTo(Gr);s<e.near||s>e.far||t.push({distance:s,point:Gr.clone(),uv:Qn.getInterpolation(Gr,Zr,Qr,$r,ei,ti,ni,new V),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function ii(e,t,n,r,i,a){Jr.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?Yr.copy(Jr):(Yr.x=a*Jr.x-i*Jr.y,Yr.y=i*Jr.x+a*Jr.y),e.copy(t),e.x+=Yr.x,e.y+=Yr.y,e.applyMatrix4(Xr)}var ai=new H,oi=new H,si=new H,ci=new H,li=class{constructor(e=new H,t=new H(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ai)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ai.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ai.copy(this.origin).addScaledVector(this.direction,t),ai.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){oi.copy(e).add(t).multiplyScalar(.5),si.copy(t).sub(e).normalize(),ci.copy(this.origin).sub(oi);let i=e.distanceTo(t)*.5,a=-this.direction.dot(si),o=ci.dot(this.direction),s=-ci.dot(si),c=ci.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(oi).addScaledVector(si,d),f}intersectSphere(e,t){if(e.radius<0)return null;ai.subVectors(e.center,this.origin);let n=ai.dot(this.direction),r=ai.dot(ai)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,ai)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,ee,te,ne;if(y>=b&&y>=x?(w=s,D=u,A=p,ne=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,ee=_,te=v):(S=l,C=c,T=f,E=d,O=h,k=m,ee=v,te=_)):b>=x?(w=c,D=d,A=m,ne=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,ee=v,te=g):(S=s,C=l,T=u,E=f,O=p,k=h,ee=g,te=v)):(w=l,D=f,A=h,ne=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,ee=g,te=_):(S=c,C=s,T=d,E=u,O=m,k=p,ee=_,te=g)),w===0)return null;let j=S/w,re=C/w,M=1/w,ie=T-j*D,ae=E-re*D,oe=O-j*A,se=k-re*A,ce=ee-j*ne,le=te-re*ne,ue=ce*se-le*oe,N=ie*le-ae*ce,de=oe*ae-se*ie;if(r){if(ue<0||N<0||de<0)return null}else if((ue<0||N<0||de<0)&&(ue>0||N>0||de>0))return null;let fe=ue+N+de;if(fe===0)return null;let pe=M*(ue*D+N*A+de*ne);return(fe>0?pe<0:pe>0)?null:this.at(pe/fe,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ui=class extends Hr{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new In(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new dn,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},di=new en,fi=new li,pi=new wr,mi=new H,hi=new H,gi=new H,_i=new H,vi=new H,yi=new H,bi=new H,xi=new H,Si=class extends On{constructor(e=new Mr,t=new ui){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){yi.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(vi.fromBufferAttribute(s,e),a?yi.addScaledVector(vi,r):yi.addScaledVector(vi.sub(t),r))}t.add(yi)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),pi.copy(n.boundingSphere),pi.applyMatrix4(i),fi.copy(e.ray).recast(e.near),pi.containsPoint(fi.origin)===!1&&(fi.intersectSphere(pi,mi)===null||fi.origin.distanceToSquared(mi)>(e.far-e.near)**2)||(di.copy(i).invert(),fi.copy(e.ray).applyMatrix4(di),(n.boundingBox===null||fi.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,fi)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=wi(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=wi(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=wi(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=wi(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function Ci(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;xi.copy(s),xi.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(xi);return l<n.near||l>n.far?null:{distance:l,point:xi.clone(),object:e}}function wi(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,hi),e.getVertexPosition(c,gi),e.getVertexPosition(l,_i);let u=Ci(e,t,n,r,hi,gi,_i,bi);if(u){let e=new H;Qn.getBarycoord(bi,hi,gi,_i,e),i&&(u.uv=Qn.getInterpolatedAttribute(i,s,c,l,e,new V)),a&&(u.uv1=Qn.getInterpolatedAttribute(a,s,c,l,e,new V)),o&&(u.normal=Qn.getInterpolatedAttribute(o,s,c,l,e,new H),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new H,materialIndex:0};Qn.getNormal(hi,gi,_i,t.normal),u.face=t,u.barycoord=e}return u}var Ti=class extends Jt{constructor(e=null,t=1,n=1,r,i,o,s,c,l=a,u=a,d,f){super(null,o,s,c,l,u,r,i,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Ei=new wr,Di=new V(.5,.5),Oi=new H,ki=class{constructor(e=new Br,t=new Br,n=new Br,r=new Br,i=new Br,a=new Br){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Ke,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ei.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ei.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ei)}intersectsSprite(e){return Ei.center.set(0,0,0),Ei.radius=.7071067811865476+Di.distanceTo(e.center),Ei.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ei)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(Oi.x=r.normal.x>0?e.max.x:e.min.x,Oi.y=r.normal.y>0?e.max.y:e.min.y,Oi.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Oi)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Ai=new en,ji=class e{constructor(){this.coordinateSystem=Ke,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];Ai.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new ki),n[e].setFromProjectionMatrix(Ai,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new ki),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},Mi=class extends Hr{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new In(16777215),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Ni=new H,Pi=new H,Fi=new en,Ii=new li,Li=new wr,Ri=new H,zi=new H,Bi=class extends On{constructor(e=new Mr,t=new Mi){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)Ni.fromBufferAttribute(t,e-1),Pi.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=Ni.distanceTo(Pi);e.setAttribute(`lineDistance`,new br(n,1))}else R(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Li.copy(n.boundingSphere),Li.applyMatrix4(r),Li.radius+=i,e.ray.intersectsSphere(Li)===!1)return;Fi.copy(r).invert(),Ii.copy(e.ray).applyMatrix4(Fi);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=Vi(this,e,Ii,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=Vi(this,e,Ii,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=Vi(this,e,Ii,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=Vi(this,e,Ii,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Vi(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(Ni.fromBufferAttribute(s,i),Pi.fromBufferAttribute(s,a),n.distanceSqToSegment(Ni,Pi,Ri,zi)>r)return;Ri.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(Ri);if(!(c<t.near||c>t.far))return{distance:c,point:zi.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var Hi=class extends Jt{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Ui=class extends Jt{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Wi=class extends Jt{constructor(e,t,n=g,r,i,o,s=a,c=a,l,u=D,d=1){if(u!==1026&&u!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:d},r,i,o,s,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Wt(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Gi=class extends Wi{constructor(e,t=g,n=301,r,i,o=a,s=a,c,l=D){let u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,n,r,i,o,s,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Ki=class extends Jt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},qi=class e extends Mr{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new br(c,3)),this.setAttribute(`normal`,new br(l,3)),this.setAttribute(`uv`,new br(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new H;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Ji=class e extends Mr{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new H,l=new V;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new br(a,3)),this.setAttribute(`normal`,new br(o,3)),this.setAttribute(`uv`,new br(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Yi=class e extends Mr{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new br(u,3)),this.setAttribute(`normal`,new br(d,3)),this.setAttribute(`uv`,new br(f,2));function _(){let a=new H,_=new H,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new V,m=new H,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Xi=class e extends Mr{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new br(p,3)),this.setAttribute(`normal`,new br(m,3)),this.setAttribute(`uv`,new br(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},Zi=class e extends Mr{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new H,p=new V;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r,a=r+n+1,s=r+n+2,c=r+1;o.push(i,a,c),o.push(a,s,c)}}this.setIndex(o),this.setAttribute(`position`,new br(s,3)),this.setAttribute(`normal`,new br(c,3)),this.setAttribute(`uv`,new br(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},Qi=class e extends Mr{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new H,d=new H,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new br(p,3)),this.setAttribute(`normal`,new br(m,3)),this.setAttribute(`uv`,new br(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},$i=class e extends Mr{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new H,f=new H,p=new H;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new br(c,3)),this.setAttribute(`normal`,new br(l,3)),this.setAttribute(`uv`,new br(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function ea(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(na(i))i.isRenderTargetTexture?(R(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(na(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function ta(e){let t={};for(let n=0;n<e.length;n++){let r=ea(e[n]);for(let e in r)t[e]=r[e]}return t}function na(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function ra(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function ia(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Rt.workingColorSpace}var aa={clone:ea,merge:ta},oa=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,sa=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ca=class extends Hr{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=oa,this.fragmentShader=sa,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ea(e.uniforms),this.uniformsGroups=ra(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new In().setHex(r.value);break;case`v2`:this.uniforms[n].value=new V().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new H().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new Yt().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new U().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new en().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},la=class extends ca{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},ua=class extends Hr{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new In(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new In(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new V(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new dn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},da=class extends Hr{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=L,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},fa=class extends Hr{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function pa(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function ma(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var ha=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];validate_interval:{seek:{let a;linear_scan:{forward_scan:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break forward_scan;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break seek}a=t.length;break linear_scan}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break seek}a=n,n=0;break linear_scan}break validate_interval}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},ga=class extends ha{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:F,endingEnd:F}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case ze:i=e,o=2*t-n;break;case I:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case ze:a=e,s=2*n-t;break;case I:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},_a=class extends ha{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},va=class extends ha{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},ya=class extends ha{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=Sa(n,t,g,y,r);i[p]=ba(x,o,_,b,m)}return i}};function ba(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function xa(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function Sa(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=ba(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=xa(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Ca=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=pa(t,this.TimeBufferType),this.values=pa(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:pa(e.times,Array),values:pa(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),ma(e.settings)&&(n.settings={inTangents:pa(e.settings.inTangents,Array),outTangents:pa(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new va(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new _a(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ga(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new ya(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case P:t=this.InterpolantFactoryMethodDiscrete;break;case Ie:t=this.InterpolantFactoryMethodLinear;break;case Le:t=this.InterpolantFactoryMethodSmooth;break;case Re:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return R(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return P;case this.InterpolantFactoryMethodLinear:return Ie;case this.InterpolantFactoryMethodSmooth:return Le;case this.InterpolantFactoryMethodBezier:return Re}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;ma(this.settings)&&(wa(this.settings.inTangents,e),wa(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;ma(this.settings)&&(Ta(this.settings.inTangents,e),Ta(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(z(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(z(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){z(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){z(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&Je(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){z(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Le,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,ma(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};function wa(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function Ta(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Ca.prototype.ValueTypeName=``,Ca.prototype.TimeBufferType=Float32Array,Ca.prototype.ValueBufferType=Float32Array,Ca.prototype.DefaultInterpolation=Ie;var Ea=class extends Ca{constructor(e,t,n){super(e,t,n)}};Ea.prototype.ValueTypeName=`bool`,Ea.prototype.ValueBufferType=Array,Ea.prototype.DefaultInterpolation=P,Ea.prototype.InterpolantFactoryMethodLinear=void 0,Ea.prototype.InterpolantFactoryMethodSmooth=void 0;var Da=class extends Ca{constructor(e,t,n,r){super(e,t,n,r)}};Da.prototype.ValueTypeName=`color`;var Oa=class extends Ca{constructor(e,t,n,r){super(e,t,n,r)}};Oa.prototype.ValueTypeName=`number`;var ka=class extends ha{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)jt.slerpFlat(i,0,a,c-o,a,c,s);return i}},Aa=class extends Ca{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new ka(this.times,this.values,this.getValueSize(),e)}};Aa.prototype.ValueTypeName=`quaternion`,Aa.prototype.InterpolantFactoryMethodSmooth=void 0;var ja=class extends Ca{constructor(e,t,n){super(e,t,n)}};ja.prototype.ValueTypeName=`string`,ja.prototype.ValueBufferType=Array,ja.prototype.DefaultInterpolation=P,ja.prototype.InterpolantFactoryMethodLinear=void 0,ja.prototype.InterpolantFactoryMethodSmooth=void 0;var Ma=class extends Ca{constructor(e,t,n,r){super(e,t,n,r)}};Ma.prototype.ValueTypeName=`vector`;var Na=class extends On{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new In(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Pa=class extends Na{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(On.DEFAULT_UP),this.updateMatrix(),this.groundColor=new In(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Fa=new en,Ia=new H,La=new H,Ra=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new V(512,512),this.mapType=d,this.map=null,this.mapPass=null,this.matrix=new en,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ki,this._frameExtents=new V(1,1),this._viewportCount=1,this._viewports=[new Yt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Ia.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ia),La.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(La),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){Fa.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Fa,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Fa)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},za=new H,Ba=new jt,Va=new H,Ha=class extends On{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new en,this.projectionMatrix=new en,this.projectionMatrixInverse=new en,this.coordinateSystem=Ke,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(za,Ba,Va),Va.x===1&&Va.y===1&&Va.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(za,Ba,Va.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(za,Ba,Va),Va.x===1&&Va.y===1&&Va.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(za,Ba,Va.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Ua=new H,Wa=new V,Ga=new V,Ka=class extends Ha{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=st*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ot*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return st*2*Math.atan(Math.tan(ot*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ua.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ua.x,Ua.y).multiplyScalar(-e/Ua.z),Ua.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ua.x,Ua.y).multiplyScalar(-e/Ua.z)}getViewSize(e,t){return this.getViewBounds(e,Wa,Ga),t.subVectors(Ga,Wa)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ot*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},qa=class extends Ha{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Ja=class extends Ra{constructor(){super(new qa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ya=class extends Na{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(On.DEFAULT_UP),this.updateMatrix(),this.target=new On,this.shadow=new Ja}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Xa=-90,Za=1,Qa=class extends On{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Ka(Xa,Za,e,t);r.layers=this.layers,this.add(r);let i=new Ka(Xa,Za,e,t);i.layers=this.layers,this.add(i);let a=new Ka(Xa,Za,e,t);a.layers=this.layers,this.add(a);let o=new Ka(Xa,Za,e,t);o.layers=this.layers,this.add(o);let s=new Ka(Xa,Za,e,t);s.layers=this.layers,this.add(s);let c=new Ka(Xa,Za,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},$a=class extends Ka{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},eo=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=to.bind(this),e.addEventListener(`visibilitychange`,this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener(`visibilitychange`,this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e===void 0?performance.now():e)-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function to(){this._document.hidden===!1&&this.reset()}var no=`\\[\\]\\.:\\/`,ro=RegExp(`[\\[\\]\\.:\\/]`,`g`),io=`[^\\[\\]\\.:\\/]`,ao=`[^`+no.replace(`\\.`,``)+`]`,oo=`((?:WC+[\\/:])*)`.replace(`WC`,io),so=`(WCOD+)?`.replace(`WCOD`,ao),co=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,io),lo=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,io),uo=RegExp(`^`+oo+so+co+lo+`$`),fo=[`material`,`materials`,`bones`,`map`],po=class{constructor(e,t,n){let r=n||mo.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},mo=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(ro,``)}static parseTrackName(e){let t=uo.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);fo.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){R(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){z(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){z(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){z(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){z(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){z(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){z(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){z(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;z(`PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){z(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){z(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};mo.Composite=po,mo.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},mo.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},mo.prototype.GetterByBindingType=[mo.prototype._getValue_direct,mo.prototype._getValue_array,mo.prototype._getValue_arrayElement,mo.prototype._getValue_toArray],mo.prototype.SetterByBindingTypeAndVersioning=[[mo.prototype._setValue_direct,mo.prototype._setValue_direct_setNeedsUpdate,mo.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[mo.prototype._setValue_array,mo.prototype._setValue_array_setNeedsUpdate,mo.prototype._setValue_array_setMatrixWorldNeedsUpdate],[mo.prototype._setValue_arrayElement,mo.prototype._setValue_arrayElement_setNeedsUpdate,mo.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[mo.prototype._setValue_fromArray,mo.prototype._setValue_fromArray_setNeedsUpdate,mo.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var ho=new en,go=class{constructor(e,t,n=0,r=1/0){this.ray=new li(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new fn,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):z(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return ho.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(ho),this}intersectObject(e,t=!0,n=[]){return vo(e,this,n,t),n.sort(_o),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)vo(e[r],this,n,t);return n.sort(_o),n}};function _o(e,t){return e.distance-t.distance}function vo(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)vo(r[e],t,n,!0)}}(class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}});function yo(e,t,n,r){let i=bo(r);switch(n){case w:return e*t;case k:return e*t/i.components*i.byteLength;case A:return e*t/i.components*i.byteLength;case ee:return e*t*2/i.components*i.byteLength;case te:return e*t*2/i.components*i.byteLength;case T:return e*t*3/i.components*i.byteLength;case E:return e*t*4/i.components*i.byteLength;case ne:return e*t*4/i.components*i.byteLength;case j:case re:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case M:case ie:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case oe:case ce:return Math.max(e,16)*Math.max(t,8)/4;case ae:case se:return Math.max(e,8)*Math.max(t,8)/2;case le:case ue:case de:case fe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case N:case pe:case me:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case he:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ge:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case _e:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case ve:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case ye:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case be:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case xe:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case Se:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Ce:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case we:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case Te:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Ee:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case De:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Oe:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case ke:case Ae:case je:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Me:case Ne:return Math.ceil(e/4)*Math.ceil(t/4)*8;case Pe:case Fe:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function bo(e){switch(e){case d:case f:return{byteLength:1,components:1};case m:case p:case v:return{byteLength:2,components:1};case y:case b:return{byteLength:2,components:4};case g:case h:case _:return{byteLength:4,components:1};case S:case C:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?R(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function xo(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function So(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var Co={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},W={common:{diffuse:{value:new In(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new U},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new U}},envmap:{envMap:{value:null},envMapRotation:{value:new U},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new U}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new U}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new U},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new U},normalScale:{value:new V(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new U},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new U}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new U}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new U}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new In(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new In(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0},uvTransform:{value:new U}},sprite:{diffuse:{value:new In(16777215)},opacity:{value:1},center:{value:new V(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new U},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0}}},wo={basic:{uniforms:ta([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.fog]),vertexShader:Co.meshbasic_vert,fragmentShader:Co.meshbasic_frag},lambert:{uniforms:ta([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.fog,W.lights,{emissive:{value:new In(0)},envMapIntensity:{value:1}}]),vertexShader:Co.meshlambert_vert,fragmentShader:Co.meshlambert_frag},phong:{uniforms:ta([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.fog,W.lights,{emissive:{value:new In(0)},specular:{value:new In(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Co.meshphong_vert,fragmentShader:Co.meshphong_frag},standard:{uniforms:ta([W.common,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.roughnessmap,W.metalnessmap,W.fog,W.lights,{emissive:{value:new In(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Co.meshphysical_vert,fragmentShader:Co.meshphysical_frag},toon:{uniforms:ta([W.common,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.gradientmap,W.fog,W.lights,{emissive:{value:new In(0)}}]),vertexShader:Co.meshtoon_vert,fragmentShader:Co.meshtoon_frag},matcap:{uniforms:ta([W.common,W.bumpmap,W.normalmap,W.displacementmap,W.fog,{matcap:{value:null}}]),vertexShader:Co.meshmatcap_vert,fragmentShader:Co.meshmatcap_frag},points:{uniforms:ta([W.points,W.fog]),vertexShader:Co.points_vert,fragmentShader:Co.points_frag},dashed:{uniforms:ta([W.common,W.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Co.linedashed_vert,fragmentShader:Co.linedashed_frag},depth:{uniforms:ta([W.common,W.displacementmap]),vertexShader:Co.depth_vert,fragmentShader:Co.depth_frag},normal:{uniforms:ta([W.common,W.bumpmap,W.normalmap,W.displacementmap,{opacity:{value:1}}]),vertexShader:Co.meshnormal_vert,fragmentShader:Co.meshnormal_frag},sprite:{uniforms:ta([W.sprite,W.fog]),vertexShader:Co.sprite_vert,fragmentShader:Co.sprite_frag},background:{uniforms:{uvTransform:{value:new U},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Co.background_vert,fragmentShader:Co.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new U}},vertexShader:Co.backgroundCube_vert,fragmentShader:Co.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Co.cube_vert,fragmentShader:Co.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Co.equirect_vert,fragmentShader:Co.equirect_frag},distance:{uniforms:ta([W.common,W.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Co.distance_vert,fragmentShader:Co.distance_frag},shadow:{uniforms:ta([W.lights,W.fog,{color:{value:new In(0)},opacity:{value:1}}]),vertexShader:Co.shadow_vert,fragmentShader:Co.shadow_frag}};wo.physical={uniforms:ta([wo.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new U},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new U},clearcoatNormalScale:{value:new V(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new U},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new U},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new U},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new U},sheen:{value:0},sheenColor:{value:new In(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new U},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new U},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new U},transmissionSamplerSize:{value:new V},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new U},attenuationDistance:{value:0},attenuationColor:{value:new In(0)},specularColor:{value:new In(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new U},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new U},anisotropyVector:{value:new V},anisotropyMap:{value:null},anisotropyMapTransform:{value:new U}}]),vertexShader:Co.meshphysical_vert,fragmentShader:Co.meshphysical_frag};var To={r:0,b:0,g:0},Eo=new en,Do=new U;Do.set(-1,0,0,0,1,0,0,0,1);function Oo(e,t,n,r,i,a){let o=new In(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new Si(new qi(1,1,1),new ca({name:`BackgroundCubeMaterial`,uniforms:ea(wo.backgroundCube.uniforms),vertexShader:wo.backgroundCube.vertexShader,fragmentShader:wo.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Eo.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Do),l.material.toneMapped=Rt.getTransfer(i.colorSpace)!==Ue,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new Si(new Xi(2,2),new ca({name:`BackgroundMaterial`,uniforms:ea(wo.background.uniforms),vertexShader:wo.background.vertexShader,fragmentShader:wo.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Rt.getTransfer(i.colorSpace)!==Ue,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(To,ia(e)),n.buffers.color.setClear(To.r,To.g,To.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function ko(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function Ao(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function jo(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(R(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&R(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&R(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function Mo(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Br,s=new U,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var No=class extends Zt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Hi(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new qi(5,5,5),i=new ca({name:`CubemapFromEquirect`,uniforms:ea(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new Si(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=c),new Qa(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},Po=256,Fo=3,Io=20,Lo=256,Ro=16,zo=3,Bo=new H,Vo=new In,Ho=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Qa(1,10,null),this._boxMesh=new Si(new qi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Bo}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(Vo));let h=new Qa(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Yo(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Jo(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Po,Tt(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?Po:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Uo(e,!1,!1),n=Math.log2(e)-Fo;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Uo(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=Yo()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Jo()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Go(),this._integrationMaterial=Ko());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/Ro);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-zo)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(Lo*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=qo());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function Uo(e,t,n){return new No(e,{minFilter:u,generateMipmaps:t,type:v,colorSpace:Ve,depthBuffer:n})}function Wo(e,t,n){return new ca({name:e,uniforms:t,vertexShader:Co.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function Go(){return Wo(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Lo}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Ko(){return Wo(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Ro}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function qo(){return Wo(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Io}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Jo(){return Wo(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Yo(){return Wo(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Xo(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new No(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Ho(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Ho(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Zo(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&et(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Qo(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?yr:vr)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function $o(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function es(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:z(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function ts(e,t,n){let r=new WeakMap,i=new Yt;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new Qt(h,p,m,u);g.type=_,g.needsUpdate=!0;let v=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new V(p,m)},r.set(o,d);function y(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function ns(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var rs={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function is(e,t,n,r,i,a){let o=new Zt(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new Mr;u.setAttribute(`position`,new br([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new br([0,2,0,0,2,0],2));let d=new la({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Si(u,d),p=new qa(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,y=null,b=[],S=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<b.length;n++){let r=b[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){b=e,S=b.length>0&&b[0].isRenderPass===!0;let t=o.width,n=o.height;b.length>0&&s===null&&(s=new Zt(t,n,{type:v,depthBuffer:!1,stencilBuffer:!1}),c=new Zt(t,n,{type:v,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&b.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Wi(t,n),a===!0&&(l.format=O,l.type=x)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<b.length;e++){let i=b[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&b.length===0)return!1;if(y=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return S===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return S},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<b.length;i++){let a=b[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},Rt.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=rs[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(y),e.render(f,p),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var as=new Jt,os=new Wi(1,1),ss=new Gi(1),cs=new Qt,ls=new $t,us=new Hi,ds=[],fs=[],ps=new Float32Array(16),ms=new Float32Array(9),hs=new Float32Array(4);function gs(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=ds[i];if(a===void 0&&(a=new Float32Array(i),ds[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function _s(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function vs(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function ys(e,t){let n=fs[t];n===void 0&&(n=new Int32Array(t),fs[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function bs(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function xs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(_s(n,t))return;e.uniform2fv(this.addr,t),vs(n,t)}}function Ss(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(_s(n,t))return;e.uniform3fv(this.addr,t),vs(n,t)}}function Cs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(_s(n,t))return;e.uniform4fv(this.addr,t),vs(n,t)}}function ws(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(_s(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),vs(n,t)}else{if(_s(n,r))return;hs.set(r),e.uniformMatrix2fv(this.addr,!1,hs),vs(n,r)}}function Ts(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(_s(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),vs(n,t)}else{if(_s(n,r))return;ms.set(r),e.uniformMatrix3fv(this.addr,!1,ms),vs(n,r)}}function Es(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(_s(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),vs(n,t)}else{if(_s(n,r))return;ps.set(r),e.uniformMatrix4fv(this.addr,!1,ps),vs(n,r)}}function Ds(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Os(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(_s(n,t))return;e.uniform2iv(this.addr,t),vs(n,t)}}function ks(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(_s(n,t))return;e.uniform3iv(this.addr,t),vs(n,t)}}function As(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(_s(n,t))return;e.uniform4iv(this.addr,t),vs(n,t)}}function js(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Ms(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(_s(n,t))return;e.uniform2uiv(this.addr,t),vs(n,t)}}function Ns(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(_s(n,t))return;e.uniform3uiv(this.addr,t),vs(n,t)}}function Ps(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(_s(n,t))return;e.uniform4uiv(this.addr,t),vs(n,t)}}function Fs(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Is(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?Fs(os):as,n.setTexture2D(t||a,i)}function Ls(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||ls,i)}function Rs(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?Fs(ss):us,n.setTextureCube(t||a,i)}function zs(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||cs,i)}function Bs(e){switch(e){case 5126:return bs;case 35664:return xs;case 35665:return Ss;case 35666:return Cs;case 35674:return ws;case 35675:return Ts;case 35676:return Es;case 5124:case 35670:return Ds;case 35667:case 35671:return Os;case 35668:case 35672:return ks;case 35669:case 35673:return As;case 5125:return js;case 36294:return Ms;case 36295:return Ns;case 36296:return Ps;case 35678:case 36198:case 36298:case 36306:case 35682:return Is;case 35679:case 36299:case 36307:return Ls;case 35680:case 36300:case 36308:case 36293:return Rs;case 36289:case 36303:case 36311:case 36292:return zs}}function Vs(e,t){e.uniform1fv(this.addr,t)}function Hs(e,t){let n=gs(t,this.size,2);e.uniform2fv(this.addr,n)}function Us(e,t){let n=gs(t,this.size,3);e.uniform3fv(this.addr,n)}function Ws(e,t){let n=gs(t,this.size,4);e.uniform4fv(this.addr,n)}function Gs(e,t){let n=gs(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Ks(e,t){let n=gs(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function qs(e,t){let n=gs(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Js(e,t){e.uniform1iv(this.addr,t)}function Ys(e,t){e.uniform2iv(this.addr,t)}function Xs(e,t){e.uniform3iv(this.addr,t)}function Zs(e,t){e.uniform4iv(this.addr,t)}function Qs(e,t){e.uniform1uiv(this.addr,t)}function $s(e,t){e.uniform2uiv(this.addr,t)}function ec(e,t){e.uniform3uiv(this.addr,t)}function tc(e,t){e.uniform4uiv(this.addr,t)}function nc(e,t,n){let r=this.cache,i=t.length,a=ys(n,i);_s(r,a)||(e.uniform1iv(this.addr,a),vs(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Fs(os):as;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function rc(e,t,n){let r=this.cache,i=t.length,a=ys(n,i);_s(r,a)||(e.uniform1iv(this.addr,a),vs(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||ls,a[e])}function ic(e,t,n){let r=this.cache,i=t.length,a=ys(n,i);_s(r,a)||(e.uniform1iv(this.addr,a),vs(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?Fs(ss):us;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function ac(e,t,n){let r=this.cache,i=t.length,a=ys(n,i);_s(r,a)||(e.uniform1iv(this.addr,a),vs(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||cs,a[e])}function oc(e){switch(e){case 5126:return Vs;case 35664:return Hs;case 35665:return Us;case 35666:return Ws;case 35674:return Gs;case 35675:return Ks;case 35676:return qs;case 5124:case 35670:return Js;case 35667:case 35671:return Ys;case 35668:case 35672:return Xs;case 35669:case 35673:return Zs;case 5125:return Qs;case 36294:return $s;case 36295:return ec;case 36296:return tc;case 35678:case 36198:case 36298:case 36306:case 35682:return nc;case 35679:case 36299:case 36307:return rc;case 35680:case 36300:case 36308:case 36293:return ic;case 36289:case 36303:case 36311:case 36292:return ac}}var sc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Bs(t.type)}},cc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=oc(t.type)}},lc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},uc=/(\w+)(\])?(\[|\.)?/g;function dc(e,t){e.seq.push(t),e.map[t.id]=t}function fc(e,t,n){let r=e.name,i=r.length;for(uc.lastIndex=0;;){let a=uc.exec(r),o=uc.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){dc(n,l===void 0?new sc(s,e,t):new cc(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new lc(s),dc(n,e)),n=e}}}var pc=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);fc(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function mc(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var hc=37297,gc=0;function _c(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var vc=new U;function yc(e){Rt._getMatrix(vc,Rt.workingColorSpace,e);let t=`mat3( ${vc.elements.map(e=>e.toFixed(4))} )`;switch(Rt.getTransfer(e)){case He:return[t,`LinearTransferOETF`];case Ue:return[t,`sRGBTransferOETF`];default:return R(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function bc(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+_c(e.getShaderSource(t),r)}return i}function xc(e,t){let n=yc(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var Sc={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function Cc(e,t){let n=Sc[t];return n===void 0?(R(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var wc=new H;function Tc(){return Rt.getLuminanceCoefficients(wc),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${wc.x.toFixed(4)}, ${wc.y.toFixed(4)}, ${wc.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function Ec(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(kc).join(`
`)}function Dc(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Oc(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function kc(e){return e!==``}function Ac(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function jc(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Mc=/^[ \t]*#include +<([\w\d./]+)>/gm;function Nc(e){return e.replace(Mc,Pc)}function Pc(e,t){let n=Co[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return Nc(n)}var Fc=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ic(e){return e.replace(Fc,Lc)}function Lc(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Rc(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var zc={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Bc(e){return zc[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Vc={302:`ENVMAP_MODE_REFRACTION`};function Hc(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Vc[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Uc={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Wc(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Uc[e.combine]||`ENVMAP_BLENDING_NONE`}function Gc(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Bc(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=Hc(n),d=Wc(n),f=Ec(n),p=Dc(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(kc).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(kc).join(`
`),g.length>0&&(g+=`
`)):(h=[Rc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(kc).join(`
`),g=[Rc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Co.tonemapping_pars_fragment,n.toneMapping===0?``:Cc(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Co.colorspace_pars_fragment,xc(`linearToOutputTexel`,n.outputColorSpace),Tc(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(kc).join(`
`)),o=Nc(o),o=Ac(o,n),o=jc(o,n),s=Nc(s),s=Ac(s,n),s=jc(s,n),o=Ic(o),s=Ic(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=mc(i,i.VERTEX_SHADER,v),x=mc(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=bc(i,b,`vertex`),n=bc(i,x,`fragment`);z(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):R(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new pc(i,m),w=Oc(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,hc)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=gc++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var Kc=0,qc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Jc(e),t.set(e,n)),n}},Jc=class{constructor(e){this.id=Kc++,this.code=e,this.usedTimes=0}};function Yc(e){return e===1030||e===37490||e===36285}function Xc(e,t,n,r,i,a){let o=new fn,s=new qc,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&R(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=wo[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),ee=e.state.buffers.depth.getReversed(),te=m.isInstancedMesh===!0,ne=m.isBatchedMesh===!0,j=!!i.map,re=!!i.matcap,M=!!b,ie=M&&b.isPMREMTexture===!0,ae=!!i.aoMap,oe=!!i.lightMap,se=!!i.bumpMap&&i.wireframe===!1,ce=!!i.normalMap,le=!!i.displacementMap,ue=!!i.emissiveMap,N=!!i.metalnessMap,de=!!i.roughnessMap,fe=i.anisotropy>0,pe=i.clearcoat>0,me=i.diffuseRoughness>0,he=i.dispersion>0,ge=i.retroreflectivity>0,_e=i.iridescence>0,ve=i.sheen>0,ye=i.transmission>0,be=fe&&!!i.anisotropyMap,xe=pe&&!!i.clearcoatMap,Se=pe&&!!i.clearcoatNormalMap,Ce=pe&&!!i.clearcoatRoughnessMap,we=me&&!!i.diffuseRoughnessMap,Te=_e&&!!i.iridescenceMap,Ee=_e&&!!i.iridescenceThicknessMap,De=ve&&!!i.sheenColorMap,Oe=ve&&!!i.sheenRoughnessMap,ke=!!i.specularMap,Ae=!!i.specularColorMap,je=!!i.specularIntensityMap,Me=ye&&!!i.transmissionMap,Ne=ye&&!!i.thicknessMap,Pe=!!i.gradientMap,Fe=!!i.alphaMap,P=i.alphaTest>0,Ie=!!i.alphaHash,Le=!!i.extensions,Re=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Re=e.toneMapping);let F=ie?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,ze={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:ne,batchingColor:ne&&m._colorsTexture!==null,instancing:te,instancingColor:te&&m.instanceColor!==null,instancingMorph:te&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Rt.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:j,matcap:re,envMap:M,envMapMode:M&&b.mapping,envMapPMREM:ie,envMapMaxLod:ie?F.length-1:null,envMapSize:ie?F[0].width:null,aoMap:ae,lightMap:oe,bumpMap:se,normalMap:ce,displacementMap:le,emissiveMap:ue,normalMapObjectSpace:ce&&i.normalMapType===1,normalMapTangentSpace:ce&&i.normalMapType===0,packedNormalMap:ce&&i.normalMapType===0&&Yc(i.normalMap.format),metalnessMap:N,roughnessMap:de,anisotropy:fe,anisotropyMap:be,clearcoat:pe,clearcoatMap:xe,clearcoatNormalMap:Se,clearcoatRoughnessMap:Ce,diffuseRoughness:me,diffuseRoughnessMap:we,dispersion:he,retroreflection:ge,iridescence:_e,iridescenceMap:Te,iridescenceThicknessMap:Ee,sheen:ve,sheenColorMap:De,sheenRoughnessMap:Oe,specularMap:ke,specularColorMap:Ae,specularIntensityMap:je,transmission:ye,transmissionMap:Me,thicknessMap:Ne,gradientMap:Pe,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Fe,alphaTest:P,alphaHash:Ie,combine:i.combine,mapUv:j&&p(i.map.channel),aoMapUv:ae&&p(i.aoMap.channel),lightMapUv:oe&&p(i.lightMap.channel),bumpMapUv:se&&p(i.bumpMap.channel),normalMapUv:ce&&p(i.normalMap.channel),displacementMapUv:le&&p(i.displacementMap.channel),emissiveMapUv:ue&&p(i.emissiveMap.channel),metalnessMapUv:N&&p(i.metalnessMap.channel),roughnessMapUv:de&&p(i.roughnessMap.channel),anisotropyMapUv:be&&p(i.anisotropyMap.channel),clearcoatMapUv:xe&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:Se&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ce&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:we&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:Te&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Ee&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:De&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:Oe&&p(i.sheenRoughnessMap.channel),specularMapUv:ke&&p(i.specularMap.channel),specularColorMapUv:Ae&&p(i.specularColorMap.channel),specularIntensityMapUv:je&&p(i.specularIntensityMap.channel),transmissionMapUv:Me&&p(i.transmissionMap.channel),thicknessMapUv:Ne&&p(i.thicknessMap.channel),alphaMapUv:Fe&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(ce||fe),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(j||Fe),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&ce===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ee,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Re,decodeVideoTexture:j&&i.map.isVideoTexture===!0&&Rt.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ue&&i.emissiveMap.isVideoTexture===!0&&Rt.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Le&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Le&&i.extensions.multiDraw===!0||ne)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return ze.vertexUv1s=c.has(1),ze.vertexUv2s=c.has(2),ze.vertexUv3s=c.has(3),c.clear(),ze}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=wo[t];n=aa.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new Gc(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function Zc(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Qc(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function $c(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function el(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Qc),r.length>1&&r.sort(t||$c),i.length>1&&i.sort(t||$c)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function tl(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new el,e.set(t,[i])):n>=r.length?(i=new el,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function nl(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new H,color:new In};break;case`SpotLight`:n={position:new H,direction:new H,color:new In,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new H,color:new In,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new H,skyColor:new In,groundColor:new In};break;case`RectAreaLight`:n={color:new In,position:new H,halfWidth:new H,halfHeight:new H}}return e[t.id]=n,n}}}function rl(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new V};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new V};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new V,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var il=0;function al(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function ol(e){let t=new nl,n=rl(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new H);let i=new H,a=new en,o=new en;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(al);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=W.LTC_FLOAT_1,r.rectAreaLTC2=W.LTC_FLOAT_2):(r.rectAreaLTC1=W.LTC_HALF_1,r.rectAreaLTC2=W.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=il++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function sl(e){let t=new ol(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function cl(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new sl(e),t.set(n,[a])):r>=i.length?(a=new sl(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var ll=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ul=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,dl=[new H(1,0,0),new H(-1,0,0),new H(0,1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1)],fl=[new H(0,-1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1),new H(0,-1,0),new H(0,-1,0)],pl=new en,ml=new H,hl=new H;function gl(e,t,n){let r=new ki,i=new V,o=new V,s=new Yt,l=new da,u=new fa,d={},f=n.maxTextureSize,p={0:1,1:0,2:2},m=new ca({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new V},radius:{value:4}},vertexShader:ll,fragmentShader:ul}),h=m.clone();h.defines.HORIZONTAL_PASS=1;let y=new Mr;y.setAttribute(`position`,new _r(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new Si(y,m),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let S=this.type;this.render=function(t,n,l){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||t.length===0)return;this.type===2&&(R(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let u=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),m=e.state;m.setBlending(0),m.buffers.depth.getReversed()===!0?m.buffers.color.setClear(0,0,0,0):m.buffers.color.setClear(1,1,1,1),m.buffers.depth.setTest(!0),m.setScissorTest(!1);let h=S!==this.type;h&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let u=0,d=t.length;u<d;u++){let d=t[u],p=d.shadow;if(p===void 0){R(`WebGLShadowMap:`,d,`has no shadow.`);continue}if(p.autoUpdate===!1&&p.needsUpdate===!1)continue;i.copy(p.mapSize);let y=p.getFrameExtents();i.multiply(y),o.copy(p.mapSize),(i.x>f||i.y>f)&&(i.x>f&&(o.x=Math.floor(f/y.x),i.x=o.x*y.x,p.mapSize.x=o.x),i.y>f&&(o.y=Math.floor(f/y.y),i.y=o.y*y.y,p.mapSize.y=o.y));let b=e.state.buffers.depth.getReversed();if(p.camera._reversedDepth=b,p.map===null||h===!0){if(p.map!==null&&(p.map.depthTexture!==null&&(p.map.depthTexture.dispose(),p.map.depthTexture=null),p.map.dispose()),this.type===3){if(d.isPointLight){R(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}p.map=new Zt(i.x,i.y,{format:ee,type:v,minFilter:c,magFilter:c,generateMipmaps:!1}),p.map.texture.name=d.name+`.shadowMap`,p.map.depthTexture=new Wi(i.x,i.y,_),p.map.depthTexture.name=d.name+`.shadowMapDepth`,p.map.depthTexture.format=D,p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=a,p.map.depthTexture.magFilter=a}else d.isPointLight?(p.map=new No(i.x),p.map.depthTexture=new Gi(i.x,g)):(p.map=new Zt(i.x,i.y),p.map.depthTexture=new Wi(i.x,i.y,g)),p.map.depthTexture.name=d.name+`.shadowMap`,p.map.depthTexture.format=D,this.type===1?(p.map.depthTexture.compareFunction=b?518:515,p.map.depthTexture.minFilter=c,p.map.depthTexture.magFilter=c):(p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=a,p.map.depthTexture.magFilter=a);p.camera.updateProjectionMatrix()}p.map.isWebGLCubeRenderTarget!==!0&&(p.map.width!==i.x||p.map.height!==i.y)&&p.map.setSize(i.x,i.y);let x=p.map.isWebGLCubeRenderTarget?6:p.getViewportCount();d.isPointLight!==!0&&p.updateMatrices(d,l);let S=p.camera.layers.mask&4294967294?p.camera.layers:l.layers;for(let t=0;t<x;t++){let i=p.getCamera(t);if(d.isPointLight){let e=p.camera,n=p.matrix,r=d.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),ml.setFromMatrixPosition(d.matrixWorld),e.position.copy(ml),hl.copy(e.position),hl.add(dl[t]),e.up.copy(fl[t]),e.lookAt(hl),e.updateMatrixWorld(),n.makeTranslation(-ml.x,-ml.y,-ml.z),pl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),p._frustum.setFromProjectionMatrix(pl,e.coordinateSystem,e.reversedDepth)}if(p.map.isWebGLCubeRenderTarget)e.setRenderTarget(p.map,t),e.clear();else{t===0&&(e.setRenderTarget(p.map),e.clear());let n=p.getViewport(t);s.set(o.x*n.x,o.y*n.y,o.x*n.z,o.y*n.w),m.viewport(s)}r=p.getFrustum(t),T(n,l,i,d,S,this.type)}p.isPointLightShadow!==!0&&this.type===3&&C(p,l),p.needsUpdate=!1}S=this.type,x.needsUpdate=!1,e.setRenderTarget(u,d,p)};function C(n,r){let a=t.update(b);m.defines.VSM_SAMPLES!==n.blurSamples&&(m.defines.VSM_SAMPLES=n.blurSamples,h.defines.VSM_SAMPLES=n.blurSamples,m.needsUpdate=!0,h.needsUpdate=!0),n.mapPass===null?n.mapPass=new Zt(i.x,i.y,{format:ee,type:v}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),m.uniforms.shadow_pass.value=n.map.depthTexture,m.uniforms.resolution.value.set(n.map.width,n.map.height),m.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,m,b,null),h.uniforms.shadow_pass.value=n.mapPass.texture,h.uniforms.resolution.value.set(n.map.width,n.map.height),h.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,h,b,null)}function w(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?u:l,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=d[e];r===void 0&&(r={},d[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,E)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?p[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function T(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=w(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=w(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)T(l[e],i,a,o,s,c)}function E(e){e.target.removeEventListener(`dispose`,E);for(let t in d){let n=d[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function _l(e,t){function n(){let t=!1,n=new Yt,r=null,i=new Yt(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?N(e.DEPTH_TEST):de(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=nt[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?N(e.STENCIL_TEST):de(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new In(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,ee=null,te=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),ne=!1,j=0,re=e.getParameter(e.VERSION);re.indexOf(`WebGL`)===-1?re.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(re)[1]),ne=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(re)[1]),ne=j>=1);let M=null,ie={},ae=e.getParameter(e.SCISSOR_BOX),oe=e.getParameter(e.VIEWPORT),se=new Yt().fromArray(ae),ce=new Yt().fromArray(oe);function le(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ue={};ue[e.TEXTURE_2D]=le(e.TEXTURE_2D,e.TEXTURE_2D,1),ue[e.TEXTURE_CUBE_MAP]=le(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ue[e.TEXTURE_2D_ARRAY]=le(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ue[e.TEXTURE_3D]=le(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),N(e.DEPTH_TEST),o.setFunc(3),ye(!1),be(1),N(e.CULL_FACE),_e(0);function N(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function de(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function fe(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function pe(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function me(t){return h!==t&&(e.useProgram(t),h=t,!0)}let he={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};he[103]=e.MIN,he[104]=e.MAX;let ge={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function _e(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(de(e.BLEND),g=!1);else if(g===!1&&(N(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:z(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:z(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:z(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:z(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(he[n],he[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(ge[r],ge[i],ge[o],ge[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function ve(t,n){t.side===2?de(e.CULL_FACE):N(e.CULL_FACE);let r=t.side===1;n&&(r=!r),ye(r),t.blending===1&&t.transparent===!1?_e(0):_e(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),Se(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?N(e.SAMPLE_ALPHA_TO_COVERAGE):de(e.SAMPLE_ALPHA_TO_COVERAGE)}function ye(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function be(t){t===0?de(e.CULL_FACE):(N(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function xe(t){t!==k&&(ne&&e.lineWidth(t),k=t)}function Se(t,n,r){t?(N(e.POLYGON_OFFSET_FILL),(A!==n||ee!==r)&&(A=n,ee=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):de(e.POLYGON_OFFSET_FILL)}function Ce(t){t?N(e.SCISSOR_TEST):de(e.SCISSOR_TEST)}function we(t){t===void 0&&(t=e.TEXTURE0+te-1),M!==t&&(e.activeTexture(t),M=t)}function Te(t,n,r){r===void 0&&(r=M===null?e.TEXTURE0+te-1:M);let i=ie[r];i===void 0&&(i={type:void 0,texture:void 0},ie[r]=i),(i.type!==t||i.texture!==n)&&(M!==r&&(e.activeTexture(r),M=r),e.bindTexture(t,n||ue[t]),i.type=t,i.texture=n)}function Ee(){let t=ie[M];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function De(){try{e.compressedTexImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}}function Oe(){try{e.compressedTexImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}}function ke(){try{e.texSubImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}}function Ae(){try{e.texSubImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}}function je(){try{e.compressedTexSubImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}}function Me(){try{e.compressedTexSubImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}}function Ne(){try{e.texStorage2D(...arguments)}catch(e){z(`WebGLState:`,e)}}function Pe(){try{e.texStorage3D(...arguments)}catch(e){z(`WebGLState:`,e)}}function Fe(){try{e.texImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}}function P(){try{e.texImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}}function Ie(t){return d[t]===void 0?e.getParameter(t):d[t]}function Le(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Re(t){se.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),se.copy(t))}function F(t){ce.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ce.copy(t))}function ze(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function I(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function L(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},M=null,ie={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new In(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,ee=null,se.set(0,0,e.canvas.width,e.canvas.height),ce.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:N,disable:de,bindFramebuffer:fe,drawBuffers:pe,useProgram:me,setBlending:_e,setMaterial:ve,setFlipSided:ye,setCullFace:be,setLineWidth:xe,setPolygonOffset:Se,setScissorTest:Ce,activeTexture:we,bindTexture:Te,unbindTexture:Ee,compressedTexImage2D:De,compressedTexImage3D:Oe,texImage2D:Fe,texImage3D:P,pixelStorei:Le,getParameter:Ie,updateUBOMapping:ze,uniformBlockBinding:I,texStorage2D:Ne,texStorage3D:Pe,texSubImage2D:ke,texSubImage3D:Ae,compressedTexSubImage2D:je,compressedTexSubImage3D:Me,scissor:Re,viewport:F,reset:L}}function vl(e,t,d,f,p,m,h){let g=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,_=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),v=new V,y=new WeakMap,b=new Set,x,S=new WeakMap,C=new Set,w=new FinalizationRegistry(e=>C.delete(e)),T=!1;try{T=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function E(e,t){return T?new OffscreenCanvas(e,t):Ye(`canvas`)}function D(e,t,n){let r=1,i=L(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);x===void 0&&(x=E(n,a));let o=t?E(n,a):x;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),R(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&R(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function k(e){return e.generateMipmaps}function A(t){e.generateMipmap(t)}function ee(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function te(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];R(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||R(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?He:Rt.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function ne(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,R(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function j(e,t){return k(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function re(e){let t=new WeakRef(e);f.get(e).__ref=t,C.add(t),w.register(e,t,t)}function M(e){let t=f.get(e).__ref;t!==void 0&&(C.delete(t),w.unregister(t))}function ie(e){oe(e.target)}function ae(e){se(e.target)}function oe(e){e.removeEventListener(`dispose`,ie),M(e),le(e),e.isVideoTexture&&y.delete(e),e.isHTMLTexture&&b.delete(e)}function se(e){e.removeEventListener(`dispose`,ae),M(e),N(e)}function ce(){for(let e of C){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?se(t):oe(t))}C.clear(),b.clear()}function le(e){let t=f.get(e);if(t.__webglInit===void 0)return;let n=e.source,r=S.get(n);if(r){let i=r[t.__cacheKey];i.usedTimes--,i.usedTimes===0&&ue(e),Object.keys(r).length===0&&S.delete(n)}f.remove(e)}function ue(t){let n=f.get(t);e.deleteTexture(n.__webglTexture);let r=t.source,i=S.get(r);delete i[n.__cacheKey],h.memory.textures--}function N(t){let n=f.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let r=t.depthTexture;if(r&&r.renderTarget===t&&oe(r),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=f.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),h.memory.textures--),f.remove(i[t])}f.remove(t)}let de=0;function fe(){de=0}function pe(){return de}function me(e){de=e}function he(){let e=de;return e>=p.maxTextures&&R(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+p.maxTextures),de+=1,e}function ge(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function _e(t,n){let r=f.get(t);if(t.isVideoTexture&&ze(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&r.__version!==t.version){let e=t.image;if(e===null)R(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)R(`WebGLRenderer: Texture marked for update but image is incomplete`);else{Oe(r,t,n);return}}else t.isExternalTexture&&(r.__webglTexture=t.sourceTexture?t.sourceTexture:null);d.bindTexture(e.TEXTURE_2D,r.__webglTexture,e.TEXTURE0+n)}function ve(t,n){let r=f.get(t);t.isRenderTargetTexture===!1&&t.version>0&&r.__version!==t.version?Oe(r,t,n):(t.isExternalTexture&&(r.__webglTexture=t.sourceTexture?t.sourceTexture:null),d.bindTexture(e.TEXTURE_2D_ARRAY,r.__webglTexture,e.TEXTURE0+n))}function ye(t,n){let r=f.get(t);t.isRenderTargetTexture===!1&&t.version>0&&r.__version!==t.version?Oe(r,t,n):d.bindTexture(e.TEXTURE_3D,r.__webglTexture,e.TEXTURE0+n)}function be(t,n){let r=f.get(t);t.version>0&&r.__version!==t.version?ke(r,t,n):d.bindTexture(e.TEXTURE_CUBE_MAP,r.__webglTexture,e.TEXTURE0+n)}let xe={[n]:e.REPEAT,[r]:e.CLAMP_TO_EDGE,[i]:e.MIRRORED_REPEAT},Se={[a]:e.NEAREST,[o]:e.NEAREST_MIPMAP_NEAREST,[s]:e.NEAREST_MIPMAP_LINEAR,[c]:e.LINEAR,[l]:e.LINEAR_MIPMAP_NEAREST,[u]:e.LINEAR_MIPMAP_LINEAR},Ce={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function we(n,r){if(r.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(r.magFilter===1006||r.magFilter===1007||r.magFilter===1005||r.magFilter===1008||r.minFilter===1006||r.minFilter===1007||r.minFilter===1005||r.minFilter===1008)&&R(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,xe[r.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,xe[r.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,xe[r.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,Se[r.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,Se[r.minFilter]),r.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,Ce[r.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(r.magFilter===1003||r.minFilter!==1005&&r.minFilter!==1008||r.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(r.anisotropy>1||f.get(r).__currentAnisotropy){let i=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,i.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(r.anisotropy,p.getMaxAnisotropy())),f.get(r).__currentAnisotropy=r.anisotropy}}}function Te(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,ie),re(n));let i=n.source,a=S.get(i);a===void 0&&(a={},S.set(i,a));let o=ge(n);if(o!==t.__cacheKey){a[o]===void 0&&(a[o]={texture:e.createTexture(),usedTimes:0},h.memory.textures++,r=!0),a[o].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&ue(n)),t.__cacheKey=o,t.__webglTexture=a[o].texture}return r}function Ee(e,t,n){return Math.floor(Math.floor(e/n)/t)}function De(t,n,r,i){let a=t.updateRanges;if(a.length===0)d.texSubImage2D(e.TEXTURE_2D,0,0,0,n.width,n.height,r,i,n.data);else{a.sort((e,t)=>e.start-t.start);let o=0;for(let e=1;e<a.length;e++){let t=a[o],r=a[e],i=t.start+t.count,s=Ee(r.start,n.width,4),c=Ee(t.start,n.width,4);r.start<=i+1&&s===c&&Ee(r.start+r.count-1,n.width,4)===s?t.count=Math.max(t.count,r.start+r.count-t.start):(++o,a[o]=r)}a.length=o+1;let s=d.getParameter(e.UNPACK_ROW_LENGTH),c=d.getParameter(e.UNPACK_SKIP_PIXELS),l=d.getParameter(e.UNPACK_SKIP_ROWS);d.pixelStorei(e.UNPACK_ROW_LENGTH,n.width);for(let t=0,o=a.length;t<o;t++){let o=a[t],s=Math.floor(o.start/4),c=Math.ceil(o.count/4),l=s%n.width,u=Math.floor(s/n.width),f=c;d.pixelStorei(e.UNPACK_SKIP_PIXELS,l),d.pixelStorei(e.UNPACK_SKIP_ROWS,u),d.texSubImage2D(e.TEXTURE_2D,0,l,u,f,1,r,i,n.data)}t.clearUpdateRanges(),d.pixelStorei(e.UNPACK_ROW_LENGTH,s),d.pixelStorei(e.UNPACK_SKIP_PIXELS,c),d.pixelStorei(e.UNPACK_SKIP_ROWS,l)}}function Oe(t,n,r){let i=e.TEXTURE_2D;(n.isDataArrayTexture||n.isCompressedArrayTexture)&&(i=e.TEXTURE_2D_ARRAY),n.isData3DTexture&&(i=e.TEXTURE_3D);let a=Te(t,n),o=n.source;d.bindTexture(i,t.__webglTexture,e.TEXTURE0+r);let s=f.get(o);if(o.version!==s.__version||a===!0){if(d.activeTexture(e.TEXTURE0+r),!(typeof ImageBitmap<`u`&&n.image instanceof ImageBitmap)){let t=Rt.getPrimaries(Rt.workingColorSpace),r=n.colorSpace===``?null:Rt.getPrimaries(n.colorSpace),i=n.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;d.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,n.flipY),d.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),d.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}d.pixelStorei(e.UNPACK_ALIGNMENT,n.unpackAlignment);let t=D(n.image,!1,p.maxTextureSize);t=I(n,t);let c=m.convert(n.format,n.colorSpace),l=m.convert(n.type),u=te(n.internalFormat,c,l,n.normalized,n.colorSpace,n.isVideoTexture);we(i,n);let f,h=n.mipmaps,g=n.isVideoTexture!==!0,_=s.__version===void 0||a===!0,v=o.dataReady,y=j(n,t);if(n.isDepthTexture)u=ne(n.format===O,n.type),_&&(g?d.texStorage2D(e.TEXTURE_2D,1,u,t.width,t.height):d.texImage2D(e.TEXTURE_2D,0,u,t.width,t.height,0,c,l,null));else if(n.isDataTexture){if(h.length>0){g&&_&&d.texStorage2D(e.TEXTURE_2D,y,u,h[0].width,h[0].height);for(let t=0,n=h.length;t<n;t++)f=h[t],g?v&&d.texSubImage2D(e.TEXTURE_2D,t,0,0,f.width,f.height,c,l,f.data):d.texImage2D(e.TEXTURE_2D,t,u,f.width,f.height,0,c,l,f.data);n.generateMipmaps=!1}else g?(_&&d.texStorage2D(e.TEXTURE_2D,y,u,t.width,t.height),v&&De(n,t,c,l)):d.texImage2D(e.TEXTURE_2D,0,u,t.width,t.height,0,c,l,t.data)}else if(n.isCompressedTexture){if(n.isCompressedArrayTexture){g&&_&&d.texStorage3D(e.TEXTURE_2D_ARRAY,y,u,h[0].width,h[0].height,t.depth);for(let r=0,i=h.length;r<i;r++)if(f=h[r],n.format!==1023){if(c!==null){if(g){if(v){if(n.layerUpdates.size>0){let t=yo(f.width,f.height,n.format,n.type);for(let i of n.layerUpdates){let n=f.data.subarray(i*t/f.data.BYTES_PER_ELEMENT,(i+1)*t/f.data.BYTES_PER_ELEMENT);d.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,r,0,0,i,f.width,f.height,1,c,n)}}else d.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,r,0,0,0,f.width,f.height,t.depth,c,f.data)}}else d.compressedTexImage3D(e.TEXTURE_2D_ARRAY,r,u,f.width,f.height,t.depth,0,f.data,0,0)}else R(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else g?v&&d.texSubImage3D(e.TEXTURE_2D_ARRAY,r,0,0,0,f.width,f.height,t.depth,c,l,f.data):d.texImage3D(e.TEXTURE_2D_ARRAY,r,u,f.width,f.height,t.depth,0,c,l,f.data);n.layerUpdates.size>0&&n.clearLayerUpdates()}else{g&&_&&d.texStorage2D(e.TEXTURE_2D,y,u,h[0].width,h[0].height);for(let t=0,r=h.length;t<r;t++)f=h[t],n.format===1023?g?v&&d.texSubImage2D(e.TEXTURE_2D,t,0,0,f.width,f.height,c,l,f.data):d.texImage2D(e.TEXTURE_2D,t,u,f.width,f.height,0,c,l,f.data):c===null?R(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):g?v&&d.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,f.width,f.height,c,f.data):d.compressedTexImage2D(e.TEXTURE_2D,t,u,f.width,f.height,0,f.data)}}else if(n.isDataArrayTexture){if(g){if(_&&d.texStorage3D(e.TEXTURE_2D_ARRAY,y,u,t.width,t.height,t.depth),v){if(n.layerUpdates.size>0){let r=yo(t.width,t.height,n.format,n.type);for(let i of n.layerUpdates){let n=t.data.subarray(i*r/t.data.BYTES_PER_ELEMENT,(i+1)*r/t.data.BYTES_PER_ELEMENT);d.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,t.width,t.height,1,c,l,n)}n.clearLayerUpdates()}else d.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,c,l,t.data)}}else d.texImage3D(e.TEXTURE_2D_ARRAY,0,u,t.width,t.height,t.depth,0,c,l,t.data)}else if(n.isData3DTexture)g?(_&&d.texStorage3D(e.TEXTURE_3D,y,u,t.width,t.height,t.depth),v&&d.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,c,l,t.data)):d.texImage3D(e.TEXTURE_3D,0,u,t.width,t.height,t.depth,0,c,l,t.data);else if(n.isFramebufferTexture){if(_){if(g)d.texStorage2D(e.TEXTURE_2D,y,u,t.width,t.height);else{let n=t.width,r=t.height;for(let t=0;t<y;t++)d.texImage2D(e.TEXTURE_2D,t,u,n,r,0,c,l,null),n>>=1,r>>=1}}}else if(n.isHTMLTexture){if(`texElementImage2D`in e){let r=e.canvas;if(r.hasAttribute(`layoutsubtree`)||r.setAttribute(`layoutsubtree`,`true`),t.parentNode!==r){r.appendChild(t),b.add(n),r.onpaint=e=>{let t=e.changedElements;for(let e of b)t.includes(e.image)&&(e.needsUpdate=!0)},r.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(h.length>0){if(g&&_){let t=L(h[0]);d.texStorage2D(e.TEXTURE_2D,y,u,t.width,t.height)}for(let t=0,n=h.length;t<n;t++)f=h[t],g?v&&d.texSubImage2D(e.TEXTURE_2D,t,0,0,c,l,f):d.texImage2D(e.TEXTURE_2D,t,u,c,l,f);n.generateMipmaps=!1}else if(g){if(_){let n=L(t);d.texStorage2D(e.TEXTURE_2D,y,u,n.width,n.height)}v&&d.texSubImage2D(e.TEXTURE_2D,0,0,0,c,l,t)}else d.texImage2D(e.TEXTURE_2D,0,u,c,l,t);k(n)&&n.mipmapsAutoUpdate===!0&&A(i),s.__version=o.version,n.onUpdate&&n.onUpdate(n)}t.__version=n.version}function ke(t,n,r){if(n.image.length!==6)return;let i=Te(t,n),a=n.source;d.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+r);let o=f.get(a);if(a.version!==o.__version||i===!0){d.activeTexture(e.TEXTURE0+r);let t=Rt.getPrimaries(Rt.workingColorSpace),s=n.colorSpace===``?null:Rt.getPrimaries(n.colorSpace),c=n.colorSpace===``||t===s?e.NONE:e.BROWSER_DEFAULT_WEBGL;d.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,n.flipY),d.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),d.pixelStorei(e.UNPACK_ALIGNMENT,n.unpackAlignment),d.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,c);let l=n.isCompressedTexture||n.image[0].isCompressedTexture,u=n.image[0]&&n.image[0].isDataTexture,f=[];for(let e=0;e<6;e++)!l&&!u?f[e]=D(n.image[e],!0,p.maxCubemapSize):f[e]=u?n.image[e].image:n.image[e],f[e]=I(n,f[e]);let h=f[0],g=m.convert(n.format,n.colorSpace),_=m.convert(n.type),v=te(n.internalFormat,g,_,n.normalized,n.colorSpace),y=n.isVideoTexture!==!0,b=o.__version===void 0||i===!0,x=a.dataReady,S=j(n,h);we(e.TEXTURE_CUBE_MAP,n);let C;if(n.isDepthTexture){if(v=ne(n.format===O,n.type),b){if(y)d.texStorage2D(e.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let t=0;t<6;t++)d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,h.width,h.height,0,g,_,null)}}else if(l){y&&b&&d.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let t=0;t<6;t++){C=f[t].mipmaps;for(let r=0;r<C.length;r++){let i=C[r];n.format===1023?y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,g,_,i.data):g===null?R(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&d.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):d.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,i.data)}}}else{if(C=n.mipmaps,y&&b){C.length>0&&S++;let t=L(f[0]);d.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,t.width,t.height)}for(let t=0;t<6;t++)if(u){y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,f[t].width,f[t].height,g,_,f[t].data):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,f[t].width,f[t].height,0,g,_,f[t].data);for(let n=0;n<C.length;n++){let r=C[n].image[t].image;y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,0,0,r.width,r.height,g,_,r.data):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,v,r.width,r.height,0,g,_,r.data)}}else{y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,f[t]):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,f[t]);for(let n=0;n<C.length;n++){let r=C[n];y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,0,0,g,_,r.image[t]):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,v,g,_,r.image[t])}}}k(n)&&n.mipmapsAutoUpdate===!0&&A(e.TEXTURE_CUBE_MAP),o.__version=a.version,n.onUpdate&&n.onUpdate(n)}t.__version=n.version}function Ae(t,n,r,i,a,o){let s=m.convert(r.format,r.colorSpace),c=m.convert(r.type),l=te(r.internalFormat,s,c,r.normalized,r.colorSpace),u=f.get(n),p=f.get(r);if(p.__renderTarget=n,!u.__hasExternalTextures){let t=Math.max(1,n.width>>o),r=Math.max(1,n.height>>o);a===e.TEXTURE_3D||a===e.TEXTURE_2D_ARRAY?d.texImage3D(a,o,l,t,r,n.depth,0,s,c,null):d.texImage2D(a,o,l,t,r,0,s,c,null)}d.bindFramebuffer(e.FRAMEBUFFER,t),F(n)?g.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,i,a,p.__webglTexture,0,Re(n)):(a===e.TEXTURE_2D||a>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&a<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,i,a,p.__webglTexture,o),d.bindFramebuffer(e.FRAMEBUFFER,null)}function je(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=ne(n.stencilBuffer,a),s=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;F(n)?g.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Re(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Re(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,s,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let a=t[i],o=m.convert(a.format,a.colorSpace),s=m.convert(a.type),c=te(a.internalFormat,o,s,a.normalized,a.colorSpace);F(n)?g.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Re(n),c,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Re(n),c,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,c,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Me(t,n,r){let i=n.isWebGLCubeRenderTarget===!0;if(d.bindFramebuffer(e.FRAMEBUFFER,t),!(n.depthTexture&&n.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let a=f.get(n.depthTexture);a.__renderTarget=n;let o=i?n.depthTexture.image[0]:n.depthTexture.image;a.__webglTexture&&o.width===n.width&&o.height===n.height||(o.width=n.width,o.height=n.height,n.depthTexture.needsUpdate=!0),i?be(n.depthTexture,0):_e(n.depthTexture,0);let s=a.__webglTexture,c=Re(n),l=i?e.TEXTURE_CUBE_MAP_POSITIVE_X+r:e.TEXTURE_2D,u=n.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(n.depthTexture.format===1026)F(n)?g.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,u,l,s,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,u,l,s,0);else if(n.depthTexture.format===1027)F(n)?g.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,u,l,s,0,c):e.framebufferTexture2D(e.FRAMEBUFFER,u,l,s,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function Ne(t){let n=f.get(t),r=t.isWebGLCubeRenderTarget===!0;if(n.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(n.__depthDisposeCallback&&n.__depthDisposeCallback(),e){let t=()=>{delete n.__boundDepthTexture,delete n.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),n.__depthDisposeCallback=t}n.__boundDepthTexture=e}if(t.depthTexture&&!n.__autoAllocateDepthBuffer){if(r)for(let e=0;e<6;e++)Me(n.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?Me(n.__webglFramebuffer[0],t,0):Me(n.__webglFramebuffer,t,0)}else if(r){n.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(d.bindFramebuffer(e.FRAMEBUFFER,n.__webglFramebuffer[r]),n.__webglDepthbuffer[r]===void 0)n.__webglDepthbuffer[r]=e.createRenderbuffer(),je(n.__webglDepthbuffer[r],t,!1);else{let i=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=n.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,i,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?d.bindFramebuffer(e.FRAMEBUFFER,n.__webglFramebuffer[0]):d.bindFramebuffer(e.FRAMEBUFFER,n.__webglFramebuffer),n.__webglDepthbuffer===void 0)n.__webglDepthbuffer=e.createRenderbuffer(),je(n.__webglDepthbuffer,t,!1);else{let r=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,i=n.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,i),e.framebufferRenderbuffer(e.FRAMEBUFFER,r,e.RENDERBUFFER,i)}d.bindFramebuffer(e.FRAMEBUFFER,null)}function Pe(t,n,r){let i=f.get(t);n!==void 0&&Ae(i.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),r!==void 0&&Ne(t)}function Fe(t){let n=t.texture,r=f.get(t),i=f.get(n);t.addEventListener(`dispose`,ae),re(t);let a=t.textures,o=t.isWebGLCubeRenderTarget===!0,s=a.length>1;if(s||(i.__webglTexture===void 0&&(i.__webglTexture=e.createTexture()),i.__version=n.version,h.memory.textures++),o){r.__webglFramebuffer=[];for(let t=0;t<6;t++)if(n.mipmaps.length>0){r.__webglFramebuffer[t]=[];for(let i=0;i<n.mipmaps.length;i++)r.__webglFramebuffer[t][i]=e.createFramebuffer()}else r.__webglFramebuffer[t]=e.createFramebuffer()}else{if(n.mipmaps.length>0){r.__webglFramebuffer=[];for(let t=0;t<n.mipmaps.length;t++)r.__webglFramebuffer[t]=e.createFramebuffer()}else r.__webglFramebuffer=e.createFramebuffer();if(s)for(let t=0,n=a.length;t<n;t++){let n=f.get(a[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),h.memory.textures++)}if(t.samples>0&&F(t)===!1){r.__webglMultisampledFramebuffer=e.createFramebuffer(),r.__webglColorRenderbuffer=[],d.bindFramebuffer(e.FRAMEBUFFER,r.__webglMultisampledFramebuffer);for(let n=0;n<a.length;n++){let i=a[n];r.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,r.__webglColorRenderbuffer[n]);let o=m.convert(i.format,i.colorSpace),s=m.convert(i.type),c=te(i.internalFormat,o,s,i.normalized,i.colorSpace,t.isXRRenderTarget===!0),l=Re(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,l,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,r.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(r.__webglDepthRenderbuffer=e.createRenderbuffer(),je(r.__webglDepthRenderbuffer,t,!0)),d.bindFramebuffer(e.FRAMEBUFFER,null)}}if(o){d.bindTexture(e.TEXTURE_CUBE_MAP,i.__webglTexture),we(e.TEXTURE_CUBE_MAP,n);for(let i=0;i<6;i++)if(n.mipmaps.length>0)for(let a=0;a<n.mipmaps.length;a++)Ae(r.__webglFramebuffer[i][a],t,n,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+i,a);else Ae(r.__webglFramebuffer[i],t,n,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+i,0);k(n)?A(e.TEXTURE_CUBE_MAP):n.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,n.mipmaps.length-1),d.unbindTexture()}else if(s){for(let n=0,i=a.length;n<i;n++){let i=a[n],o=f.get(i),s=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(s=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),d.bindTexture(s,o.__webglTexture),we(s,i),Ae(r.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0+n,s,0),k(i)&&A(s)}d.unbindTexture()}else{let a=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(a=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),d.bindTexture(a,i.__webglTexture),we(a,n),n.mipmaps.length>0)for(let i=0;i<n.mipmaps.length;i++)Ae(r.__webglFramebuffer[i],t,n,e.COLOR_ATTACHMENT0,a,i);else Ae(r.__webglFramebuffer,t,n,e.COLOR_ATTACHMENT0,a,0);k(n)?A(a):n.mipmaps.length>0&&e.texParameteri(a,e.TEXTURE_MAX_LEVEL,n.mipmaps.length-1),d.unbindTexture()}t.depthBuffer&&Ne(t)}function P(e){let t=e.textures;for(let n=0,r=t.length;n<r;n++){let r=t[n];if(k(r)&&r.mipmapsAutoUpdate===!0){let t=ee(e),n=f.get(r).__webglTexture;d.bindTexture(t,n),A(t),d.unbindTexture()}}}let Ie=[];function Le(t){if(t.samples>0){if(F(t)===!1){let n=t.textures,r=t.width,i=t.height,a=e.COLOR_BUFFER_BIT,o=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,s=f.get(t),c=n.length>1;if(c)for(let t=0;t<n.length;t++)d.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),d.bindFramebuffer(e.FRAMEBUFFER,s.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);d.bindFramebuffer(e.READ_FRAMEBUFFER,s.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?d.bindFramebuffer(e.DRAW_FRAMEBUFFER,s.__webglFramebuffer[0]):d.bindFramebuffer(e.DRAW_FRAMEBUFFER,s.__webglFramebuffer);for(let l=0;l<n.length;l++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(a|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(a|=e.STENCIL_BUFFER_BIT)),c){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,s.__webglColorRenderbuffer[l]);let t=f.get(n[l]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,r,i,0,0,r,i,a,e.NEAREST),_===!0&&(Ie.length=0,Ie.push(e.COLOR_ATTACHMENT0+l),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&Ie.push(o),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,Ie))}if(d.bindFramebuffer(e.READ_FRAMEBUFFER,null),d.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),c)for(let t=0;t<n.length;t++){d.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,s.__webglColorRenderbuffer[t]);let r=f.get(n[t]).__webglTexture;d.bindFramebuffer(e.FRAMEBUFFER,s.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,r,0)}d.bindFramebuffer(e.DRAW_FRAMEBUFFER,s.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&_){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}}function Re(e){return Math.min(p.maxSamples,e.samples)}function F(e){let n=f.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function ze(e){let t=h.render.frame;y.get(e)!==t&&(y.set(e,t),e.update())}function I(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Rt.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&R(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):z(`WebGLTextures: Unsupported texture color space:`,n)),t}function L(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(v.width=e.naturalWidth||e.width,v.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(v.width=e.displayWidth,v.height=e.displayHeight):(v.width=e.width,v.height=e.height),v}this.allocateTextureUnit=he,this.resetTextureUnits=fe,this.getTextureUnits=pe,this.setTextureUnits=me,this.setTexture2D=_e,this.setTexture2DArray=ve,this.setTexture3D=ye,this.setTextureCube=be,this.rebindTextures=Pe,this.setupRenderTarget=Fe,this.updateRenderTargetMipmap=P,this.updateMultisampleRenderTarget=Le,this.setupDepthRenderbuffer=Ne,this.setupFrameBufferTexture=Ae,this.useMultisampledRTT=F,this.dispose=ce}function yl(e,t){function n(n,r=``){let i,a=Rt.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var bl=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,xl=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Sl=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Ki(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ca({vertexShader:bl,fragmentShader:xl,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Si(new Xi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Cl=class extends rt{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,f=null,p=null,m=null,h=typeof XRWebGLBinding<`u`,_=new Sl,v={},y=t.getContextAttributes(),b=null,S=null,C=[],w=[],T=new V,k=null,A=null,ee=new Ka;ee.viewport=new Yt;let te=new Ka;te.viewport=new Yt;let ne=[ee,te],j=new $a,re=null,M=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=C[e];return t===void 0&&(t=new jn,C[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=C[e];return t===void 0&&(t=new jn,C[e]=t),t.getGripSpace()},this.getHand=function(e){let t=C[e];return t===void 0&&(t=new jn,C[e]=t),t.getHandSpace()};function ie(e){let t=w.indexOf(e.inputSource);if(t===-1)return;let n=C[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ae(){r.removeEventListener(`select`,ie),r.removeEventListener(`selectstart`,ie),r.removeEventListener(`selectend`,ie),r.removeEventListener(`squeeze`,ie),r.removeEventListener(`squeezestart`,ie),r.removeEventListener(`squeezeend`,ie),r.removeEventListener(`end`,ae),r.removeEventListener(`inputsourceschange`,oe);for(let e=0;e<C.length;e++){let t=w[e];t!==null&&(w[e]=null,C[e].disconnect(t))}re=null,M=null,_.reset();for(let e in v)delete v[e];if(e.setRenderTarget(b),p=null,f=null,u=null,r=null,S=null,N.stop(),n.isPresenting=!1,e.setPixelRatio(k),e.setSize(T.width,T.height,!1),A!==null){let e=A.camera;e.fov=A.fov,e.zoom=A.zoom,e.updateProjectionMatrix(),A=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&R(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&R(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return f===null?p:f},this.getBinding=function(){return u===null&&h&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return m},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(b=e.getRenderTarget(),r.addEventListener(`select`,ie),r.addEventListener(`selectstart`,ie),r.addEventListener(`selectend`,ie),r.addEventListener(`squeeze`,ie),r.addEventListener(`squeezestart`,ie),r.addEventListener(`squeezeend`,ie),r.addEventListener(`end`,ae),r.addEventListener(`inputsourceschange`,oe),y.xrCompatible!==!0&&await t.makeXRCompatible(),k=e.getPixelRatio(),e.getSize(T),h&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;y.depth&&(o=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=y.stencil?O:D,a=y.stencil?x:g);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),f=u.createProjectionLayer(s),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),S=new Zt(f.textureWidth,f.textureHeight,{format:E,type:d,depthTexture:new Wi(f.textureWidth,f.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let n={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:i};p=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),S=new Zt(p.framebufferWidth,p.framebufferHeight,{format:E,type:d,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),N.setContext(r),N.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function oe(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=w.indexOf(n);r>=0&&(w[r]=null,C[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=w.indexOf(n);if(r===-1){for(let e=0;e<C.length;e++)if(e>=w.length){w.push(n),r=e;break}else if(w[e]===null){w[e]=n,r=e;break}if(r===-1)break}let i=C[r];i&&i.connect(n)}}function se(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;_.texture!==null&&(_.depthNear>0&&(t=_.depthNear),_.depthFar>0&&(n=_.depthFar)),j.near=te.near=ee.near=t,j.far=te.far=ee.far=n,(re!==j.near||M!==j.far)&&(r.updateRenderState({depthNear:j.near,depthFar:j.far}),re=j.near,M=j.far),j.layers.mask=e.layers.mask|6,ee.layers.mask=j.layers.mask&-5,te.layers.mask=j.layers.mask&-3;let i=e.parent,a=j.cameras;se(j,i);for(let e=0;e<a.length;e++)se(a[e],i);j.projectionMatrix.copy(ee.projectionMatrix),j.projectionMatrixInverse.copy(ee.projectionMatrixInverse),A===null&&e.isPerspectiveCamera&&(A={camera:e,fov:e.fov,zoom:e.zoom}),ce(e,j,i)};function ce(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=st*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return j},this.getFoveation=function(){if(f!==null||p!==null)return s},this.setFoveation=function(e){s=e,f!==null&&(f.fixedFoveation=e),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=e)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(j)},this.getCameraTexture=function(e){return v[e]};let le=null;function ue(t,i){if(l=i.getViewerPose(c||a),m=i,l!==null){let t=l.views;p!==null&&(e.setRenderTargetFramebuffer(S,p.framebuffer),e.setRenderTarget(S));let i=!1;t.length!==j.cameras.length&&(j.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(p!==null)a=p.getViewport(r);else{let t=u.getViewSubImage(f,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(S,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(S))}let o=ne[n];o===void 0&&(o=new Ka,o.layers.enable(n),o.viewport=new Yt,ne[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(j.matrix.copy(o.matrix),j.matrix.decompose(j.position,j.quaternion,j.scale)),i===!0&&j.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&h){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&_.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&h){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=v[n];e||(e=new Ki,v[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<C.length;e++){let t=w[e],n=C[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}le&&le(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),m=null}let N=new xo;N.setAnimationLoop(ue),this.setAnimationLoop=function(e){le=e},this.dispose=function(){}}},wl=new en,Tl=new U;Tl.set(-1,0,0,0,1,0,0,0,1);function El(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,ia(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(wl.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(Tl),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function Dl(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=o[e],r=h(t,s),i=n%16,a=i%r.boundary,l=i+a;n+=a,l!==0&&16-l<r.storage&&(n+=16-l),e===0&&(c=n),n+=r.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?R(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):R(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var Ol=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),kl=null;function Al(){return kl===null&&(kl=new Ti(Ol,16,16,ee,v),kl.name=`DFG_LUT`,kl.minFilter=c,kl.magFilter=c,kl.wrapS=r,kl.wrapT=r,kl.generateMipmaps=!1,kl.needsUpdate=!0),kl}var jl=class{constructor(e={}){let{canvas:t=Xe(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:p=!1,outputBufferType:h=d}=e;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);_=n.getContextAttributes().alpha}else _=a;let S=h,C=new Set([ne,te,A]),w=new Set([d,g,m,x,y,b]),T=new Uint32Array(4),E=new Int32Array(4),D={textures:[],min:[],max:[],resolution:[]},O=null,k=null,ee=[],j=[],re=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let M=this,ie=!1,ae=null,oe=null,se=null,ce=null;this._outputColorSpace=Be;let le=0,ue=0,N=null,de=-1,fe=null,pe=new Yt,me=new Yt,he=null,ge=new In(0),_e=0,ve=t.width,ye=t.height,be=1,xe=null,Se=null,Ce=new Yt(0,0,ve,ye),we=new Yt(0,0,ve,ye),Te=!1,Ee=new ki,De=new ji,Oe=!1,ke=!1,Ae=new en,je=new H,Me=new Yt,Ne={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Pe=!1;function Fe(){return N===null?be:1}let P=n;function Ie(e,n){return t.getContext(e,n)}let Le,Re,F,ze,I,L,Ve,He,Ue,We,Ge,qe,Je,Ye,Ze,$e,et,nt,rt,it,at,ot,st;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:f};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,lt,!1),t.addEventListener(`webglcontextrestored`,ut,!1),t.addEventListener(`webglcontextcreationerror`,dt,!1),P===null){let t=`webgl2`;if(P=Ie(t,e),P===null)throw Ie(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}ct()}catch(e){throw t.removeEventListener(`webglcontextlost`,lt,!1),t.removeEventListener(`webglcontextrestored`,ut,!1),t.removeEventListener(`webglcontextcreationerror`,dt,!1),z(`WebGLRenderer: `+e.message),e}function ct(){Le=new Zo(P),Le.init(),at=new yl(P,Le),Re=new jo(P,Le,e,at),F=new _l(P,Le),Re.reversedDepthBuffer&&p&&F.buffers.depth.setReversed(!0),oe=P.createFramebuffer(),se=P.createFramebuffer(),ce=P.createFramebuffer(),ze=new es(P),I=new Zc,L=new vl(P,Le,F,I,Re,at,ze),Ve=new Xo(M),He=new So(P),ot=new ko(P,He),Ue=new Qo(P,He,ze,ot),We=new ns(P,Ue,He,ot,ze),nt=new ts(P,Re,L),Ze=new Mo(I),Ge=new Xc(M,Ve,Le,Re,ot,Ze),qe=new El(M,I),Je=new tl,Ye=new cl(Le),et=new Oo(M,Ve,F,We,_,s),$e=new gl(M,We,Re),st=new Dl(P,ze,Re,F),rt=new Ao(P,Le,ze),it=new $o(P,Le,ze),ze.programs=Ge.programs,M.capabilities=Re,M.extensions=Le,M.properties=I,M.renderLists=Je,M.shadowMap=$e,M.state=F,M.info=ze}S!==1009&&(re=new is(S,t.width,t.height,o,r,i));let B=new Cl(M,P);this.xr=B,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){let e=Le.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Le.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return be},this.setPixelRatio=function(e){e!==void 0&&(be=e,this.setSize(ve,ye,!1))},this.getSize=function(e){return e.set(ve,ye)},this.setSize=function(e,n,r=!0){B.isPresenting?R(`WebGLRenderer: Can't change size while VR device is presenting.`):(ve=e,ye=n,t.width=Math.floor(e*be),t.height=Math.floor(n*be),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),re!==null&&re.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ve*be,ye*be).floor()},this.setDrawingBufferSize=function(e,n,r){ve=e,ye=n,be=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(S===1009)z(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){R(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}re.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(pe)},this.getViewport=function(e){return e.copy(Ce)},this.setViewport=function(e,t,n,r){e.isVector4?Ce.set(e.x,e.y,e.z,e.w):Ce.set(e,t,n,r),F.viewport(pe.copy(Ce).multiplyScalar(Fe()).round())},this.getScissor=function(e){return e.copy(we)},this.setScissor=function(e,t,n,r){e.isVector4?we.set(e.x,e.y,e.z,e.w):we.set(e,t,n,r),F.scissor(me.copy(we).multiplyScalar(Fe()).round())},this.getScissorTest=function(){return Te},this.setScissorTest=function(e){F.setScissorTest(Te=e)},this.setOpaqueSort=function(e){xe=e},this.setTransparentSort=function(e){Se=e},this.getClearColor=function(e){return e.copy(et.getClearColor())},this.setClearColor=function(){et.setClearColor(...arguments)},this.getClearAlpha=function(){return et.getClearAlpha()},this.setClearAlpha=function(){et.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=C.has(t)}if(e){let e=N.texture.type,t=w.has(e),n=et.getClearColor(),r=et.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(T[0]=i,T[1]=a,T[2]=o,T[3]=r,P.clearBufferuiv(P.COLOR,0,T)):(E[0]=i,E[1]=a,E[2]=o,E[3]=r,P.clearBufferiv(P.COLOR,0,E))}else r|=P.COLOR_BUFFER_BIT}t&&(r|=P.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&P.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),ae=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,lt,!1),t.removeEventListener(`webglcontextrestored`,ut,!1),t.removeEventListener(`webglcontextcreationerror`,dt,!1),et.dispose(),Je.dispose(),Ye.dispose(),L.dispose(),I.dispose(),Ve.dispose(),We.dispose(),Ue.dispose(),ot.dispose(),st.dispose(),Ge.dispose(),B.dispose(),B.removeEventListener(`sessionstart`,vt),B.removeEventListener(`sessionend`,yt),bt.stop()};function lt(e){e.preventDefault(),Qe(`WebGLRenderer: Context Lost.`),ie=!0}function ut(){Qe(`WebGLRenderer: Context Restored.`),ie=!1;let e=ze.autoReset,t=$e.enabled,n=$e.autoUpdate,r=$e.needsUpdate,i=$e.type;ct(),ze.autoReset=e,$e.enabled=t,$e.autoUpdate=n,$e.needsUpdate=r,$e.type=i}function dt(e){z(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function ft(e){let t=e.target;t.removeEventListener(`dispose`,ft),pt(t)}function pt(e){mt(e),I.remove(e)}function mt(e){let t=I.get(e).programs;t!==void 0&&(t.forEach(function(e){Ge.releaseProgram(e)}),e.isShaderMaterial&&Ge.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Ne);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=V(e,t,n,r,i);F.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Ue.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;ot.setup(i,r,s,n,c);let h,g=rt;if(c!==null&&(h=He.get(c),g=it,g.setIndex(h)),i.isMesh)r.wireframe===!0?(F.setLineWidth(r.wireframeLinewidth*Fe()),g.setMode(P.LINES)):g.setMode(P.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),F.setLineWidth(e*Fe()),i.isLineSegments?g.setMode(P.LINES):i.isLineLoop?g.setMode(P.LINE_LOOP):g.setMode(P.LINE_STRIP)}else i.isPoints?g.setMode(P.POINTS):i.isSprite&&g.setMode(P.TRIANGLES);if(i.isBatchedMesh){if(Le.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?He.get(c).bytesPerElement:1,o=I.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(P,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function ht(e,t,n,r){ae!==null&&e.isNodeMaterial&&ae.setObject(r,e),Oe===!0&&Ze.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Dt(e,t,r),e.side=0,e.needsUpdate=!0,Dt(e,t,r),e.side=2):Dt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),ae!==null&&ae.renderStart(e,t,n),k=Ye.get(n),k.init(t),j.push(k),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(k.pushLight(e),e.castShadow&&k.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(k.pushLight(e),e.castShadow&&k.pushShadow(e))}),k.setupLights(),ae!==null&&ae.updateLights(k.state.lightsArray),ke=this.localClippingEnabled,Oe=Ze.init(this.clippingPlanes,ke),Oe===!0&&Ze.setGlobalState(this.clippingPlanes,t),ae!==null&&$e.render(k.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];ht(o,n,t,e),r.add(o)}else ht(i,n,t,e),r.add(i)}}),k=j.pop(),ae!==null&&ae.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=I.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Le.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let gt=null;function _t(e){gt&&gt(e)}function vt(){bt.stop()}function yt(){bt.start()}let bt=new xo;bt.setAnimationLoop(_t),typeof self<`u`&&bt.setContext(self),this.setAnimationLoop=function(e){gt=e,B.setAnimationLoop(e),e===null?bt.stop():bt.start()},B.addEventListener(`sessionstart`,vt),B.addEventListener(`sessionend`,yt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){z(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(ie===!0)return;ae!==null&&ae.renderStart(e,t);let n=B.enabled===!0&&B.isPresenting===!0,r=re!==null&&(N===null||n)&&re.begin(M,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),B.enabled===!0&&B.isPresenting===!0&&(re===null||re.isCompositing()===!1)&&(B.cameraAutoUpdate===!0&&B.updateCamera(t),t=B.getCamera()),e.isScene===!0&&e.onBeforeRender(M,e,t,N),k=Ye.get(e,j.length),k.init(t),k.state.textureUnits=L.getTextureUnits(),j.push(k),Ae.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?De.setFromArrayCamera(t):Ee.setFromProjectionMatrix(Ae,Ke,t.reversedDepth),ke=this.localClippingEnabled,Oe=Ze.init(this.clippingPlanes,ke),O=Je.get(e,ee.length),O.init(),ee.push(O),this.info.render.frame++,B.enabled===!0&&B.isPresenting===!0){let e=M.xr.getDepthSensingMesh();e!==null&&xt(e,t,-1/0,M.sortObjects)}xt(e,t,0,M.sortObjects),O.finish(),ae!==null&&ae.updateLights(k.state.lightsArray),M.sortObjects===!0&&O.sort(xe,Se),Pe=B.enabled===!1||B.isPresenting===!1||B.hasDepthSensing()===!1,Pe&&et.addToRenderList(O,e),this.info.autoReset===!0&&this.info.reset(),Oe===!0&&Ze.beginShadows();let i=k.state.shadowsArray;if($e.render(i,e,t),Oe===!0&&Ze.endShadows(),(r&&re.hasRenderPass())===!1){let n=O.opaque,r=O.transmissive;if(k.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];Ct(n,r,e,a)}Pe&&et.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];St(O,e,n,n.viewport)}}else r.length>0&&Ct(n,r,e,t),Pe&&et.render(e),St(O,e,t)}N!==null&&ue===0&&(L.updateMultisampleRenderTarget(N),L.updateRenderTargetMipmap(N)),r&&re.end(M),e.isScene===!0&&e.onAfterRender(M,e,t),ot.resetDefaultState(),de=-1,fe=null,j.pop(),j.length>0?(k=j[j.length-1],L.setTextureUnits(k.state.textureUnits),Oe===!0&&Ze.setGlobalState(M.clippingPlanes,k.state.camera)):k=null,ee.pop(),O=ee.length>0?ee[ee.length-1]:null,ae!==null&&ae.renderEnd()};function xt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)k.pushLight(e),e.castShadow&&k.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?De:Ee;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&Me.setFromMatrixPosition(e.matrixWorld).applyMatrix4(Ae);let i=We.update(e),a=e.material;a.visible&&O.push(e,i,a,n,Me.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?De:Ee;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=We.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Me.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Me.copy(e.boundingSphere.center)),Me.applyMatrix4(e.matrixWorld).applyMatrix4(Ae)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&O.push(e,i,c,n,Me.z,s,t)}}else a.visible&&O.push(e,i,a,n,Me.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)xt(i[e],t,n,r)}function St(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;k.setupLightsView(n),Oe===!0&&Ze.setGlobalState(M.clippingPlanes,n),r&&F.viewport(pe.copy(r)),i.length>0&&wt(i,t,n),a.length>0&&wt(a,t,n),o.length>0&&wt(o,t,n),F.buffers.depth.setTest(!0),F.buffers.depth.setMask(!0),F.buffers.color.setMask(!0),F.setPolygonOffset(!1)}function Ct(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(k.state.transmissionRenderTarget[r.id]===void 0){let e=Le.has(`EXT_color_buffer_half_float`)||Le.has(`EXT_color_buffer_float`);k.state.transmissionRenderTarget[r.id]=new Zt(1,1,{generateMipmaps:!0,type:e?v:d,minFilter:u,samples:Math.max(4,Re.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Rt.workingColorSpace})}let a=k.state.transmissionRenderTarget[r.id],o=r.viewport||pe;a.setSize(o.z*M.transmissionResolutionScale,o.w*M.transmissionResolutionScale);let s=M.getRenderTarget(),c=M.getActiveCubeFace(),l=M.getActiveMipmapLevel();M.setRenderTarget(a),M.getClearColor(ge),_e=M.getClearAlpha(),_e<1&&M.setClearColor(16777215,.5),M.clear(),Pe&&et.render(n);let f=M.toneMapping;M.toneMapping=0;let p=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),k.setupLightsView(r),Oe===!0&&Ze.setGlobalState(M.clippingPlanes,r),wt(e,n,r),L.updateMultisampleRenderTarget(a),L.updateRenderTargetMipmap(a),Le.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Tt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(L.updateMultisampleRenderTarget(a),L.updateRenderTargetMipmap(a))}M.setRenderTarget(s,c,l),M.setClearColor(ge,_e),p!==void 0&&(r.viewport=p),M.toneMapping=f}function wt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Tt(o,t,n,s,l,c)}}function Tt(e,t,n,r,i,a){ae!==null&&i.isNodeMaterial&&ae.setObject(e,i),e.onBeforeRender(M,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(M,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,M.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,M.renderBufferDirect(n,t,r,i,e,a),i.side=2):M.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(M,t,n,r,i,a)}function Et(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function Dt(e,t,n){t.isScene!==!0&&(t=Ne);let r=I.get(e),i=k.state.lights,a=k.state.shadowsArray,o=i.state.version,s=Ge.getParameters(e,i.state,a,t,n,k.state.lightProbeGridArray),c=Ge.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Ve.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,ft),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return At(e,s),d}else s.uniforms=Ge.getUniforms(e),ae!==null&&e.isNodeMaterial&&ae.build(e,n,s),e.onBeforeCompile(s,M),d=Ge.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Ze.uniform),At(e,s),r.needsLights=Mt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=Et(k.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Ot(e,t,n,r,i){let a=I.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=Dt(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function kt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=pc.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function At(e,t){let n=I.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function V(e,t,n,r,i){t.isScene!==!0&&(t=Ne),L.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?M.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:Rt.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Ve.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=M.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=I.get(r),y=k.state.lights;if(Oe===!0&&(ke===!0||e!==fe)){let t=e===fe&&r.id===de;Ze.setState(r,e,t)}let b=!1,x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Ze.numPlanes||v.numIntersection!==Ze.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===Et(k.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(x=!0):b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;(b===!0||x===!0)&&(S=x===!0?Ot(r,t,i,s,h):Dt(r,t,i),ae&&r.isNodeMaterial&&ae.onUpdateProgram(r,S,v));let C=!1,w=!1,T=!1,E=S.getUniforms(),O=v.uniforms;if(F.useProgram(S.program)&&(C=!0,w=!0,T=!0),r.id!==de&&(de=r.id,w=!0),C||fe!==e){F.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(P,`projectionMatrix`,e.projectionMatrix),E.setValue(P,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(P,je.setFromMatrixPosition(e.matrixWorld)),Re.logarithmicDepthBuffer&&E.setValue(P,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(P,`isOrthographic`,e.isOrthographicCamera===!0),fe!==e&&(fe=e,w=!0,T=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&E.setValue(P,`sunShadowMap`,y.state.sunShadowMap,L),y.state.directionalShadowMap.length>0&&E.setValue(P,`directionalShadowMap`,y.state.directionalShadowMap,L),y.state.spotShadowMap.length>0&&E.setValue(P,`spotShadowMap`,y.state.spotShadowMap,L),y.state.pointShadowMap.length>0&&E.setValue(P,`pointShadowMap`,y.state.pointShadowMap,L)),i.isSkinnedMesh){E.setOptional(P,i,`bindMatrix`),E.setOptional(P,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(P,`boneTexture`,e.boneTexture,L))}i.isBatchedMesh&&(E.setOptional(P,i,`batchingTexture`),E.setValue(P,`batchingTexture`,i._matricesTexture,L),E.setOptional(P,i,`batchingIdTexture`),E.setValue(P,`batchingIdTexture`,i._indirectTexture,L),E.setOptional(P,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(P,`batchingColorTexture`,i._colorsTexture,L));let A=n.morphAttributes;if((A.position!==void 0||A.normal!==void 0||A.color!==void 0)&&nt.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,E.setValue(P,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(O.envMapIntensity.value=t.environmentIntensity),O.dfgLUT!==void 0&&(O.dfgLUT.value=Al()),w){if(E.setValue(P,`toneMappingExposure`,M.toneMappingExposure),v.needsLights&&jt(O,T),a&&r.fog===!0&&qe.refreshFogUniforms(O,a),qe.refreshMaterialUniforms(O,r,be,ye,k.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=D,t=0;for(let n of k.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;O.probesSH.value=e.textures,O.probesMin.value=e.min,O.probesMax.value=e.max,O.probesResolution.value=e.resolution}pc.upload(P,kt(v),O,L)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(pc.upload(P,kt(v),O,L),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(P,`center`,i.center),E.setValue(P,`modelViewMatrix`,i.modelViewMatrix),E.setValue(P,`normalMatrix`,i.normalMatrix),E.setValue(P,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];st.update(n,S),st.bind(n,S)}}return S}function jt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Mt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return le},this.getActiveMipmapLevel=function(){return ue},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=I.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),I.get(e.texture).__webglTexture=t,I.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=I.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,le=t,ue=n;let r=null,i=!1,a=!1;if(e){let o=I.get(e);if(o.__useDefaultFramebuffer!==void 0){F.bindFramebuffer(P.FRAMEBUFFER,o.__webglFramebuffer),pe.copy(e.viewport),me.copy(e.scissor),he=e.scissorTest,F.viewport(pe),F.scissor(me),F.setScissorTest(he),de=-1;return}if(o.__webglFramebuffer===void 0)L.setupRenderTarget(e);else if(o.__hasExternalTextures)L.rebindTextures(e,I.get(e.texture).__webglTexture,I.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&I.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);L.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=I.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&L.useMultisampledRTT(e)===!1?I.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,pe.copy(e.viewport),me.copy(e.scissor),he=e.scissorTest}else pe.copy(Ce).multiplyScalar(be).floor(),me.copy(we).multiplyScalar(be).floor(),he=Te;if(n!==0&&(r=oe),F.bindFramebuffer(P.FRAMEBUFFER,r)&&F.drawBuffers(e,r),F.viewport(pe),F.scissor(me),F.setScissorTest(he),i){let r=I.get(e.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=I.get(e.textures[t]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=I.get(e.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,t.__webglTexture,n)}de=-1};function Nt(e){let t=I.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Re.textureFormatReadable(e.format),t.__typeReadable=Re.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){z(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=I.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){F.bindFramebuffer(P.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+s);let u=Nt(o);if(u.__formatReadable===!1){z(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){z(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&P.readPixels(t,n,r,i,at.convert(c),at.convert(l),a)}finally{let e=N===null?null:I.get(N).__webglFramebuffer;F.bindFramebuffer(P.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=I.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){F.bindFramebuffer(P.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+s);let d=Nt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,f),P.bufferData(P.PIXEL_PACK_BUFFER,a.byteLength,P.STREAM_READ),P.readPixels(t,n,r,i,at.convert(l),at.convert(u),0),P.bindBuffer(P.PIXEL_PACK_BUFFER,null);let p=N===null?null:I.get(N).__webglFramebuffer;F.bindFramebuffer(P.FRAMEBUFFER,p);let m=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await tt(P,m,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,f),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,a),P.bindBuffer(P.PIXEL_PACK_BUFFER,null),P.deleteBuffer(f),P.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;L.setTexture2D(e,0),P.copyTexSubImage2D(P.TEXTURE_2D,n,0,0,o,s,i,a),F.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=at.convert(t.format),_=at.convert(t.type),v;t.isData3DTexture?(L.setTexture3D(t,0),v=P.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(L.setTexture2DArray(t,0),v=P.TEXTURE_2D_ARRAY):(L.setTexture2D(t,0),v=P.TEXTURE_2D),F.activeTexture(P.TEXTURE0),F.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,t.flipY),F.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),F.pixelStorei(P.UNPACK_ALIGNMENT,t.unpackAlignment);let y=F.getParameter(P.UNPACK_ROW_LENGTH),b=F.getParameter(P.UNPACK_IMAGE_HEIGHT),x=F.getParameter(P.UNPACK_SKIP_PIXELS),S=F.getParameter(P.UNPACK_SKIP_ROWS),C=F.getParameter(P.UNPACK_SKIP_IMAGES);F.pixelStorei(P.UNPACK_ROW_LENGTH,h.width),F.pixelStorei(P.UNPACK_IMAGE_HEIGHT,h.height),F.pixelStorei(P.UNPACK_SKIP_PIXELS,l),F.pixelStorei(P.UNPACK_SKIP_ROWS,u),F.pixelStorei(P.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=I.get(e),r=I.get(t),h=I.get(n.__renderTarget),g=I.get(r.__renderTarget);F.bindFramebuffer(P.READ_FRAMEBUFFER,h.__webglFramebuffer),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,I.get(e).__webglTexture,i,d+n),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,I.get(t).__webglTexture,a,m+n)),P.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,P.DEPTH_BUFFER_BIT,P.NEAREST);F.bindFramebuffer(P.READ_FRAMEBUFFER,null),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||I.has(e)){let n=I.get(e),r=I.get(t);F.bindFramebuffer(P.READ_FRAMEBUFFER,se),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,ce);for(let e=0;e<c;e++)w?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,n.__webglTexture,i),T?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,r.__webglTexture,a),i===0?T?P.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):P.copyTexSubImage2D(v,a,f,p,l,u,o,s):P.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,P.COLOR_BUFFER_BIT,P.NEAREST);F.bindFramebuffer(P.READ_FRAMEBUFFER,null),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?P.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?P.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):P.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):P.texSubImage2D(P.TEXTURE_2D,a,f,p,o,s,g,_,h);F.pixelStorei(P.UNPACK_ROW_LENGTH,y),F.pixelStorei(P.UNPACK_IMAGE_HEIGHT,b),F.pixelStorei(P.UNPACK_SKIP_PIXELS,x),F.pixelStorei(P.UNPACK_SKIP_ROWS,S),F.pixelStorei(P.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&P.generateMipmap(v),F.unbindTexture()},this.initRenderTarget=function(e){I.get(e).__webglFramebuffer===void 0&&L.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?L.setTextureCube(e,0):e.isData3DTexture?L.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?L.setTexture2DArray(e,0):L.setTexture2D(e,0),F.unbindTexture()},this.resetState=function(){le=0,ue=0,N=null,F.reset(),ot.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return Ke}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Rt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Rt._getUnpackColorSpace()}},Ml={note:`Draft roster. Each Pokémon inherits the exact SNES ratings of the NBA player it replaces, so game balance matches the original.`,teams:[{index:0,abbr:`GSW`,name:`Golden State Quills`,players:[{name:`Jolteon`,dex:`0135`,heightM:.8,speed:5,three:4,dunks:1,defense:4,inherits:`Tim Hardaway`,why:`needle-fast point guard`,types:[`electric`],dodge:{speed:6,arm:4,power:1,bulk:1},base:{attack:65,defense:60,hp:65,"special-attack":110,"special-defense":95,speed:130}},{name:`Decidueye`,dex:`0724`,heightM:1.6,speed:2,three:6,dunks:2,defense:3,inherits:`Chris Mullin`,why:`archer: the deadeye shooter`,types:[`grass`,`ghost`],dodge:{speed:2,arm:4,power:3,bulk:3},base:{attack:107,defense:75,hp:78,"special-attack":100,"special-defense":100,speed:70}}]},{index:1,abbr:`LAC`,name:`L.A. Snappers`,players:[{name:`Kingler`,dex:`0099`,heightM:1.3,speed:3,three:3,dunks:4,defense:2,inherits:`Danny Manning`,why:`big claw, solid inside game`,types:[`water`],dodge:{speed:3,arm:1,power:6,bulk:2},base:{attack:130,defense:115,hp:55,"special-attack":50,"special-defense":50,speed:75}},{name:`Sharpedo`,dex:`0319`,heightM:1.8,speed:5,three:4,dunks:2,defense:4,inherits:`Ron Harper`,why:`speed and bite on defense`,types:[`water`,`dark`],dodge:{speed:4,arm:3,power:4,bulk:1},base:{attack:120,defense:40,hp:70,"special-attack":95,"special-defense":40,speed:95}}]},{index:2,abbr:`LAL`,name:`L.A. Dreamers`,players:[{name:`Gengar`,dex:`0094`,heightM:1.5,speed:3,three:4,dunks:5,defense:2,inherits:`James Worthy`,why:`slippery scorer who finishes`,types:[`ghost`,`poison`],dodge:{speed:4,arm:6,power:1,bulk:1},base:{attack:65,defense:60,hp:60,"special-attack":130,"special-defense":75,speed:110}},{name:`Snorlax`,dex:`0143`,heightM:2.1,speed:1,three:2,dunks:4,defense:4,inherits:`Vlade Divac`,why:`the slowest player in the game, naturally`,types:[`normal`],dodge:{speed:1,arm:2,power:3,bulk:6},base:{attack:110,defense:65,hp:160,"special-attack":65,"special-defense":110,speed:30}}]},{index:3,abbr:`PHX`,name:`Phoenix Blaze`,players:[{name:`Magmar`,dex:`0126`,heightM:1.3,speed:3,three:1,dunks:4,defense:4,inherits:`Dan Majerle`,why:`grinder, no outside shot`,types:[`fire`],dodge:{speed:4,arm:4,power:2,bulk:2},base:{attack:95,defense:57,hp:65,"special-attack":100,"special-defense":85,speed:93}},{name:`Charizard`,dex:`0006`,heightM:1.7,speed:4,three:3,dunks:5,defense:2,inherits:`Kevin Johnson`,why:`flying finisher`,types:[`fire`,`flying`],dodge:{speed:4,arm:5,power:1,bulk:2},base:{attack:84,defense:78,hp:78,"special-attack":109,"special-defense":85,speed:100}}]},{index:4,abbr:`POR`,name:`Portland Firestarters`,players:[{name:`Blaziken`,dex:`0257`,heightM:1.9,speed:4,three:2,dunks:6,defense:4,inherits:`Clyde Drexler`,why:`max-dunk high flyer`,types:[`fire`,`fighting`],dodge:{speed:2,arm:5,power:3,bulk:2},base:{attack:120,defense:70,hp:80,"special-attack":110,"special-defense":70,speed:80}},{name:`Cinderace`,dex:`0815`,heightM:1.4,speed:3,three:5,dunks:2,defense:2,inherits:`Terry Porter`,why:`striker: shoots from range`,types:[`fire`],dodge:{speed:6,arm:1,power:3,bulk:2},base:{attack:116,defense:75,hp:80,"special-attack":65,"special-defense":75,speed:119}}]},{index:5,abbr:`SEA`,name:`Seattle Surf`,players:[{name:`Gyarados`,dex:`0130`,heightM:6.5,speed:4,three:2,dunks:6,defense:4,inherits:`Shawn Kemp`,why:`monster dunker`,types:[`water`,`flying`],dodge:{speed:3,arm:1,power:4,bulk:4},base:{attack:125,defense:79,hp:95,"special-attack":60,"special-defense":100,speed:81}},{name:`Lapras`,dex:`0131`,heightM:2.5,speed:2,three:1,dunks:4,defense:2,inherits:`Detlef Schrempf`,why:`steady, slow big`,types:[`water`,`ice`],dodge:{speed:1,arm:3,power:2,bulk:6},base:{attack:85,defense:80,hp:130,"special-attack":85,"special-defense":95,speed:60}}]},{index:6,abbr:`SAC`,name:`Sacramento Thunder Kings`,players:[{name:`Nidoking`,dex:`0034`,heightM:1.4,speed:3,three:2,dunks:4,defense:3,inherits:`Wayman Tisdale`,why:`the king, a power forward`,types:[`poison`,`ground`],dodge:{speed:3,arm:3,power:3,bulk:3},base:{attack:102,defense:77,hp:81,"special-attack":85,"special-defense":75,speed:85}},{name:`Pikachu`,dex:`0025`,heightM:.4,speed:6,three:4,dunks:6,defense:2,inherits:`Mitch Richmond`,why:`inherits Richmond: max speed AND max dunks`,types:[`electric`],dodge:{speed:6,arm:2,power:2,bulk:2},base:{attack:55,defense:40,hp:35,"special-attack":50,"special-defense":50,speed:90}}]},{index:7,abbr:`DAL`,name:`Dallas Stallions`,players:[{name:`Mudsdale`,dex:`0750`,heightM:2.5,speed:3,three:3,dunks:2,defense:6,inherits:`Derek Harper`,why:`immovable defender`,types:[`ground`],dodge:{speed:1,arm:1,power:5,bulk:5},base:{attack:125,defense:100,hp:100,"special-attack":55,"special-defense":85,speed:35}},{name:`Spectrier`,dex:`0897`,heightM:2,speed:4,three:5,dunks:0,defense:4,inherits:`Jim Jackson`,why:`ghost-horse sharpshooter, never dunks`,types:[`ghost`],dodge:{speed:4,arm:5,power:1,bulk:2},base:{attack:65,defense:60,hp:100,"special-attack":145,"special-defense":80,speed:130}}]},{index:8,abbr:`DEN`,name:`Denver Avalanche`,players:[{name:`Tyranitar`,dex:`0248`,heightM:2,speed:3,three:0,dunks:6,defense:4,inherits:`Dikembe Mutombo`,why:`shot-blocking wall, zero range`,types:[`rock`,`dark`],dodge:{speed:1,arm:3,power:4,bulk:4},base:{attack:134,defense:110,hp:100,"special-attack":95,"special-defense":100,speed:61}},{name:`Mamoswine`,dex:`0473`,heightM:2.5,speed:4,three:1,dunks:5,defense:4,inherits:`LaPhonso Ellis`,why:`bruising forward`,types:[`ice`,`ground`],dodge:{speed:3,arm:2,power:4,bulk:3},base:{attack:130,defense:80,hp:110,"special-attack":70,"special-defense":60,speed:80}}]},{index:9,abbr:`HOU`,name:`Team Rocket`,players:[{name:`Mewtwo`,dex:`0150`,heightM:2,speed:3,three:0,dunks:6,defense:6,inherits:`Hakeem Olajuwon`,why:`inherits Olajuwon: max dunks, max defense`,types:[`psychic`],dodge:{speed:4,arm:5,power:1,bulk:2},base:{attack:110,defense:90,hp:106,"special-attack":154,"special-defense":90,speed:130}},{name:`Meowth`,dex:`0052`,heightM:.4,speed:4,three:4,dunks:0,defense:2,inherits:`Vernon Maxwell`,why:`scrappy shooter, can't dunk`,types:[`normal`],dodge:{speed:6,arm:2,power:2,bulk:2},base:{attack:45,defense:35,hp:40,"special-attack":40,"special-defense":40,speed:90}}]},{index:10,abbr:`MIN`,name:`Minnesota Howlers`,players:[{name:`Mightyena`,dex:`0262`,heightM:1,speed:2,three:3,dunks:3,defense:4,inherits:`Christian Laettner`,why:`pack defender`,types:[`dark`],dodge:{speed:3,arm:2,power:4,bulk:3},base:{attack:90,defense:70,hp:70,"special-attack":60,"special-defense":60,speed:70}},{name:`Lycanroc`,dex:`0745`,heightM:.8,speed:3,three:4,dunks:5,defense:2,inherits:`Chuck Person`,why:`scoring wing`,types:[`rock`],dodge:{speed:6,arm:1,power:3,bulk:2},base:{attack:115,defense:65,hp:75,"special-attack":55,"special-defense":65,speed:112}}]},{index:11,abbr:`SAS`,name:`San Antonio Steel`,players:[{name:`Empoleon`,dex:`0395`,heightM:1.7,speed:3,three:1,dunks:5,defense:6,inherits:`David Robinson`,why:`the Admiral: max defense`,types:[`water`,`steel`],dodge:{speed:1,arm:6,power:2,bulk:3},base:{attack:86,defense:88,hp:84,"special-attack":111,"special-defense":101,speed:60}},{name:`Lucario`,dex:`0448`,heightM:1.2,speed:4,three:4,dunks:4,defense:2,inherits:`Sean Elliott`,why:`balanced all-rounder`,types:[`fighting`,`steel`],dodge:{speed:3,arm:5,power:2,bulk:2},base:{attack:110,defense:70,hp:70,"special-attack":115,"special-defense":70,speed:90}}]},{index:12,abbr:`UTA`,name:`Utah Many Hands`,players:[{name:`Machamp`,dex:`0068`,heightM:1.6,speed:3,three:1,dunks:6,defense:4,inherits:`Karl Malone`,why:`four-armed Mailman: max dunks`,types:[`fighting`],dodge:{speed:1,arm:2,power:5,bulk:4},base:{attack:130,defense:80,hp:90,"special-attack":65,"special-defense":85,speed:55}},{name:`Ambipom`,dex:`0424`,heightM:1.2,speed:5,three:5,dunks:0,defense:4,inherits:`John Stockton`,why:`pure point guard, all hands, no dunks`,types:[`normal`],dodge:{speed:6,arm:1,power:3,bulk:2},base:{attack:100,defense:66,hp:75,"special-attack":60,"special-defense":66,speed:115}}]},{index:13,abbr:`ATL`,name:`Atlanta Talons`,players:[{name:`Braviary`,dex:`0628`,heightM:1.5,speed:3,three:2,dunks:6,defense:2,inherits:`Dominique Wilkins`,why:`highlight-film dunker`,types:[`normal`,`flying`],dodge:{speed:3,arm:1,power:4,bulk:4},base:{attack:123,defense:75,hp:100,"special-attack":57,"special-defense":75,speed:80}},{name:`Talonflame`,dex:`0663`,heightM:1.2,speed:5,three:4,dunks:2,defense:4,inherits:`Stacey Augmon`,why:`fast, pesky wing`,types:[`fire`,`flying`],dodge:{speed:6,arm:2,power:2,bulk:2},base:{attack:81,defense:71,hp:78,"special-attack":74,"special-defense":69,speed:126}}]},{index:14,abbr:`CHA`,name:`Charlotte Swarm`,players:[{name:`Beedrill`,dex:`0015`,heightM:1,speed:4,three:4,dunks:6,defense:2,inherits:`Larry Johnson`,why:`stinging dunker`,types:[`bug`,`poison`],dodge:{speed:4,arm:1,power:4,bulk:3},base:{attack:90,defense:40,hp:65,"special-attack":45,"special-defense":80,speed:75}},{name:`Vespiquen`,dex:`0416`,heightM:1.2,speed:4,three:4,dunks:4,defense:4,inherits:`Alonzo Mourning`,why:`the queen: solid everywhere`,types:[`bug`,`flying`],dodge:{speed:1,arm:4,power:2,bulk:5},base:{attack:80,defense:102,hp:70,"special-attack":80,"special-defense":102,speed:40}}]},{index:15,abbr:`CHI`,name:`Chicago Stampede`,players:[{name:`Tauros`,dex:`0128`,heightM:1.4,speed:5,three:4,dunks:6,defense:5,inherits:`Scottie Pippen`,why:`inherits Pippen: the best all-round rating`,types:[`normal`],dodge:{speed:6,arm:0,power:3,bulk:3},base:{attack:100,defense:95,hp:75,"special-attack":40,"special-defense":70,speed:110}},{name:`Rhydon`,dex:`0112`,heightM:1.9,speed:4,three:0,dunks:4,defense:4,inherits:`Horace Grant`,why:`rhino enforcer, no jumper`,types:[`ground`,`rock`],dodge:{speed:0,arm:1,power:6,bulk:5},base:{attack:130,defense:120,hp:105,"special-attack":45,"special-defense":45,speed:40}}]},{index:16,abbr:`CLE`,name:`Cleveland Knights`,players:[{name:`Gallade`,dex:`0475`,heightM:1.6,speed:4,three:5,dunks:0,defense:2,inherits:`Mark Price`,why:`blade knight: the shooter`,types:[`psychic`,`fighting`],dodge:{speed:3,arm:2,power:4,bulk:3},base:{attack:125,defense:65,hp:68,"special-attack":65,"special-defense":115,speed:80}},{name:`Escavalier`,dex:`0589`,heightM:1,speed:2,three:1,dunks:5,defense:4,inherits:`Brad Daugherty`,why:`armoured cavalier in the paint`,types:[`bug`,`steel`],dodge:{speed:0,arm:2,power:6,bulk:4},base:{attack:135,defense:105,hp:70,"special-attack":60,"special-defense":105,speed:20}}]},{index:17,abbr:`DET`,name:`Detroit Bad Boys`,players:[{name:`Weavile`,dex:`0461`,heightM:1.1,speed:6,three:6,dunks:0,defense:4,inherits:`Isiah Thomas`,why:`inherits Thomas: max speed and max 3PT`,types:[`dark`,`ice`],dodge:{speed:6,arm:1,power:3,bulk:2},base:{attack:120,defense:65,hp:70,"special-attack":45,"special-defense":85,speed:125}},{name:`Scrafty`,dex:`0560`,heightM:1.1,speed:2,three:4,dunks:0,defense:5,inherits:`Bill Laimbeer`,why:`hoodlum enforcer`,types:[`dark`,`fighting`],dodge:{speed:2,arm:1,power:3,bulk:6},base:{attack:90,defense:115,hp:65,"special-attack":45,"special-defense":115,speed:58}}]},{index:18,abbr:`IND`,name:`Indiana Speedway`,players:[{name:`Rapidash`,dex:`0078`,heightM:1.7,speed:4,three:3,dunks:4,defense:2,inherits:`Reggie Miller`,why:`pace car wing`,types:[`fire`],dodge:{speed:5,arm:3,power:2,bulk:2},base:{attack:100,defense:70,hp:65,"special-attack":80,"special-defense":80,speed:105}},{name:`Arcanine`,dex:`0059`,heightM:1.9,speed:3,three:2,dunks:2,defense:4,inherits:`Derrick McKey`,why:`loyal defender`,types:[`fire`],dodge:{speed:3,arm:4,power:3,bulk:2},base:{attack:110,defense:80,hp:90,"special-attack":100,"special-defense":80,speed:95}}]},{index:19,abbr:`MIL`,name:`Milwaukee Antlers`,players:[{name:`Stantler`,dex:`0234`,heightM:1.4,speed:2,three:4,dunks:2,defense:4,inherits:`Brad Lohaus`,why:`stretch shooter`,types:[`normal`],dodge:{speed:4,arm:3,power:3,bulk:2},base:{attack:95,defense:62,hp:73,"special-attack":85,"special-defense":65,speed:85}},{name:`Sawsbuck`,dex:`0586`,heightM:1.9,speed:4,three:2,dunks:4,defense:2,inherits:`Blue Edwards`,why:`athletic finisher`,types:[`normal`,`grass`],dodge:{speed:5,arm:1,power:3,bulk:3},base:{attack:100,defense:70,hp:80,"special-attack":60,"special-defense":70,speed:95}}]},{index:20,abbr:`BOS`,name:`Boston Clovers`,players:[{name:`Breloom`,dex:`0286`,heightM:1.2,speed:4,three:2,dunks:5,defense:3,inherits:`Dee Brown`,why:`dunk-contest springs`,types:[`grass`,`fighting`],dodge:{speed:2,arm:2,power:6,bulk:2},base:{attack:130,defense:80,hp:60,"special-attack":60,"special-defense":60,speed:70}},{name:`Torterra`,dex:`0389`,heightM:2.2,speed:2,three:2,dunks:1,defense:6,inherits:`Robert Parish`,why:`the old Chief: max defense`,types:[`grass`,`ground`],dodge:{speed:1,arm:3,power:4,bulk:4},base:{attack:109,defense:105,hp:95,"special-attack":75,"special-defense":85,speed:56}}]},{index:21,abbr:`MIA`,name:`Miami Magma`,players:[{name:`Torkoal`,dex:`0324`,heightM:.5,speed:2,three:1,dunks:4,defense:5,inherits:`Rony Seikaly`,why:`slow, sturdy big`,types:[`fire`],dodge:{speed:0,arm:4,power:3,bulk:5},base:{attack:85,defense:140,hp:70,"special-attack":85,"special-defense":70,speed:20}},{name:`Camerupt`,dex:`0323`,heightM:1.9,speed:2,three:2,dunks:5,defense:5,inherits:`Harold Miner`,why:`erupts at the rim`,types:[`fire`,`ground`],dodge:{speed:1,arm:6,power:3,bulk:2},base:{attack:100,defense:70,hp:70,"special-attack":105,"special-defense":75,speed:40}}]},{index:22,abbr:`NJN`,name:`New Jersey Webs`,players:[{name:`Galvantula`,dex:`0596`,heightM:.8,speed:3,three:2,dunks:5,defense:2,inherits:`Derrick Coleman`,why:`web-slinging finisher`,types:[`bug`,`electric`],dodge:{speed:5,arm:4,power:1,bulk:2},base:{attack:77,defense:60,hp:70,"special-attack":97,"special-defense":60,speed:108}},{name:`Ariados`,dex:`0168`,heightM:1.1,speed:2,three:4,dunks:0,defense:4,inherits:`Kenny Anderson`,why:`shooter, all net`,types:[`bug`,`poison`],dodge:{speed:1,arm:3,power:4,bulk:4},base:{attack:90,defense:70,hp:70,"special-attack":60,"special-defense":70,speed:40}}]},{index:23,abbr:`NYK`,name:`New York Brawlers`,players:[{name:`Garchomp`,dex:`0445`,heightM:1.9,speed:4,three:2,dunks:6,defense:6,inherits:`Patrick Ewing`,why:`inherits Ewing: max dunks, max defense`,types:[`dragon`,`ground`],dodge:{speed:3,arm:2,power:4,bulk:3},base:{attack:130,defense:95,hp:108,"special-attack":80,"special-defense":85,speed:102}},{name:`Conkeldurr`,dex:`0534`,heightM:1.4,speed:2,three:4,dunks:4,defense:5,inherits:`John Starks`,why:`tough-guy shooter`,types:[`fighting`],dodge:{speed:1,arm:1,power:6,bulk:4},base:{attack:140,defense:95,hp:105,"special-attack":55,"special-defense":65,speed:45}}]},{index:24,abbr:`ORL`,name:`Orlando Portals`,players:[{name:`Hoopa`,dex:`0720`,heightM:.5,speed:4,three:0,dunks:6,defense:4,inherits:`Nick Anderson`,why:`literally named Hoopa: max dunks, zero range`,types:[`psychic`,`ghost`],dodge:{speed:2,arm:6,power:2,bulk:2},base:{attack:110,defense:60,hp:80,"special-attack":150,"special-defense":130,speed:70}},{name:`Alakazam`,dex:`0065`,heightM:1.5,speed:4,three:6,dunks:0,defense:4,inherits:`Scott Skiles`,why:`psychic precision: max 3PT`,types:[`psychic`],dodge:{speed:5,arm:6,power:0,bulk:1},base:{attack:50,defense:45,hp:55,"special-attack":135,"special-defense":95,speed:120}}]},{index:25,abbr:`PHI`,name:`Philadelphia Liberty`,players:[{name:`Hitmonchan`,dex:`0107`,heightM:1.4,speed:4,three:4,dunks:2,defense:2,inherits:`Clarence Weatherspoon`,why:`Rocky on the Art Museum steps`,types:[`fighting`],dodge:{speed:4,arm:1,power:4,bulk:3},base:{attack:105,defense:79,hp:50,"special-attack":35,"special-defense":110,speed:76}},{name:`Bronzong`,dex:`0437`,heightM:1.3,speed:4,three:4,dunks:0,defense:4,inherits:`Jeff Hornacek`,why:`the Liberty Bell, a shooter`,types:[`steel`,`psychic`],dodge:{speed:0,arm:4,power:3,bulk:5},base:{attack:89,defense:116,hp:67,"special-attack":79,"special-defense":116,speed:33}}]},{index:26,abbr:`WAS`,name:`Washington Cannons`,players:[{name:`Clawitzer`,dex:`0693`,heightM:1.3,speed:3,three:3,dunks:2,defense:5,inherits:`Tom Gugliotta`,why:`water cannon, defender`,types:[`water`],dodge:{speed:2,arm:6,power:1,bulk:3},base:{attack:73,defense:88,hp:71,"special-attack":120,"special-defense":89,speed:59}},{name:`Blastoise`,dex:`0009`,heightM:1.6,speed:4,three:1,dunks:5,defense:3,inherits:`Harvey Grant`,why:`twin cannons, power dunker`,types:[`water`],dodge:{speed:3,arm:3,power:2,bulk:4},base:{attack:83,defense:100,hp:79,"special-attack":85,"special-defense":105,speed:78}}]}],dodgeNote:`dodge = dodgeball ratings from base stats (tools/fetch_base_stats.py); speed/three/dunks/defense are the NBA Jam ratings for Poké Jam.`,secret:[{code:`MEW`,team:{index:27,abbr:`FAR`,name:`Faraway Island`,players:[{name:`Mew`,dex:`0151`,heightM:.4,speed:4,three:4,dunks:4,defense:4,inherits:`(secret)`,why:`the mirage: enter MEW as your initials`,types:[`psychic`],dodge:{speed:3,arm:3,power:2,bulk:4},base:{hp:100,attack:100,defense:100,"special-attack":100,"special-defense":100,speed:100}},{name:`Celebi`,dex:`0251`,heightM:.6,speed:4,three:5,dunks:2,defense:4,inherits:`(secret)`,why:`the time traveller`,types:[`psychic`,`grass`],dodge:{speed:3,arm:3,power:2,bulk:4},base:{hp:100,attack:100,defense:100,"special-attack":100,"special-defense":100,speed:100}}]}}],strength:{GSW:60,LAC:48,LAL:35,PHX:52,POR:35,SEA:42,SAC:63,DAL:27,DEN:25,HOU:58,MIN:52,SAS:71,UTA:46,ATL:46,CHA:58,CHI:50,CLE:60,DET:65,IND:31,MIL:37,BOS:42,MIA:71,NJN:62,NYK:56,ORL:63,PHI:50,WAS:46},strengthNote:`strength = each team's dodgeball win % in the CPU round robin (scratch/pw/tuning/run_rr.sh); the Gym Challenge orders its gyms by it.`},Nl={length:94,width:50},Pl={height:10,radius:.75,fromBaseline:5.25},Fl={fromBaseline:4,bottom:9.5,height:3.5,width:6},Il={radius:23.75,corner:22,cornerDepth:14},Ll=520/94,Rl=e=>e*60/Ll,zl=[2.5,2.539,2.578,2.656,2.695,2.773,2.813],Bl=e=>Rl(zl[e]??zl[3]),Vl={bonus:Rl(2),drainPerSec:.45,regenPerSec:.22},Hl=Rl(40/256),Ul=Rl(.5)*60,Wl=58/6.6,Gl={velocity:251.25/Wl,gravity:.1445*3600/Wl,airControl:.35},Kl=e=>6+e*2.2,ql=e=>14+e*3,Jl=e=>.92+e*.01,Yl={duration:e=>.85+e*.07,hang:.22,slowMo:.22,slowMoScale:.3,contestRadius:5};function Xl({distance:e,isThree:t,three:n,timing:r,onFire:i}){if(i)return .92;let a=Math.max(.2,.82-e*.018);return t?a*=.6+n*.1:e>8&&(a*=.75+n*.06),a*=1-.45*Math.min(1,r),Math.min(.95,Math.max(.03,a))}var Zl=e=>.75+e*.025,Ql={heatingUpAt:2,onFireAt:3,lastsBaskets:4,unlimitedTurbo:!0},$l={radius:.4,visualScale:1.6,bounce:.62,floorFriction:.85,pickupRadius:2.2},eu={speed:55,arc:1.2,interceptReach:2.2,interceptChance:e=>.2+e*.05},tu={reach:4,chance:e=>.12+e*.04,cooldown:.7},nu={preReach:4.5,reach:3.5,chance:e=>.55+e*.06,window:.4},ru={radius:e=>.9+e*.12},iu={radius:4},au={contest:{super:1,normal:.75,weak:.65,immune:.55},stuff:{super:0,normal:.45,weak:.6,immune:.7},odds:{super:1.25,normal:1,weak:.8,immune:.6}},ou={quarterSeconds:180,quarters:4,inboundDelay:1.1},G={half:30,roundSeconds:90,roundsToWin:2,startDelay:1.6,hp:e=>80+e*9,damage:e=>12+e*4,typeMult:{super:1.4,normal:1,weak:.8,immune:.6},maxMult:2.45,throwSpeed:e=>58+e*4.5,gravity:.3,lead:.85,meter:{fill:.95,sweet:[.78,.9],overhold:.15,walk:.35},quality:{weak:{below:.45,speed:.7,damage:.6,scatter:2.6},good:{speed:.92,damage:1,scatter:1.5},perfect:{speed:1.08,damage:1,scatter:.15},strong:{speed:1.1,damage:1.1,scatter:3.2},wild:{speed:1.1,damage:1.1,scatter:6}},armScatter:e=>1.12-e*.07,armCatch:e=>1.08-e*.035,powerCatch:e=>1.06-e*.025,assist:.21,critDamage:1.5,power:{cost:.3,speed:1.3,damage:1.25},fireDamage:1.5,catchWindow:.32,catchCooldown:.7,catchChance:e=>.5+e*.05,catchOdds:{super:.8,normal:1,weak:1.15,immune:1.25},clutchCatch:1.5,dodge:{speed:32,time:.2,invuln:.32,cooldown:.9,cost:.12,credit:.55},runScale:e=>.9+e*.033,dodgeCooldown:e=>1.1-e*.055,holdLimit:6,holdWarn:3,reviveHp:.6,rebound:{time:.95,depth:[4,14]},field:{delay:1.4,depth:6.5,damage:.6},ai:{catch:e=>.2+e*.03,dodge:e=>.12+e*.028,jitter:e=>.14+(6-e)*.015}},su={straight:{name:`FASTBALL`,speed:1,damage:1,catch:1},curve:{name:`CURVE`,speed:.92,damage:.9,catch:.6,bend:.34},lob:{name:`LOB`,speed:.6,damage:.85,catch:0,gravity:1.4,reach:.9}},cu=[`straight`,`curve`,`lob`],lu={normal:{tag:`SWIFT`,line:`It never misses!`,damage:1.1,sure:!0},fire:{tag:`BURN`,line:`was burned!`,burn:4,dot:1.5},water:{tag:`SOAK`,line:`was soaked: its TURBO drained!`,drain:.5,push:9},electric:{tag:`PARALYSIS`,line:`is paralyzed! It can barely move!`,slow:3.2},grass:{tag:`LEECH`,line:`had its energy drained!`,leech:.4},ice:{tag:`FREEZE`,line:`was frozen solid!`,freeze:1.1},fighting:{tag:`GUARD BREAK`,line:`broke through!`,uncatchable:!0},poison:{tag:`POISON`,line:`was poisoned!`,poison:6,dot:1},ground:{tag:`QUAKE`,line:`The whole side shook!`,splash:.4},flying:{tag:`TAILWIND`,line:`whipped up a tailwind!`,tailwind:5},psychic:{tag:`CONFUSION`,line:`became confused!`,confuse:3.2},bug:{tag:`STRING SHOT`,line:`is stuck: it cannot dodge!`,sticky:4.5},rock:{tag:`FLINCH`,line:`flinched!`,freeze:.75},ghost:{tag:`PHANTOM`,line:`slipped right through!`,unseen:!0},dragon:{tag:`OUTRAGE`,line:`is in a rage!`,damage:1.2,pierce:!0},dark:{tag:`KNOCK OFF`,line:`had its Key Stone energy stolen!`,steal:.3},steel:{tag:`IRON DEFENSE`,line:`steeled itself!`,armor:5,armorCut:.7}},uu={slow:.6},du={every:[9,14],max:2,life:12,fall:.9,reach:2.4,kinds:{potion:{weight:30,heal:45,name:`SUPER POTION`},xspeed:{weight:18,time:8,boost:1.35,name:`X SPEED`},gem:{weight:20,name:`GEM`},great:{weight:6,ball:!0,name:`GREAT BALL`,does:`It hits harder!`,damage:1.3,look:[`#3a6ad8`,`#e3262e`,`#f4f4f4`]},ultra:{weight:6,ball:!0,name:`ULTRA BALL`,does:`It flies fast and is hard to catch!`,speed:1.25,catch:.45,look:[`#26262e`,`#f2c230`,`#f4f4f4`]},quick:{weight:5,ball:!0,name:`QUICK BALL`,does:`It gets there in a blink!`,speed:1.6,look:[`#3a9ae0`,`#ffd84a`,`#3a9ae0`]},heavy:{weight:4,ball:!0,name:`HEAVY BALL`,does:`It is slow, but it hits like a truck!`,speed:.85,damage:1.45,shove:9,look:[`#8a94a8`,`#3a6ad8`,`#d8dce6`]},heal:{weight:4,ball:!0,name:`HEAL BALL`,does:`A hit heals the thrower!`,leech:.6,look:[`#f07ad0`,`#ffffff`,`#fff0d8`]},master:{weight:2,ball:!0,name:`MASTER BALL`,does:`It flies true and cannot be caught!`,sure:!0,catch:0,speed:1.1,damage:1.15,look:[`#7a3ac8`,`#f07ad0`,`#f4f4f4`]}}},fu={leftovers:{name:`LEFTOVERS`,does:`HEALS A LITTLE ALL THE TIME`,regen:.28},claw:{name:`QUICK CLAW`,does:`THROW RIGHT AWAY AND IT FLIES FASTER`,quick:{within:1.6,speed:1.12}},lens:{name:`SCOPE LENS`,does:`A WIDER GREEN ZONE · THROWS FLY A LITTLE SLOWER`,sweet:[.74,.92],speed:.96},sash:{name:`FOCUS SASH`,does:`ONCE A MATCH, A KNOCKOUT HIT LEAVES 1 HP`,sash:!0},band:{name:`CHOICE BAND`,does:`FASTBALLS HIT HARDER · NO CURVES OR LOBS`,fastball:1.1,lock:`straight`},bell:{name:`SHELL BELL`,does:`A PERFECT THROW THAT HITS HEALS YOU`,bell:.3},helmet:{name:`ROCKY HELMET`,does:`HITTING YOU HURTS THE THROWER · YOUR SIDESTEP RECOVERS SLOWER`,recoil:.1,dodgeCd:1.5},rock:{name:`KING'S ROCK`,does:`A PERFECT HIT MAKES THEM FLINCH: NO CATCH OR SIDESTEP FOR 3.5s · A NARROWER GREEN ZONE`,flinch:3.5,sweet:[.8,.88]}},pu=[`leftovers`,`claw`,`lens`,`sash`,`band`,`bell`,`helmet`,`rock`],mu=[`leftovers`,`claw`,`lens`],hu=e=>fu[e?.held]?.sweet??G.meter.sweet,gu={damage:1.3,speed:1.2,catch:.5},_u={gain:{hit:.08,super:.04,catch:.12,dodge:.06,hurt:.02},freeze:1.5,boost:{three:1,dunks:2,defense:1},dynamax:{time:15,scale:1.6,hp:1.5,damage:1.3,speed:.85}},vu={every:[30,45],lasts:20,boost:1.3,cut:.75},yu={mate:{react:1,jitter:1,think:0,smart:1,power:1,damage:1},easy:{react:.5,jitter:1.8,think:.7,smart:.3,power:.3,damage:.8},normal:{react:1.2,jitter:.85,think:-.1,smart:1,power:1,damage:1.1},hard:{react:1.65,jitter:.3,think:-.3,smart:1,power:1.6,damage:1.3}},bu=[859,183],xu=`"Press Start 2P"`;function Su(e){return()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}var Cu=[`#f3cfae`,`#e2ad86`,`#c78b5f`,`#99633f`,`#6a4129`],wu=[`#1c1410`,`#3d2717`,`#6e4524`,`#cfa64e`,`#ddd6c8`,`#82301c`],Tu=[`#d83a3a`,`#3a64d8`,`#f0f0e8`,`#f2c230`,`#3aa858`,`#8a4ad0`,`#e87a2a`,`#30b8c8`,`#e85aa0`,`#2a2a36`];function Eu(e,t,n=0){let r=parseInt(e.slice(1),16),i=(e,r)=>Math.max(0,Math.min(255,Math.round((e+(r-e)*n)*t)));return`rgb(${i(r>>16,58)}, ${i(r>>8&255,32)}, ${i(r&255,80)})`}function Du(e,t,n,r,i,a,o=`left`){let s=Math.ceil(t.length*i+4),c=document.createElement(`canvas`);c.width=s,c.height=i+4;let l=c.getContext(`2d`);l.font=`${i}px ${xu}`,l.textBaseline=`top`,l.fillStyle=`#fff`,l.fillText(t,2,2);let u=l.getImageData(0,0,c.width,c.height),[d,f,p]=a.match(/\w\w/g).map(e=>parseInt(e,16));for(let e=0;e<u.data.length;e+=4){let t=u.data[e+3]>110;u.data[e]=d,u.data[e+1]=f,u.data[e+2]=p,u.data[e+3]=t?255:0}l.putImageData(u,0,0);let m=l.measureText(t).width,h=o===`center`?Math.round(n-m/2):n;e.drawImage(c,h-2,r-2)}function Ou(e,t,n,r){for(let i=-r;i<=r;i++)for(let a=-r;a<=r;a++){let o=Math.hypot(a,i);if(o>r+.3)continue;let s=i<0?`#d83030`:`#f2f2ee`;(o>r-1.6||Math.abs(i+.5)<1)&&(s=`#141414`),o<r*.5&&(s=o<r*.28?`#f2f2ee`:`#141414`),e.fillStyle=s,e.fillRect(t+a,n+i,1,1)}}var ku={bolt:{color:`#f2c230`,rows:[`...##..`,`..##...`,`.##....`,`######.`,`...##..`,`..##...`,`.##....`]},flame:{color:`#e85a2a`,rows:[`...#...`,`..##...`,`..###..`,`.####.#`,`.######`,`.#####.`,`..###..`]},drop:{color:`#3a8ae8`,rows:[`...#...`,`...#...`,`..###..`,`.#####.`,`.#####.`,`.#####.`,`..###..`]},leaf:{color:`#3aa858`,rows:[`....###`,`..#####`,`.####.#`,`.###.##`,`.#.###.`,`#.##...`,`#......`]}};function Au(e,t,n,r){let{color:i,rows:a}=ku[t];e.fillStyle=i,a.forEach((t,i)=>[...t].forEach((t,a)=>{t===`#`&&e.fillRect(n+a,r+i,1,1)}))}function ju(e,t,n,r,i){let a=e=>e[Math.floor(i()*e.length)];e.fillStyle=Eu(a(Tu),r,.45),e.fillRect(t,n+3,5,4),e.fillStyle=Eu(a(Cu),r,.3),e.fillRect(t+1,n,3,3),i()<.07?(e.fillStyle=Eu(`#d83030`,r,.3),e.fillRect(t+1,n-1,3,1),e.fillStyle=Eu(`#f2f2ee`,r,.3),e.fillRect(t,n,5,1)):(e.fillStyle=Eu(a(wu),r,.3),e.fillRect(t+1,n,3,1)),i()<.12&&(e.fillStyle=Eu(a(Cu),r,.3),e.fillRect(t-1,n-1,1,4),e.fillRect(t+5,n-1,1,4))}function Mu(e,t,n,{shirt:r,skin:i,hair:a,pants:o=`#2a2a3a`,tie:s=null,headset:c=!1}){e.fillStyle=a,e.fillRect(t+2,n,4,2),e.fillStyle=i,e.fillRect(t+2,n+1,4,4),e.fillStyle=`#141414`,e.fillRect(t+3,n+3,1,1),e.fillRect(t+5,n+3,1,1),e.fillStyle=r,e.fillRect(t+1,n+5,6,7),e.fillStyle=i,e.fillRect(t,n+7,1,4),e.fillRect(t+7,n+7,1,4),s&&(e.fillStyle=`#f0f0f0`,e.fillRect(t+3,n+5,2,2),e.fillStyle=s,e.fillRect(t+3,n+6,2,4)),c&&(e.fillStyle=`#141414`,e.fillRect(t+1,n,6,1),e.fillRect(t+1,n+1,1,3),e.fillRect(t+1,n+4,3,1)),e.fillStyle=o,e.fillRect(t+1,n+12,6,3),e.fillRect(t+1,n+15,2,4),e.fillRect(t+5,n+15,2,4),e.fillStyle=`#e8e8e8`,e.fillRect(t,n+19,3,1),e.fillRect(t+5,n+19,3,1)}function Nu(e,t,n,r,i,a){let o=Cu[Math.floor(a()*Cu.length)];Mu(e,t,n,{shirt:r,skin:o,hair:wu[Math.floor(a()*3)],pants:r}),e.fillStyle=i,e.fillRect(t+1,n+5,6,1),e.fillRect(t+3,n+7,2,3),e.fillStyle=o,e.fillRect(t+1,n+15,2,3),e.fillRect(t+5,n+15,2,3),e.fillStyle=`#f0f0f0`,e.fillRect(t+1,n+17,2,2),e.fillRect(t+5,n+17,2,2),a()<.3&&(e.fillStyle=`#f0f0f0`,e.fillRect(t+1,n+4,6,2))}function Pu(e=`jam`){let[t,n]=bu,r=document.createElement(`canvas`);r.width=t,r.height=n;let i=r.getContext(`2d`),a=Su(25);i.fillStyle=`#120a1e`,i.fillRect(0,0,t,120);let o=[92,286,572,766];for(let e=-3,n=0;e<100;e+=6,n++){let r=.38+.4*Math.max(0,e)/100;i.fillStyle=Eu(`#2a1840`,r),i.fillRect(0,e+6,t,1);for(let s=n%2*3-2;s<t;s+=6)o.some(e=>Math.abs(s+2-e)<6)||a()<.04||ju(i,s+Math.floor(a()*2),e,r,a)}for(let e of o)for(let t=0;t<102;t+=3)i.fillStyle=Eu(`#4a3a5a`,.45+.55*t/102),i.fillRect(e-4,t,9,1);let s=[`ball`,`bolt`,`flame`,`ball`,`drop`,`leaf`,`ball`,`bolt`,`flame`,`drop`,`ball`,`leaf`,`ball`,`flame`];s.forEach((e,n)=>{let r=14+Math.floor((n+a()*.8)*(t-40)/s.length),c=24+Math.floor(a()*62);o.some(e=>Math.abs(r+6-e)<12)||(i.fillStyle=`#e8e4ec`,i.fillRect(r,c,13,11),i.fillStyle=`#8a8494`,i.fillRect(r,c+10,13,1),e===`ball`?Ou(i,r+6,c+5,4):Au(i,e,r+3,c+2),i.fillStyle=Eu(Cu[n%Cu.length],.7),i.fillRect(r+1,c+11,2,2),i.fillRect(r+10,c+11,2,2))}),i.fillStyle=`#0c0c1c`,i.fillRect(0,102,t,18),i.fillStyle=`#93365a`,i.fillRect(0,102,t,1),i.fillStyle=`#3a1022`,i.fillRect(0,119,t,1),i.fillStyle=`#16163a`;for(let e=0;e<t;e+=2)i.fillRect(e,103,1,16);let c=e===`dodge`?[[62,`GOTTA DODGE 'EM!`,`#f2c230`],[362,`POKé BALL`,`#f2f2ee`],[550,`DUCK! DIP! DIVE!`,`#f2c230`]]:[[46,`GOTTA JAM 'EM ALL!`,`#f2c230`],[370,`POKé JAM`,`#f2f2ee`],[534,`GOTTA JAM 'EM ALL!`,`#f2c230`]];for(let[e,t,n]of c)Du(i,t,e,103,16,n);for(let e of[22,352,516,840])Ou(i,e,111,6);i.fillStyle=`#2a1430`,i.fillRect(0,120,t,48),i.fillStyle=`#3c1c42`,i.fillRect(0,120,t,12),i.fillStyle=`#182078`,i.fillRect(0,158,t,25);for(let{x0:e,x1:t,jersey:n,trim:r}of[{x0:6,x1:196,jersey:`#c8303a`,trim:`#f2f2ee`},{x0:663,x1:853,jersey:`#2c5cc8`,trim:`#f2c230`}]){i.fillStyle=`#6a7ab8`,i.fillRect(e,148,t-e,2),i.fillStyle=`#2a367a`,i.fillRect(e,150,t-e,6),i.fillStyle=`#141a50`,i.fillRect(e,156,t-e,2);for(let o=e+6;o<t-12;o+=13+Math.floor(a()*4))a()<.15||Nu(i,o,134,n,r,a);let o=e<300?t-8:e-4;i.fillStyle=`#e86a98`,i.fillRect(o,146,9,10),i.fillStyle=`#f2f2ee`,i.fillRect(o,143,9,3),i.fillRect(o+3,149,3,1),i.fillRect(o+4,148,1,3),i.fillStyle=`#d83030`;for(let e=0;e<3;e++)i.fillRect(o+1+e*3,142,2,1),i.fillRect(o+1+e*3,144,2,1);let s=e<300?e+2:t-10;Mu(i,s,128,{shirt:`#2a2a36`,skin:Cu[1],hair:wu[4],tie:`#c8303a`}),i.fillStyle=`#2a2a36`,i.fillRect(s+1,145,6,9)}for(let[e,t]of[[200,300],[557,660]])for(let[n,r]of[[124,.8],[136,1]])for(let o=e+2+(n===124?4:0);o<t-8;o+=10)Mu(i,o,n,{shirt:Eu(Tu[Math.floor(a()*Tu.length)],r),skin:Eu(Cu[Math.floor(a()*5)],r),hair:Eu(wu[Math.floor(a()*6)],r),pants:Eu(a()<.5?`#2a2a3a`:`#3a4a7a`,r)});i.fillStyle=`#2a1430`,i.fillRect(300,120,256,25),[312,334,356,378,404,444,470,496,518,538].forEach((e,t)=>{let n=t===4||t===5;Mu(i,e,126,{shirt:n?`#2a2a46`:a()<.5?`#f0f0f0`:`#3a3a4a`,skin:Cu[Math.floor(a()*5)],hair:wu[Math.floor(a()*6)],tie:n?`#d83030`:a()<.5?`#2a4ab0`:null,headset:n||a()<.3})}),i.fillStyle=`#d8dce8`,i.fillRect(300,142,256,3),i.fillStyle=`#141414`;for(let e of[324,392,430,486,530])i.fillRect(e,137,7,5);i.fillStyle=`#b4b8cc`,i.fillRect(300,145,256,23),i.fillStyle=`#e4e8f2`,i.fillRect(300,145,256,1),i.fillStyle=`#80849c`,i.fillRect(300,167,256,1);for(let e of[388,468])i.fillStyle=`#80849c`,i.fillRect(e,146,1,21);return Ou(i,312,156,8),Du(i,`POKé`,323,149,16,`#d83030`),i.fillStyle=`#101018`,i.fillRect(393,147,70,19),Du(i,e===`dodge`?`1:30`:`2:23`,428,149,16,`#ff3a2a`,`center`),Du(i,e===`dodge`?`BALL`:`JAM`,512,149,16,`#2c5cc8`,`center`),i.save(),i.globalAlpha=.22,i.translate(0,336),i.scale(1,-1),i.drawImage(r,0,150,t,18,0,150,t,18),i.restore(),i.fillStyle=`rgba(24, 32, 120, 0.35)`,i.fillRect(0,168,t,15),r}var Fu={px:8,marginX:6,marginZ:3},Iu={normal:`#8a8468`,fire:`#d0502a`,water:`#2c5cc8`,electric:`#c89a10`,grass:`#3a8a3a`,ice:`#3a9ab8`,fighting:`#a02828`,poison:`#7a3a8a`,ground:`#a07a34`,flying:`#6a6ac8`,psychic:`#c83a6a`,bug:`#7a8a18`,rock:`#8a7430`,ghost:`#4a3a7a`,dragon:`#4a2ac0`,dark:`#3a2a30`,steel:`#6a7490`},Lu=(e,t)=>{let n=parseInt(e.slice(1),16),r=e=>Math.round(e*t);return`rgb(${r(n>>16)}, ${r(n>>8&255)}, ${r(n&255)})`};function Ru(e,t,n,r,i,a,o,s=`#182078`){e.fillStyle=s,e.fillRect(0,0,e.canvas.width,e.canvas.height);let c=[`#d89a5c`,`#d29456`,`#dca062`,`#cc8e52`,`#d69858`];for(let s=n(0);s<n(a);s+=4){e.fillStyle=c[Math.floor(o()*c.length)],e.fillRect(t(r),s,t(i)-t(r),4),e.fillStyle=`#b87c44`;for(let n=t(r)+Math.floor(o()*90);n<t(i);n+=70+Math.floor(o()*60))e.fillRect(n,s,1,4)}}function zu(e={}){let{px:t,marginX:n,marginZ:r}=Fu,i=(Nl.length+2*n)*t,a=(Nl.width+2*r)*t,o=document.createElement(`canvas`);o.width=i,o.height=a;let s=o.getContext(`2d`),c=Su(94),l=e=>Math.round((e+n)*t),u=e=>Math.round((e+r)*t),d=Nl.length,f=Nl.width,p=f/2;Ru(s,l,u,0,d,f,c),s.fillStyle=e.left??Iu.water,s.fillRect(l(0),u(p-8),19*t,16*t),s.fillStyle=e.right??Iu.water,s.fillRect(l(d-19),u(p-8),19*t,16*t),s.fillStyle=`#f4f0e6`;let m=(e,t,n)=>s.fillRect(l(e),u(n)-1,l(t)-l(e),2),h=(e,t,n)=>s.fillRect(l(e)-1,u(t),2,u(n)-u(t)),g=(e,n,r,i,a)=>{for(let o=i;o<=a;o+=.5/(r*t))s.fillRect(Math.round(l(e+Math.cos(o)*r))-1,Math.round(u(n+Math.sin(o)*r))-1,2,2)};m(0,d,0),m(0,d,f),h(0,0,f),h(d,0,f),h(d/2,0,f),g(d/2,p,6,0,Math.PI*2);for(let e of[0,1]){let t=e?-1:1,n=e?d:0,r=n+t*19;m(Math.min(n,r),Math.max(n,r),p-8),m(Math.min(n,r),Math.max(n,r),p+8),h(r,p-8,p+8),g(r,p,6,0,Math.PI*2);let i=n+t*Il.cornerDepth;for(let e of[-1,1])m(Math.min(n,i),Math.max(n,i),p+e*Il.corner);let a=n+t*Pl.fromBaseline,o=Math.asin(Il.corner/Il.radius);e===0?g(a,p,Il.radius,-o,o):g(a,p,Il.radius,Math.PI-o,Math.PI+o)}return o}function Bu(e={}){let{px:t,marginX:n,marginZ:r}=Fu,i=(Nl.length+2*n)*t,a=(Nl.width+2*r)*t,o=document.createElement(`canvas`);o.width=i,o.height=a;let s=o.getContext(`2d`),c=Su(94),l=Nl.length,u=Nl.width,d=l/2,f=G.half,p=e=>Math.round((e+n)*t),m=e=>Math.round((e+r)*t);if(Ru(s,p,m,d-f,d+f,u,c,e.gym?Lu(e.gym.color,.5):void 0),e.gym){s.fillStyle=Lu(e.gym.color,.8);for(let e=p(d-f-5);e<p(d+f+5);e+=2*t)s.fillRect(e,m(0)-2*t,t,t),s.fillRect(e+t,m(0)-t,t,t),s.fillRect(e,m(u)+t,t,t),s.fillRect(e+t,m(u),t,t);let n=p(d),r=m(u/2),i=7*t;for(let[a,o]of[[i,`#16121c`],[i-3,e.gym.color],[i-3*t,`#f4f0e6`],[i-3*t-3,Lu(e.gym.color,.75)]])s.fillStyle=o,s.beginPath(),s.arc(n,r,a,0,Math.PI*2),s.fill();s.fillStyle=`#f4f0e6`;for(let e=0;e<8;e++){let i=e*Math.PI/4,a=e%2?2.2*t:3.4*t;s.beginPath(),s.moveTo(n+Math.cos(i)*a,r+Math.sin(i)*a),s.lineTo(n+Math.cos(i+.5)*t,r+Math.sin(i+.5)*t),s.lineTo(n+Math.cos(i-.5)*t,r+Math.sin(i-.5)*t),s.fill()}}s.fillStyle=e.left??Iu.water,s.fillRect(p(d-f),m(0),8*t,u*t),s.fillStyle=e.right??Iu.fire,s.fillRect(p(d+f-8),m(0),8*t,u*t),s.fillStyle=`#f4f0e6`;let h=(e,t,n)=>s.fillRect(p(e),m(n)-1,p(t)-p(e),2),g=(e,t,n,r=2)=>s.fillRect(p(e)-r/2,m(t),r,m(n)-m(t));h(d-f,d+f,0),h(d-f,d+f,u),g(d-f,0,u),g(d+f,0,u),g(d,0,u,4);for(let e of[-1,1]){for(let t=0;t<u;t+=3)g(d+e*10,t,Math.min(u,t+1.5));g(d+e*(f-8),0,u)}return o}var Vu=Nl.length/2,Hu=Nl.width/2,Uu=[-1,1].map(e=>({side:e,rim:new H(e*(Vu-Pl.fromBaseline),Pl.height,0),boardX:e*(Vu-Fl.fromBaseline)}));function Wu(e,t){return Math.hypot(e.x-t.rim.x,e.z-t.rim.z)}function Gu(e,t){return Vu-Math.abs(e.x)<=Il.cornerDepth?Math.abs(e.z)>=Il.corner:Wu(e,t)>=Il.radius}function Ku(e){let t=new kn,n=e.side,r=new Si(new qi(.15,Fl.height,Fl.width),new ua({color:15267071,transparent:!0,opacity:.55}));r.position.set(e.boardX,Fl.bottom+Fl.height/2,0),t.add(r);let i=new Si(new qi(.17,1.5,2),new ui({color:16777215,wireframe:!0}));i.position.set(e.boardX,Pl.height+.9,0),t.add(i);let a=new Si(new $i(Pl.radius,.06,8,32),new ua({color:16734751,metalness:.3,roughness:.4}));a.rotation.x=Math.PI/2,a.position.copy(e.rim),t.add(a);let o=new Si(new Yi(Pl.radius,Pl.radius*.55,1.4,12,3,!0),new ui({color:16777215,wireframe:!0,transparent:!0,opacity:.8}));o.position.set(e.rim.x,Pl.height-.7,0),t.add(o);let s=new ua({color:2830138}),c=new Si(new qi(.6,12,.6),s);c.position.set(n*(Vu+3),6,0),t.add(c);let l=new Si(new qi(Math.abs(n*(Vu+3)-e.boardX),.4,.4),s);l.position.set((n*(Vu+3)+e.boardX)/2,Fl.bottom+1.5,0),t.add(l);let u=new Si(new qi(4,3,4),new ua({color:1920936}));return u.position.set(n*(Vu+3.5),1.5,0),t.add(u),t}var qu={floor:{url:`/rip/floor.png`,marginX:6,marginZ:3},centerDisc:{x:.12,z:-2.44,width:11.5,depth:12.9},backdrop:{url:`/rip/backdrop.png`,width:149.8,height:31.9,offsetX:.35,px:[859,183]},apron:1581176},Ju={x:1.5,y:1.3},Yu={uniforms:{uTime:{value:0},uExcite:{value:.15}},target:.15,update(e){this.uniforms.uTime.value+=e;let t=this.uniforms.uExcite;t.value+=(this.target-t.value)*Math.min(1,e*(this.target>t.value?10:1.2)),this.target=Math.max(.15,this.target-e*.3)},cheer(e){this.target=Math.max(this.target,e)}};function Xu(e,[t,n]){e.onBeforeCompile=e=>{Object.assign(e.uniforms,Yu.uniforms),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uTime;
uniform float uExcite;
const vec2 uTexSize = vec2(${t.toFixed(1)}, ${n.toFixed(1)});
float crowdHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`).replace(`#include <map_fragment>`,`
#ifdef USE_MAP
  vec2 uvp = vMapUv;
  vec2 fold = 1.0 - abs(mod(uvp, 2.0) - 1.0);          // undo the mirrored repeats
  vec2 px = vec2(fold.x * uTexSize.x, (1.0 - fold.y) * uTexSize.y);
  bool crowd = px.y < 102.0;                             // the ribbon board below stays put
  bool people = px.y >= 120.0 && px.y < 168.0 && !(px.x > 300.0 && px.x < 556.0 && px.y >= 145.0);
  if (crowd || people) {
    vec2 cell = floor(px / (crowd ? vec2(6.0, 5.0) : vec2(10.0, 48.0)));
    float speed = mix(3.0, 9.0, crowdHash(cell + 7.1)) * (crowd ? 1.0 + uExcite : 0.6);
    float bounce = max(0.0, sin(uTime * speed + crowdHash(cell + 3.7) * 6.283));
    float moving = step(crowdHash(cell), crowd ? 0.2 + 0.8 * uExcite : 0.35 + 0.4 * uExcite);
    float amp = crowd ? 1.0 + 2.0 * uExcite : 1.0;
    float lift = floor(bounce * amp * moving + 0.5);
    if (crowd) lift = min(lift, floor(101.0 - px.y));      // never pull ribbon-board pixels up into the fans
    uvp.y -= max(0.0, lift) / uTexSize.y;
  }
  vec4 sampledDiffuseColor = texture2D( map, uvp );
  diffuseColor *= sampledDiffuseColor;
#endif`)}}function Zu(e){let t=e instanceof HTMLCanvasElement?new Ui(e):e;return t.colorSpace=Be,t.magFilter=a,t.minFilter=a,t.generateMipmaps=!1,t}var Qu=null,$u={};function ed(e,t,n=null){$u={left:Iu[e],right:Iu[t],gym:n?{color:Iu[n]??`#555555`,type:n}:null},Qu&&(Qu.map.dispose(),Qu.map=Zu(rd($u)))}var td=`jam`;function nd(e){td=e}var rd=e=>td===`dodge`?Bu(e):zu(e);async function id(e,t,n){let[r,a]=[null,null];await document.fonts.load(`8px "Press Start 2P"`).catch(()=>{});let o=r?qu.floor:Fu;if(e.geometry.dispose(),e.geometry=new Xi(Nl.length+2*o.marginX,Nl.width+2*o.marginZ),e.material.dispose(),e.material=new ui({map:r??Zu(rd($u))}),r||(Qu=e.material),r){let{x:e,z:t,width:r,depth:i}=qu.centerDisc;n.position.set(e,n.position.y,t),n.scale.set(r,i,1)}let s=a??Zu(Pu(td)),{width:c,height:l,offsetX:u}=a?qu.backdrop:ad,{x:d,y:f}=Ju;s.wrapS=s.wrapT=i,s.repeat.set(d,f),s.offset.set(-(d-1)/2,0);let p=new ui({map:s});Xu(p,bu);let m=new Si(new Xi(c*d,l*f),p);return m.position.set(u,l*f/2,-Hu-.3),p.depthWrite=!1,m.renderOrder=1,t.add(m),!!(r||a)}var ad={width:149.8,height:31.9,offsetX:0};function od(){let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);t.save(),t.beginPath(),t.arc(32,32,31,0,Math.PI*2),t.clip(),t.fillStyle=`#d42a2f`,t.fillRect(0,0,64,32),t.fillStyle=`#f2f2ee`,t.fillRect(0,32,64,32),t.fillStyle=`#141414`,t.fillRect(0,29,64,6),t.restore(),t.lineWidth=2,t.strokeStyle=`#141414`,t.beginPath(),t.arc(32,32,30,0,Math.PI*2),t.stroke(),t.fillStyle=`#141414`,t.beginPath(),t.arc(32,32,31*.3,0,Math.PI*2),t.fill(),t.fillStyle=`#f2f2ee`,t.beginPath(),t.arc(32,32,5.89,0,Math.PI*2),t.fill();let n=new Ui(e);n.colorSpace=Be,n.magFilter=a,n.minFilter=a,n.generateMipmaps=!1;let r=new Si(new Xi(1,1),new ui({map:n,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2}));return r.rotation.x=-Math.PI/2,r.position.y=.02,r.scale.set(11.6,11.6,1),r}function sd(e){let t=new Si(new Xi(Nl.length,Nl.width),new ui({color:13800534}));t.rotation.x=-Math.PI/2,e.add(t);let n=new Si(new Xi(Nl.length+400,Nl.width+200),new ui({color:qu.apron}));if(n.rotation.x=-Math.PI/2,n.position.y=-.02,e.add(n),td===`jam`)for(let t of Uu)e.add(Ku(t));let r=od();return e.add(r),id(t,e,r)}var cd=[`Idle`,`Walk`,`Shoot`,`Attack`,`Hop`,`Rotate`,`Pose`,`Hurt`],ld={Shoot:[`Attack`,`Hop`],Rotate:[`Hop`,`Attack`],Pose:[`Hop`],Attack:[`Shoot`,`Hop`],Hurt:[],Walk:[],Charge:[`Pose`,`Hop`]},ud={down:0,downRight:1,right:2,upRight:3,up:4,upLeft:5,left:6,downLeft:7};function dd(e){return new Promise((t,n)=>{let r=new Image;r.onload=()=>t(r),r.onerror=n,r.src=e})}function fd(e,t,n){let r=document.createElement(`canvas`);r.width=t,r.height=n;let i=r.getContext(`2d`);i.drawImage(e,0,0,t,n,0,0,t,n);let{data:a}=i.getImageData(0,0,t,n);for(let e=n-1;e>=0;e--)for(let r=0;r<t;r++)if(a[(e*t+r)*4+3]>0)return{feet:e,top:pd(a,t,n)};return{feet:n-1,top:0}}function pd(e,t,n){for(let r=0;r<n;r++)for(let n=0;n<t;n++)if(e[(r*t+n)*4+3]>0)return r;return 0}function md(e){let t=document.createElement(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);return n.filter=`hue-rotate(155deg) saturate(1.25) brightness(1.05)`,n.drawImage(e,0,0),t}var hd=new Map;function gd(e,t=3,n=!1){let r=`${e}-${t}-${n}`;return hd.has(r)||hd.set(r,(async()=>{let r=`/rip/pokemon/${e}/`,i=[...new DOMParser().parseFromString(await(await fetch(r+`AnimData.xml`)).text(),`text/xml`).querySelectorAll(`Anim`)],a=i.find(e=>e.querySelector(`Name`).textContent===`Idle`),o=a?.querySelector(`CopyOf`)?.textContent;o&&(a=i.find(e=>e.querySelector(`Name`).textContent===o));let s=+a.querySelector(`FrameWidth`).textContent,c=+a.querySelector(`FrameHeight`).textContent,l=await dd(`${r}${o??`Idle`}-Anim.png`);n&&(l=md(l));let{feet:u,top:d}=fd(l,s,c);return vd({anims:{Idle:{tex:{image:l},fw:s,fh:c,feet:u,top:d}}},t)})().catch(()=>null)),hd.get(r)}async function _d({dex:e,name:t,heightFt:n,shiny:r=!1}){let i=`/rip/pokemon/${e}/`,o=new DOMParser().parseFromString(await(await fetch(i+`AnimData.xml`)).text(),`text/xml`),s={},c=[...o.querySelectorAll(`Anim`)],l=e=>c.find(t=>t.querySelector(`Name`).textContent===e);for(let e of cd){let t=l(e);if(!t)continue;let n=t.querySelector(`CopyOf`)?.textContent;if(n&&(t=l(n)),!t)continue;let o=+t.querySelector(`FrameWidth`).textContent,c=+t.querySelector(`FrameHeight`).textContent,u=[...t.querySelectorAll(`Duration`)].map(e=>e.textContent/60),d;try{d=await dd(`${i}${n??e}-Anim.png`)}catch{continue}r&&(d=md(d));let f=new Jt(d);f.colorSpace=Be,f.magFilter=a,f.minFilter=a,f.generateMipmaps=!1,f.needsUpdate=!0;let{feet:p,top:m}=fd(d,o,c);s[e]={tex:f,fw:o,fh:c,durations:u,rows:Math.round(d.height/c),cols:Math.round(d.width/o),feet:p,top:m}}let u=s.Idle;if(!u)throw Error(`${t}: no Idle animation`);return{dex:e,name:t,heightFt:n,ftPerPx:n/(u.feet-u.top+1),anims:s}}function vd(e,t=3){let n=e.anims.Idle,r=n.tex.image,i=document.createElement(`canvas`),a=n.feet-n.top+1;i.width=n.fw*t,i.height=a*t;let o=i.getContext(`2d`);return o.imageSmoothingEnabled=!1,o.drawImage(r,0,n.top,n.fw,a,0,0,i.width,i.height),i}var yd=class{constructor(e,t,n=1){this.sprite=e,this.pk=t,this.scale=n,this.textures={};for(let[e,n]of Object.entries(t.anims)){let t=n.tex.clone();t.repeat.set(1/n.cols,1/n.rows),t.needsUpdate=!0,this.textures[e]=t}this.name=null,this.dir=ud.down,this.grow=1,this.growTarget=1,this.squash=[1,1],this.play(`Idle`)}play(e,{loop:t=!0,speed:n=1,restart:r=!1}={}){if(this.pk.anims[e]||(e=(ld[e]??[]).find(e=>this.pk.anims[e])??`Idle`),this.loop=t,this.speed=n,e===this.name&&!r)return;this.name=e,this.t=0;let i=this.pk.anims[e],a=this.pk.ftPerPx*this.scale;this.sprite.material.map=this.textures[e],this.sprite.material.needsUpdate=!0,this.base=[i.fw*a,i.fh*a],this.sprite.scale.set(this.base[0]*this.grow,this.base[1]*this.grow,1),this.sprite.center.set(.5,(i.fh-1-i.feet+.5)/i.fh)}update(e){this.grow!==this.growTarget&&(this.grow+=(this.growTarget-this.grow)*Math.min(1,e*4),Math.abs(this.growTarget-this.grow)<.005&&(this.grow=this.growTarget)),this.sprite.scale.set(this.base[0]*this.grow*this.squash[0],this.base[1]*this.grow*this.squash[1],1);let t=this.pk.anims[this.name];this.t+=e*this.speed;let n=t.durations.reduce((e,t)=>e+t,0),r=this.loop?this.t%n:Math.min(this.t,n-1e-6),i=0;for(;i<t.durations.length-1&&r>=t.durations[i];)r-=t.durations[i++];let a=Math.min(this.dir,t.rows-1);this.textures[this.name].offset.set(i/t.cols,1-(a+1)/t.rows)}get done(){let e=this.pk.anims[this.name];return!this.loop&&this.t>=e.durations.reduce((e,t)=>e+t,0)}};function bd(e,t){let n=Math.round(Math.atan2(t,e)/(Math.PI/4))&7;return[ud.right,ud.downRight,ud.down,ud.downLeft,ud.left,ud.upLeft,ud.up,ud.upRight][n]}var xd={GSW:`#0b4ea2`,LAC:`#c8102e`,LAL:`#552583`,PHX:`#e56020`,POR:`#e03a3e`,SEA:`#00653a`,SAC:`#5a2d81`,DAL:`#0053bc`,DEN:`#4fa8e0`,HOU:`#ce1141`,MIN:`#236192`,SAS:`#8a8d8f`,UTA:`#6b2c91`,ATL:`#e03a3e`,CHA:`#1d8cab`,CHI:`#ce1141`,CLE:`#860038`,DET:`#1d42ba`,IND:`#fdbb30`,MIL:`#00471b`,BOS:`#007a33`,MIA:`#98002e`,NJN:`#002a60`,NYK:`#f58426`,ORL:`#0077c0`,PHI:`#006bb6`,WAS:`#002b5c`},Sd=6.6,Cd=Nl.length/2-1,wd=Nl.width/2-1;function Td(e,t){let n=document.createElement(`canvas`);n.width=128,n.height=256;let r=n.getContext(`2d`),i=xd[e]??`#888`;r.fillStyle=`#6b4a35`,r.beginPath(),r.arc(64,34,22,0,Math.PI*2),r.fill(),r.fillRect(22,70,14,60),r.fillRect(92,70,14,60),r.fillRect(42,176,16,70),r.fillRect(70,176,16,70),r.fillStyle=i,r.fillRect(36,60,56,80),r.fillRect(36,140,56,40),r.fillStyle=`#fff`,r.font=`bold 34px sans-serif`,r.textAlign=`center`,r.fillText(String(t),64,116),r.fillStyle=`#eee`,r.fillRect(38,238,22,14),r.fillRect(68,238,22,14);let o=new Ui(n);return o.colorSpace=Be,o.magFilter=a,o.minFilter=a,o.generateMipmaps=!1,o}var Ed=class{constructor(e){this.pos=new H(0,0,8),this.vel=new H,this.facing=1,this.turbo=1,this.state=`ground`,this.vy=0,this.height=Sd,this.radius=ru.radius(Sd),this.anim=null,this.celebrateT=0,this.action=null,this.lungeT=0,this.lungeVel=new H,this.bounds=null,this.out=!1,this.sprite=new ri(new Ur({transparent:!0})),this.sprite.center.set(.5,0),this.sprite.scale.set(Sd/2,Sd,1),e.add(this.sprite),this.shadow=new Si(new Ji(1.3,24),new ui({color:0,transparent:!0,opacity:.35,depthWrite:!1})),this.shadow.rotation.x=-Math.PI/2,e.add(this.shadow)}setRatings(e,t,n,r=null){this.team=e,this.info=t,this.sprite.material.rotation=0,r?(this.anim=new yd(this.sprite,r,this.visualScale??1),this.height=r.heightFt,this.radius=ru.radius(this.height)):(this.anim=null,this.height=Sd,this.radius=ru.radius(Sd),this.sprite.material.map=Td(e.abbr,n),this.sprite.material.needsUpdate=!0,this.sprite.center.set(.5,0),this.sprite.scale.set(Sd/2,Sd,1))}celebrate(){this.celebrateT=1.2}act(e,t){this.action={name:e,t,fresh:!0}}faceToward(e){this.aim={x:e.x-this.pos.x,z:e.z-this.pos.z},Math.abs(this.aim.x)>.5&&(this.facing=Math.sign(this.aim.x))}lunge(e,t,n){this.lungeVel.set(e.x-this.pos.x,0,e.z-this.pos.z).setLength(t),this.lungeT=n,this.faceToward(e)}handPosition(e){let t=this.state===`ground`?this.height*.62:this.height+.6,n=this.state===`ground`?this.height*.17:.4;return e.set(this.pos.x+this.facing*n,this.pos.y+t,this.pos.z+.2)}get grounded(){return this.state===`ground`}jump(e){this.aim={x:e.x-this.pos.x,z:e.z-this.pos.z},this.state=`jump`,this.vy=Gl.velocity,this.vel.multiplyScalar(Gl.airControl)}dunk(e,t){this.state=`dunk`,this.dunkT=0,this.dunkFrom=this.pos.clone();let n=new H(e.x-this.pos.x,0,e.z-this.pos.z).normalize();this.dunkTo=new H(e.x-n.x*.9,e.y-this.height+.2,e.z-n.z*.9),this.aim={x:n.x,z:n.z},this.dunkApex=t,this.dunkDur=Yl.duration(this.info.dunks);let r=this.info.dunks,i=r>=6?[`double`,`flip`,`spin`,`windmill`]:r>=4?[`flip`,`spin`,`windmill`]:r>=2?[`spin`,`power`]:[`power`];this.dunkStyle=i[Math.floor(Math.random()*i.length)],this.facing=Math.sign(n.x)||this.facing}update(e,t){let n=null;if(this.action&&(this.action.t-=e,this.action.t<=0&&(this.action=null)),this.state===`ground`&&this.lungeT>0)this.lungeT-=e,this.vel.copy(this.lungeVel);else if(this.state===`ground`){let n=new H(t.x,0,t.z);n.lengthSq()>1&&n.normalize();let r=t.turbo&&this.turbo>0&&n.lengthSq()>0,i=(Bl(this.info.speed)+(r?Vl.bonus:0)-(t.hasBall?Hl:0))*(this.speedMul??1),a=n.multiplyScalar(i).sub(this.vel),o=Ul*e;a.length()>o&&a.setLength(o),this.vel.add(a);let s=Ql.unlimitedTurbo&&this.streak?.fire;this.turbo=s?1:Math.min(1,Math.max(0,this.turbo+(r?-Vl.drainPerSec:Vl.regenPerSec)*e)),t.x&&(this.facing=Math.sign(t.x))}else if(this.state===`jump`)this.vy-=Gl.gravity*e,this.pos.y+=this.vy*e,this.pos.y<=0&&(this.pos.y=0,this.state=`ground`,n=`land`);else if(this.state===`dunk`){this.dunkT+=e;let t=Math.min(1,this.dunkT/this.dunkDur),r=2*(this.dunkApex-this.height)-(this.dunkFrom.y+this.dunkTo.y)/2;this.pos.x=At.lerp(this.dunkFrom.x,this.dunkTo.x,t),this.pos.z=At.lerp(this.dunkFrom.z,this.dunkTo.z,t),this.pos.y=(1-t)*(1-t)*this.dunkFrom.y+2*(1-t)*t*r+t*t*this.dunkTo.y;let i={double:2,flip:1,spin:+!this.anim}[this.dunkStyle]??0,a=1-(1-Math.min(1,t*1.15))**2;this.sprite.material.rotation=-this.facing*a*Math.PI*2*i,t>=1&&!this.slammed&&(this.slammed=!0,n=`slam`),this.dunkT>=this.dunkDur+Yl.hang&&(this.state=`jump`,this.vy=0,this.slammed=!1,this.sprite.material.rotation=0)}if(this.state!==`dunk`){let t=this.bounds??{minX:-Cd,maxX:Cd,z:wd};this.pos.x=At.clamp(this.pos.x+this.vel.x*e,t.minX,t.maxX),this.pos.z=At.clamp(this.pos.z+this.vel.z*e,-t.z,t.z)}if(this.sprite.position.copy(this.pos),this.anim)this.animate(e);else if(this.sprite.scale.x=this.facing*Sd/2,this.state===`ground`&&!this.out){let e=this.action?(this.action.name===`Hurt`?-.25:.3)*this.facing:0;this.sprite.material.rotation=-e}this.shadow.position.set(this.pos.x,.02,this.pos.z);let r=Math.max(0,1-this.pos.y/30);return this.shadow.scale.setScalar(.5+.5*r),this.shadow.material.opacity=.35*r,n}pose(e){for(let t of[`popT`,`throwT`,`hurtT`])this[t]=Math.max(0,(this[t]??0)-e);let t=1,n=1,r=0;if(this.charge){let e=Math.min(1,this.charge.t/.95);t=1+.1*e,n=1-.09*e,r=-.2*e,e>.78&&e<.92&&(t+=Math.sin(this.charge.t*90)*.025)}else if(this.throwT>0){let e=this.throwT/.18;r=.3*e,t=1-.06*e,n=1+.08*e}else(this.catchT??0)>0&&(t=1.16,n=.84);if(this.popT>0){let e=this.popT/.2;t*=1+.2*e,n*=1+.2*e}if(this.hurtT>0){let e=this.hurtT/.22;t*=1+.14*e,n*=1-.14*e}this.anim.squash=[t,n],!this.out&&this.state!==`dunk`&&(this.sprite.material.rotation=-r*this.facing),this.hurtT>0&&(this.sprite.position.x+=Math.sin(this.hurtT*120)*.22*(this.hurtT/.22))}animate(e){let t=this.anim;this.celebrateT=Math.max(0,this.celebrateT-e),this.pose(e);let n=this.vel.lengthSq()>.01;if(this.out)t.play(`Hurt`,{loop:!1});else if(this.state===`dunk`){let e=this.dunkT/this.dunkDur;this.dunkStyle===`spin`||this.dunkStyle===`windmill`?t.play(`Rotate`,{speed:this.dunkStyle===`windmill`?.8:1.6}):t.play(e>.7?`Attack`:`Hop`,{loop:!1}),t.dir=bd(this.aim.x,this.aim.z)}else this.state===`jump`?(t.play(`Shoot`,{loop:!1}),this.aim&&(t.dir=bd(this.aim.x,this.aim.z))):this.action?(t.play(this.action.name,{loop:!1,restart:this.action.fresh}),this.action.fresh=!1,this.aim&&this.action.name!==`Hurt`&&(t.dir=bd(this.aim.x,this.aim.z))):n?(t.play(`Walk`,{speed:this.vel.length()/12}),t.dir=bd(this.vel.x,this.vel.z)):this.celebrateT>0?(t.play(`Pose`),t.dir=0):t.play(`Idle`);t.update(e)}},Dd=new H;function Od(e=null){let[t,n,r]=e&&du.kinds[e]?.look||[`#e3262e`,null,`#f4f4f4`],i=document.createElement(`canvas`);i.width=256,i.height=128;let a=i.getContext(`2d`);a.fillStyle=t,a.fillRect(0,0,256,64),a.fillStyle=r,a.fillRect(0,64,256,64);for(let r of[64,192]){if(a.fillStyle=n??t,e===`great`&&(a.fillRect(r-44,12,20,34),a.fillRect(r+24,12,20,34)),e===`ultra`&&(a.fillRect(r-40,6,13,52),a.fillRect(r+27,6,13,52),a.fillRect(r-40,6,80,10)),e===`quick`&&(a.lineWidth=13,a.strokeStyle=n,a.beginPath(),a.moveTo(r-52,6),a.lineTo(r+52,122),a.moveTo(r+52,6),a.lineTo(r-52,122),a.stroke()),e===`heavy`)for(let[e,t]of[[-46,30],[-18,16],[18,16],[46,30]])a.beginPath(),a.arc(r+e,t,11,0,Math.PI*2),a.fill();e===`heal`&&(a.beginPath(),a.ellipse(r,28,46,9,0,0,Math.PI*2),a.fill(),a.fillStyle=`#5ac8ff`,a.beginPath(),a.ellipse(r,28,30,4,0,0,Math.PI*2),a.fill()),e===`master`&&(a.beginPath(),a.arc(r-36,30,12,0,Math.PI*2),a.arc(r+36,30,12,0,Math.PI*2),a.fill(),a.fillStyle=`#ffffff`,a.font=`bold 26px monospace`,a.textAlign=`center`,a.fillText(`M`,r,38))}a.fillStyle=`#151515`,a.fillRect(0,58,256,12),a.beginPath(),a.arc(64,64,20,0,Math.PI*2),a.fill(),a.fillStyle=`#f4f4f4`,a.beginPath(),a.arc(64,64,13,0,Math.PI*2),a.fill(),a.strokeStyle=`#151515`,a.lineWidth=3,a.beginPath(),a.arc(64,64,7,0,Math.PI*2),a.stroke(),a.fillStyle=`rgba(255,255,255,0.35)`,a.beginPath(),a.ellipse(42,25.6,14,7,-.3,0,Math.PI*2),a.fill();let o=new Ui(i);return o.colorSpace=Be,o}var kd=class{constructor(e){this.pos=new H,this.vel=new H,this.state=`held`,this.holder=null,this.noPickup=0,this.dribbleT=0,this.skins=new Map,this.skin=null,this.mesh=new Si(new Qi($l.radius*$l.visualScale,24,16),new ua({map:Od(),roughness:.45})),this.mesh.add(new Si(new Qi($l.radius*$l.visualScale*1.18,16,12),new ui({color:0,side:1}))),this.halo=new Si(new Qi($l.radius*$l.visualScale*1.42,16,12),new ui({color:16777215,side:1})),this.halo.visible=!1,this.mesh.add(this.halo),e.add(this.mesh),this.skins.set(null,this.mesh.material.map),this.onSound=()=>{},this.arena={x:Nl.length/2+4,z:Nl.width/2+4,boards:!0},this.dribble=!0,this.shadow=new Si(new Ji(.45,16),new ui({color:0,transparent:!0,opacity:.3,depthWrite:!1})),this.shadow.rotation.x=-Math.PI/2,e.add(this.shadow)}setSkin(e,t=!1){e=e&&du.kinds[e]?.look?e:null,this.halo.visible=t,this.mesh.scale.setScalar((e?1.3:1)*(t?1.3:1)),e!==this.skin&&(this.skin=e,this.skins.has(e)||this.skins.set(e,Od(e)),this.mesh.material.map=this.skins.get(e),this.mesh.material.needsUpdate=!0)}give(e){this.state=`held`,this.holder=e}shoot(e,t,n,r){this.state=`flight`,this.holder=null,this.flight={start:this.pos.clone(),target:e.clone(),time:t,t:0,outcome:n,hoop:r},this.vel.subVectors(e,this.pos).addScaledVector(new H(0,-32,0),-.5*t*t).divideScalar(t),this.noPickup=.5}pass(e,t,n){this.state=`pass`,this.holder=null;let r=e.handPosition(new H),i=Math.max(.15,this.pos.distanceTo(r)/t);this.flight={start:this.pos.clone(),to:e,time:i,t:0,arc:n},this.noPickup=.2}throwAt(e,t,n){this.state=`throw`,this.holder=null;let r=Math.max(.12,this.pos.distanceTo(e)/t);this.gScale=n,this.bend=null,this.vel.subVectors(e,this.pos).divideScalar(r),this.vel.y+=16*n*r,this.noPickup=.3}knock(e){this.state=`loose`,this.holder=null,this.vel.copy(e),this.noPickup=.25}dropThrough(e){this.state=`loose`,this.pos.copy(e.rim).add(Dd.set(0,-.3,0)),this.vel.set(0,-6,0),this.noPickup=.3}rimOut(e){this.state=`loose`;let t=Dd.set(-e.side*(.5+Math.random()),0,(Math.random()-.5)*1.6).normalize(),n=5+Math.random()*5;this.vel.set(t.x*n,8+Math.random()*6,t.z*n),this.noPickup=.25}update(e){this.noPickup=Math.max(0,this.noPickup-e);let t=null;if(this.state===`held`){let t=this.holder;if(t.handPosition(this.pos),t.state===`ground`&&!t.pendingShot&&!t.action&&!this.dribble)this.dribbleT+=e*3,this.pos.y+=Math.sin(this.dribbleT)*.12;else if(t.state===`ground`&&!t.pendingShot&&!t.action){let n=Math.hypot(t.vel.x,t.vel.z),r=Math.floor(this.dribbleT+.5);this.dribbleT+=e*(2.2+n*.07),Math.floor(this.dribbleT+.5)!==r&&this.onSound(`dribble`);let i=$l.radius*$l.visualScale,a=t.pos.y+t.height*.45;this.pos.set(t.pos.x+t.facing*t.height*.2,i+(a-i)*Math.abs(Math.cos(Math.PI*this.dribbleT)),t.pos.z+.6),this.mesh.rotation.z-=e*6}}else if(this.state===`flight`){let n=this.flight;n.t+=e;let r=Math.min(n.t,n.time);this.pos.copy(n.start).addScaledVector(this.vel,r).add(Dd.set(0,-16*r*r,0)),n.t>=n.time&&(t=`arrived`)}else if(this.state===`pass`){let n=this.flight;n.t+=e;let r=Math.min(1,n.t/n.time),i=n.to.handPosition(Dd),a=this.pos.clone();this.pos.lerpVectors(n.start,i,r),this.pos.y+=4*n.arc*r*(1-r),this.vel.subVectors(this.pos,a).divideScalar(Math.max(e,1e-4)),r>=1&&(t=`caught`)}else this.state===`throw`?(this.vel.y-=32*this.gScale*e,this.bend&&(this.vel.x+=this.bend.x*e,this.vel.z+=this.bend.z*e),this.pos.addScaledVector(this.vel,e),this.pos.y<$l.radius&&(this.state=`loose`,t=`landed`),this.collide()):(this.vel.y-=32*e,this.pos.addScaledVector(this.vel,e),this.collide());return this.mesh.position.copy(this.pos),this.halo.visible&&(this.mesh.position.z+=1),this.state!==`held`&&(this.mesh.rotation.z-=this.vel.x*e*.8),this.shadow.position.set(this.pos.x,.03,this.pos.z),this.shadow.material.opacity=.3*Math.max(0,1-this.pos.y/25),t}collide(){let e=$l.radius;this.pos.y<e&&(this.pos.y=e,Math.abs(this.vel.y)>3&&this.onSound(`bounce`),this.vel.y=Math.abs(this.vel.y)<2?0:-this.vel.y*$l.bounce,this.vel.x*=$l.floorFriction,this.vel.z*=$l.floorFriction);for(let t of this.arena.boards?[-1,1]:[]){let n=t*(Nl.length/2-Fl.fromBaseline),r=t*(n-this.pos.x)<e,i=this.pos.y>Fl.bottom&&this.pos.y<Fl.bottom+Fl.height&&Math.abs(this.pos.z)<Fl.width/2;r&&i&&Math.sign(this.vel.x)===t&&Math.abs(this.pos.x)<Math.abs(n)+.5&&(this.pos.x=n-t*e,this.vel.x*=-.55,this.onSound(`board`))}let{x:t,z:n}=this.arena,r=this.arena.minX??-t,i=this.arena.maxX??t;this.pos.x<r&&(this.pos.x=r,this.vel.x*=-.5),this.pos.x>i&&(this.pos.x=i,this.vel.x*=-.5),Math.abs(this.pos.z)>n&&(this.pos.z=Math.sign(this.pos.z)*n,this.vel.z*=-.5)}canBePickedUpBy(e){return this.state!==`loose`||this.noPickup>0||e.state===`dunk`?!1:Math.hypot(this.pos.x-e.pos.x,this.pos.z-e.pos.z)<$l.pickupRadius&&this.pos.y<e.pos.y+8}},Ad=Pl.radius+.4,jd={normal:{rock:.5,ghost:0,steel:.5},fire:{fire:.5,water:.5,grass:2,ice:2,bug:2,rock:.5,dragon:.5,steel:2},water:{fire:2,water:.5,grass:.5,ground:2,rock:2,dragon:.5},electric:{water:2,electric:.5,grass:.5,ground:0,flying:2,dragon:.5},grass:{fire:.5,water:2,grass:.5,poison:.5,ground:2,flying:.5,bug:.5,rock:2,dragon:.5,steel:.5},ice:{fire:.5,water:.5,grass:2,ice:.5,ground:2,flying:2,dragon:2,steel:.5},fighting:{normal:2,ice:2,poison:.5,flying:.5,psychic:.5,bug:.5,rock:2,ghost:0,dark:2,steel:2},poison:{grass:2,poison:.5,ground:.5,rock:.5,ghost:.5,steel:0},ground:{fire:2,electric:2,grass:.5,poison:2,flying:0,bug:.5,rock:2,steel:2},flying:{electric:.5,grass:2,fighting:2,bug:2,rock:.5,steel:.5},psychic:{fighting:2,poison:2,psychic:.5,dark:0,steel:.5},bug:{fire:.5,grass:2,fighting:.5,poison:.5,flying:.5,psychic:2,ghost:.5,dark:2,steel:.5},rock:{fire:2,ice:2,fighting:.5,ground:.5,flying:2,bug:2,steel:.5},ghost:{normal:0,psychic:2,ghost:2,dark:.5},dragon:{dragon:2,steel:.5},dark:{fighting:.5,psychic:2,ghost:2,dark:.5},steel:{fire:.5,water:.5,electric:.5,ice:2,rock:2,steel:.5}},Md=e=>e?.types?.length?e.types:[`normal`];function Nd(e,t){if(!e||!t)return`normal`;let n=0;for(let r of Md(e))n=Math.max(n,Md(t).reduce((e,t)=>e*(jd[r]?.[t]??1),1));return n===0?`immune`:n>=2?`super`:n<=.5?`weak`:`normal`}function Pd(e,t,n=!1){return e===`super`?`It's super effective!`:e===`weak`?`It's not very effective...`:e===`immune`?n?`It barely affects ${t.info.name.toUpperCase()}...`:`It doesn't affect ${t.info.name.toUpperCase()}...`:null}var Fd={super:2,normal:1,weak:.5,immune:0},Id=(e,t)=>e.reduce((e,n)=>e+t.reduce((e,t)=>e+Fd[Nd(n,t)],0),0),Ld=(e,t)=>Id(e,t)-Id(t,e),Rd={normal:`NRM`,fire:`FIR`,water:`WTR`,electric:`ELC`,grass:`GRS`,ice:`ICE`,fighting:`FGT`,poison:`PSN`,ground:`GRD`,flying:`FLY`,psychic:`PSY`,bug:`BUG`,rock:`RCK`,ghost:`GHO`,dragon:`DRG`,dark:`DRK`,steel:`STL`},zd={normal:`BODY SLAM`,fire:`FLARE BLITZ`,water:`WATERFALL`,electric:`VOLT TACKLE`,grass:`WOOD HAMMER`,ice:`ICICLE CRASH`,fighting:`CLOSE COMBAT`,poison:`POISON JAB`,ground:`EARTHQUAKE`,flying:`SKY DROP`,psychic:`ZEN HEADBUTT`,bug:`MEGAHORN`,rock:`HEAD SMASH`,ghost:`PHANTOM FORCE`,dragon:`OUTRAGE`,dark:`FOUL PLAY`,steel:`HEAVY SLAM`},Bd={normal:`SWIFT`,fire:`FLAMETHROWER`,water:`HYDRO PUMP`,electric:`THUNDERBOLT`,grass:`SOLAR BEAM`,ice:`ICE BEAM`,fighting:`FOCUS BLAST`,poison:`GUNK SHOT`,ground:`MUD BOMB`,flying:`HURRICANE`,psychic:`PSYCHIC`,bug:`BUG BUZZ`,rock:`STONE EDGE`,ghost:`SHADOW BALL`,dragon:`DRACO METEOR`,dark:`DARK PULSE`,steel:`FLASH CANNON`},Vd=e=>zd[Md(e)[0]]??`BODY SLAM`,Hd=e=>Bd[Md(e)[0]]??`SWIFT`;function Ud(e){let[t,n]=e.map(e=>e.types??[`normal`]);return t.find(e=>n?.includes(e))??t[0]}var Wd={"0006":{name:`Mega Charizard X`,types:[`fire`,`dragon`]},"0065":{name:`Mega Alakazam`,types:[`psychic`]},"0094":{name:`Mega Gengar`,types:[`ghost`,`poison`]},"0150":{name:`Mega Mewtwo Y`,types:[`psychic`]},"0248":{name:`Mega Tyranitar`,types:[`rock`,`dark`]},"0319":{name:`Mega Sharpedo`,types:[`water`,`dark`]},"0323":{name:`Mega Camerupt`,types:[`fire`,`ground`]},"0448":{name:`Mega Lucario`,types:[`fighting`,`steel`]},"0475":{name:`Mega Gallade`,types:[`psychic`,`fighting`]}};function Gd(e){return Object.keys(jd).filter(t=>e.some(e=>Nd({types:[t]},e)===`super`))}var Kd={normal:`#c6c6a7`,fire:`#f5ac78`,water:`#6890f0`,grass:`#78c850`,electric:`#f8d030`,ice:`#98d8d8`,fighting:`#c03028`,poison:`#a040a0`,ground:`#e0c068`,flying:`#a890f0`,psychic:`#f85888`,bug:`#a8b820`,rock:`#b8a038`,ghost:`#705898`,dragon:`#7038f8`,dark:`#705848`,steel:`#b8b8d0`},qd=new H,Jd=class{constructor(e,t){this.ball=e,this.emit=t,this.players=[],this.teams=[]}start(e){this.teams=e.map((e,t)=>({...e,index:t,score:0,attack:Uu[+(t===0)],defend:Uu[t===0?0:1]})),this.players=[];for(let e of this.teams)e.players.forEach((t,n)=>{t.teamIndex=e.index,t.slot=n,t.team=e,t.streak={made:0,fire:!1,fireLeft:0},t.stats={pts:0,fgm:0,fga:0,tpm:0,tpa:0,dunks:0,stl:0,blk:0},t.pendingShot=null,t.stealCooldown=0,this.players.push(t)});for(let e of this.players)e.teammate=e.team.players[1-e.slot],e.opponents=this.teams[1-e.teamIndex].players,e.man=e.opponents[e.slot];this.quarter=1,this.clock=ou.quarterSeconds,this.over=!1,this.inbound=null,this.checkBall(0),this.emitScore()}checkBall(e){for(let t of this.players){let n=t.team.attack.side;t.state=`ground`,t.pos.set(-n*(t.teamIndex===e?6:2),0,t.slot===0?-6:8),t.vel.set(0,0,0),t.pendingShot=null,t.sprite.material.rotation=0}this.ball.give(this.teams[e].players[0])}startInbound(e){this.inbound={team:e,timer:ou.inboundDelay}}finishInbound(){let e=this.teams[this.inbound.team],t=e.defend.side,[n,r]=e.players;n.pos.set(t*(Yd-2),0,3),r.pos.set(t*(Yd-14),0,-6);for(let t of e.players)t.state=`ground`,t.vel.set(0,0,0),t.pendingShot=null;this.ball.give(n),this.inbound=null}emitScore(){this.emit(`score`,{teams:this.teams,quarter:this.quarter,clock:this.clock,over:this.over})}startShot(e,t){let n=e.team.attack,r=Wu(e.pos,n);t&&e.turbo>.05&&r<=Kl(e.info.dunks)?(e.pendingShot={kind:`dunk`,hoop:n,makes:e.streak.fire||Math.random()<Jl(e.info.dunks),points:2},e.dunk(n.rim,ql(e.info.dunks))):(e.pendingShot={kind:`jumper`,hoop:n},e.jump(n.rim))}releaseJumper(e){let{hoop:t}=e.pendingShot,n=Wu(e.pos,t),r=Gu(e.pos,t),i=Math.abs(e.vy)/Gl.velocity,a=Xl({distance:n,isThree:r,three:e.info.three,timing:i,onFire:e.streak.fire}),o=e.opponents.filter(t=>Qd(t.pos,e.pos)<iu.radius).sort((t,n)=>Qd(t.pos,e.pos)-Qd(n.pos,e.pos))[0]??null,s=!!o,c=o?{label:Nd(e,o),defender:o}:null;s&&!e.streak.fire&&(a*=au.contest[c.label]);let l=Math.random()<a,u=t.rim.clone();if(l)u.y+=.25;else{let e=Math.random()*Math.PI*2;u.add(qd.set(Math.cos(e)*Ad,.3,Math.sin(e)*Ad))}this.ball.shoot(u,Zl(n),l?`make`:`miss`,t),this.ball.shooter=e,this.ball.blockChecked=new Set;let d=r&&(i<.12||n>27);Object.assign(e.pendingShot,{makes:l,points:r?3:2,released:!0,effect:c,critical:d}),e.human&&this.emit(`shot`,{distance:n,isThree:r,chance:a,timing:i,makes:l,contested:s})}pass(e,t){let n=e.handPosition(new H),r=t.handPosition(new H),i=t;for(let t of e.opponents)if($d(t.pos,n,r)<eu.interceptReach&&Math.random()<eu.interceptChance(t.info.defense)){i=t;break}e.faceToward(t.pos),e.act(`Attack`,.3),this.ball.pass(i,eu.speed,eu.arc),this.emit(`pass`,{from:e,to:i}),i!==t&&(this.emit(`callout`,{text:`PICKED OFF!`,mood:`cool`}),this.emit(`intercept`,{player:i,passer:e}))}trySteal(e){let t=this.ball.holder;if(!t||t.teamIndex===e.teamIndex||e.stealCooldown>0)return;if(e.stealCooldown=tu.cooldown,e.act(`Attack`,.3),this.emit(`swipe`,{player:e}),Qd(e.pos,t.pos)>tu.reach||t.state===`dunk`){Qd(e.pos,t.pos)<tu.reach*2.5&&e.lunge(t.pos,20,.12);return}e.lunge(t.pos,20,.12);let n=Nd(e,t);Math.random()<tu.chance(e.info.defense)*au.odds[n]&&(t.pendingShot=null,t.act(`Hurt`,.5),this.ball.pass(e,45,.5),this.emit(`callout`,{text:`STOLEN!`,mood:`cool`}),e.stats.stl+=1,this.emit(`steal`,{player:e,victim:t,effect:{label:n,defender:t}}))}checkBlocks(){this.checkPreReleaseBlocks();let e=this.ball;if(!(e.state!==`flight`||e.flight.t>nu.window||!e.shooter))for(let t of e.shooter.opponents){if(t.state!==`jump`||e.blockChecked.has(t)||qd.set(t.pos.x,t.pos.y+t.height+1.2,t.pos.z).distanceTo(e.pos)>nu.reach)continue;e.blockChecked.add(t);let n=Nd(t,e.shooter);if(Math.random()<Zd(t,n)){let r=new H(e.pos.x-t.pos.x,0,e.pos.z-t.pos.z).setLength(14);r.y=-4,e.knock(r),e.shooter.act(`Hurt`,.6),t.act(`Attack`,.3),t.stats.blk+=1,this.emit(`block`,{blocker:t,shooter:e.shooter,at:e.pos.clone(),effect:{label:n,defender:e.shooter}}),e.shooter.pendingShot=null,this.emit(`callout`,{text:`REJECTED!`,mood:`dunk`});return}}}checkPreReleaseBlocks(){let e=this.ball.holder;if(!e||e.pendingShot?.kind!==`jumper`||e.pendingShot.released||e.state!==`jump`)return;let t=e.pendingShot;t.blockTried??=new Set;for(let n of e.opponents){if(n.state!==`jump`||t.blockTried.has(n)||Qd(n.pos,e.pos)>nu.preReach||n.pos.y+n.height+1.5<this.ball.pos.y-1.5)continue;t.blockTried.add(n);let r=Nd(n,e);if(Math.random()<Zd(n,r)){let t=new H(e.pos.x-n.pos.x,0,e.pos.z-n.pos.z).setLength(14);t.y=-2,this.ball.knock(t),e.act(`Hurt`,.6),n.act(`Attack`,.3),e.pendingShot=null,n.stats.blk+=1,this.emit(`block`,{blocker:n,shooter:e,at:this.ball.pos.clone(),effect:{label:r,defender:e}}),this.emit(`callout`,{text:`REJECTED!`,mood:`dunk`,shake:!0});return}}}separatePlayers(){Xd(this.players)}scored(e,t,n,r={}){e.celebrate(),e.team.score+=t,Object.assign(e.stats,{pts:e.stats.pts+t,fgm:e.stats.fgm+1,fga:e.stats.fga+1}),t===3&&(e.stats.tpm+=1,e.stats.tpa+=1),n===`dunk`&&(e.stats.dunks+=1);for(let t of e.opponents)t.streak.fire&&(this.emit(`callout`,{text:`FIRE OUT`,mood:`cool`}),this.emit(`fireOut`,{player:t})),t.streak={made:0,fire:!1,fireLeft:0};let i=e.streak;i.made+=1,i.fire?(--i.fireLeft,i.fireLeft<=0&&(e.streak={made:0,fire:!1,fireLeft:0},this.emit(`callout`,{text:`FIRE OUT`,mood:`cool`}),this.emit(`fireOut`,{player:e}))):i.made>=Ql.onFireAt?(i.fire=!0,i.fireLeft=Ql.lastsBaskets,this.emit(`callout`,{text:`${e.info.name.toUpperCase()} IS ON FIRE!`,mood:`fire`}),this.emit(`fire`,{player:e})):i.made>=Ql.heatingUpAt&&(this.emit(`callout`,{text:`HEATING UP!`,mood:`warm`}),this.emit(`heating`,{player:e})),this.emit(`make`,{player:e,hoop:e.team.attack,kind:n,points:t,onFire:i.fire,effect:r.effect,critical:r.critical}),t===3&&!i.fire&&this.emit(`callout`,r.critical?{text:`CRITICAL HIT!`,mood:`super`}:{text:`FROM DOWNTOWN!`,mood:`warm`}),this.startInbound(1-e.teamIndex),this.emitScore()}missed(e){e&&(e.stats.fga+=1,e.pendingShot?.points===3&&(e.stats.tpa+=1),e.streak.fire||(e.streak.made=0))}update(e,t){if(this.over)return;let n=this.ball;if(this.inbound)this.inbound.timer-=e,this.inbound.timer<=0&&this.finishInbound();else if(this.clock-=e,this.clock<=0)return this.endQuarter();for(let r of this.players){let i=t.get(r)??{};r.stealCooldown=Math.max(0,r.stealCooldown-e);let a=n.holder===r;i.shootPress&&r.grounded&&!r.pendingShot&&!this.inbound&&(a?this.startShot(r,i.turbo):(r.pendingShot={kind:`block`},r.jump(n.pos))),i.shootRelease&&r.pendingShot?.kind===`jumper`&&!r.pendingShot.released&&r.state===`jump`&&this.releaseJumper(r),i.pass&&!this.inbound&&(a&&r.grounded?this.pass(r,r.teammate):n.holder===r.teammate&&r.teammate.grounded&&!r.teammate.pendingShot?this.pass(r.teammate,r):this.trySteal(r));let o=r.update(e,{...i,hasBall:a});if(o===`land`&&(r.pendingShot?.kind===`jumper`&&!r.pendingShot.released&&n.holder===r&&this.releaseJumper(r),r.pendingShot?.kind===`block`&&(r.pendingShot=null)),o===`slam`&&r.pendingShot){let e=r.pendingShot,t=e.hoop.rim,i=r.opponents.find(e=>e.state===`jump`&&Qd(e.pos,t)<Yl.contestRadius&&e.pos.y+e.height+1.5>=t.y-1),a=i?Nd(r,i):`normal`;if(i&&!r.streak.fire&&Math.random()<au.stuff[a]){let o=new H(-e.hoop.side*12,-3,(Math.random()-.5)*10);n.knock(o),r.act(`Hurt`,.6),i.act(`Attack`,.3),this.missed(r),i.stats.blk+=1,this.emit(`block`,{blocker:i,shooter:r,at:t.clone(),stuff:!0,effect:{label:a,defender:i}}),this.emit(`callout`,{text:`REJECTED!`,mood:`dunk`,shake:!0})}else{this.emit(`slam`,{player:r,hoop:e.hoop,makes:e.makes});let t=i??r.opponents.filter(e=>Qd(e.pos,r.pos)<8)[0],a=t?{label:Nd(r,t),defender:t}:null;e.makes?(n.dropThrough(e.hoop),this.scored(r,2,`dunk`,{effect:a})):(n.rimOut(e.hoop),this.missed(r),this.emit(`miss`,{hoop:e.hoop}),this.emit(`callout`,{text:`REJECTED BY THE RIM`,mood:`cool`}))}r.pendingShot=null}}let r=n.update(e);if(this.checkBlocks(),r===`arrived`){let{hoop:e,outcome:t}=n.flight,r=n.shooter,i=r?.pendingShot??{};t===`make`?(n.dropThrough(e),this.scored(r,i.points??2,`jumper`,i)):(n.rimOut(e),this.missed(r),this.emit(`miss`,{hoop:e,shooter:r,effect:i.effect})),r&&(r.pendingShot=null),n.shooter=null}if(r===`caught`&&(n.give(n.flight.to),this.emit(`catch`,{player:n.holder})),this.separatePlayers(),!this.inbound&&n.state===`loose`){let e=null;for(let t of this.players)n.canBePickedUpBy(t)&&(!e||Qd(t.pos,n.pos)<Qd(e.pos,n.pos))&&(e=t);e&&n.give(e)}}endQuarter(){if(this.clock=0,this.emit(`buzzer`),this.quarter>=ou.quarters&&this.teams[0].score!==this.teams[1].score){this.over=!0;let e=this.teams[0].score>this.teams[1].score?this.teams[0]:this.teams[1];this.emit(`callout`,{text:`FINAL · ${e.name.toUpperCase()} WIN`,mood:`warm`,hold:!0})}else{for(let e of this.players)e.turbo=1;this.emit(`quarterEnd`,{quarter:this.quarter,teams:this.teams}),this.quarter+=1,this.clock=ou.quarterSeconds,this.checkBall((this.quarter+1)%2)}this.emitScore()}},Yd=47;function Xd(e){for(let t=0;t<e.length;t++)for(let n=t+1;n<e.length;n++){let r=e[t],i=e[n];if(r.state===`dunk`||i.state===`dunk`||Math.abs(r.pos.y-i.pos.y)>Math.max(r.height,i.height))continue;let a=i.pos.x-r.pos.x,o=i.pos.z-r.pos.z,s=Math.hypot(a,o)||.001,c=r.radius+i.radius-s;if(c<=0)continue;let l=Math.hypot(r.vel.x,r.vel.z),u=Math.hypot(i.vel.x,i.vel.z),d=(l+1)/(l+u+2);r.pos.x-=a/s*c*d,r.pos.z-=o/s*c*d,i.pos.x+=a/s*c*(1-d),i.pos.z+=o/s*c*(1-d)}}function Zd(e,t){return Math.min(.95,nu.chance(e.info.defense)*au.odds[t])}function Qd(e,t){return Math.hypot(e.x-t.x,e.z-t.z)}function $d(e,t,n){let r=n.x-t.x,i=n.z-t.z,a=r*r+i*i||1,o=Math.max(0,Math.min(1,((e.x-t.x)*r+(e.z-t.z)*i)/a));return Math.hypot(e.x-(t.x+r*o),e.z-(t.z+i*o))}var ef=new H,tf=class{constructor(e,t){this.p=e,this.g=t,this.spot=null,this.spotTimer=0,this.holdTime=0,this.decideAt=1.5,this.blockDelay=-1,this.releaseAt=0}think(e){let t=this.p,n=this.g,r=n.ball,i={x:0,z:0,turbo:!1};if(this.spotTimer-=e,t.pendingShot?.kind===`jumper`&&!t.pendingShot.released)return t.vy<=this.releaseAt&&(i.shootRelease=!0),i;if(!t.grounded||n.inbound)return this.inboundPositions(i);let a=r.holder,o=a===t,s=a&&a.teamIndex===t.teamIndex,c=a&&a.teamIndex!==t.teamIndex;if(o)return this.offenseWithBall(e,i);if(this.holdTime=0,r.state===`loose`){let e=Qd(t.pos,r.pos);return e<=Qd(t.teammate.pos,r.pos)||t.teammate.human?this.moveTo(i,r.pos,e>10):this.moveTo(i,this.homeSpot(),!1)}if(r.state===`flight`){let e=r.flight.hoop.rim;return ef.set(e.x-r.flight.hoop.side*7,0,(t.slot===0?-1:1)*5),this.moveTo(i,ef,!1)}return s||r.state===`pass`?this.offenseOffBall(i):c?this.defense(e,i,a):i}offenseWithBall(e,t){let n=this.p,r=n.team.attack,i=Wu(n.pos,r);this.holdTime+=e;let a=Math.min(...n.opponents.map(e=>Qd(e.pos,n.pos)));if(i<=Kl(n.info.dunks)&&n.turbo>.15&&n.info.dunks>=2&&Math.random()<.25)return t.shootPress=!0,t.turbo=!0,t;let o=a>6,s=i<12+n.info.three*2.5;if(o&&s&&this.holdTime>.4||this.holdTime>this.decideAt+2.5)return this.shoot(t),t;if(a<3&&this.holdTime>.6&&Math.random()<.03)return t.pass=!0,t;let c=r.rim.clone().setY(0);return c.x-=r.side*(n.info.dunks>=4?2:9),c.z+=(n.slot===0?-1:1)*4,this.moveTo(t,c,i>20&&n.turbo>.4)}shoot(e){e.shootPress=!0,this.releaseAt=2+(Math.random()-.5)*8,this.holdTime=0,this.decideAt=1+Math.random()*1.5}offenseOffBall(e){let t=this.p;if(!this.spot||this.spotTimer<=0){let e=t.team.attack,n=(this.g.ball.holder?.pos.z??0)>0?-8-Math.random()*10:8+Math.random()*10,r=10+Math.random()*12;this.spot=new H(e.rim.x-e.side*r,0,n),this.spotTimer=2+Math.random()*2}return this.moveTo(e,this.spot,Qd(t.pos,this.spot)>25)}defense(e,t,n){let r=this.p,i=r.man,a=r.team.defend,o=i.pos.clone(),s=ef.set(a.rim.x-i.pos.x,0,a.rim.z-i.pos.z);o.addScaledVector(s.normalize(),i===n?2.5:5);let c=Math.hypot(i.vel.x,i.vel.z),l=Qd(r.pos,o)>4,u=i===n&&c>Bl(i.info.speed)+4;this.moveTo(t,o,l||u);let d=r.opponents.find(e=>e.state===`dunk`);if(d&&r.grounded&&Qd(r.pos,r.team.defend.rim)<12&&d.dunkT>d.dunkDur-.55&&Math.random()<.35+r.info.defense*.08)return t.shootPress=!0,t;let f=r.opponents.find(e=>e.pendingShot?.kind===`jumper`&&!e.pendingShot.released);return f&&Qd(f.pos,r.pos)<7?(this.blockDelay<0&&(this.blockDelay=.08+Math.random()*.2),this.blockDelay-=e,this.blockDelay<=0&&(t.shootPress=!0,this.blockDelay=-1)):this.blockDelay=-1,i===n&&Qd(r.pos,n.pos)<4&&Math.random()<.02+r.info.defense*.004&&(t.pass=!0),t}inboundPositions(e){return e}homeSpot(){let e=this.p.team.defend;return new H(e.rim.x-e.side*12,0,this.p.slot===0?-6:6)}moveTo(e,t,n){let r=t.x-this.p.pos.x,i=t.z-this.p.pos.z,a=Math.hypot(r,i);return a>1&&(e.x=r/a,e.z=i/a),e.turbo=n&&this.p.turbo>.15,e}},nf=new H,rf=Nl.width/2,af=([e,t])=>e+Math.random()*(t-e),of=class{constructor(e,t){this.ball=e,this.emit=t,this.players=[],this.teams=[],this.mode=`dodge`}start(e,t={}){this.rules=t,this.elapsed=0,this.teams=e.map((e,t)=>({...e,index:t,score:0,side:t===0?-1:1,roundDmg:0,hpBank:0})),this.players=[];for(let e of this.teams)e.players.forEach((n,r)=>{n.teamIndex=e.index,n.slot=r,n.team=e,n.maxHp=G.hp(n.info.defense),n.stats={hits:0,ko:0,catches:0,dodges:0,throws:0,dmg:0,taken:0,perfects:0,outs:0},n.mega=+(t.megaFull===`all`||t.megaFull===e.index),n.megaUsed=!1,n.sashUsed=!1,n.dyna=null,n.megaEvolved=!1,n.order=null,n.homeBounds=e.side<0?{minX:-G.half+.5,maxX:-1,z:rf-.5}:{minX:1,maxX:G.half-.5,z:rf-.5},n.bounds=n.homeBounds,this.players.push(n)});for(let e of this.players)e.teammate=e.team.players[1-e.slot],e.opponents=this.teams[1-e.teamIndex].players;this.itemId=0,this.dropSide=Math.random()<.5?-1:1,this.ball.arena={x:G.half,z:rf,boards:!1},this.ball.dribble=!1,this.quarter=1,this.over=!1,this.startRound(0),this.emitScore()}startRound(e){this.clock=G.roundSeconds,this.sudden=!1;for(let e of this.teams)e.roundDmg=0,e.holdT=0;for(let e of this.players){let t=e.team.side;e.hp=e.maxHp,e.out=!1,e.field=!1,e.fieldIn=0,e.bounds=e.homeBounds,e.fx={burnT:0,poisonT:0,slowT:0,frozenT:0,stickyT:0,confuseT:0,armorT:0,flinchT:0,dot:0,tick:0},e.state=`ground`,e.vel.set(0,0,0),e.pos.set(t*(e.slot===0?10:20),0,e.slot===0?-7:8),e.pendingShot=null,e.charge=null,e.streak={made:0,fire:!1,fireLeft:0},e.catchT=e.catchCd=e.dodgeT=e.dodgeCd=e.dodgeCreditT=0,e.dodgeFrom=null,e.ballT=0,e.turbo=1,e.sprite.material.rotation=0,e.sprite.material.opacity=1,e.faceToward(nf.set(-t*10,0,e.pos.z))}for(let e of this.players)e.dyna&&this.endDynamax(e,!0),e.buffs={speedT:0,ball:null,gem:null,counter:!1},e.speedMul=G.runScale(e.info.speed);this.items=[],this.dropIn=af(du.every),this.weather=this.rules.weather?{kind:this.rules.weather,t:1/0}:null,this.weatherIn=af(vu.every),this.freeze=0,this.toxicT=0,this.walls(),this.ball.give(this.teams[e].players[0]),this.inbound={team:e,timer:G.startDelay}}emitScore(){this.emit(`score`,{teams:this.teams,quarter:this.quarter,clock:this.clock,over:this.over})}active(e){return e.filter(e=>!e.out)}fielders(){return this.players.filter(e=>e.field)}walls(){let e=e=>this.players.some(t=>t.field&&Math.sign(t.pos.x)===e);this.ball.arena.minX=-(G.half+(e(-1)?G.field.depth:0)),this.ball.arena.maxX=G.half+(e(1)?G.field.depth:0)}order(e){let t=e.teammate;if(!t||t.human||t.out)return;let n=[...this.active(e.opponents).map(e=>({kind:`focus`,target:e})),{kind:`feed`},null];t.order=n[(n.findIndex(e=>(e?.kind??null)===(t.order?.kind??null)&&e?.target===t.order?.target)+1)%n.length],this.emit(`order`,{player:e,mate:t,order:t.order})}holdLeft(e){return G.holdLimit-(e.holdT??0)}aimTarget(e,t=0){let n=this.active(e.opponents);return n.length<2?n[0]??null:t?n.slice().sort((e,n)=>(e.pos.z-n.pos.z)*t).at(-1):n.slice().sort((t,n)=>Qd(t.pos,e.pos)-Qd(n.pos,e.pos))[0]}startCharge(e){e.charge={t:0,aim:null,target:null,power:!1,steer:0,style:`straight`},e.act(`Charge`,99),this.emit(`charge`,{player:e})}resolveAim(e,t=null,n=null,r=0){if(n&&!n.out)return{target:n,dir:null};if(!t||!t.x&&!t.z)return{target:this.aimTarget(e,r),dir:null};let i=Math.hypot(t.x,t.z),a=t.x/i,o=t.z/i,s=G.assist,c=null;for(let t of this.active(e.opponents)){let n=t.pos.x-e.pos.x,r=t.pos.z-e.pos.z,i=Math.abs(Math.atan2(a*r-o*n,a*n+o*r));i<s&&(s=i,c=t)}return c?{target:c,dir:null}:{target:null,dir:{x:a,z:o}}}quality(e,t=null){let[n,r]=hu(t);return e>=1?`wild`:e>r?`strong`:e>=n?`perfect`:e<G.quality.weak.below?`weak`:`good`}releaseThrow(e){let t=e.charge;e.charge=null;let n=t.t/G.meter.fill,r=this.quality(n,e),i=G.quality[r],a=fu[e.held]??null,o=a?.lock??t.style,s=su[o]??su.straight,c=t.power&&(e.turbo>=G.power.cost||e.streak.fire);c&&!e.streak.fire&&(e.turbo-=G.power.cost);let l=r===`perfect`,{target:u,dir:d}=this.resolveAim(e,t.aim,t.target,t.steer),{ball:f,gem:p,counter:m}=e.buffs,h=f?du.kinds[f]:null,g=p??e.types?.[0]??`normal`,_=c?lu[g]??null:null,v=G.throwSpeed(e.info.three)*i.speed*s.speed*(c?G.power.speed:1);e.streak.fire&&(v*=1.15),h&&(v*=h.speed??1),m&&(v*=gu.speed);let y=!!(a?.quick&&e.ballT<=a.quick.within);v*=(a?.speed??1)*(y?a.quick.speed:1),Object.assign(e.buffs,{ball:null,gem:null,counter:!1});let b=e.handPosition(new H),x=u?new H(u.pos.x,u.height*.5,u.pos.z):new H(e.pos.x+d.x*40,2.5,e.pos.z+d.z*40),S=b.distanceTo(x)/v;u&&x.addScaledVector(nf.set(u.vel.x,0,u.vel.z),S*G.lead);let C=(_?.sure||h?.sure?0:1)*(e.fx.confuseT>0?3:1),w=i.scatter*G.armScatter(e.info.three)*Math.sqrt(Math.random())*C,T=Math.random()*Math.PI*2;if(x.x+=Math.cos(T)*w*.4,x.z+=Math.sin(T)*w,e.faceToward(x),this.ball.pos.copy(b),this.ball.throwAt(x,v,s.gravity??G.gravity),s.bend){let e=this.ball.vel,t=Math.hypot(e.x,e.z)||1,n=s.bend*(Math.random()<.5?-1:1),r=e.x/t,i=e.z/t,a=b.distanceTo(x)/(t*Math.cos(n)),o=-2*t*Math.sin(n)/a;e.set(t*(r*Math.cos(n)-i*Math.sin(n)),e.y,t*(r*Math.sin(n)+i*Math.cos(n))),this.ball.bend={x:-i*o,z:r*o}}this.ball.thrower=e,this.ball.throwInfo={power:c,critical:l,damage:i.damage,ball:f,gem:p,counter:m,arm:e.info.three,heavy:e.info.dunks,hit:new Set,style:o,sig:_,type:g,uncatchable:s.catch===0||!!_?.uncatchable||h?.catch===0,unseen:!!_?.unseen},e.act(`Attack`,.3),e.throwT=.18,e.stats.throws+=1,l&&(e.stats.perfects+=1),this.emit(`throw`,{player:e,target:u,power:c,critical:l,quality:r,level:n,style:o,ball:f,quick:y})}pass(e,t){e.faceToward(t.pos),e.act(`Attack`,.3),this.ball.pass(t,t.field||e.field?70:55,t.field||e.field?2.6:1.2),this.emit(`pass`,{from:e,to:t})}dodge(e,t){if(e.dodgeCd>0||e.turbo<G.dodge.cost||e.fx.stickyT>0||e.fx.frozenT>0||e.fx.flinchT>0)return;e.turbo-=G.dodge.cost,e.dodgeCd=G.dodgeCooldown(e.info.speed)*(fu[e.held]?.dodgeCd??1),e.dodgeT=G.dodge.invuln,e.dodgeFrom={x:e.pos.x,z:e.pos.z},e.dodgeCreditT=G.dodge.credit;let n=t.x??0,r=t.z??0;!n&&!r&&(r=e.pos.z>this.ball.pos.z?1:-1),e.lunge(nf.set(e.pos.x+n,0,e.pos.z+r),G.dodge.speed*G.runScale(e.info.speed),G.dodge.time),this.emit(`dodgeStep`,{player:e})}dodged(e,t){e.dodgeCreditT=0,e.stats.dodges+=1,this.gainMega(e,_u.gain.dodge),this.emit(`dodged`,{player:e,thrower:t}),this.emit(`callout`,{text:`DODGED!`,mood:`cool`})}checkHits(){let e=this.ball,t=e.thrower;if(e.state===`throw`&&t)for(let n of this.active(t.opponents)){if(e.throwInfo.hit.has(n))continue;let r=n.radius*.75+.5+(su[e.throwInfo.style]?.reach??0),i=e.pos.y>=n.pos.y-.3&&e.pos.y<=n.pos.y+n.height+.3;if(!e.throwInfo.unseen&&n.dodgeCreditT>0&&n.dodgeFrom&&i&&Math.hypot(e.pos.x-n.dodgeFrom.x,e.pos.z-n.dodgeFrom.z)<r+.4){e.throwInfo.hit.add(n),this.dodged(n,t);continue}if(Qd(e.pos,n.pos)>r||!i)continue;if(e.throwInfo.hit.add(n),n.dodgeT>0&&!e.throwInfo.unseen){this.dodged(n,t);continue}let a=Nd(this.attacker(t,e.throwInfo),n),o={label:a,defender:n};if(n.catchT>0&&!e.throwInfo.uncatchable){let r=(G.catchChance(n.info.defense)+(this.rules.catchBonus??0))*G.catchOdds[a]*G.armCatch(e.throwInfo.arm)*G.powerCatch(e.throwInfo.heavy)*(su[e.throwInfo.style]?.catch??1);if(e.throwInfo.power&&(r*=.7),e.throwInfo.ball&&(r*=du.kinds[e.throwInfo.ball].catch??1),e.throwInfo.counter&&(r*=gu.catch),t.streak.fire&&(r*=.5),n.teammate.out&&(r*=G.clutchCatch),Math.random()<r)return this.caught(n,t,o)}return this.hit(n,t,o)}}caught(e,t,n){e.catchT=0,this.ball.give(e),this.ball.thrower=null,e.act(`Attack`,.25),e.popT=.2,e.stats.catches+=1,e.buffs.counter=!0,this.gainMega(e,_u.gain.catch),e.celebrate(),this.breakStreak(t);let r=e.teammate.out?this.revive(e.teammate):null;this.emit(`grab`,{player:e,thrower:t,effect:n,revived:r}),this.emit(`callout`,r?{text:`${r.info.name.toUpperCase()} IS BACK!`,mood:`warm`}:{text:`CAUGHT IT!`,mood:`cool`})}toField(e){let t=-e.team.side,n=G.half+1.2,r=G.half+G.field.depth-1;e.field=!0,e.bounds=t<0?{minX:-r,maxX:-n,z:rf-.5}:{minX:n,maxX:r,z:rf-.5},e.pos.set(t*(G.half+3),0,At.clamp(e.pos.z,-rf+2,rf-2)),e.vel.set(0,0,0),e.state=`ground`,e.sprite.material.rotation=0,e.sprite.material.opacity=.82,e.faceToward(nf.set(0,0,e.pos.z)),e.popT=.2,this.walls(),this.emit(`outfield`,{player:e})}revive(e){return e.out=!1,e.field&&(e.field=!1,e.bounds=e.homeBounds,e.charge=null,e.pos.set(e.team.side*18,0,e.pos.z),this.walls()),e.fieldIn=0,e.hp=Math.round(e.maxHp*G.reviveHp),e.state=`ground`,e.sprite.material.rotation=0,e.sprite.material.opacity=1,e.catchT=e.catchCd=e.dodgeT=e.dodgeCd=e.dodgeCreditT=0,e.act(`Pose`,.8),e.popT=.2,e}hit(e,t,n){let r=this.ball,{power:i,critical:a,sig:o}=r.throwInfo,s=r.throwInfo.ball?du.kinds[r.throwInfo.ball]:null,c=fu[t.held]??null,l=fu[e.held]??null,u=o?.pierce?Math.max(1,G.typeMult[n.label]):G.typeMult[n.label],d=Math.min(G.maxMult,u*r.throwInfo.damage*(a?G.critDamage:1)*(i?G.power.damage:1)*(t.streak.fire?G.fireDamage:1)*(t.dyna?_u.dynamax.damage:1)*this.weatherMult(this.attacker(t,r.throwInfo))*(r.throwInfo.counter?gu.damage:1)*(su[r.throwInfo.style]?.damage??1)*(o?.damage??1)*(s?.damage??1)*(c?.fastball&&r.throwInfo.style===`straight`?c.fastball:1)),f=Math.round(G.damage(t.info.dunks)*d*(t.dmgScale??1)*(t.field?G.field.damage:1)*(e.fx.armorT>0?lu.steel.armorCut:1)),p=r.pos.clone(),m=G.rebound.time,h=t.team.side*af(G.rebound.depth),g=At.clamp(r.pos.z*.5+(Math.random()-.5)*12,-rf+3,rf-3);r.knock(nf.set((h-r.pos.x)/m,16*m-r.pos.y/m,(g-r.pos.z)/m)),r.noPickup=m*.6,r.thrower=null;let _=!!(l?.sash&&!e.sashUsed&&!this.sudden&&e.hp>1&&f>=e.hp);_&&(f=Math.max(1,Math.ceil(e.hp)-1),e.sashUsed=!0);let v={player:t,victim:e,dmg:f,effect:n,critical:a,power:i,gem:r.throwInfo.gem,counter:r.throwInfo.counter,at:p,style:r.throwInfo.style,ball:r.throwInfo.ball,leeched:0};if(f===0){this.emit(`hit`,v),this.emit(`callout`,{text:`NO EFFECT`,mood:`cool`});return}e.hp=_?1:Math.max(0,e.hp-f),e.charge=null,e.act(`Hurt`,.55),e.hurtT=.22,s?.shove?e.lunge(nf.set(e.pos.x+e.team.side*s.shove,0,e.pos.z),30,s.shove/30):e.lunge(nf.set(e.pos.x+e.team.side*3,0,e.pos.z),16,.12),s?.leech&&!t.out&&(v.leeched=Math.min(t.maxHp-t.hp,Math.round(f*s.leech)),t.hp+=v.leeched);let y=[];if(_&&y.push({player:e,kind:`sash`}),c?.bell&&a&&!t.out){let e=Math.min(t.maxHp-Math.ceil(t.hp),Math.round(f*c.bell));e>0&&(t.hp+=e,y.push({player:t,kind:`bell`,heal:e}))}if(c?.flinch&&a&&e.hp>0&&(e.fx.flinchT=Math.max(e.fx.flinchT,c.flinch),e.catchT=0,y.push({player:t,kind:`rock`,victim:e})),l?.recoil&&!t.out){let n=Math.min(Math.ceil(t.hp)-1,Math.max(1,Math.round(f*l.recoil)));n>0&&(t.hp-=n,y.push({player:e,kind:`helmet`,victim:t,dmg:n}))}t.stats.hits+=1,t.stats.dmg+=f,e.stats.taken+=f,t.team.roundDmg+=f,this.gainMega(t,_u.gain.hit+(a||n.label===`super`?_u.gain.super:0)),this.gainMega(e,_u.gain.hurt),this.emit(`hit`,v);for(let e of y)this.emit(`held`,{...e,item:e.player.held});r.throwInfo.counter?this.emit(`callout`,{text:`COUNTER!`,mood:`fire`}):a?this.emit(`callout`,{text:`CRITICAL HIT!`,mood:`super`}):n.label===`super`&&this.emit(`callout`,{text:`SUPER EFFECTIVE!`,mood:`super`}),this.streak(t),o&&this.signature(o,r.throwInfo.type,t,e,f),e.hp<=0&&this.faint(e,t),this.sudden&&!this.over&&this.active(e.team.players).length&&this.endRound(t.team)}signature(e,t,n,r,i){let a=r.fx;if(e.burn&&(a.burnT=e.burn,a.dot=e.dot),e.poison&&(a.poisonT=e.poison,a.dot=e.dot),e.slow&&(a.slowT=e.slow),e.freeze&&(a.frozenT=e.freeze,r.charge=null),e.sticky&&(a.stickyT=e.sticky),e.confuse&&(a.confuseT=e.confuse),e.drain&&(r.turbo=Math.max(0,r.turbo-e.drain),r.lunge(nf.set(r.pos.x+r.team.side*8,0,r.pos.z),30,e.push/30)),e.leech&&(n.hp=Math.min(n.maxHp,n.hp+Math.round(i*e.leech))),e.tailwind)for(let t of n.team.players)t.out||(t.buffs.speedT=Math.max(t.buffs.speedT,e.tailwind));if(e.armor&&(n.fx.armorT=e.armor),e.steal){let t=Math.min(r.mega,e.steal);r.mega-=t,this.gainMega(n,t),n.turbo=Math.min(1,n.turbo+.3)}let o=null;if(e.splash&&(o=this.active(r.team.players).find(e=>e!==r&&!(e.types??[]).includes(`flying`))??null,o)){let t=Math.max(1,Math.round(i*e.splash));o.hp=Math.max(1,o.hp-t),o.hurtT=.22,n.stats.dmg+=t,this.emit(`dot`,{player:o,dmg:t,kind:`quake`})}this.emit(`signature`,{player:n,victim:r,sig:e,type:t,splashed:o})}updateStatus(e,t){let n=e.fx;for(let e of[`slowT`,`frozenT`,`stickyT`,`confuseT`,`armorT`,`flinchT`])n[e]=Math.max(0,n[e]-t);let r=n.burnT>0||n.poisonT>0;if(n.burnT=Math.max(0,n.burnT-t),n.poisonT=Math.max(0,n.poisonT-t),r&&!e.out&&(n.tick+=t,n.tick>=.5)){n.tick-=.5;let t=Math.min(e.hp-1,n.dot);t>0&&(e.hp-=t,this.emit(`dot`,{player:e,dmg:t,kind:n.burnT>0?`burn`:`poison`}))}}streak(e){for(let t of e.opponents)this.breakStreak(t);let t=e.streak;t.made+=1,t.fire?--t.fireLeft<=0&&this.breakStreak(e):t.made>=Ql.onFireAt?(t.fire=!0,t.fireLeft=Ql.lastsBaskets,this.emit(`callout`,{text:`${e.info.name.toUpperCase()} IS ON FIRE!`,mood:`fire`}),this.emit(`fire`,{player:e})):t.made>=Ql.heatingUpAt&&(this.emit(`callout`,{text:`HEATING UP!`,mood:`warm`}),this.emit(`heating`,{player:e}))}breakStreak(e){e.streak.fire&&(this.emit(`callout`,{text:`FIRE OUT`,mood:`cool`}),this.emit(`fireOut`,{player:e})),e.streak={made:0,fire:!1,fireLeft:0}}faint(e,t){e.out=!0,e.hp=0,e.stats.outs+=1,e.charge=null,e.order=null,e.fieldIn=this.rules.noField?0:G.field.delay,e.sprite.material.rotation=e.facing*Math.PI/2,e.sprite.material.opacity=.6,this.ball.holder===e&&this.ball.knock(nf.set(0,6,0)),this.breakStreak(e),t.stats.ko+=1,this.emit(`faint`,{player:e,by:t}),this.emit(`callout`,{text:`${e.info.name.toUpperCase()} FAINTED!`,mood:`dunk`,shake:!0}),this.active(e.team.players).length||this.endRound(t.team)}endRound(e){if(this.sudden=!1,e.score+=1,e.hpBank+=e.players.reduce((e,t)=>e+t.hp/t.maxHp,0)/e.players.length,this.emit(`whistle`,{long:!0}),this.emitScore(),e.score>=G.roundsToWin)return this.over=!0,this.emit(`callout`,{text:`${e.name.toUpperCase()} WIN!`,mood:`warm`,hold:!0}),this.emitScore();this.emit(`quarterEnd`,{quarter:this.quarter,teams:this.teams,winner:e}),this.quarter+=1,this.startRound(1-e.index)}timeUp(){this.clock=0;let[e,t]=this.teams.map(e=>e.players.reduce((e,t)=>e+t.hp/t.maxHp,0));Math.abs(e-t)<.01&&([e,t]=this.teams.map(e=>e.roundDmg)),Math.abs(e-t)<.01?(this.sudden=!0,this.emit(`whistle`,{}),this.emit(`sudden`,{}),this.emit(`callout`,{text:`SUDDEN DEATH!`,mood:`fire`})):(this.emit(`timeUp`,{winner:this.teams[e>t?0:1]}),this.endRound(this.teams[e>t?0:1]))}holdTurnover(e){e.team.holdT=0,e.act(`Hurt`,.4);let t=.8,n=-e.team.side*(5+Math.random()*8);this.ball.knock(nf.set((n-this.ball.pos.x)/t,16*t-this.ball.pos.y/t,(Math.random()-.5)*10)),this.ball.noPickup=t*.6,this.breakStreak(e),this.emit(`whistle`,{}),this.emit(`holdOut`,{player:e}),this.emit(`callout`,{text:`HELD TOO LONG!`,mood:`cool`})}attacker(e,t){return t?.gem?{types:[t.gem]}:e}dropItem(){let e=this.dropSide;this.dropSide=-e;let t=Object.entries(du.kinds),n=Math.random()*t.reduce((e,[,t])=>e+t.weight,0),[r]=t.find(([,e])=>(n-=e.weight)<0)??t[0],i=this.active(this.teams.find(t=>t.side===-e).players),a=Gd(i.length?i:this.teams.find(t=>t.side===-e).players),o=r===`gem`?a[Math.floor(Math.random()*a.length)]??`normal`:null,s={id:++this.itemId,kind:r,gem:o,side:e,x:e*(4+Math.random()*(G.half-9)),z:(Math.random()*2-1)*(rf-5),t:0,landed:!1};this.items.push(s),this.emit(`itemDrop`,{item:s})}updateItems(e){if(!this.inbound){this.dropIn-=e,this.dropIn<=0&&(this.dropIn=af(du.every),this.items.length<du.max&&this.dropItem());for(let t of this.items.slice()){if(t.t+=e,!t.landed&&t.t>=du.fall&&(t.landed=!0,this.emit(`itemLand`,{item:t})),t.t>du.fall+du.life){this.items.splice(this.items.indexOf(t),1);continue}if(!t.landed)continue;let n=this.active(this.players).find(e=>Math.hypot(e.pos.x-t.x,e.pos.z-t.z)<du.reach&&e.pos.y<3);n&&(this.items.splice(this.items.indexOf(t),1),this.useItem(n,t))}}}useItem(e,t){let n=du.kinds[t.kind],r={player:e,item:t,kind:t.kind},i=e.hp;t.kind===`potion`&&(e.hp=Math.min(e.maxHp,e.hp+n.heal)),t.kind===`xspeed`&&(e.buffs.speedT=n.time),n.ball&&(e.buffs.ball=t.kind),t.kind===`gem`&&(e.buffs.gem=t.gem),r.heal=e.hp-i,e.celebrate(),this.emit(`item`,r)}gainMega(e,t){if(e.megaUsed||e.out)return;let n=e.mega;e.mega=Math.min(1,e.mega+t),n<1&&e.mega>=1&&this.emit(`megaReady`,{player:e})}canMega(e){return e.mega>=1&&!e.megaUsed&&!e.out&&e.grounded&&!e.charge&&!this.inbound&&!this.freeze}megaEvolve(e){e.megaUsed=!0,e.mega=0,this.freeze=_u.freeze;let t=e.megaForm;if(!t?.pk)return this.dynamax(e);let n={pk:e.anim?.pk??null,types:e.types,info:e.info,maxHp:e.maxHp};e.anim=new yd(e.sprite,t.pk,e.visualScale??1),e.height=t.pk.heightFt,e.radius=ru.radius(e.height),e.types=t.types;let r=_u.boost;e.info={...e.info,three:Math.min(6,e.info.three+r.three),dunks:Math.min(6,e.info.dunks+r.dunks),defense:Math.min(6,e.info.defense+r.defense)};let i=e.hp/e.maxHp;e.maxHp=G.hp(e.info.defense),e.hp=Math.round(e.maxHp*i),e.megaEvolved=!0,e.act(`Pose`,_u.freeze),this.emit(`mega`,{player:e,form:t,before:n})}dynamax(e){let t=_u.dynamax;e.dyna={t:t.time+(e.dynaBonus??0),height:e.height,radius:e.radius},e.height*=t.scale,e.radius*=1.35,e.anim&&(e.anim.growTarget=t.scale),e.maxHp=Math.round(e.maxHp*t.hp),e.hp=Math.round(e.hp*t.hp),this.emit(`dynamax`,{player:e})}endDynamax(e,t=!1){let n=_u.dynamax;e.height=e.dyna.height,e.radius=e.dyna.radius,e.anim&&(e.anim.growTarget=1),e.maxHp=Math.round(e.maxHp/n.hp),e.out||(e.hp=Math.max(1,Math.min(e.maxHp,Math.round(e.hp/n.hp)))),e.dyna=null,t||this.emit(`dynamaxEnd`,{player:e})}weatherMult(e){let t=e.types??[`normal`];if(!this.weather)return 1;let n=this.weather.kind===`rain`?`water`:`fire`,r=this.weather.kind===`rain`?`fire`:`water`;return t.includes(n)?vu.boost:t.includes(r)?vu.cut:1}updateWeather(e){this.inbound||this.rules.weather||(this.weather?(this.weather.t-=e,this.weather.t<=0&&(this.emit(`weatherEnd`,{kind:this.weather.kind}),this.weather=null)):(this.weatherIn-=e,this.weatherIn>0||(this.weatherIn=af(vu.every),this.weather={kind:Math.random()<.5?`rain`:`sun`,t:vu.lasts},this.emit(`weather`,{kind:this.weather.kind}))))}update(e,t){if(this.over)return;let n=this.ball,r=this.rules;if(this.freeze>0){this.freeze=Math.max(0,this.freeze-e);return}if(this.inbound)this.inbound.timer-=e,this.inbound.timer<=0&&(this.inbound=null,this.emit(`callout`,{text:`BATTLE!`,mood:`dunk`}),this.emit(`whistle`,{}));else if(!this.sudden&&(this.elapsed+=e,r.noClock||(this.clock-=e),this.clock<=0)){this.timeUp();return}let i=n.holder,a=i?.team??(n.state===`pass`?n.flight.to.team:null);for(let e of this.teams)e!==a&&(e.holdT=0);if(a&&!this.inbound&&!i?.charge&&!r.noHold&&(a.holdT+=e,a.holdT>=G.holdLimit&&i&&(!i.out||i.field)&&this.holdTurnover(i)),r.toxic&&!this.inbound&&(this.toxicT+=e,this.toxicT>=1)){--this.toxicT;for(let e of this.active(this.players))e.hp>1&&(e.hp=Math.max(1,e.hp-r.toxic))}if(r.regen&&!this.inbound)for(let t of this.active(this.players))t.hp=Math.min(t.maxHp,t.hp+r.regen*e);for(let r of this.players){for(let t of[`catchT`,`catchCd`,`dodgeT`,`dodgeCd`,`dodgeCreditT`])r[t]=Math.max(0,r[t]-e);r.buffs.speedT=Math.max(0,r.buffs.speedT-e),r.ballT=i===r&&!this.inbound?r.ballT+e:0;let a=fu[r.held]?.regen;if(a&&!r.out&&!this.inbound&&(r.hp=Math.min(r.maxHp,r.hp+a*e)),this.updateStatus(r,e),r.dyna&&(r.dyna.t-=e)<=0&&this.endDynamax(r),r.speedMul=G.runScale(r.info.speed)*(r.buffs.speedT>0?du.kinds.xspeed.boost:1)*(r.dyna?_u.dynamax.speed:1)*(r.fx.slowT>0?uu.slow:1),r.out&&!r.field&&(r.fieldIn>0&&!this.inbound&&(r.fieldIn-=e)<=0&&!r.teammate.out&&this.toField(r),!r.field)){r.update(e,{x:0,z:0});continue}let o=this.inbound||r.fx.frozenT>0?{}:t.get(r)??{};if(r.fx.confuseT>0&&(o.x||o.z)&&(o={...o,x:-(o.x??0),z:-(o.z??0)}),o.mega&&this.canMega(r)){this.megaEvolve(r);return}o.order&&!r.out&&this.order(r);let s=n.holder===r;r.charge&&!s&&(r.charge=null,r.action=null),o.shootPress&&r.grounded&&!r.charge&&(s?this.startCharge(r):r.catchCd<=0&&!r.field&&!(r.fx.flinchT>0)&&(r.catchT=G.catchWindow,r.catchCd=G.catchCooldown,r.faceToward(n.state===`throw`?n.pos:nf.set(0,0,r.pos.z)),r.act(`Charge`,G.catchWindow),this.emit(`catchStance`,{player:r})));let c=o;if(r.charge){let t=r.charge;o.aim&&(t.aim=o.aim),o.target&&(t.target=o.target),o.turbo&&(t.power=!0);let n=fu[r.held]?.lock??null;o.style&&su[o.style]&&!n&&(t.style=o.style),o.pass&&(n||(t.style=cu[(cu.indexOf(t.style)+1)%cu.length]),this.emit(`style`,{player:r,style:t.style,locked:!!n})),o.z&&Math.abs(o.z)>.3&&(t.steer=Math.sign(o.z)),t.t+=e,t.aim&&r.faceToward(nf.set(r.pos.x+t.aim.x,0,r.pos.z+t.aim.z)),c={...o,x:(o.x??0)*G.meter.walk,z:(o.z??0)*G.meter.walk,turbo:!1},(o.shootRelease||t.t>=G.meter.fill+G.meter.overhold)&&this.releaseThrow(r)}else if(o.pass&&r.grounded){let e=r.teammate;s&&(!e.out||e.field)?this.pass(r,e):n.holder===e&&e.grounded&&!e.charge?this.pass(e,r):!s&&!r.field&&this.dodge(r,o)}r.update(e,{...c,hasBall:n.holder===r})}let o=n.update(e);if(this.checkHits(),!this.over){if(o===`landed`&&n.thrower&&(this.emit(`miss`,{shooter:n.thrower}),n.thrower=null),o===`caught`){let e=n.flight.to;e.out&&!e.field?n.knock(nf.set(0,4,0)):(n.give(e),this.emit(`catch`,{player:e}))}if(Xd(this.active(this.players)),r.noItems||this.updateItems(e),r.noWeather||this.updateWeather(e),!this.inbound&&n.state===`loose`){let e=Math.abs(n.pos.x)>G.half+.4;e&&!this.players.some(e=>e.field&&Math.sign(e.pos.x)===Math.sign(n.pos.x))&&(n.pos.x=Math.sign(n.pos.x)*(G.half-1),n.vel.x=-Math.sign(n.pos.x)*6);let t=null,r=e?this.fielders().filter(e=>Math.sign(e.pos.x)===Math.sign(n.pos.x)):this.active(this.players);for(let e of r)n.canBePickedUpBy(e)&&(!t||Qd(e.pos,n.pos)<Qd(t.pos,n.pos))&&(t=e);t&&n.give(t)}}}},sf=Nl.width/2,cf=class{constructor(e,t){this.p=e,this.g=t,this.spot=null,this.spotTimer=0,this.holdTime=0,this.decideAt=.8,this.releaseAt=0,this.target=null,this.power=!1,this.passed=!1,this.style=`straight`,this.read=null}get level(){return yu[this.p.cpuLevel]??yu.mate}think(e){let t=this.decide(e),n=this.p;return this.g.canMega(n)&&(this.g.ball.holder===n||Math.random()<e*.5)&&(t.mega=!0),t}decide(e){let t=this.p,n=this.g,r=n.ball,i={x:0,z:0,turbo:!1};if(this.spotTimer-=e,t.out&&!t.field)return i;if(t.charge)return i.target=this.target,i.turbo=this.power,i.style=this.style,t.charge.t/G.meter.fill>=this.releaseAt&&(i.shootRelease=!0),i;if(!t.grounded||n.inbound)return i;if(t.field)return this.outfield(e,i);if(r.holder===t)return this.withBall(e,i);if(this.holdTime=0,this.passed=!1,r.state===`throw`&&r.thrower?.teamIndex!==t.teamIndex&&this.react(i))return i;let a=t.team.side,o=(Math.sign(r.pos.x)===a||Math.abs(r.pos.x)<1.5)&&Math.abs(r.pos.x)<G.half+.4;if(r.state===`loose`&&o){let e=t.teammate,n=Qd(t.pos,r.pos);if(e.out||n<=Qd(e.pos,r.pos))return this.moveTo(i,r.pos,n>12)}let s=n.items.filter(e=>e.side===a).sort((e,n)=>Math.hypot(e.x-t.pos.x,e.z-t.pos.z)-Math.hypot(n.x-t.pos.x,n.z-t.pos.z))[0];if(s){let e=Math.hypot(s.x-t.pos.x,s.z-t.pos.z),r=t.teammate;if(e<=(r.out||n.ball.holder===r?1/0:Math.hypot(s.x-r.pos.x,s.z-r.pos.z))||r.human)return this.moveTo(i,new H(s.x,0,s.z),e>10)}let c=r.holder?.teamIndex===t.teamIndex||r.state===`loose`&&o;if(!this.spot||this.spotTimer<=0){let e=c?6+Math.random()*10:14+Math.random()*12;this.spot=new H(a*e,0,(Math.random()*2-1)*(sf-4)),this.spotTimer=c?1.5:.8+Math.random()*1.2}return this.moveTo(i,this.spot,!1),c||(i.x*=.45,i.z*=.45),i}react(e){let t=this.p,n=this.g.ball;if(this.read?.info!==n.throwInfo){let e=this.level.react,r=Math.min(.6,G.ai.catch(t.info.defense)*e),i=Math.min(.5,G.ai.dodge(t.info.speed)*e),a=Math.random(),o=a<r?`catch`:a<r+i?`dodge`:`none`;o===`catch`&&n.throwInfo.uncatchable&&Math.random()<.7*Math.min(1,this.level.smart)&&(o=t.fx.stickyT>0?`none`:`dodge`),this.read={info:n.throwInfo,action:o,at:.12+Math.random()*.12}}if(Math.abs(n.vel.x)<1)return!1;let r=(t.pos.x-n.pos.x)/n.vel.x;if(r<0||r>.5)return!1;let i=n.pos.z+n.vel.z*r;if(Math.abs(i-t.pos.z)>t.radius+1.5)return!1;let{action:a,at:o}=this.read;return a===`catch`&&r<o+.05?(e.shootPress=!0,this.read.action=`done`,!0):a===`dodge`&&r<o+.1&&(e.pass=!0,e.z=i>t.pos.z?-1:1,this.read.action=`done`,!0)}withBall(e,t){let n=this.p,r=n.team.side,i=this.level;this.holdTime+=e;let a=this.g.holdLeft(n.team)<1.6;(!this.spot||this.spotTimer<=0||Math.abs(this.spot.x)>10)&&(this.spot=new H(r*(3+Math.random()*6),0,(Math.random()*2-1)*(sf-8)),this.spotTimer=1.2);let o=fu[n.held]?.quick,s=o?Math.min(this.decideAt+i.think,o.within-1.1):this.decideAt+i.think;if(!a&&this.holdTime<s&&Qd(n.pos,this.spot)>2)return this.moveTo(t,this.spot,!1);let c=n.teammate;if(n.order?.kind===`feed`&&c.human&&(!c.out||c.field)&&c.grounded&&!c.charge)return t.pass=!0,t;if(!a&&!o&&!this.passed&&!c.out&&c.grounded&&Math.random()<.5*i.smart&&this.bestMult(c)>this.bestMult(n))return this.passed=!0,t.pass=!0,t;this.passed=!0;let l=(n.order?.kind===`focus`&&!n.order.target.out?n.order.target:null)??(Math.random()<i.smart?this.pickTarget():this.anyTarget());if(!l)return t;this.style=this.pickStyle(l),t.shootPress=!0,this.target=t.target=l,this.power=t.turbo=n.turbo>.55&&Math.random()<.35*i.power||n.streak.fire;let[u,d]=hu(n);return this.releaseAt=(u+d)/2+(Math.random()*2-1)*G.ai.jitter(n.info.three)*i.jitter,this.holdTime=0,this.decideAt=.5+Math.random()*1.2,t}pickStyle(e){if(fu[this.p.held]?.lock)return fu[this.p.held].lock;let t=Math.min(1,this.level.smart)*.9,n=G.ai.catch(e.info.defense),r=e.info.speed>=5?0:n*.5*t,i=Math.random();return i<r?`lob`:i<r+(n*.8+.06)*t?`curve`:`straight`}outfield(e,t){let n=this.p,r=this.g.ball;if(r.holder===n){if(this.holdTime+=e,this.holdTime<.5+this.level.think*.5)return t;let r=n.teammate;if(!r.out&&r.grounded&&!r.charge&&Math.random()<.4)return t.pass=!0,this.holdTime=0,t;let i=this.pickTarget();if(!i)return t;t.shootPress=!0,this.target=t.target=i,this.power=!1,this.style=`straight`;let[a,o]=hu(n);return this.releaseAt=(a+o)/2+(Math.random()*2-1)*G.ai.jitter(n.info.three)*this.level.jitter,this.holdTime=0,t}this.holdTime=0;let i=r.state===`loose`&&Math.sign(r.pos.x)===Math.sign(n.pos.x)&&Math.abs(r.pos.x)>G.half,a=i?r.pos:new H(n.pos.x,0,At.clamp(r.pos.z,-sf+3,sf-3));return this.moveTo(t,a,i)}bestMult(e){let t=this.g.active(e.opponents),n=e.buffs?.gem?{types:[e.buffs.gem]}:e;return t.length?Math.max(...t.map(e=>G.typeMult[Nd(n,e)]))*G.damage(e.info.dunks):0}anyTarget(){let e=this.g.active(this.p.opponents);return e[Math.floor(Math.random()*e.length)]??null}pickTarget(){let e=this.p,t=null,n=-1/0;for(let r of this.g.active(e.opponents)){let i=G.typeMult[Nd(e.buffs?.gem?{types:[e.buffs.gem]}:e,r)]*40+(1-r.hp/r.maxHp)*25-Qd(e.pos,r.pos)*.3+Math.random()*10;i>n&&(t=r,n=i)}return t}moveTo(e,t,n){let r=t.x-this.p.pos.x,i=t.z-this.p.pos.z,a=Math.hypot(r,i);return a>1&&(e.x=r/a,e.z=i/a),e.turbo=n&&this.p.turbo>.3,e}},lf=22,uf=4,df=`#111`,ff={leftovers:e=>{e(df,7,0,4,3),e(df,9,0,5,4),e(`#7a4a1a`,8,0,2,3),e(`#3aa83a`,10,1,3,2),e(df,3,2,10,5),e(df,5,6,6,5),e(df,3,10,10,5),e(`#e3262e`,4,3,8,3),e(`#ff7a70`,5,3,2,1),e(`#f6e7b0`,6,6,4,5),e(`#7a4a1a`,7,8,1,1),e(`#7a4a1a`,9,7,1,1),e(`#e3262e`,4,11,8,3),e(`#a3161c`,4,13,8,1)},claw:e=>{e(df,9,0,5,4),e(df,6,2,7,5),e(df,4,5,6,5),e(df,2,8,5,5),e(df,1,12,3,3),e(`#fff3c0`,10,1,3,2),e(`#f2d060`,7,3,5,3),e(`#f2d060`,5,6,4,3),e(`#e0a82a`,3,9,3,3),e(`#e0a82a`,2,12,1,2),e(`#fff`,8,3,2,1),e(`#fff`,6,6,1,2),e(df,11,4,4,4),e(`#8a6a4a`,12,5,2,2)},lens:e=>{e(df,4,1,8,14),e(df,1,4,14,8),e(df,2,2,12,12),e(`#f2c230`,5,2,6,12),e(`#f2c230`,2,5,12,6),e(`#f2c230`,3,3,10,10),e(`#2a6ad8`,5,4,6,8),e(`#2a6ad8`,4,5,8,6),e(`#8ac0ff`,5,5,2,2),e(`#fff`,7,4,2,8),e(`#fff`,4,7,8,2),e(`#e3262e`,7,7,2,2)},sash:e=>{e(df,1,4,11,6),e(df,9,3,6,8),e(df,8,9,4,6),e(df,12,9,4,5),e(`#e3262e`,2,5,9,4),e(`#ff7a70`,2,5,9,1),e(`#f2c230`,10,4,4,6),e(`#fff3a0`,11,5,2,2),e(`#e3262e`,9,10,2,4),e(`#e3262e`,13,10,2,3)},band:e=>{e(df,0,4,16,8),e(df,5,2,6,12),e(`#2a5ac8`,1,5,14,6),e(`#6a9aff`,1,5,14,1),e(`#1a3a8a`,1,10,14,1),e(`#f2c230`,6,3,4,10),e(`#fff3a0`,6,3,4,2),e(df,7,6,2,4),e(`#f2c230`,7,7,2,2)},bell:e=>{e(df,6,0,4,3),e(`#d8d8e0`,7,1,2,1),e(df,3,2,10,3),e(df,1,4,14,7),e(df,3,10,10,3),e(df,5,12,6,3),e(`#f6f0e6`,4,3,8,2),e(`#f6f0e6`,2,5,12,5),e(`#f6f0e6`,4,10,8,2),e(`#ffc0d8`,6,12,4,2),e(`#c8a0b8`,4,4,1,7),e(`#c8a0b8`,7,3,1,9),e(`#c8a0b8`,10,4,1,7),e(`#c8a0b8`,12,6,1,3)},helmet:e=>{e(df,3,0,2,4),e(df,7,0,2,3),e(df,11,0,2,4),e(`#d8c8a0`,3,1,1,2),e(`#d8c8a0`,7,1,1,1),e(`#d8c8a0`,12,1,1,2),e(df,3,3,10,2),e(df,1,5,14,8),e(df,0,11,16,4),e(`#a8845a`,4,4,8,2),e(`#a8845a`,2,6,12,6),e(`#c8a878`,3,6,4,2),e(`#6a4a2a`,1,12,14,2),e(`#7a5a3a`,9,8,3,2),e(`#7a5a3a`,4,10,2,1)},rock:e=>{e(df,1,2,3,6),e(df,6,1,4,6),e(df,12,2,3,6),e(df,1,6,14,9),e(`#f2c230`,2,3,1,4),e(`#f2c230`,7,2,2,5),e(`#f2c230`,13,3,1,4),e(`#f2c230`,2,7,12,7),e(`#fff3a0`,2,7,12,1),e(`#c8901a`,2,12,12,2),e(df,6,8,4,4),e(`#e3262e`,7,9,2,2),e(`#5ac8ff`,3,9,2,2),e(`#5ac8ff`,11,9,2,2)}},pf=new Map;function mf(e){if(!pf.has(e)){let t=document.createElement(`canvas`);t.width=16,t.height=16;let n=t.getContext(`2d`);ff[e]?.((e,t,r,i=1,a=1)=>{n.fillStyle=e,n.fillRect(t,r,i,a)}),pf.set(e,t)}return pf.get(e)}var hf=new Map,gf=new Map;function _f(e,t){let n=e.getContext(`2d`);n.clearRect(0,0,lf,lf);let r=hf.get(t);r?n.drawImage(r,uf,uf,lf,lf,0,0,lf,lf):n.drawImage(mf(t),3,3)}if(typeof Image==`function`)for(let e of Object.keys(fu)){let t=new Image;t.onload=()=>{hf.set(e,t);for(let t of gf.get(e)??[])_f(t,e);gf.delete(e)},t.onerror=()=>gf.delete(e),gf.set(e,[]),t.src=`/rip/items/${e}.png`}function vf(e,t=1){if(!fu[e])return null;let n=document.createElement(`canvas`);return n.width=n.height=lf,_f(n,e),gf.get(e)?.push(n),n.className=`heldicon`,n.style.width=n.style.height=`${lf*t}px`,n.title=fu[e].name,n}var yf=e=>({k:`sball`,text:du.kinds[e].name,color:du.kinds[e].look[0]}),bf=[``,`1ST`,`2ND`,`3RD`,`4TH`];function xf(e,t){e.classList.remove(t),e.offsetWidth,e.classList.add(t)}var Sf=class{constructor(){let e=e=>document.querySelector(e);this.names=[...document.querySelectorAll(`#topbar .pl`)],this.bug=e(`#bug`),this.bugEls={n0:e(`#n0`),n1:e(`#n1`),s0:e(`#s0`),s1:e(`#s1`),quarter:e(`#quarter`),clock:e(`#clock`)},this.calloutEl=e(`#callout`),this.hudEl=e(`#hud`),this.debugEl=e(`#debug`),this.bugTimer=0,this.bugHeld=!1,this.battleEl=e(`#battle`),this.battleText=this.battleEl.querySelector(`p`),this.queue=[],this.msg=null,this.onBlip=()=>{},this.period=e=>e>4?`OVERTIME`:`${bf[e]} QUARTER`,this.compactQuery=matchMedia(`(max-height: 500px), (max-width: 760px)`),this.lateBug=!0}get compact(){return this.compactQuery.matches}battle(...e){let t=e.filter(Boolean);if(!t.length)return;this.compact?this.queue.push(...t):this.queue.push(t.join(`
`));let n=this.compact?3:2;this.queue.length>n&&this.queue.splice(0,this.queue.length-n)}clearBattle(){this.queue.length=0,this.msg=null,this.battleEl.classList.remove(`up`,`done`)}tickBattle(e){if(!this.msg){if(!this.queue.length)return;this.msg={text:this.queue.shift(),shown:0,hold:0},this.battleEl.classList.add(`up`),this.battleEl.classList.remove(`done`)}let t=this.msg;if(t.shown<t.text.length){let n=Math.floor(t.shown);t.shown=Math.min(t.text.length,t.shown+e*48);let r=Math.floor(t.shown);r!==n&&(this.battleText.textContent=t.text.slice(0,r),r%3==0&&this.onBlip()),t.shown>=t.text.length&&this.battleEl.classList.add(`done`)}else t.hold+=e,t.hold>(this.queue.length?.8:1.8)&&(this.msg=null,this.queue.length||this.battleEl.classList.remove(`up`,`done`))}setPlayers(e,t){e.forEach((e,t)=>{let n=this.names[t];n.querySelector(`.nm`).textContent=e.info.name,n.classList.toggle(`you`,!!e.human),n.querySelector(`.tag`).textContent=e.seatN||1});for(let e of[0,1])this.bugEls[`n${e}`].innerHTML=`<span class="full">${t[e].name}</span><span class="code">${t[e].code??t[e].name}</span>`;this.bugHeld=!1,this.hideBug(),this.calloutEl.className=``,document.body.classList.contains(`dodge`)&&this.buildCards(e)}turbo(e){e.forEach((e,t)=>{let n=this.names[t];n.querySelector(`:scope > i > em`).style.width=`${Math.round(e.turbo*100)}%`,n.classList.toggle(`fire`,!!e.streak?.fire),n.classList.toggle(`hot`,!e.streak?.fire&&(e.streak?.made??0)>=2)})}markHuman(e){e.forEach((e,t)=>{this.names[t].classList.toggle(`you`,!!e.human),this.names[t].querySelector(`.tag`).textContent=e.seatN||1})}buildCards(e){let t=document.querySelector(`#cards`);t.replaceChildren(),this.cards=e.map(e=>{let n=document.createElement(`div`);n.className=`card t${e.teamIndex}`,n.innerHTML=`<div class="pic"></div><div class="top"><span class="nm"></span><span class="hpn"></span></div><div class="hp"><i class="lag"></i><i class="fill"></i></div><div class="sub"><span class="tb"><i></i></span><span class="mega" data-k="${e.megaForm?.pk?`MEGA`:`MAX`}"><b></b><b></b><b></b><b></b><b></b></span></div><div class="tags"><span class="types"></span><span class="vs"></span><span class="cds"><i class="c">CATCH</i><i class="d">DODGE</i></span><span class="chips"></span></div>`,n.style.setProperty(`--team`,Kd[Ud(e.team.players)]??`#888`);let r=vf(e.held,1);r&&n.append(r),t.append(n);let i=e=>n.querySelector(e);return{el:n,pic:i(`.pic`),nm:i(`.nm`),hpn:i(`.hpn`),hp:i(`.hp`),fill:i(`.fill`),lag:i(`.lag`),tb:i(`.tb i`),segs:[...n.querySelectorAll(`.mega b`)],chips:i(`.chips`),types:i(`.types`),vs:i(`.vs`),cdCatch:i(`.cds .c`),cdDodge:i(`.cds .d`),item:r,shown:e.hp,lagHp:e.hp,hold:0,pk:void 0,chipKey:null,typeKey:null,vsKey:null}}),this.mid=document.createElement(`div`),this.mid.className=`mid`,this.mid.innerHTML=`<b class="clk">1:30</b><div class="wins"><i></i><i></i><em>R1</em><i></i><i></i></div>`,t.insertBefore(this.mid,t.children[2]),this.midEls={clk:this.mid.querySelector(`.clk`),pips:[...this.mid.querySelectorAll(`i`)],round:this.mid.querySelector(`em`)},this.updateCards(e,0)}updateCards(e,t,n=null,r=null){let i=(Array.isArray(n)?n:n?[n]:e.filter(e=>e.human)).filter(Boolean);e.forEach((e,n)=>{let a=i.find(t=>t.teamIndex!==e.teamIndex&&(!t.out||t.field))??null,o=this.cards?.[n];if(!o)return;let s=e.anim?.pk??null;s!==o.pk&&(o.pk=s,o.pic.replaceChildren(...s?[vd(s,2)]:[])),o.nm.textContent!==e.info.name&&(o.nm.textContent=e.info.name);let c=e.maxHp||1,l=Math.max(0,Math.min(c,e.hp??0));l<o.shown?(o.hold=.5,xf(o.el,`hurt`)):l>o.shown&&(o.lagHp=l,xf(o.el,`healed`)),o.shown=l,o.hold-=t,o.hold<=0&&(o.lagHp=Math.max(l,o.lagHp-c*.8*t));let u=l/c;o.fill.style.width=`${u*100}%`,o.lag.style.width=`${Math.min(1,o.lagHp/c)*100}%`,o.hp.classList.toggle(`low`,u<.5&&u>=.2),o.hp.classList.toggle(`crit`,u>0&&u<.2);let d=`${Math.ceil(l)}/${c}`;o.hpn.textContent!==d&&(o.hpn.textContent=d),o.tb.style.width=`${(e.turbo??0)*100}%`;let f=e.mega??0;o.segs.forEach((e,t)=>e.classList.toggle(`on`,f>=(t+1)/5-1e-6));let p=!!e.megaUsed,m={out:e.out&&!e.field,afield:!!e.field,you:e.human,p2:e.human&&e.seatN===2,ball:e===r,ready:f>=1&&!p&&!e.out,used:p,fire:e.streak?.fire};for(let[e,t]of Object.entries(m))o.el.classList.toggle(e,!!t);let h=(e.types??[]).join();h!==o.typeKey&&(o.typeKey=h,o.types.innerHTML=(e.types??[]).map(e=>`<span class="ty" style="--c:${Kd[e]??`#888`}">${Rd[e]??`?`}</span>`).join(``));let g=``;a&&!e.out&&(g=Nd(a.buffs?.gem?{types:[a.buffs.gem]}:a,e)),g!==o.vsKey&&(o.vsKey=g,o.vs.className=`vs ${g}`,o.vs.innerHTML={super:`▲<span> SUPER</span>`,weak:`▼<span> WEAK</span>`,immune:`▼<span> RESISTS</span>`}[g]??``),o.item?.classList.toggle(`spent`,!!e.sashUsed),o.cdCatch.classList.toggle(`off`,(e.catchCd??0)>0),o.cdDodge.classList.toggle(`off`,(e.dodgeCd??0)>0||(e.turbo??1)<.12),this.chips(o,e)})}heldPing(e,t){let n=this.cards?.[e.indexOf(t)]?.item;n&&xf(n,`ping`)}chips(e,t){let n=t.buffs??{},r=t.fx??{},i=[t.field&&{k:`field`,text:`OUTFIELD`},t.order&&!t.out&&{k:`order`,text:t.order.kind===`feed`?`▶ PASS TO YOU`:`▶ ${t.order.target.info.name.toUpperCase()}`},r.burnT>0&&{k:`fire`,text:`BURN`},r.poisonT>0&&{k:`psn`,text:`POISON`},r.slowT>0&&{k:`par`,text:`PARALYZED`},r.frozenT>0&&{k:`frz`,text:`FROZEN`},r.stickyT>0&&{k:`par`,text:`STUCK`},r.confuseT>0&&{k:`psn`,text:`CONFUSED`},r.armorT>0&&{k:`ultra`,text:`IRON DEF`},r.flinchT>0&&{k:`par`,text:`FLINCH`},t.megaEvolved&&{k:`mega`,text:`MEGA`},t.dyna&&{k:`dyna`,text:`MAX`,left:t.dyna.t/_u.dynamax.time},t.streak?.fire&&{k:`fire`,text:`ON FIRE`},n.counter&&{k:`counter`,text:`COUNTER`},n.speedT>0&&{k:`speed`,text:`X SPEED`,left:n.speedT/du.kinds.xspeed.time},n.ball&&yf(n.ball),n.gem&&{k:`gem`,text:`${n.gem.toUpperCase()} GEM`,color:Kd[n.gem]}].filter(Boolean),a=i.map(e=>e.text).join();a!==e.chipKey&&(e.chipKey=a,e.chips.replaceChildren(...i.map(e=>{let t=document.createElement(`span`);return t.className=`chip ${e.k}`,t.textContent=e.text,e.color&&t.style.setProperty(`--c`,e.color),t}))),i.forEach((t,n)=>{t.left!=null&&e.chips.children[n]?.style.setProperty(`--left`,t.left.toFixed(3))})}evolveBanner(e){let t=e.player,n=document.querySelector(`#evolve`),r=e=>e.toUpperCase(),i=e=>(e??[]).map(r).join(`/`),a=(e,t=``)=>{let n=document.createElement(`div`);return n.className=`epic ${t}`,e&&n.append(vd(e,3)),n},o=[],s;if(e.kind===`mega`){let n=e.before;s=r(e.form.name);let a=[[`three`,`ARM`],[`dunks`,`POWER`],[`defense`,`CATCH`]].map(([e,r])=>[r,t.info[e]-n.info[e]]).filter(([,e])=>e>0).map(([e,t])=>`${e} +${t}`);a.length&&o.push(a.join(` · `)),i(n.types)!==i(t.types)&&o.push(`NEW TYPE: ${i(t.types)}`),t.maxHp!==n.maxHp&&o.push(`MAX HP ${n.maxHp} → ${t.maxHp}`),o.push(`FOR THE REST OF THE MATCH`)}else{s=`MAX ${r(t.info.name)}`;let e=_u.dynamax;o.push(`HP ×${e.hp} · HITS ×${e.damage}`,`SLOWER · A BIGGER TARGET`,`FOR ${e.time} SECONDS`)}n.className=`${e.kind} ${e.ours?`ours`:`theirs`}`,n.innerHTML=`<div class="who">${e.who??(e.ours?`YOUR TEAM`:`OPPONENT`)}</div><h2>${e.kind===`mega`?`MEGA EVOLUTION!`:`DYNAMAX!`}</h2>`;let c=document.createElement(`div`);c.className=`row`;let l=document.createElement(`div`);l.className=`arrow`,l.textContent=`➜`,c.append(a(e.before?.pk??t.anim?.pk),l,a(e.kind===`mega`?e.form.pk:t.anim?.pk,e.kind===`dynamax`?`giant`:``));let u=document.createElement(`div`);u.className=`names`,u.textContent=`${r(t.info.name)} → ${s}`;let d=document.createElement(`div`);d.className=`gains`,d.innerHTML=o.map(e=>`<div>${e}</div>`).join(``),n.append(c,u,d),xf(n,`show`),clearTimeout(this.evolveTimer),this.evolveTimer=setTimeout(()=>n.classList.remove(`show`),2600)}megaPrompt(e,t,n=`Q`){let r=document.querySelector(`#mega-ready`);if(r.classList.toggle(`on`,t),!t)return;let i=e.megaForm?.pk?e.megaForm.name.toUpperCase():`DYNAMAX`,a=document.body.classList.contains(`gamepad`)?`Y`:n,o=`${i}${a}`;r.dataset.into!==o&&(r.dataset.into=o,r.querySelector(`.kb-only`).textContent=`MEGA READY! PRESS ${a} → ${i}`,r.querySelector(`.touch-only`).textContent=`MEGA READY! TAP MEGA → ${i}`)}coach(e){let t=document.querySelector(`#coach`);if(!e){t.className=``;return}let n=Array.from({length:e.total},(t,n)=>`<i class="${n<e.index?`done`:n===e.index?`now`:``}"></i>`).join(``),r=e.goal>1?` <em>${Math.min(e.count,e.goal)} / ${e.goal}</em>`:``;t.innerHTML=`<div class="steps">${n}</div><h3>LESSON ${e.index+1} · ${e.title}${r}</h3><p>${e.text}</p><div class="note${e.good?` good`:``}">${e.note||(e.last?`PRESS THROW TO FINISH`:``)}</div>`,t.className=`on`}floater(e,t,n,r=``){let i=document.createElement(`div`);i.className=`floater ${r}`,i.textContent=e,i.style.left=`${t}px`,i.style.top=`${n}px`,this.hudEl.append(i),setTimeout(()=>i.remove(),1100)}scoreboard({teams:e}){if(this.midEls){let[t,n]=e.map(e=>e.score);this.midEls.pips.forEach((e,r)=>e.classList.toggle(`on`,r<2?t>=2-r:n>=r-1))}for(let[t,n]of e.entries()){let e=this.bugEls[`s${t}`];e.textContent!==String(n.score)&&(e.textContent=n.score,e.classList.remove(`bump`),e.offsetWidth,e.classList.add(`bump`))}}showBug(e=3,{label:t=null,hold:n=!1}={}){t&&(this.bugEls.quarter.textContent=t),this.bug.classList.add(`up`),this.bugTimer=Math.max(this.bugTimer,e),this.bugHeld=n}hideBug(){this.bug.classList.remove(`up`),this.bugTimer=0,this.bugHeld=!1}clock(e,t,n,r=!1){let i=Math.max(0,Math.ceil(t)),a=r?`SUDDEN DEATH`:`${Math.floor(i/60)}:${String(i%60).padStart(2,`0`)}`;if(a!==this.lastClock&&(this.bugEls.clock.textContent=this.lastClock=a,this.midEls&&(this.midEls.clk.textContent=r?`NEXT HIT`:a,this.mid.classList.toggle(`late`,r||i<=10&&i>0))),this.midEls&&this.midEls.round.textContent!==`R${e}`&&(this.midEls.round.textContent=`R${e}`),!this.bugHeld){let t=this.period(e);this.bugEls.quarter.textContent!==t&&(this.bugEls.quarter.textContent=t),this.lateBug&&i<=10&&i>0&&this.showBug(.2),this.bugTimer-=n,this.bugTimer<=0&&this.bug.classList.remove(`up`)}}shotInfo({distance:e,isThree:t,chance:n,timing:r,makes:i,contested:a}){let o=r<.2?`PERFECT`:r<.5?`OK`:`LATE/EARLY`;this.debugEl.textContent=`${t?`3PT`:`2PT`} ${e.toFixed(1)}FT ${Math.round(n*100)}%${a?` CONTESTED`:``} RELEASE:${o} ${i?`GOOD`:`MISS`}`}toggleDebug(){this.debugEl.hidden=!this.debugEl.hidden}callout(e,t,n=!1){let r=this.calloutEl,i=document.createElement(`div`);i.className=`line`;let a=0;for(let[t,n]of e.split(` `).entries()){t&&i.append(` `);let e=document.createElement(`span`);e.className=`word`;for(let t of n){let n=document.createElement(`span`);n.className=`ch`,n.dataset.c=t;let r=document.createElement(`span`);r.textContent=t,n.append(r),n.style.setProperty(`--i`,a++),e.append(n)}i.append(e)}let o=document.createElement(`div`);o.className=`burst`,r.replaceChildren(o,i),r.style.setProperty(`--n`,a),r.style.setProperty(`--tilt`,`${(Math.random()*6-3).toFixed(1)}deg`),r.className=``,r.offsetWidth,r.className=`show ${t}${n?` hold`:``}`}},Cf=`pokejam-save`,wf=e=>{try{return localStorage.getItem(e)}catch{return null}},Tf=(e,t)=>{try{localStorage.setItem(e,t)}catch{}};function Ef(){let e={v:1,dex:{},bests:{},ladder:{best:{},clears:{},run:null},daily:{},feats:{},codes:{},items:{},counts:{matches:0,wins:0}},t={};try{t=JSON.parse(wf(Cf))??{}}catch{}let n={...e,...t,ladder:{...e.ladder,...t.ladder},counts:{...e.counts,...t.counts}};if(!t.v)try{for(let[e,t]of Object.entries(JSON.parse(wf(`pokejam-levels`))??{}))n.dex[e]={...n.dex[e],level:t,caught:!0,seen:!0}}catch{}return n}var K=Ef();function Df(){Tf(Cf,JSON.stringify(K))}var Of=[{level:12,id:`evo`,text:e=>e?`MEGA EVOLUTION`:`A LONGER DYNAMAX (20s)`},{level:25,id:`plus1`,text:()=>`+1 TO ITS BEST RATING`},{level:35,id:`shiny`,text:()=>`SHINY COLORS`},{level:50,id:`plus2`,text:()=>`+1 MORE RATING POINT · MASTER RIBBON`}],kf=5,Af=e=>K.dex[e]??={level:kf},jf=e=>K.dex[e]?.level??kf,Mf=e=>!!K.dex[e]?.caught,Nf=e=>!!(K.dex[e]?.seen||K.dex[e]?.caught),Pf=()=>Object.values(K.dex).filter(e=>e.caught).length;function Ff(e){let t=jf(e),n=t>=35||!!K.codes.SHN;return{level:t,evo:t>=12,bonus:(t>=25)+(t>=50),shiny:n,shinyOn:n&&(K.dex[e]?.shinyOn??!0),master:t>=50}}function If(e){if(!Ff(e).shiny)return!1;let t=Af(e);return t.shinyOn=!(t.shinyOn??!0),Df(),t.shinyOn}function Lf(e,t){let n={...e};for(let e=0;e<t;e++){let e=[`dunks`,`three`,`speed`,`defense`].filter(e=>n[e]<6).sort((e,t)=>n[t]-n[e])[0];e&&(n[e]+=1)}return n}function Rf(e){let t=Af(e);return!t.seen&&(t.seen=!0,!0)}function zf(e){let t=Af(e),n=!t.caught;return t.caught=t.seen=!0,n}function Bf(e,t,n){let r=Af(e),i=r.level??kf,a=Math.min(100,i+t);return r.level=a,r.caught=r.seen=!0,{name:e,from:i,to:a,gained:a-i,unlocked:Of.filter(e=>i<e.level&&a>=e.level).map(e=>e.text(n))}}var Vf=[[`S`,3100],[`A`,2800],[`B`,2400],[`C`,1800],[`D`,0]],Hf={easy:1,normal:1.5,hard:2};function Uf(e){let t=e.you,n=[[e.won?`VICTORY`:`FOUGHT TO THE END`,e.won?1e3:200],[`ROUNDS`,e.rounds[0]*200-e.rounds[1]*150],[`HP LEFT`,Math.round(e.hpBank*250)],[`YOUR AIM`,t.throws>=3?Math.round(t.hits/t.throws*500):0],[`PERFECT THROWS`,Math.min(400,t.perfects*50)],[`CATCHES`,Math.min(480,t.catches*120)],[`DODGES`,Math.min(300,t.dodges*50)],[`KNOCKOUTS`,Math.min(400,t.ko*100)],[`SPEED`,e.won?Math.round(Math.min(150,Math.max(0,180-e.seconds)*1.5)):0]],r=Math.max(0,n.reduce((e,[,t])=>e+t,0)),i=Hf[e.difficulty]??1,a=1+Math.min(.4,Math.max(0,-e.edge)*.08);return{raw:r,grade:Vf.find(([,e])=>r>=e)[0],score:Math.round(r*i*a),lines:n.filter(([,e])=>e),diff:i,underdog:a}}function Wf(e,t){let n=K.bests[e],r=!n||t.score>n.score;return r&&(K.bests[e]={score:t.score,grade:t.grade,at:Date.now()}),r&&n?`beat`:r?`first`:!1}var Gf=e=>K.bests[e]??null,Kf=e=>mu.includes(e)||!!K.items[e],qf=()=>pu.filter(Kf);function Jf(e){return!fu[e]||Kf(e)?!1:(K.items[e]=!0,Df(),!0)}function Yf(e,t=qf()){let n=K.dex[e.p.name]?.item;return t.includes(n)?n:e.p.speed>=5?`claw`:e.p.defense>=5?`leftovers`:`lens`}function Xf(e,t){Af(e).item=t,Df()}var Zf={sweep:[`CLEAN SWEEP`,`WIN A MATCH 2-0`],flawless:[`FLAWLESS`,`WIN WITHOUT EITHER POKéMON FAINTING`],underdog:[`UNDERDOG`,`WIN AGAINST A CLEAR TYPE DISADVANTAGE`],comeback:[`COMEBACK`,`WIN AFTER LOSING THE FIRST ROUND`],gloves:[`GOLDEN GLOVES`,`CATCH 3 THROWS YOURSELF IN ONE MATCH`],ghost:[`UNTOUCHABLE`,`DODGE 4 THROWS YOURSELF IN ONE MATCH`],sniper:[`SHARPSHOOTER`,`MAKE 5 PERFECT THROWS IN ONE MATCH`],srank:[`S RANK`,`EARN AN S GRADE`],champion:[`LEAGUE CHAMPION`,`BEAT ALL EIGHT GYMS IN ONE RUN`],master:[`POKéMON MASTER`,`BEAT ALL EIGHT GYMS ON CHAMPION`],collector:[`COLLECTOR`,`CATCH 27 POKéMON`],catchemall:[`CAUGHT 'EM ALL`,`CATCH EVERY POKéMON`],streak3:[`REGULAR`,`PLAY THE DAILY CHALLENGE 3 DAYS RUNNING`],streak7:[`DEVOTED`,`PLAY THE DAILY CHALLENGE 7 DAYS RUNNING`],graduate:[`GRADUATE`,`FINISH THE LESSON`]};function Qf(e){let t=e.filter(e=>Zf[e]&&!K.feats[e]);for(let e of t)K.feats[e]=Date.now();return t.map(e=>[e,Zf[e][0]])}function $f(e,t){let n=[];return e.won&&e.rounds[1]===0&&n.push(`sweep`),e.won&&e.outs===0&&n.push(`flawless`),e.won&&e.edge<=-2&&n.push(`underdog`),e.won&&e.firstRoundLost&&n.push(`comeback`),e.you.catches>=3&&n.push(`gloves`),e.you.dodges>=4&&n.push(`ghost`),e.you.perfects>=5&&n.push(`sniper`),e.grade===`S`&&n.push(`srank`),Pf()>=27&&n.push(`collector`),t&&Pf()>=t&&n.push(`catchemall`),Qf(n)}var ep=()=>!!K.tutorial;function tp(){K.tutorial=!0;let e=Qf([`graduate`]);return Df(),e}var np={normal:`PLAIN`,fire:`EMBER`,water:`TIDE`,electric:`VOLT`,grass:`LEAF`,ice:`FROST`,fighting:`FIST`,poison:`VENOM`,ground:`QUAKE`,flying:`GALE`,psychic:`MIND`,bug:`HIVE`,rock:`STONE`,ghost:`PHANTOM`,dragon:`SCALE`,dark:`SHADE`,steel:`IRON`};function rp(e,t,n,r=Math.random){let i=e.slice().sort(()=>r()-.5),a=[],o=new Set;for(let e of i){let t=Ud(e.members);o.has(t)||a.length>=8||(o.add(t),a.push(e))}let s=e=>n?.[e.key.replace(/^PK-/,``)]??50;return a.sort((e,t)=>s(e)-s(t)),K.ladder.run={difficulty:t,gyms:a.map(e=>e.key),index:0,party:[],caught:[],score:0,lives:1,startedAt:Date.now()},Df(),K.ladder.run}var ip=()=>K.ladder.run;function ap(){K.ladder.run=null,Df()}var op=(e,t,n)=>Object.fromEntries(Object.keys(e).map(r=>[r,e[r]+(t[r]-e[r])*n])),sp={easy:[{react:.3,jitter:2.2,think:1,smart:.1,power:.1,damage:.65},op(yu.easy,yu.normal,.35)],normal:[op(yu.easy,yu.normal,.6),op(yu.normal,yu.hard,.5)],hard:[yu.normal,op(yu.normal,yu.hard,1.1)]};function cp(e,t=e.index){let[n,r]=sp[e.difficulty]??sp.easy;return op(n,r,t/7)}function lp(e,t){let n=K.ladder.run;if(!n)return{cleared:0,done:!0,champion:!1};n.score+=t,e&&(n.index+=1);let r=n.index,i=e&&r>=8,a=!e&&(n.lives??0)>0;a&&--n.lives;let o=!e&&!a||i,s=n.difficulty;K.ladder.best[s]=Math.max(K.ladder.best[s]??0,r),i&&(K.ladder.clears[s]=(K.ladder.clears[s]??0)+1);let c=o?Wf(`gym-${s}`,{score:n.score,grade:`${r}/8`}):!1,l=i?Qf(s===`hard`?[`champion`,`master`]:[`champion`]):[],u={cleared:r,done:o,champion:i,retry:a,total:n.score,best:c,feats:l,caught:n.caught.slice(),difficulty:s};return o&&(K.ladder.run=null),Df(),u}function up(e,t=null){let n=K.ladder.run;zf(e),n&&!n.party.includes(e)&&(t&&(n.party=n.party.filter(e=>e!==t)),n.party.length<6&&n.party.push(e),n.caught.push(e)),Df()}var dp={rain:[`☔`,`DOWNPOUR`,`IT RAINS ALL MATCH: WATER THROWS HIT HARDER, FIRE THROWS SOFTER`],sun:[`☀`,`HEAT WAVE`,`HARSH SUN ALL MATCH: FIRE THROWS HIT HARDER, WATER THROWS SOFTER`],storm:[`🎁`,`ITEM STORM`,`ITEMS DROP THREE TIMES AS OFTEN`],glass:[`💔`,`GLASS CANNONS`,`EVERYONE HAS HALF THEIR HP`],turbo:[`⚡`,`OVERDRIVE`,`TURBO NEVER RUNS OUT: POWER THROWS AND DODGES ARE FREE`],fast:[`💨`,`FASTBALL`,`EVERY THROW FLIES 30% FASTER`],one:[`🎯`,`ONE ROUND`,`A SINGLE ROUND DECIDES IT`],mega:[`✨`,`KEY STONES`,`EVERY MEGA METER STARTS FULL`]};function fp(e=new Date){return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`}function pp(e){let t=1779033703^e.length;for(let n=0;n<e.length;n++)t=Math.imul(t^e.charCodeAt(n),3432918353),t=t<<13|t>>>19;return()=>(t=Math.imul(t^t>>>16,2246822507),t=Math.imul(t^t>>>13,3266489909),t^=t>>>16,(t>>>0)/4294967296)}function mp(e,t){let n=pp(`pokedodge-${e}`),r=t[Math.floor(n()*t.length)],i=r;for(;i===r;)i=t[Math.floor(n()*t.length)];let a=Object.keys(dp),o={key:e,mine:r,theirs:i,lead:n()<.5?0:1,mod:a[Math.floor(n()*a.length)]};return o.items=[0,1,2,3].map(()=>pu[Math.floor(n()*pu.length)]),o}var hp=(e=fp())=>K.daily[e]??null;function gp(e=fp()){let t=new Date(`${e}T12:00:00`);K.daily[e]||t.setDate(t.getDate()-1);let n=0;for(;K.daily[fp(t)];)n+=1,t.setDate(t.getDate()-1);return n}function _p(e,t){if(K.daily[e])return{first:!1,streak:gp(e),feats:[]};K.daily[e]={...t,at:Date.now()};let n=gp(e),r=Qf([n>=3&&`streak3`,n>=7&&`streak7`].filter(Boolean));return Df(),{first:!0,streak:n,feats:r}}function vp(e,t){K.daily[e]&&(K.daily[e].sent=!!t,Df())}function yp(e,t,n){let[r,i]=dp[e.mod],a=[...t.rounds].map(e=>e===`W`?`🟩`:`🟥`).join(``),o=e=>e.members.map(e=>e.p.name).join(` & `);return[`Poké Ball Dodgeball · Daily ${e.key}`,`${r} ${i} · ${o(e.mine)} vs ${o(e.theirs)}`,`${t.won?`WIN`:`LOSS`} ${a} · Grade ${t.grade} · ${t.score.toLocaleString(`en-US`)} pts`,n].filter(Boolean).join(`
`)}var bp={MEW:{text:`FARAWAY ISLAND JOINS THE LEAGUE!`,sticky:!0},MAX:{text:`KEY STONE: YOUR MEGA METERS START FULL`,cheat:!0},SHN:{text:`SHINY CHARM: YOUR POKéMON SHOW THEIR SHINY COLORS`},BIG:{text:`GIANT MODE`,off:`TNY`},TNY:{text:`TINY MODE`,off:`BIG`}};function xp(e){let t=bp[e];if(!t)return null;let n=t.sticky?!0:!K.codes[e];return K.codes[e]=n,n&&t.off&&(K.codes[t.off]=!1),Df(),{code:e,on:n,text:t.text}}var Sp=e=>!!K.codes[e],Cp=()=>Object.entries(bp).some(([e,t])=>t.cheat&&K.codes[e]),wp={noClock:!0,noHold:!0,noItems:!0,noWeather:!0,noField:!0,catchBonus:5},Tp={mine:[`Pikachu`,`Nidoking`],theirs:[`Gyarados`,`Garchomp`]},Ep={kb:e=>({move:`MOVE WITH W A S D OR THE ARROW KEYS`,hold:`HOLD ${e.throw}`,release:`LET GO`,catch:`PRESS ${e.throw}`,dodge:`PRESS ${e.dodge} WITH A DIRECTION`,style:`TAP ${e.dodge}`,power:`HOLD ${e.turbo}`,mega:`PRESS ${e.mega}`,aim:`HOLD UP OR DOWN WHILE WINDING UP (OR POINT WITH THE MOUSE)`,order:`${e.order} GIVES YOUR PARTNER ORDERS`}),pad:()=>({move:`MOVE WITH THE LEFT STICK`,hold:`HOLD A`,release:`LET GO`,catch:`PRESS A`,dodge:`PRESS B WITH A DIRECTION`,style:`TAP B`,power:`HOLD RT`,mega:`PRESS Y`,aim:`HOLD UP OR DOWN WHILE WINDING UP (OR USE THE RIGHT STICK)`,order:`LB GIVES YOUR PARTNER ORDERS`}),touch:()=>({move:`MOVE WITH YOUR LEFT THUMB`,hold:`TOUCH AND HOLD THE RIGHT SIDE`,release:`LIFT YOUR FINGER`,catch:`TAP THE RIGHT SIDE`,dodge:`SWIPE ON THE RIGHT SIDE`,style:`TAP THE PASS BUTTON`,power:`HOLD TURBO`,mega:`TAP MEGA`,aim:`SWIPE TOWARD THE ONE YOU WANT`,order:`THE ORDER BUTTON GIVES YOUR PARTNER ORDERS`})},Dp=[{id:`move`,title:`MOVE`,mode:`mine`,goal:1,text:e=>`${e.move}. TAKE A WALK AROUND YOUR HALF.`},{id:`throw`,title:`THROW`,mode:`mine`,goal:2,text:e=>`${e.hold} TO WIND UP, THEN ${e.release} WHILE THE BAR IS IN THE GREEN. HIT THEM TWICE.`},{id:`aim`,title:`AIM AND TYPES`,mode:`mine`,goal:1,text:(e,t)=>`${e.aim}. ▲ SUPER MEANS YOUR TYPE BEATS THAT POKéMON: HIT ${t.superName}.`},{id:`catch`,title:`CATCH`,mode:`theirs`,goal:1,text:e=>`NOW THEY THROW. ${e.catch} JUST BEFORE THE BALL REACHES YOU. THE RING UNDER THE THROWER GOES GREEN AS IT LETS GO.`},{id:`dodge`,title:`DODGE`,mode:`theirs`,goal:1,text:e=>`${e.dodge} TO SIDESTEP A THROW. A CLEAN DODGE FILLS YOUR MEGA METER.`},{id:`style`,title:`CURVES AND LOBS`,mode:`mine`,goal:1,text:e=>`WHILE WINDING UP, ${e.style} TO CHANGE THE THROW: FASTBALL, CURVE, LOB. A LOB CANNOT BE CAUGHT. THROW A CURVE OR A LOB.`},{id:`power`,title:`SIGNATURE MOVE`,mode:`mine`,goal:1,text:(e,t)=>`${e.power} WHILE WINDING UP FOR A POWER THROW. IT SPENDS TURBO AND ADDS YOUR TYPE'S MOVE (${t.sigName}). LAND ONE.`},{id:`mega`,title:`MEGA`,mode:`mine`,goal:1,text:(e,t)=>`GOOD PLAYS FILL THE MEGA METER. YOURS IS FULL: ${e.mega} TO ${t.megaName}.`},{id:`end`,title:`ONE MORE THING`,mode:`mine`,goal:1,text:e=>`A FAINTED POKéMON TAKES THE OUTFIELD BEHIND THE OTHER TEAM, AND A CATCH BRINGS IT BACK IN. ${e.order}. THAT'S THE GAME!`}],Op=class{constructor({game:e,players:t,input:n,keyNames:r,sigName:i}){Object.assign(this,{game:e,players:t,input:n,keyNames:r}),[this.me,this.mate,this.pitcher,this.other]=t;let a=[this.pitcher,this.other];this.superFoe=a.find(e=>Nd(this.me,e)===`super`)??this.pitcher,this.terms={superName:this.superFoe.info.name.toUpperCase(),sigName:i,megaName:this.me.megaForm?.pk?`MEGA EVOLVE`:`DYNAMAX`},this.index=0,this.count=0,this.note=``,this.rest=0,this.loose=0,this.walked=0,this.last=null,this.pitchIn=2.4,this.done=!1,this.version=0}get step(){return Dp[this.index]}get view(){let e=this.step,t=Ep[this.input()]?.(this.keyNames())??Ep.kb(this.keyNames());return{index:this.index,total:Dp.length,title:e.title,text:e.text(t,this.terms),count:this.count,goal:e.goal,note:this.rest>0?`NICE!`:this.note,good:this.rest>0,last:e.id===`end`}}touch(){this.version+=1}say(e){this.note!==e&&(this.note=e,this.touch())}credit(e=1){this.rest>0||this.done||(this.count+=e,this.note=``,this.count>=this.step.goal&&(this.rest=1.3),this.touch())}next(){if(this.index>=Dp.length-1){this.done=!0;return}this.index+=1,this.count=0,this.note=``,this.loose=0,this.pitchIn=2;let e=this.me;e.buffs.counter=!1,e.turbo=1,this.step.id===`mega`&&(e.megaUsed=!1,e.mega=1),this.handBall(),this.touch()}skip(){this.rest=0,this.next()}handBall(){let e=this.game.ball,t=this.step.mode===`mine`?this.me:this.pitcher;if(e.holder!==t){for(let e of this.players)e.charge=null;e.give(t),e.thrower=null,this.loose=0}}on(e,t){let n=this.step.id,r=this.me;e===`throw`&&t.player===r&&((n===`throw`||n===`aim`)&&this.say({weak:`TOO EARLY: HOLD A LITTLE LONGER.`,good:`CLOSE. WAIT FOR THE GREEN BAND.`,perfect:`PERFECT! THAT ONE IS A CRITICAL HIT.`,strong:`A TOUCH LATE: LET GO SOONER.`,wild:`TOO LATE: A FULL BAR GOES WILD.`}[t.quality]??``),n===`style`&&(t.style===`straight`?this.say(`THAT WAS A FASTBALL. ${(Ep[this.input()]??Ep.kb)(this.keyNames()).style} WHILE THE BAR FILLS.`):this.credit()),n===`power`&&!t.power&&this.say(`NO POWER IN THAT ONE. KEEP IT HELD WHILE YOU WIND UP.`)),e===`hit`&&t.player===r&&(n===`throw`&&this.credit(),n===`aim`&&(t.victim===this.superFoe?this.credit():this.say(`THAT ONE RESISTS YOUR TYPE. AIM AT ${this.terms.superName}.`)),n===`power`&&t.power&&this.credit()),e===`hit`&&t.victim===r&&(n===`catch`||n===`dodge`)&&this.say(n===`catch`?`IT GOT THROUGH. PRESS A MOMENT BEFORE THE BALL ARRIVES, NOT WHEN THEY WIND UP.`:`IT GOT YOU. STEP SIDEWAYS JUST BEFORE IT ARRIVES.`),e===`grab`&&t.player===r&&(n===`catch`?this.credit():n===`dodge`&&this.say(`A CATCH! THIS TIME STEP OUT OF THE WAY INSTEAD.`)),e===`dodged`&&t.player===r&&(n===`dodge`?this.credit():n===`catch`&&this.say(`A DODGE! THIS TIME STAND YOUR GROUND AND CATCH IT.`)),(e===`mega`||e===`dynamax`)&&t.player===r&&n===`mega`&&this.credit()}update(e){if(this.done)return;let t=this.game,n=t.ball,r=this.me,i=this.step;for(let e of this.players)e.hp<e.maxHp*.55&&(e.hp=e.maxHp);if((i.id===`power`||i.id===`dodge`)&&(r.turbo=Math.max(r.turbo,.6)),this.rest>0){this.rest-=e,this.rest<=0&&this.next();return}if(t.inbound||t.freeze>0)return;i.id===`move`&&(this.last&&(this.walked+=Math.hypot(r.pos.x-this.last.x,r.pos.z-this.last.z)),this.last={x:r.pos.x,z:r.pos.z},this.walked>22&&this.credit()),i.id===`end`&&(this.endT=(this.endT??0)+e,this.endT>9&&this.credit());let a=i.mode===`mine`?r:this.pitcher,o=n.state===`throw`||n.state===`pass`;n.holder===a||o?this.loose=0:(this.loose+=e,this.loose>(n.holder?.9:.7)&&this.handBall())}brain(e){let t=this,n=this.game,r=e===this.mate?{x:-22,z:9}:e===this.pitcher?{x:17,z:-5}:{x:15,z:8},i=.55;return{think(a){let o={x:0,z:0,turbo:!1};if(e.out||n.inbound)return o;if(e.charge)return o.target=t.me,o.style=`straight`,e.charge.t/G.meter.fill>=i&&(o.shootRelease=!0),o;if(e===t.pitcher&&t.step.mode===`theirs`&&t.rest<=0&&n.ball.holder===e&&e.grounded&&(t.pitchIn-=a,t.pitchIn<=0))return t.pitchIn=2.6,i=.5+Math.random()*.15,o.shootPress=!0,o.target=t.me,o;let s=e===t.mate?0:Math.sin(performance.now()/900+e.slot*2)*3,c=r.x-e.pos.x,l=r.z+s-e.pos.z,u=Math.hypot(c,l);return u>1.2&&(o.x=c/u*.5,o.z=l/u*.5),o}}}};Dp.length;var kp={none:[`⚖`,`FAIR FIGHT`,`NO HOUSE RULE: A STRAIGHT MATCH`],sun:[`☀`,`HEAT WAVE`,`HARSH SUN ALL MATCH: FIRE THROWS HIT HARDER, WATER THROWS SOFTER`],rain:[`☔`,`DOWNPOUR`,`IT RAINS ALL MATCH: WATER THROWS HIT HARDER, FIRE THROWS SOFTER`],fast:[`💨`,`LIVE WIRE`,`EVERY THROW FLIES 30% FASTER`],regrow:[`🌱`,`OVERGROWTH`,`EVERYONE SLOWLY GROWS THEIR HP BACK`],slick:[`❄`,`BLACK ICE`,`SIDESTEPS SLIDE FARTHER AND COME BACK SOONER`],glass:[`💥`,`NO GUARD`,`EVERYONE HAS HALF THEIR HP`],toxic:[`☠`,`BAD AIR`,`EVERYONE LOSES HP EVERY SECOND (NEVER THE LAST POINT)`],sand:[`🌪`,`SANDSTORM`,`THROWS STRAY: AIM IS WORSE FOR EVERYONE`],tailwind:[`🪶`,`TAILWIND`,`EVERYONE RUNS FASTER`],trick:[`🔮`,`TRICK ROOM`,`THE SLOWEST POKéMON RUN FASTEST, AND THE FASTEST SLOWEST`],turbo:[`⚡`,`OVERDRIVE`,`TURBO NEVER RUNS OUT: POWER THROWS AND DODGES ARE FREE`],storm:[`🪨`,`ROCK SLIDE`,`ITEMS DROP THREE TIMES AS OFTEN`],dark:[`🕯`,`LIGHTS OUT`,`THE GYM IS DARK: NO RING WARNS YOU OF A THROW`],mega:[`✨`,`KEY STONES`,`EVERY MEGA METER STARTS FULL`],sticky:[`🧤`,`STICKY FINGERS`,`EVERYONE CATCHES MORE OFTEN`],iron:[`🛡`,`IRON WALLS`,`EVERYONE HAS 30% MORE HP`]},Ap={normal:{name:`DOT`,title:`THE PLAIN DEALER`,rule:`none`,item:`leftovers`,intro:`No tricks in here. Just throw.`,win:`Simple beats clever. Again?`,lose:`Fair and square. Take the badge.`,look:{skin:`#e8b88a`,hair:`#7a5a3a`,style:`bob`,eyes:`dot`,mouth:`smile`,extra:`freckles`}},fire:{name:`CINDER`,title:`THE SLOW BURN`,rule:`sun`,item:`band`,intro:`Hope you like it hot.`,win:`You wilted. They all do.`,lose:`Well. That cooled me right off.`,look:{skin:`#c98a5a`,hair:`#e04a1a`,style:`spiky`,eyes:`sharp`,mouth:`smirk`,extra:`band`}},water:{name:`MARLOW`,title:`THE HIGH TIDE`,rule:`rain`,item:`bell`,intro:`Bring a towel.`,win:`Washed out. Come back when you can swim.`,lose:`The tide goes out too. Here.`,look:{skin:`#a8734a`,hair:`#2a5ac8`,style:`long`,eyes:`dot`,mouth:`smile`,extra:`goggles`}},electric:{name:`VOLTA`,title:`THE LIVE WIRE`,rule:`fast`,item:`claw`,intro:`Blink and you'll miss it.`,win:`Too slow. Way too slow.`,lose:`Huh. You kept up.`,look:{skin:`#f0c8a0`,hair:`#f2c230`,style:`spiky`,eyes:`wide`,mouth:`grin`,extra:`bolt`}},grass:{name:`FERN`,title:`THE GREENKEEPER`,rule:`regrow`,item:`bell`,intro:`Everything grows back in here. Everything.`,win:`You ran out of patience first.`,lose:`You pruned us properly. Well done.`,look:{skin:`#e8b88a`,hair:`#3a8a3a`,style:`bun`,eyes:`closed`,mouth:`smile`,extra:`leaf`}},ice:{name:`FRIDA`,title:`THE COLD SNAP`,rule:`slick`,item:`rock`,intro:`Mind your step.`,win:`You slipped. I did warn you.`,lose:`You have good balance. Take it.`,look:{skin:`#f4dcc8`,hair:`#bfe8f4`,style:`long`,eyes:`sharp`,mouth:`flat`,extra:`earmuffs`}},fighting:{name:`KNOX`,title:`THE SHORT ROUND`,rule:`glass`,item:`band`,intro:`Short rounds. I have places to be.`,win:`Told you it would be quick.`,lose:`Quick. Just not the way I planned.`,look:{skin:`#8a5a3a`,hair:`#2a2228`,style:`buzz`,eyes:`sharp`,mouth:`flat`,extra:`band`}},poison:{name:`VESPER`,title:`THE BAD AIR`,rule:`toxic`,item:`helmet`,intro:`Breathe in. It only gets worse.`,win:`You held your breath the whole time. Adorable.`,lose:`Fine. Open a window on your way out.`,look:{skin:`#d8c0d8`,hair:`#7a3a8a`,style:`long`,eyes:`lidded`,mouth:`smirk`,extra:`mask`}},ground:{name:`DUSTY`,title:`THE SANDSTORM`,rule:`sand`,item:`helmet`,intro:`Can't hit what you can't see.`,win:`Lost in the dust. Happens.`,lose:`You threw straight through it. Huh.`,look:{skin:`#b8824a`,hair:`#6a4a2a`,style:`cap`,eyes:`dot`,mouth:`grin`,extra:`scarf`}},flying:{name:`SKYE`,title:`THE TAILWIND`,rule:`tailwind`,item:`claw`,intro:`Try to keep up.`,win:`Still catching your breath?`,lose:`You fly well for someone with feet.`,look:{skin:`#f0c8a0`,hair:`#8a8ae0`,style:`swept`,eyes:`wide`,mouth:`smile`,extra:`goggles`}},psychic:{name:`SIBYL`,title:`THE TRICK ROOM`,rule:`trick`,item:`lens`,intro:`I already know how this ends.`,win:`As foreseen.`,lose:`I saw this too. I hoped I was wrong.`,look:{skin:`#e0b8c8`,hair:`#c83a6a`,style:`long`,eyes:`closed`,mouth:`flat`,extra:`gem`}},bug:{name:`CRICKET`,title:`THE SWARM`,rule:`turbo`,item:`sash`,intro:`We never get tired.`,win:`Tired yet? We are not.`,lose:`Okay. A little tired.`,look:{skin:`#e8b88a`,hair:`#7a8a18`,style:`cap`,eyes:`wide`,mouth:`grin`,extra:`net`}},rock:{name:`TALUS`,title:`THE ROCK SLIDE`,rule:`storm`,item:`helmet`,intro:`Watch your head.`,win:`Buried. Dig yourself out.`,lose:`Solid work. And I know solid.`,look:{skin:`#9a6a4a`,hair:`#8a7430`,style:`buzz`,eyes:`dot`,mouth:`flat`,extra:`helmet`}},ghost:{name:`WISP`,title:`THE NIGHT LIGHT`,rule:`dark`,item:`sash`,intro:`Lights out.`,win:`You never saw it coming. Nobody does.`,lose:`You see well in the dark. Unsettling.`,look:{skin:`#d8d0e8`,hair:`#4a3a7a`,style:`hood`,eyes:`lidded`,mouth:`smirk`,extra:`none`}},dragon:{name:`RYUKO`,title:`THE DRAGON'S DEN`,rule:`mega`,item:`band`,intro:`We start at full power here. Try to survive it.`,win:`Power is not a thing you borrow.`,lose:`So you have some of your own. Good.`,look:{skin:`#c98a5a`,hair:`#4a2ac0`,style:`swept`,eyes:`sharp`,mouth:`flat`,extra:`scar`}},dark:{name:`RAVEN`,title:`THE PICKPOCKET`,rule:`sticky`,item:`rock`,intro:`Finders keepers.`,win:`I'll be keeping that. And that.`,lose:`Take the badge. I will get it back later.`,look:{skin:`#e8c8b0`,hair:`#1a1620`,style:`bob`,eyes:`lidded`,mouth:`smirk`,extra:`eyepatch`}},steel:{name:`ANVIL`,title:`THE IRON WALL`,rule:`iron`,item:`helmet`,intro:`You will get tired before we break.`,win:`Dented. Not broken.`,lose:`You found the weak rivet. Respect.`,look:{skin:`#b89a8a`,hair:`#9aa0b4`,style:`buzz`,eyes:`dot`,mouth:`flat`,extra:`visor`}}},jp=e=>Ap[e]??Ap.normal,Mp=(e,t)=>{let n=parseInt(e.slice(1),16),r=e=>Math.max(0,Math.min(255,Math.round(e*t)));return`rgb(${r(n>>16)}, ${r(n>>8&255)}, ${r(n&255)})`};function Np(e,t=4){let{look:n}=jp(e),r=Kd[e]??`#888888`,i=document.createElement(`canvas`);i.width=i.height=24*t,i.className=`leaderface`;let a=i.getContext(`2d`),o=(e,n,r,i=1,o=1)=>{a.fillStyle=e,a.fillRect(n*t,r*t,i*t,o*t)},s=`#16121c`,c=n.hair,l=Mp(c,.7),u=n.skin,d=Mp(u,.82);o(Mp(r,.45),0,0,24,24);for(let e=0;e<24;e++)o(Mp(r,.62),e,23-e,1,1),o(Mp(r,.62),Math.min(23,e+1),23-e,1,1);o(Mp(r,.3),0,0,24,1),o(Mp(r,.3),0,23,24,1),n.style===`long`&&(o(s,5,5,14,15),o(c,6,5,12,14),o(l,6,14,12,5)),n.style===`hood`&&(o(s,4,3,16,18),o(c,5,4,14,17),o(l,5,4,2,17),o(l,17,4,2,17)),n.style===`bob`&&(o(s,5,5,14,12),o(c,6,5,12,11)),o(s,3,18,18,6),o(r,4,19,16,5),o(Mp(r,.75),4,22,16,2),o(Mp(r,1.3),10,19,4,1),o(s,9,16,6,3),o(d,10,16,4,3),o(s,7,6,10,11),o(s,6,8,12,7),o(u,8,7,8,9),o(u,7,8,10,7),o(d,8,15,8,1),o(d,16,9,1,5);let f=()=>{o(s,7,4,10,4),o(s,6,6,12,3),o(c,8,5,8,3),o(c,7,6,10,3),o(l,7,8,2,1),o(l,15,8,2,1)};if((n.style===`bob`||n.style===`long`)&&(f(),o(c,7,9,1,4),o(c,16,9,1,4)),n.style===`buzz`&&(o(s,7,5,10,2),o(l,8,6,8,2),o(l,7,7,10,1)),n.style===`spiky`){f();for(let e of[7,10,13,16])o(s,e-1,2,3,3),o(c,e,3,1,3),o(c,e-1+ +(e>11),4,2,2)}n.style===`swept`&&(f(),o(s,14,3,5,3),o(c,14,4,4,2),o(c,17,5,2,3),o(l,16,6,2,1)),n.style===`bun`&&(f(),o(s,10,1,4,4),o(c,11,2,2,3),o(l,12,3,1,1)),n.style===`cap`&&(f(),o(s,6,4,13,4),o(r,7,5,10,2),o(Mp(r,1.3),7,5,10,1),o(s,6,7,14,2),o(Mp(r,.7),7,7,12,1)),n.style===`hood`&&(o(c,7,5,10,3),o(l,7,7,10,1),o(c,7,8,1,6),o(c,16,8,1,6));let[p,m,h]=[9,14,11];n.eyes===`dot`&&(o(s,p,h,1,2),o(s,m,h,1,2)),n.eyes===`wide`&&(o(`#ffffff`,p-1,h-1,3,3),o(`#ffffff`,m-1,h-1,3,3),o(s,p,h,1,2),o(s,m,h,1,2)),n.eyes===`sharp`&&(o(s,p-1,h-1,3,1),o(s,m-1,h-1,3,1),o(s,p,h,1,1),o(s,m,h,1,1)),n.eyes===`closed`&&(o(s,p-1,h,3,1),o(s,m-1,h,3,1)),n.eyes===`lidded`&&(o(s,p-1,h-1,3,1),o(s,m-1,h-1,3,1),o(`#ffffff`,p-1,h,3,1),o(`#ffffff`,m-1,h,3,1),o(s,p,h,1,1),o(s,m,h,1,1)),n.mouth===`smile`&&(o(s,10,14,4,1),o(s,9,13,1,1),o(s,14,13,1,1)),n.mouth===`flat`&&o(s,10,14,4,1),n.mouth===`smirk`&&(o(s,10,14,4,1),o(s,14,13,1,1)),n.mouth===`grin`&&(o(s,9,13,6,2),o(`#ffffff`,10,13,4,1));let g=n.extra;return g===`freckles`&&(o(d,8,13,1,1),o(d,15,13,1,1),o(d,9,12,1,1),o(d,14,12,1,1)),g===`band`&&(o(s,6,7,12,3),o(`#f2f2ee`,7,8,10,1),o(Mp(r,1.2),11,8,2,1)),g===`goggles`&&(o(s,6,5,12,3),o(`#d8f0ff`,8,6,3,1),o(`#d8f0ff`,13,6,3,1),o(`#8a8a98`,11,6,2,1)),g===`bolt`&&(o(`#fff4a0`,17,12,1,1),o(`#f2c230`,16,13,2,1),o(`#fff4a0`,16,14,1,1)),g===`leaf`&&(o(s,13,0,4,3),o(`#7dff7a`,14,1,2,1),o(`#3a8a3a`,13,2,2,1)),g===`earmuffs`&&(o(s,5,9,2,5),o(`#f07ad0`,5,10,2,3),o(s,17,9,2,5),o(`#f07ad0`,17,10,2,3),o(`#f07ad0`,7,4,10,1)),g===`mask`&&(o(s,8,12,8,4),o(`#e8e8f0`,9,13,6,2),o(`#b8b8c8`,9,14,6,1)),g===`scarf`&&(o(s,7,16,10,3),o(`#e0a030`,8,17,8,2),o(`#b87818`,8,18,8,1),o(`#e0a030`,15,19,2,3)),g===`gem`&&(o(s,11,7,2,3),o(`#7dd8ff`,11,8,2,1),o(`#ffffff`,11,7,1,1)),g===`net`&&(o(s,19,3,3,3),o(`#f2f2ee`,20,4,1,1),o(`#8a6a3a`,20,6,1,12)),g===`helmet`&&(o(s,6,3,12,5),o(`#f2c230`,7,4,10,3),o(`#fff4a0`,8,4,4,1),o(s,6,7,13,1),o(`#ffffff`,11,5,2,2)),g===`scar`&&(o(`#a04030`,15,9,1,5),o(`#a04030`,14,10,1,1),o(`#a04030`,16,12,1,1)),g===`eyepatch`&&(o(s,13,10,4,3),o(s,7,9,10,1)),g===`visor`&&(o(s,7,10,10,3),o(`#7dd8ff`,8,11,8,1),o(`#ffffff`,9,11,2,1)),i}var Pp=[[`speed`,`SPEED`],[`three`,`3 PTRS`],[`dunks`,`DUNKS`],[`defense`,`DEF`]],Fp=[[`speed`,`SPEED`],[`three`,`ARM`],[`dunks`,`POWER`],[`defense`,`BULK`]],Ip=[...`ABCDEFGHIJKLMNOPQRSTUVWXYZ`,` `,`←`],Lp=[``,`1ST`,`2ND`,`3RD`,`4TH`],Rp={easy:`ROOKIE`,normal:`TRAINER`,hard:`CHAMPION`},zp=[[`TURBO DUNKS`,`HOLD SHIFT AND PRESS SPACE NEAR THE RIM TO TAKE OFF. BETTER DUNKERS LEAVE THE FLOOR FROM FARTHER OUT.`],[`RELEASE AT THE TOP`,`LET GO OF SPACE AT THE PEAK OF YOUR JUMP. EARLY OR LATE RELEASES MISS MORE OFTEN.`],[`GET HOT`,`SINK TWO IN A ROW AND YOU ARE HEATING UP. MAKE THREE AND YOU ARE ON FIRE UNTIL THE OTHER TEAM SCORES.`],[`SWIPE SMART`,`PRESS E ON DEFENSE TO SWIPE AT THE BALL. A MISSED SWIPE LEAVES YOU A STEP BEHIND.`],[`TURBO RUNS OUT`,`THE BAR UNDER YOUR NAME DRAINS WHILE YOU HOLD SHIFT AND REFILLS WHEN YOU LET GO.`],[`SEND IT BACK`,`JUMP WITH SPACE AS A SHOOTER RISES TO SWAT THE SHOT BEFORE IT LEAVES THEIR HANDS.`]],Bp=[[`TYPES MATTER`,`A ▲ ON THE AIMING RING MEANS YOUR THROW IS SUPER EFFECTIVE ON THAT POKéMON. A ▼ MEANS IT RESISTS.`],[`HIT TO KEEP IT`,`A HIT BOUNCES THE BALL BACK TO YOUR SIDE. A MISS OR A CATCH HANDS IT OVER.`],[`CATCH TO REVIVE`,`CATCH A THROW WHILE YOUR PARTNER IS DOWN AND THEY COME BACK INTO THE ROUND.`],[`DO NOT SIT ON IT`,`HOLD THE BALL TOO LONG AND IT GOES OVER TO THE OTHER SIDE.`],[`PICK YOUR TARGET`,`STEER UP OR DOWN WHILE WINDING UP TO CHOOSE WHICH POKéMON YOU THROW AT.`],[`SIDESTEP`,`A DODGE THAT MAKES A THROW MISS FILLS YOUR MEGA METER.`],[`MIX YOUR THROWS`,`TAP DODGE WHILE WINDING UP TO SWITCH: A CURVE IS HARD TO CATCH, AND A LOB CANNOT BE CAUGHT AT ALL (BUT IT IS SLOW: SIDESTEP IT).`],[`SIGNATURE MOVES`,`HOLD TURBO WHILE WINDING UP. A POWER THROW THAT LANDS ADDS YOUR TYPE'S MOVE: A BURN, A FREEZE, PARALYSIS AND MORE.`],[`THE OUTFIELD`,`A FAINTED POKéMON GOES BEHIND THE OTHER TEAM'S END LINE. MISSED THROWS ROLL TO IT, AND IT CAN THROW FROM BACK THERE.`],[`GIVE ORDERS`,`THE ORDER KEY TELLS YOUR PARTNER WHO TO THROW AT, OR TO PASS YOU THE BALL. PRESS IT AGAIN TO CHANGE THE ORDER.`],[`SPECIAL BALLS`,`PICK UP A GREAT, ULTRA, QUICK, HEAVY, HEAL OR MASTER BALL AND THE BALL IN YOUR HANDS BECOMES IT FOR YOUR NEXT THROW. THE POINTER OVER YOUR HEAD SHOWS WHICH.`],[`HOUSE RULES`,`EVERY GYM LEADER PLAYS BY A RULE OF THEIR OWN. READ IT ON THE MATCH-UP SCREEN AND PICK YOUR TWO TO SUIT.`],[`HELD ITEMS`,`EACH POKéMON HOLDS ONE ITEM FOR THE WHOLE MATCH. CHANGE IT ON THE MATCH-UP SCREEN. BEAT A GYM LEADER TO WIN THE ITEM THEIR POKéMON HOLD.`]];function Vp(e,t,n){return{ctx:`quick`,mine:[e,t.members.find(t=>t!==e)??e],theirs:n.members,names:[t.name,n.name],codes:[t.key.replace(/^PK-/,``),n.key.replace(/^PK-/,``)],teamKey:t.key}}var Hp=e=>e.toLocaleString(`en-US`),Up=e=>Ud(e.members),q=(e,t,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!==void 0&&(r.innerHTML=n),r},Wp=()=>document.body.classList.contains(`dodge`),Gp=(e=!1)=>Wp()?q(`div`,`logo dodge${e?` small`:``}`,`<span class="l1">POKé BALL</span><span class="l2">DODGE</span>`):q(`div`,`logo${e?` small`:``}`,`<span class="l1">POKé</span><span class="l2">JAM</span>`),Kp=`<span class="kb-only">ENTER</span><span class="touch-only">TAP</span>`,qp=(e,t)=>t?`${Math.round(e/t*100)}%`:`-`,Jp=e=>e===`Enter`||e===`Space`;function Yp(e){return(e??[]).map(e=>`<span class="ty" style="--c:${Kd[e]??`#888`}">${Rd[e]??e.slice(0,3).toUpperCase()}</span>`).join(``)}var Xp={super:[`up`,`▲ SUPER`],weak:[`down`,`▼ WEAK`],immune:[`down`,`▼ RESISTS`]};function Zp(e,t){let n=Xp[Nd(e,t)];return n?`<span class="mu ${n[0]}">${n[1]}</span>`:``}var Qp=e=>{try{return localStorage.getItem(e)}catch{return null}},$p=(e,t)=>{try{localStorage.setItem(e,t)}catch{}},em=`pokejam-records`,tm=`pokejam-initials`,nm=()=>{try{return JSON.parse(Qp(em))??{}}catch{return{}}};function rm(e){return nm()[e]??{w:0,l:0}}function im(e,t){let n=nm(),r=n[e]??{w:0,l:0};return t?r.w+=1:r.l+=1,n[e]=r,$p(em,JSON.stringify(n)),r}var am=class{constructor({teamList:e,roster:t,strength:n,portraitFor:r,onStart:i,onResume:a,onQuit:o,onMove:s,onPick:c,options:l}){Object.assign(this,{teamList:e,roster:t,strength:n,portraitFor:r,onStart:i,onResume:a,onQuit:o,onMove:s,onPick:c,options:l}),this.match=null,this.lastSpec=null,this.root=document.querySelector(`#screens`),this.name=null,this.timers=[];let u=Qp(tm);this.initials=u&&u!==`-`?u:null,this.asked=u!=null,this.pick={team:null,entry:null,opponent:null},this.menuAt=Math.max(0,parseInt(Qp(`pokejam-menu`)??`0`,10)||0),this.root.addEventListener(`click`,e=>this.tap(e.target))}tap(e){let t=e.closest(`[data-key]`);if(t)return this.key(t.dataset.key);let n=e.closest(`.item`);if(n){if(n.classList.contains(`off`))return;let e=[...this.root.querySelectorAll(`.item`)];return this.cursor=e.indexOf(n),e.forEach((e,t)=>e.classList.toggle(`on`,t===this.cursor)),this.key(`Enter`)}if(this.name===`initials`){let t=[...this.root.querySelectorAll(`.cells span`)],n=t.indexOf(e.closest(`.cells span`));return n<0?void 0:(this.cursor=n,t.forEach((e,t)=>e.classList.toggle(`on`,t===n)),this.key(`Enter`))}this.name===`select`?this.selCtx!==`versus`&&e.closest(`.panel.p1 .face`)&&this.key(`Space`):this[`tap_${this.name}`]?.(e)||[`title`,`matchup`,`quarter`,`controls`,`join`].includes(this.name)&&this.key(`Enter`)}get active(){return!this.root.hidden}show(e,t={}){for(let e of this.timers)clearTimeout(e);this.timers=[],this.name=e,this.data=t,this.cursor=0,this.capture=!1,this.root.hidden=!1,this.root.className=`scr-${e}`,this.root.replaceChildren(),document.body.classList.add(`menu-open`),this[`build_${e}`](t)}hide(){for(let e of this.timers)clearTimeout(e);this.timers=[],this.name=null,this.root.hidden=!0,document.body.classList.remove(`menu-open`)}later(e,t){this.timers.push(setTimeout(t,e))}key(e,t=`kb`){this[`key_${this.name}`]?.(e,t)}moveList(e,t,n=!1){let r=n?[`ArrowLeft`,`KeyA`,`ArrowUp`,`KeyW`]:[`ArrowUp`,`KeyW`],i=n?[`ArrowRight`,`KeyD`,`ArrowDown`,`KeyS`]:[`ArrowDown`,`KeyS`],a=r.includes(e)?-1:+!!i.includes(e);if(!a)return!1;let o=this.cursor;do o=(o+a+t.length)%t.length;while(t[o].classList.contains(`off`));return this.cursor=o,t.forEach((e,t)=>e.classList.toggle(`on`,t===o)),this.onMove?.(),!0}refresh(){let e=this.cursor;this.show(this.name,this.data),this.cursor=e,[...this.root.querySelectorAll(`.item`)].forEach((t,n)=>t.classList.toggle(`on`,n===e))}build_title(){this.root.append(Gp(),q(`div`,`blink big`,`PRESS START`),q(`div`,`fine kb-only`,`ENTER = START · M = SOUND · F = FULL SCREEN`),q(`div`,`fine touch-only`,`TAP TO START`))}key_title(e){Jp(e)&&this.show(`mode`)}menuItems(){let e=this.initials?rm(this.initials):null,t=this.initials?`PLAYER <b>${this.initials}</b><small>${e.w} W · ${e.l} L · CHANGE INITIALS</small>`:`PLAYER <b>---</b><small>ENTER INITIALS TO KEEP A RECORD</small>`,n=()=>this.show(this.asked?`select`:`ask`);if(!Wp())return[[`PLAY`,n],[t,()=>{this.fromAsk=!1,this.show(`initials`)}],[`OPTIONS`,()=>{this.optionsBack=`mode`,this.show(`options`)}]];let r=ip(),i=Math.max(0,...Object.values(K.ladder.best)),a=hp(),o=gp();return[[`GYM CHALLENGE<small>${r?`IN PROGRESS · GYM ${r.index+1} OF 8`:i?`BEST RUN ${i} OF 8 BADGES`:`EIGHT GYMS · CATCH AS YOU GO`}</small>`,()=>this.openLadder()],[`QUICK MATCH`,()=>{this.selCtx=`quick`,n()}],[`2 PLAYERS<small>TEAM UP OR GO HEAD TO HEAD ON ONE SCREEN</small>`,()=>this.show(`duo`)],[`DAILY CHALLENGE<small>${a?`TODAY: ${a.won?`WIN`:`LOSS`} · GRADE ${a.grade}`:`NEW TODAY`}${o?` · ${o}-DAY STREAK`:``}</small>`,()=>this.show(`daily`)],[`POKéDEX<small>${Pf()} OF ${this.roster.filter(e=>!e.secret).length} CAUGHT · ${Object.keys(K.feats).length} RIBBONS</small>`,()=>this.show(`pokedex`)],[`HOW TO PLAY<small>${ep()?`THE LESSON, ANY TIME`:`NEW HERE? A TWO-MINUTE LESSON`}</small>`,()=>this.startLesson()],[t,()=>{this.fromAsk=!1,this.show(`initials`)}],[`OPTIONS`,()=>{this.optionsBack=`mode`,this.show(`options`)}]]}build_mode(){this.root.append(Gp(!0));let e=q(`div`,`frame menu main`);this.menu=this.menuItems(),Wp()&&Qp(`pokejam-menu`)==null&&Qp(`pokejam-played`)!==`1`&&!ep()&&(this.menuAt=this.menu.findIndex(([e])=>e.startsWith(`HOW TO PLAY`)));let t=Math.min(this.menuAt??0,this.menu.length-1);this.menu.forEach(([n],r)=>e.append(q(`div`,`item${r===t?` on`:``}`,n))),this.cursor=t,this.root.append(e)}key_mode(e){let t=[...this.root.querySelectorAll(`.item`)];if(!this.moveList(e,t)){if(e===`Escape`)return this.show(`title`);Jp(e)&&(this.onPick?.(),this.menuAt=this.cursor,$p(`pokejam-menu`,String(this.cursor)),this.selCtx=`quick`,this.menu[this.cursor][1]())}}optionRows(){let e=this.options,t=Math.round(e.volume()*100),n=e=>e?`ON`:`OFF`;return[[`SOUND <b>◂ ${t?`${t}%`:`OFF`} ▸</b>`,t=>{let n=Math.round(e.volume()*4);e.setVolume((t?Math.max(0,Math.min(4,n+t)):(n+4)%5)/4)},!0],[`MUSIC <b>${n(e.music())}</b>`,()=>e.toggleMusic()],[`DIFFICULTY <b>${Rp[e.difficulty()]}</b>`,()=>e.cycleDifficulty(),!1,!Wp()],[`PIXELS <b>${n(e.pixels())}</b>`,()=>e.togglePixels()],[`FULL SCREEN <b>${n(e.fullscreen())}</b>`,()=>e.toggleFullscreen()],[`SCREEN FLASH <b>${n(e.flash())}</b>`,()=>e.toggleFlash()],[`SHAKE AND MOTION <b>${n(e.motion())}</b>`,()=>e.toggleMotion()],[`KEYS<small class="kb-only">CHANGE THE KEYBOARD CONTROLS</small>`,()=>`keys`,!1,!Wp()],[`BACK`,()=>`back`]]}build_options(){let e=q(`div`,`frame menu options`);e.append(q(`h2`,``,`OPTIONS`)),this.rows=this.optionRows(),this.rows.forEach(([t,,,n],r)=>e.append(q(`div`,`item${r===0?` on`:``}${n?` off`:``}`,t))),this.root.append(e)}key_options(e){let t=[...this.root.querySelectorAll(`.item`)];if(this.moveList(e,t))return;let n=()=>this.show(this.optionsBack??`mode`);if(e===`Escape`)return n();let r=e===`ArrowLeft`||e===`KeyA`?-1:+(e===`ArrowRight`||e===`KeyD`);if(!Jp(e)&&!r)return;let[,i,a]=this.rows[this.cursor];if(r&&!a)return;let o=i(r);if(o===`back`)return n();if(this.onPick?.(),o===`keys`)return this.show(`keys`);this.refresh()}build_keys(){let e=this.options,t=e.keys();this.capture=!1,this.keyActions=[[`throw`,`THROW / CATCH`],[`dodge`,`DODGE / PASS / SWITCH THROW`],[`turbo`,`TURBO / POWER`],[`mega`,`MEGA`],[`order`,`ORDER YOUR PARTNER`]];let n=q(`div`,`frame menu keys`);n.append(q(`h2`,``,`KEYS`));let r=q(`div`,`keygrid`);r.append(q(`span`),q(`b`,`kh`,`PLAYER 1`),q(`b`,`kh`,`PLAYER 2`));for(let[n,i]of this.keyActions)r.append(q(`span`,`kl`,i),q(`div`,`item`,e.keyName(t.p1[n])),q(`div`,`item`,e.keyName(t.p2[n])));r.append(q(`span`,`kl`,`MOVE`),q(`b`,`fixed`,`W A S D`),q(`b`,`fixed`,`ARROWS`)),n.append(r,q(`div`,`item`,`RESET TO THE DEFAULTS`),q(`div`,`item`,`BACK`)),this.keyNote=q(`div`,`fine`,`ENTER ON A KEY TO CHANGE IT · PLAYING ALONE, BOTH SETS WORK · GAMEPAD: A THROW · B DODGE · RT TURBO · Y MEGA · LB ORDER`),this.root.append(n,this.keyNote),this.root.querySelectorAll(`.item`)[this.cursor]?.classList.add(`on`)}key_keys(e){let t=[...this.root.querySelectorAll(`.item`)],n=this.keyActions.length*2,r=this.cursor,i=r;if((e===`ArrowUp`||e===`KeyW`)&&(i=r>=n?r===n?n-2:r-1:r-2),(e===`ArrowDown`||e===`KeyS`)&&(i=r>=n?r+1:Math.min(n,r+2)),(e===`ArrowLeft`||e===`KeyA`)&&r<n&&(i=r-r%2),(e===`ArrowRight`||e===`KeyD`)&&r<n&&(i=r-r%2+1),i!==r)return i<0||i>=t.length?void 0:(this.cursor=i,t.forEach((e,t)=>e.classList.toggle(`on`,t===i)),this.onMove?.());if(e===`Escape`)return this.show(`options`);if(Jp(e)){if(this.onPick?.(),r===n)return this.options.resetKeys(),this.refresh();if(r===n+1)return this.show(`options`);this.capture=!0,t[r].textContent=`PRESS A KEY`,t[r].classList.add(`waiting`),this.keyNote.textContent=`PRESS THE KEY TO USE · ESC TO KEEP IT AS IT WAS`}}captureKey(e){this.capture=!1;let t=this.cursor,[n]=this.keyActions[Math.floor(t/2)],r=e===`Escape`||this.options.bindKey(t%2?`p2`:`p1`,n,e);this.refresh(),r?this.onPick?.():this.keyNote.textContent=`${this.options.keyName(e)} IS USED BY THE GAME ITSELF · PICK ANOTHER`}build_ask(){this.root.append(q(`div`,`question`,`ENTER YOUR INITIALS<br>FOR RECORD KEEPING?`),q(`div`,`yesno item on`,`YES`),q(`div`,`yesno item`,`NO`))}key_ask(e){let t=[...this.root.querySelectorAll(`.item`)];if(!this.moveList(e,t)){if(e===`Escape`)return this.show(`mode`);Jp(e)&&(this.asked=!0,this.cursor===0?(this.fromAsk=!0,this.show(`initials`)):(this.initials=null,$p(tm,`-`),this.show(`select`)))}}build_initials(){this.typed=``;let e=q(`div`,`frame letters`);e.append(q(`div`,`tab`,`INITIALS`));let t=q(`div`,`cells`);Ip.forEach((e,n)=>t.append(q(`span`,n===0?`on`:``,e===` `?`&nbsp;`:e))),e.append(t);let n=q(`div`,`slots`);for(let e of[2,3,4]){let t=q(`div`,`slot wood`);t.append(q(`div`,`num`,String(e)),q(`div`,`msg blink`,e===3?`CHALLENGER<br>NEEDED!`:`JOIN IN!`)),n.append(t)}let r=q(`div`,`boxes`);r.append(q(`div`,`frame box you`,`<span class="typed"></span><span class="caret blink">_</span>`));for(let e=0;e<3;e++)r.append(q(`div`,`frame box`,`CPU`));let i=q(`div`,`left`);i.append(e),this.root.append(i,n,r);let a=()=>{for(let e of this.root.querySelectorAll(`.slot .msg`))e.innerHTML=e.innerHTML.startsWith(`JOIN`)?`CHALLENGER<br>NEEDED!`:`JOIN IN!`;this.later(1400,a)};this.later(1400,a)}key_initials(e){if(this.typed.length===3)return;let t=[...this.root.querySelectorAll(`.cells span`)],n=getComputedStyle(this.root.querySelector(`.cells`)).gridTemplateColumns.split(` `).length||4,r={ArrowLeft:-1,ArrowRight:1,ArrowUp:-n,ArrowDown:n}[e];if(r){this.cursor=(this.cursor+r+t.length)%t.length,t.forEach((e,t)=>e.classList.toggle(`on`,t===this.cursor)),this.onMove?.();return}let i=null;if(Jp(e))i=Ip[this.cursor];else if(/^Key[A-Z]$/.test(e))i=e.slice(3);else if(e===`Backspace`)i=`←`;else if(e===`Escape`)return this.typed?this.typeLetter(`←`):this.show(`mode`);i&&this.typeLetter(i)}typeLetter(e){if(this.typed=e===`←`?this.typed.slice(0,-1):this.typed+e,this.root.querySelector(`.typed`).textContent=this.typed,this.onMove?.(),this.typed.length<3)return;let t=this.typed.replace(/ /g,`-`),n=this.root.querySelector(`.box.you`),r=this.root.querySelector(`.slot`);r.classList.add(`record`);let i=Wp()?xp(t):null;if(i)return n.innerHTML=t,r.innerHTML=`<div class="msg">SECRET CODE!<br>${i.text}</div><div class="rec">${i.on?`ON`:`OFF`}</div>`,this.onPick?.(),this.later(2400,()=>this.show(`mode`));this.initials=t,this.asked=!0,$p(tm,this.initials);let a=rm(this.initials);n.innerHTML=`${this.initials}`,r.innerHTML=a.w+a.l?`<div class="msg">WELCOME BACK<br>${this.initials}</div><div class="rec">${a.w} W · ${a.l} L</div>`:`<div class="msg">NEW RECORD<br>FOR ${this.initials}</div>`,this.later(1400,()=>this.show(this.fromAsk?`select`:`mode`))}build_duo(){let e=q(`div`,`frame menu`);e.append(q(`h2`,``,`2 PLAYERS`),q(`div`,`item on`,`CO-OP<small>THE TWO OF YOU AGAINST THE CPU, ONE POKéMON EACH</small>`),q(`div`,`item`,`HEAD TO HEAD<small>ONE OF YOU ON EACH SIDE, EACH WITH A CPU PARTNER</small>`),q(`div`,`item`,`BACK`)),this.root.append(e,q(`div`,`fine`,`ONE KEYBOARD CAN SEAT BOTH PLAYERS · GAMEPADS WORK TOO`))}key_duo(e){let t=[...this.root.querySelectorAll(`.item`)];if(!this.moveList(e,t)){if(e===`Escape`)return this.show(`mode`);if(Jp(e)){if(this.onPick?.(),this.cursor===2)return this.show(`mode`);this.duoMode=this.cursor===0?`coop`:`versus`,this.show(`join`)}}}deviceLabel(e){let t=this.options.keys(),n=this.options.keyName;return e===`kb1`?`KEYBOARD · W A S D + ${n(t.p1.throw)}`:e===`kb2`?`KEYBOARD · ARROWS + ${n(t.p2.throw)}`:`GAMEPAD ${+e.slice(3)+1}`}build_join(){this.devices=[];let e=this.options.keys(),t=this.options.keyName;this.root.append(q(`div`,`banner small`,this.duoMode===`coop`?`CO-OP · WHO IS PLAYING?`:`HEAD TO HEAD · WHO IS PLAYING?`));let n=q(`div`,`joinrow`);for(let e of[1,2])n.append(q(`div`,`frame joinslot j${e}`,`<b>PLAYER ${e}</b><span class="blink">PRESS YOUR<br>THROW BUTTON</span>`));this.root.append(n,q(`div`,`frame joinhelp`,`<div><b>LEFT OF THE KEYBOARD</b> W A S D · THROW ${t(e.p1.throw)} · DODGE ${t(e.p1.dodge)} · TURBO ${t(e.p1.turbo)} · MEGA ${t(e.p1.mega)}</div><div><b>RIGHT OF THE KEYBOARD</b> ARROWS · THROW ${t(e.p2.throw)} · DODGE ${t(e.p2.dodge)} · TURBO ${t(e.p2.turbo)} · MEGA ${t(e.p2.mega)}</div><div><b>GAMEPAD</b> STICK · THROW A · DODGE B · TURBO RT · MEGA Y</div>`),q(`div`,`fine`,`<span class="kb-only">OPTIONS > KEYS CHANGES THE KEYBOARD CONTROLS · ESC BACK</span><span class="touch-only">TWO PLAYERS NEED A KEYBOARD OR TWO GAMEPADS</span>`))}key_join(e,t){if(this.devices.length>=2)return;let n=this.options.keys();if(e===`Escape`)return this.devices.length?(this.devices.pop(),this.renderJoin()):this.show(`duo`);let r=t===`kb`?e===n.p1.throw?`kb1`:e===n.p2.throw||e===`Enter`?`kb2`:null:e===`Enter`?t:null;r&&!this.devices.includes(r)&&(this.devices.push(r),this.onPick?.(),this.renderJoin(),this.devices.length<2||this.later(800,()=>{this.selCtx=this.duoMode,this.pick.opponent=null,this.show(`select`)}))}renderJoin(){[...this.root.querySelectorAll(`.joinslot`)].forEach((e,t)=>{let n=this.devices[t];e.classList.toggle(`in`,!!n),e.lastChild.className=n?``:`blink`,e.lastChild.innerHTML=n?`READY!<br><small>${this.deviceLabel(n)}</small>`:`PRESS YOUR<br>THROW BUTTON`})}whoPressed(e,t){let n=this.devices??[],r=this.options.keys(),i=n.indexOf(t);if(t===`kb`){let t=n.filter(e=>e.startsWith(`kb`)),a=[`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`,`Enter`,r.p2.throw,r.p2.dodge].includes(e);i=t.length===2?n.indexOf(a?`kb2`:`kb1`):t.length?n.indexOf(t[0]):-1}let a=t!==`kb`;return{seat:i,dr:e===`ArrowUp`||e===`KeyW`?-1:+(e===`ArrowDown`||e===`KeyS`),dc:e===`ArrowLeft`||e===`KeyA`?-1:+(e===`ArrowRight`||e===`KeyD`),ok:e===`Enter`||!a&&(e===r.p1.throw||e===r.p2.throw),alt:a?e===`Space`:e===r.p1.dodge||e===r.p2.dodge,back:e===`Escape`}}teams(){return this.teamList.filter(e=>e.key.startsWith(`PK`)&&(!e.secret||Sp(e.secret)))}columns(){let e=this.teams();return[e.slice(0,7),e.slice(7,13),e.slice(13,20),e.slice(20)]}drawOpponent(e,{fair:t=!1,not:n=null}={}){let r=this.teams().filter(t=>t!==e&&t!==n);if(!t||!e)return r[Math.floor(Math.random()*r.length)];let i=t=>Math.abs(Ld(e.members,t.members));for(let e of[.5,1.5,1/0]){let t=r.filter(t=>i(t)<=e);if(t.length>=3||e===1/0)return t[Math.floor(Math.random()*t.length)]}return r[0]}build_select(){let e=this.selCtx===`gym`?ip():null;if(this.blocked=new Set(e?e.gyms.map(e=>this.teamList.find(t=>t.key===e)):[]),e&&(this.pick.opponent=this.teamList.find(t=>t.key===e.gyms[0])),!this.pick.team||this.blocked.has(this.pick.team)||!this.teams().includes(this.pick.team)){let e=this.teams().filter(e=>!this.blocked.has(e));this.pick.team=e.find(e=>e.members.some(e=>e.p.name===`Pikachu`))??e[0],this.pick.entry=this.pick.team.members[0]}let t=this.selCtx===`versus`,n=this.selCtx===`coop`;this.pick.opponent&&this.pick.opponent!==this.pick.team||(this.pick.opponent=this.drawOpponent(this.pick.team)),t||this.blocked.add(this.pick.opponent),t&&!this.pick.opponent.members.includes(this.pick.entry2)&&(this.pick.entry2=this.pick.opponent.members[0]),this.vsLock=[!1,!1],this.locked=!1;let r=q(`div`,`frame wood conf`),i=Wp();r.append(q(`div`,`side-label`,i?`KANTO`:`WEST`));let a=q(`div`,`teamgrid`);this.columns().forEach((e,t)=>{let n=q(`ul`,t===2?`east-start`:``);for(let t of e){let e=q(`li`,``,`<span>${t.name}</span><i></i>`);e.dataset.key=t.key,e.onclick=()=>{if(!(this.locked||this.blocked.has(t)||this.selCtx===`versus`)){if(this.pick.team===t)return this.lockIn();this.pick.team=t,this.pick.entry=t.members[0],this.onMove?.(),this.renderSelect()}},n.append(e)}a.append(n)}),r.append(a,q(`div`,`side-label`,i?`JOHTO`:`EAST`));let o=q(`div`,`panels`);this.p1=q(`div`,`frame panel p1`),this.p2=q(`div`,`frame panel p2`),o.append(this.p1,this.p2);let s=q(`div`,`selbar`);if(s.append(q(`button`,`chipbtn${e||t?` gone`:``}`,`<span class="kb-only">R · </span>NEW OPPONENT`),q(`button`,`chipbtn${i&&!t?``:` gone`}`,`<span class="kb-only">Q · </span>DIFFICULTY <b>${Rp[this.options.difficulty()]}</b>`),q(`button`,`chipbtn go${t?` gone`:``}`,`<span class="kb-only">ENTER · </span>${e?`START THE RUN`:`PLAY`}`)),e){let t=q(`div`,`gymroad`,`THE GYMS `+e.gyms.map((e,t)=>{let n=this.teamList.find(t=>t.key===e);return`<span class="ty" style="--c:${Kd[Up(n)]}">${t+1} ${Rd[Up(n)]}</span>`}).join(``));s.prepend(t)}s.children[0].dataset.key=`KeyR`,s.children[1].dataset.key=`KeyQ`,s.children[2].dataset.key=`Enter`,this.root.append(r,o,s,q(`div`,`fine`,t?`EACH PLAYER: MOVE TO A TEAM · YOUR DODGE BUTTON SWITCHES POKéMON · YOUR THROW BUTTON LOCKS IN · ESC BACK`:n?`←↑→↓ TEAM · SPACE SWAPS WHO PLAYS WHICH POKéMON · ▲ YOUR TYPES HAVE THE EDGE · ▼ THEIRS DO · ESC BACK`:`<span class="kb-only">←↑→↓ TEAM · SPACE SWITCH POKéMON · ▲ YOUR TYPES HAVE THE EDGE · ▼ THEIRS DO · ESC BACK</span><span class="touch-only">TAP A TEAM, TAP IT AGAIN TO PLAY · TAP YOUR POKéMON TO SWITCH · ▲ GOOD MATCHUP · ▼ BAD</span>`)),this.renderSelect()}renderSelect(){let{team:e,entry:t,opponent:n}=this.pick,r=this.selCtx===`versus`,i=this.selCtx===`coop`;for(let t of this.root.querySelectorAll(`.teamgrid li`)){let i=this.teamList.find(e=>e.key===t.dataset.key),a=this.blocked.has(i);t.classList.toggle(`on`,i===e),t.classList.toggle(`on2`,r&&i===n),t.classList.toggle(`cpu`,a),t.classList.toggle(`locked`,r&&(i===e&&this.vsLock[0]||i===n&&this.vsLock[1]));let o=a||r?0:Ld(i.members,n.members);t.lastChild.className=r?``:a?`vs`:o>=1.5?`up`:o<=-1.5?`down`:``,t.lastChild.textContent=r?i===e?`P1`:i===n?`P2`:``:i===n?this.selCtx===`gym`?`GYM 1`:`CPU`:a?`GYM`:o>=1.5?`▲`:o<=-1.5?`▼`:``}this.root.querySelector(`.teamgrid li.on`)?.scrollIntoView({block:`nearest`});let a=Gf(`team-${e.key}`);if(r){this.fillPanel(this.p1,e,new Map([[t,`1`]]),n,`PLAYER 1${this.vsLock[0]?` · READY!`:``}`),this.fillPanel(this.p2,n,new Map([[this.pick.entry2,`2`]]),e,`PLAYER 2${this.vsLock[1]?` · READY!`:``}`);return}let o=new Map([[t,`1`]]);i&&o.set(e.members.find(e=>e!==t)??t,`2`),this.fillPanel(this.p1,e,o,n,this.selCtx===`gym`?`YOUR STARTERS`:`YOUR TEAM${a&&!i?` · BEST ${a.grade} ${Hp(a.score)}`:``}`),this.fillPanel(this.p2,n,new Map,e,this.selCtx===`gym`?`THE FIRST GYM`:`TONIGHT'S OPPONENT`)}fillPanel(e,t,n,r,i){e.className=`frame panel ${e===this.p1?`p1`:`p2`}`,e.replaceChildren();let[a,o]=t.members,s=q(`div`,`faces`),c=t=>{let r=q(`div`,`fc`),i=e===this.p1;return r.append(this.face(t,n.get(t)??null,i),q(`div`,`cap`,`<span>${t.p.name}${i?` <i>LV.${jf(t.p.name)}</i>`:``}</span>${Yp(t.types)}`)),r};s.append(c(a),sm(t),c(o??a));let l=q(`div`,`ratings`);for(let[e,t]of Wp()?Fp:Pp)l.append(cm(a.p[e],!1),q(`div`,`lbl`,t),cm((o??a).p[e],!0));e.append(q(`div`,`teamname`,`<small>${i}</small>${t.name}`),s,l)}face(e,t,n=!1){let r=q(`div`,`face${t?` you p${t}`:``}`);t&&r.append(q(`span`,`tag t${t}`,t));let i=q(`div`,`art`,e.pokemon?``:`<span class="jersey">${e.number}</span>`);r.append(i);let a=n&&Wp()&&Ff(e.p.name).shinyOn;return this.portraitFor(e,{shiny:a}).then(e=>{e&&i.append(lm(e))}),r}stepTeam(e,t,n,r){let i=this.columns(),a=i.findIndex(t=>t.includes(e)),o=i[a].indexOf(e);for(let e=0;e<12;e++)if(a=(a+n+i.length)%i.length,o=Math.min((o+t+i[a].length)%i[a].length,i[a].length-1),!r.has(i[a][o]))return i[a][o];return e}keyVersus(e,t){let n=this.whoPressed(e,t);if(n.back)return n.seat>=0&&this.vsLock[n.seat]?(this.vsLock[n.seat]=!1,this.renderSelect()):this.show(`duo`);if(n.seat<0||this.vsLock[n.seat])return;let[r,i,a]=n.seat?[`opponent`,`entry2`,`team`]:[`team`,`entry`,`opponent`];if(n.alt){let e=this.pick[r];this.pick[i]=e.members[(e.members.indexOf(this.pick[i])+1)%e.members.length],this.onMove?.()}else if(n.ok)this.vsLock[n.seat]=!0,this.onPick?.(),this.vsLock[0]&&this.vsLock[1]&&(this.locked=!0,this.setMatch(this.versusMatch()),this.later(500,()=>this.show(`matchup`)));else if(n.dr||n.dc){let e=this.stepTeam(this.pick[r],n.dr,n.dc,new Set([this.pick[a]]));if(e===this.pick[r])return;this.pick[r]=e,this.pick[i]=e.members[0],this.onMove?.()}else return;this.renderSelect()}key_select(e,t){if(this.locked)return;if(this.selCtx===`versus`)return this.keyVersus(e,t);if(e===`Escape`)return this.selCtx===`gym`&&ap(),this.show(this.selCtx===`coop`?`duo`:`mode`);if(e===`Space`||e===`KeyX`){let{team:e,entry:t}=this.pick;return e.members.length>1&&(this.pick.entry=e.members[(e.members.indexOf(t)+1)%e.members.length]),this.onMove?.(),this.renderSelect()}if(e===`KeyR`&&this.selCtx!==`gym`)return this.blocked.delete(this.pick.opponent),this.pick.opponent=this.drawOpponent(this.pick.team,{not:this.pick.opponent}),this.blocked.add(this.pick.opponent),this.onPick?.(),this.renderSelect();if(e===`KeyQ`&&Wp()){this.options.cycleDifficulty(),this.onPick?.(),this.root.querySelector(`.selbar .chipbtn:nth-child(2) b`).textContent=Rp[this.options.difficulty()];return}if(e===`Enter`)return this.lockIn();let n=e===`ArrowUp`||e===`KeyW`?-1:+(e===`ArrowDown`||e===`KeyS`),r=e===`ArrowLeft`||e===`KeyA`?-1:+(e===`ArrowRight`||e===`KeyD`);if(!n&&!r)return;let i=this.stepTeam(this.pick.team,n,r,this.blocked);i!==this.pick.team&&(this.pick.team=i,this.pick.entry=i.members[0],this.onMove?.(),this.renderSelect())}lockIn(){if(!(this.locked||this.blocked.has(this.pick.team))){if(this.locked=!0,this.onPick?.(),this.root.querySelector(`.teamgrid li.on`)?.classList.add(`locked`),this.selCtx===`gym`)return this.later(450,()=>this.startRun());this.setMatch(this.quickMatch()),this.later(450,()=>this.show(`matchup`))}}setMatch(e){this.match=e,e.items??=this.itemsFor(e)}itemsFor(e){if(!Wp()||e.ctx===`tutorial`)return[null,null,null,null];let t=this.itemPool(e),n=()=>pu[Math.floor(Math.random()*pu.length)],r=e.mine.members.map(e=>Yf(e,t)),i=e.ctx===`versus`?e.theirs.members.map(e=>Yf(e,t)):e.gym?e.theirs.members.map(()=>jp(e.gym).item):this.options.difficulty()===`easy`?[null,null]:e.theirs.members.map(n);return[...r,...i]}itemPool(e=this.match){return e.ctx===`versus`?pu:qf()}quickMatch(e=this.selCtx===`coop`?`coop`:`quick`){let{team:t,entry:n,opponent:r}=this.pick,i=e=>e.key.replace(/^PK-/,``);return{ctx:e,back:`select`,teamKey:t.key,...e===`coop`?{humans:[0,1],devices:this.devices,title:`CO-OP MATCH-UP`}:{},mine:{name:t.name,code:i(t),members:[n,t.members.find(e=>e!==n)??n]},theirs:{name:r.name,code:i(r),members:r.members}}}versusMatch(){let{team:e,entry:t,opponent:n,entry2:r}=this.pick,i=e=>e.key.replace(/^PK-/,``),a=(e,t)=>({name:e.name,code:i(e),members:[t,e.members.find(e=>e!==t)??t]});return{ctx:`versus`,back:`select`,teamKey:e.key,humans:[0,2],devices:this.devices,level:`mate`,title:`HEAD TO HEAD`,mine:a(e,t),theirs:a(n,r)}}lessonSpec(){let e=e=>this.roster.find(t=>t.p.name===e);return{ctx:`tutorial`,mine:Tp.mine.map(e),theirs:Tp.theirs.map(e),names:[`Your Team`,`Practice Squad`],codes:[`YOU`,`CPU`],teamKey:`tutorial`,level:`easy`}}startLesson(){this.lastSpec=this.lessonSpec(),this.hide(),this.onStart(this.lastSpec)}specOf(e){return{ctx:e.ctx,mine:e.mine.members,theirs:e.theirs.members,names:[e.mine.name,e.theirs.name],codes:[e.mine.code,e.theirs.code],teamKey:e.teamKey,level:e.level,diffKey:e.diffKey,mod:e.mod,dailyKey:e.dailyKey,gym:e.gym,humans:e.humans,devices:e.devices,items:e.items?[...e.items]:void 0}}play(e=this.match){this.lastSpec=this.specOf(e),this.hide(),this.onStart(this.lastSpec)}build_matchup(){let{mine:e,theirs:t,ctx:n}=this.match,r=e.members[0];this.root.append(q(`div`,`banner`,this.match.title??`TONIGHT'S MATCH-UP`));let i=q(`div`,`versus`),a=e=>{let t=q(`div`,`vs-team`);return t.append(sm(e,!0),q(`div`,`teamname`,e.name)),t};i.append(a(e),q(`div`,`vs-mark`,`<span>V</span><span>S</span>`),a(t));let o=q(`div`,`versus faces-row`),s=Wp(),c=n===`versus`,l=n===`coop`,u=(n,i)=>!i&&n===r?`1`:l&&!i&&n===e.members[1]||c&&i&&n===t.members[0]?`2`:null,d=(e,t)=>{let n=q(`div`,`frame pair`);for(let i of e.members){let e=this.face(i,u(i,t),!t&&!c);if(e.append(q(`div`,`facetags`,Yp(i.types)+(t&&s?Zp(r,i):``))),s){let n=Wd[i.pokemon?.dex],r=n&&!t&&!c&&!Ff(i.p.name).evo;e.append(q(`div`,`evo-tag ${n&&!r?`mega`:`max`}`,r?`MEGA AT LV.12`:n?`MEGA`:`MAX`))}n.append(e)}if(!s)return n;let i=q(`div`,`paircol`),a=q(`div`,`heldrow`);return e.members.forEach(()=>a.append(q(`div`,`held`))),i.append(n,a),i};if(o.append(d(e,!1),q(`div`,`spacer`),d(t,!0)),this.itemSlots=!s||this.match.fixed?[[],[]]:c?[[0,1],[2,3]]:l?[[0],[1]]:[[0,1],[]],this.itemCur=[this.itemSlots[0][0]??-1,this.itemSlots[1][0]??-1],this.heldInfo=q(`div`,`heldinfo`),!s)return this.root.append(i,o,q(`div`,`fine blink`,`${Kp} TO TIP OFF`)),this.later(4200,()=>this.startGame());if(this.match.gym){let e=jp(this.match.gym),[t,n,r]=kp[e.rule],a=q(`div`,`frame leader`);a.style.setProperty(`--c`,Kd[this.match.gym]);let s=q(`div`,`lt`,`<b>LEADER ${e.name}</b><small>${e.title}</small><p>“${e.intro}”</p><div class="rule"><i>${t}</i><span><b>HOUSE RULE · ${n}</b>${r}</span></div>`);return a.append(Np(this.match.gym,4),s),this.root.append(i,o,this.heldInfo,a,q(`div`,`fine blink`,`${Kp} TO START`)),this.renderHeld(),this.later(12e3,()=>this.startGame())}let f=this.options.keyName,p=this.options.keys().p1,m=(e,t)=>`<span class="kb-only">${e}</span><span class="touch-only">${t}</span>`,h=q(`div`,`frame howto`),g=Qp(`pokejam-played`)===`1`;h.innerHTML=c?`<dl><dt>HEAD TO HEAD</dt><dd>FIRST TO TWO ROUNDS · IF YOUR POKéMON FAINTS YOU TAKE OVER ITS PARTNER · NOTHING IS RECORDED</dd></dl>`:l?`<dl><dt>CO-OP</dt><dd>ONE POKéMON EACH · IF YOURS FAINTS YOU PLAY THE OUTFIELD BEHIND THEIR END LINE, AND A CATCH BY YOUR PARTNER BRINGS YOU BACK</dd></dl>`:g?`<dl><dt>▲ / ▼</dt><dd>HOW ${r.p.name.toUpperCase()}'S THROWS LAND ON EACH OPPONENT · PAUSE FOR THE CONTROLS</dd></dl>`:`<h2>HOW TO PLAY</h2><dl><dt>THROW</dt><dd>${m(`HOLD ${f(p.throw)}, LET GO IN THE GREEN · UP / DOWN PICKS THE TARGET, OR AIM WITH THE MOUSE`,`HOLD ON THE RIGHT, SWIPE TO AIM, LET GO IN THE GREEN`)}</dd><dt>CATCH</dt><dd>${m(f(p.throw),`TAP`)} AS IT ARRIVES · KEEPS THE BALL AND REVIVES A FAINTED PARTNER</dd><dt>DODGE</dt><dd>${m(f(p.dodge),`SWIPE`)} TO SIDESTEP · WHILE WINDING UP IT SWITCHES TO A CURVE OR A LOB</dd><dt>POWER</dt><dd>${m(`HOLD ${f(p.turbo)}`,`HOLD TURBO`)} WHILE WINDING UP FOR YOUR TYPE'S SIGNATURE MOVE</dd><dt>MEGA</dt><dd>GOOD PLAYS FILL THE MEGA METER, THEN ${m(`PRESS ${f(p.mega)}`,`TAP MEGA`)}: <b class="mega">MEGA</b> EVOLVE FOR THE MATCH OR <b class="max">MAX</b> OUT FOR 15s</dd></dl><p class="more">NEW HERE? HOW TO PLAY ON THE MENU IS A TWO-MINUTE LESSON.</p>`,this.root.classList.toggle(`newbie`,!g&&!c&&!l),this.root.append(i,o,this.heldInfo,h,q(`div`,`fine blink`,`${Kp} TO START`)),this.renderHeld(),this.later(g||c||l?n===`quick`?6e3:9e3:16e3,()=>this.startGame())}renderHeld(){let{items:e,ctx:t}=this.match,n=[...this.root.querySelectorAll(`.heldrow .held`)],r=t===`versus`||t===`coop`;n.forEach((t,n)=>{let r=e[n],i=this.itemSlots.findIndex(e=>e.includes(n));t.className=`held${i>=0?` pick`:``}${this.itemCur.includes(n)?` on`:``}${i===1?` p2`:``}${r?``:` none`}`,i>=0?t.dataset.key=`Item${n}`:delete t.dataset.key,t.replaceChildren(...r?[vf(r,1),q(`span`,``,fu[r].name)]:[q(`span`,``,`NO ITEM`)]),i>=0&&(t.prepend(q(`i`,``,`◀`)),t.append(q(`i`,``,`▶`)))});let i=this.itemCur[0],a=[...this.match.mine.members,...this.match.theirs.members],o=this.itemPool().length,s=o<pu.length?` · ${o} OF ${pu.length} ITEMS: GYM LEADERS HOLD THE REST`:``,c=t=>`<b>${a[t].p.name.toUpperCase()} · ${fu[e[t]].name}</b> ${fu[e[t]].does}`;this.heldInfo.innerHTML=i<0||!e[i]?``:r?`${c(this.itemCur[0])}<br><span class="p2">${c(this.itemCur[1])}</span><small>EACH PLAYER: LEFT / RIGHT CHANGES THE ITEM${t===`versus`?` · UP / DOWN THE POKéMON`:``}</small>`:`${c(i)}<small><span class="kb-only">←→ CHANGE ITEM · ↑↓ OTHER POKéMON</span><span class="touch-only">TAP AN ITEM TO CHANGE IT</span>${s}</small>`}heldKey(e,t){let{items:n,ctx:r}=this.match,i=r===`versus`||r===`coop`,a=0,o=0,s=0,c=/^Item(\d)$/.exec(e);if(c){let e=+c[1];if(a=this.itemSlots.findIndex(t=>t.includes(e)),a<0)return!0;this.itemCur[a]=e,o=1}else if(i){let n=this.whoPressed(e,t);if(n.seat<0||!n.dc&&!n.dr)return!1;({seat:a,dc:o,dr:s}=n)}else if(o=[`ArrowLeft`,`KeyA`].includes(e)?-1:+!![`ArrowRight`,`KeyD`].includes(e),s=+!![`ArrowUp`,`KeyW`,`ArrowDown`,`KeyS`].includes(e),!o&&!s)return!1;let l=this.itemSlots[a];if(!l.length)return!1;for(let e of this.timers)clearTimeout(e);if(this.timers=[],this.root.querySelector(`.fine.blink`)?.classList.remove(`blink`),s&&l.length>1&&(this.itemCur[a]=l[(l.indexOf(this.itemCur[a])+1)%l.length]),o){let e=this.itemCur[a],t=this.itemPool(),r=t[(t.indexOf(n[e])+o+t.length)%t.length];n[e]=r,Xf([...this.match.mine.members,...this.match.theirs.members][e].p.name,r)}return this.onMove?.(),this.renderHeld(),!0}key_matchup(e,t){Wp()&&this.itemSlots&&this.heldKey(e,t)||(Jp(e)&&this.startGame(),e===`Escape`&&this.show(this.match.back??`select`))}startGame(){this.name===`matchup`&&this.play()}build_quarter({quarter:e,teams:t,players:n,mode:r,winner:i}){if(r===`dodge`){let[r,a]=Bp[Math.floor(Math.random()*Bp.length)],o=q(`div`,`frame tips small`);o.append(q(`h3`,``,`TIP · ${r}`),q(`p`,``,a)),this.root.append(q(`div`,`banner small`,`ROUND ${e} TO ${i.name.toUpperCase()}`),dm(t),fm(t,n),o)}else if(e===2)this.root.append(q(`div`,`banner`,`HALFTIME`),dm(t),fm(t,n));else{let[n,r]=zp[(e-1+Math.floor(Math.random()*zp.length))%zp.length],i=q(`div`,`frame tips`);i.append(q(`h2`,``,`COACHING TIPS`),q(`h3`,``,n),q(`p`,``,r)),this.root.append(q(`div`,`banner small`,`END OF ${Lp[e]??`THE`} QUARTER`),dm(t),i)}this.root.append(q(`div`,`frame heal`,`<i></i>ALL POKéMON WERE FULLY HEALED!<small>${r===`dodge`?`HP AND `:``}TURBO RESTORED</small>`)),this.root.append(q(`div`,`fine blink`,`${Kp} TO CONTINUE`)),this.later(e===2?9e3:7e3,()=>this.resume())}key_quarter(e){Jp(e)&&this.resume()}resume(){[`quarter`,`pause`,`controls`,`options`].includes(this.name)&&(this.hide(),this.onResume())}build_final({teams:e,players:t,won:n,mode:r,result:i}){let a=i??{ctx:`quick`,won:n,levels:[],feats:[]},o=a.gym,s=a.ctx===`daily`,c=a.ctx===`versus`,l=c?`PLAYER ${n?1:2} WINS!`:o?o.champion?`LEAGUE CHAMPION!`:n?`GYM ${o.cleared} CLEARED!`:o.retry?`GYM ${o.cleared+1} HOLDS · ONE MORE TRY`:`RUN OVER · ${o.cleared} OF 8 BADGES`:s?`DAILY CHALLENGE · ${n?`WIN`:`LOSS`}`:n?`YOU WIN!`:`FINAL`,u=q(`div`,`final-grid`),d=q(`div`,`col`);if(d.append(dm(e),fm(e,t)),u.append(d),a.grade&&u.append(um(a)),this.root.append(q(`div`,`banner`,l),u),a.spec?.gym){let e=jp(a.spec.gym),t=q(`div`,`frame leaderline`);if(t.style.setProperty(`--c`,Kd[a.spec.gym]),t.append(Np(a.spec.gym,2),q(`div`,``,`<b>LEADER ${e.name}</b>“${n?e.lose:e.win}”`)),a.item){let e=q(`div`,`gift`,`<div><b>YOU WON THE ${fu[a.item].name}!</b>${fu[a.item].does}<small>CHOOSE IT ON THE MATCH-UP SCREEN</small></div>`);e.prepend(vf(a.item,2)),t.append(e),t.classList.add(`gave`)}this.root.append(t)}let f=q(`div`,`frame levels`);for(let e of a.levels){f.append(q(`div`,``,`${e.name.toUpperCase()} grew to <b>LV. ${e.to}</b>!${e.gained>1?` <small>+${e.gained}</small>`:``}`));for(let t of e.unlocked)f.append(q(`div`,`star`,`★ ${e.name.toUpperCase()} UNLOCKED ${t}!`))}let p=this.roster.filter(e=>!e.secret).length;a.caught&&f.append(q(`div`,`star`,`★ ${a.caught.toUpperCase()} WAS CAUGHT! <small>${Pf()} OF ${p} IN THE POKéDEX</small>`));for(let[,e]of a.feats??[])f.append(q(`div`,`star`,`★ RIBBON EARNED: ${e}`));if(o?.done&&f.append(q(`div`,`rec`,`RUN SCORE ${Hp(o.total)}${o.best?` · A NEW BEST RUN!`:``}${o.caught.length?` · CAUGHT ${o.caught.length}`:``}`)),s&&a.daily&&f.append(q(`div`,`rec`,a.daily.first?`TODAY'S RESULT IS IN · ${a.daily.streak}-DAY STREAK`:`A PRACTICE RUN · TODAY'S FIRST RESULT STANDS`)),s&&a.daily&&this.options.board?.boardOn()){let e=q(`div`,`rec`,`TODAY'S BOARD: CHECKING…`);f.append(e);let t=hp(a.spec.dailyKey);this.later(900,()=>this.options.board.fetchBoard(a.spec.dailyKey,t?.score).then(t=>{e.textContent=t?.rank?`TODAY'S BOARD: #${t.rank} OF ${Math.max(t.total,t.rank)}`:`TODAY'S BOARD COULD NOT BE REACHED`}))}if(this.initials&&!c){let e=im(this.initials,n);f.append(q(`div`,`rec`,`${this.initials} · ${n?`WIN`:`LOSS`} · RECORD ${e.w}-${e.l}`))}f.children.length&&this.root.append(f),$p(`pokejam-played`,`1`);let m=!!this.lastSpec,h=()=>{this.onQuit(),this.show(`mode`)};if(c)this.finalMenu=[[`REMATCH`,()=>this.play(),!m],[`CHANGE TEAMS`,()=>{this.onQuit(),this.selCtx=`versus`,this.show(`select`)}],[`QUIT`,h]];else if(o&&n&&!o.done)this.finalMenu=[[`CATCH A POKéMON`,()=>{this.onQuit(),this.show(`catch`,{from:a.spec.theirs})}]];else if(o?.retry)this.finalMenu=[[`BACK TO THE ROAD`,()=>{this.onQuit(),this.show(`ladder`)}]];else if(o)this.finalMenu=[[`NEW RUN`,()=>{this.onQuit(),this.openLadder()}],[`MENU`,h]];else if(s){let e=hp(a.spec.dailyKey);this.finalMenu=[[`COPY RESULT`,()=>this.copyDaily(),!e],[`PLAY AGAIN`,()=>this.play(),!m],[`MENU`,h]]}else this.finalMenu=[[`REMATCH`,()=>this.play(),!m],[`NEXT OPPONENT`,()=>{this.blocked?.delete(this.pick.opponent),this.pick.opponent=this.drawOpponent(this.pick.team,{fair:!0,not:this.pick.opponent}),this.setMatch(this.quickMatch(a.ctx===`coop`?`coop`:`quick`)),this.show(`matchup`)},!m||!this.pick.opponent],[`CHANGE TEAM`,()=>{this.onQuit(),this.pick.opponent=null,this.selCtx=a.ctx===`coop`?`coop`:`quick`,this.show(`select`)}],[`QUIT`,h]];let g=q(`div`,`frame menu row`);this.cursor=this.finalMenu.findIndex(([,,e])=>!e),this.finalMenu.forEach(([e,,t],n)=>g.append(q(`div`,`item${t?` off`:n===this.cursor?` on`:``}`,e))),this.root.append(g);let _=this.options.difficulty(),v=e[0].score>0&&e[1].score===0,y=r!==`dodge`||a.ctx!==`quick`?``:n&&v&&_!==`hard`?`A CLEAN SWEEP ON ${Rp[_]}. READY FOR ${Rp[_===`easy`?`normal`:`hard`]}? IT'S ON THE TEAM SCREEN.`:!n&&_!==`easy`?`TOUGH ONE. ${Rp[_===`hard`?`normal`:`easy`]} DIFFICULTY IS ON THE TEAM SCREEN.`:``;y&&this.root.append(q(`div`,`fine`,y))}key_final(e){let t=[...this.root.querySelectorAll(`.item`)];if(!this.moveList(e,t,!0)){if(e===`Escape`)return this.onQuit(),this.show(`mode`);Jp(e)&&(this.onPick?.(),this.finalMenu[this.cursor]?.[1]())}}build_pause(){let e=q(`div`,`frame menu`),t=[`quick`,`coop`,`versus`,`tutorial`].includes(this.lastSpec?.ctx);e.append(q(`h2`,``,`PAUSED`),q(`div`,`item on`,`RESUME`),q(`div`,`item`,`CONTROLS`),q(`div`,`item`,`OPTIONS`),q(`div`,`item${t?``:` off`}`,`${this.lastSpec?.ctx===`tutorial`?`RESTART THE LESSON`:`RESTART MATCH`}${t||!this.lastSpec?``:`<small>NOT IN A GYM OR THE DAILY</small>`}`),q(`div`,`item`,`QUIT GAME`)),this.root.append(e);let n=this.lastSpec;if(Wp()&&n?.items?.some(Boolean)){let e=q(`div`,`frame heldlist`,`<h3>HELD ITEMS</h3>`);[...n.mine,...n.theirs].forEach((t,r)=>{let i=n.items[r];if(!fu[i])return;let a=q(`div`,r>=2?`them`:``,`<b>${t.p.name.toUpperCase()}</b><span>${fu[i].name}</span><small>${fu[i].does}</small>`);a.prepend(vf(i,1)),e.append(a)}),this.root.append(e)}}key_pause(e){let t=[...this.root.querySelectorAll(`.item`)];if(this.moveList(e,t))return;if(e===`Escape`)return this.resume();if(!Jp(e))return;this.onPick?.();let n=this.cursor;if(n===0)return this.resume();if(n===1)return this.show(`controls`);if(n===2)return this.optionsBack=`pause`,this.show(`options`);if(n===3)return this.lastSpec?.ctx===`tutorial`?this.startLesson():this.play();this.lastSpec?.ctx===`gym`&&ap(),this.onQuit(),this.show(`mode`)}build_controls(){let e=q(`div`,`frame howto controls`),t=this.options.keyName,n=this.options.keys().p1;e.innerHTML=`<h2>CONTROLS</h2><table><tr><th></th><th>KEYBOARD</th><th>GAMEPAD</th><th>TOUCH</th></tr>`+(Wp()?[[`MOVE`,`ARROWS / WASD`,`LEFT STICK`,`LEFT THUMB`],[`THROW`,`HOLD ${t(n.throw)}, LET GO IN THE GREEN`,`HOLD A`,`HOLD ON THE RIGHT`],[`AIM`,`UP / DOWN PICKS A TARGET · OR THE MOUSE`,`RIGHT STICK`,`SWIPE WHILE HOLDING`],[`CURVE / LOB`,`${t(n.dodge)} WHILE WINDING UP`,`B WHILE HOLDING A`,`PASS BUTTON WHILE HOLDING`],[`POWER`,`HOLD ${t(n.turbo)} WHILE WINDING UP`,`RT / X`,`TURBO BUTTON`],[`CATCH`,`${t(n.throw)} AS THE BALL ARRIVES`,`A`,`TAP`],[`DODGE`,`${t(n.dodge)} (+ A DIRECTION)`,`B`,`SWIPE`],[`PASS`,`${t(n.dodge)} WITH THE BALL, OR TO CALL FOR IT`,`B`,`PASS BUTTON`],[`ORDER`,`${t(n.order)}: WHO YOUR PARTNER TARGETS`,`LB`,`ORDER BUTTON`],[`MEGA`,`${t(n.mega)} WHEN THE METER IS FULL`,`Y`,`MEGA BUTTON`],[`PAUSE`,`ESC`,`START`,`II`]]:[[`MOVE`,`ARROWS / WASD`,`LEFT STICK`,`-`],[`SHOOT / BLOCK`,`SPACE (LET GO AT THE TOP)`,`A`,`-`],[`PASS / STEAL`,`E`,`B`,`-`],[`TURBO`,`SHIFT`,`RT / X`,`-`],[`PAUSE`,`ESC`,`START`,`-`]]).map(e=>`<tr><td>${e[0]}</td><td>${e[1]}</td><td>${e[2]}</td><td>${e[3]}</td></tr>`).join(``)+`</table>`,this.root.append(e,q(`div`,`fine blink`,`${Kp} TO GO BACK`))}key_controls(e){(Jp(e)||e===`Escape`)&&this.show(`pause`)}build_graduate({feats:e=[]}){this.root.append(q(`div`,`banner`,`LESSON COMPLETE!`));let t=q(`div`,`frame levels`);for(let[,n]of e)t.append(q(`div`,`star`,`★ RIBBON EARNED: ${n}`));t.append(q(`div`,``,`THROW IN THE GREEN · CATCH OR SIDESTEP WHAT COMES BACK`),q(`div`,``,`CURVES AND LOBS BEAT CATCHERS · POWER THROWS ADD YOUR SIGNATURE MOVE`),q(`div`,`rec`,`ROOKIE DIFFICULTY IS A GOOD PLACE TO START`)),this.root.append(t),this.gradMenu=[[`QUICK MATCH`,()=>{this.onQuit(),this.selCtx=`quick`,this.pick.opponent=null,this.show(this.asked?`select`:`ask`)}],[`GYM CHALLENGE`,()=>{this.onQuit(),this.openLadder()}],[`MENU`,()=>{this.onQuit(),this.show(`mode`)}]];let n=q(`div`,`frame menu row`);this.gradMenu.forEach(([e],t)=>n.append(q(`div`,`item${t===0?` on`:``}`,e))),this.root.append(n)}key_graduate(e){let t=[...this.root.querySelectorAll(`.item`)];if(!this.moveList(e,t,!0)){if(e===`Escape`)return this.onQuit(),this.show(`mode`);Jp(e)&&(this.onPick?.(),this.gradMenu[this.cursor][1]())}}};function om(e,t){let n=q(`table`,`frame boxscore`);return n.innerHTML=`<tr><th></th><th>HITS</th><th>DMG</th><th>KO</th><th>CATCH</th><th>DODGE</th></tr>`,e.forEach((e,r)=>{for(let e of t.filter(e=>e.teamIndex===r)){let t=e.stats;n.insertAdjacentHTML(`beforeend`,`<tr class="t${r}"><td>${e.info.name}</td>
        <td>${t.hits}/${t.throws} <small>${qp(t.hits,t.throws)}</small></td><td>${t.dmg}</td><td>${t.ko}</td>
        <td>${t.catches}</td><td>${t.dodges}</td></tr>`)}}),n}function sm(e,t=!1){let n=[...new Set(e.members.flatMap(e=>e.types??[]))],r=Kd[n[0]]??`#e3262e`,i=Kd[n[1]]??Kd[n[0]]??`#1b3f8c`,a=e.code??e.members[0].team.abbr.replace(/^PK-/,``),o=q(`div`,`badge${t?` big`:``}`,`<span>${a}</span>`);return o.style.setProperty(`--c1`,r),o.style.setProperty(`--c2`,i),o}function cm(e,t){let n=q(`i`,t?`bar r`:`bar`);return n.append(q(`em`)),n.firstChild.style.width=`${e/6*100}%`,n}function lm(e){let t=document.createElement(`canvas`);return t.width=e.width,t.height=e.height,t.getContext(`2d`).drawImage(e,0,0),t}function um(e){let t=e.grade,n=q(`div`,`frame grade g-${t.grade}`),r=e.cheat?`A CODE IS ON · NOT RECORDED`:e.coop?`CO-OP · YOUR COMBINED PLAY`:e.best===`beat`?`A NEW BEST!`:``,i=[t.diff>1?`×${t.diff} DIFFICULTY`:``,t.underdog>1?`×${t.underdog.toFixed(2)} UNDERDOG`:``].filter(Boolean).join(` · `);return n.innerHTML=`<div class="top"><b class="letter">${t.grade}</b><div><div class="pts">${Hp(t.score)} <small>PTS</small></div>${r?`<div class="best">${r}</div>`:``}${i?`<div class="mult">${i}</div>`:``}</div></div><dl>${t.lines.map(([e,t])=>`<dt>${e}</dt><dd>${t>0?`+`:``}${Hp(t)}</dd>`).join(``)}</dl>`,n}function dm(e){let t=q(`div`,`frame scoreline`);for(let n of e)t.append(q(`div`,`row`,`<span>${n.name}</span><b>${n.score}</b>`));return t}function fm(e,t){if(t[0].stats.ko!==void 0)return om(e,t);let n=q(`table`,`frame boxscore`);return n.innerHTML=`<tr><th></th><th>PTS</th><th>FG</th><th>3PT</th><th>DNK</th><th>STL</th><th>BLK</th></tr>`,e.forEach((e,r)=>{for(let e of t.filter(e=>e.teamIndex===r)){let t=e.stats;n.insertAdjacentHTML(`beforeend`,`<tr class="t${r}"><td>${e.info.name}</td><td>${t.pts}</td>
        <td>${t.fgm}/${t.fga} <small>${qp(t.fgm,t.fga)}</small></td><td>${t.tpm}/${t.tpa}</td>
        <td>${t.dunks}</td><td>${t.stl}</td><td>${t.blk}</td></tr>`)}}),n}var pm=e=>e.toUpperCase(),mm={super:`▲`,normal:`·`,weak:`▼`,immune:`▼`};Object.assign(am.prototype,{entryNamed(e){return this.roster.find(t=>t.p.name===e)},teamKeyed(e){return this.teamList.find(t=>t.key===e)},league(){return this.teamList.filter(e=>!e.secret)},myName(){return this.initials?`${this.initials}'S TEAM`:`YOUR TEAM`},heldTag(e,t=``){let n=q(`div`,`heldtag`,`<span>${fu[e].name}</span>${t?`<em>${t}</em>`:``}`);return n.prepend(vf(e,1)),n},tile(e,{mine:t=!1,cls:n=``,sub:r=``}={}){let i=q(`div`,`tile ${n}`),a=q(`div`,`art`);i.append(a,q(`div`,`tn`,e.p.name),q(`div`,`ts`,r));let o=t&&Ff(e.p.name).shinyOn;return this.portraitFor(e,{shiny:o,scale:2}).then(e=>{e&&a.append(lm(e))}),i},openLadder(){let e=ip();if(e||=rp(this.league(),this.options.difficulty(),this.strength),e.party.length)return this.show(`ladder`);this.selCtx=`gym`,this.pick.opponent=null,this.show(`select`)},startRun(){let e=ip(),{team:t,entry:n}=this.pick;e.difficulty=this.options.difficulty(),e.party=[n,...t.members.filter(e=>e!==n)].map(e=>e.p.name);for(let t of e.party)zf(t);Df(),this.selCtx=`quick`,this.show(`ladder`)},gymMatch(e,t,n){let r=this.teamKeyed(e.gyms[e.index]),i=Up(r),a=jp(i).rule;return{ctx:`gym`,back:`ladder`,teamKey:`gym`,level:cp(e),diffKey:e.difficulty,gym:i,mod:a===`none`?void 0:a,title:`GYM ${e.index+1} · THE ${np[i]} BADGE`,mine:{name:this.myName(),code:this.initials??`YOU`,members:[t,n]},theirs:{name:r.name,code:r.key.replace(/^PK-/,``),members:r.members}}},build_ladder(){let e=ip();if(!e)return this.show(`mode`);let t=K.ladder.best[e.difficulty]??0;this.root.append(q(`div`,`banner small`,`GYM CHALLENGE · ${Rp[e.difficulty]} · ${e.lives?`♥`:`♡`}`));let n=q(`div`,`road`);e.gyms.forEach((t,r)=>{let i=Up(this.teamKeyed(t)),a=q(`div`,`gym${r<e.index?` done`:r===e.index?` next`:``}`);a.style.setProperty(`--c`,Kd[i]),a.innerHTML=`<i>${r<e.index?`✓`:r+1}</i><b>${Rd[i]}</b><span>${jp(i).name}<br>${kp[jp(i).rule][0]} ${kp[jp(i).rule][1]}</span>`,n.append(a)}),this.root.append(n);let r=this.teamKeyed(e.gyms[e.index]),i=q(`div`,`frame ladinfo`),a=q(`div`,`side`),o=Up(r),s=jp(o),[c,l,u]=kp[s.rule];a.append(q(`h3`,``,`NEXT · GYM ${e.index+1}<small>${pm(r.name)}</small>`));let d=q(`div`,`tiles`),f=q(`div`,`tile leadertile`);f.style.setProperty(`--c`,Kd[o]),f.append(Np(o,2),q(`div`,`tn`,s.name),q(`div`,`ts`,`GYM LEADER`)),d.append(f);for(let e of r.members)d.append(this.tile(e,{sub:Yp(e.types)}));a.append(d,q(`div`,`houserule`,`<i>${c}</i><span><b>${l}</b> ${u}</span>`));let p=this.heldTag(s.item,Kf(s.item)?`THEIR POKéMON HOLD IT`:`WIN HERE AND IT IS YOURS`);p.classList.add(`prize`),Kf(s.item)||p.classList.add(`new`),a.append(p);let m=q(`div`,`side`);m.append(q(`h3`,``,`YOUR PARTY · ${e.party.length} OF 6`));let h=q(`div`,`tiles`);for(let t of e.party){let e=this.entryNamed(t);h.append(this.tile(e,{mine:!0,sub:`${Yp(e.types)}<em>LV.${jf(t)}</em>`}))}m.append(h),i.append(m,a),this.root.append(i);let g=q(`div`,`frame menu row`);g.append(q(`div`,`item on`,`CHALLENGE GYM ${e.index+1}`),q(`div`,`item`,`ABANDON RUN`),q(`div`,`item`,`BACK`)),this.root.append(g,q(`div`,`fine`,`BEAT A GYM TO CATCH ONE OF ITS POKéMON · ${e.lives?`ONE SECOND TRY LEFT`:`NO SECOND TRIES LEFT: A LOSS ENDS THE RUN`} · BEST ON ${Rp[e.difficulty]}: ${t} OF 8`))},key_ladder(e){let t=[...this.root.querySelectorAll(`.item`)];if(this.moveList(e,t,!0))return;if(e===`Escape`)return this.show(`mode`);if(!Jp(e))return;this.onPick?.();let n=ip();if(this.cursor===1)return ap(),this.show(`mode`);if(this.cursor===2)return this.show(`mode`);if(n.party.length>2)return this.show(`party`);let[r,i]=n.party.map(e=>this.entryNamed(e));this.setMatch(this.gymMatch(n,r,i??r)),this.show(`matchup`)},build_party(){let e=ip(),t=this.teamKeyed(e.gyms[e.index]);this.sel=[],this.root.append(q(`div`,`banner small`,`PICK TWO FOR GYM ${e.index+1}`));let n=q(`div`,`tiles big`);for(let r of e.party){let e=this.entryNamed(r),i=t.members.map(t=>`<span class="mu ${{super:`up`,weak:`down`,immune:`down`}[Nd(e,t)]??``}">${mm[Nd(e,t)]}<span> ${pm(t.p.name)}</span></span>`).join(``),a=this.tile(e,{mine:!0,cls:`pick`,sub:`${Yp(e.types)}<em>LV.${jf(r)}</em><div class="vsrow">${i}</div>`});a.dataset.name=r,n.append(a)}let r=q(`div`,`tiles`);for(let e of t.members)r.append(this.tile(e,{sub:Yp(e.types)}));let i=q(`div`,`frame ladinfo`),a=q(`div`,`side wide`);a.append(q(`h3`,``,`YOUR PARTY<span class="narrow-only"> · ARROWS: YOUR THROWS VS ${t.members.map(e=>pm(e.p.name)).join(`, THEN `)}</span>`),n);let o=q(`div`,`side`);o.append(q(`h3`,``,`VS<small>${pm(t.name)}</small>`),r),i.append(a,o),this.root.append(i,q(`div`,`fine`,`<span class="kb-only">←→ MOVE · ENTER PICK · THE FIRST ONE IS YOURS TO CONTROL · ESC BACK</span><span class="touch-only">TAP TWO · THE FIRST ONE IS YOURS TO CONTROL</span>`)),this.renderParty()},renderParty(){[...this.root.querySelectorAll(`.tile.pick`)].forEach((e,t)=>{let n=this.sel.indexOf(e.dataset.name);e.classList.toggle(`on`,t===this.cursor),e.classList.toggle(`chosen`,n>=0),e.dataset.n=n>=0?n+1:``})},tap_party(e){let t=e.closest(`.tile.pick`);return t?(this.cursor=[...this.root.querySelectorAll(`.tile.pick`)].indexOf(t),this.key_party(`Enter`),!0):!1},key_party(e){let t=[...this.root.querySelectorAll(`.tile.pick`)],n=[`ArrowLeft`,`KeyA`,`ArrowUp`,`KeyW`].includes(e)?-1:+!![`ArrowRight`,`KeyD`,`ArrowDown`,`KeyS`].includes(e);if(n)return this.cursor=(this.cursor+n+t.length)%t.length,this.onMove?.(),this.renderParty();if(e===`Escape`)return this.show(`ladder`);if(!Jp(e))return;let r=t[this.cursor].dataset.name;if(this.sel=this.sel.includes(r)?this.sel.filter(e=>e!==r):[...this.sel,r],this.onPick?.(),this.renderParty(),this.sel.length<2)return;let i=ip(),a=this.gymMatch(i,this.entryNamed(this.sel[0]),this.entryNamed(this.sel[1]));a.back=`party`,this.setMatch(a),this.later(350,()=>this.show(`matchup`))},build_catch({from:e}){let t=ip();if(!t)return this.show(`mode`);this.catchFrom=e,this.step=`catch`,this.sel=[],this.root.append(q(`div`,`banner small`,`CATCH ONE FOR YOUR PARTY`));let n=q(`div`,`tiles big`);for(let r of e){let e=t.party.includes(r.p.name),i=this.tile(r,{cls:`pick${e?` off`:``}`,sub:`${Yp(r.types)}${e?`<em>IN YOUR PARTY</em>`:Mf(r.p.name)?`<em>IN THE POKéDEX</em>`:`<em>NEW!</em>`}`}),a=q(`div`,`ratings mini`);for(let[e,t]of Fp)a.append(q(`div`,`lbl`,t),cm(r.p[e],!1));i.append(a),i.dataset.name=r.p.name,n.append(i)}this.root.append(n,q(`div`,`fine`,`<span class="kb-only">←→ CHOOSE · ENTER CATCH</span><span class="touch-only">TAP THE ONE TO CATCH</span>`)),this.cursor=Math.max(0,e.findIndex(e=>!t.party.includes(e.p.name))),this.renderParty()},tap_catch(e){let t=e.closest(`.tile.pick`);return t?(this.cursor=[...this.root.querySelectorAll(`.tile.pick`)].indexOf(t),this.key_catch(`Enter`),!0):!1},key_catch(e){let t=[...this.root.querySelectorAll(`.tile.pick`)],n=[`ArrowLeft`,`KeyA`,`ArrowUp`,`KeyW`].includes(e)?-1:+!![`ArrowRight`,`KeyD`,`ArrowDown`,`KeyS`].includes(e);if(n)return this.cursor=(this.cursor+n+t.length)%t.length,this.onMove?.(),this.renderParty();if(!Jp(e))return;let r=ip(),i=t[this.cursor].dataset.name;if(this.onPick?.(),this.step===`catch`){if(r.party.includes(i))return this.catchFrom.every(e=>r.party.includes(e.p.name))?this.show(`ladder`):void 0;if(r.party.length<6)return up(i),this.show(`ladder`);this.caughtName=i,this.step=`release`,this.root.replaceChildren(q(`div`,`banner small`,`YOUR PARTY IS FULL · WHO MAKES ROOM FOR ${pm(i)}?`));let e=q(`div`,`tiles big`);for(let t of r.party){let n=this.entryNamed(t),r=this.tile(n,{mine:!0,cls:`pick`,sub:`${Yp(n.types)}<em>LV.${jf(t)}</em>`});r.dataset.name=t,e.append(r)}let t=q(`div`,`tile pick skip`,`<div class="tn">NOBODY</div><div class="ts"><em>POKéDEX ONLY</em></div>`);return t.dataset.name=``,e.append(t),this.root.append(e),this.cursor=r.party.length,this.sel=[],this.renderParty()}i?up(this.caughtName,i):(zf(this.caughtName),Df()),this.show(`ladder`)},build_pokedex(){let e=this.roster.filter(e=>!e.secret||Sp(e.secret)),t=this.roster.filter(e=>!e.secret).length;this.dex=e,this.root.append(q(`div`,`banner small`,`POKéDEX · ${Pf()} OF ${t} CAUGHT`));let n=q(`div`,`dex`),r=q(`div`,`dexgrid`);e.forEach((e,t)=>{let n=Mf(e.p.name),i=Nf(e.p.name),a=q(`div`,`dt ${n?`caught`:i?`seen`:`unknown`}`,n||i?``:`?`);a.dataset.i=t,(n||i)&&this.portraitFor(e,{scale:1,shiny:n&&Ff(e.p.name).shinyOn}).then(e=>{e&&a.append(lm(e))}),n&&a.append(q(`em`,``,jf(e.p.name))),r.append(a)}),this.dexInfo=q(`div`,`frame dexinfo`),n.append(r,this.dexInfo);let i=q(`div`,`ribbons`);for(let[e,[t,n]]of Object.entries(Zf))i.append(q(`span`,`rb${K.feats[e]?` on`:``}`,`${t}<small>${n}</small>`));this.root.append(n,i,q(`div`,`fine`,`<span class="kb-only">←↑→↓ LOOK · ENTER SHINY COLORS ON / OFF (FROM LV.35) · ESC BACK</span><span class="touch-only">TAP A POKéMON · TAP IT AGAIN FOR SHINY COLORS (FROM LV.35)</span> · RUMOR HAS IT SOME INITIALS DO MORE THAN KEEP A RECORD`)),this.cursor=Math.max(0,e.findIndex(e=>Mf(e.p.name))),this.renderDex()},renderDex(){let e=[...this.root.querySelectorAll(`.dt`)];e.forEach((e,t)=>e.classList.toggle(`on`,t===this.cursor)),e[this.cursor]?.scrollIntoView({block:`nearest`});let t=this.dex[this.cursor],n=t.p.name,r=Mf(n),i=Nf(n),a=this.dexInfo;if(a.replaceChildren(),!i){a.append(q(`h3`,``,`No. ${t.pokemon.dex} · ???`),q(`p`,``,`NOT SEEN YET. MEET IT ACROSS THE COURT IN A QUICK MATCH OR A GYM.`));return}if(a.append(q(`h3`,``,`No. ${t.pokemon.dex} · ${pm(n)}`),q(`div`,`cap`,Yp(t.types))),!r){a.append(q(`p`,``,`SEEN, NOT CAUGHT. BEAT ITS TEAM IN A QUICK MATCH, OR CHOOSE IT AFTER A GYM WIN.`));return}let o=Ff(n),s=!!Wd[t.pokemon.dex],c=Lf(t.p,o.bonus),l=q(`div`,`ratings mini`);for(let[e,n]of Fp)l.append(q(`div`,`lbl`,`${n}${c[e]>t.p[e]?` +`:``}`),cm(c[e],!1));let u=q(`ul`,`unlocks`);for(let e of Of)u.append(q(`li`,o.level>=e.level?`on`:``,`LV.${e.level} · ${e.text(s)}`));a.append(q(`div`,`lv`,`LEVEL ${o.level}${o.master?` · MASTER`:``}`),l,u),o.shiny&&a.append(q(`div`,`lv`,`SHINY COLORS: ${o.shinyOn?`ON`:`OFF`}`))},tap_pokedex(e){let t=e.closest(`.dt`);if(!t)return!1;let n=+t.dataset.i;return n===this.cursor?this.key_pokedex(`Enter`):(this.cursor=n,this.onMove?.(),this.renderDex()),!0},key_pokedex(e){if(e===`Escape`)return this.show(`mode`);let t=getComputedStyle(this.root.querySelector(`.dexgrid`)).gridTemplateColumns.split(` `).length||9,n={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:-t,KeyW:-t,ArrowDown:t,KeyS:t}[e];if(n){let e=this.cursor+n;e>=0&&e<this.dex.length&&(this.cursor=e,this.onMove?.(),this.renderDex());return}if(!Jp(e))return;let r=this.dex[this.cursor];if(!Mf(r.p.name)||!Ff(r.p.name).shiny)return;If(r.p.name),this.onPick?.();let i=this.cursor;this.show(`pokedex`),this.cursor=i,this.renderDex()},dailyMatch(){let e=mp(fp(),this.league()),t=e.mine.members[e.lead],n=e=>e.key.replace(/^PK-/,``);return{spec:e,match:{ctx:`daily`,back:`daily`,teamKey:`daily`,level:`normal`,diffKey:`normal`,mod:e.mod,dailyKey:e.key,items:[...e.items],fixed:!0,title:`DAILY · ${dp[e.mod][1]}`,mine:{name:e.mine.name,code:n(e.mine),members:[t,e.mine.members.find(e=>e!==t)??t]},theirs:{name:e.theirs.name,code:n(e.theirs),members:e.theirs.members}}}},dailyText(){let{spec:e}=this.dailyMatch(),t=hp(e.key);return t?yp(e,t,`${location.origin}${location.pathname}`):``},copyDaily(){let e=this.dailyText();if(!e)return;let t=()=>{let e=this.root.querySelector(`.item.on`);e&&(e.innerHTML=`COPIED!`)},n=()=>{let n=document.createElement(`textarea`);n.value=e,document.body.append(n),n.select();try{document.execCommand(`copy`),t()}catch{}n.remove()};navigator.clipboard?.writeText?navigator.clipboard.writeText(e).then(t,n):n()},build_daily(){let{spec:e,match:t}=this.dailyMatch(),[n,r,i]=dp[e.mod],a=hp(e.key),o=gp(e.key);this.root.append(q(`div`,`banner small`,`DAILY CHALLENGE · ${e.key}`));let s=q(`div`,`frame daily`);s.append(q(`div`,`mod`,`<i>${n}</i><div><b>${r}</b><span>${i}</span></div>`));let c=q(`div`,`dvs`),l=(e,n)=>{let r=q(`div`,`side`);r.append(q(`h3`,``,pm(e.name)));let i=q(`div`,`tiles`),a=n?t.mine.members:t.theirs.members;for(let r of e.members){let e=this.tile(r,{cls:n&&r===t.mine.members[0]?`lead`:``,sub:Yp(r.types)+(n?``:Zp(t.mine.members[0],r))}),o=t.items[(n?0:2)+Math.max(0,a.indexOf(r))];fu[o]&&e.append(this.heldTag(o)),i.append(e)}return r.append(i),r};c.append(l(t.mine,!0),q(`div`,`vsm`,`VS`),l(t.theirs,!1)),s.append(c),s.append(q(`div`,`today`,a?`TODAY: ${a.won?`WIN`:`LOSS`} ${[...a.rounds].map(e=>e===`W`?`🟩`:`🟥`).join(``)} · GRADE ${a.grade} · ${Hp(a.score)} PTS${o?` · ${o}-DAY STREAK`:``}`:`THE SAME MATCH AND HELD ITEMS FOR EVERYONE TODAY<span class="extra"> · TRAINER DIFFICULTY</span> · YOUR FIRST RESULT COUNTS${o?` · ${o}-DAY STREAK`:``}`)),this.root.append(s);let u=this.options.board;if(u?.boardOn()){let t=q(`div`,`frame board`,`<h3>TODAY'S BOARD</h3><p>LOADING…</p>`),n=q(`div`,`dailywrap`);s.replaceWith(n),n.append(s,t);let r=this.initials??`---`;(a&&a.sent===!1?u.submitDaily(e.key,r,a).then(t=>vp(e.key,t)):Promise.resolve()).then(()=>u.fetchBoard(e.key,a?.score)).then(e=>{if(this.name!==`daily`)return;if(!e){t.lastChild.textContent=`THE BOARD COULD NOT BE REACHED. YOUR RESULT IS SAVED HERE.`;return}let n=e.rows.map((e,t)=>`<li${a&&e.name===r&&e.score===a.score?` class="me"`:``}><i>${t+1}</i><b>${e.name}</b><span>${[...e.rounds].map(e=>e===`W`?`🟩`:`🟥`).join(``)}</span><em>${e.grade}</em><u>${Hp(e.score)}</u></li>`).join(``);t.innerHTML=`<h3>TODAY'S BOARD<small>${e.total} PLAYED</small></h3>${n?`<ol>${n}</ol>`:`<p>NOBODY YET. BE THE FIRST.</p>`}`+(a&&e.rank?`<p class="mine">YOU: #${e.rank} OF ${Math.max(e.total,e.rank)}</p>`:a?``:`<p class="mine">YOUR FIRST RESULT TODAY GOES ON THE BOARD</p>`)})}let d=q(`div`,`frame menu row`);d.append(q(`div`,`item on`,a?`PLAY AGAIN (PRACTICE)`:`PLAY`),q(`div`,`item${a?``:` off`}`,`COPY RESULT`),q(`div`,`item`,`BACK`)),this.root.append(d)},key_daily(e){let t=[...this.root.querySelectorAll(`.item`)];if(!this.moveList(e,t,!0)){if(e===`Escape`)return this.show(`mode`);if(Jp(e)){if(this.onPick?.(),this.cursor===0){let{match:e}=this.dailyMatch();return this.setMatch(e),this.play(e)}if(this.cursor===1)return this.copyDaily();this.show(`mode`)}}}});var hm=`pokejam-settings`,gm={p1:{throw:`Space`,dodge:`KeyE`,turbo:`ShiftLeft`,mega:`KeyQ`,order:`KeyC`},p2:{throw:`Slash`,dodge:`Period`,turbo:`ShiftRight`,mega:`Comma`,order:`KeyL`}},_m=[`Escape`,`Enter`,`KeyW`,`KeyA`,`KeyS`,`KeyD`,`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`,`KeyM`,`KeyP`,`KeyF`,`KeyH`];function vm(){let e={};try{e=JSON.parse(localStorage.getItem(hm))??{}}catch{}let t=typeof matchMedia==`function`&&matchMedia(`(prefers-reduced-motion: reduce)`).matches;return{flash:e.flash??!0,shake:e.shake??!t,keys:{p1:{...gm.p1,...e.keys?.p1},p2:{...gm.p2,...e.keys?.p2}}}}var ym=vm();function bm(){try{localStorage.setItem(hm,JSON.stringify(ym))}catch{}document.body.classList.toggle(`calm`,!ym.shake)}document.body?.classList.toggle(`calm`,!ym.shake);function xm(e,t,n){if(_m.includes(n))return!1;let r=ym.keys[e][t];for(let e of[`p1`,`p2`])for(let t of Object.keys(ym.keys[e]))ym.keys[e][t]===n&&(ym.keys[e][t]=r);return ym.keys[e][t]=n,bm(),!0}function Sm(){ym.keys={p1:{...gm.p1},p2:{...gm.p2}},bm()}function Cm(e){return{Space:`SPACE`,ShiftLeft:`L SHIFT`,ShiftRight:`R SHIFT`,ControlLeft:`L CTRL`,ControlRight:`R CTRL`,AltLeft:`L ALT`,AltRight:`R ALT`,Slash:`/`,Period:`.`,Comma:`,`,Semicolon:`;`,Quote:`'`,BracketLeft:`[`,BracketRight:`]`,Backslash:`\\`,Minus:`-`,Equal:`=`,Backquote:"`",Tab:`TAB`,Backspace:`BKSP`}[e]??e.replace(/^Key/,``).replace(/^Digit/,``).replace(/^Numpad/,`NUM `).toUpperCase()}var wm=t({boardOn:()=>Em,deviceId:()=>Dm,fetchBoard:()=>Mm,submitDaily:()=>jm});function Tm(){return{url:``.replace(/\/$/,``),key:``}}var Em=()=>{let e=Tm();return!!(e.url&&e.key)};function Dm(){let e=`pokejam-device`;try{let t=localStorage.getItem(e);return t||(t=crypto.randomUUID(),localStorage.setItem(e,t)),t}catch{return crypto.randomUUID()}}async function Om(e,{method:t=`GET`,body:n=null,headers:r={}}={}){let{url:i,key:a}=Tm(),o=new AbortController,s=setTimeout(()=>o.abort(),6e3);try{return await fetch(`${i}/rest/v1/${e}`,{method:t,signal:o.signal,body:n?JSON.stringify(n):void 0,headers:{apikey:a,Authorization:`Bearer ${a}`,"Content-Type":`application/json`,...r}})}finally{clearTimeout(s)}}var km=e=>{let t=/\/(\d+)$/.exec(e.headers.get(`content-range`)??``);return t?+t[1]:null},Am=e=>/^[A-Z-]{3}$/.test(e??``)?e:`---`;async function jm(e,t,n){if(!Em())return!1;try{let r=await Om(`daily_scores`,{method:`POST`,headers:{Prefer:`return=minimal`},body:{day:e,device:Dm(),name:Am(t),score:Math.round(n.score),grade:n.grade,rounds:n.rounds,won:!!n.won}});return r.ok||r.status===409}catch{return!1}}async function Mm(e,t=null,n=10){if(!Em())return null;try{let r=await Om(`daily_scores?select=name,score,grade,rounds&day=eq.${e}&order=score.desc,created_at.asc&limit=${n}`,{headers:{Prefer:`count=exact`}});if(!r.ok)return null;let i=(await r.json()).slice(0,n).map(e=>({name:String(e.name??``).replace(/[^A-Z-]/g,``).slice(0,3)||`---`,grade:/^[SABCD]$/.test(e.grade)?e.grade:`-`,rounds:String(e.rounds??``).replace(/[^WL]/g,``).slice(0,3),score:Math.max(0,Math.round(Number(e.score)||0))})),a=null;if(t!=null){let n=await Om(`daily_scores?select=score&day=eq.${e}&score=gt.${Math.round(t)}&limit=1`,{headers:{Prefer:`count=exact`}});n.ok&&(a=(km(n)??0)+1)}return{rows:i,total:km(r)??i.length,rank:a}}catch{return null}}function Nm(e,t){let n=document.createElement(`canvas`);n.width=n.height=e,t(n.getContext(`2d`),e);let r=new Ui(n);return r.magFilter=a,r.minFilter=a,r.colorSpace=Be,r}var Pm=Object.fromEntries(Object.entries({spark:(e,t)=>{e.fillStyle=`#fff`,e.fillRect(t/2-1,0,2,t),e.fillRect(0,t/2-1,t,2),e.fillRect(t/2-2,t/2-2,4,4)},dot:(e,t)=>{e.fillStyle=`#fff`,e.beginPath(),e.arc(t/2,t/2,t/2-1,0,Math.PI*2),e.fill()},flame:(e,t)=>{e.fillStyle=`#fff`,e.beginPath(),e.moveTo(t/2,0),e.quadraticCurveTo(t,t*.6,t/2,t),e.quadraticCurveTo(0,t*.6,t/2,0),e.fill()},drop:(e,t)=>{e.fillStyle=`#fff`,e.beginPath(),e.moveTo(t/2,0),e.quadraticCurveTo(t,t*.7,t/2,t),e.quadraticCurveTo(0,t*.7,t/2,0),e.fill()},leaf:(e,t)=>{e.fillStyle=`#fff`,e.beginPath(),e.ellipse(t/2,t/2,t/2-1,t/4,Math.PI/4,0,Math.PI*2),e.fill()},ring:(e,t)=>{e.strokeStyle=`#fff`,e.lineWidth=2,e.beginPath(),e.arc(t/2,t/2,t/2-2,0,Math.PI*2),e.stroke()},crystal:(e,t)=>{e.fillStyle=`#fff`,e.beginPath(),e.moveTo(t/2,0),e.lineTo(t*.8,t/2),e.lineTo(t/2,t),e.lineTo(t*.2,t/2),e.fill()},star:(e,t)=>{e.fillStyle=`#fff`,e.beginPath();for(let n=0;n<10;n++){let r=n%2?t*.2:t/2-1,i=n/10*Math.PI*2-Math.PI/2;e.lineTo(t/2+Math.cos(i)*r,t/2+Math.sin(i)*r)}e.fill()},rock:(e,t)=>{e.fillStyle=`#fff`,e.fillRect(2,3,t-5,t-6),e.fillRect(4,1,t-8,t-2)},feather:(e,t)=>{e.fillStyle=`#fff`,e.fillRect(t/2-1,0,2,t);for(let n=2;n<t-2;n+=2)e.fillRect(t/2-(t/2-n/3),n,t-2*(t/2-n/3),1)},wisp:(e,t)=>{let n=e.createRadialGradient(t/2,t/2,0,t/2,t/2,t/2);n.addColorStop(0,`rgba(255,255,255,1)`),n.addColorStop(1,`rgba(255,255,255,0)`),e.fillStyle=n,e.fillRect(0,0,t,t)}}).map(([e,t])=>[e,Nm(16,t)])),Fm={electric:{shapes:[`spark`,`star`],colors:[`#fff35a`,`#ffffff`,`#ffd400`],bolts:5,speed:18,gravity:-4},fire:{shapes:[`flame`,`flame`,`dot`],colors:[`#ff4a12`,`#ffb21f`,`#ffe94a`],speed:9,gravity:14},water:{shapes:[`drop`,`dot`],colors:[`#3fa9ff`,`#9fe0ff`,`#ffffff`],speed:16,gravity:-30},grass:{shapes:[`leaf`],colors:[`#3ccf4e`,`#9be564`,`#1f8f3a`],speed:10,gravity:-6,spin:!0},ghost:{shapes:[`wisp`,`wisp`,`dot`],colors:[`#9b6bff`,`#d3b8ff`,`#4b2a8a`],speed:6,gravity:8},psychic:{shapes:[`ring`,`star`],colors:[`#ff5ca8`,`#ffb3d6`,`#ffffff`],speed:9,gravity:2,grow:!0},ice:{shapes:[`crystal`,`spark`],colors:[`#bff4ff`,`#7fd6ff`,`#ffffff`],speed:13,gravity:-12,spin:!0},fighting:{shapes:[`star`],colors:[`#ff8a1f`,`#ffe94a`,`#ffffff`],speed:16,gravity:-10},rock:{shapes:[`rock`],colors:[`#b59a6a`,`#8c7448`,`#d8c49a`],speed:12,gravity:-34,spin:!0},ground:{shapes:[`rock`,`wisp`],colors:[`#c9a25a`,`#8a6a33`,`#e2c98f`],speed:10,gravity:-24},steel:{shapes:[`spark`,`crystal`],colors:[`#d8e0ea`,`#ffffff`,`#8fa0b4`],speed:17,gravity:-16},dragon:{shapes:[`crystal`,`flame`],colors:[`#6b5cff`,`#3fa9ff`,`#c66bff`],speed:12,gravity:4},flying:{shapes:[`feather`],colors:[`#ffffff`,`#cfe6ff`,`#a7c4e8`],speed:9,gravity:-3,spin:!0},poison:{shapes:[`dot`,`ring`],colors:[`#b04bd6`,`#d98aff`,`#6a2a8a`],speed:7,gravity:6},bug:{shapes:[`dot`,`leaf`],colors:[`#a5c21f`,`#d8ef5a`,`#6a8a14`],speed:11,gravity:-8},dark:{shapes:[`wisp`,`dot`],colors:[`#2a2240`,`#4b3d6b`,`#000000`],speed:7,gravity:6},normal:{shapes:[`star`,`dot`],colors:[`#ffffff`,`#ffe94a`,`#f0d8b0`],speed:11,gravity:-12}},Im=class{constructor(e){this.scene=e,this.parts=[],this.bolts=[],this.nets=[];let t=(t,n)=>{let r=new Si(new Zi(t,n,32),new ui({color:7208813,transparent:!0,opacity:.9,depthWrite:!1}));return r.rotation.x=-Math.PI/2,r.visible=!1,e.add(r),r};this.holderRing=t(1.6,2.5),this.holderPulse=t(2.5,2.85);let n=(e,[t,n,r]=[`#e3262e`,null,`#f4f4f4`])=>{let i=document.createElement(`canvas`);i.width=16,i.height=20;let o=i.getContext(`2d`),s=(e,t,n,r,i)=>{o.fillStyle=e,o.fillRect(t,n,r,i)};s(`#000`,4,0,8,10),s(`#000`,3,1,10,8),s(`#000`,2,2,12,6),s(t,4,1,8,4),s(t,3,2,10,3),s(r,3,6,10,2),s(r,4,8,8,1),n&&(s(n,3,2,2,3),s(n,11,2,2,3),s(n,7,1,2,1)),s(`#000`,2,5,12,1),s(`#000`,6,4,4,3),s(`#fff`,7,5,2,1),o.fillStyle=`#000`,o.beginPath(),o.moveTo(1,11),o.lineTo(15,11),o.lineTo(8,20),o.fill(),o.fillStyle=e,o.beginPath(),o.moveTo(3,12),o.lineTo(13,12),o.lineTo(8,18),o.fill();let c=new Ui(i);return c.magFilter=a,c.minFilter=a,c.colorSpace=Be,c},r=new Map;this.pointerFor=(e,t=null)=>{let i=`${e}${t?t.join():``}`;return r.has(i)||r.set(i,n(e?`#6dff6d`:`#ff6a6a`,t??void 0)),r.get(i)},this.holderArrow=new ri(new Ur({map:this.pointerFor(!0),depthTest:!1})),this.holderArrow.scale.set(2,2.5,1),this.holderArrow.renderOrder=10,this.holderArrow.visible=!1,e.add(this.holderArrow),this.looseRing=new Si(new Zi(1.1,1.6,24),new ui({color:16771402,transparent:!0,opacity:.9,depthWrite:!1})),this.looseRing.rotation.x=-Math.PI/2,e.add(this.looseRing),this.looseArrow=new ri(new Ur({map:Nm(16,e=>{e.fillStyle=`#000`,e.beginPath(),e.moveTo(1,2),e.lineTo(15,2),e.lineTo(8,15),e.fill(),e.fillStyle=`#ffe94a`,e.beginPath(),e.moveTo(3,3),e.lineTo(13,3),e.lineTo(8,12),e.fill()}),depthTest:!1})),this.looseArrow.scale.set(1.6,1.6,1),this.looseArrow.renderOrder=10,e.add(this.looseArrow),this.powerRings=new Map,this.transforms=[],this.t=0}emit(e,{shape:t,color:n,vel:r,gravity:i=0,life:a=.8,size:o=.9,spin:s=!1,grow:c=!1}){let l=new Ur({map:Pm[t],color:n,transparent:!0,depthWrite:!1,blending:2});(n===`#000000`||n===`#2a2240`)&&(l.blending=1);let u=new ri(l);u.position.copy(e),u.scale.setScalar(o),this.scene.add(u),this.parts.push({s:u,vel:r.clone(),gravity:i,life:a,max:a,size:o,spin:s?(Math.random()-.5)*12:0,grow:c})}burst(e,t,n=1){let r=e?.length?e:[`normal`],i=Fm[r[0]]??Fm.normal,a=Math.round(26*n);for(let e=0;e<a;e++){let a=e%4==3&&r[1]?Fm[r[1]]??i:i,o=Math.random()*Math.PI*2,s=Math.random(),c=a.speed*(.4+Math.random()*.8)*(.7+n*.3);this.emit(t,{shape:a.shapes[e%a.shapes.length],color:a.colors[e%a.colors.length],vel:new H(Math.cos(o)*c,s*c*.8,Math.sin(o)*c*.6),gravity:a.gravity,life:.6+Math.random()*.6,size:(.7+Math.random()*.8)*(.8+n*.2),spin:a.spin,grow:a.grow})}(i.bolts||Fm[r[1]]?.bolts)&&this.lightning(t,Math.round((i.bolts??4)*n))}lightning(e,t){for(let n=0;n<t;n++){let t=new Bi(new Mr,new Mi({color:n%2?16777215:16773978,transparent:!0}));t.userData={at:e.clone(),dir:new H(Math.random()-.5,Math.random()-.7,Math.random()-.5).normalize(),len:5+Math.random()*6},this.scene.add(t),this.bolts.push({line:t,life:.35+Math.random()*.2})}}aura(e){if(Math.random()>.6)return;let t=new H(e.pos.x+(Math.random()-.5)*1.6,e.pos.y+Math.random()*e.height,e.pos.z+.3);this.emit(t,{shape:`flame`,color:Math.random()<.5?`#ff4a12`:`#ffb21f`,vel:new H(0,4+Math.random()*4,0),gravity:6,life:.45,size:.9})}powerUp(e,t){let n=this.powerRings.get(e);if(n||(n=new Si(new Zi(1,1.5,28),new ui({transparent:!0,depthWrite:!1,blending:2})),n.rotation.x=-Math.PI/2,this.scene.add(n),this.powerRings.set(e,n)),n.visible=t.length>0,!t.length)return;let r=.5+.5*Math.sin(this.t*9);n.material.color.set(t[Math.floor(this.t*2.5)%t.length].color),n.material.opacity=.45+.45*r,n.position.set(e.pos.x,.06,e.pos.z),n.scale.setScalar(e.radius*(1.25+.2*r));for(let n of t)for(let t=0;t<2;t++){let t=new H(e.pos.x+(Math.random()-.5)*e.radius*2,e.pos.y+Math.random()*e.height,e.pos.z+.4);this.emit(t,{shape:n.shape,color:n.color,vel:new H(0,n.rise??5,0),life:.55,size:(n.size??1)*1.4,spin:n.shape===`star`})}}transform(e,t,n=1.5){let r=new ri(new Ur({map:Pm.wisp,color:t[0],transparent:!0,depthWrite:!1,blending:2}));r.center.set(.5,0),this.scene.add(r),this.transforms.push({player:e,colors:t,t:n,max:n,beam:r})}trail(e,t,n=`wisp`){this.emit(e,{shape:n,color:t,vel:new H((Math.random()-.5)*2,(Math.random()-.5)*2,0),life:.3,size:1.5})}burnNet(e,t=2){this.nets.push({hoop:e,t})}ballCues(e,t,n,r,i=null,a=0){let o=.5+.5*Math.sin(this.t*10),s=!!(r&&t&&e.state===`held`);if(this.holderRing.visible=this.holderPulse.visible=s,this.holderArrow.visible=s&&!t.charge,s){let e=t.teamIndex===n,r=a>0&&ym.flash&&Math.sin(this.t*(14+a*22))>0?16777215:e?7208813:16738922,s=t.radius/1.4;this.holderRing.position.set(t.pos.x,.04,t.pos.z),this.holderRing.material.color.set(r),this.holderRing.scale.setScalar(s*(1+o*.06));let c=this.t*(1.1+a*1.6)%1;this.holderPulse.position.set(t.pos.x,.035,t.pos.z),this.holderPulse.material.color.set(r),this.holderPulse.scale.setScalar(s*(1+c*.8)),this.holderPulse.material.opacity=(1-c)*.8,this.holderArrow.material.map=this.pointerFor(e,i),this.holderArrow.position.set(t.pos.x,t.pos.y+t.height+(t.human?4.3:2.3)+o*.5,t.pos.z)}let c=r&&e.state===`loose`;this.looseRing.visible=this.looseArrow.visible=c,c&&(this.looseRing.position.set(e.pos.x,.05,e.pos.z),this.looseRing.scale.setScalar(1+o*.5),this.looseRing.material.opacity=.5+o*.5,this.looseArrow.position.set(e.pos.x,e.pos.y+2.2+o*.8,e.pos.z))}update(e){this.t+=e;for(let t=this.parts.length-1;t>=0;t--){let n=this.parts[t];n.life-=e,n.vel.y+=n.gravity*e,n.vel.multiplyScalar(1-e*1.5),n.s.position.addScaledVector(n.vel,e);let r=Math.max(0,n.life/n.max);n.s.material.opacity=Math.min(1,r*1.6),n.spin&&(n.s.material.rotation+=n.spin*e),n.grow&&n.s.scale.setScalar(n.size*(1+(1-r)*2.5)),n.life<=0&&(this.scene.remove(n.s),n.s.material.dispose(),this.parts.splice(t,1))}for(let t=this.bolts.length-1;t>=0;t--){let n=this.bolts[t];n.life-=e;let{at:r,dir:i,len:a}=n.line.userData,o=[r.clone()],s=new H(-i.z,0,i.x);for(let e=1;e<=7;e++){let t=r.clone().addScaledVector(i,a*e/7);t.addScaledVector(s,(Math.random()-.5)*1.6).y+=(Math.random()-.5)*1.2,o.push(t)}n.line.geometry.setFromPoints(o),n.line.material.opacity=Math.random()<.3?.2:1,n.life<=0&&(this.scene.remove(n.line),n.line.geometry.dispose(),n.line.material.dispose(),this.bolts.splice(t,1))}for(let t=this.transforms.length-1;t>=0;t--){let n=this.transforms[t];n.t-=e;let r=1-n.t/n.max,i=n.player;n.beam.position.set(i.pos.x,0,i.pos.z+.5),n.beam.scale.set(3+3*Math.sin(r*Math.PI),i.height*3.2,1),n.beam.material.opacity=Math.sin(Math.min(1,r*1.2)*Math.PI),n.beam.material.color.set(n.colors[Math.floor(this.t*8)%n.colors.length]);for(let e=0;e<3;e++){let t=Math.random()*Math.PI*2,a=5*(1-r)+1,o=new H(i.pos.x+Math.cos(t)*a,i.pos.y+Math.random()*i.height*1.2,i.pos.z+Math.sin(t)*a*.5),s=new H(i.pos.x-o.x,2,i.pos.z-o.z).multiplyScalar(2.5);this.emit(o,{shape:`star`,color:n.colors[e%n.colors.length],vel:s,life:.4,size:1.1,spin:!0})}n.t<=0&&(this.scene.remove(n.beam),n.beam.material.dispose(),this.transforms.splice(t,1))}for(let t=this.nets.length-1;t>=0;t--){let n=this.nets[t];n.t-=e;let r=n.hoop.rim,i=new H(r.x+(Math.random()-.5)*1.4,r.y-Math.random()*1.4,r.z+(Math.random()-.5)*1.4);this.emit(i,{shape:`flame`,color:Math.random()<.5?`#ff4a12`:`#ffb21f`,vel:new H(0,5,0),gravity:4,life:.4,size:1}),n.t<=0&&this.nets.splice(t,1)}}};function Lm(e=.6){if(!ym.flash)return;let t=document.getElementById(`flash`);t||(t=document.createElement(`div`),t.id=`flash`,document.body.append(t)),t.style.setProperty(`--flash`,e),t.classList.remove(`go`),t.offsetWidth,t.classList.add(`go`)}var Rm=[-38,-28,28,38],zm=-Nl.width/2-.15,Bm=.85,Vm=class{constructor(e){this.fans=Rm.map(t=>{let n=new ri(new Ur({transparent:!0}));return n.position.set(t,0,zm),n.visible=!1,e.add(n),{x:t,sprite:n,anim:null,delay:Math.random()*.3,hopT:0}}),this.seq=0}async seat(e){let t=++this.seq,n=await Promise.all(e.map(e=>e().catch(()=>null)));t===this.seq&&this.fans.forEach((e,t)=>{let r=n[t];e.anim=r?new yd(e.sprite,r,Bm):null,e.sprite.visible=!!r})}update(e,t,n){for(let r of this.fans){if(!r.anim)continue;let i=t-r.x;r.anim.dir=Math.abs(i)<8?ud.down:i>0?ud.downRight:ud.downLeft,r.hopT=n>.5?r.hopT+e:0,r.anim.play(r.hopT>r.delay?`Hop`:`Idle`),r.anim.update(e)}}},J=null,Hm=null,Um=null,Wm=null,Gm=e=>{try{return localStorage.getItem(e)}catch{return null}},Km=(e,t)=>{try{localStorage.setItem(e,t)}catch{}},qm=Gm(`pokejam-muted`)===`1`,Jm=Number.isFinite(parseFloat(Gm(`pokejam-volume`)))?parseFloat(Gm(`pokejam-volume`)):1,Ym=Gm(`pokejam-music`)!==`0`,Xm=()=>qm?0:.7*Jm;function Zm(){if(J){J.state===`suspended`&&J.resume();return}J=new AudioContext,Hm=J.createGain(),Hm.gain.value=Xm(),Hm.connect(J.destination),Wm=J.createBuffer(1,J.sampleRate*2,J.sampleRate);let e=Wm.getChannelData(0);for(let t=0;t<e.length;t++)e[t]=Math.random()*2-1;vh(),ph(),Xh()}function Qm(){return qm=!qm,Km(`pokejam-muted`,qm?`1`:`0`),Hm&&Hm.gain.setTargetAtTime(Xm(),J.currentTime,.05),qm&&(speechSynthesis?.cancel(),Ah()),qm}var $m=()=>qm?0:Jm;function eh(e){Jm=Math.max(0,Math.min(1,e)),qm=Jm===0,qm&&(Jm=1,speechSynthesis?.cancel(),Ah()),Km(`pokejam-volume`,String(Jm)),Km(`pokejam-muted`,qm?`1`:`0`),Hm&&Hm.gain.setTargetAtTime(Xm(),J.currentTime,.05)}function th(e,t,n,r,i){let a=J.createGain();return a.gain.setValueAtTime(1e-4,t),a.gain.exponentialRampToValueAtTime(r,t+n),a.gain.exponentialRampToValueAtTime(1e-4,t+n+i),e.connect(a),a.connect(Hm),a}function Y(e,t,n,r,i=.3,a=0){let o=J.currentTime+a,s=J.createOscillator();s.type=e,s.frequency.setValueAtTime(t,o),n!==t&&s.frequency.exponentialRampToValueAtTime(Math.max(1,n),o+r),th(s,o,.005,i,r),s.start(o),s.stop(o+r+.05)}function nh(e,t,n,r,i=.3,a=1,o=0){let s=J.currentTime+o,c=J.createBufferSource();c.buffer=Wm,c.playbackRate.value=.8+Math.random()*.4;let l=J.createBiquadFilter();l.type=e,l.Q.value=a,l.frequency.setValueAtTime(t,s),l.frequency.exponentialRampToValueAtTime(Math.max(20,n),s+r),c.connect(l),th(l,s,.01,i,r),c.start(s,Math.random()),c.stop(s+r+.05)}var rh=[`dribble`,`bounce`,`squeak`,`pass`,`catch`,`swipe`,`steal`,`block`,`swish`,`clank`,`board`,`slam`,`buzzer`,`crowd`,`cheer`,`roar`,`fire`,`start`],ih=[`electric`,`fire`,`water`,`grass`,`ghost`,`psychic`,`ice`,`fighting`,`rock`,`ground`,`steel`,`dragon`,`flying`,`poison`,`bug`,`dark`,`normal`],ah=`boomshakalaka.on_fire.heating_up.downtown.rejected.outta_here.stolen.slam_dunk.jams_it.nothing_but_net.shoes.razzle_dazzle.welcome.authority.monster_jam.legal.repair_guy.kablam.throwin_down.look_out.super_effective.critical_hit.evolution_slam.dodge_welcome.direct_hit.caught_it.what_a_dodge.knocked_out.round_over.last_standing`.split(`.`),oh=[[/dodgeball/i,`dodge_welcome`],[/direct hit/i,`direct_hit`],[/caught it/i,`caught_it`],[/what a dodge/i,`what_a_dodge`],[/knocked out/i,`knocked_out`],[/round over/i,`round_over`],[/last pok.mon standing/i,`last_standing`],[/boomshakalaka/i,`boomshakalaka`],[/on fire/i,`on_fire`],[/heating up/i,`heating_up`],[/downtown/i,`downtown`],[/rejected/i,`rejected`],[/outta here/i,`outta_here`],[/stolen/i,`stolen`],[/slam dunk/i,`slam_dunk`],[/jams it/i,`jams_it`],[/nothing but net/i,`nothing_but_net`],[/shoes/i,`shoes`],[/razzle/i,`razzle_dazzle`],[/welcome/i,`welcome`],[/authority/i,`authority`],[/monster jam/i,`monster_jam`],[/legal/i,`legal`],[/repair guy/i,`repair_guy`],[/ka-?blam/i,`kablam`],[/throwin/i,`throwin_down`],[/look out/i,`look_out`],[/super effective/i,`super_effective`],[/critical hit/i,`critical_hit`],[/evolution/i,`evolution_slam`]],sh=new Map,ch=new Map,lh=new Set,uh=[`boomshakalaka`,`downtown`,`rejected`,`stolen`,`slam_dunk`,`jams_it`,`nothing_but_net`,`shoes`,`razzle_dazzle`,`welcome`,`monster_jam`,`repair_guy`,`throwin_down`,`look_out`,`evolution_slam`],dh=[`dodge_welcome`,`direct_hit`,`caught_it`,`what_a_dodge`,`knocked_out`,`round_over`,`last_standing`];function fh(e){return ch.has(e)||ch.set(e,fetch(`/audio/${e}.mp3`).then(e=>e.ok?e.arrayBuffer():null).catch(()=>null).then(async t=>{if(!t)lh.add(e);else try{sh.set(e,await J.decodeAudioData(t)),e===`sfx/crowd`&&yh()}catch{lh.add(e)}})),ch.get(e)}async function ph(){let e=document.body.classList.contains(`dodge`),t=e?uh:dh,n=e?`dodge_welcome`:`welcome`,r=ah.filter(e=>!t.includes(e)&&e!==n),i=[`vo/${n}_1`,`vo/${n}_2`,...rh.map(e=>`sfx/${e}`)],a=[...ih.map(e=>`types/${e}`),...r.flatMap(e=>[`vo/${e}_1`,`vo/${e}_2`])];await Promise.all(i.map(fh));let o=0,s=async()=>{for(;o<a.length;)await fh(a[o++])};await Promise.all([s(),s(),s(),s()])}function mh(e,{gain:t=1,rate:n=1,out:r=Hm}={}){let i=sh.get(e);if(!i)return null;let a=J.createBufferSource();a.buffer=i,a.playbackRate.value=n;let o=J.createGain();return o.gain.value=t,a.connect(o).connect(r),a.start(),a}var hh=e=>1+(Math.random()*2-1)*e,gh=null,_h=.035;function vh(){let e=gh=J.createBufferSource();e.buffer=Wm,e.loop=!0;let t=J.createBiquadFilter();t.type=`lowpass`,t.frequency.value=700;let n=J.createBiquadFilter();n.type=`peaking`,n.frequency.value=400,n.gain.value=6,Um=J.createGain(),Um.gain.value=_h,e.connect(t).connect(n).connect(Um).connect(Hm),e.start()}function yh(){let e=sh.get(`sfx/crowd`),t=e.getChannelData(0),n=0,r=t.length-1;for(;n<r&&Math.abs(t[n])<.001;)n++;for(;r>n&&Math.abs(t[r])<.001;)r--;let i=J.createBufferSource();i.buffer=e,i.loop=!0,i.loopStart=n/e.sampleRate,i.loopEnd=r/e.sampleRate;let a=J.currentTime;_h=.22,Um.gain.cancelScheduledValues(a),Um.gain.setTargetAtTime(_h,a,.5),i.connect(Um),i.start(a,i.loopStart),gh.stop(a+.3),gh=i}function bh(e=.18,t=1.8){if(!Um)return;let n=sh.has(`sfx/crowd`)?_h*(1+e*5):e,r=J.currentTime;Um.gain.cancelScheduledValues(r),Um.gain.setTargetAtTime(n,r,.08),Um.gain.setTargetAtTime(_h,r+t*.5,t*.35)}function xh(e){if(!Um)return;let t=J.currentTime;Um.gain.cancelScheduledValues(t),Um.gain.setTargetAtTime(_h*.5,t,.05),Um.gain.setTargetAtTime(_h,t+e,.3)}var Sh={dribble:()=>{Y(`sine`,140,55,.12,.35),nh(`lowpass`,900,200,.05,.12)},bounce:()=>{Y(`sine`,120,50,.15,.3)},squeak:()=>{Y(`sine`,2400+Math.random()*600,3400,.07,.06)},pass:()=>{nh(`bandpass`,2500,500,.22,.25,2)},catch:()=>{Y(`triangle`,220,120,.06,.2)},swipe:()=>{nh(`highpass`,3e3,1500,.12,.18)},steal:()=>{nh(`highpass`,3e3,1500,.12,.2),Y(`square`,660,990,.12,.08,.05)},block:()=>{nh(`lowpass`,2500,300,.18,.45),Y(`sine`,220,70,.2,.4),bh(.16,1.4)},swish:()=>{nh(`bandpass`,6e3,2500,.4,.3,3)},clank:()=>{for(let[e,t]of[[520,.12],[1180,.07],[1730,.05]])Y(`triangle`,e,e*.98,.45,t)},board:()=>{nh(`lowpass`,500,120,.2,.4),Y(`sine`,160,90,.18,.3)},slam:()=>{nh(`lowpass`,4e3,150,.45,.7),Y(`sine`,90,35,.5,.6);for(let[e,t]of[[420,.12],[980,.08]])Y(`triangle`,e,e*.97,.6,t,.02)},score:()=>bh(.16,1.6),bigScore:()=>bh(.3,2.6),buzzer:()=>{Y(`square`,220,220,1.1,.18),Y(`square`,223,223,1.1,.12)},fire:()=>{nh(`bandpass`,400,2400,.7,.35,.7),nh(`lowpass`,1200,300,.9,.2)},start:()=>{[523,659,784,1047].forEach((e,t)=>Y(`square`,e,e,.12,.12,t*.09))},blip:()=>{Y(`square`,1760,1760,.018,.025)},ready:()=>{Y(`square`,880,1320,.07,.07)},charge:()=>{Y(`triangle`,260,780,.85,.05)},tick:()=>{Y(`square`,1320,1320,.05,.09)},select:()=>{Y(`square`,660,660,.05,.08),Y(`square`,990,990,.08,.08,.05)},whistle:e=>{let t=e?.9:.32;for(let e=0;e<t;e+=.035)Y(`sine`,e%.07<.035?2950:2700,2800,.04,.09,e);nh(`bandpass`,2900,2900,t,.05,8)},thud:()=>{Y(`sine`,190,85,.11,.3),nh(`lowpass`,700,150,.06,.12)},thwack:e=>{nh(`lowpass`,3500,400,.08,.5),Y(`sine`,260,70,.16,.45),Y(`triangle`,520,380,.05,.12),bh(e?.22:.12,1.4)},drop:()=>{Y(`sine`,1800,500,.8,.05),nh(`bandpass`,3e3,900,.8,.05,2)},item:()=>{[988,1319,1976].forEach((e,t)=>Y(`square`,e,e,.07,.06,t*.06))},mega:()=>{for(let e=0;e<10;e++)Y(`triangle`,400+e*160,800+e*220,.12,.05,e*.05);nh(`bandpass`,600,5e3,.6,.2,1.2),Y(`sine`,120,40,.6,.45,.55),bh(.3,2.6)},faint:()=>{nh(`lowpass`,3e3,200,.2,.5),Y(`square`,620,70,.75,.09,.1),Y(`square`,610,68,.75,.06,.13),bh(.3,2.6)},heal:()=>{[[784,0],[988,.12],[1175,.24],[988,.36],[1175,.48],[1568,.6]].forEach(([e,t])=>Y(`square`,e,e,t===.6?.5:.11,.07,t)),Y(`triangle`,3136,3136,.6,.05,.6)}},Ch={electric:()=>{for(let e=0;e<6;e++)Y(`sawtooth`,300+Math.random()*900,80,.07,.12,e*.04);nh(`highpass`,5e3,3e3,.3,.15)},fire:()=>{nh(`bandpass`,300,1800,.5,.35,.6)},water:()=>{nh(`lowpass`,2500,300,.35,.35),Y(`sine`,900,300,.12,.15,.03)},ghost:()=>{Y(`sine`,300,600,.6,.15),Y(`sine`,450,300,.6,.1,.1)},psychic:()=>{[880,1320,1760].forEach((e,t)=>Y(`sine`,e,e*1.5,.25,.08,t*.06))},ice:()=>{[2093,2637,3136].forEach((e,t)=>Y(`triangle`,e,e,.2,.06,t*.05))},grass:()=>{nh(`bandpass`,1800,900,.35,.2,1.5)},fighting:()=>{Y(`square`,180,90,.12,.2),nh(`lowpass`,2e3,400,.1,.3)},rock:()=>{for(let e=0;e<4;e++)Y(`triangle`,200+e*40,90,.1,.18,e*.05)},ground:()=>{Y(`sine`,70,40,.5,.45),nh(`lowpass`,600,120,.4,.3)},steel:()=>{[1500,2250].forEach(e=>Y(`triangle`,e,e,.5,.08))},dragon:()=>{Y(`sawtooth`,110,70,.5,.15),nh(`bandpass`,600,1500,.4,.2)},flying:()=>{nh(`bandpass`,1200,3e3,.4,.2,1)},poison:()=>{for(let e=0;e<4;e++)Y(`sine`,300+Math.random()*300,200,.08,.1,e*.07)},bug:()=>{Y(`sawtooth`,700,650,.25,.05)},dark:()=>{Y(`sine`,110,55,.6,.25)},normal:()=>{[1047,1568].forEach((e,t)=>Y(`square`,e,e,.08,.06,t*.06))}},wh={dribble:()=>mh(`sfx/dribble`,{gain:.8,rate:hh(.06)}),bounce:()=>mh(`sfx/bounce`,{gain:.7}),squeak:()=>mh(`sfx/squeak`,{gain:.5,rate:hh(.1)}),pass:()=>mh(`sfx/pass`,{gain:.7,rate:hh(.05)}),catch:()=>mh(`sfx/catch`,{gain:.8,rate:hh(.05)}),swipe:()=>mh(`sfx/swipe`,{gain:.6,rate:hh(.08)}),steal:()=>mh(`sfx/steal`,{gain:.9}),block:()=>{let e=mh(`sfx/block`,{gain:1});return e&&bh(.16,1.4),e},swish:()=>mh(`sfx/swish`,{gain:.9}),clank:()=>mh(`sfx/clank`,{gain:.8,rate:hh(.04)}),board:()=>mh(`sfx/board`,{gain:.8}),slam:()=>mh(`sfx/slam`,{gain:1}),score:()=>(bh(.16,1.6),mh(`sfx/cheer`,{gain:.6})??!0),bigScore:()=>(bh(.3,2.6),mh(`sfx/roar`,{gain:.7})??!0),buzzer:()=>mh(`sfx/buzzer`,{gain:.7}),fire:()=>mh(`sfx/fire`,{gain:.9}),start:()=>mh(`sfx/start`,{gain:.6})};function Th(e,t){J&&!qm&&(wh[e]?.()||Sh[e]?.(t))}function Eh(e){if(!J||qm)return;let t=Ch[e?.[0]]?e[0]:`normal`;mh(`types/${t}`,{gain:.6})||Ch[t]()}var Dh=null;function Oh(){let e=speechSynthesis.getVoices();Dh=e.find(e=>/en[-_]US/i.test(e.lang)&&/male|david|guy|daniel|alex/i.test(e.name))??e.find(e=>/^en/i.test(e.lang))??null}`speechSynthesis`in window&&(Oh(),speechSynthesis.onvoiceschanged=Oh);var kh=null;function Ah(){try{kh?.stop()}catch{}kh=null}var jh=0;function Mh(e,{force:t=!1}={}){if(qm||!J)return;let n=performance.now();if(!t&&n-jh<1500)return;jh=n;let r=oh.find(([t])=>t.test(e))?.[1];if(!r)return Ph(e);let i=[`vo/${r}_1`,`vo/${r}_2`];if(i.some(e=>sh.has(e)))return Nh(i);let a=performance.now();Promise.all(i.map(fh)).then(()=>{qm||(i.some(e=>sh.has(e))?performance.now()-a<1500&&Nh(i):i.every(e=>lh.has(e))&&Ph(e))})}function Nh(e){let t=e.filter(e=>sh.has(e));Ah(),speechSynthesis?.cancel(),kh=mh(t[Math.floor(Math.random()*t.length)],{gain:1.1}),xh(kh.buffer.duration)}function Ph(e){if(!(`speechSynthesis`in window))return;speechSynthesis.cancel();let t=new SpeechSynthesisUtterance(e);Dh&&(t.voice=Dh),t.rate=1.12,t.pitch=.75,t.volume=1,speechSynthesis.speak(t)}var Fh=e=>440*2**((e-69)/12),Ih=(e,t)=>e.map(e=>e.map(e=>Array.isArray(e)?[e[0],e[1]+t,e[2]]:e+t)),Lh=[[45,57,60,64],[45,57,60,64],[41,53,57,60],[43,55,59,62],[45,57,60,64],[45,57,60,64],[41,53,57,60],[40,52,56,59]],Rh=[[[0,76,2],[2,81,2],[4,79,1],[5,81,1],[6,76,2],[8,72,2],[10,74,2],[12,76,4]],[[0,76,2],[2,81,2],[4,84,2],[6,83,1],[7,81,1],[8,79,2],[10,76,2],[12,81,4]],[[0,77,2],[2,81,2],[4,84,2],[6,81,2],[8,77,2],[10,79,1],[11,81,1],[12,84,4]],[[0,79,2],[2,83,2],[4,86,2],[6,83,2],[8,79,2],[10,83,2],[12,86,2],[14,88,2]],[[0,88,3],[3,84,3],[6,81,2],[8,84,3],[11,81,3],[14,76,2]],[[0,81,2],[2,79,2],[4,76,2],[6,72,2],[8,74,2],[10,76,2],[12,69,4]],[[0,77,2],[2,81,2],[4,84,4],[8,81,2],[10,84,2],[12,89,4]],[[0,88,2],[2,86,2],[4,83,2],[6,80,2],[8,83,2],[10,86,2],[12,88,4]]],zh={menu:{bpm:108,chords:[[48,60,64,67],[43,55,59,62],[45,57,60,64],[41,53,57,60],[48,60,64,67],[43,55,59,62],[41,53,57,60],[43,55,59,62]],lead:[[[0,79,4],[4,76,2],[6,79,2],[8,84,4],[12,79,4]],[[0,83,4],[4,79,2],[6,74,2],[8,79,6],[14,81,2]],[[0,84,4],[4,81,2],[6,76,2],[8,81,4],[12,84,2],[14,83,2]],[[0,81,4],[4,77,4],[8,72,4],[12,77,4]],[[0,79,2],[2,84,2],[4,88,4],[8,84,2],[10,79,2],[12,76,4]],[[0,83,2],[2,86,2],[4,91,4],[8,86,2],[10,83,2],[12,79,4]],[[0,81,2],[2,84,2],[4,89,4],[8,84,4],[12,81,4]],[[0,83,4],[4,86,4],[8,91,4],[12,86,2],[14,83,2]]],drums:`soft`,leadGain:.06,arp:.03},battle:{bpm:152,chords:Lh,lead:Rh,drums:`full`,leadGain:.085,arp:.035},sudden:{bpm:178,chords:Ih(Lh,2),lead:Ih(Rh,2),drums:`rush`,leadGain:.09,arp:.04}},Bh=e=>60/e.bpm/4,Vh=.5,Hh=null,Uh=`menu`,Wh=0,Gh=0,Kh=0;function qh(e,t,n,r,i){let a=J.createOscillator();a.type=e,a.frequency.value=t;let o=J.createGain();o.gain.setValueAtTime(i,n),o.gain.setValueAtTime(i,n+r*.7),o.gain.exponentialRampToValueAtTime(1e-4,n+r),a.connect(o).connect(Hh),a.start(n),a.stop(n+r+.02)}function Jh(e,t){if(e===`kick`){let e=J.createOscillator();e.frequency.setValueAtTime(150,t),e.frequency.exponentialRampToValueAtTime(40,t+.11);let n=J.createGain();n.gain.setValueAtTime(.5,t),n.gain.exponentialRampToValueAtTime(1e-4,t+.13),e.connect(n).connect(Hh),e.start(t),e.stop(t+.15);return}let n=J.createBufferSource();n.buffer=Wm;let r=J.createBiquadFilter();r.type=e===`hat`?`highpass`:`bandpass`,r.frequency.value=e===`hat`?7e3:1800;let i=J.createGain(),a=e===`hat`?.03:.11;i.gain.setValueAtTime(e===`hat`?.07:.22,t),i.gain.exponentialRampToValueAtTime(1e-4,t+a),n.connect(r).connect(i).connect(Hh),n.start(t,Math.random()),n.stop(t+a+.02)}function Yh(e,t){let n=zh[Uh]??zh.menu,r=Bh(n),i=Math.floor(e/16)%8,a=e%16,[o,...s]=n.chords[i];a%2==0&&qh(`triangle`,Fh(o+(a%8==6?12:0)),t,r*1.8,.3),qh(`square`,Fh(s[a%3]+12),t,r*.9,n.arp);for(let[e,o,s]of n.lead[i])e===a&&qh(`square`,Fh(o),t,r*s*.95,n.leadGain);n.drums===`soft`?(a%8==0&&Jh(`kick`,t),a%4==2&&Jh(`hat`,t)):((a%8==0||n.drums===`rush`&&a%8==3)&&Jh(`kick`,t),(a%8==4||n.drums===`rush`&&a===14)&&Jh(`snare`,t),(a%2==0||n.drums===`rush`)&&Jh(`hat`,t))}function Xh(){Hh=J.createGain(),Hh.gain.value=Ym?Vh:0,Hh.connect(Hm),Gh=J.currentTime+.1,setInterval(()=>{if(!Ym||qm||J.state!==`running`||J.currentTime<Kh)Gh=Math.max(J.currentTime,Kh)+.1;else for(;Gh<J.currentTime+.2;)Yh(Wh++,Gh),Gh+=Bh(zh[Uh]??zh.menu)},50)}var Zh=()=>Ym;function Qh(e){Ym=e,Km(`pokejam-music`,e?`1`:`0`),Hh&&Hh.gain.setTargetAtTime(e?Vh:0,J.currentTime,.1)}function $h(e){e!==Uh&&(Uh=e,Wh=Math.ceil(Wh/16)*16)}var eg={victory:[[72,0,1],[76,1,1],[79,2,1],[84,3,2],[79,5,1],[84,6,4],[60,0,2,`triangle`],[55,3,2,`triangle`],[60,6,4,`triangle`]],defeat:[[72,0,2],[71,2,2],[68,4,2],[64,6,5],[45,0,6,`triangle`],[40,6,5,`triangle`]],badge:[[79,0,1],[84,1,1],[88,2,1],[91,3,1],[96,4,4],[67,0,4,`triangle`],[72,4,4,`triangle`]]};function tg(e){J&&!qm&&eg[e]&&(ng(e,J.currentTime+.05),Kh=J.currentTime+.05+11*.13)}function ng(e,t){let n=.13;for(let[r,i,a,o=`square`]of eg[e]){let e=J.createOscillator();e.type=o,e.frequency.value=Fh(r);let s=J.createGain();s.gain.setValueAtTime(o===`square`?.13:.3,t+i*n),s.gain.exponentialRampToValueAtTime(1e-4,t+(i+a)*n),e.connect(s).connect(Hm),e.start(t+i*n),e.stop(t+(i+a)*n+.03)}}function rg(e){let t=document.createElement(`canvas`);t.width=16,t.height=16;let n=t.getContext(`2d`);e((e,t,r,i=1,a=1)=>{n.fillStyle=e,n.fillRect(t,r,i,a)});let r=new Ui(t);return r.magFilter=a,r.minFilter=a,r.colorSpace=Be,r}var ig=(e,t,n=`#f2f2ee`,r=null)=>i=>{i(`#111`,4,1,8,14),i(`#111`,2,3,12,10),i(`#111`,1,4,14,8),i(e,5,2,6,5),i(e,3,4,10,3),i(e,2,5,12,2),i(n,2,9,12,2),i(n,3,11,10,2),i(n,5,13,6,1),t&&(i(t,3,4,2,3),i(t,11,4,2,3)),r?.(i),i(`#111`,1,7,14,2),i(`#111`,6,6,4,4),i(`#f2f2ee`,7,7,2,2),i(`#fff`,5,3,2,1)},ag=e=>du.kinds[e].look,og={falling:ig(`#e3262e`),great:ig(ag(`great`)[0],ag(`great`)[1]),ultra:ig(ag(`ultra`)[0],ag(`ultra`)[1],ag(`ultra`)[2],e=>e(ag(`ultra`)[1],5,2,6,1)),quick:ig(ag(`quick`)[0],null,ag(`quick`)[2],e=>{for(let t=0;t<6;t++)e(ag(`quick`)[1],3+t*2,3+t*2,2,2),e(ag(`quick`)[1],11-t*2,3+t*2,2,2)}),heavy:ig(ag(`heavy`)[0],null,ag(`heavy`)[2],e=>{e(ag(`heavy`)[1],3,4,3,3),e(ag(`heavy`)[1],10,4,3,3),e(ag(`heavy`)[1],7,2,2,2)}),heal:ig(ag(`heal`)[0],null,ag(`heal`)[2],e=>{e(ag(`heal`)[1],4,4,8,2),e(`#5ac8ff`,6,4,4,1)}),master:ig(ag(`master`)[0],ag(`master`)[1],ag(`master`)[2],e=>{e(`#fff`,6,2,1,4),e(`#fff`,9,2,1,4),e(`#fff`,7,3,2,1)}),potion:e=>{e(`#111`,6,0,4,3),e(`#f2f2ee`,7,1,2,2),e(`#111`,3,3,10,13),e(`#c040a0`,4,4,8,11),e(`#f07ad0`,5,5,2,8),e(`#f2f2ee`,4,8,8,3),e(`#c040a0`,6,9,4,1)},xspeed:e=>{e(`#111`,5,0,6,3),e(`#d8d8e0`,6,1,4,2),e(`#111`,4,3,8,13),e(`#3a64d8`,5,4,6,11),e(`#8ab0ff`,6,5,1,8),e(`#f2c230`,5,8,6,2)},revive:e=>{for(let t=0;t<8;t++)e(`#111`,7-t,t+0,2+t*2,1),e(`#111`,7-t,15-t,2+t*2,1);for(let t=1;t<8;t++)e(`#f2c230`,8-t,t,t*2,1),e(`#f2c230`,8-t,15-t,t*2,1);e(`#fff4a0`,6,4,2,6),e(`#e07a10`,9,6,2,5)}};function sg(e){let t=Iu[e]??`#888`;return e=>{e(`#111`,3,2,10,12),e(`#111`,1,5,14,6),e(t,4,3,8,10),e(t,2,6,12,4),e(`#ffffff`,5,4,3,2),e(`rgba(255,255,255,0.55)`,4,6,2,3),e(`rgba(0,0,0,0.3)`,9,9,3,3)}}var cg=new Map;function lg(e,t){return cg.has(e)||cg.set(e,rg(t)),cg.get(e)}var ug=class{constructor(e){this.scene=e,this.shown=new Map}update(e,t){let n=e?.items??[],r=new Set(n.map(e=>e.id));for(let[e,t]of this.shown)r.has(e)||(this.remove(t),this.shown.delete(e));for(let e of n){let n=this.shown.get(e.id);if(!n){let t=new ri(new Ur({transparent:!0}));t.center.set(.5,0);let r=new Si(new Ji(1,16),new ui({color:0,transparent:!0,opacity:.3,depthWrite:!1}));r.rotation.x=-Math.PI/2;let i=new Si(new Zi(1.5,1.9,24),new ui({color:16771402,transparent:!0,depthWrite:!1}));i.rotation.x=-Math.PI/2,this.scene.add(t,r,i),n={sprite:t,shadow:r,ring:i,key:null},this.shown.set(e.id,n)}let r=!e.landed,i=r?`falling`:e.kind===`gem`?`gem-${e.gem}`:e.kind;n.key!==i&&(n.key=i,n.sprite.material.map=lg(i,i.startsWith(`gem-`)?sg(e.gem):og[i]),n.sprite.material.needsUpdate=!0);let a=r?2.6:3.4;n.sprite.scale.set(a,a,1);let o=r?30*(1-e.t/du.fall)**2:.6+.35*Math.sin(t/180+e.id);n.sprite.position.set(e.x,o,e.z),n.shadow.position.set(e.x,.03,e.z),n.shadow.scale.setScalar(r?.5+.6*(e.t/du.fall):1.1),n.ring.position.set(e.x,.05,e.z),n.ring.scale.setScalar(1+.15*Math.sin(t/110)),n.ring.material.opacity=.55+.35*Math.sin(t/110);let s=du.fall+du.life-e.t>3||Math.floor(t/120)%2==0;n.sprite.visible=s,n.ring.visible=s&&!r}}clear(){for(let e of this.shown.values())this.remove(e);this.shown.clear()}remove(e){this.scene.remove(e.sprite,e.shadow,e.ring),e.ring.geometry.dispose(),e.ring.material.dispose(),e.sprite.material.dispose(),e.shadow.geometry.dispose(),e.shadow.material.dispose()}},dg=new URLSearchParams(location.search).get(`mode`)===`jam`?`jam`:`dodge`,fg=dg===`dodge`;document.body.classList.toggle(`dodge`,fg),fg||(document.title=`Poké Jam`,document.querySelector(`#hint`).innerHTML=`ESC PAUSE · E PASS/STEAL · SPACE SHOOT/BLOCK · SHIFT TURBO · M SOUND`);var pg=new jl({antialias:!1});document.body.appendChild(pg.domElement);var mg=224,hg=!0,gg=new Rn;gg.background=new In(854804),gg.add(new Pa(16774368,3153944,1.6));var _g=new Ya(16777215,1.4);_g.position.set(10,40,30),gg.add(_g);var vg=new Ka(38,1,.5,400),yg=0,bg=0;function xg(){hg?(pg.setPixelRatio(1),pg.setSize(Math.round(mg*innerWidth/innerHeight),mg,!1)):(pg.setPixelRatio(Math.min(devicePixelRatio,2)),pg.setSize(innerWidth,innerHeight,!1)),pg.domElement.classList.toggle(`pixel`,hg),vg.aspect=innerWidth/innerHeight,vg.updateProjectionMatrix()}addEventListener(`resize`,xg),xg(),nd(dg),sd(gg);var Sg=new kd(gg),Cg=[0,1,2,3].map(()=>new Ed(gg)),wg=[`#e8202a`,`#2a7af0`];function Tg(e){let t=document.createElement(`canvas`);t.width=16,t.height=20;let n=t.getContext(`2d`);n.fillStyle=wg[e-1],n.fillRect(1,0,14,13),n.beginPath(),n.moveTo(3,13),n.lineTo(13,13),n.lineTo(8,19),n.fill(),n.fillStyle=`#fff`,n.font=`bold 12px monospace`,n.textAlign=`center`,n.fillText(String(e),8,11);let r=new Ui(t);r.magFilter=a,r.minFilter=a,r.colorSpace=Be;let i=new ri(new Ur({map:r,depthTest:!1}));return i.scale.set(1.6,2,1),i.renderOrder=10,i.visible=!1,gg.add(i),i}var Eg=(e,t,n)=>{let r=new Si(new Zi(e,t,28),new ui({color:n,transparent:!0,opacity:.9,depthWrite:!1}));return r.rotation.x=-Math.PI/2,r.visible=!1,gg.add(r),r},Dg=[0,1,2,3].map(()=>Eg(1.6,2.1,16771402)),Og=document.querySelector(`#holdclock`),kg=Og.querySelector(`b`),Ag=document.querySelector(`#cards`),jg=44,Mg={super:[8257402,`▲ SUPER`],normal:[15212586,``],weak:[10133684,`▼ WEAK`],immune:[10133684,`▼ RESISTS`]},Ng=new H;function Pg(e,t,n,r){Ng.set(t,n,r).project(vg);let i=pg.domElement.getBoundingClientRect();e.style.left=`${i.left+(Ng.x+1)/2*i.width}px`,e.style.top=`${i.top+(1-Ng.y)/2*i.height}px`}function Fg(){let e=document.createElement(`canvas`);e.width=64,e.height=16;let t=e.getContext(`2d`),n=(e,n,r)=>{t.fillStyle=r,t.beginPath(),t.moveTo(e+n,n),t.lineTo(e+12-n,8),t.lineTo(e+n,16-n),t.lineTo(e+5+n*.3,8),t.fill()};for(let e=0;e<4;e++)n(2+e*15,0,`#000`),n(2+e*15,2,e===3?`#ffe94a`:`#fff`);let r=new Ui(e);r.magFilter=a,r.minFilter=a,r.colorSpace=Be;let i=new Si(new Xi(18,7),new ui({map:r,transparent:!0,depthWrite:!1}));i.rotation.x=-Math.PI/2,i.position.x=11;let o=new kn;return o.add(i),o.visible=!1,gg.add(o),o}function Ig(e){let t=e===1,n=t?document.querySelector(`#meter`):document.querySelector(`#meter`).cloneNode(!0),r=t?document.querySelector(`#aimtag`):document.querySelector(`#aimtag`).cloneNode(!1);return t||(n.id=`meter${e}`,r.id=`aimtag${e}`,document.querySelector(`#hud`).append(n,r)),{n:e,marker:Tg(e),reticle:Eg(1.5,2,15212586),arrow:Fg(),stance:Eg(1.9,2.5,16777215),aimTag:r,meter:n,meterFill:n.querySelector(`em`),meterLabel:n.querySelector(`b`),meterShowT:0,sweetEl:n.querySelector(`.sweet`),sweetKey:``}}var Lg=[Ig(1),Ig(2)],Rg={weak:`WEAK`,good:`GOOD`,perfect:`PERFECT!`,strong:`TOO MUCH`,wild:`WILD!`},zg=new H;function Bg(e,t,n){e.meterShowT=Math.max(0,e.meterShowT-n);let r=!!(fg&&t?.charge),{meter:i}=e;if(i.classList.toggle(`on`,!!t&&(r||e.meterShowT>0)),!t||!(r||e.meterShowT>0))return;let[a,o]=hu(t);if(e.sweetKey!==`${a}-${o}`&&(e.sweetKey=`${a}-${o}`,e.sweetEl.style.cssText=`left:${a*100}%;width:${(o-a)*100}%`),r){let n=t.charge.t/G.meter.fill;e.meterFill.style.width=`${Math.min(1,n)*100}%`,i.classList.toggle(`over`,n>o),i.classList.toggle(`sweet-now`,n>=a&&n<=o),e.meterLabel.textContent=t.charge.style===`straight`?``:su[t.charge.style].name,i.dataset.q=`style`}zg.set(t.pos.x,t.pos.y+t.height+4.6,t.pos.z).project(vg);let s=pg.domElement.getBoundingClientRect();i.style.left=`${s.left+(zg.x+1)/2*s.width}px`,i.style.top=`${s.top+(1-zg.y)/2*s.height}px`}var Vg=new Vm(gg),Hg=e=>Math.min(8,Math.max(4.5,4+e*1.6)),Ug=[...Ml.teams,...(Ml.secret??[]).map(e=>({...e.team,secret:e.code}))].flatMap(e=>e.players.map(t=>({team:{abbr:`PK-${e.abbr}`,city:e.name,index:e.index},p:fg&&t.dodge?{name:t.name,speed:t.dodge.speed,three:t.dodge.arm,dunks:t.dodge.power,defense:t.dodge.bulk}:{name:t.name,speed:t.speed,three:t.three,dunks:t.dunks,defense:t.defense},number:0,pokemon:{dex:t.dex,name:t.name,heightFt:Hg(t.heightM)},types:t.types,secret:e.secret??null}))),Wg=[];for(let e of Ug){let t=Wg.find(t=>t.key===e.team.abbr);t||Wg.push(t={key:e.team.abbr,name:e.team.city,members:[],secret:e.secret}),t.members.push(e)}var Gg=Wg.filter(e=>!e.secret),Kg=new Map;function qg(e,t=!1){if(!e.pokemon)return Promise.resolve(null);let n=`${e.pokemon.dex}${t?`-shiny`:``}`;return Kg.has(n)||Kg.set(n,_d({...e.pokemon,shiny:t}).catch(()=>null)),Kg.get(n)}var Jg=new Map;function Yg(e){let t=e.pokemon?.dex,n=t&&Wd[t];if(!n)return Promise.resolve(null);if(!Jg.has(t)){let r=Math.min(8.5,e.pokemon.heightFt*1.12);Jg.set(t,_d({dex:`${t}-mega`,name:n.name,heightFt:r}).catch(()=>null))}return Jg.get(t).then(e=>({...n,pk:e}))}var Xg={counter:{color:`#ff4a3a`,shape:`flame`,rise:7,size:.9},speed:{color:`#5ac8ff`,shape:`feather`,rise:1,size:.9},dyna:{color:`#ff2a4a`,shape:`wisp`,rise:3,size:1.8}},Zg=e=>({color:Kd[e]??`#ffffff`,shape:`crystal`,rise:4}),Qg={burnT:{color:`#ff7a1a`,shape:`flame`,rise:6,size:.8},poisonT:{color:`#b050d0`,shape:`wisp`,rise:3},slowT:{color:`#ffe94a`,shape:`spark`,rise:1,size:.8},frozenT:{color:`#b8f0ff`,shape:`crystal`,rise:.5,size:1.2},stickyT:{color:`#f2f2ee`,shape:`dot`,rise:.5},flinchT:{color:`#f2c230`,shape:`star`,rise:1.5,size:.8},confuseT:{color:`#f85888`,shape:`star`,rise:2},armorT:{color:`#b8b8d0`,shape:`ring`,rise:1}},$g=e=>({color:du.kinds[e].look[1]??du.kinds[e].look[0],shape:`star`,rise:4}),e_=e=>e.counter?Xg.counter:e.gem?Zg(e.gem):e.ball?$g(e.ball):null;function t_(e){for(let t of e.players){let n=t.buffs??{},r=t.out?[]:[n.counter&&Xg.counter,n.speedT>0&&Xg.speed,n.gem&&Zg(n.gem),t.dyna&&Xg.dyna,...Object.entries(Qg).filter(([e])=>t.fx?.[e]>0).map(([,e])=>e),e.canMega?.(t)&&{color:`hsl(${Math.round(performance.now()/4)%360}, 100%, 65%)`,shape:`star`,rise:4}].filter(Boolean);w_.powerUp(t,r)}let t=e.ball.holder,n=e.ball.state===`throw`?e_(e.ball.throwInfo??{}):t?e_({...t.buffs,ball:null}):null;n&&w_.trail(e.ball.pos.clone(),n.color,n.shape===`flame`?`flame`:`wisp`)}var n_=new H;function r_(e,t,n,r=0){n_.set(e.pos.x,e.pos.y+e.height+1+r,e.pos.z).project(vg);let i=pg.domElement.getBoundingClientRect();X.floater(t,i.left+(n_.x+1)/2*i.width,i.top+(1-n_.y)/2*i.height,n)}var i_=document.querySelector(`#tb-mega`),a_=document.querySelector(`#tb-pass`),o_=document.querySelector(`#tb-order`),s_=document.querySelector(`#weather`),c_=document.querySelector(`#wx`);async function l_(e,t,n=!1,r=()=>!1){let i=await qg(t,n);r()||(e.types=t.types??null,i?e.setRatings(t.team,t.p,t.number,i):e.setRatings(t.team,t.p,t.number))}var u_=[`easy`,`normal`,`hard`],d_=`easy`;try{let e=localStorage.getItem(`pokejam-difficulty`);u_.includes(e)&&(d_=e)}catch{}function f_(e){d_=u_.includes(e)?e:`normal`;try{localStorage.setItem(`pokejam-difficulty`,d_)}catch{}}var p_=0,m_=0,h_=(e,{shiny:t=!1,scale:n=3}={})=>e.pokemon?gd(e.pokemon.dex,n,t):Promise.resolve(null),g_=()=>!!document.fullscreenElement;function __(){try{if(g_())return void document.exitFullscreen();document.documentElement.requestFullscreen?.({navigationUI:`hide`})?.then(()=>screen.orientation?.lock?.(`landscape`)?.catch(()=>{})).catch(()=>{})}catch{}}var v_=null;function y_(e,t=.7){try{navigator.vibrate?.(e)}catch{}v_?.vibrationActuator?.playEffect?.(`dual-rumble`,{duration:e*2,strongMagnitude:t,weakMagnitude:t*.6})?.catch?.(()=>{})}var b_=-1,X=new Sf;X.lateBug=!fg;var x_=new am({teamList:Wg,roster:Ug,strength:Ml.strength??{},portraitFor:h_,onStart:e=>nv(e,!1),onResume:()=>{q_=!1,X.hideBug(),fg||X.showBug(3)},onQuit:()=>{K_=!1,q_=!1,H_=null,X.coach(null),document.body.classList.remove(`lesson`,`two-up`),Pv()},onMove:()=>Th(`dribble`),onPick:()=>Th(`select`),options:{volume:()=>$m(),setVolume:e=>eh(e),music:()=>Zh(),toggleMusic:()=>Qh(!Zh()),difficulty:()=>d_,cycleDifficulty:()=>f_(u_[(u_.indexOf(d_)+1)%u_.length]),pixels:()=>hg,togglePixels:()=>{hg=!hg,xg()},fullscreen:()=>g_(),toggleFullscreen:__,flash:()=>ym.flash,toggleFlash:()=>{ym.flash=!ym.flash,bm()},motion:()=>ym.shake,toggleMotion:()=>{ym.shake=!ym.shake,bm()},keys:()=>ym.keys,keyName:Cm,bindKey:(e,t,n)=>{let r=xm(e,t,n);return S_(),r},resetKeys:()=>{Sm(),S_()},padsOn:()=>Ov.map((e,t)=>e.on?t:-1).filter(e=>e>=0),inputKind:()=>B_(),board:wm}});function S_(){if(!fg)return;let e=V_(`p1`);document.querySelector(`#hint .kb-only`).textContent=`HOLD ${e.throw}, LET GO IN THE GREEN · UP/DOWN OR MOUSE AIMS · ${e.throw} CATCH · ${e.dodge} DODGE/PASS/CURVE · ${e.turbo} POWER · ${e.mega} MEGA · ${e.order} ORDERS · ESC PAUSE`}var C_=()=>document.body.classList.add(`seen-hint`);try{localStorage.getItem(`pokejam-played`)===`1`&&C_()}catch{}X.onBlip=()=>Th(`blip`),fg&&(X.period=e=>`ROUND ${e}`);var w_=new Im(gg),T_=fg?new ug(gg):null,E_=e=>e.kind===`gem`?`${e.gem.toUpperCase()} GEM`:du.kinds[e.kind].name,D_=0,O_=0,k_=(e,t)=>{G_||Mh(e,t)},A_=[`Boomshakalaka!`,`With authority!`,`Monster jam!`,`Is that legal?!`,`Somebody call the repair guy!`,`Ka-blam!`],j_=[`Slam dunk!`,`Jams it in!`,`He's throwin' it down!`,`Look out below!`,`Evolution slam!`],M_=``;function N_(e){let t=(e?A_:j_).filter(e=>e!==M_);return M_=t[Math.floor(Math.random()*t.length)]}var Z=e=>e.info.name.toUpperCase(),P_=e=>e&&e.label!==`normal`?Pd(e.label,e.defender,fg):null;function F_(e,t){switch(e){case`make`:return t.kind===`dunk`?X.battle(`${Z(t.player)} used ${Vd(t.player)}!`,P_(t.effect)):t.points===3?X.battle(`${Z(t.player)} used ${Hd(t.player)}!`,t.critical?`A critical hit!`:P_(t.effect)):t.effect?.label===`super`?X.battle(`${Z(t.player)} used ${Hd(t.player)}!`,P_(t.effect)):void 0;case`miss`:t.effect&&(t.effect.label===`weak`||t.effect.label===`immune`)&&X.battle(P_(t.effect));return;case`block`:return X.battle(`${Z(t.blocker)} used PROTECT!`,t.stuff||t.effect?.label===`super`?P_(t.effect):null);case`steal`:return X.battle(`${Z(t.player)} used THIEF!`,`${Z(t.player)} stole ${Z(t.victim)}'s POKé BALL!`);case`intercept`:return X.battle(`${Z(t.player)} used SNATCH!`);case`heating`:return X.battle(`${Z(t.player)}'s ATTACK rose!`);case`fire`:return X.battle(`${Z(t.player)}'s ATTACK rose drastically!`);case`fireOut`:return X.battle(`${Z(t.player)}'s ATTACK returned to normal.`);case`throw`:t.power&&X.battle(`${Z(t.player)} used ${Hd(t.player)}!`);return;case`hit`:{let e=[t.critical?`A critical hit!`:null,P_(t.effect)].filter(Boolean);t.ball?X.battle(`${Z(t.player)} threw the ${du.kinds[t.ball].name}!`,t.leeched?`${Z(t.player)} regained HP!`:e.shift()):t.counter?X.battle(`${Z(t.player)} used COUNTER!`,e.shift()):t.gem?X.battle(`The ${t.gem.toUpperCase()} GEM strengthened`,`${Z(t.player)}'s power!`):!t.power&&e.length&&X.battle(`${Z(t.player)} used FLING!`,e.shift());for(let t of e)X.battle(t);return}case`grab`:return t.revived?X.battle(`${Z(t.player)} caught the POKé BALL!`,`${Z(t.revived)} was revived!`):X.battle(`${Z(t.player)} caught the POKé BALL!`,`${Z(t.player)} is ready to COUNTER!`);case`dodged`:return X.battle(`${Z(t.player)} avoided the attack!`);case`held`:return t.kind===`sash`?X.battle(`${Z(t.player)} hung on`,`using its FOCUS SASH!`):t.kind===`helmet`?X.battle(`${Z(t.victim)} was hurt by`,`${Z(t.player)}'s ROCKY HELMET!`):t.kind===`rock`?X.battle(`${Z(t.victim)} flinched!`):void 0;case`holdOut`:return X.battle(`${Z(t.player)} held the POKé BALL too long!`);case`outfield`:return X.battle(`${Z(t.player)} took the outfield!`,`A catch will bring it back in.`);case`signature`:{let e={fighting:t.player,flying:t.player,dragon:t.player,steel:t.player,ghost:null,ground:null,normal:null}[t.type],n=e===null?``:`${Z(e??t.victim)} `;return X.battle(`${n}${t.type===`ghost`?`The POKé BALL `:``}${t.sig.line}`)}case`sudden`:return X.battle(`Time is up and the teams are level!`,`The next hit wins the round!`);case`timeUp`:return X.battle(`Time is up!`,`${t.winner.name.toUpperCase()} had more HP left!`);case`faint`:return X.battle(`${Z(t.player)} fainted!`);case`item`:{let e=Z(t.player),n=`${e} found ${/^([AEIOU]|X )/.test(E_(t.item))?`an`:`a`} ${E_(t.item)}!`;return t.kind===`potion`?X.battle(n,`${e}'s HP was restored.`):t.kind===`xspeed`?X.battle(n,`${e}'s SPEED rose sharply!`):t.kind===`gem`?X.battle(n,`Its next throw is ${t.item.gem.toUpperCase()} type!`):X.battle(n,du.kinds[t.kind].does)}case`megaReady`:{if(!t.player.human)return;let e=R_(t.player)?.device===`solo`&&document.body.classList.contains(`touch`)?`Tap MEGA`:`Press ${z_(R_(t.player))}`;return X.battle(`${Z(t.player)}'s Key Stone is glowing!`,`${e} to ${t.player.megaForm?.pk?`Mega Evolve`:`Dynamax`}!`)}case`mega`:return X.battle(`${Z(t.player)} is reacting to the Key Stone!`,`${Z(t.player)} Mega Evolved into ${t.form.name.toUpperCase()}!`);case`dynamax`:return X.battle(`${Z(t.player)} Dynamaxed!`);case`dynamaxEnd`:return X.battle(`${Z(t.player)} returned to normal size.`);case`weather`:return X.battle(t.kind===`rain`?`It started to rain!`:`The sunlight turned harsh!`);case`weatherEnd`:return X.battle(t.kind===`rain`?`The rain stopped.`:`The harsh sunlight faded.`)}}var Q=new(fg?of:Jd)(Sg,(e,t)=>{H_?.on(e,t),G_||(e===`throw`&&t.player.human&&($_.throws+=1,t.critical&&($_.perfects+=1)),e===`hit`&&t.player.human&&t.dmg&&($_.hits+=1),e===`grab`&&t.player.human&&($_.catches+=1),e===`dodged`&&t.player.human&&($_.dodges+=1),e===`faint`&&t.by.human&&($_.ko+=1)),e===`score`&&X.scoreboard(t);let n={make:t?.kind===`dunk`?1:t?.points===3?.8:.55,block:.6,fire:1,steal:.4,buzzer:.7,hit:t?.effect?.label===`super`||t?.critical?.8:.45,grab:t?.revived?1:.6,faint:1,mega:1,dynamax:1,item:.35,dodged:.4,sudden:.9}[e];if(n&&Yu.cheer(n),e===`make`&&!G_&&X.showBug(3),e===`quarterEnd`&&!G_){C_(),ev.push(t.winner.index===0?`W`:`L`);let e=fg?`ROUND ${t.quarter} · ${t.winner.name.toUpperCase()}`:`END OF ${[``,`1ST`,`2ND`,`3RD`,`4TH`][t.quarter]??``} QUARTER`;X.showBug(99,{label:e,hold:!0}),fg&&!G_&&setTimeout(()=>{K_&&k_(`Round over!`,{force:!0})},1300),q_=!0,setTimeout(()=>{K_&&(x_.show(`quarter`,{quarter:t.quarter,teams:t.teams,players:Cg,mode:dg,winner:t.winner}),Th(`heal`))},1800)}if(e===`callout`&&!G_&&(X.callout(t.text,t.mood,t.hold),t.shake&&(p_=Math.max(p_,.4))),e===`callout`&&t.text===`BATTLE!`&&Q.quarter===1&&!G_)for(let e of Cg)fu[e.held]&&(r_(e,fu[e.held].name,`item`,1.6),X.heldPing(Cg,e));e===`shot`&&X.shotInfo(t),!G_&&!H_&&F_(e,t);let r=!G_;switch(e){case`pass`:r&&Th(`pass`);break;case`catch`:r&&Th(`catch`);break;case`swipe`:r&&Th(`swipe`);break;case`steal`:r&&(Th(`steal`),Math.random()<.5&&k_(`Stolen!`));break;case`block`:w_.burst(t.blocker.types,t.at,1.3),p_=Math.max(p_,.4),r&&(Th(`block`),k_(Math.random()<.5?`Rejected!`:`Get that outta here!`));break;case`slam`:D_=Yl.slowMo,p_=.7,Lm(t.player.info.dunks>=5?.75:.45),r&&Th(`slam`);break;case`make`:{let e=t.hoop.rim.clone();if(e.y-=.8,w_.burst(t.player.types,e,t.kind===`dunk`?2.4:t.points===3?1.6:1.2),t.onFire&&w_.burnNet(t.hoop,2.5),!r)break;if(t.kind!==`dunk`&&Th(`swish`),Eh(t.player.types),Th(t.kind===`dunk`||t.points===3||t.onFire?`bigScore`:`score`),t.kind===`dunk`){let e=t.effect?.label===`super`?`It's super effective!`:N_(t.player.info.dunks>=5);X.callout(e.toUpperCase(),t.effect?.label===`super`?`super`:`dunk`),k_(e,{force:!0})}else t.points===3?k_(t.critical?`Critical hit!`:`From downtown!`):Math.random()<.25&&k_([`Nothing but net!`,`Is it the shoes?`,`Razzle dazzle!`][Math.floor(Math.random()*3)]);break}case`miss`:r&&!fg&&Th(`clank`);break;case`throw`:{let e=R_(t.player)?.ui;e&&(e.meterShowT=.7,e.meterLabel.textContent=Rg[t.quality],e.meter.dataset.q=t.quality,e.meterFill.style.width=`${Math.min(1,t.level)*100}%`)}r&&Th(t.power?`swipe`:`pass`),r&&t.quality===`perfect`&&t.player.human&&Th(`blip`),t.quick&&(X.heldPing(Cg,t.player),G_||r_(t.player,`QUICK CLAW!`,`item`,1.6)),!G_&&I_.some(e=>e.player.teamIndex!==t.player.teamIndex)&&w_.burst([`normal`],Q.ball.pos.clone(),.45);break;case`dodgeStep`:r&&Th(`squeak`);break;case`style`:t.locked?t.player.human&&!G_&&(r_(t.player,`FASTBALL ONLY!`,`weak`,1.6),X.heldPing(Cg,t.player)):r&&t.player.human&&Th(`select`);break;case`held`:if(X.heldPing(Cg,t.player),G_)break;t.kind===`sash`&&(r_(t.player,`FOCUS SASH!`,`gain`,1.6),r&&Th(`ready`)),t.kind===`bell`&&r_(t.player,`+${t.heal}`,`gain`,1.2),t.kind===`rock`&&r_(t.victim,`FLINCH!`,`super`,2.2),t.kind===`helmet`&&r_(t.victim,`-${t.dmg}`,`weak`,1.2);break;case`order`:G_||r_(t.mate,t.order?t.order.kind===`feed`?`PASS TO YOU!`:`FOCUS ${Z(t.order.target)}!`:`YOUR CALL!`,`item`,1.2),r&&Th(`select`);break;case`outfield`:r&&Th(`ready`);break;case`signature`:G_||r_(t.type===`steel`||t.type===`flying`?t.player:t.victim,t.sig.tag,`super`,2.2),w_.burst([t.type],t.victim.pos.clone().setY(t.victim.height*.6),1.6);break;case`dot`:G_||r_(t.player,`-${t.dmg}`,`weak`);break;case`catchStance`:r&&t.player.human&&Th(`ready`);break;case`charge`:r&&t.player.human&&Th(`charge`);break;case`holdOut`:r&&t.player.teamIndex===L_?.teamIndex&&y_(60,.5);break;case`sudden`:Lm(.5),p_=Math.max(p_,.4);break;case`dodged`:r&&(Th(`swipe`),Math.random()<.6&&k_(`What a dodge!`));break;case`grab`:t.revived&&(w_.burst(t.revived.types,t.revived.pos.clone().setY(t.revived.height*.5),1.8),G_||r_(t.revived,`REVIVED!`,`gain`)),r&&(Th(`catch`),t.revived&&Th(`heal`),k_(Math.random()<.6?`Caught it!`:`Get that outta here!`));break;case`whistle`:r&&Th(`whistle`,t.long);break;case`itemDrop`:r&&Th(`drop`);break;case`itemLand`:w_.burst([`normal`],new H(t.item.x,1,t.item.z),.9),r&&Th(`thud`);break;case`item`:G_||(r_(t.player,`${E_(t.item)}!`,`item`,1.6),t.heal>0&&r_(t.player,`+${t.heal}`,`gain`)),r&&Th(`item`);break;case`megaReady`:r&&t.player.human&&(Th(`item`),I_.length>1&&r_(t.player,`MEGA READY!`,`gain`,1.6));break;case`mega`:case`dynamax`:Lm(.85),p_=.6,w_.burst(t.player.types,t.player.pos.clone().setY(t.player.height*.6),3),w_.transform(t.player,e===`mega`?[`#ff5a8a`,`#ffd84a`,`#6aff8a`,`#5ac8ff`,`#c86aff`]:[`#ff2a4a`,`#ff7a3a`,`#ff3ad8`]),G_||X.evolveBanner({...t,kind:e,ours:t.player.teamIndex===(L_?.teamIndex??0),who:Q_?.ctx===`versus`?`PLAYER ${t.player.teamIndex+1}`:null}),r&&Th(`mega`);break;case`weather`:r&&Eh([t.kind===`rain`?`water`:`fire`]);break;case`hit`:{let e=t.power||t.critical||t.effect.label===`super`;if(!G_){let e=t.critical?`crit`:t.effect.label===`super`?`super`:t.effect.label===`normal`?``:`weak`;r_(t.victim,t.dmg?`-${t.dmg}`:`NO EFFECT`,e),t.leeched&&r_(t.player,`+${t.leeched}`,`gain`)}if(w_.burst(t.player.types,t.at,e?2.2:1.2),p_=Math.max(p_,e?.5:.25),t.dmg&&(O_=e?.11:.06),r&&L_&&(t.victim.human||t.victim.teamIndex===L_.teamIndex||t.player.human)&&y_(t.victim.human||t.victim.teamIndex===L_.teamIndex?90:35,e?1:.6),!r)break;Th(t.dmg?`thwack`:`thud`,e),e&&Eh(t.player.types),t.critical?k_(`Critical hit!`,{force:!0}):t.effect.label===`super`?k_(`It's super effective!`,{force:!0}):t.power&&Math.random()<.5?k_(`With authority!`):t.dmg&&Math.random()<.35&&k_(`Direct hit!`);break}case`faint`:r&&y_(160,1),D_=Yl.slowMo,p_=.7,Lm(.6),w_.burst(t.by.types,t.player.pos.clone().setY(t.player.height*.5),2.6),r&&(Th(`faint`),k_([`Knocked out!`,`Knocked out!`,`Ka-blam!`,`Is that legal?!`][Math.floor(Math.random()*4)],{force:!0}),t.player.teammate&&!t.player.teammate.out&&setTimeout(()=>{K_&&!t.player.teammate.out&&k_(`Last Pokémon standing!`,{force:!0})},1700));break;case`heating`:r&&k_(`${t.player.info.name}'s heating up!`);break;case`fire`:r&&(Th(`fire`),k_(`${t.player.info.name} is on fire!`,{force:!0}));break;case`buzzer`:r&&Th(`buzzer`)}});Sg.onSound=e=>{!G_&&W_&&(fg?e===`bounce`&&Th(`thud`):Th(e))};var I_=[],L_=null,R_=e=>I_.find(t=>t.player===e)??null,z_=e=>e?.device.startsWith(`pad`)?`Y`:Cm(ym.keys[e?.device===`kb2`?`p2`:`p1`].mega),B_=()=>document.body.classList.contains(`touch`)?`touch`:document.body.classList.contains(`gamepad`)?`pad`:`kb`,V_=(e=`p1`)=>Object.fromEntries(Object.entries(ym.keys[e]).map(([e,t])=>[e,Cm(t)])),H_=null,U_=new Map,W_=!1,G_=!0,K_=!1,q_=!1,J_=!1,Y_=()=>{};function X_(e){let t=[],n=(e,n,r)=>{let i=e[n];e[n]=r,t.push(()=>{e[n]=i})},r=(e,t,r)=>{let i=e[t];n(e,t,typeof i==`function`?(...e)=>i(...e)*r:i*r)},i={};if((e===`rain`||e===`sun`)&&(i.weather=e),e===`storm`&&(n(du,`every`,[3,5]),n(du,`max`,4)),e===`glass`){let e=G.hp;n(G,`hp`,t=>Math.round(e(t)/2))}if(e===`iron`){let e=G.hp;n(G,`hp`,t=>Math.round(e(t)*1.3))}if(e===`turbo`&&(n(G.power,`cost`,0),n(G.dodge,`cost`,0),n(Vl,`drainPerSec`,0)),e===`fast`&&r(G,`throwSpeed`,1.3),e===`one`&&n(G,`roundsToWin`,1),e===`mega`&&(i.megaFull=`all`),e===`regrow`&&(i.regen=.6),e===`slick`&&(r(G.dodge,`speed`,1.35),r(G,`dodgeCooldown`,.6)),e===`toxic`&&(i.toxic=1,i.sky=`toxic`),e===`sand`&&(r(G,`armScatter`,1.6),i.sky=`sand`),e===`tailwind`&&r(G,`runScale`,1.15),e===`trick`){let e=G.runScale;n(G,`runScale`,t=>e(6-t))}return e===`dark`&&(i.noTell=!0,i.sky=`dark`),e===`sticky`&&(i.catchBonus=.15),Y_=()=>{for(let e of t.reverse())e();Y_=()=>{}},i}var Z_=e=>{let t=kp[e]??dp[e];return t&&e!==`none`?`${t[0]} ${t[1]}`:``},Q_=null,$_={throws:0,hits:0,perfects:0,catches:0,dodges:0,ko:0},ev=[],tv=0;async function nv(e,t){let n=++tv;W_=!1,Y_();let r=!t&&e.ctx===`tutorial`,i=t?[]:e.humans??[0],a=i.some(e=>e>=2),o=t||e.raw||!fg||r||a,s=e.mine.map(e=>o?null:Ff(e.p.name)),c=e.mine.map((e,t)=>s[t]?.bonus?{...e,p:Lf(e.p,s[t].bonus)}:e),l=e.theirs,u=o?1:Sp(`BIG`)?1.35:Sp(`TNY`)?.6:1;for(let e of Cg)e.visualScale=u;let d=[c[0],c[1]??c[0],l[0],l[1]??l[0]];d.forEach((e,t)=>{Cg[t].info||Cg[t].setRatings(e.team,e.p,e.number)});let f=()=>n!==tv;if(await Promise.all(d.map((e,t)=>l_(Cg[t],e,!!s[t]?.shinyOn,f))),f()||(fg&&await Promise.all(d.map(async(e,t)=>{let n=await Yg(e);if(f())return;let r=s[t]&&!s[t].evo;Cg[t].megaForm=r?null:n,Cg[t].dynaBonus=s[t]?.evo&&!n?5:0})),n!==tv))return;G_=t,Q_=t?null:e,ev=[];for(let e of Object.keys($_))$_[e]=0;for(let e of Cg)e.human=!1,e.seatN=0;I_.length=0,i.forEach((t,n)=>I_.push({n:n+1,player:Cg[t],ui:Lg[n],device:i.length===1?`solo`:e.devices?.[n]??(n?`kb2`:`kb1`)}));for(let e of I_)e.player.human=!0,e.player.seatN=e.n;L_=I_[0]?.player??null;let p=t||a?`mate`:e.level??d_;typeof p==`object`&&(yu.custom=p,p=`custom`),Cg.forEach((e,t)=>{e.cpuLevel=t>=2?p:`mate`,e.dmgScale=r&&t>=2?.25:yu[e.cpuLevel].damage}),Cg.forEach((n,i)=>{n.held=r?null:t?Math.random()<.6?pu[Math.floor(Math.random()*pu.length)]:null:e.items?.[i]??null,fu[n.held]||(n.held=null)});let m=r?{...wp}:!t&&e.mod?X_(e.mod):{};!o&&Sp(`MAX`)&&(m.megaFull??=0),Q.start([{name:e.names[0],code:e.codes[0],players:[Cg[0],Cg[1]]},{name:e.names[1],code:e.codes[1],players:[Cg[2],Cg[3]]}],m),ed(Ud(c),Ud(l),!t&&e.gym?e.gym:null);let h=new Set(d.map(e=>e.p.name)),g=Ug.filter(e=>!h.has(e.p.name)&&!e.secret).sort(()=>Math.random()-.5).slice(0,4);Vg.seat(g.map(e=>()=>qg(e)));let _=fg?cf:tf;if(H_=r?new Op({game:Q,players:Cg,input:B_,keyNames:()=>V_(`p1`),sigName:lu[Cg[0].types?.[0]]?.tag??`SWIFT`}):null,U_=new Map(Cg.filter(e=>!e.human).map(e=>[e,H_?H_.brain(e):new _(e,Q)])),X.setPlayers(Cg,Q.teams),X.clearBattle(),X.coach(H_?.view??null),b_=H_?.version??-1,T_?.clear(),J_=!1,!t){if(fg||Th(`start`),Mh(fg?`Welcome to Poké Ball Dodgeball!`:`Welcome to Poké Jam!`,{force:!0}),fg||X.showBug(3.5),a)X.battle(`PLAYER 1 sent out ${Z(Cg[0])}!`,`PLAYER 2 sent out ${Z(Cg[2])}!`);else if(!r){if(e.gym){let t=jp(e.gym);X.battle(`GYM LEADER ${t.name} wants to battle!`,`"${t.intro}"`)}X.battle(`Go! ${Z(Cg[0])}!`,`Go! ${Z(Cg[1])}!`),X.battle(`${e.names[1].toUpperCase()} sent out`,`${Z(Cg[2])} and ${Z(Cg[3])}!`)}}document.body.classList.toggle(`two-up`,I_.length>1),document.body.classList.toggle(`lesson`,r),K_=!t,q_=!1,W_=!0}function rv(){let e=Q.teams[0].score>Q.teams[1].score,t=Cg.filter(e=>e.teamIndex===0),n={ctx:Q_?.ctx??`quick`,spec:Q_,won:e,grade:null,best:!1,levels:[],caught:null,feats:[],gym:null,daily:null,cheat:!1};if(!Q_||Q_.raw)return n;if(ev.push(e?`W`:`L`),n.rounds=ev.join(``),Q_.ctx===`versus`)return K.counts.matches+=1,Df(),n;let r=Q_.ctx===`coop`;for(let[r,i]of t.entries()){let t=fg?i.stats.ko*8+i.stats.hits*2:i.stats.pts,a=Q_.mine[r]??Q_.mine[0];n.levels.push(Bf(a.p.name,1+Math.floor(t/8)+ +!!e,!!Wd[a.pokemon?.dex]))}if(K.counts.matches+=1,e&&(K.counts.wins+=1),fg){for(let e of Q_.theirs)Rf(e.p.name);let i=e=>t.reduce((t,n)=>t+n.stats[e],0),a=Ld(Q_.mine,Q_.theirs),o={won:e,rounds:[Q.teams[0].score,Q.teams[1].score],seconds:Q.elapsed,hpBank:Q.teams[0].hpBank,you:{...$_},difficulty:Q_.diffKey??(typeof Q_.level==`string`?Q_.level:d_),edge:a};if(n.grade=Uf(o),n.cheat=Cp(),n.coop=r,e&&(Q_.ctx===`quick`||r)){let e=Q_.theirs.filter(e=>!Mf(e.p.name)),t=e[Math.floor(Math.random()*e.length)];t&&(zf(t.p.name),n.caught=t.p.name)}if(n.feats=$f({...o,outs:i(`outs`),firstRoundLost:ev[0]===`L`,grade:n.grade.grade},Ug.filter(e=>!e.secret).length),!n.cheat&&(Q_.ctx===`quick`&&(n.best=Wf(`team-${Q_.teamKey}`,n.grade)),Q_.ctx===`daily`)){let t={won:e,rounds:ev.join(``),score:n.grade.score,grade:n.grade.grade};n.daily=_p(Q_.dailyKey,t);let r=Q_.dailyKey;n.daily.first&&jm(r,x_.initials,t).then(e=>vp(r,e))}Q_.ctx===`gym`&&(n.gym=lp(e,n.cheat?0:n.grade.score)),Q_.ctx===`gym`&&e&&Jf(jp(Q_.gym).item)&&(n.item=jp(Q_.gym).item),n.daily?.feats&&n.feats.push(...n.daily.feats),n.gym?.feats&&n.feats.push(...n.gym.feats)}return Df(),n}function iv(e){let t=Gg.filter(t=>t!==e);return t[Math.floor(Math.random()*t.length)]}S_(),x_.show(`title`),Pv();var av=new Set,ov=new Set,sv=[`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`,`Space`,`KeyW`,`KeyA`,`KeyS`,`KeyD`,`KeyP`,`KeyH`,`KeyM`,`KeyF`,`Enter`,`Escape`],cv=e=>sv.includes(e)||Object.values(ym.keys.p1).includes(e)||Object.values(ym.keys.p2).includes(e),lv=/^(Key[A-Z]|Backspace)$/;addEventListener(`pointerdown`,Zm);var uv=!1;addEventListener(`pointerup`,e=>{uv||e.pointerType===`mouse`||g_()||(uv=!0,__())}),addEventListener(`keydown`,e=>{Zm(),x_.capture?(e.preventDefault(),e.repeat||x_.captureKey(e.code)):(cv(e.code)||x_.active&&lv.test(e.code))&&(e.preventDefault(),x_.active&&Mv.push({code:e.code,src:`kb`}),av.has(e.code)||ov.add(e.code),av.add(e.code))}),addEventListener(`keyup`,e=>{av.delete(e.code),ov.add(`${e.code}Up`)});var $={mouse:!1,x:0,y:0,start:null,pressed:!1,released:!1,swipe:null,id:null,moveT:-1e9,down:!1},dv=2500,fv={id:null,ox:0,oy:0,x:0,y:0},pv={turbo:!1},mv=.42,hv=46,gv=pg.domElement,_v=document.querySelector(`#stick`);function vv(){document.body.classList.add(`touch`)}if(matchMedia(`(pointer: coarse)`).matches&&vv(),fg){gv.style.touchAction=`none`,gv.addEventListener(`pointermove`,e=>{if(e.pointerId===fv.id){fv.x=e.clientX,fv.y=e.clientY;let t=fv.x-fv.ox,n=fv.y-fv.oy,r=Math.hypot(t,n),i=r>hv?hv/r:1;_v.querySelector(`i`).style.transform=`translate(${t*i}px, ${n*i}px)`}else e.pointerType===`mouse`?($.mouse=!0,$.x=e.clientX,$.y=e.clientY,$.moveT=performance.now()):e.pointerId===$.id&&($.x=e.clientX,$.y=e.clientY)}),gv.addEventListener(`pointerdown`,e=>{x_.active||e.button>0||(gv.setPointerCapture(e.pointerId),e.pointerType===`mouse`?($.mouse=!0,$.x=e.clientX,$.y=e.clientY,$.pressed=!0,$.down=!0,$.moveT=performance.now()):(vv(),e.clientX<innerWidth*mv&&fv.id===null?(Object.assign(fv,{id:e.pointerId,ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY}),_v.style.left=`${e.clientX}px`,_v.style.top=`${e.clientY}px`,_v.querySelector(`i`).style.transform=``,_v.classList.add(`on`)):$.id===null&&Object.assign($,{id:e.pointerId,x:e.clientX,y:e.clientY,start:{x:e.clientX,y:e.clientY},pressed:!0})))});let e=e=>{e.pointerId===fv.id?(fv.id=null,_v.classList.remove(`on`)):e.pointerType===`mouse`?($.released=!0,$.down=!1):e.pointerId===$.id&&($.released=!0,$.swipe={x:e.clientX-$.start.x,y:e.clientY-$.start.y},$.start=null,$.id=null)};gv.addEventListener(`pointerup`,e),gv.addEventListener(`pointercancel`,e),gv.addEventListener(`contextmenu`,e=>e.preventDefault());let t=(e,t)=>{e.addEventListener(`pointerdown`,n=>{n.preventDefault(),vv(),t(!0),e.classList.add(`down`)});for(let n of[`pointerup`,`pointercancel`,`pointerleave`])e.addEventListener(n,()=>{t(!1),e.classList.remove(`down`)})};t(document.querySelector(`#tb-turbo`),e=>{pv.turbo=e}),t(document.querySelector(`#tb-pass`),e=>{e&&ov.add(ym.keys.p1.dodge)}),t(document.querySelector(`#tb-pause`),e=>{e&&ov.add(`Escape`)}),t(document.querySelector(`#tb-mega`),e=>{e&&ov.add(ym.keys.p1.mega)}),t(document.querySelector(`#tb-order`),e=>{e&&ov.add(ym.keys.p1.order)})}var yv=new go,bv=new Br(new H(0,1,0),0),xv=new V;function Sv(e,t,n){let r=gv.getBoundingClientRect();return xv.set((e-r.left)/r.width*2-1,-((t-r.top)/r.height)*2+1),yv.setFromCamera(xv,vg),yv.ray.intersectPlane(bv,n)}var Cv=new H,wv=new H;function Tv(){if($.start&&Math.hypot($.x-$.start.x,$.y-$.start.y)>12){if(Sv($.start.x,$.start.y,Cv)&&Sv($.x,$.y,wv))return{x:wv.x-Cv.x,z:wv.z-Cv.z}}else if($.mouse&&L_&&($.down||performance.now()-$.moveT<dv)&&Sv($.x,$.y,wv))return{x:wv.x-L_.pos.x,z:wv.z-L_.pos.z};return null}var Ev={0:`Enter`,1:`Escape`,2:`Space`,3:`KeyR`,4:`KeyQ`,9:`Enter`},Dv={on:!1,x:0,z:0,aim:null,turbo:!1,down:new Set,up:new Set},Ov=[0,1,2,3].map(()=>({on:!1,x:0,z:0,aim:null,turbo:!1,prev:[],down:new Set,up:new Set,dir:``})),kv=()=>Ov.find(e=>e.on)??Dv;function Av(){let e=navigator.getGamepads?.()??[];v_=null,Ov.forEach((t,n)=>{let r=e[n]??null;if(t.down.clear(),t.up.clear(),t.on=!!r,!r){t.x=t.z=0,t.aim=null,t.turbo=!1,t.prev=[],t.dir=``;return}v_??=r;let i=r.buttons.map(e=>e.pressed||e.value>.5);i.forEach((e,n)=>{e&&!t.prev[n]&&t.down.add(n),!e&&t.prev[n]&&t.up.add(n)}),t.prev=i;let a=e=>Math.abs(e)<.25?0:e;t.x=a(r.axes[0]??0)||+!!i[15]-!!i[14],t.z=a(r.axes[1]??0)||+!!i[13]-!!i[12];let o=r.axes[2]??0,s=r.axes[3]??0;t.aim=Math.hypot(o,s)>.45?{x:o,z:s}:null,t.turbo=!!(i[7]||i[5]||i[2]),t.down.size&&(Zm(),document.body.classList.add(`gamepad`));let c=Math.abs(t.x)>.6?t.x>0?`ArrowRight`:`ArrowLeft`:Math.abs(t.z)>.6?t.z>0?`ArrowDown`:`ArrowUp`:``;if(x_.active){c&&c!==t.dir&&Mv.push({code:c,src:`pad${n}`});for(let e of t.down)Ev[e]&&Mv.push({code:Ev[e],src:`pad${n}`})}else t.down.has(9)&&ov.add(`Escape`);t.dir=c})}function jv(e){let t=e.device,n=t===`solo`,r=n?[ym.keys.p1,ym.keys.p2]:t===`kb1`?[ym.keys.p1]:t===`kb2`?[ym.keys.p2]:[],i=n||t===`kb1`,a=n||t===`kb2`,o=n?kv():t.startsWith(`pad`)?Ov[+t.slice(3)]??Dv:Dv,s=e=>r.some(t=>av.has(t[e])),c=e=>r.some(t=>ov.has(t[e])),l=e=>r.some(t=>ov.has(`${t[e]}Up`)),u=(e,t,n,r)=>(a&&av.has(t)||i&&av.has(r)?1:0)-(a&&av.has(e)||i&&av.has(n)?1:0),d={x:u(`ArrowLeft`,`ArrowRight`,`KeyA`,`KeyD`)||o.x,z:u(`ArrowUp`,`ArrowDown`,`KeyW`,`KeyS`)||o.z,turbo:s(`turbo`)||o.turbo||n&&pv.turbo,shootPress:c(`throw`)||o.down.has(0)||n&&$.pressed,shootRelease:l(`throw`)||o.up.has(0)||n&&$.released,pass:c(`dodge`)||o.down.has(1),mega:c(`mega`)||o.down.has(3),order:c(`order`)||o.down.has(4)};if(!fg||(d.aim=o.aim,!n))return d;if(fv.id!==null){let e=fv.x-fv.ox,t=fv.y-fv.oy,n=Math.hypot(e,t);if(n>8){let r=Math.min(1,n/hv)/n;d.x=e*r,d.z=t*r}}d.aim??=Tv();let f=$.swipe,p=e.player;if(f&&Math.hypot(f.x,f.y)>40&&Q.ball.holder!==p&&Sv($.x-f.x,$.y-f.y,Cv)&&Sv($.x,$.y,wv)){let e=wv.x-Cv.x,t=wv.z-Cv.z,n=Math.hypot(e,t)||1;Object.assign(d,{pass:!0,x:e/n,z:t/n})}return d}var Mv=[];function Nv(){if(x_.active)for(let e of Mv.splice(0))x_.active&&x_.key(e.code,e.src);else Mv.length=0,ov.has(`Escape`)&&K_&&!Q.over&&(q_=!0,x_.show(`pause`))}function Pv(){let e=Gg[Math.floor(Math.random()*Gg.length)];nv(Vp(e.members[0],e,iv(e)),!0)}var Fv=[],Iv=new Ur({color:16742938,transparent:!0,blending:2,depthWrite:!1});function Lv(e){let t=new ri(Iv.clone());t.position.copy(e).add(new H((Math.random()-.5)*.6,(Math.random()-.5)*.6,(Math.random()-.5)*.6)),t.scale.setScalar(.9),t.userData.life=.45,gg.add(t),Fv.push(t)}function Rv(e){for(let t=Fv.length-1;t>=0;t--){let n=Fv[t];n.userData.life-=e,n.position.y+=e*3,n.material.opacity=Math.max(0,n.userData.life/.45),n.material.color.setHSL(.05+.08*n.material.opacity,1,.55),n.userData.life<=0&&(gg.remove(n),n.material.dispose(),Fv.splice(t,1))}}var zv=new eo;function Bv(e){zv.update(e);let t=Math.min(zv.getDelta(),1/30),n=x_.name===`initials`;ov.has(`KeyP`)&&!n&&(hg=!hg,xg()),ov.has(`KeyH`)&&!n&&X.toggleDebug(),ov.has(`KeyM`)&&!n&&X.callout(Qm()?`SOUND OFF`:`SOUND ON`,`cool`),ov.has(`KeyF`)&&!n&&__(),Av(),$h(!K_||q_||x_.active?`menu`:fg&&(Q.sudden||Q.clock<10&&!Q.inbound)?`sudden`:`battle`);let r=t;if(D_>0&&(D_-=r,t*=Yl.slowMoScale),O_>0&&(O_-=r,t=0),Nv(),W_&&!q_){let n=new Map;for(let e of I_)n.set(e.player,x_.active?{}:jv(e));for(let[e,r]of U_)n.set(e,r.think(t));if(Q.update(t,n),H_&&(H_.update(t),H_.version!==b_&&(b_=H_.version,X.coach(H_.view)),H_.step.id===`end`&&(ov.has(`Enter`)||ov.has(ym.keys.p1.throw)||kv().down.has(0)||$.pressed)&&H_.skip(),H_.done&&!J_)){J_=!0,X.coach(null);let e=tp();tg(`badge`),x_.show(`graduate`,{feats:e})}if(fg&&!H_)for(let e of I_){let t=e.player,n=t.teammate;!t.out||n.out||n.human||(U_.delete(n),U_.set(t,new cf(t,Q)),t.human=!1,t.seatN=0,n.human=!0,n.seatN=e.n,n.order=null,e.player=n,e.n===1&&(L_=n),X.markHuman(Cg))}if(X.turbo(Cg),fg){X.updateCards(Cg,r,I_.map(e=>e.player),Q.inbound?null:Sg.holder),t_(Q);let e=!!(L_&&Q.canMega(L_));X.megaPrompt(L_,e,z_(I_[0])),i_.classList.toggle(`on`,e),e&&(i_.textContent=L_.megaForm?.pk?`MEGA`:`MAX`);let t=Q.weather?.kind??Q.rules?.sky??``;s_.className!==t&&(s_.className=t);let n={rain:`☂ RAIN`,sun:`☀ HARSH SUN`}[Q.weather?.kind]??(Q_?.mod?Z_(Q_.mod):``);c_.textContent!==n&&(c_.textContent=n)}if(X.clock(Q.quarter,Q.clock,r,!!Q.sudden),((Sg.holder??Sg.shooter??Sg.thrower)?.streak?.fire&&Sg.state!==`loose`||Sg.state===`throw`&&Sg.throwInfo?.power)&&Lv(Sg.pos),Lg.forEach((t,r)=>{let i=I_[r]?.player??null;t.marker.visible=!!i,i&&t.marker.position.set(i.pos.x,i.pos.y+i.height+2.2,i.pos.z);let a=!(!fg||!i||i.out&&!i.field||Sg.holder!==i),o=i?n.get(i):null,s=i?.charge?.steer||(Math.abs(o?.z??0)>.3?Math.sign(o.z):0),c=a?Q.resolveAim(i,i.charge?.aim??o?.aim,null,s):null;if(t.reticle.visible=!!c?.target,t.aimTag.className=`aimtag`,c?.target){let n=c.target;t.reticle.position.set(n.pos.x,.05+r*.01,n.pos.z),t.reticle.scale.setScalar((1+.12*Math.sin(e/90))*Math.max(1,n.radius/1.7)*(r?1.18:1));let a=Nd(i.buffs?.gem?{types:[i.buffs.gem]}:i,n),[o,s]=Mg[a];t.reticle.material.color.setHex(a===`normal`&&r?2783984:o),s&&(t.aimTag.textContent=s,t.aimTag.className=`aimtag on ${a}`,Pg(t.aimTag,n.pos.x,n.pos.y+n.height+1.6+r*1.4,n.pos.z))}if(t.arrow.visible=!!(a&&i.charge),t.arrow.visible){let e=c.target?c.target.pos.x-i.pos.x:c.dir.x,n=c.target?c.target.pos.z-i.pos.z:c.dir.z;t.arrow.position.set(i.pos.x,.06,i.pos.z),t.arrow.rotation.y=-Math.atan2(n,e)}let l=!!(fg&&i&&!i.out&&i.catchT>0),u=!!(fg&&i&&!i.out&&!l&&i.catchCd>0&&Sg.holder!==i);t.stance.visible=!(G_||!l&&!u),t.stance.visible&&(t.stance.position.set(i.pos.x,.07,i.pos.z),t.stance.material.opacity=l?.95:.3,t.stance.material.color.setHex(l?16777215:6975624),t.stance.scale.setScalar(l?1+.25*(i.catchT/G.catchWindow):.5+.5*(i.catchCd/G.catchCooldown)))}),fg){Cg.forEach((e,t)=>{let n=Dg[t],[r,i]=hu(e),a=e.charge?e.charge.t/G.meter.fill:0;n.visible=!(G_||!e.charge||Q.rules?.noTell||!I_.some(t=>t.player.teamIndex!==e.teamIndex)),n.visible&&(n.position.set(e.pos.x,.07,e.pos.z),n.scale.setScalar(.45+Math.min(1,a)*.75),n.material.color.setHex(a>i?15745072:a>=r-.12?8257402:16771402),n.material.opacity=.55+.4*Math.min(1,a))});let e=Sg.holder,t=e&&!Q.inbound&&!e.charge&&!Q.rules?.noHold?Q.holdLeft(e.team):1/0,n=!G_&&!x_.active&&t<1/0,r=n&&I_.some(t=>t.player.teamIndex===e.teamIndex),i=t<=G.holdWarn/2?`last`:t<=G.holdWarn?`warn`:``,a=n?`on ${r?`ours`:`theirs`} ${i}`:``;if(m_=n&&i?1-Math.max(0,t)/G.holdWarn:0,n){let n=String(Math.max(1,Math.ceil(t)));kg.textContent!==n&&(kg.textContent=n,kg.classList.remove(`bump`),kg.offsetWidth,kg.classList.add(`bump`),r&&i&&Th(`tick`)),Og.style.setProperty(`--left`,Math.max(0,t/G.holdLimit).toFixed(3));let o=e.pos.y+e.height+(e.human?4.3:2.3)+.85,s=pg.domElement.getBoundingClientRect(),c=e=>s.left+(e.x+1)/2*s.width,l=c(Ng.set(e.pos.x,o,e.pos.z).project(vg)),u=s.top+(1-Ng.y)/2*s.height,d=Math.abs(c(Ng.set(e.pos.x+1,o,e.pos.z).project(vg))-l),f=jg/2*(r?i===`last`?1.5:i?1.25:1:.9),p=d*1.05+5+f,m=l+p+jg>s.right?-1:1,h=Ag.getBoundingClientRect().bottom+3;r&&i&&u-f*1.9<h&&(a+=` tight`),Og.style.left=`${l+m*p}px`,Og.style.top=`${Math.max(u,h+f)}px`}if(Og.className!==a&&(Og.className=a),L_&&I_.length===1&&document.body.classList.contains(`touch`)){let e=Sg.holder===L_||Sg.holder===L_.teammate,t=fu[L_.held]?.lock??cu[(cu.indexOf(L_.charge?.style)+1)%cu.length],n=L_.charge?su[t].name:e?`PASS`:`DODGE`;a_.textContent!==n&&(a_.textContent=n),a_.classList.toggle(`cool`,!e&&!L_.charge&&(L_.dodgeCd>0||L_.turbo<G.dodge.cost)),o_.classList.toggle(`on`,!L_.teammate.out&&!L_.teammate.human&&!H_)}}for(let e of Cg)e.streak?.fire&&w_.aura(e);if(Q.over&&K_&&!J_){J_=!0,C_(),X.showBug(99,{label:`FINAL`,hold:!0});let e=Q.teams[0].score>Q.teams[1].score,t=Q.teams[+!!e].name.toUpperCase();if(X.battle(`${t} is out of usable POKéMON!`,`${t} blacked out!`),Q_?.gym){let t=jp(Q_.gym);X.battle(`LEADER ${t.name}:`,`"${e?t.lose:t.win}"`)}let n=rv();setTimeout(()=>{K_&&tg(n.gym?.champion||n.gym&&e&&!n.gym.done?`badge`:e||n.ctx===`versus`?`victory`:`defeat`)},1500),setTimeout(()=>{K_&&x_.show(`final`,{teams:Q.teams,players:Cg,won:e,mode:dg,result:n})},2200)}Q.over&&G_&&Pv()}ov.clear(),$.pressed=$.released=!1,$.swipe=null,Lg.forEach((e,t)=>Bg(e,I_[t]?.player??null,r)),X.tickBattle(r),Rv(t),Yu.update(r),Vg.update(t,Sg.pos.x,Yu.uniforms.uExcite.value),T_?.update(Q,e),w_.update(t),Sg.setSkin(Sg.state===`held`?Sg.holder?.buffs?.ball:Sg.state===`throw`?Sg.throwInfo?.ball:null,fg&&Sg.state===`held`&&W_&&!Q.inbound),w_.ballCues(Sg,Sg.holder,0,W_&&!x_.active&&!Q.inbound,Sg.skin?du.kinds[Sg.skin].look:null,m_);let i=fg?At.clamp(Sg.pos.x*.3,-8,8):At.clamp(Sg.pos.x*.9,-31,31);yg+=(i-yg)*Math.min(1,t*4),p_=Math.max(0,p_-t);let a=p_>0&&ym.shake?(Math.random()-.5)*p_*1.5:0;bg+=(Math.max(0,Sg.pos.y-8)*.45-bg)*Math.min(1,t*5),vg.position.set(yg+a,23+bg+a,52),vg.lookAt(yg,2+bg,3),pg.render(gg,vg),requestAnimationFrame(Bv)}requestAnimationFrame(Bv);