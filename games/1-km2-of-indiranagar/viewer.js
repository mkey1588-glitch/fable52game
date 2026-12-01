var rn={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Mn={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},ch=0,Ul=1,hh=2;var $i=1,uh=2,Rs=3,fi=0,on=1,je=2,Jn=0,Xi=1,br=2,Fl=3,Ol=4,fh=5;var Ei=100,dh=101,ph=102,mh=103,gh=104,xh=200,_h=201,vh=202,yh=203,uo=204,fo=205,bh=206,Mh=207,Sh=208,wh=209,Th=210,Ah=211,Eh=212,Ch=213,Rh=214,po=0,mo=1,go=2,qi=3,xo=4,_o=5,vo=6,yo=7,qo=0,Ph=1,Ih=2,Sn=0,Bl=1,zl=2,kl=3,Vl=4,Gl=5,Hl=6,Wl=7;var Xl=300,Li=301,Ji=302,Yo=303,Zo=304,Mr=306,bo=1e3,Xn=1001,Mo=1002,Ie=1003,Dh=1004;var Sr=1005;var be=1006,$o=1007;var Kn=1008;var hn=1009,ql=1010,Yl=1011,Ps=1012,Jo=1013,wn=1014,In=1015,un=1016,Ko=1017,jo=1018,Is=1020,Zl=35902,$l=35899,Jl=1021,Kl=1022,fn=1023,qn=1026,Ni=1027,Qo=1028,ta=1029,Ui=1030,ea=1031;var na=1033,wr=33776,Tr=33777,Ar=33778,Er=33779,ia=35840,sa=35841,ra=35842,oa=35843,aa=36196,la=37492,ca=37496,ha=37488,ua=37489,Cr=37490,fa=37491,da=37808,pa=37809,ma=37810,ga=37811,xa=37812,_a=37813,va=37814,ya=37815,ba=37816,Ma=37817,Sa=37818,wa=37819,Ta=37820,Aa=37821,Ea=36492,Ca=36494,Ra=36495,Pa=36283,Ia=36284,Rr=36285,Da=36286;var qs=2300,So=2301,ho=2302,Sl=2303,wl=2400,Tl=2401,Al=2402;var Lh=3200;var La=0,Nh=1,mi="",nn="srgb",Ys="srgb-linear",Zs="linear",he="srgb";var Wi=7680;var El=519,Uh=512,Fh=513,Oh=514,Na=515,Bh=516,zh=517,Ua=518,kh=519,wo=35044;var jl="300 es",Bn=2e3,_s=2001;function yf(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function bf(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function $s(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Vh(){let i=$s("canvas");return i.style.display="block",i}var Oc={},vs=null;function Js(...i){let t="THREE."+i.shift();vs?vs("log",t,...i):console.log(t,...i)}function Gh(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Zt(...i){i=Gh(i);let t="THREE."+i.shift();if(vs)vs("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function $t(...i){i=Gh(i);let t="THREE."+i.shift();if(vs)vs("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function To(...i){let t=i.join(" ");t in Oc||(Oc[t]=!0,Zt(...i))}function Hh(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var Wh={[po]:mo,[go]:vo,[xo]:yo,[qi]:_o,[mo]:po,[vo]:go,[yo]:xo,[_o]:qi},zn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},Ye=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Bc=1234567,Ws=Math.PI/180,ys=180/Math.PI;function hi(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ye[i&255]+Ye[i>>8&255]+Ye[i>>16&255]+Ye[i>>24&255]+"-"+Ye[t&255]+Ye[t>>8&255]+"-"+Ye[t>>16&15|64]+Ye[t>>24&255]+"-"+Ye[e&63|128]+Ye[e>>8&255]+"-"+Ye[e>>16&255]+Ye[e>>24&255]+Ye[n&255]+Ye[n>>8&255]+Ye[n>>16&255]+Ye[n>>24&255]).toLowerCase()}function se(i,t,e){return Math.max(t,Math.min(e,i))}function Ql(i,t){return(i%t+t)%t}function Mf(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function Sf(i,t,e){return i!==t?(e-i)/(t-i):0}function Xs(i,t,e){return(1-e)*i+e*t}function wf(i,t,e,n){return Xs(i,t,1-Math.exp(-e*n))}function Tf(i,t=1){return t-Math.abs(Ql(i,t*2)-t)}function Af(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function Ef(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Cf(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Rf(i,t){return i+Math.random()*(t-i)}function Pf(i){return i*(.5-Math.random())}function If(i){i!==void 0&&(Bc=i);let t=Bc+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Df(i){return i*Ws}function Lf(i){return i*ys}function Nf(i){return(i&i-1)===0&&i!==0}function Uf(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Ff(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Of(i,t,e,n,s){let r=Math.cos,o=Math.sin,a=r(e/2),l=o(e/2),c=r((t+n)/2),f=o((t+n)/2),h=r((t-n)/2),u=o((t-n)/2),d=r((n-t)/2),p=o((n-t)/2);switch(s){case"XYX":i.set(a*f,l*h,l*u,a*c);break;case"YZY":i.set(l*u,a*f,l*h,a*c);break;case"ZXZ":i.set(l*h,l*u,a*f,a*c);break;case"XZX":i.set(a*f,l*p,l*d,a*c);break;case"YXY":i.set(l*d,a*f,l*p,a*c);break;case"ZYZ":i.set(l*p,l*d,a*f,a*c);break;default:Zt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function On(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function ue(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var tc={DEG2RAD:Ws,RAD2DEG:ys,generateUUID:hi,clamp:se,euclideanModulo:Ql,mapLinear:Mf,inverseLerp:Sf,lerp:Xs,damp:wf,pingpong:Tf,smoothstep:Af,smootherstep:Ef,randInt:Cf,randFloat:Rf,randFloatSpread:Pf,seededRandom:If,degToRad:Df,radToDeg:Lf,isPowerOfTwo:Nf,ceilPowerOfTwo:Uf,floorPowerOfTwo:Ff,setQuaternionFromProperEuler:Of,normalize:ue,denormalize:On},Xt=class i{static{i.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=se(this.x,t.x,e.x),this.y=se(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=se(this.x,t,e),this.y=se(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(se(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(se(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Fe=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],c=n[s+1],f=n[s+2],h=n[s+3],u=r[o+0],d=r[o+1],p=r[o+2],b=r[o+3];if(h!==b||l!==u||c!==d||f!==p){let g=l*u+c*d+f*p+h*b;g<0&&(u=-u,d=-d,p=-p,b=-b,g=-g);let m=1-a;if(g<.9995){let x=Math.acos(g),M=Math.sin(x);m=Math.sin(m*x)/M,a=Math.sin(a*x)/M,l=l*m+u*a,c=c*m+d*a,f=f*m+p*a,h=h*m+b*a}else{l=l*m+u*a,c=c*m+d*a,f=f*m+p*a,h=h*m+b*a;let x=1/Math.sqrt(l*l+c*c+f*f+h*h);l*=x,c*=x,f*=x,h*=x}}t[e]=l,t[e+1]=c,t[e+2]=f,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],f=n[s+3],h=r[o],u=r[o+1],d=r[o+2],p=r[o+3];return t[e]=a*p+f*h+l*d-c*u,t[e+1]=l*p+f*u+c*h-a*d,t[e+2]=c*p+f*d+a*u-l*h,t[e+3]=f*p-a*h-l*u-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),f=a(s/2),h=a(r/2),u=l(n/2),d=l(s/2),p=l(r/2);switch(o){case"XYZ":this._x=u*f*h+c*d*p,this._y=c*d*h-u*f*p,this._z=c*f*p+u*d*h,this._w=c*f*h-u*d*p;break;case"YXZ":this._x=u*f*h+c*d*p,this._y=c*d*h-u*f*p,this._z=c*f*p-u*d*h,this._w=c*f*h+u*d*p;break;case"ZXY":this._x=u*f*h-c*d*p,this._y=c*d*h+u*f*p,this._z=c*f*p+u*d*h,this._w=c*f*h-u*d*p;break;case"ZYX":this._x=u*f*h-c*d*p,this._y=c*d*h+u*f*p,this._z=c*f*p-u*d*h,this._w=c*f*h+u*d*p;break;case"YZX":this._x=u*f*h+c*d*p,this._y=c*d*h+u*f*p,this._z=c*f*p-u*d*h,this._w=c*f*h-u*d*p;break;case"XZY":this._x=u*f*h-c*d*p,this._y=c*d*h-u*f*p,this._z=c*f*p+u*d*h,this._w=c*f*h+u*d*p;break;default:Zt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],f=e[6],h=e[10],u=n+a+h;if(u>0){let d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(f-l)*d,this._y=(r-c)*d,this._z=(o-s)*d}else if(n>a&&n>h){let d=2*Math.sqrt(1+n-a-h);this._w=(f-l)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+c)/d}else if(a>h){let d=2*Math.sqrt(1+a-n-h);this._w=(r-c)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(l+f)/d}else{let d=2*Math.sqrt(1+h-n-a);this._w=(o-s)/d,this._x=(r+c)/d,this._y=(l+f)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(se(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,f=e._w;return this._x=n*f+o*a+s*c-r*l,this._y=s*f+o*l+r*a-n*c,this._z=r*f+o*c+n*l-s*a,this._w=o*f-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let l=1-e;if(a<.9995){let c=Math.acos(a),f=Math.sin(c);l=Math.sin(l*c)/f,e=Math.sin(e*c)/f,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},V=class i{static{i.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(zc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(zc.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*n),f=2*(a*e-r*s),h=2*(r*n-o*e);return this.x=e+l*c+o*h-a*f,this.y=n+l*f+a*c-r*h,this.z=s+l*h+r*f-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=se(this.x,t.x,e.x),this.y=se(this.y,t.y,e.y),this.z=se(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=se(this.x,t,e),this.y=se(this.y,t,e),this.z=se(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(se(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return el.copy(this).projectOnVector(t),this.sub(el)}reflect(t){return this.sub(el.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(se(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},el=new V,zc=new Fe,jt=class i{static{i.prototype.isMatrix3=!0}constructor(t,e,n,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c)}set(t,e,n,s,r,o,a,l,c){let f=this.elements;return f[0]=t,f[1]=s,f[2]=a,f[3]=e,f[4]=r,f[5]=l,f[6]=n,f[7]=o,f[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],f=n[4],h=n[7],u=n[2],d=n[5],p=n[8],b=s[0],g=s[3],m=s[6],x=s[1],M=s[4],S=s[7],E=s[2],T=s[5],D=s[8];return r[0]=o*b+a*x+l*E,r[3]=o*g+a*M+l*T,r[6]=o*m+a*S+l*D,r[1]=c*b+f*x+h*E,r[4]=c*g+f*M+h*T,r[7]=c*m+f*S+h*D,r[2]=u*b+d*x+p*E,r[5]=u*g+d*M+p*T,r[8]=u*m+d*S+p*D,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],f=t[8];return e*o*f-e*a*c-n*r*f+n*a*l+s*r*c-s*o*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],f=t[8],h=f*o-a*c,u=a*l-f*r,d=c*r-o*l,p=e*h+n*u+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let b=1/p;return t[0]=h*b,t[1]=(s*c-f*n)*b,t[2]=(a*n-s*o)*b,t[3]=u*b,t[4]=(f*e-s*l)*b,t[5]=(s*r-a*e)*b,t[6]=d*b,t[7]=(n*l-c*e)*b,t[8]=(o*e-n*r)*b,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(nl.makeScale(t,e)),this}rotate(t){return this.premultiply(nl.makeRotation(-t)),this}translate(t,e){return this.premultiply(nl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},nl=new jt,kc=new jt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Vc=new jt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Bf(){let i={enabled:!0,workingColorSpace:Ys,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===he&&(s.r=ui(s.r),s.g=ui(s.g),s.b=ui(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===he&&(s.r=xs(s.r),s.g=xs(s.g),s.b=xs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===mi?Zs:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return To("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return To("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ys]:{primaries:t,whitePoint:n,transfer:Zs,toXYZ:kc,fromXYZ:Vc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:nn},outputColorSpaceConfig:{drawingBufferColorSpace:nn}},[nn]:{primaries:t,whitePoint:n,transfer:he,toXYZ:kc,fromXYZ:Vc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:nn}}}),i}var oe=Bf();function ui(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function xs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var ss,Ao=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{ss===void 0&&(ss=$s("canvas")),ss.width=t.width,ss.height=t.height;let s=ss.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=ss}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=$s("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=ui(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(ui(e[n]/255)*255):e[n]=ui(e[n]);return{data:e,width:t.width,height:t.height}}else return Zt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},zf=0,bs=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:zf++}),this.uuid=hi(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(il(s[o].image)):r.push(il(s[o]))}else r=il(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function il(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Ao.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Zt("Texture: Unable to serialize Texture."),{})}var kf=0,sl=new V,sn=class i extends zn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Xn,s=Xn,r=be,o=Kn,a=fn,l=hn,c=i.DEFAULT_ANISOTROPY,f=mi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:kf++}),this.uuid=hi(),this.name="",this.source=new bs(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Xt(0,0),this.repeat=new Xt(1,1),this.center=new Xt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new jt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(sl).x}get height(){return this.source.getSize(sl).y}get depth(){return this.source.getSize(sl).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Zt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Zt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Xl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case bo:t.x=t.x-Math.floor(t.x);break;case Xn:t.x=t.x<0?0:1;break;case Mo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case bo:t.y=t.y-Math.floor(t.y);break;case Xn:t.y=t.y<0?0:1;break;case Mo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};sn.DEFAULT_IMAGE=null;sn.DEFAULT_MAPPING=Xl;sn.DEFAULT_ANISOTROPY=1;var Ae=class i{static{i.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],f=l[4],h=l[8],u=l[1],d=l[5],p=l[9],b=l[2],g=l[6],m=l[10];if(Math.abs(f-u)<.01&&Math.abs(h-b)<.01&&Math.abs(p-g)<.01){if(Math.abs(f+u)<.1&&Math.abs(h+b)<.1&&Math.abs(p+g)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let M=(c+1)/2,S=(d+1)/2,E=(m+1)/2,T=(f+u)/4,D=(h+b)/4,_=(p+g)/4;return M>S&&M>E?M<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(M),s=T/n,r=D/n):S>E?S<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(S),n=T/s,r=_/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=D/r,s=_/r),this.set(n,s,r,e),this}let x=Math.sqrt((g-p)*(g-p)+(h-b)*(h-b)+(u-f)*(u-f));return Math.abs(x)<.001&&(x=1),this.x=(g-p)/x,this.y=(h-b)/x,this.z=(u-f)/x,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=se(this.x,t.x,e.x),this.y=se(this.y,t.y,e.y),this.z=se(this.z,t.z,e.z),this.w=se(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=se(this.x,t,e),this.y=se(this.y,t,e),this.z=se(this.z,t,e),this.w=se(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(se(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Eo=class extends zn{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:be,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Ae(0,0,t,e),this.scissorTest=!1,this.viewport=new Ae(0,0,t,e),this.textures=[];let s={width:t,height:e,depth:n.depth},r=new sn(s),o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){let e={minFilter:be,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new bs(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this.multiview=t.multiview,this}dispose(){this.dispatchEvent({type:"dispose"})}},We=class extends Eo{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Ks=class extends sn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ie,this.minFilter=Ie,this.wrapR=Xn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Co=class extends sn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ie,this.minFilter=Ie,this.wrapR=Xn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var re=class i{static{i.prototype.isMatrix4=!0}constructor(t,e,n,s,r,o,a,l,c,f,h,u,d,p,b,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c,f,h,u,d,p,b,g)}set(t,e,n,s,r,o,a,l,c,f,h,u,d,p,b,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=s,m[1]=r,m[5]=o,m[9]=a,m[13]=l,m[2]=c,m[6]=f,m[10]=h,m[14]=u,m[3]=d,m[7]=p,m[11]=b,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinant()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinant()===0)return this.identity();let e=this.elements,n=t.elements,s=1/rs.setFromMatrixColumn(t,0).length(),r=1/rs.setFromMatrixColumn(t,1).length(),o=1/rs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),f=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){let u=o*f,d=o*h,p=a*f,b=a*h;e[0]=l*f,e[4]=-l*h,e[8]=c,e[1]=d+p*c,e[5]=u-b*c,e[9]=-a*l,e[2]=b-u*c,e[6]=p+d*c,e[10]=o*l}else if(t.order==="YXZ"){let u=l*f,d=l*h,p=c*f,b=c*h;e[0]=u+b*a,e[4]=p*a-d,e[8]=o*c,e[1]=o*h,e[5]=o*f,e[9]=-a,e[2]=d*a-p,e[6]=b+u*a,e[10]=o*l}else if(t.order==="ZXY"){let u=l*f,d=l*h,p=c*f,b=c*h;e[0]=u-b*a,e[4]=-o*h,e[8]=p+d*a,e[1]=d+p*a,e[5]=o*f,e[9]=b-u*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let u=o*f,d=o*h,p=a*f,b=a*h;e[0]=l*f,e[4]=p*c-d,e[8]=u*c+b,e[1]=l*h,e[5]=b*c+u,e[9]=d*c-p,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let u=o*l,d=o*c,p=a*l,b=a*c;e[0]=l*f,e[4]=b-u*h,e[8]=p*h+d,e[1]=h,e[5]=o*f,e[9]=-a*f,e[2]=-c*f,e[6]=d*h+p,e[10]=u-b*h}else if(t.order==="XZY"){let u=o*l,d=o*c,p=a*l,b=a*c;e[0]=l*f,e[4]=-h,e[8]=c*f,e[1]=u*h+b,e[5]=o*f,e[9]=d*h-p,e[2]=p*h-d,e[6]=a*f,e[10]=b*h+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Vf,t,Gf)}lookAt(t,e,n){let s=this.elements;return vn.subVectors(t,e),vn.lengthSq()===0&&(vn.z=1),vn.normalize(),yi.crossVectors(n,vn),yi.lengthSq()===0&&(Math.abs(n.z)===1?vn.x+=1e-4:vn.z+=1e-4,vn.normalize(),yi.crossVectors(n,vn)),yi.normalize(),Vr.crossVectors(vn,yi),s[0]=yi.x,s[4]=Vr.x,s[8]=vn.x,s[1]=yi.y,s[5]=Vr.y,s[9]=vn.y,s[2]=yi.z,s[6]=Vr.z,s[10]=vn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],f=n[1],h=n[5],u=n[9],d=n[13],p=n[2],b=n[6],g=n[10],m=n[14],x=n[3],M=n[7],S=n[11],E=n[15],T=s[0],D=s[4],_=s[8],v=s[12],w=s[1],A=s[5],P=s[9],U=s[13],B=s[2],N=s[6],F=s[10],O=s[14],L=s[3],G=s[7],H=s[11],nt=s[15];return r[0]=o*T+a*w+l*B+c*L,r[4]=o*D+a*A+l*N+c*G,r[8]=o*_+a*P+l*F+c*H,r[12]=o*v+a*U+l*O+c*nt,r[1]=f*T+h*w+u*B+d*L,r[5]=f*D+h*A+u*N+d*G,r[9]=f*_+h*P+u*F+d*H,r[13]=f*v+h*U+u*O+d*nt,r[2]=p*T+b*w+g*B+m*L,r[6]=p*D+b*A+g*N+m*G,r[10]=p*_+b*P+g*F+m*H,r[14]=p*v+b*U+g*O+m*nt,r[3]=x*T+M*w+S*B+E*L,r[7]=x*D+M*A+S*N+E*G,r[11]=x*_+M*P+S*F+E*H,r[15]=x*v+M*U+S*O+E*nt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],f=t[2],h=t[6],u=t[10],d=t[14],p=t[3],b=t[7],g=t[11],m=t[15],x=l*d-c*u,M=a*d-c*h,S=a*u-l*h,E=o*d-c*f,T=o*u-l*f,D=o*h-a*f;return e*(b*x-g*M+m*S)-n*(p*x-g*E+m*T)+s*(p*M-b*E+m*D)-r*(p*S-b*T+g*D)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],f=t[8],h=t[9],u=t[10],d=t[11],p=t[12],b=t[13],g=t[14],m=t[15],x=e*a-n*o,M=e*l-s*o,S=e*c-r*o,E=n*l-s*a,T=n*c-r*a,D=s*c-r*l,_=f*b-h*p,v=f*g-u*p,w=f*m-d*p,A=h*g-u*b,P=h*m-d*b,U=u*m-d*g,B=x*U-M*P+S*A+E*w-T*v+D*_;if(B===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let N=1/B;return t[0]=(a*U-l*P+c*A)*N,t[1]=(s*P-n*U-r*A)*N,t[2]=(b*D-g*T+m*E)*N,t[3]=(u*T-h*D-d*E)*N,t[4]=(l*w-o*U-c*v)*N,t[5]=(e*U-s*w+r*v)*N,t[6]=(g*S-p*D-m*M)*N,t[7]=(f*D-u*S+d*M)*N,t[8]=(o*P-a*w+c*_)*N,t[9]=(n*w-e*P-r*_)*N,t[10]=(p*T-b*S+m*x)*N,t[11]=(h*S-f*T-d*x)*N,t[12]=(a*v-o*A-l*_)*N,t[13]=(e*A-n*v+s*_)*N,t[14]=(b*M-p*E-g*x)*N,t[15]=(f*E-h*M+u*x)*N,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,f=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,f*a+n,f*l-s*o,0,c*l-s*a,f*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,f=o+o,h=a+a,u=r*c,d=r*f,p=r*h,b=o*f,g=o*h,m=a*h,x=l*c,M=l*f,S=l*h,E=n.x,T=n.y,D=n.z;return s[0]=(1-(b+m))*E,s[1]=(d+S)*E,s[2]=(p-M)*E,s[3]=0,s[4]=(d-S)*T,s[5]=(1-(u+m))*T,s[6]=(g+x)*T,s[7]=0,s[8]=(p+M)*D,s[9]=(g-x)*D,s[10]=(1-(u+b))*D,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinant();if(r===0)return n.set(1,1,1),e.identity(),this;let o=rs.set(s[0],s[1],s[2]).length(),a=rs.set(s[4],s[5],s[6]).length(),l=rs.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Nn.copy(this);let c=1/o,f=1/a,h=1/l;return Nn.elements[0]*=c,Nn.elements[1]*=c,Nn.elements[2]*=c,Nn.elements[4]*=f,Nn.elements[5]*=f,Nn.elements[6]*=f,Nn.elements[8]*=h,Nn.elements[9]*=h,Nn.elements[10]*=h,e.setFromRotationMatrix(Nn),n.x=o,n.y=a,n.z=l,this}makePerspective(t,e,n,s,r,o,a=Bn,l=!1){let c=this.elements,f=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),d=(n+s)/(n-s),p,b;if(l)p=r/(o-r),b=o*r/(o-r);else if(a===Bn)p=-(o+r)/(o-r),b=-2*o*r/(o-r);else if(a===_s)p=-o/(o-r),b=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=f,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=b,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Bn,l=!1){let c=this.elements,f=2/(e-t),h=2/(n-s),u=-(e+t)/(e-t),d=-(n+s)/(n-s),p,b;if(l)p=1/(o-r),b=o/(o-r);else if(a===Bn)p=-2/(o-r),b=-(o+r)/(o-r);else if(a===_s)p=-1/(o-r),b=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=f,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=h,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=b,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},rs=new V,Nn=new re,Vf=new V(0,0,0),Gf=new V(1,1,1),yi=new V,Vr=new V,vn=new V,Gc=new re,Hc=new Fe,di=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],f=s[9],h=s[2],u=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(se(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-f,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-se(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(se(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-se(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(se(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-f,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-se(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-f,d),this._y=0);break;default:Zt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Gc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Gc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Hc.setFromEuler(this),this.setFromQuaternion(Hc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};di.DEFAULT_ORDER="XYZ";var js=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Hf=0,Wc=new V,os=new Fe,si=new re,Gr=new V,Os=new V,Wf=new V,Xf=new Fe,Xc=new V(1,0,0),qc=new V(0,1,0),Yc=new V(0,0,1),Zc={type:"added"},qf={type:"removed"},as={type:"childadded",child:null},rl={type:"childremoved",child:null},Je=class i extends zn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Hf++}),this.uuid=hi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new V,e=new di,n=new Fe,s=new V(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new re},normalMatrix:{value:new jt}}),this.matrix=new re,this.matrixWorld=new re,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new js,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return os.setFromAxisAngle(t,e),this.quaternion.multiply(os),this}rotateOnWorldAxis(t,e){return os.setFromAxisAngle(t,e),this.quaternion.premultiply(os),this}rotateX(t){return this.rotateOnAxis(Xc,t)}rotateY(t){return this.rotateOnAxis(qc,t)}rotateZ(t){return this.rotateOnAxis(Yc,t)}translateOnAxis(t,e){return Wc.copy(t).applyQuaternion(this.quaternion),this.position.add(Wc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Xc,t)}translateY(t){return this.translateOnAxis(qc,t)}translateZ(t){return this.translateOnAxis(Yc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(si.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Gr.copy(t):Gr.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Os.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?si.lookAt(Os,Gr,this.up):si.lookAt(Gr,Os,this.up),this.quaternion.setFromRotationMatrix(si),s&&(si.extractRotation(s.matrixWorld),os.setFromRotationMatrix(si),this.quaternion.premultiply(os.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?($t("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Zc),as.child=t,this.dispatchEvent(as),as.child=null):$t("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(qf),rl.child=t,this.dispatchEvent(rl),rl.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),si.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),si.multiply(t.parent.matrixWorld)),t.applyMatrix4(si),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Zc),as.child=t,this.dispatchEvent(as),as.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Os,t,Wf),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Os,Xf,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),this.static!==!1&&(s.static=this.static),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,f=l.length;c<f;c++){let h=l[c];r(t.shapes,h)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),f=o(t.images),h=o(t.shapes),u=o(t.skeletons),d=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),f.length>0&&(n.images=f),h.length>0&&(n.shapes=h),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=s,n;function o(a){let l=[];for(let c in a){let f=a[c];delete f.metadata,l.push(f)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};Je.DEFAULT_UP=new V(0,1,0);Je.DEFAULT_MATRIX_AUTO_UPDATE=!0;Je.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ci=class extends Je{constructor(){super(),this.isGroup=!0,this.type="Group"}},Yf={type:"move"},Ms=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ci,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ci,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ci,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let b of t.hand.values()){let g=e.getJointPose(b,n),m=this._getHandJoint(c,b);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let f=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],u=f.position.distanceTo(h.position),d=.02,p=.005;c.inputState.pinching&&u>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Yf)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new ci;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Xh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},bi={h:0,s:0,l:0},Hr={h:0,s:0,l:0};function ol(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Bt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=nn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,oe.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=oe.workingColorSpace){return this.r=t,this.g=e,this.b=n,oe.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=oe.workingColorSpace){if(t=Ql(t,1),e=se(e,0,1),n=se(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=ol(o,r,t+1/3),this.g=ol(o,r,t),this.b=ol(o,r,t-1/3)}return oe.colorSpaceToWorking(this,s),this}setStyle(t,e=nn){function n(r){r!==void 0&&parseFloat(r)<1&&Zt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Zt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);Zt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=nn){let n=Xh[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Zt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ui(t.r),this.g=ui(t.g),this.b=ui(t.b),this}copyLinearToSRGB(t){return this.r=xs(t.r),this.g=xs(t.g),this.b=xs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=nn){return oe.workingToColorSpace(Ze.copy(this),t),Math.round(se(Ze.r*255,0,255))*65536+Math.round(se(Ze.g*255,0,255))*256+Math.round(se(Ze.b*255,0,255))}getHexString(t=nn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=oe.workingColorSpace){oe.workingToColorSpace(Ze.copy(this),e);let n=Ze.r,s=Ze.g,r=Ze.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,f=(a+o)/2;if(a===o)l=0,c=0;else{let h=o-a;switch(c=f<=.5?h/(o+a):h/(2-o-a),o){case n:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-n)/h+2;break;case r:l=(n-s)/h+4;break}l/=6}return t.h=l,t.s=c,t.l=f,t}getRGB(t,e=oe.workingColorSpace){return oe.workingToColorSpace(Ze.copy(this),e),t.r=Ze.r,t.g=Ze.g,t.b=Ze.b,t}getStyle(t=nn){oe.workingToColorSpace(Ze.copy(this),t);let e=Ze.r,n=Ze.g,s=Ze.b;return t!==nn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(bi),this.setHSL(bi.h+t,bi.s+e,bi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(bi),t.getHSL(Hr);let n=Xs(bi.h,Hr.h,e),s=Xs(bi.s,Hr.s,e),r=Xs(bi.l,Hr.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ze=new Bt;Bt.NAMES=Xh;var Qs=class i{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Bt(t),this.density=e}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var tr=class extends Je{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new di,this.environmentIntensity=1,this.environmentRotation=new di,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}},Un=new V,ri=new V,al=new V,oi=new V,ls=new V,cs=new V,$c=new V,ll=new V,cl=new V,hl=new V,ul=new Ae,fl=new Ae,dl=new Ae,Ai=class i{constructor(t=new V,e=new V,n=new V){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Un.subVectors(t,e),s.cross(Un);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Un.subVectors(s,e),ri.subVectors(n,e),al.subVectors(t,e);let o=Un.dot(Un),a=Un.dot(ri),l=Un.dot(al),c=ri.dot(ri),f=ri.dot(al),h=o*c-a*a;if(h===0)return r.set(0,0,0),null;let u=1/h,d=(c*l-a*f)*u,p=(o*f-a*l)*u;return r.set(1-d-p,p,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,oi)===null?!1:oi.x>=0&&oi.y>=0&&oi.x+oi.y<=1}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,oi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,oi.x),l.addScaledVector(o,oi.y),l.addScaledVector(a,oi.z),l)}static getInterpolatedAttribute(t,e,n,s,r,o){return ul.setScalar(0),fl.setScalar(0),dl.setScalar(0),ul.fromBufferAttribute(t,e),fl.fromBufferAttribute(t,n),dl.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(ul,r.x),o.addScaledVector(fl,r.y),o.addScaledVector(dl,r.z),o}static isFrontFacing(t,e,n,s){return Un.subVectors(n,e),ri.subVectors(t,e),Un.cross(ri).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Un.subVectors(this.c,this.b),ri.subVectors(this.a,this.b),Un.cross(ri).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;ls.subVectors(s,n),cs.subVectors(r,n),ll.subVectors(t,n);let l=ls.dot(ll),c=cs.dot(ll);if(l<=0&&c<=0)return e.copy(n);cl.subVectors(t,s);let f=ls.dot(cl),h=cs.dot(cl);if(f>=0&&h<=f)return e.copy(s);let u=l*h-f*c;if(u<=0&&l>=0&&f<=0)return o=l/(l-f),e.copy(n).addScaledVector(ls,o);hl.subVectors(t,r);let d=ls.dot(hl),p=cs.dot(hl);if(p>=0&&d<=p)return e.copy(r);let b=d*c-l*p;if(b<=0&&c>=0&&p<=0)return a=c/(c-p),e.copy(n).addScaledVector(cs,a);let g=f*p-d*h;if(g<=0&&h-f>=0&&d-p>=0)return $c.subVectors(r,s),a=(h-f)/(h-f+(d-p)),e.copy(s).addScaledVector($c,a);let m=1/(g+b+u);return o=b*m,a=u*m,e.copy(n).addScaledVector(ls,o).addScaledVector(cs,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Yn=class{constructor(t=new V(1/0,1/0,1/0),e=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Fn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Fn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Fn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Fn):Fn.fromBufferAttribute(r,o),Fn.applyMatrix4(t.matrixWorld),this.expandByPoint(Fn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Wr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Wr.copy(n.boundingBox)),Wr.applyMatrix4(t.matrixWorld),this.union(Wr)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Fn),Fn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Bs),Xr.subVectors(this.max,Bs),hs.subVectors(t.a,Bs),us.subVectors(t.b,Bs),fs.subVectors(t.c,Bs),Mi.subVectors(us,hs),Si.subVectors(fs,us),ki.subVectors(hs,fs);let e=[0,-Mi.z,Mi.y,0,-Si.z,Si.y,0,-ki.z,ki.y,Mi.z,0,-Mi.x,Si.z,0,-Si.x,ki.z,0,-ki.x,-Mi.y,Mi.x,0,-Si.y,Si.x,0,-ki.y,ki.x,0];return!pl(e,hs,us,fs,Xr)||(e=[1,0,0,0,1,0,0,0,1],!pl(e,hs,us,fs,Xr))?!1:(qr.crossVectors(Mi,Si),e=[qr.x,qr.y,qr.z],pl(e,hs,us,fs,Xr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Fn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Fn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ai[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ai[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ai[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ai[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ai[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ai[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ai[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ai[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ai),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},ai=[new V,new V,new V,new V,new V,new V,new V,new V],Fn=new V,Wr=new Yn,hs=new V,us=new V,fs=new V,Mi=new V,Si=new V,ki=new V,Bs=new V,Xr=new V,qr=new V,Vi=new V;function pl(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Vi.fromArray(i,r);let a=s.x*Math.abs(Vi.x)+s.y*Math.abs(Vi.y)+s.z*Math.abs(Vi.z),l=t.dot(Vi),c=e.dot(Vi),f=n.dot(Vi);if(Math.max(-Math.max(l,c,f),Math.min(l,c,f))>a)return!1}return!0}var Pe=new V,Yr=new Xt,Zf=0,Ue=class extends zn{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Zf++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=wo,this.updateRanges=[],this.gpuType=In,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Yr.fromBufferAttribute(this,e),Yr.applyMatrix3(t),this.setXY(e,Yr.x,Yr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Pe.fromBufferAttribute(this,e),Pe.applyMatrix3(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Pe.fromBufferAttribute(this,e),Pe.applyMatrix4(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Pe.fromBufferAttribute(this,e),Pe.applyNormalMatrix(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Pe.fromBufferAttribute(this,e),Pe.transformDirection(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=On(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ue(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=On(e,this.array)),e}setX(t,e){return this.normalized&&(e=ue(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=On(e,this.array)),e}setY(t,e){return this.normalized&&(e=ue(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=On(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ue(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=On(e,this.array)),e}setW(t,e){return this.normalized&&(e=ue(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=ue(e,this.array),n=ue(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=ue(e,this.array),n=ue(n,this.array),s=ue(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=ue(e,this.array),n=ue(n,this.array),s=ue(s,this.array),r=ue(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==wo&&(t.usage=this.usage),t}dispose(){this.dispatchEvent({type:"dispose"})}};var er=class extends Ue{constructor(t,e,n){super(new Uint8Array(t),e,n)}};var nr=class extends Ue{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var ir=class extends Ue{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ee=class extends Ue{constructor(t,e,n){super(new Float32Array(t),e,n)}},$f=new Yn,zs=new V,ml=new V,Ci=class{constructor(t=new V,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):$f.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;zs.subVectors(t,this.center);let e=zs.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(zs,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ml.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(zs.copy(t.center).add(ml)),this.expandByPoint(zs.copy(t.center).sub(ml))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Jf=0,Rn=new re,gl=new Je,ds=new V,yn=new Yn,ks=new Yn,Ge=new V,Me=class i extends zn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Jf++}),this.uuid=hi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(yf(t)?ir:nr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new jt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Rn.makeRotationFromQuaternion(t),this.applyMatrix4(Rn),this}rotateX(t){return Rn.makeRotationX(t),this.applyMatrix4(Rn),this}rotateY(t){return Rn.makeRotationY(t),this.applyMatrix4(Rn),this}rotateZ(t){return Rn.makeRotationZ(t),this.applyMatrix4(Rn),this}translate(t,e,n){return Rn.makeTranslation(t,e,n),this.applyMatrix4(Rn),this}scale(t,e,n){return Rn.makeScale(t,e,n),this.applyMatrix4(Rn),this}lookAt(t){return gl.lookAt(t),gl.updateMatrix(),this.applyMatrix4(gl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ds).negate(),this.translate(ds.x,ds.y,ds.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ee(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Zt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Yn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){$t("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];yn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ge.addVectors(this.boundingBox.min,yn.min),this.boundingBox.expandByPoint(Ge),Ge.addVectors(this.boundingBox.max,yn.max),this.boundingBox.expandByPoint(Ge)):(this.boundingBox.expandByPoint(yn.min),this.boundingBox.expandByPoint(yn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&$t('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ci);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){$t("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new V,1/0);return}if(t){let n=this.boundingSphere.center;if(yn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];ks.setFromBufferAttribute(a),this.morphTargetsRelative?(Ge.addVectors(yn.min,ks.min),yn.expandByPoint(Ge),Ge.addVectors(yn.max,ks.max),yn.expandByPoint(Ge)):(yn.expandByPoint(ks.min),yn.expandByPoint(ks.max))}yn.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)Ge.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Ge));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,f=a.count;c<f;c++)Ge.fromBufferAttribute(a,c),l&&(ds.fromBufferAttribute(t,c),Ge.add(ds)),s=Math.max(s,n.distanceToSquared(Ge))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&$t('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){$t("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ue(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let _=0;_<n.count;_++)a[_]=new V,l[_]=new V;let c=new V,f=new V,h=new V,u=new Xt,d=new Xt,p=new Xt,b=new V,g=new V;function m(_,v,w){c.fromBufferAttribute(n,_),f.fromBufferAttribute(n,v),h.fromBufferAttribute(n,w),u.fromBufferAttribute(r,_),d.fromBufferAttribute(r,v),p.fromBufferAttribute(r,w),f.sub(c),h.sub(c),d.sub(u),p.sub(u);let A=1/(d.x*p.y-p.x*d.y);isFinite(A)&&(b.copy(f).multiplyScalar(p.y).addScaledVector(h,-d.y).multiplyScalar(A),g.copy(h).multiplyScalar(d.x).addScaledVector(f,-p.x).multiplyScalar(A),a[_].add(b),a[v].add(b),a[w].add(b),l[_].add(g),l[v].add(g),l[w].add(g))}let x=this.groups;x.length===0&&(x=[{start:0,count:t.count}]);for(let _=0,v=x.length;_<v;++_){let w=x[_],A=w.start,P=w.count;for(let U=A,B=A+P;U<B;U+=3)m(t.getX(U+0),t.getX(U+1),t.getX(U+2))}let M=new V,S=new V,E=new V,T=new V;function D(_){E.fromBufferAttribute(s,_),T.copy(E);let v=a[_];M.copy(v),M.sub(E.multiplyScalar(E.dot(v))).normalize(),S.crossVectors(T,v);let A=S.dot(l[_])<0?-1:1;o.setXYZW(_,M.x,M.y,M.z,A)}for(let _=0,v=x.length;_<v;++_){let w=x[_],A=w.start,P=w.count;for(let U=A,B=A+P;U<B;U+=3)D(t.getX(U+0)),D(t.getX(U+1)),D(t.getX(U+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ue(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);let s=new V,r=new V,o=new V,a=new V,l=new V,c=new V,f=new V,h=new V;if(t)for(let u=0,d=t.count;u<d;u+=3){let p=t.getX(u+0),b=t.getX(u+1),g=t.getX(u+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,b),o.fromBufferAttribute(e,g),f.subVectors(o,r),h.subVectors(s,r),f.cross(h),a.fromBufferAttribute(n,p),l.fromBufferAttribute(n,b),c.fromBufferAttribute(n,g),a.add(f),l.add(f),c.add(f),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(b,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let u=0,d=e.count;u<d;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),o.fromBufferAttribute(e,u+2),f.subVectors(o,r),h.subVectors(s,r),f.cross(h),n.setXYZ(u+0,f.x,f.y,f.z),n.setXYZ(u+1,f.x,f.y,f.z),n.setXYZ(u+2,f.x,f.y,f.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ge.fromBufferAttribute(t,e),Ge.normalize(),t.setXYZ(e,Ge.x,Ge.y,Ge.z)}toNonIndexed(){function t(a,l){let c=a.array,f=a.itemSize,h=a.normalized,u=new c.constructor(l.length*f),d=0,p=0;for(let b=0,g=l.length;b<g;b++){a.isInterleavedBufferAttribute?d=l[b]*a.data.stride+a.offset:d=l[b]*f;for(let m=0;m<f;m++)u[p++]=c[d++]}return new Ue(u,f,h)}if(this.index===null)return Zt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=t(l,n);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let f=0,h=c.length;f<h;f++){let u=c[f],d=t(u,n);l.push(d)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],f=[];for(let h=0,u=c.length;h<u;h++){let d=c[h];f.push(d.toJSON(t.data))}f.length>0&&(s[l]=f,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let f=s[c];this.setAttribute(c,f.clone(e))}let r=t.morphAttributes;for(let c in r){let f=[],h=r[c];for(let u=0,d=h.length;u<d;u++)f.push(h[u].clone(e));this.morphAttributes[c]=f}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,f=o.length;c<f;c++){let h=o[c];this.addGroup(h.start,h.count,h.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},sr=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=wo,this.updateRanges=[],this.version=0,this.uuid=hi()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=hi()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=hi()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},en=new V,Ss=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)en.fromBufferAttribute(this,e),en.applyMatrix4(t),this.setXYZ(e,en.x,en.y,en.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)en.fromBufferAttribute(this,e),en.applyNormalMatrix(t),this.setXYZ(e,en.x,en.y,en.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)en.fromBufferAttribute(this,e),en.transformDirection(t),this.setXYZ(e,en.x,en.y,en.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=On(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ue(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=ue(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ue(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ue(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ue(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=On(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=On(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=On(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=On(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=ue(e,this.array),n=ue(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=ue(e,this.array),n=ue(n,this.array),s=ue(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=ue(e,this.array),n=ue(n,this.array),s=ue(s,this.array),r=ue(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){Js("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new Ue(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Js("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Kf=0,Ri=class extends zn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Kf++}),this.uuid=hi(),this.name="",this.type="Material",this.blending=Xi,this.side=fi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=uo,this.blendDst=fo,this.blendEquation=Ei,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Bt(0,0,0),this.blendAlpha=0,this.depthFunc=qi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=El,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Wi,this.stencilZFail=Wi,this.stencilZPass=Wi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Zt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Zt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Xi&&(n.blending=this.blending),this.side!==fi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==uo&&(n.blendSrc=this.blendSrc),this.blendDst!==fo&&(n.blendDst=this.blendDst),this.blendEquation!==Ei&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==qi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==El&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Wi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Wi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Wi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.allowOverride===!1&&(n.allowOverride=!1),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var li=new V,xl=new V,Zr=new V,wi=new V,_l=new V,$r=new V,vl=new V,ws=class{constructor(t=new V,e=new V(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,li)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=li.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(li.copy(this.origin).addScaledVector(this.direction,e),li.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){xl.copy(t).add(e).multiplyScalar(.5),Zr.copy(e).sub(t).normalize(),wi.copy(this.origin).sub(xl);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Zr),a=wi.dot(this.direction),l=-wi.dot(Zr),c=wi.lengthSq(),f=Math.abs(1-o*o),h,u,d,p;if(f>0)if(h=o*l-a,u=o*a-l,p=r*f,h>=0)if(u>=-p)if(u<=p){let b=1/f;h*=b,u*=b,d=h*(h+o*u+2*a)+u*(o*h+u+2*l)+c}else u=r,h=Math.max(0,-(o*u+a)),d=-h*h+u*(u+2*l)+c;else u=-r,h=Math.max(0,-(o*u+a)),d=-h*h+u*(u+2*l)+c;else u<=-p?(h=Math.max(0,-(-o*r+a)),u=h>0?-r:Math.min(Math.max(-r,-l),r),d=-h*h+u*(u+2*l)+c):u<=p?(h=0,u=Math.min(Math.max(-r,-l),r),d=u*(u+2*l)+c):(h=Math.max(0,-(o*r+a)),u=h>0?r:Math.min(Math.max(-r,-l),r),d=-h*h+u*(u+2*l)+c);else u=o>0?-r:r,h=Math.max(0,-(o*u+a)),d=-h*h+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(xl).addScaledVector(Zr,u),d}intersectSphere(t,e){li.subVectors(t.center,this.origin);let n=li.dot(this.direction),s=li.dot(li)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l,c=1/this.direction.x,f=1/this.direction.y,h=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,s=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,s=(t.min.x-u.x)*c),f>=0?(r=(t.min.y-u.y)*f,o=(t.max.y-u.y)*f):(r=(t.max.y-u.y)*f,o=(t.min.y-u.y)*f),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(t.min.z-u.z)*h,l=(t.max.z-u.z)*h):(a=(t.max.z-u.z)*h,l=(t.min.z-u.z)*h),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,li)!==null}intersectTriangle(t,e,n,s,r){_l.subVectors(e,t),$r.subVectors(n,t),vl.crossVectors(_l,$r);let o=this.direction.dot(vl),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;wi.subVectors(this.origin,t);let l=a*this.direction.dot($r.crossVectors(wi,$r));if(l<0)return null;let c=a*this.direction.dot(_l.cross(wi));if(c<0||l+c>o)return null;let f=-a*wi.dot(vl);return f<0?null:this.at(f/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},rr=class extends Ri{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Bt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new di,this.combine=qo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Jc=new re,Gi=new ws,Jr=new Ci,Kc=new V,Kr=new V,jr=new V,Qr=new V,yl=new V,to=new V,jc=new V,eo=new V,le=class extends Je{constructor(t=new Me,e=new rr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){to.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let f=a[l],h=r[l];f!==0&&(yl.fromBufferAttribute(h,t),o?to.addScaledVector(yl,f):to.addScaledVector(yl.sub(e),f))}e.add(to)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Jr.copy(n.boundingSphere),Jr.applyMatrix4(r),Gi.copy(t.ray).recast(t.near),!(Jr.containsPoint(Gi.origin)===!1&&(Gi.intersectSphere(Jr,Kc)===null||Gi.origin.distanceToSquared(Kc)>(t.far-t.near)**2))&&(Jc.copy(r).invert(),Gi.copy(t.ray).applyMatrix4(Jc),!(n.boundingBox!==null&&Gi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Gi)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,f=r.attributes.uv1,h=r.attributes.normal,u=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,b=u.length;p<b;p++){let g=u[p],m=o[g.materialIndex],x=Math.max(g.start,d.start),M=Math.min(a.count,Math.min(g.start+g.count,d.start+d.count));for(let S=x,E=M;S<E;S+=3){let T=a.getX(S),D=a.getX(S+1),_=a.getX(S+2);s=no(this,m,t,n,c,f,h,T,D,_),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),b=Math.min(a.count,d.start+d.count);for(let g=p,m=b;g<m;g+=3){let x=a.getX(g),M=a.getX(g+1),S=a.getX(g+2);s=no(this,o,t,n,c,f,h,x,M,S),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,b=u.length;p<b;p++){let g=u[p],m=o[g.materialIndex],x=Math.max(g.start,d.start),M=Math.min(l.count,Math.min(g.start+g.count,d.start+d.count));for(let S=x,E=M;S<E;S+=3){let T=S,D=S+1,_=S+2;s=no(this,m,t,n,c,f,h,T,D,_),s&&(s.faceIndex=Math.floor(S/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),b=Math.min(l.count,d.start+d.count);for(let g=p,m=b;g<m;g+=3){let x=g,M=g+1,S=g+2;s=no(this,o,t,n,c,f,h,x,M,S),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function jf(i,t,e,n,s,r,o,a){let l;if(t.side===on?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===fi,a),l===null)return null;eo.copy(a),eo.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(eo);return c<e.near||c>e.far?null:{distance:c,point:eo.clone(),object:i}}function no(i,t,e,n,s,r,o,a,l,c){i.getVertexPosition(a,Kr),i.getVertexPosition(l,jr),i.getVertexPosition(c,Qr);let f=jf(i,t,e,n,Kr,jr,Qr,jc);if(f){let h=new V;Ai.getBarycoord(jc,Kr,jr,Qr,h),s&&(f.uv=Ai.getInterpolatedAttribute(s,a,l,c,h,new Xt)),r&&(f.uv1=Ai.getInterpolatedAttribute(r,a,l,c,h,new Xt)),o&&(f.normal=Ai.getInterpolatedAttribute(o,a,l,c,h,new V),f.normal.dot(n.direction)>0&&f.normal.multiplyScalar(-1));let u={a,b:l,c,normal:new V,materialIndex:0};Ai.getNormal(Kr,jr,Qr,u.normal),f.face=u,f.barycoord=h}return f}var or=class extends sn{constructor(t=null,e=1,n=1,s,r,o,a,l,c=Ie,f=Ie,h,u){super(null,o,a,l,c,f,s,r,h,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Zn=class extends Ue{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},ps=new re,Qc=new re,io=[],th=new Yn,Qf=new re,Vs=new le,Gs=new Ci,pi=class extends le{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Zn(new Float32Array(n*16),16),this.previousInstanceMatrix=null,this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Qf)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Yn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,ps),th.copy(t.boundingBox).applyMatrix4(ps),this.boundingBox.union(th)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ci),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,ps),Gs.copy(t.boundingSphere).applyMatrix4(ps),this.boundingSphere.union(Gs)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.previousInstanceMatrix!==null&&(this.previousInstanceMatrix=t.previousInstanceMatrix.clone()),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(Vs.geometry=this.geometry,Vs.material=this.material,Vs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Gs.copy(this.boundingSphere),Gs.applyMatrix4(n),t.ray.intersectsSphere(Gs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ps),Qc.multiplyMatrices(n,ps),Vs.matrixWorld=Qc,Vs.raycast(t,io);for(let o=0,a=io.length;o<a;o++){let l=io[o];l.instanceId=r,l.object=this,e.push(l)}io.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Zn(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new or(new Float32Array(s*this.count),s,this.count,Qo,In));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*t;return r[l]=a,r.set(n,l+1),this}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},bl=new V,td=new V,ed=new jt,Pn=class{constructor(t=new V(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=bl.subVectors(n,e).cross(td.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(bl),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||ed.getNormalMatrix(t),s=this.coplanarPoint(bl).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Hi=new Ci,nd=new Xt(.5,.5),so=new V,Ts=class{constructor(t=new Pn,e=new Pn,n=new Pn,s=new Pn,r=new Pn,o=new Pn){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Bn,n=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],l=r[2],c=r[3],f=r[4],h=r[5],u=r[6],d=r[7],p=r[8],b=r[9],g=r[10],m=r[11],x=r[12],M=r[13],S=r[14],E=r[15];if(s[0].setComponents(c-o,d-f,m-p,E-x).normalize(),s[1].setComponents(c+o,d+f,m+p,E+x).normalize(),s[2].setComponents(c+a,d+h,m+b,E+M).normalize(),s[3].setComponents(c-a,d-h,m-b,E-M).normalize(),n)s[4].setComponents(l,u,g,S).normalize(),s[5].setComponents(c-l,d-u,m-g,E-S).normalize();else if(s[4].setComponents(c-l,d-u,m-g,E-S).normalize(),e===Bn)s[5].setComponents(c+l,d+u,m+g,E+S).normalize();else if(e===_s)s[5].setComponents(l,u,g,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Hi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Hi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Hi)}intersectsSprite(t){Hi.center.set(0,0,0);let e=nd.distanceTo(t.center);return Hi.radius=.7071067811865476+e,Hi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Hi)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(so.x=s.normal.x>0?t.max.x:t.min.x,so.y=s.normal.y>0?t.max.y:t.min.y,so.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(so)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var ar=class extends sn{constructor(t=[],e=Li,n,s,r,o,a,l,c,f){super(t,e,n,s,r,o,a,l,c,f),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},lr=class extends sn{constructor(t,e,n,s,r,o,a,l,c){super(t,e,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var kn=class extends sn{constructor(t,e,n=wn,s,r,o,a=Ie,l=Ie,c,f=qn,h=1){if(f!==qn&&f!==Ni)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:h};super(u,s,r,o,a,l,f,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new bs(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},Ro=class extends kn{constructor(t,e=wn,n=Li,s,r,o=Ie,a=Ie,l,c=qn){let f={width:t,height:t,depth:1},h=[f,f,f,f,f,f];super(t,t,e,n,s,r,o,a,l,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},cr=class extends sn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},As=class i extends Me{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],f=[],h=[],u=0,d=0;p("z","y","x",-1,-1,n,e,t,o,r,0),p("z","y","x",1,-1,n,e,-t,o,r,1),p("x","z","y",1,1,t,n,e,s,o,2),p("x","z","y",1,-1,t,n,-e,s,o,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new ee(c,3)),this.setAttribute("normal",new ee(f,3)),this.setAttribute("uv",new ee(h,2));function p(b,g,m,x,M,S,E,T,D,_,v){let w=S/D,A=E/_,P=S/2,U=E/2,B=T/2,N=D+1,F=_+1,O=0,L=0,G=new V;for(let H=0;H<F;H++){let nt=H*A-U;for(let rt=0;rt<N;rt++){let wt=rt*w-P;G[b]=wt*x,G[g]=nt*M,G[m]=B,c.push(G.x,G.y,G.z),G[b]=0,G[g]=0,G[m]=T>0?1:-1,f.push(G.x,G.y,G.z),h.push(rt/D),h.push(1-H/_),O+=1}}for(let H=0;H<_;H++)for(let nt=0;nt<D;nt++){let rt=u+nt+N*H,wt=u+nt+N*(H+1),Rt=u+(nt+1)+N*(H+1),xt=u+(nt+1)+N*H;l.push(rt,wt,xt),l.push(wt,Rt,xt),L+=6}a.addGroup(d,L,v),d+=L,u+=O}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var Po=class i extends Me{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],o=[];a(s),c(n),f(),this.setAttribute("position",new ee(r,3)),this.setAttribute("normal",new ee(r.slice(),3)),this.setAttribute("uv",new ee(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(x){let M=new V,S=new V,E=new V;for(let T=0;T<e.length;T+=3)d(e[T+0],M),d(e[T+1],S),d(e[T+2],E),l(M,S,E,x)}function l(x,M,S,E){let T=E+1,D=[];for(let _=0;_<=T;_++){D[_]=[];let v=x.clone().lerp(S,_/T),w=M.clone().lerp(S,_/T),A=T-_;for(let P=0;P<=A;P++)P===0&&_===T?D[_][P]=v:D[_][P]=v.clone().lerp(w,P/A)}for(let _=0;_<T;_++)for(let v=0;v<2*(T-_)-1;v++){let w=Math.floor(v/2);v%2===0?(u(D[_][w+1]),u(D[_+1][w]),u(D[_][w])):(u(D[_][w+1]),u(D[_+1][w+1]),u(D[_+1][w]))}}function c(x){let M=new V;for(let S=0;S<r.length;S+=3)M.x=r[S+0],M.y=r[S+1],M.z=r[S+2],M.normalize().multiplyScalar(x),r[S+0]=M.x,r[S+1]=M.y,r[S+2]=M.z}function f(){let x=new V;for(let M=0;M<r.length;M+=3){x.x=r[M+0],x.y=r[M+1],x.z=r[M+2];let S=g(x)/2/Math.PI+.5,E=m(x)/Math.PI+.5;o.push(S,1-E)}p(),h()}function h(){for(let x=0;x<o.length;x+=6){let M=o[x+0],S=o[x+2],E=o[x+4],T=Math.max(M,S,E),D=Math.min(M,S,E);T>.9&&D<.1&&(M<.2&&(o[x+0]+=1),S<.2&&(o[x+2]+=1),E<.2&&(o[x+4]+=1))}}function u(x){r.push(x.x,x.y,x.z)}function d(x,M){let S=x*3;M.x=t[S+0],M.y=t[S+1],M.z=t[S+2]}function p(){let x=new V,M=new V,S=new V,E=new V,T=new Xt,D=new Xt,_=new Xt;for(let v=0,w=0;v<r.length;v+=9,w+=6){x.set(r[v+0],r[v+1],r[v+2]),M.set(r[v+3],r[v+4],r[v+5]),S.set(r[v+6],r[v+7],r[v+8]),T.set(o[w+0],o[w+1]),D.set(o[w+2],o[w+3]),_.set(o[w+4],o[w+5]),E.copy(x).add(M).add(S).divideScalar(3);let A=g(E);b(T,w+0,x,A),b(D,w+2,M,A),b(_,w+4,S,A)}}function b(x,M,S,E){E<0&&x.x===1&&(o[M]=x.x-1),S.x===0&&S.z===0&&(o[M]=E/2/Math.PI+.5)}function g(x){return Math.atan2(x.z,-x.x)}function m(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.detail)}};function id(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=qh(i,0,s,e,!0),o=[];if(!r||r.next===r.prev)return o;let a,l,c;if(n&&(r=ld(i,t,r,e)),i.length>80*e){a=i[0],l=i[1];let f=a,h=l;for(let u=e;u<s;u+=e){let d=i[u],p=i[u+1];d<a&&(a=d),p<l&&(l=p),d>f&&(f=d),p>h&&(h=p)}c=Math.max(f-a,h-l),c=c!==0?32767/c:0}return hr(r,o,e,a,l,c,0),o}function qh(i,t,e,n,s){let r;if(s===vd(i,t,e,n)>0)for(let o=t;o<e;o+=n)r=eh(o/n|0,i[o],i[o+1],r);else for(let o=e-n;o>=t;o-=n)r=eh(o/n|0,i[o],i[o+1],r);return r&&Es(r,r.next)&&(fr(r),r=r.next),r}function Yi(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Es(e,e.next)||Te(e.prev,e,e.next)===0)){if(fr(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function hr(i,t,e,n,s,r,o){if(!i)return;!o&&r&&dd(i,n,s,r);let a=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?rd(i,n,s,r):sd(i)){t.push(l.i,i.i,c.i),fr(i),i=c.next,a=c.next;continue}if(i=c,i===a){o?o===1?(i=od(Yi(i),t),hr(i,t,e,n,s,r,2)):o===2&&ad(i,t,e,n,s,r):hr(Yi(i),t,e,n,s,r,1);break}}}function sd(i){let t=i.prev,e=i,n=i.next;if(Te(t,e,n)>=0)return!1;let s=t.x,r=e.x,o=n.x,a=t.y,l=e.y,c=n.y,f=Math.min(s,r,o),h=Math.min(a,l,c),u=Math.max(s,r,o),d=Math.max(a,l,c),p=n.next;for(;p!==t;){if(p.x>=f&&p.x<=u&&p.y>=h&&p.y<=d&&Hs(s,a,r,l,o,c,p.x,p.y)&&Te(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function rd(i,t,e,n){let s=i.prev,r=i,o=i.next;if(Te(s,r,o)>=0)return!1;let a=s.x,l=r.x,c=o.x,f=s.y,h=r.y,u=o.y,d=Math.min(a,l,c),p=Math.min(f,h,u),b=Math.max(a,l,c),g=Math.max(f,h,u),m=Cl(d,p,t,e,n),x=Cl(b,g,t,e,n),M=i.prevZ,S=i.nextZ;for(;M&&M.z>=m&&S&&S.z<=x;){if(M.x>=d&&M.x<=b&&M.y>=p&&M.y<=g&&M!==s&&M!==o&&Hs(a,f,l,h,c,u,M.x,M.y)&&Te(M.prev,M,M.next)>=0||(M=M.prevZ,S.x>=d&&S.x<=b&&S.y>=p&&S.y<=g&&S!==s&&S!==o&&Hs(a,f,l,h,c,u,S.x,S.y)&&Te(S.prev,S,S.next)>=0))return!1;S=S.nextZ}for(;M&&M.z>=m;){if(M.x>=d&&M.x<=b&&M.y>=p&&M.y<=g&&M!==s&&M!==o&&Hs(a,f,l,h,c,u,M.x,M.y)&&Te(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;S&&S.z<=x;){if(S.x>=d&&S.x<=b&&S.y>=p&&S.y<=g&&S!==s&&S!==o&&Hs(a,f,l,h,c,u,S.x,S.y)&&Te(S.prev,S,S.next)>=0)return!1;S=S.nextZ}return!0}function od(i,t){let e=i;do{let n=e.prev,s=e.next.next;!Es(n,s)&&Zh(n,e,e.next,s)&&ur(n,s)&&ur(s,n)&&(t.push(n.i,e.i,s.i),fr(e),fr(e.next),e=i=s),e=e.next}while(e!==i);return Yi(e)}function ad(i,t,e,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&gd(o,a)){let l=$h(o,a);o=Yi(o,o.next),l=Yi(l,l.next),hr(o,t,e,n,s,r,0),hr(l,t,e,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function ld(i,t,e,n){let s=[];for(let r=0,o=t.length;r<o;r++){let a=t[r]*n,l=r<o-1?t[r+1]*n:i.length,c=qh(i,a,l,n,!1);c===c.next&&(c.steiner=!0),s.push(md(c))}s.sort(cd);for(let r=0;r<s.length;r++)e=hd(s[r],e);return e}function cd(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function hd(i,t){let e=ud(i,t);if(!e)return t;let n=$h(e,i);return Yi(n,n.next),Yi(e,e.next)}function ud(i,t){let e=t,n=i.x,s=i.y,r=-1/0,o;if(Es(i,e))return e;do{if(Es(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let h=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(h<=n&&h>r&&(r=h,o=e.x<e.next.x?e:e.next,h===n))return o}e=e.next}while(e!==t);if(!o)return null;let a=o,l=o.x,c=o.y,f=1/0;e=o;do{if(n>=e.x&&e.x>=l&&n!==e.x&&Yh(s<c?n:r,s,l,c,s<c?r:n,s,e.x,e.y)){let h=Math.abs(s-e.y)/(n-e.x);ur(e,i)&&(h<f||h===f&&(e.x>o.x||e.x===o.x&&fd(o,e)))&&(o=e,f=h)}e=e.next}while(e!==a);return o}function fd(i,t){return Te(i.prev,i,t.prev)<0&&Te(t.next,i,i.next)<0}function dd(i,t,e,n){let s=i;do s.z===0&&(s.z=Cl(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,pd(s)}function pd(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let o=n,a=0;for(let c=0;c<e&&(a++,o=o.nextZ,!!o);c++);let l=e;for(;a>0||l>0&&o;)a!==0&&(l===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,e*=2}while(t>1);return i}function Cl(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function md(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Yh(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function Hs(i,t,e,n,s,r,o,a){return!(i===o&&t===a)&&Yh(i,t,e,n,s,r,o,a)}function gd(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!xd(i,t)&&(ur(i,t)&&ur(t,i)&&_d(i,t)&&(Te(i.prev,i,t.prev)||Te(i,t.prev,t))||Es(i,t)&&Te(i.prev,i,i.next)>0&&Te(t.prev,t,t.next)>0)}function Te(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Es(i,t){return i.x===t.x&&i.y===t.y}function Zh(i,t,e,n){let s=oo(Te(i,t,e)),r=oo(Te(i,t,n)),o=oo(Te(e,n,i)),a=oo(Te(e,n,t));return!!(s!==r&&o!==a||s===0&&ro(i,e,t)||r===0&&ro(i,n,t)||o===0&&ro(e,i,n)||a===0&&ro(e,t,n))}function ro(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function oo(i){return i>0?1:i<0?-1:0}function xd(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Zh(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function ur(i,t){return Te(i.prev,i,i.next)<0?Te(i,t,i.next)>=0&&Te(i,i.prev,t)>=0:Te(i,t,i.prev)<0||Te(i,i.next,t)<0}function _d(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function $h(i,t){let e=Rl(i.i,i.x,i.y),n=Rl(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function eh(i,t,e,n){let s=Rl(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function fr(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Rl(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function vd(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}var Pl=class{static triangulate(t,e,n=2){return id(t,e,n)}},dr=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];nh(t),ih(n,t);let o=t.length;e.forEach(nh);for(let l=0;l<e.length;l++)s.push(o),o+=e[l].length,ih(n,e[l]);let a=Pl.triangulate(n,s);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}};function nh(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function ih(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var pr=class i extends Po{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}};var Zi=class i extends Me{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,f=l+1,h=t/a,u=e/l,d=[],p=[],b=[],g=[];for(let m=0;m<f;m++){let x=m*u-o;for(let M=0;M<c;M++){let S=M*h-r;p.push(S,-x,0),b.push(0,0,1),g.push(M/a),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let x=0;x<a;x++){let M=x+c*m,S=x+c*(m+1),E=x+1+c*(m+1),T=x+1+c*m;d.push(M,S,T),d.push(S,E,T)}this.setIndex(d),this.setAttribute("position",new ee(p,3)),this.setAttribute("normal",new ee(b,3)),this.setAttribute("uv",new ee(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};function Ki(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(sh(s))s.isRenderTargetTexture?(Zt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(sh(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function Qe(i){let t={};for(let e=0;e<i.length;e++){let n=Ki(i[e]);for(let s in n)t[s]=n[s]}return t}function sh(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function yd(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function ec(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:oe.workingColorSpace}var Jh={clone:Ki,merge:Qe},bd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Md=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,He=class extends Ri{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=bd,this.fragmentShader=Md,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ki(t.uniforms),this.uniformsGroups=yd(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},Io=class extends He{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Ke=class extends Ri{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Bt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Bt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=La,this.normalScale=new Xt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new di,this.combine=qo,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Do=class extends Ri{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Lh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Lo=class extends Ri{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function ao(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}var Pi=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];t:{e:{let o;n:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break e}o=e.length;break n}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break e}o=n,n=0;break n}break t}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},No=class extends Pi{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:wl,endingEnd:wl}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Tl:r=t,a=2*e-n;break;case Al:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Tl:o=t,l=2*n-e;break;case Al:o=1,l=n+s[1]-s[0];break;default:o=t-1,l=e}let c=(n-e)*.5,f=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-n),this._offsetPrev=r*f,this._offsetNext=o*f}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,f=this._offsetPrev,h=this._offsetNext,u=this._weightPrev,d=this._weightNext,p=(n-e)/(s-e),b=p*p,g=b*p,m=-u*g+2*u*b-u*p,x=(1+u)*g+(-1.5-2*u)*b+(-.5+u)*p+1,M=(-1-d)*g+(1.5+d)*b+.5*p,S=d*g-d*b;for(let E=0;E!==a;++E)r[E]=m*o[f+E]+x*o[c+E]+M*o[l+E]+S*o[h+E];return r}},Uo=class extends Pi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,f=(n-e)/(s-e),h=1-f;for(let u=0;u!==a;++u)r[u]=o[c+u]*h+o[l+u]*f;return r}},Fo=class extends Pi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Oo=class extends Pi{interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,f=this.settings||this.DefaultSettings_,h=f.inTangents,u=f.outTangents;if(!h||!u){let b=(n-e)/(s-e),g=1-b;for(let m=0;m!==a;++m)r[m]=o[c+m]*g+o[l+m]*b;return r}let d=a*2,p=t-1;for(let b=0;b!==a;++b){let g=o[c+b],m=o[l+b],x=p*d+b*2,M=u[x],S=u[x+1],E=t*d+b*2,T=h[E],D=h[E+1],_=(n-e)/(s-e),v,w,A,P,U;for(let B=0;B<8;B++){v=_*_,w=v*_,A=1-_,P=A*A,U=P*A;let F=U*e+3*P*_*M+3*A*v*T+w*s-n;if(Math.abs(F)<1e-10)break;let O=3*P*(M-e)+6*A*_*(T-M)+3*v*(s-T);if(Math.abs(O)<1e-10)break;_=_-F/O,_=Math.max(0,Math.min(1,_))}r[b]=U*g+3*P*_*S+3*A*v*D+w*m}return r}},bn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=ao(e,this.TimeBufferType),this.values=ao(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:ao(t.times,Array),values:ao(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Fo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Uo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new No(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Oo(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.settings=this.settings),e}setInterpolation(t){let e;switch(t){case qs:e=this.InterpolantFactoryMethodDiscrete;break;case So:e=this.InterpolantFactoryMethodLinear;break;case ho:e=this.InterpolantFactoryMethodSmooth;break;case Sl:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Zt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return qs;case this.InterpolantFactoryMethodLinear:return So;case this.InterpolantFactoryMethodSmooth:return ho;case this.InterpolantFactoryMethodBezier:return Sl}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&($t("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&($t("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){$t("KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){$t("KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(s!==void 0&&bf(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){$t("KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===ho,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],f=t[a+1];if(c!==f&&(a!==1||c!==t[0]))if(s)l=!0;else{let h=a*n,u=h-n,d=h+n;for(let p=0;p!==n;++p){let b=e[h+p];if(b!==e[u+p]||b!==e[d+p]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let h=a*n,u=o*n;for(let d=0;d!==n;++d)e[u+d]=e[h+d]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};bn.prototype.ValueTypeName="";bn.prototype.TimeBufferType=Float32Array;bn.prototype.ValueBufferType=Float32Array;bn.prototype.DefaultInterpolation=So;var Ii=class extends bn{constructor(t,e,n){super(t,e,n)}};Ii.prototype.ValueTypeName="bool";Ii.prototype.ValueBufferType=Array;Ii.prototype.DefaultInterpolation=qs;Ii.prototype.InterpolantFactoryMethodLinear=void 0;Ii.prototype.InterpolantFactoryMethodSmooth=void 0;var Bo=class extends bn{constructor(t,e,n,s){super(t,e,n,s)}};Bo.prototype.ValueTypeName="color";var zo=class extends bn{constructor(t,e,n,s){super(t,e,n,s)}};zo.prototype.ValueTypeName="number";var ko=class extends Pi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-e)/(s-e),c=t*a;for(let f=c+a;c!==f;c+=4)Fe.slerpFlat(r,0,o,c-a,o,c,l);return r}},mr=class extends bn{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new ko(this.times,this.values,this.getValueSize(),t)}};mr.prototype.ValueTypeName="quaternion";mr.prototype.InterpolantFactoryMethodSmooth=void 0;var Di=class extends bn{constructor(t,e,n){super(t,e,n)}};Di.prototype.ValueTypeName="string";Di.prototype.ValueBufferType=Array;Di.prototype.DefaultInterpolation=qs;Di.prototype.InterpolantFactoryMethodLinear=void 0;Di.prototype.InterpolantFactoryMethodSmooth=void 0;var Vo=class extends bn{constructor(t,e,n,s){super(t,e,n,s)}};Vo.prototype.ValueTypeName="vector";var Go=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(f){a++,r===!1&&s.onStart!==void 0&&s.onStart(f,o,a),r=!0},this.itemEnd=function(f){o++,s.onProgress!==void 0&&s.onProgress(f,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(f){s.onError!==void 0&&s.onError(f)},this.resolveURL=function(f){return l?l(f):f},this.setURLModifier=function(f){return l=f,this},this.addHandler=function(f,h){return c.push(f,h),this},this.removeHandler=function(f){let h=c.indexOf(f);return h!==-1&&c.splice(h,2),this},this.getHandler=function(f){for(let h=0,u=c.length;h<u;h+=2){let d=c[h],p=c[h+1];if(d.global&&(d.lastIndex=0),d.test(f))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Kh=new Go,Ho=class{constructor(t){this.manager=t!==void 0?t:Kh,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Ho.DEFAULT_MATERIAL_NAME="__DEFAULT";var gr=class extends Je{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Bt(t),this.intensity=e}dispose(){this.dispatchEvent({type:"dispose"})}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},xr=class extends gr{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Je.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Bt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Ml=new re,rh=new V,oh=new V,Il=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Xt(512,512),this.mapType=hn,this.map=null,this.mapPass=null,this.matrix=new re,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ts,this._frameExtents=new Xt(1,1),this._viewportCount=1,this._viewports=[new Ae(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;rh.setFromMatrixPosition(t.matrixWorld),e.position.copy(rh),oh.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(oh),e.updateMatrixWorld(),Ml.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ml,e.coordinateSystem,e.reversedDepth),e.coordinateSystem===_s||e.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Ml)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},lo=new V,co=new Fe,Wn=new V,_r=class extends Je{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new re,this.projectionMatrix=new re,this.projectionMatrixInverse=new re,this.coordinateSystem=Bn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(lo,co,Wn),Wn.x===1&&Wn.y===1&&Wn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(lo,co,Wn.set(1,1,1)).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorld.decompose(lo,co,Wn),Wn.x===1&&Wn.y===1&&Wn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(lo,co,Wn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Ti=new V,ah=new Xt,lh=new Xt,$e=class extends _r{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=ys*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Ws*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ys*2*Math.atan(Math.tan(Ws*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Ti.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ti.x,Ti.y).multiplyScalar(-t/Ti.z),Ti.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ti.x,Ti.y).multiplyScalar(-t/Ti.z)}getViewSize(t,e){return this.getViewBounds(t,ah,lh),e.subVectors(lh,ah)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Ws*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var $n=class extends _r{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,f=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=f*this.view.offsetY,l=a-f*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Dl=class extends Il{constructor(){super(new $n(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},vr=class extends gr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Je.DEFAULT_UP),this.updateMatrix(),this.target=new Je,this.shadow=new Dl}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var ms=-90,gs=1,Wo=class extends Je{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new $e(ms,gs,t,e);s.layers=this.layers,this.add(s);let r=new $e(ms,gs,t,e);r.layers=this.layers,this.add(r);let o=new $e(ms,gs,t,e);o.layers=this.layers,this.add(o);let a=new $e(ms,gs,t,e);a.layers=this.layers,this.add(a);let l=new $e(ms,gs,t,e);l.layers=this.layers,this.add(l);let c=new $e(ms,gs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===Bn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===_s)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,f]=this.children,h=t.getRenderTarget(),u=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let b=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.generateMipmaps=b,t.setRenderTarget(n,5,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,f),t.setRenderTarget(h,u,d),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Xo=class extends $e{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var nc="\\[\\]\\.:\\/",Sd=new RegExp("["+nc+"]","g"),ic="[^"+nc+"]",wd="[^"+nc.replace("\\.","")+"]",Td=/((?:WC+[\/:])*)/.source.replace("WC",ic),Ad=/(WCOD+)?/.source.replace("WCOD",wd),Ed=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ic),Cd=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ic),Rd=new RegExp("^"+Td+Ad+Ed+Cd+"$"),Pd=["material","materials","bones","map"],Ll=class{constructor(t,e,n){let s=n||ve.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ve=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Sd,"")}static parseTrackName(t){let e=Rd.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Pd.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=n(a.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Zt("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){$t("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){$t("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){$t("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let f=0;f<t.length;f++)if(t[f].name===c){c=f;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){$t("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){$t("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){$t("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){$t("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[s];if(o===void 0){let c=e.nodeName;$t("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){$t("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){$t("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ve.Composite=Ll;ve.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ve.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ve.prototype.GetterByBindingType=[ve.prototype._getValue_direct,ve.prototype._getValue_array,ve.prototype._getValue_arrayElement,ve.prototype._getValue_toArray];ve.prototype.SetterByBindingTypeAndVersioning=[[ve.prototype._setValue_direct,ve.prototype._setValue_direct_setNeedsUpdate,ve.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ve.prototype._setValue_array,ve.prototype._setValue_array_setNeedsUpdate,ve.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ve.prototype._setValue_arrayElement,ve.prototype._setValue_arrayElement_setNeedsUpdate,ve.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ve.prototype._setValue_fromArray,ve.prototype._setValue_fromArray_setNeedsUpdate,ve.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var H_=new Float32Array(1);var Cs=class{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=se(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(se(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var Nl=class i{static{i.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};var yr=class extends zn{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){if(t===void 0){Zt("Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}};function sc(i,t,e,n){let s=Id(n);switch(e){case Jl:return i*t;case Qo:return i*t/s.components*s.byteLength;case ta:return i*t/s.components*s.byteLength;case Ui:return i*t*2/s.components*s.byteLength;case ea:return i*t*2/s.components*s.byteLength;case Kl:return i*t*3/s.components*s.byteLength;case fn:return i*t*4/s.components*s.byteLength;case na:return i*t*4/s.components*s.byteLength;case wr:case Tr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Ar:case Er:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case sa:case oa:return Math.max(i,16)*Math.max(t,8)/4;case ia:case ra:return Math.max(i,8)*Math.max(t,8)/2;case aa:case la:case ha:case ua:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case ca:case Cr:case fa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case da:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case pa:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case ma:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case ga:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case xa:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case _a:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case va:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case ya:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case ba:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Ma:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Sa:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case wa:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Ta:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Aa:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Ea:case Ca:case Ra:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Pa:case Ia:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Rr:case Da:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Id(i){switch(i){case hn:case ql:return{byteLength:1,components:1};case Ps:case Yl:case un:return{byteLength:2,components:1};case Ko:case jo:return{byteLength:2,components:4};case wn:case Jo:case In:return{byteLength:4,components:1};case Zl:case $l:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"184"}}));typeof window<"u"&&(window.__THREE__?Zt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="184");function yu(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Ld(i){let t=new WeakMap;function e(a,l){let c=a.array,f=a.usage,h=c.byteLength,u=i.createBuffer();i.bindBuffer(l,u),i.bufferData(l,c,f),a.onUploadCallback();let d;if(c instanceof Float32Array)d=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=i.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=i.SHORT;else if(c instanceof Uint32Array)d=i.UNSIGNED_INT;else if(c instanceof Int32Array)d=i.INT;else if(c instanceof Int8Array)d=i.BYTE;else if(c instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:h}}function n(a,l,c){let f=l.array,h=l.updateRanges;if(i.bindBuffer(c,a),h.length===0)i.bufferSubData(c,0,f);else{h.sort((d,p)=>d.start-p.start);let u=0;for(let d=1;d<h.length;d++){let p=h[u],b=h[d];b.start<=p.start+p.count+1?p.count=Math.max(p.count,b.start+b.count-p.start):(++u,h[u]=b)}h.length=u+1;for(let d=0,p=h.length;d<p;d++){let b=h[d];i.bufferSubData(c,b.start*f.BYTES_PER_ELEMENT,f,b.start,b.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=t.get(a);l&&(i.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let f=t.get(a);(!f||f.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var Nd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Ud=`#ifdef USE_ALPHAHASH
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
#endif`,Fd=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Od=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Bd=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,zd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,kd=`#ifdef USE_AOMAP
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
#endif`,Vd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Gd=`#ifdef USE_BATCHING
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
#endif`,Hd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Wd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Xd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,qd=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Yd=`#ifdef USE_IRIDESCENCE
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
#endif`,Zd=`#ifdef USE_BUMPMAP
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
#endif`,$d=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Jd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Kd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,jd=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Qd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,tp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,ep=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,np=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,ip=`#define PI 3.141592653589793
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
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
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
} // validated`,sp=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,rp=`vec3 transformedNormal = objectNormal;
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
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,op=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ap=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,lp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,cp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,hp="gl_FragColor = linearToOutputTexel( gl_FragColor );",up=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,fp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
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
#endif`,dp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,pp=`#ifdef USE_ENVMAP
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
#endif`,mp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,gp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,xp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,_p=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,vp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,yp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,bp=`#ifdef USE_GRADIENTMAP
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
}`,Mp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Sp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,wp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Tp=`uniform bool receiveShadow;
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
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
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
#include <lightprobes_pars_fragment>`,Ap=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Ep=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Cp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Rp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Pp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ip=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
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
#endif`,Dp=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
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
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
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
		float roughness = material.clearcoatRoughness;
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
	float roughness = material.roughness;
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
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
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
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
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
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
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
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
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
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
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
}`,Lp=`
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
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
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
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = inverseTransformDirection( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Np=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Up=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Fp=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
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
#endif`,Op=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Bp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,zp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,kp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Vp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Gp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Hp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Wp=`#if defined( USE_POINTS_UV )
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
#endif`,Xp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,qp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Yp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Zp=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,$p=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Jp=`#ifdef USE_MORPHTARGETS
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
#endif`,Kp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,jp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Qp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,tm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,em=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,nm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,im=`#ifdef USE_NORMALMAP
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
#endif`,sm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,rm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,om=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,am=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,lm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,cm=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,hm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,um=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,fm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,pm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,mm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,gm=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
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
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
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
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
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
#endif`,xm=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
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
#endif`,_m=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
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
#endif`,vm=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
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
}`,ym=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,bm=`#ifdef USE_SKINNING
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
#endif`,Mm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Sm=`#ifdef USE_SKINNING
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
#endif`,wm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Tm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Am=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Em=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Cm=`#ifdef USE_TRANSMISSION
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
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Rm=`#ifdef USE_TRANSMISSION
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
#endif`,Pm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Im=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Dm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Lm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Nm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Um=`uniform sampler2D t2D;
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
}`,Fm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Om=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Bm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,zm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,km=`#include <common>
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
}`,Vm=`#if DEPTH_PACKING == 3200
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
}`,Gm=`#define DISTANCE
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
}`,Hm=`#define DISTANCE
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
void main () {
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
}`,Wm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Xm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,qm=`uniform float scale;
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
}`,Ym=`uniform vec3 diffuse;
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
}`,Zm=`#include <common>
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
}`,$m=`uniform vec3 diffuse;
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
}`,Jm=`#define LAMBERT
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
}`,Km=`#define LAMBERT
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
#include <cube_uv_reflection_fragment>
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
}`,jm=`#define MATCAP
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
}`,Qm=`#define MATCAP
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
}`,t0=`#define NORMAL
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
}`,e0=`#define NORMAL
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
}`,n0=`#define PHONG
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
}`,i0=`#define PHONG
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
#include <cube_uv_reflection_fragment>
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
}`,s0=`#define STANDARD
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
}`,r0=`#define STANDARD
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
#ifdef USE_DISPERSION
	uniform float dispersion;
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
#include <cube_uv_reflection_fragment>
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
}`,o0=`#define TOON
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
}`,a0=`#define TOON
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
}`,l0=`uniform float size;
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
}`,c0=`uniform vec3 diffuse;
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
}`,h0=`#include <common>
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
}`,u0=`uniform vec3 color;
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
}`,f0=`uniform float rotation;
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
}`,d0=`uniform vec3 diffuse;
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
}`,te={alphahash_fragment:Nd,alphahash_pars_fragment:Ud,alphamap_fragment:Fd,alphamap_pars_fragment:Od,alphatest_fragment:Bd,alphatest_pars_fragment:zd,aomap_fragment:kd,aomap_pars_fragment:Vd,batching_pars_vertex:Gd,batching_vertex:Hd,begin_vertex:Wd,beginnormal_vertex:Xd,bsdfs:qd,iridescence_fragment:Yd,bumpmap_pars_fragment:Zd,clipping_planes_fragment:$d,clipping_planes_pars_fragment:Jd,clipping_planes_pars_vertex:Kd,clipping_planes_vertex:jd,color_fragment:Qd,color_pars_fragment:tp,color_pars_vertex:ep,color_vertex:np,common:ip,cube_uv_reflection_fragment:sp,defaultnormal_vertex:rp,displacementmap_pars_vertex:op,displacementmap_vertex:ap,emissivemap_fragment:lp,emissivemap_pars_fragment:cp,colorspace_fragment:hp,colorspace_pars_fragment:up,envmap_fragment:fp,envmap_common_pars_fragment:dp,envmap_pars_fragment:pp,envmap_pars_vertex:mp,envmap_physical_pars_fragment:Ap,envmap_vertex:gp,fog_vertex:xp,fog_pars_vertex:_p,fog_fragment:vp,fog_pars_fragment:yp,gradientmap_pars_fragment:bp,lightmap_pars_fragment:Mp,lights_lambert_fragment:Sp,lights_lambert_pars_fragment:wp,lights_pars_begin:Tp,lights_toon_fragment:Ep,lights_toon_pars_fragment:Cp,lights_phong_fragment:Rp,lights_phong_pars_fragment:Pp,lights_physical_fragment:Ip,lights_physical_pars_fragment:Dp,lights_fragment_begin:Lp,lights_fragment_maps:Np,lights_fragment_end:Up,lightprobes_pars_fragment:Fp,logdepthbuf_fragment:Op,logdepthbuf_pars_fragment:Bp,logdepthbuf_pars_vertex:zp,logdepthbuf_vertex:kp,map_fragment:Vp,map_pars_fragment:Gp,map_particle_fragment:Hp,map_particle_pars_fragment:Wp,metalnessmap_fragment:Xp,metalnessmap_pars_fragment:qp,morphinstance_vertex:Yp,morphcolor_vertex:Zp,morphnormal_vertex:$p,morphtarget_pars_vertex:Jp,morphtarget_vertex:Kp,normal_fragment_begin:jp,normal_fragment_maps:Qp,normal_pars_fragment:tm,normal_pars_vertex:em,normal_vertex:nm,normalmap_pars_fragment:im,clearcoat_normal_fragment_begin:sm,clearcoat_normal_fragment_maps:rm,clearcoat_pars_fragment:om,iridescence_pars_fragment:am,opaque_fragment:lm,packing:cm,premultiplied_alpha_fragment:hm,project_vertex:um,dithering_fragment:fm,dithering_pars_fragment:dm,roughnessmap_fragment:pm,roughnessmap_pars_fragment:mm,shadowmap_pars_fragment:gm,shadowmap_pars_vertex:xm,shadowmap_vertex:_m,shadowmask_pars_fragment:vm,skinbase_vertex:ym,skinning_pars_vertex:bm,skinning_vertex:Mm,skinnormal_vertex:Sm,specularmap_fragment:wm,specularmap_pars_fragment:Tm,tonemapping_fragment:Am,tonemapping_pars_fragment:Em,transmission_fragment:Cm,transmission_pars_fragment:Rm,uv_pars_fragment:Pm,uv_pars_vertex:Im,uv_vertex:Dm,worldpos_vertex:Lm,background_vert:Nm,background_frag:Um,backgroundCube_vert:Fm,backgroundCube_frag:Om,cube_vert:Bm,cube_frag:zm,depth_vert:km,depth_frag:Vm,distance_vert:Gm,distance_frag:Hm,equirect_vert:Wm,equirect_frag:Xm,linedashed_vert:qm,linedashed_frag:Ym,meshbasic_vert:Zm,meshbasic_frag:$m,meshlambert_vert:Jm,meshlambert_frag:Km,meshmatcap_vert:jm,meshmatcap_frag:Qm,meshnormal_vert:t0,meshnormal_frag:e0,meshphong_vert:n0,meshphong_frag:i0,meshphysical_vert:s0,meshphysical_frag:r0,meshtoon_vert:o0,meshtoon_frag:a0,points_vert:l0,points_frag:c0,shadow_vert:h0,shadow_frag:u0,sprite_vert:f0,sprite_frag:d0},Nt={common:{diffuse:{value:new Bt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new jt},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new jt}},envmap:{envMap:{value:null},envMapRotation:{value:new jt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new jt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new jt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new jt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new jt},normalScale:{value:new Xt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new jt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new jt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new jt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new jt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Bt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new V},probesMax:{value:new V},probesResolution:{value:new V}},points:{diffuse:{value:new Bt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0},uvTransform:{value:new jt}},sprite:{diffuse:{value:new Bt(16777215)},opacity:{value:1},center:{value:new Xt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new jt},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0}}},Qn={basic:{uniforms:Qe([Nt.common,Nt.specularmap,Nt.envmap,Nt.aomap,Nt.lightmap,Nt.fog]),vertexShader:te.meshbasic_vert,fragmentShader:te.meshbasic_frag},lambert:{uniforms:Qe([Nt.common,Nt.specularmap,Nt.envmap,Nt.aomap,Nt.lightmap,Nt.emissivemap,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.fog,Nt.lights,{emissive:{value:new Bt(0)},envMapIntensity:{value:1}}]),vertexShader:te.meshlambert_vert,fragmentShader:te.meshlambert_frag},phong:{uniforms:Qe([Nt.common,Nt.specularmap,Nt.envmap,Nt.aomap,Nt.lightmap,Nt.emissivemap,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.fog,Nt.lights,{emissive:{value:new Bt(0)},specular:{value:new Bt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:te.meshphong_vert,fragmentShader:te.meshphong_frag},standard:{uniforms:Qe([Nt.common,Nt.envmap,Nt.aomap,Nt.lightmap,Nt.emissivemap,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.roughnessmap,Nt.metalnessmap,Nt.fog,Nt.lights,{emissive:{value:new Bt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:te.meshphysical_vert,fragmentShader:te.meshphysical_frag},toon:{uniforms:Qe([Nt.common,Nt.aomap,Nt.lightmap,Nt.emissivemap,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.gradientmap,Nt.fog,Nt.lights,{emissive:{value:new Bt(0)}}]),vertexShader:te.meshtoon_vert,fragmentShader:te.meshtoon_frag},matcap:{uniforms:Qe([Nt.common,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,Nt.fog,{matcap:{value:null}}]),vertexShader:te.meshmatcap_vert,fragmentShader:te.meshmatcap_frag},points:{uniforms:Qe([Nt.points,Nt.fog]),vertexShader:te.points_vert,fragmentShader:te.points_frag},dashed:{uniforms:Qe([Nt.common,Nt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:te.linedashed_vert,fragmentShader:te.linedashed_frag},depth:{uniforms:Qe([Nt.common,Nt.displacementmap]),vertexShader:te.depth_vert,fragmentShader:te.depth_frag},normal:{uniforms:Qe([Nt.common,Nt.bumpmap,Nt.normalmap,Nt.displacementmap,{opacity:{value:1}}]),vertexShader:te.meshnormal_vert,fragmentShader:te.meshnormal_frag},sprite:{uniforms:Qe([Nt.sprite,Nt.fog]),vertexShader:te.sprite_vert,fragmentShader:te.sprite_frag},background:{uniforms:{uvTransform:{value:new jt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:te.background_vert,fragmentShader:te.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new jt}},vertexShader:te.backgroundCube_vert,fragmentShader:te.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:te.cube_vert,fragmentShader:te.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:te.equirect_vert,fragmentShader:te.equirect_frag},distance:{uniforms:Qe([Nt.common,Nt.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:te.distance_vert,fragmentShader:te.distance_frag},shadow:{uniforms:Qe([Nt.lights,Nt.fog,{color:{value:new Bt(0)},opacity:{value:1}}]),vertexShader:te.shadow_vert,fragmentShader:te.shadow_frag}};Qn.physical={uniforms:Qe([Qn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new jt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new jt},clearcoatNormalScale:{value:new Xt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new jt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new jt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new jt},sheen:{value:0},sheenColor:{value:new Bt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new jt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new jt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new jt},transmissionSamplerSize:{value:new Xt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new jt},attenuationDistance:{value:0},attenuationColor:{value:new Bt(0)},specularColor:{value:new Bt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new jt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new jt},anisotropyVector:{value:new Xt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new jt}}]),vertexShader:te.meshphysical_vert,fragmentShader:te.meshphysical_frag};var Fa={r:0,b:0,g:0},p0=new re,bu=new jt;bu.set(-1,0,0,0,1,0,0,0,1);function m0(i,t,e,n,s,r){let o=new Bt(0),a=s===!0?0:1,l,c,f=null,h=0,u=null;function d(x){let M=x.isScene===!0?x.background:null;if(M&&M.isTexture){let S=x.backgroundBlurriness>0;M=t.get(M,S)}return M}function p(x){let M=!1,S=d(x);S===null?g(o,a):S&&S.isColor&&(g(S,1),M=!0);let E=i.xr.getEnvironmentBlendMode();E==="additive"?e.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||M)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function b(x,M){let S=d(M);S&&(S.isCubeTexture||S.mapping===Mr)?(c===void 0&&(c=new le(new As(1,1,1),new He({name:"BackgroundCubeMaterial",uniforms:Ki(Qn.backgroundCube.uniforms),vertexShader:Qn.backgroundCube.vertexShader,fragmentShader:Qn.backgroundCube.fragmentShader,side:on,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(E,T,D){this.matrixWorld.copyPosition(D.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=S,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(p0.makeRotationFromEuler(M.backgroundRotation)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(bu),c.material.toneMapped=oe.getTransfer(S.colorSpace)!==he,(f!==S||h!==S.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,f=S,h=S.version,u=i.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null)):S&&S.isTexture&&(l===void 0&&(l=new le(new Zi(2,2),new He({name:"BackgroundMaterial",uniforms:Ki(Qn.background.uniforms),vertexShader:Qn.background.vertexShader,fragmentShader:Qn.background.fragmentShader,side:fi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=S,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=oe.getTransfer(S.colorSpace)!==he,S.matrixAutoUpdate===!0&&S.updateMatrix(),l.material.uniforms.uvTransform.value.copy(S.matrix),(f!==S||h!==S.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,f=S,h=S.version,u=i.toneMapping),l.layers.enableAll(),x.unshift(l,l.geometry,l.material,0,0,null))}function g(x,M){x.getRGB(Fa,ec(i)),e.buffers.color.setClear(Fa.r,Fa.g,Fa.b,M,r)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(x,M=1){o.set(x),a=M,g(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(x){a=x,g(o,a)},render:p,addToRenderList:b,dispose:m}}function g0(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,o=!1;function a(A,P,U,B,N){let F=!1,O=h(A,B,U,P);r!==O&&(r=O,c(r.object)),F=d(A,B,U,N),F&&p(A,B,U,N),N!==null&&t.update(N,i.ELEMENT_ARRAY_BUFFER),(F||o)&&(o=!1,S(A,P,U,B),N!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(N).buffer))}function l(){return i.createVertexArray()}function c(A){return i.bindVertexArray(A)}function f(A){return i.deleteVertexArray(A)}function h(A,P,U,B){let N=B.wireframe===!0,F=n[P.id];F===void 0&&(F={},n[P.id]=F);let O=A.isInstancedMesh===!0?A.id:0,L=F[O];L===void 0&&(L={},F[O]=L);let G=L[U.id];G===void 0&&(G={},L[U.id]=G);let H=G[N];return H===void 0&&(H=u(l()),G[N]=H),H}function u(A){let P=[],U=[],B=[];for(let N=0;N<e;N++)P[N]=0,U[N]=0,B[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:U,attributeDivisors:B,object:A,attributes:{},index:null}}function d(A,P,U,B){let N=r.attributes,F=P.attributes,O=0,L=U.getAttributes();for(let G in L)if(L[G].location>=0){let nt=N[G],rt=F[G];if(rt===void 0&&(G==="instanceMatrix"&&A.instanceMatrix&&(rt=A.instanceMatrix),G==="instanceColor"&&A.instanceColor&&(rt=A.instanceColor)),nt===void 0||nt.attribute!==rt||rt&&nt.data!==rt.data)return!0;O++}return r.attributesNum!==O||r.index!==B}function p(A,P,U,B){let N={},F=P.attributes,O=0,L=U.getAttributes();for(let G in L)if(L[G].location>=0){let nt=F[G];nt===void 0&&(G==="instanceMatrix"&&A.instanceMatrix&&(nt=A.instanceMatrix),G==="instanceColor"&&A.instanceColor&&(nt=A.instanceColor));let rt={};rt.attribute=nt,nt&&nt.data&&(rt.data=nt.data),N[G]=rt,O++}r.attributes=N,r.attributesNum=O,r.index=B}function b(){let A=r.newAttributes;for(let P=0,U=A.length;P<U;P++)A[P]=0}function g(A){m(A,0)}function m(A,P){let U=r.newAttributes,B=r.enabledAttributes,N=r.attributeDivisors;U[A]=1,B[A]===0&&(i.enableVertexAttribArray(A),B[A]=1),N[A]!==P&&(i.vertexAttribDivisor(A,P),N[A]=P)}function x(){let A=r.newAttributes,P=r.enabledAttributes;for(let U=0,B=P.length;U<B;U++)P[U]!==A[U]&&(i.disableVertexAttribArray(U),P[U]=0)}function M(A,P,U,B,N,F,O){O===!0?i.vertexAttribIPointer(A,P,U,N,F):i.vertexAttribPointer(A,P,U,B,N,F)}function S(A,P,U,B){b();let N=B.attributes,F=U.getAttributes(),O=P.defaultAttributeValues;for(let L in F){let G=F[L];if(G.location>=0){let H=N[L];if(H===void 0&&(L==="instanceMatrix"&&A.instanceMatrix&&(H=A.instanceMatrix),L==="instanceColor"&&A.instanceColor&&(H=A.instanceColor)),H!==void 0){let nt=H.normalized,rt=H.itemSize,wt=t.get(H);if(wt===void 0)continue;let Rt=wt.buffer,xt=wt.type,J=wt.bytesPerElement,k=xt===i.INT||xt===i.UNSIGNED_INT||H.gpuType===Jo;if(H.isInterleavedBufferAttribute){let $=H.data,gt=$.stride,Y=H.offset;if($.isInstancedInterleavedBuffer){for(let Mt=0;Mt<G.locationSize;Mt++)m(G.location+Mt,$.meshPerAttribute);A.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=$.meshPerAttribute*$.count)}else for(let Mt=0;Mt<G.locationSize;Mt++)g(G.location+Mt);i.bindBuffer(i.ARRAY_BUFFER,Rt);for(let Mt=0;Mt<G.locationSize;Mt++)M(G.location+Mt,rt/G.locationSize,xt,nt,gt*J,(Y+rt/G.locationSize*Mt)*J,k)}else{if(H.isInstancedBufferAttribute){for(let $=0;$<G.locationSize;$++)m(G.location+$,H.meshPerAttribute);A.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=H.meshPerAttribute*H.count)}else for(let $=0;$<G.locationSize;$++)g(G.location+$);i.bindBuffer(i.ARRAY_BUFFER,Rt);for(let $=0;$<G.locationSize;$++)M(G.location+$,rt/G.locationSize,xt,nt,rt*J,rt/G.locationSize*$*J,k)}}else if(O!==void 0){let nt=O[L];if(nt!==void 0)switch(nt.length){case 2:i.vertexAttrib2fv(G.location,nt);break;case 3:i.vertexAttrib3fv(G.location,nt);break;case 4:i.vertexAttrib4fv(G.location,nt);break;default:i.vertexAttrib1fv(G.location,nt)}}}}x()}function E(){v();for(let A in n){let P=n[A];for(let U in P){let B=P[U];for(let N in B){let F=B[N];for(let O in F)f(F[O].object),delete F[O];delete B[N]}}delete n[A]}}function T(A){if(n[A.id]===void 0)return;let P=n[A.id];for(let U in P){let B=P[U];for(let N in B){let F=B[N];for(let O in F)f(F[O].object),delete F[O];delete B[N]}}delete n[A.id]}function D(A){for(let P in n){let U=n[P];for(let B in U){let N=U[B];if(N[A.id]===void 0)continue;let F=N[A.id];for(let O in F)f(F[O].object),delete F[O];delete N[A.id]}}}function _(A){for(let P in n){let U=n[P],B=A.isInstancedMesh===!0?A.id:0,N=U[B];if(N!==void 0){for(let F in N){let O=N[F];for(let L in O)f(O[L].object),delete O[L];delete N[F]}delete U[B],Object.keys(U).length===0&&delete n[P]}}}function v(){w(),o=!0,r!==s&&(r=s,c(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:v,resetDefaultState:w,dispose:E,releaseStatesOfGeometry:T,releaseStatesOfObject:_,releaseStatesOfProgram:D,initAttributes:b,enableAttribute:g,disableUnusedAttributes:x}}function x0(i,t,e){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function o(l,c,f){f!==0&&(i.drawArraysInstanced(n,l,c,f),e.update(c,n,f))}function a(l,c,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,f);let u=0;for(let d=0;d<f;d++)u+=c[d];e.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function _0(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let D=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(D.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(D){return!(D!==fn&&n.convert(D)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(D){let _=D===un&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(D!==hn&&n.convert(D)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&D!==In&&!_)}function l(D){if(D==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";D="mediump"}return D==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",f=l(c);f!==c&&(Zt("WebGLRenderer:",c,"not supported, using",f,"instead."),c=f);let h=e.logarithmicDepthBuffer===!0,u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control");e.reversedDepthBuffer===!0&&u===!1&&Zt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),b=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),x=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),S=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=i.getParameter(i.MAX_SAMPLES),T=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:p,maxTextureSize:b,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:x,maxVaryings:M,maxFragmentUniforms:S,maxSamples:E,samples:T}}function v0(i){let t=this,e=null,n=0,s=!1,r=!1,o=new Pn,a=new jt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){let d=h.length!==0||u||n!==0||s;return s=u,n=h.length,d},this.beginShadows=function(){r=!0,f(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,u){e=f(h,u,0)},this.setState=function(h,u,d){let p=h.clippingPlanes,b=h.clipIntersection,g=h.clipShadows,m=i.get(h);if(!s||p===null||p.length===0||r&&!g)r?f(null):c();else{let x=r?0:n,M=x*4,S=m.clippingState||null;l.value=S,S=f(p,u,M,d);for(let E=0;E!==M;++E)S[E]=e[E];m.clippingState=S,this.numIntersection=b?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function f(h,u,d,p){let b=h!==null?h.length:0,g=null;if(b!==0){if(g=l.value,p!==!0||g===null){let m=d+b*4,x=u.matrixWorldInverse;a.getNormalMatrix(x),(g===null||g.length<m)&&(g=new Float32Array(m));for(let M=0,S=d;M!==b;++M,S+=4)o.copy(h[M]).applyMatrix4(x,a),o.normal.toArray(g,S),g[S+3]=o.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=b,t.numIntersection=0,g}}var Fi=4,jh=[.125,.215,.35,.446,.526,.582],ji=20,y0=256,Pr=new $n,Qh=new Bt,rc=null,oc=0,ac=0,lc=!1,b0=new V,Ba=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:o=256,position:a=b0}=r;rc=this._renderer.getRenderTarget(),oc=this._renderer.getActiveCubeFace(),ac=this._renderer.getActiveMipmapLevel(),lc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,s,l,a),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=nu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=eu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodMeshes.length;t++)this._lodMeshes[t].geometry.dispose()}_cleanup(t){this._renderer.setRenderTarget(rc,oc,ac),this._renderer.xr.enabled=lc,t.scissorTest=!1,Ds(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Li||t.mapping===Ji?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),rc=this._renderer.getRenderTarget(),oc=this._renderer.getActiveCubeFace(),ac=this._renderer.getActiveMipmapLevel(),lc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:be,minFilter:be,generateMipmaps:!1,type:un,format:fn,colorSpace:Ys,depthBuffer:!1},s=tu(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=tu(t,e,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=M0(r)),this._blurMaterial=w0(r,t,e),this._ggxMaterial=S0(r,t,e)}return s}_compileMaterial(t){let e=new le(new Me,t);this._renderer.compile(e,Pr)}_sceneToCubeUV(t,e,n,s,r){let l=new $e(90,1,e,n),c=[1,-1,1,1,1,1],f=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(Qh),h.toneMapping=Sn,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(s),h.clearDepth(),h.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new le(new As,new rr({name:"PMREM.Background",side:on,depthWrite:!1,depthTest:!1})));let b=this._backgroundBox,g=b.material,m=!1,x=t.background;x?x.isColor&&(g.color.copy(x),t.background=null,m=!0):(g.color.copy(Qh),m=!0);for(let M=0;M<6;M++){let S=M%3;S===0?(l.up.set(0,c[M],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+f[M],r.y,r.z)):S===1?(l.up.set(0,0,c[M]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+f[M],r.z)):(l.up.set(0,c[M],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+f[M]));let E=this._cubeSize;Ds(s,S*E,M>2?E:0,E,E),h.setRenderTarget(s),m&&h.render(b,l),h.render(t,l)}h.toneMapping=d,h.autoClear=u,t.background=x}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===Li||t.mapping===Ji;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=nu()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=eu());let r=s?this._cubemapMaterial:this._equirectMaterial,o=this._lodMeshes[0];o.material=r;let a=r.uniforms;a.envMap.value=t;let l=this._cubeSize;Ds(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(o,Pr)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(t,r-1,r);e.autoClear=n}_applyGGXFilter(t,e,n){let s=this._renderer,r=this._pingPongRenderTarget,o=this._ggxMaterial,a=this._lodMeshes[n];a.material=o;let l=o.uniforms,c=n/(this._lodMeshes.length-1),f=e/(this._lodMeshes.length-1),h=Math.sqrt(c*c-f*f),u=0+c*1.25,d=h*u,{_lodMax:p}=this,b=this._sizeLods[n],g=3*b*(n>p-Fi?n-p+Fi:0),m=4*(this._cubeSize-b);l.envMap.value=t.texture,l.roughness.value=d,l.mipInt.value=p-e,Ds(r,g,m,3*b,2*b),s.setRenderTarget(r),s.render(a,Pr),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=p-n,Ds(t,g,m,3*b,2*b),s.setRenderTarget(t),s.render(a,Pr)}_blur(t,e,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&$t("blur direction must be either latitudinal or longitudinal!");let f=3,h=this._lodMeshes[s];h.material=c;let u=c.uniforms,d=this._sizeLods[n]-1,p=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*ji-1),b=r/p,g=isFinite(r)?1+Math.floor(f*b):ji;g>ji&&Zt(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${ji}`);let m=[],x=0;for(let D=0;D<ji;++D){let _=D/b,v=Math.exp(-_*_/2);m.push(v),D===0?x+=v:D<g&&(x+=2*v)}for(let D=0;D<m.length;D++)m[D]=m[D]/x;u.envMap.value=t.texture,u.samples.value=g,u.weights.value=m,u.latitudinal.value=o==="latitudinal",a&&(u.poleAxis.value=a);let{_lodMax:M}=this;u.dTheta.value=p,u.mipInt.value=M-n;let S=this._sizeLods[s],E=3*S*(s>M-Fi?s-M+Fi:0),T=4*(this._cubeSize-S);Ds(e,E,T,3*S,2*S),l.setRenderTarget(e),l.render(h,Pr)}};function M0(i){let t=[],e=[],n=[],s=i,r=i-Fi+1+jh.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);t.push(a);let l=1/a;o>i-Fi?l=jh[o-i+Fi-1]:o===0&&(l=0),e.push(l);let c=1/(a-2),f=-c,h=1+c,u=[f,f,h,f,h,h,f,f,h,h,f,h],d=6,p=6,b=3,g=2,m=1,x=new Float32Array(b*p*d),M=new Float32Array(g*p*d),S=new Float32Array(m*p*d);for(let T=0;T<d;T++){let D=T%3*2/3-1,_=T>2?0:-1,v=[D,_,0,D+2/3,_,0,D+2/3,_+1,0,D,_,0,D+2/3,_+1,0,D,_+1,0];x.set(v,b*p*T),M.set(u,g*p*T);let w=[T,T,T,T,T,T];S.set(w,m*p*T)}let E=new Me;E.setAttribute("position",new Ue(x,b)),E.setAttribute("uv",new Ue(M,g)),E.setAttribute("faceIndex",new Ue(S,m)),n.push(new le(E,null)),s>Fi&&s--}return{lodMeshes:n,sizeLods:t,sigmas:e}}function tu(i,t,e){let n=new We(i,t,e);return n.texture.mapping=Mr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ds(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function S0(i,t,e){return new He({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:y0,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Va(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function w0(i,t,e){let n=new Float32Array(ji),s=new V(0,1,0);return new He({name:"SphericalGaussianBlur",defines:{n:ji,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Va(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function eu(){return new He({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Va(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function nu(){return new He({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Va(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function Va(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}var za=class extends We{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new ar(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new As(5,5,5),r=new He({name:"CubemapFromEquirect",uniforms:Ki(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:on,blending:Jn});r.uniforms.tEquirect.value=e;let o=new le(s,r),a=e.minFilter;return e.minFilter===Kn&&(e.minFilter=be),new Wo(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}};function T0(i){let t=new WeakMap,e=new WeakMap,n=null;function s(u,d=!1){return u==null?null:d?o(u):r(u)}function r(u){if(u&&u.isTexture){let d=u.mapping;if(d===Yo||d===Zo)if(t.has(u)){let p=t.get(u).texture;return a(p,u.mapping)}else{let p=u.image;if(p&&p.height>0){let b=new za(p.height);return b.fromEquirectangularTexture(i,u),t.set(u,b),u.addEventListener("dispose",c),a(b.texture,u.mapping)}else return null}}return u}function o(u){if(u&&u.isTexture){let d=u.mapping,p=d===Yo||d===Zo,b=d===Li||d===Ji;if(p||b){let g=e.get(u),m=g!==void 0?g.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==m)return n===null&&(n=new Ba(i)),g=p?n.fromEquirectangular(u,g):n.fromCubemap(u,g),g.texture.pmremVersion=u.pmremVersion,e.set(u,g),g.texture;if(g!==void 0)return g.texture;{let x=u.image;return p&&x&&x.height>0||b&&x&&l(x)?(n===null&&(n=new Ba(i)),g=p?n.fromEquirectangular(u):n.fromCubemap(u),g.texture.pmremVersion=u.pmremVersion,e.set(u,g),u.addEventListener("dispose",f),g.texture):null}}}return u}function a(u,d){return d===Yo?u.mapping=Li:d===Zo&&(u.mapping=Ji),u}function l(u){let d=0,p=6;for(let b=0;b<p;b++)u[b]!==void 0&&d++;return d===p}function c(u){let d=u.target;d.removeEventListener("dispose",c);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function f(u){let d=u.target;d.removeEventListener("dispose",f);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function h(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:h}}function A0(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&To("WebGLRenderer: "+n+" extension not supported."),s}}}function E0(i,t,e,n){let s={},r=new WeakMap;function o(h){let u=h.target;u.index!==null&&t.remove(u.index);for(let p in u.attributes)t.remove(u.attributes[p]);u.removeEventListener("dispose",o),delete s[u.id];let d=r.get(u);d&&(t.remove(d),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function a(h,u){return s[u.id]===!0||(u.addEventListener("dispose",o),s[u.id]=!0,e.memory.geometries++),u}function l(h){let u=h.attributes;for(let d in u)t.update(u[d],i.ARRAY_BUFFER)}function c(h){let u=[],d=h.index,p=h.attributes.position,b=0;if(p===void 0)return;if(d!==null){let x=d.array;b=d.version;for(let M=0,S=x.length;M<S;M+=3){let E=x[M+0],T=x[M+1],D=x[M+2];u.push(E,T,T,D,D,E)}}else{let x=p.array;b=p.version;for(let M=0,S=x.length/3-1;M<S;M+=3){let E=M+0,T=M+1,D=M+2;u.push(E,T,T,D,D,E)}}let g=new(p.count>=65535?ir:nr)(u,1);g.version=b;let m=r.get(h);m&&t.remove(m),r.set(h,g)}function f(h){let u=r.get(h);if(u){let d=h.index;d!==null&&u.version<d.version&&c(h)}else c(h);return r.get(h)}return{get:a,update:l,getWireframeAttribute:f}}function C0(i,t,e){let n;function s(h){n=h}let r,o;function a(h){r=h.type,o=h.bytesPerElement}function l(h,u){i.drawElements(n,u,r,h*o),e.update(u,n,1)}function c(h,u,d){d!==0&&(i.drawElementsInstanced(n,u,r,h*o,d),e.update(u,n,d))}function f(h,u,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,h,0,d);let b=0;for(let g=0;g<d;g++)b+=u[g];e.update(b,n,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=f}function R0(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:$t("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function P0(i,t,e){let n=new WeakMap,s=new Ae;function r(o,a,l){let c=o.morphTargetInfluences,f=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=f!==void 0?f.length:0,u=n.get(a);if(u===void 0||u.count!==h){let v=function(){D.dispose(),n.delete(a),a.removeEventListener("dispose",v)};u!==void 0&&u.texture.dispose();let d=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,b=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],x=a.morphAttributes.color||[],M=0;d===!0&&(M=1),p===!0&&(M=2),b===!0&&(M=3);let S=a.attributes.position.count*M,E=1;S>t.maxTextureSize&&(E=Math.ceil(S/t.maxTextureSize),S=t.maxTextureSize);let T=new Float32Array(S*E*4*h),D=new Ks(T,S,E,h);D.type=In,D.needsUpdate=!0;let _=M*4;for(let w=0;w<h;w++){let A=g[w],P=m[w],U=x[w],B=S*E*4*w;for(let N=0;N<A.count;N++){let F=N*_;d===!0&&(s.fromBufferAttribute(A,N),T[B+F+0]=s.x,T[B+F+1]=s.y,T[B+F+2]=s.z,T[B+F+3]=0),p===!0&&(s.fromBufferAttribute(P,N),T[B+F+4]=s.x,T[B+F+5]=s.y,T[B+F+6]=s.z,T[B+F+7]=0),b===!0&&(s.fromBufferAttribute(U,N),T[B+F+8]=s.x,T[B+F+9]=s.y,T[B+F+10]=s.z,T[B+F+11]=U.itemSize===4?s.w:1)}}u={count:h,texture:D,size:new Xt(S,E)},n.set(a,u),a.addEventListener("dispose",v)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let d=0;for(let b=0;b<c.length;b++)d+=c[b];let p=a.morphTargetsRelative?1:1-d;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function I0(i,t,e,n,s){let r=new WeakMap;function o(c){let f=s.render.frame,h=c.geometry,u=t.get(c,h);if(r.get(u)!==f&&(t.update(u),r.set(u,f)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==f&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,f))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==f&&(d.update(),r.set(d,f))}return u}function a(){r=new WeakMap}function l(c){let f=c.target;f.removeEventListener("dispose",l),n.releaseStatesOfObject(f),e.remove(f.instanceMatrix),f.instanceColor!==null&&e.remove(f.instanceColor)}return{update:o,dispose:a}}var D0={[Bl]:"LINEAR_TONE_MAPPING",[zl]:"REINHARD_TONE_MAPPING",[kl]:"CINEON_TONE_MAPPING",[Vl]:"ACES_FILMIC_TONE_MAPPING",[Hl]:"AGX_TONE_MAPPING",[Wl]:"NEUTRAL_TONE_MAPPING",[Gl]:"CUSTOM_TONE_MAPPING"};function L0(i,t,e,n,s){let r=new We(t,e,{type:i,depthBuffer:n,stencilBuffer:s,depthTexture:n?new kn(t,e):void 0}),o=new We(t,e,{type:un,depthBuffer:!1,stencilBuffer:!1}),a=new Me;a.setAttribute("position",new ee([-1,3,0,-1,-1,0,3,-1,0],3)),a.setAttribute("uv",new ee([0,2,0,0,2,0],2));let l=new Io({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),c=new le(a,l),f=new $n(-1,1,1,-1,0,1),h=null,u=null,d=!1,p,b=null,g=[],m=!1;this.setSize=function(x,M){r.setSize(x,M),o.setSize(x,M);for(let S=0;S<g.length;S++){let E=g[S];E.setSize&&E.setSize(x,M)}},this.setEffects=function(x){g=x,m=g.length>0&&g[0].isRenderPass===!0;let M=r.width,S=r.height;for(let E=0;E<g.length;E++){let T=g[E];T.setSize&&T.setSize(M,S)}},this.begin=function(x,M){if(d||x.toneMapping===Sn&&g.length===0)return!1;if(b=M,M!==null){let S=M.width,E=M.height;(r.width!==S||r.height!==E)&&this.setSize(S,E)}return m===!1&&x.setRenderTarget(r),p=x.toneMapping,x.toneMapping=Sn,!0},this.hasRenderPass=function(){return m},this.end=function(x,M){x.toneMapping=p,d=!0;let S=r,E=o;for(let T=0;T<g.length;T++){let D=g[T];if(D.enabled!==!1&&(D.render(x,E,S,M),D.needsSwap!==!1)){let _=S;S=E,E=_}}if(h!==x.outputColorSpace||u!==x.toneMapping){h=x.outputColorSpace,u=x.toneMapping,l.defines={},oe.getTransfer(h)===he&&(l.defines.SRGB_TRANSFER="");let T=D0[u];T&&(l.defines[T]=""),l.needsUpdate=!0}l.uniforms.tDiffuse.value=S.texture,x.setRenderTarget(b),x.render(c,f),b=null,d=!1},this.isCompositing=function(){return d},this.dispose=function(){r.depthTexture&&r.depthTexture.dispose(),r.dispose(),o.dispose(),a.dispose(),l.dispose()}}var Mu=new sn,uc=new kn(1,1),Su=new Ks,wu=new Co,Tu=new ar,iu=[],su=[],ru=new Float32Array(16),ou=new Float32Array(9),au=new Float32Array(4);function Ns(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=iu[s];if(r===void 0&&(r=new Float32Array(s),iu[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Oe(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Be(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Ga(i,t){let e=su[t];e===void 0&&(e=new Int32Array(t),su[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function N0(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function U0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;i.uniform2fv(this.addr,t),Be(e,t)}}function F0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Oe(e,t))return;i.uniform3fv(this.addr,t),Be(e,t)}}function O0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;i.uniform4fv(this.addr,t),Be(e,t)}}function B0(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Oe(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Be(e,t)}else{if(Oe(e,n))return;au.set(n),i.uniformMatrix2fv(this.addr,!1,au),Be(e,n)}}function z0(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Oe(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Be(e,t)}else{if(Oe(e,n))return;ou.set(n),i.uniformMatrix3fv(this.addr,!1,ou),Be(e,n)}}function k0(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Oe(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Be(e,t)}else{if(Oe(e,n))return;ru.set(n),i.uniformMatrix4fv(this.addr,!1,ru),Be(e,n)}}function V0(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function G0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;i.uniform2iv(this.addr,t),Be(e,t)}}function H0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Oe(e,t))return;i.uniform3iv(this.addr,t),Be(e,t)}}function W0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;i.uniform4iv(this.addr,t),Be(e,t)}}function X0(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function q0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;i.uniform2uiv(this.addr,t),Be(e,t)}}function Y0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Oe(e,t))return;i.uniform3uiv(this.addr,t),Be(e,t)}}function Z0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;i.uniform4uiv(this.addr,t),Be(e,t)}}function $0(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(uc.compareFunction=e.isReversedDepthBuffer()?Ua:Na,r=uc):r=Mu,e.setTexture2D(t||r,s)}function J0(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||wu,s)}function K0(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Tu,s)}function j0(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Su,s)}function Q0(i){switch(i){case 5126:return N0;case 35664:return U0;case 35665:return F0;case 35666:return O0;case 35674:return B0;case 35675:return z0;case 35676:return k0;case 5124:case 35670:return V0;case 35667:case 35671:return G0;case 35668:case 35672:return H0;case 35669:case 35673:return W0;case 5125:return X0;case 36294:return q0;case 36295:return Y0;case 36296:return Z0;case 35678:case 36198:case 36298:case 36306:case 35682:return $0;case 35679:case 36299:case 36307:return J0;case 35680:case 36300:case 36308:case 36293:return K0;case 36289:case 36303:case 36311:case 36292:return j0}}function tg(i,t){i.uniform1fv(this.addr,t)}function eg(i,t){let e=Ns(t,this.size,2);i.uniform2fv(this.addr,e)}function ng(i,t){let e=Ns(t,this.size,3);i.uniform3fv(this.addr,e)}function ig(i,t){let e=Ns(t,this.size,4);i.uniform4fv(this.addr,e)}function sg(i,t){let e=Ns(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function rg(i,t){let e=Ns(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function og(i,t){let e=Ns(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function ag(i,t){i.uniform1iv(this.addr,t)}function lg(i,t){i.uniform2iv(this.addr,t)}function cg(i,t){i.uniform3iv(this.addr,t)}function hg(i,t){i.uniform4iv(this.addr,t)}function ug(i,t){i.uniform1uiv(this.addr,t)}function fg(i,t){i.uniform2uiv(this.addr,t)}function dg(i,t){i.uniform3uiv(this.addr,t)}function pg(i,t){i.uniform4uiv(this.addr,t)}function mg(i,t,e){let n=this.cache,s=t.length,r=Ga(e,s);Oe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=uc:o=Mu;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||o,r[a])}function gg(i,t,e){let n=this.cache,s=t.length,r=Ga(e,s);Oe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||wu,r[o])}function xg(i,t,e){let n=this.cache,s=t.length,r=Ga(e,s);Oe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||Tu,r[o])}function _g(i,t,e){let n=this.cache,s=t.length,r=Ga(e,s);Oe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Su,r[o])}function vg(i){switch(i){case 5126:return tg;case 35664:return eg;case 35665:return ng;case 35666:return ig;case 35674:return sg;case 35675:return rg;case 35676:return og;case 5124:case 35670:return ag;case 35667:case 35671:return lg;case 35668:case 35672:return cg;case 35669:case 35673:return hg;case 5125:return ug;case 36294:return fg;case 36295:return dg;case 36296:return pg;case 35678:case 36198:case 36298:case 36306:case 35682:return mg;case 35679:case 36299:case 36307:return gg;case 35680:case 36300:case 36308:case 36293:return xg;case 36289:case 36303:case 36311:case 36292:return _g}}var fc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Q0(e.type)}},dc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=vg(e.type)}},pc=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},cc=/(\w+)(\])?(\[|\.)?/g;function lu(i,t){i.seq.push(t),i.map[t.id]=t}function yg(i,t,e){let n=i.name,s=n.length;for(cc.lastIndex=0;;){let r=cc.exec(n),o=cc.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){lu(e,c===void 0?new fc(a,i,t):new dc(a,i,t));break}else{let h=e.map[a];h===void 0&&(h=new pc(a),lu(e,h)),e=h}}}var Ls=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=t.getActiveUniform(e,o),l=t.getUniformLocation(e,a.name);yg(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function cu(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var bg=37297,Mg=0;function Sg(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var hu=new jt;function wg(i){oe._getMatrix(hu,oe.workingColorSpace,i);let t=`mat3( ${hu.elements.map(e=>e.toFixed(4))} )`;switch(oe.getTransfer(i)){case Zs:return[t,"LinearTransferOETF"];case he:return[t,"sRGBTransferOETF"];default:return Zt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function uu(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+Sg(i.getShaderSource(t),a)}else return r}function Tg(i,t){let e=wg(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}var Ag={[Bl]:"Linear",[zl]:"Reinhard",[kl]:"Cineon",[Vl]:"ACESFilmic",[Hl]:"AgX",[Wl]:"Neutral",[Gl]:"Custom"};function Eg(i,t){let e=Ag[t];return e===void 0?(Zt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Oa=new V;function Cg(){oe.getLuminanceCoefficients(Oa);let i=Oa.x.toFixed(4),t=Oa.y.toFixed(4),e=Oa.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Rg(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Dr).join(`
`)}function Pg(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Ig(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function Dr(i){return i!==""}function fu(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function du(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Dg=/^[ \t]*#include +<([\w\d./]+)>/gm;function mc(i){return i.replace(Dg,Ng)}var Lg=new Map;function Ng(i,t){let e=te[t];if(e===void 0){let n=Lg.get(t);if(n!==void 0)e=te[n],Zt('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return mc(e)}var Ug=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function pu(i){return i.replace(Ug,Fg)}function Fg(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function mu(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var Og={[$i]:"SHADOWMAP_TYPE_PCF",[Rs]:"SHADOWMAP_TYPE_VSM"};function Bg(i){return Og[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var zg={[Li]:"ENVMAP_TYPE_CUBE",[Ji]:"ENVMAP_TYPE_CUBE",[Mr]:"ENVMAP_TYPE_CUBE_UV"};function kg(i){return i.envMap===!1?"ENVMAP_TYPE_CUBE":zg[i.envMapMode]||"ENVMAP_TYPE_CUBE"}var Vg={[Ji]:"ENVMAP_MODE_REFRACTION"};function Gg(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Vg[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Hg={[qo]:"ENVMAP_BLENDING_MULTIPLY",[Ph]:"ENVMAP_BLENDING_MIX",[Ih]:"ENVMAP_BLENDING_ADD"};function Wg(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Hg[i.combine]||"ENVMAP_BLENDING_NONE"}function Xg(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function qg(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=Bg(e),c=kg(e),f=Gg(e),h=Wg(e),u=Xg(e),d=Rg(e),p=Pg(r),b=s.createProgram(),g,m,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(Dr).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(Dr).join(`
`),m.length>0&&(m+=`
`)):(g=[mu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+f:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Dr).join(`
`),m=[mu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+f:"",e.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Sn?"#define TONE_MAPPING":"",e.toneMapping!==Sn?te.tonemapping_pars_fragment:"",e.toneMapping!==Sn?Eg("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",te.colorspace_pars_fragment,Tg("linearToOutputTexel",e.outputColorSpace),Cg(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Dr).join(`
`)),o=mc(o),o=fu(o,e),o=du(o,e),a=mc(a),a=fu(a,e),a=du(a,e),o=pu(o),a=pu(a),e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,g=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===jl?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===jl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let M=x+g+o,S=x+m+a,E=cu(s,s.VERTEX_SHADER,M),T=cu(s,s.FRAGMENT_SHADER,S);s.attachShader(b,E),s.attachShader(b,T),e.index0AttributeName!==void 0?s.bindAttribLocation(b,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(b,0,"position"),s.linkProgram(b);function D(A){if(i.debug.checkShaderErrors){let P=s.getProgramInfoLog(b)||"",U=s.getShaderInfoLog(E)||"",B=s.getShaderInfoLog(T)||"",N=P.trim(),F=U.trim(),O=B.trim(),L=!0,G=!0;if(s.getProgramParameter(b,s.LINK_STATUS)===!1)if(L=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,b,E,T);else{let H=uu(s,E,"vertex"),nt=uu(s,T,"fragment");$t("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(b,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+N+`
`+H+`
`+nt)}else N!==""?Zt("WebGLProgram: Program Info Log:",N):(F===""||O==="")&&(G=!1);G&&(A.diagnostics={runnable:L,programLog:N,vertexShader:{log:F,prefix:g},fragmentShader:{log:O,prefix:m}})}s.deleteShader(E),s.deleteShader(T),_=new Ls(s,b),v=Ig(s,b)}let _;this.getUniforms=function(){return _===void 0&&D(this),_};let v;this.getAttributes=function(){return v===void 0&&D(this),v};let w=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return w===!1&&(w=s.getProgramParameter(b,bg)),w},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(b),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Mg++,this.cacheKey=t,this.usedTimes=1,this.program=b,this.vertexShader=E,this.fragmentShader=T,this}var Yg=0,gc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new xc(t),e.set(t,n)),n}},xc=class{constructor(t){this.id=Yg++,this.code=t,this.usedTimes=0}};function Zg(i){return i===Ui||i===Cr||i===Rr}function $g(i,t,e,n,s,r){let o=new js,a=new gc,l=new Set,c=[],f=new Map,h=n.logarithmicDepthBuffer,u=n.precision,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(_){return l.add(_),_===0?"uv":`uv${_}`}function b(_,v,w,A,P,U){let B=A.fog,N=P.geometry,F=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?A.environment:null,O=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,L=t.get(_.envMap||F,O),G=L&&L.mapping===Mr?L.image.height:null,H=d[_.type];_.precision!==null&&(u=n.getMaxPrecision(_.precision),u!==_.precision&&Zt("WebGLProgram.getParameters:",_.precision,"not supported, using",u,"instead."));let nt=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,rt=nt!==void 0?nt.length:0,wt=0;N.morphAttributes.position!==void 0&&(wt=1),N.morphAttributes.normal!==void 0&&(wt=2),N.morphAttributes.color!==void 0&&(wt=3);let Rt,xt,J,k;if(H){let Kt=Qn[H];Rt=Kt.vertexShader,xt=Kt.fragmentShader}else Rt=_.vertexShader,xt=_.fragmentShader,a.update(_),J=a.getVertexShaderID(_),k=a.getFragmentShaderID(_);let $=i.getRenderTarget(),gt=i.state.buffers.depth.getReversed(),Y=P.isInstancedMesh===!0,Mt=P.isBatchedMesh===!0,Ct=!!_.map,bt=!!_.matcap,Vt=!!L,ot=!!_.aoMap,yt=!!_.lightMap,Et=!!_.bumpMap,At=!!_.normalMap,K=!!_.displacementMap,I=!!_.emissiveMap,_t=!!_.metalnessMap,vt=!!_.roughnessMap,Dt=_.anisotropy>0,ct=_.clearcoat>0,Yt=_.dispersion>0,R=_.iridescence>0,y=_.sheen>0,X=_.transmission>0,st=Dt&&!!_.anisotropyMap,ht=ct&&!!_.clearcoatMap,ut=ct&&!!_.clearcoatNormalMap,Q=ct&&!!_.clearcoatRoughnessMap,W=R&&!!_.iridescenceMap,Z=R&&!!_.iridescenceThicknessMap,at=y&&!!_.sheenColorMap,St=y&&!!_.sheenRoughnessMap,pt=!!_.specularMap,dt=!!_.specularColorMap,Lt=!!_.specularIntensityMap,Ot=X&&!!_.transmissionMap,Gt=X&&!!_.thicknessMap,z=!!_.gradientMap,mt=!!_.alphaMap,it=_.alphaTest>0,Pt=!!_.alphaHash,Tt=!!_.extensions,ft=Sn;_.toneMapped&&($===null||$.isXRRenderTarget===!0)&&(ft=i.toneMapping);let It={shaderID:H,shaderType:_.type,shaderName:_.name,vertexShader:Rt,fragmentShader:xt,defines:_.defines,customVertexShaderID:J,customFragmentShaderID:k,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:u,batching:Mt,batchingColor:Mt&&P._colorsTexture!==null,instancing:Y,instancingColor:Y&&P.instanceColor!==null,instancingMorph:Y&&P.morphTexture!==null,outputColorSpace:$===null?i.outputColorSpace:$.isXRRenderTarget===!0?$.texture.colorSpace:oe.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Ct,matcap:bt,envMap:Vt,envMapMode:Vt&&L.mapping,envMapCubeUVHeight:G,aoMap:ot,lightMap:yt,bumpMap:Et,normalMap:At,displacementMap:K,emissiveMap:I,normalMapObjectSpace:At&&_.normalMapType===Nh,normalMapTangentSpace:At&&_.normalMapType===La,packedNormalMap:At&&_.normalMapType===La&&Zg(_.normalMap.format),metalnessMap:_t,roughnessMap:vt,anisotropy:Dt,anisotropyMap:st,clearcoat:ct,clearcoatMap:ht,clearcoatNormalMap:ut,clearcoatRoughnessMap:Q,dispersion:Yt,iridescence:R,iridescenceMap:W,iridescenceThicknessMap:Z,sheen:y,sheenColorMap:at,sheenRoughnessMap:St,specularMap:pt,specularColorMap:dt,specularIntensityMap:Lt,transmission:X,transmissionMap:Ot,thicknessMap:Gt,gradientMap:z,opaque:_.transparent===!1&&_.blending===Xi&&_.alphaToCoverage===!1,alphaMap:mt,alphaTest:it,alphaHash:Pt,combine:_.combine,mapUv:Ct&&p(_.map.channel),aoMapUv:ot&&p(_.aoMap.channel),lightMapUv:yt&&p(_.lightMap.channel),bumpMapUv:Et&&p(_.bumpMap.channel),normalMapUv:At&&p(_.normalMap.channel),displacementMapUv:K&&p(_.displacementMap.channel),emissiveMapUv:I&&p(_.emissiveMap.channel),metalnessMapUv:_t&&p(_.metalnessMap.channel),roughnessMapUv:vt&&p(_.roughnessMap.channel),anisotropyMapUv:st&&p(_.anisotropyMap.channel),clearcoatMapUv:ht&&p(_.clearcoatMap.channel),clearcoatNormalMapUv:ut&&p(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Q&&p(_.clearcoatRoughnessMap.channel),iridescenceMapUv:W&&p(_.iridescenceMap.channel),iridescenceThicknessMapUv:Z&&p(_.iridescenceThicknessMap.channel),sheenColorMapUv:at&&p(_.sheenColorMap.channel),sheenRoughnessMapUv:St&&p(_.sheenRoughnessMap.channel),specularMapUv:pt&&p(_.specularMap.channel),specularColorMapUv:dt&&p(_.specularColorMap.channel),specularIntensityMapUv:Lt&&p(_.specularIntensityMap.channel),transmissionMapUv:Ot&&p(_.transmissionMap.channel),thicknessMapUv:Gt&&p(_.thicknessMap.channel),alphaMapUv:mt&&p(_.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(At||Dt),vertexNormals:!!N.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!N.attributes.uv&&(Ct||mt),fog:!!B,useFog:_.fog===!0,fogExp2:!!B&&B.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||N.attributes.normal===void 0&&At===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:gt,skinning:P.isSkinnedMesh===!0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:rt,morphTextureStride:wt,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbes:v.numLightProbes,numLightProbeGrids:U.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&w.length>0,shadowMapType:i.shadowMap.type,toneMapping:ft,decodeVideoTexture:Ct&&_.map.isVideoTexture===!0&&oe.getTransfer(_.map.colorSpace)===he,decodeVideoTextureEmissive:I&&_.emissiveMap.isVideoTexture===!0&&oe.getTransfer(_.emissiveMap.colorSpace)===he,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===je,flipSided:_.side===on,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Tt&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Tt&&_.extensions.multiDraw===!0||Mt)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return It.vertexUv1s=l.has(1),It.vertexUv2s=l.has(2),It.vertexUv3s=l.has(3),l.clear(),It}function g(_){let v=[];if(_.shaderID?v.push(_.shaderID):(v.push(_.customVertexShaderID),v.push(_.customFragmentShaderID)),_.defines!==void 0)for(let w in _.defines)v.push(w),v.push(_.defines[w]);return _.isRawShaderMaterial===!1&&(m(v,_),x(v,_),v.push(i.outputColorSpace)),v.push(_.customProgramCacheKey),v.join()}function m(_,v){_.push(v.precision),_.push(v.outputColorSpace),_.push(v.envMapMode),_.push(v.envMapCubeUVHeight),_.push(v.mapUv),_.push(v.alphaMapUv),_.push(v.lightMapUv),_.push(v.aoMapUv),_.push(v.bumpMapUv),_.push(v.normalMapUv),_.push(v.displacementMapUv),_.push(v.emissiveMapUv),_.push(v.metalnessMapUv),_.push(v.roughnessMapUv),_.push(v.anisotropyMapUv),_.push(v.clearcoatMapUv),_.push(v.clearcoatNormalMapUv),_.push(v.clearcoatRoughnessMapUv),_.push(v.iridescenceMapUv),_.push(v.iridescenceThicknessMapUv),_.push(v.sheenColorMapUv),_.push(v.sheenRoughnessMapUv),_.push(v.specularMapUv),_.push(v.specularColorMapUv),_.push(v.specularIntensityMapUv),_.push(v.transmissionMapUv),_.push(v.thicknessMapUv),_.push(v.combine),_.push(v.fogExp2),_.push(v.sizeAttenuation),_.push(v.morphTargetsCount),_.push(v.morphAttributeCount),_.push(v.numDirLights),_.push(v.numPointLights),_.push(v.numSpotLights),_.push(v.numSpotLightMaps),_.push(v.numHemiLights),_.push(v.numRectAreaLights),_.push(v.numDirLightShadows),_.push(v.numPointLightShadows),_.push(v.numSpotLightShadows),_.push(v.numSpotLightShadowsWithMaps),_.push(v.numLightProbes),_.push(v.shadowMapType),_.push(v.toneMapping),_.push(v.numClippingPlanes),_.push(v.numClipIntersection),_.push(v.depthPacking)}function x(_,v){o.disableAll(),v.instancing&&o.enable(0),v.instancingColor&&o.enable(1),v.instancingMorph&&o.enable(2),v.matcap&&o.enable(3),v.envMap&&o.enable(4),v.normalMapObjectSpace&&o.enable(5),v.normalMapTangentSpace&&o.enable(6),v.clearcoat&&o.enable(7),v.iridescence&&o.enable(8),v.alphaTest&&o.enable(9),v.vertexColors&&o.enable(10),v.vertexAlphas&&o.enable(11),v.vertexUv1s&&o.enable(12),v.vertexUv2s&&o.enable(13),v.vertexUv3s&&o.enable(14),v.vertexTangents&&o.enable(15),v.anisotropy&&o.enable(16),v.alphaHash&&o.enable(17),v.batching&&o.enable(18),v.dispersion&&o.enable(19),v.batchingColor&&o.enable(20),v.gradientMap&&o.enable(21),v.packedNormalMap&&o.enable(22),v.vertexNormals&&o.enable(23),_.push(o.mask),o.disableAll(),v.fog&&o.enable(0),v.useFog&&o.enable(1),v.flatShading&&o.enable(2),v.logarithmicDepthBuffer&&o.enable(3),v.reversedDepthBuffer&&o.enable(4),v.skinning&&o.enable(5),v.morphTargets&&o.enable(6),v.morphNormals&&o.enable(7),v.morphColors&&o.enable(8),v.premultipliedAlpha&&o.enable(9),v.shadowMapEnabled&&o.enable(10),v.doubleSided&&o.enable(11),v.flipSided&&o.enable(12),v.useDepthPacking&&o.enable(13),v.dithering&&o.enable(14),v.transmission&&o.enable(15),v.sheen&&o.enable(16),v.opaque&&o.enable(17),v.pointsUvs&&o.enable(18),v.decodeVideoTexture&&o.enable(19),v.decodeVideoTextureEmissive&&o.enable(20),v.alphaToCoverage&&o.enable(21),v.numLightProbeGrids>0&&o.enable(22),_.push(o.mask)}function M(_){let v=d[_.type],w;if(v){let A=Qn[v];w=Jh.clone(A.uniforms)}else w=_.uniforms;return w}function S(_,v){let w=f.get(v);return w!==void 0?++w.usedTimes:(w=new qg(i,v,_,s),c.push(w),f.set(v,w)),w}function E(_){if(--_.usedTimes===0){let v=c.indexOf(_);c[v]=c[c.length-1],c.pop(),f.delete(_.cacheKey),_.destroy()}}function T(_){a.remove(_)}function D(){a.dispose()}return{getParameters:b,getProgramCacheKey:g,getUniforms:M,acquireProgram:S,releaseProgram:E,releaseShaderCache:T,programs:c,dispose:D}}function Jg(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Kg(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function gu(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function xu(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(u){let d=0;return u.isInstancedMesh&&(d+=2),u.isSkinnedMesh&&(d+=1),d}function a(u,d,p,b,g,m){let x=i[t];return x===void 0?(x={id:u.id,object:u,geometry:d,material:p,materialVariant:o(u),groupOrder:b,renderOrder:u.renderOrder,z:g,group:m},i[t]=x):(x.id=u.id,x.object=u,x.geometry=d,x.material=p,x.materialVariant=o(u),x.groupOrder=b,x.renderOrder=u.renderOrder,x.z=g,x.group=m),t++,x}function l(u,d,p,b,g,m){let x=a(u,d,p,b,g,m);p.transmission>0?n.push(x):p.transparent===!0?s.push(x):e.push(x)}function c(u,d,p,b,g,m){let x=a(u,d,p,b,g,m);p.transmission>0?n.unshift(x):p.transparent===!0?s.unshift(x):e.unshift(x)}function f(u,d){e.length>1&&e.sort(u||Kg),n.length>1&&n.sort(d||gu),s.length>1&&s.sort(d||gu)}function h(){for(let u=t,d=i.length;u<d;u++){let p=i[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:h,sort:f}}function jg(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new xu,i.set(n,[o])):s>=r.length?(o=new xu,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function Qg(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new V,color:new Bt};break;case"SpotLight":e={position:new V,direction:new V,color:new Bt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new V,color:new Bt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new V,skyColor:new Bt,groundColor:new Bt};break;case"RectAreaLight":e={color:new Bt,position:new V,halfWidth:new V,halfHeight:new V};break}return i[t.id]=e,e}}}function tx(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var ex=0;function nx(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function ix(i){let t=new Qg,e=tx(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new V);let s=new V,r=new re,o=new re;function a(c){let f=0,h=0,u=0;for(let v=0;v<9;v++)n.probe[v].set(0,0,0);let d=0,p=0,b=0,g=0,m=0,x=0,M=0,S=0,E=0,T=0,D=0;c.sort(nx);for(let v=0,w=c.length;v<w;v++){let A=c[v],P=A.color,U=A.intensity,B=A.distance,N=null;if(A.shadow&&A.shadow.map&&(A.shadow.map.texture.format===Ui?N=A.shadow.map.texture:N=A.shadow.map.depthTexture||A.shadow.map.texture),A.isAmbientLight)f+=P.r*U,h+=P.g*U,u+=P.b*U;else if(A.isLightProbe){for(let F=0;F<9;F++)n.probe[F].addScaledVector(A.sh.coefficients[F],U);D++}else if(A.isDirectionalLight){let F=t.get(A);if(F.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){let O=A.shadow,L=e.get(A);L.shadowIntensity=O.intensity,L.shadowBias=O.bias,L.shadowNormalBias=O.normalBias,L.shadowRadius=O.radius,L.shadowMapSize=O.mapSize,n.directionalShadow[d]=L,n.directionalShadowMap[d]=N,n.directionalShadowMatrix[d]=A.shadow.matrix,x++}n.directional[d]=F,d++}else if(A.isSpotLight){let F=t.get(A);F.position.setFromMatrixPosition(A.matrixWorld),F.color.copy(P).multiplyScalar(U),F.distance=B,F.coneCos=Math.cos(A.angle),F.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),F.decay=A.decay,n.spot[b]=F;let O=A.shadow;if(A.map&&(n.spotLightMap[E]=A.map,E++,O.updateMatrices(A),A.castShadow&&T++),n.spotLightMatrix[b]=O.matrix,A.castShadow){let L=e.get(A);L.shadowIntensity=O.intensity,L.shadowBias=O.bias,L.shadowNormalBias=O.normalBias,L.shadowRadius=O.radius,L.shadowMapSize=O.mapSize,n.spotShadow[b]=L,n.spotShadowMap[b]=N,S++}b++}else if(A.isRectAreaLight){let F=t.get(A);F.color.copy(P).multiplyScalar(U),F.halfWidth.set(A.width*.5,0,0),F.halfHeight.set(0,A.height*.5,0),n.rectArea[g]=F,g++}else if(A.isPointLight){let F=t.get(A);if(F.color.copy(A.color).multiplyScalar(A.intensity),F.distance=A.distance,F.decay=A.decay,A.castShadow){let O=A.shadow,L=e.get(A);L.shadowIntensity=O.intensity,L.shadowBias=O.bias,L.shadowNormalBias=O.normalBias,L.shadowRadius=O.radius,L.shadowMapSize=O.mapSize,L.shadowCameraNear=O.camera.near,L.shadowCameraFar=O.camera.far,n.pointShadow[p]=L,n.pointShadowMap[p]=N,n.pointShadowMatrix[p]=A.shadow.matrix,M++}n.point[p]=F,p++}else if(A.isHemisphereLight){let F=t.get(A);F.skyColor.copy(A.color).multiplyScalar(U),F.groundColor.copy(A.groundColor).multiplyScalar(U),n.hemi[m]=F,m++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Nt.LTC_FLOAT_1,n.rectAreaLTC2=Nt.LTC_FLOAT_2):(n.rectAreaLTC1=Nt.LTC_HALF_1,n.rectAreaLTC2=Nt.LTC_HALF_2)),n.ambient[0]=f,n.ambient[1]=h,n.ambient[2]=u;let _=n.hash;(_.directionalLength!==d||_.pointLength!==p||_.spotLength!==b||_.rectAreaLength!==g||_.hemiLength!==m||_.numDirectionalShadows!==x||_.numPointShadows!==M||_.numSpotShadows!==S||_.numSpotMaps!==E||_.numLightProbes!==D)&&(n.directional.length=d,n.spot.length=b,n.rectArea.length=g,n.point.length=p,n.hemi.length=m,n.directionalShadow.length=x,n.directionalShadowMap.length=x,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=S,n.spotShadowMap.length=S,n.directionalShadowMatrix.length=x,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=S+E-T,n.spotLightMap.length=E,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=D,_.directionalLength=d,_.pointLength=p,_.spotLength=b,_.rectAreaLength=g,_.hemiLength=m,_.numDirectionalShadows=x,_.numPointShadows=M,_.numSpotShadows=S,_.numSpotMaps=E,_.numLightProbes=D,n.version=ex++)}function l(c,f){let h=0,u=0,d=0,p=0,b=0,g=f.matrixWorldInverse;for(let m=0,x=c.length;m<x;m++){let M=c[m];if(M.isDirectionalLight){let S=n.directional[h];S.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(g),h++}else if(M.isSpotLight){let S=n.spot[d];S.position.setFromMatrixPosition(M.matrixWorld),S.position.applyMatrix4(g),S.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(g),d++}else if(M.isRectAreaLight){let S=n.rectArea[p];S.position.setFromMatrixPosition(M.matrixWorld),S.position.applyMatrix4(g),o.identity(),r.copy(M.matrixWorld),r.premultiply(g),o.extractRotation(r),S.halfWidth.set(M.width*.5,0,0),S.halfHeight.set(0,M.height*.5,0),S.halfWidth.applyMatrix4(o),S.halfHeight.applyMatrix4(o),p++}else if(M.isPointLight){let S=n.point[u];S.position.setFromMatrixPosition(M.matrixWorld),S.position.applyMatrix4(g),u++}else if(M.isHemisphereLight){let S=n.hemi[b];S.direction.setFromMatrixPosition(M.matrixWorld),S.direction.transformDirection(g),b++}}}return{setup:a,setupView:l,state:n}}function _u(i){let t=new ix(i),e=[],n=[],s=[];function r(u){h.camera=u,e.length=0,n.length=0,s.length=0}function o(u){e.push(u)}function a(u){n.push(u)}function l(u){s.push(u)}function c(){t.setup(e)}function f(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:f,pushLight:o,pushShadow:a,pushLightProbeGrid:l}}function sx(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new _u(i),t.set(s,[a])):r>=o.length?(a=new _u(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var rx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ox=`uniform sampler2D shadow_pass;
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
}`,ax=[new V(1,0,0),new V(-1,0,0),new V(0,1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1)],lx=[new V(0,-1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1),new V(0,-1,0),new V(0,-1,0)],vu=new re,Ir=new V,hc=new V;function cx(i,t,e){let n=new Ts,s=new Xt,r=new Xt,o=new Ae,a=new Do,l=new Lo,c={},f=e.maxTextureSize,h={[fi]:on,[on]:fi,[je]:je},u=new He({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Xt},radius:{value:4}},vertexShader:rx,fragmentShader:ox}),d=u.clone();d.defines.HORIZONTAL_PASS=1;let p=new Me;p.setAttribute("position",new Ue(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new le(p,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=$i;let m=this.type;this.render=function(T,D,_){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||T.length===0)return;this.type===uh&&(Zt("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),this.type=$i);let v=i.getRenderTarget(),w=i.getActiveCubeFace(),A=i.getActiveMipmapLevel(),P=i.state;P.setBlending(Jn),P.buffers.depth.getReversed()===!0?P.buffers.color.setClear(0,0,0,0):P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);let U=m!==this.type;U&&D.traverse(function(B){B.material&&(Array.isArray(B.material)?B.material.forEach(N=>N.needsUpdate=!0):B.material.needsUpdate=!0)});for(let B=0,N=T.length;B<N;B++){let F=T[B],O=F.shadow;if(O===void 0){Zt("WebGLShadowMap:",F,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);let L=O.getFrameExtents();s.multiply(L),r.copy(O.mapSize),(s.x>f||s.y>f)&&(s.x>f&&(r.x=Math.floor(f/L.x),s.x=r.x*L.x,O.mapSize.x=r.x),s.y>f&&(r.y=Math.floor(f/L.y),s.y=r.y*L.y,O.mapSize.y=r.y));let G=i.state.buffers.depth.getReversed();if(O.camera._reversedDepth=G,O.map===null||U===!0){if(O.map!==null&&(O.map.depthTexture!==null&&(O.map.depthTexture.dispose(),O.map.depthTexture=null),O.map.dispose()),this.type===Rs){if(F.isPointLight){Zt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new We(s.x,s.y,{format:Ui,type:un,minFilter:be,magFilter:be,generateMipmaps:!1}),O.map.texture.name=F.name+".shadowMap",O.map.depthTexture=new kn(s.x,s.y,In),O.map.depthTexture.name=F.name+".shadowMapDepth",O.map.depthTexture.format=qn,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Ie,O.map.depthTexture.magFilter=Ie}else F.isPointLight?(O.map=new za(s.x),O.map.depthTexture=new Ro(s.x,wn)):(O.map=new We(s.x,s.y),O.map.depthTexture=new kn(s.x,s.y,wn)),O.map.depthTexture.name=F.name+".shadowMap",O.map.depthTexture.format=qn,this.type===$i?(O.map.depthTexture.compareFunction=G?Ua:Na,O.map.depthTexture.minFilter=be,O.map.depthTexture.magFilter=be):(O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Ie,O.map.depthTexture.magFilter=Ie);O.camera.updateProjectionMatrix()}let H=O.map.isWebGLCubeRenderTarget?6:1;for(let nt=0;nt<H;nt++){if(O.map.isWebGLCubeRenderTarget)i.setRenderTarget(O.map,nt),i.clear();else{nt===0&&(i.setRenderTarget(O.map),i.clear());let rt=O.getViewport(nt);o.set(r.x*rt.x,r.y*rt.y,r.x*rt.z,r.y*rt.w),P.viewport(o)}if(F.isPointLight){let rt=O.camera,wt=O.matrix,Rt=F.distance||rt.far;Rt!==rt.far&&(rt.far=Rt,rt.updateProjectionMatrix()),Ir.setFromMatrixPosition(F.matrixWorld),rt.position.copy(Ir),hc.copy(rt.position),hc.add(ax[nt]),rt.up.copy(lx[nt]),rt.lookAt(hc),rt.updateMatrixWorld(),wt.makeTranslation(-Ir.x,-Ir.y,-Ir.z),vu.multiplyMatrices(rt.projectionMatrix,rt.matrixWorldInverse),O._frustum.setFromProjectionMatrix(vu,rt.coordinateSystem,rt.reversedDepth)}else O.updateMatrices(F);n=O.getFrustum(),S(D,_,O.camera,F,this.type)}O.isPointLightShadow!==!0&&this.type===Rs&&x(O,_),O.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(v,w,A)};function x(T,D){let _=t.update(b);u.defines.VSM_SAMPLES!==T.blurSamples&&(u.defines.VSM_SAMPLES=T.blurSamples,d.defines.VSM_SAMPLES=T.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new We(s.x,s.y,{format:Ui,type:un})),u.uniforms.shadow_pass.value=T.map.depthTexture,u.uniforms.resolution.value=T.mapSize,u.uniforms.radius.value=T.radius,i.setRenderTarget(T.mapPass),i.clear(),i.renderBufferDirect(D,null,_,u,b,null),d.uniforms.shadow_pass.value=T.mapPass.texture,d.uniforms.resolution.value=T.mapSize,d.uniforms.radius.value=T.radius,i.setRenderTarget(T.map),i.clear(),i.renderBufferDirect(D,null,_,d,b,null)}function M(T,D,_,v){let w=null,A=_.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(A!==void 0)w=A;else if(w=_.isPointLight===!0?l:a,i.localClippingEnabled&&D.clipShadows===!0&&Array.isArray(D.clippingPlanes)&&D.clippingPlanes.length!==0||D.displacementMap&&D.displacementScale!==0||D.alphaMap&&D.alphaTest>0||D.map&&D.alphaTest>0||D.alphaToCoverage===!0){let P=w.uuid,U=D.uuid,B=c[P];B===void 0&&(B={},c[P]=B);let N=B[U];N===void 0&&(N=w.clone(),B[U]=N,D.addEventListener("dispose",E)),w=N}if(w.visible=D.visible,w.wireframe=D.wireframe,v===Rs?w.side=D.shadowSide!==null?D.shadowSide:D.side:w.side=D.shadowSide!==null?D.shadowSide:h[D.side],w.alphaMap=D.alphaMap,w.alphaTest=D.alphaToCoverage===!0?.5:D.alphaTest,w.map=D.map,w.clipShadows=D.clipShadows,w.clippingPlanes=D.clippingPlanes,w.clipIntersection=D.clipIntersection,w.displacementMap=D.displacementMap,w.displacementScale=D.displacementScale,w.displacementBias=D.displacementBias,w.wireframeLinewidth=D.wireframeLinewidth,w.linewidth=D.linewidth,_.isPointLight===!0&&w.isMeshDistanceMaterial===!0){let P=i.properties.get(w);P.light=_}return w}function S(T,D,_,v,w){if(T.visible===!1)return;if(T.layers.test(D.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&w===Rs)&&(!T.frustumCulled||n.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(_.matrixWorldInverse,T.matrixWorld);let U=t.update(T),B=T.material;if(Array.isArray(B)){let N=U.groups;for(let F=0,O=N.length;F<O;F++){let L=N[F],G=B[L.materialIndex];if(G&&G.visible){let H=M(T,G,v,w);T.onBeforeShadow(i,T,D,_,U,H,L),i.renderBufferDirect(_,null,U,H,T,L),T.onAfterShadow(i,T,D,_,U,H,L)}}}else if(B.visible){let N=M(T,B,v,w);T.onBeforeShadow(i,T,D,_,U,N,null),i.renderBufferDirect(_,null,U,N,T,null),T.onAfterShadow(i,T,D,_,U,N,null)}}let P=T.children;for(let U=0,B=P.length;U<B;U++)S(P[U],D,_,v,w)}function E(T){T.target.removeEventListener("dispose",E);for(let _ in c){let v=c[_],w=T.target.uuid;w in v&&(v[w].dispose(),delete v[w])}}}function hx(i,t){function e(){let z=!1,mt=new Ae,it=null,Pt=new Ae(0,0,0,0);return{setMask:function(Tt){it!==Tt&&!z&&(i.colorMask(Tt,Tt,Tt,Tt),it=Tt)},setLocked:function(Tt){z=Tt},setClear:function(Tt,ft,It,Kt,Se){Se===!0&&(Tt*=Kt,ft*=Kt,It*=Kt),mt.set(Tt,ft,It,Kt),Pt.equals(mt)===!1&&(i.clearColor(Tt,ft,It,Kt),Pt.copy(mt))},reset:function(){z=!1,it=null,Pt.set(-1,0,0,0)}}}function n(){let z=!1,mt=!1,it=null,Pt=null,Tt=null;return{setReversed:function(ft){if(mt!==ft){let It=t.get("EXT_clip_control");ft?It.clipControlEXT(It.LOWER_LEFT_EXT,It.ZERO_TO_ONE_EXT):It.clipControlEXT(It.LOWER_LEFT_EXT,It.NEGATIVE_ONE_TO_ONE_EXT),mt=ft;let Kt=Tt;Tt=null,this.setClear(Kt)}},getReversed:function(){return mt},setTest:function(ft){ft?$(i.DEPTH_TEST):gt(i.DEPTH_TEST)},setMask:function(ft){it!==ft&&!z&&(i.depthMask(ft),it=ft)},setFunc:function(ft){if(mt&&(ft=Wh[ft]),Pt!==ft){switch(ft){case po:i.depthFunc(i.NEVER);break;case mo:i.depthFunc(i.ALWAYS);break;case go:i.depthFunc(i.LESS);break;case qi:i.depthFunc(i.LEQUAL);break;case xo:i.depthFunc(i.EQUAL);break;case _o:i.depthFunc(i.GEQUAL);break;case vo:i.depthFunc(i.GREATER);break;case yo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Pt=ft}},setLocked:function(ft){z=ft},setClear:function(ft){Tt!==ft&&(Tt=ft,mt&&(ft=1-ft),i.clearDepth(ft))},reset:function(){z=!1,it=null,Pt=null,Tt=null,mt=!1}}}function s(){let z=!1,mt=null,it=null,Pt=null,Tt=null,ft=null,It=null,Kt=null,Se=null;return{setTest:function(ce){z||(ce?$(i.STENCIL_TEST):gt(i.STENCIL_TEST))},setMask:function(ce){mt!==ce&&!z&&(i.stencilMask(ce),mt=ce)},setFunc:function(ce,gn,pe){(it!==ce||Pt!==gn||Tt!==pe)&&(i.stencilFunc(ce,gn,pe),it=ce,Pt=gn,Tt=pe)},setOp:function(ce,gn,pe){(ft!==ce||It!==gn||Kt!==pe)&&(i.stencilOp(ce,gn,pe),ft=ce,It=gn,Kt=pe)},setLocked:function(ce){z=ce},setClear:function(ce){Se!==ce&&(i.clearStencil(ce),Se=ce)},reset:function(){z=!1,mt=null,it=null,Pt=null,Tt=null,ft=null,It=null,Kt=null,Se=null}}}let r=new e,o=new n,a=new s,l=new WeakMap,c=new WeakMap,f={},h={},u={},d=new WeakMap,p=[],b=null,g=!1,m=null,x=null,M=null,S=null,E=null,T=null,D=null,_=new Bt(0,0,0),v=0,w=!1,A=null,P=null,U=null,B=null,N=null,F=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),O=!1,L=0,G=i.getParameter(i.VERSION);G.indexOf("WebGL")!==-1?(L=parseFloat(/^WebGL (\d)/.exec(G)[1]),O=L>=1):G.indexOf("OpenGL ES")!==-1&&(L=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),O=L>=2);let H=null,nt={},rt=i.getParameter(i.SCISSOR_BOX),wt=i.getParameter(i.VIEWPORT),Rt=new Ae().fromArray(rt),xt=new Ae().fromArray(wt);function J(z,mt,it,Pt){let Tt=new Uint8Array(4),ft=i.createTexture();i.bindTexture(z,ft),i.texParameteri(z,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(z,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let It=0;It<it;It++)z===i.TEXTURE_3D||z===i.TEXTURE_2D_ARRAY?i.texImage3D(mt,0,i.RGBA,1,1,Pt,0,i.RGBA,i.UNSIGNED_BYTE,Tt):i.texImage2D(mt+It,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Tt);return ft}let k={};k[i.TEXTURE_2D]=J(i.TEXTURE_2D,i.TEXTURE_2D,1),k[i.TEXTURE_CUBE_MAP]=J(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),k[i.TEXTURE_2D_ARRAY]=J(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),k[i.TEXTURE_3D]=J(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),$(i.DEPTH_TEST),o.setFunc(qi),Et(!1),At(Ul),$(i.CULL_FACE),ot(Jn);function $(z){f[z]!==!0&&(i.enable(z),f[z]=!0)}function gt(z){f[z]!==!1&&(i.disable(z),f[z]=!1)}function Y(z,mt){return u[z]!==mt?(i.bindFramebuffer(z,mt),u[z]=mt,z===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=mt),z===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=mt),!0):!1}function Mt(z,mt){let it=p,Pt=!1;if(z){it=d.get(mt),it===void 0&&(it=[],d.set(mt,it));let Tt=z.textures;if(it.length!==Tt.length||it[0]!==i.COLOR_ATTACHMENT0){for(let ft=0,It=Tt.length;ft<It;ft++)it[ft]=i.COLOR_ATTACHMENT0+ft;it.length=Tt.length,Pt=!0}}else it[0]!==i.BACK&&(it[0]=i.BACK,Pt=!0);Pt&&i.drawBuffers(it)}function Ct(z){return b!==z?(i.useProgram(z),b=z,!0):!1}let bt={[Ei]:i.FUNC_ADD,[dh]:i.FUNC_SUBTRACT,[ph]:i.FUNC_REVERSE_SUBTRACT};bt[mh]=i.MIN,bt[gh]=i.MAX;let Vt={[xh]:i.ZERO,[_h]:i.ONE,[vh]:i.SRC_COLOR,[uo]:i.SRC_ALPHA,[Th]:i.SRC_ALPHA_SATURATE,[Sh]:i.DST_COLOR,[bh]:i.DST_ALPHA,[yh]:i.ONE_MINUS_SRC_COLOR,[fo]:i.ONE_MINUS_SRC_ALPHA,[wh]:i.ONE_MINUS_DST_COLOR,[Mh]:i.ONE_MINUS_DST_ALPHA,[Ah]:i.CONSTANT_COLOR,[Eh]:i.ONE_MINUS_CONSTANT_COLOR,[Ch]:i.CONSTANT_ALPHA,[Rh]:i.ONE_MINUS_CONSTANT_ALPHA};function ot(z,mt,it,Pt,Tt,ft,It,Kt,Se,ce){if(z===Jn){g===!0&&(gt(i.BLEND),g=!1);return}if(g===!1&&($(i.BLEND),g=!0),z!==fh){if(z!==m||ce!==w){if((x!==Ei||E!==Ei)&&(i.blendEquation(i.FUNC_ADD),x=Ei,E=Ei),ce)switch(z){case Xi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case br:i.blendFunc(i.ONE,i.ONE);break;case Fl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Ol:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:$t("WebGLState: Invalid blending: ",z);break}else switch(z){case Xi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case br:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Fl:$t("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ol:$t("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:$t("WebGLState: Invalid blending: ",z);break}M=null,S=null,T=null,D=null,_.set(0,0,0),v=0,m=z,w=ce}return}Tt=Tt||mt,ft=ft||it,It=It||Pt,(mt!==x||Tt!==E)&&(i.blendEquationSeparate(bt[mt],bt[Tt]),x=mt,E=Tt),(it!==M||Pt!==S||ft!==T||It!==D)&&(i.blendFuncSeparate(Vt[it],Vt[Pt],Vt[ft],Vt[It]),M=it,S=Pt,T=ft,D=It),(Kt.equals(_)===!1||Se!==v)&&(i.blendColor(Kt.r,Kt.g,Kt.b,Se),_.copy(Kt),v=Se),m=z,w=!1}function yt(z,mt){z.side===je?gt(i.CULL_FACE):$(i.CULL_FACE);let it=z.side===on;mt&&(it=!it),Et(it),z.blending===Xi&&z.transparent===!1?ot(Jn):ot(z.blending,z.blendEquation,z.blendSrc,z.blendDst,z.blendEquationAlpha,z.blendSrcAlpha,z.blendDstAlpha,z.blendColor,z.blendAlpha,z.premultipliedAlpha),o.setFunc(z.depthFunc),o.setTest(z.depthTest),o.setMask(z.depthWrite),r.setMask(z.colorWrite);let Pt=z.stencilWrite;a.setTest(Pt),Pt&&(a.setMask(z.stencilWriteMask),a.setFunc(z.stencilFunc,z.stencilRef,z.stencilFuncMask),a.setOp(z.stencilFail,z.stencilZFail,z.stencilZPass)),I(z.polygonOffset,z.polygonOffsetFactor,z.polygonOffsetUnits),z.alphaToCoverage===!0?$(i.SAMPLE_ALPHA_TO_COVERAGE):gt(i.SAMPLE_ALPHA_TO_COVERAGE)}function Et(z){A!==z&&(z?i.frontFace(i.CW):i.frontFace(i.CCW),A=z)}function At(z){z!==ch?($(i.CULL_FACE),z!==P&&(z===Ul?i.cullFace(i.BACK):z===hh?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):gt(i.CULL_FACE),P=z}function K(z){z!==U&&(O&&i.lineWidth(z),U=z)}function I(z,mt,it){z?($(i.POLYGON_OFFSET_FILL),(B!==mt||N!==it)&&(B=mt,N=it,o.getReversed()&&(mt=-mt),i.polygonOffset(mt,it))):gt(i.POLYGON_OFFSET_FILL)}function _t(z){z?$(i.SCISSOR_TEST):gt(i.SCISSOR_TEST)}function vt(z){z===void 0&&(z=i.TEXTURE0+F-1),H!==z&&(i.activeTexture(z),H=z)}function Dt(z,mt,it){it===void 0&&(H===null?it=i.TEXTURE0+F-1:it=H);let Pt=nt[it];Pt===void 0&&(Pt={type:void 0,texture:void 0},nt[it]=Pt),(Pt.type!==z||Pt.texture!==mt)&&(H!==it&&(i.activeTexture(it),H=it),i.bindTexture(z,mt||k[z]),Pt.type=z,Pt.texture=mt)}function ct(){let z=nt[H];z!==void 0&&z.type!==void 0&&(i.bindTexture(z.type,null),z.type=void 0,z.texture=void 0)}function Yt(){try{i.compressedTexImage2D(...arguments)}catch(z){$t("WebGLState:",z)}}function R(){try{i.compressedTexImage3D(...arguments)}catch(z){$t("WebGLState:",z)}}function y(){try{i.texSubImage2D(...arguments)}catch(z){$t("WebGLState:",z)}}function X(){try{i.texSubImage3D(...arguments)}catch(z){$t("WebGLState:",z)}}function st(){try{i.compressedTexSubImage2D(...arguments)}catch(z){$t("WebGLState:",z)}}function ht(){try{i.compressedTexSubImage3D(...arguments)}catch(z){$t("WebGLState:",z)}}function ut(){try{i.texStorage2D(...arguments)}catch(z){$t("WebGLState:",z)}}function Q(){try{i.texStorage3D(...arguments)}catch(z){$t("WebGLState:",z)}}function W(){try{i.texImage2D(...arguments)}catch(z){$t("WebGLState:",z)}}function Z(){try{i.texImage3D(...arguments)}catch(z){$t("WebGLState:",z)}}function at(z){return h[z]!==void 0?h[z]:i.getParameter(z)}function St(z,mt){h[z]!==mt&&(i.pixelStorei(z,mt),h[z]=mt)}function pt(z){Rt.equals(z)===!1&&(i.scissor(z.x,z.y,z.z,z.w),Rt.copy(z))}function dt(z){xt.equals(z)===!1&&(i.viewport(z.x,z.y,z.z,z.w),xt.copy(z))}function Lt(z,mt){let it=c.get(mt);it===void 0&&(it=new WeakMap,c.set(mt,it));let Pt=it.get(z);Pt===void 0&&(Pt=i.getUniformBlockIndex(mt,z.name),it.set(z,Pt))}function Ot(z,mt){let Pt=c.get(mt).get(z);l.get(mt)!==Pt&&(i.uniformBlockBinding(mt,Pt,z.__bindingPointIndex),l.set(mt,Pt))}function Gt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),f={},h={},H=null,nt={},u={},d=new WeakMap,p=[],b=null,g=!1,m=null,x=null,M=null,S=null,E=null,T=null,D=null,_=new Bt(0,0,0),v=0,w=!1,A=null,P=null,U=null,B=null,N=null,Rt.set(0,0,i.canvas.width,i.canvas.height),xt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:$,disable:gt,bindFramebuffer:Y,drawBuffers:Mt,useProgram:Ct,setBlending:ot,setMaterial:yt,setFlipSided:Et,setCullFace:At,setLineWidth:K,setPolygonOffset:I,setScissorTest:_t,activeTexture:vt,bindTexture:Dt,unbindTexture:ct,compressedTexImage2D:Yt,compressedTexImage3D:R,texImage2D:W,texImage3D:Z,pixelStorei:St,getParameter:at,updateUBOMapping:Lt,uniformBlockBinding:Ot,texStorage2D:ut,texStorage3D:Q,texSubImage2D:y,texSubImage3D:X,compressedTexSubImage2D:st,compressedTexSubImage3D:ht,scissor:pt,viewport:dt,reset:Gt}}function ux(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Xt,f=new WeakMap,h=new Set,u,d=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function b(R,y){return p?new OffscreenCanvas(R,y):$s("canvas")}function g(R,y,X){let st=1,ht=Yt(R);if((ht.width>X||ht.height>X)&&(st=X/Math.max(ht.width,ht.height)),st<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let ut=Math.floor(st*ht.width),Q=Math.floor(st*ht.height);u===void 0&&(u=b(ut,Q));let W=y?b(ut,Q):u;return W.width=ut,W.height=Q,W.getContext("2d").drawImage(R,0,0,ut,Q),Zt("WebGLRenderer: Texture has been resized from ("+ht.width+"x"+ht.height+") to ("+ut+"x"+Q+")."),W}else return"data"in R&&Zt("WebGLRenderer: Image in DataTexture is too big ("+ht.width+"x"+ht.height+")."),R;return R}function m(R){return R.generateMipmaps}function x(R){i.generateMipmap(R)}function M(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function S(R,y,X,st,ht,ut=!1){if(R!==null){if(i[R]!==void 0)return i[R];Zt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let Q;st&&(Q=t.get("EXT_texture_norm16"),Q||Zt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let W=y;if(y===i.RED&&(X===i.FLOAT&&(W=i.R32F),X===i.HALF_FLOAT&&(W=i.R16F),X===i.UNSIGNED_BYTE&&(W=i.R8),X===i.UNSIGNED_SHORT&&Q&&(W=Q.R16_EXT),X===i.SHORT&&Q&&(W=Q.R16_SNORM_EXT)),y===i.RED_INTEGER&&(X===i.UNSIGNED_BYTE&&(W=i.R8UI),X===i.UNSIGNED_SHORT&&(W=i.R16UI),X===i.UNSIGNED_INT&&(W=i.R32UI),X===i.BYTE&&(W=i.R8I),X===i.SHORT&&(W=i.R16I),X===i.INT&&(W=i.R32I)),y===i.RG&&(X===i.FLOAT&&(W=i.RG32F),X===i.HALF_FLOAT&&(W=i.RG16F),X===i.UNSIGNED_BYTE&&(W=i.RG8),X===i.UNSIGNED_SHORT&&Q&&(W=Q.RG16_EXT),X===i.SHORT&&Q&&(W=Q.RG16_SNORM_EXT)),y===i.RG_INTEGER&&(X===i.UNSIGNED_BYTE&&(W=i.RG8UI),X===i.UNSIGNED_SHORT&&(W=i.RG16UI),X===i.UNSIGNED_INT&&(W=i.RG32UI),X===i.BYTE&&(W=i.RG8I),X===i.SHORT&&(W=i.RG16I),X===i.INT&&(W=i.RG32I)),y===i.RGB_INTEGER&&(X===i.UNSIGNED_BYTE&&(W=i.RGB8UI),X===i.UNSIGNED_SHORT&&(W=i.RGB16UI),X===i.UNSIGNED_INT&&(W=i.RGB32UI),X===i.BYTE&&(W=i.RGB8I),X===i.SHORT&&(W=i.RGB16I),X===i.INT&&(W=i.RGB32I)),y===i.RGBA_INTEGER&&(X===i.UNSIGNED_BYTE&&(W=i.RGBA8UI),X===i.UNSIGNED_SHORT&&(W=i.RGBA16UI),X===i.UNSIGNED_INT&&(W=i.RGBA32UI),X===i.BYTE&&(W=i.RGBA8I),X===i.SHORT&&(W=i.RGBA16I),X===i.INT&&(W=i.RGBA32I)),y===i.RGB&&(X===i.UNSIGNED_SHORT&&Q&&(W=Q.RGB16_EXT),X===i.SHORT&&Q&&(W=Q.RGB16_SNORM_EXT),X===i.UNSIGNED_INT_5_9_9_9_REV&&(W=i.RGB9_E5),X===i.UNSIGNED_INT_10F_11F_11F_REV&&(W=i.R11F_G11F_B10F)),y===i.RGBA){let Z=ut?Zs:oe.getTransfer(ht);X===i.FLOAT&&(W=i.RGBA32F),X===i.HALF_FLOAT&&(W=i.RGBA16F),X===i.UNSIGNED_BYTE&&(W=Z===he?i.SRGB8_ALPHA8:i.RGBA8),X===i.UNSIGNED_SHORT&&Q&&(W=Q.RGBA16_EXT),X===i.SHORT&&Q&&(W=Q.RGBA16_SNORM_EXT),X===i.UNSIGNED_SHORT_4_4_4_4&&(W=i.RGBA4),X===i.UNSIGNED_SHORT_5_5_5_1&&(W=i.RGB5_A1)}return(W===i.R16F||W===i.R32F||W===i.RG16F||W===i.RG32F||W===i.RGBA16F||W===i.RGBA32F)&&t.get("EXT_color_buffer_float"),W}function E(R,y){let X;return R?y===null||y===wn||y===Is?X=i.DEPTH24_STENCIL8:y===In?X=i.DEPTH32F_STENCIL8:y===Ps&&(X=i.DEPTH24_STENCIL8,Zt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===wn||y===Is?X=i.DEPTH_COMPONENT24:y===In?X=i.DEPTH_COMPONENT32F:y===Ps&&(X=i.DEPTH_COMPONENT16),X}function T(R,y){return m(R)===!0||R.isFramebufferTexture&&R.minFilter!==Ie&&R.minFilter!==be?Math.log2(Math.max(y.width,y.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?y.mipmaps.length:1}function D(R){let y=R.target;y.removeEventListener("dispose",D),v(y),y.isVideoTexture&&f.delete(y),y.isHTMLTexture&&h.delete(y)}function _(R){let y=R.target;y.removeEventListener("dispose",_),A(y)}function v(R){let y=n.get(R);if(y.__webglInit===void 0)return;let X=R.source,st=d.get(X);if(st){let ht=st[y.__cacheKey];ht.usedTimes--,ht.usedTimes===0&&w(R),Object.keys(st).length===0&&d.delete(X)}n.remove(R)}function w(R){let y=n.get(R);i.deleteTexture(y.__webglTexture);let X=R.source,st=d.get(X);delete st[y.__cacheKey],o.memory.textures--}function A(R){let y=n.get(R);if(R.depthTexture&&(R.depthTexture.dispose(),n.remove(R.depthTexture)),R.isWebGLCubeRenderTarget)for(let st=0;st<6;st++){if(Array.isArray(y.__webglFramebuffer[st]))for(let ht=0;ht<y.__webglFramebuffer[st].length;ht++)i.deleteFramebuffer(y.__webglFramebuffer[st][ht]);else i.deleteFramebuffer(y.__webglFramebuffer[st]);y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer[st])}else{if(Array.isArray(y.__webglFramebuffer))for(let st=0;st<y.__webglFramebuffer.length;st++)i.deleteFramebuffer(y.__webglFramebuffer[st]);else i.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&i.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let st=0;st<y.__webglColorRenderbuffer.length;st++)y.__webglColorRenderbuffer[st]&&i.deleteRenderbuffer(y.__webglColorRenderbuffer[st]);y.__webglDepthRenderbuffer&&i.deleteRenderbuffer(y.__webglDepthRenderbuffer)}let X=R.textures;for(let st=0,ht=X.length;st<ht;st++){let ut=n.get(X[st]);ut.__webglTexture&&(i.deleteTexture(ut.__webglTexture),o.memory.textures--),n.remove(X[st])}n.remove(R)}let P=0;function U(){P=0}function B(){return P}function N(R){P=R}function F(){let R=P;return R>=s.maxTextures&&Zt("WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),P+=1,R}function O(R){let y=[];return y.push(R.wrapS),y.push(R.wrapT),y.push(R.wrapR||0),y.push(R.magFilter),y.push(R.minFilter),y.push(R.anisotropy),y.push(R.internalFormat),y.push(R.format),y.push(R.type),y.push(R.generateMipmaps),y.push(R.premultiplyAlpha),y.push(R.flipY),y.push(R.unpackAlignment),y.push(R.colorSpace),y.join()}function L(R,y){let X=n.get(R);if(R.isVideoTexture&&Dt(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&X.__version!==R.version){let st=R.image;if(st===null)Zt("WebGLRenderer: Texture marked for update but no image data found.");else if(st.complete===!1)Zt("WebGLRenderer: Texture marked for update but image is incomplete");else{gt(X,R,y);return}}else R.isExternalTexture&&(X.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,X.__webglTexture,i.TEXTURE0+y)}function G(R,y){let X=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&X.__version!==R.version){gt(X,R,y);return}else R.isExternalTexture&&(X.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,X.__webglTexture,i.TEXTURE0+y)}function H(R,y){let X=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&X.__version!==R.version){gt(X,R,y);return}e.bindTexture(i.TEXTURE_3D,X.__webglTexture,i.TEXTURE0+y)}function nt(R,y){let X=n.get(R);if(R.isCubeDepthTexture!==!0&&R.version>0&&X.__version!==R.version){Y(X,R,y);return}e.bindTexture(i.TEXTURE_CUBE_MAP,X.__webglTexture,i.TEXTURE0+y)}let rt={[bo]:i.REPEAT,[Xn]:i.CLAMP_TO_EDGE,[Mo]:i.MIRRORED_REPEAT},wt={[Ie]:i.NEAREST,[Dh]:i.NEAREST_MIPMAP_NEAREST,[Sr]:i.NEAREST_MIPMAP_LINEAR,[be]:i.LINEAR,[$o]:i.LINEAR_MIPMAP_NEAREST,[Kn]:i.LINEAR_MIPMAP_LINEAR},Rt={[Uh]:i.NEVER,[kh]:i.ALWAYS,[Fh]:i.LESS,[Na]:i.LEQUAL,[Oh]:i.EQUAL,[Ua]:i.GEQUAL,[Bh]:i.GREATER,[zh]:i.NOTEQUAL};function xt(R,y){if(y.type===In&&t.has("OES_texture_float_linear")===!1&&(y.magFilter===be||y.magFilter===$o||y.magFilter===Sr||y.magFilter===Kn||y.minFilter===be||y.minFilter===$o||y.minFilter===Sr||y.minFilter===Kn)&&Zt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(R,i.TEXTURE_WRAP_S,rt[y.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,rt[y.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,rt[y.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,wt[y.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,wt[y.minFilter]),y.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,Rt[y.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===Ie||y.minFilter!==Sr&&y.minFilter!==Kn||y.type===In&&t.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||n.get(y).__currentAnisotropy){let X=t.get("EXT_texture_filter_anisotropic");i.texParameterf(R,X.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,s.getMaxAnisotropy())),n.get(y).__currentAnisotropy=y.anisotropy}}}function J(R,y){let X=!1;R.__webglInit===void 0&&(R.__webglInit=!0,y.addEventListener("dispose",D));let st=y.source,ht=d.get(st);ht===void 0&&(ht={},d.set(st,ht));let ut=O(y);if(ut!==R.__cacheKey){ht[ut]===void 0&&(ht[ut]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,X=!0),ht[ut].usedTimes++;let Q=ht[R.__cacheKey];Q!==void 0&&(ht[R.__cacheKey].usedTimes--,Q.usedTimes===0&&w(y)),R.__cacheKey=ut,R.__webglTexture=ht[ut].texture}return X}function k(R,y,X){return Math.floor(Math.floor(R/X)/y)}function $(R,y,X,st){let ut=R.updateRanges;if(ut.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,y.width,y.height,X,st,y.data);else{ut.sort((St,pt)=>St.start-pt.start);let Q=0;for(let St=1;St<ut.length;St++){let pt=ut[Q],dt=ut[St],Lt=pt.start+pt.count,Ot=k(dt.start,y.width,4),Gt=k(pt.start,y.width,4);dt.start<=Lt+1&&Ot===Gt&&k(dt.start+dt.count-1,y.width,4)===Ot?pt.count=Math.max(pt.count,dt.start+dt.count-pt.start):(++Q,ut[Q]=dt)}ut.length=Q+1;let W=e.getParameter(i.UNPACK_ROW_LENGTH),Z=e.getParameter(i.UNPACK_SKIP_PIXELS),at=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,y.width);for(let St=0,pt=ut.length;St<pt;St++){let dt=ut[St],Lt=Math.floor(dt.start/4),Ot=Math.ceil(dt.count/4),Gt=Lt%y.width,z=Math.floor(Lt/y.width),mt=Ot,it=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,Gt),e.pixelStorei(i.UNPACK_SKIP_ROWS,z),e.texSubImage2D(i.TEXTURE_2D,0,Gt,z,mt,it,X,st,y.data)}R.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,W),e.pixelStorei(i.UNPACK_SKIP_PIXELS,Z),e.pixelStorei(i.UNPACK_SKIP_ROWS,at)}}function gt(R,y,X){let st=i.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(st=i.TEXTURE_2D_ARRAY),y.isData3DTexture&&(st=i.TEXTURE_3D);let ht=J(R,y),ut=y.source;e.bindTexture(st,R.__webglTexture,i.TEXTURE0+X);let Q=n.get(ut);if(ut.version!==Q.__version||ht===!0){if(e.activeTexture(i.TEXTURE0+X),(typeof ImageBitmap<"u"&&y.image instanceof ImageBitmap)===!1){let it=oe.getPrimaries(oe.workingColorSpace),Pt=y.colorSpace===mi?null:oe.getPrimaries(y.colorSpace),Tt=y.colorSpace===mi||it===Pt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Tt)}e.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment);let Z=g(y.image,!1,s.maxTextureSize);Z=ct(y,Z);let at=r.convert(y.format,y.colorSpace),St=r.convert(y.type),pt=S(y.internalFormat,at,St,y.normalized,y.colorSpace,y.isVideoTexture);xt(st,y);let dt,Lt=y.mipmaps,Ot=y.isVideoTexture!==!0,Gt=Q.__version===void 0||ht===!0,z=ut.dataReady,mt=T(y,Z);if(y.isDepthTexture)pt=E(y.format===Ni,y.type),Gt&&(Ot?e.texStorage2D(i.TEXTURE_2D,1,pt,Z.width,Z.height):e.texImage2D(i.TEXTURE_2D,0,pt,Z.width,Z.height,0,at,St,null));else if(y.isDataTexture)if(Lt.length>0){Ot&&Gt&&e.texStorage2D(i.TEXTURE_2D,mt,pt,Lt[0].width,Lt[0].height);for(let it=0,Pt=Lt.length;it<Pt;it++)dt=Lt[it],Ot?z&&e.texSubImage2D(i.TEXTURE_2D,it,0,0,dt.width,dt.height,at,St,dt.data):e.texImage2D(i.TEXTURE_2D,it,pt,dt.width,dt.height,0,at,St,dt.data);y.generateMipmaps=!1}else Ot?(Gt&&e.texStorage2D(i.TEXTURE_2D,mt,pt,Z.width,Z.height),z&&$(y,Z,at,St)):e.texImage2D(i.TEXTURE_2D,0,pt,Z.width,Z.height,0,at,St,Z.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){Ot&&Gt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,mt,pt,Lt[0].width,Lt[0].height,Z.depth);for(let it=0,Pt=Lt.length;it<Pt;it++)if(dt=Lt[it],y.format!==fn)if(at!==null)if(Ot){if(z)if(y.layerUpdates.size>0){let Tt=sc(dt.width,dt.height,y.format,y.type);for(let ft of y.layerUpdates){let It=dt.data.subarray(ft*Tt/dt.data.BYTES_PER_ELEMENT,(ft+1)*Tt/dt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,it,0,0,ft,dt.width,dt.height,1,at,It)}y.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,it,0,0,0,dt.width,dt.height,Z.depth,at,dt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,it,pt,dt.width,dt.height,Z.depth,0,dt.data,0,0);else Zt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ot?z&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,it,0,0,0,dt.width,dt.height,Z.depth,at,St,dt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,it,pt,dt.width,dt.height,Z.depth,0,at,St,dt.data)}else{Ot&&Gt&&e.texStorage2D(i.TEXTURE_2D,mt,pt,Lt[0].width,Lt[0].height);for(let it=0,Pt=Lt.length;it<Pt;it++)dt=Lt[it],y.format!==fn?at!==null?Ot?z&&e.compressedTexSubImage2D(i.TEXTURE_2D,it,0,0,dt.width,dt.height,at,dt.data):e.compressedTexImage2D(i.TEXTURE_2D,it,pt,dt.width,dt.height,0,dt.data):Zt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ot?z&&e.texSubImage2D(i.TEXTURE_2D,it,0,0,dt.width,dt.height,at,St,dt.data):e.texImage2D(i.TEXTURE_2D,it,pt,dt.width,dt.height,0,at,St,dt.data)}else if(y.isDataArrayTexture)if(Ot){if(Gt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,mt,pt,Z.width,Z.height,Z.depth),z)if(y.layerUpdates.size>0){let it=sc(Z.width,Z.height,y.format,y.type);for(let Pt of y.layerUpdates){let Tt=Z.data.subarray(Pt*it/Z.data.BYTES_PER_ELEMENT,(Pt+1)*it/Z.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Pt,Z.width,Z.height,1,at,St,Tt)}y.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,at,St,Z.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,pt,Z.width,Z.height,Z.depth,0,at,St,Z.data);else if(y.isData3DTexture)Ot?(Gt&&e.texStorage3D(i.TEXTURE_3D,mt,pt,Z.width,Z.height,Z.depth),z&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,at,St,Z.data)):e.texImage3D(i.TEXTURE_3D,0,pt,Z.width,Z.height,Z.depth,0,at,St,Z.data);else if(y.isFramebufferTexture){if(Gt)if(Ot)e.texStorage2D(i.TEXTURE_2D,mt,pt,Z.width,Z.height);else{let it=Z.width,Pt=Z.height;for(let Tt=0;Tt<mt;Tt++)e.texImage2D(i.TEXTURE_2D,Tt,pt,it,Pt,0,at,St,null),it>>=1,Pt>>=1}}else if(y.isHTMLTexture){if("texElementImage2D"in i){let it=i.canvas;if(it.hasAttribute("layoutsubtree")||it.setAttribute("layoutsubtree","true"),Z.parentNode!==it){it.appendChild(Z),h.add(y),it.onpaint=Kt=>{let Se=Kt.changedElements;for(let ce of h)Se.includes(ce.image)&&(ce.needsUpdate=!0)},it.requestPaint();return}let Pt=0,Tt=i.RGBA,ft=i.RGBA,It=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,Pt,Tt,ft,It,Z),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(Lt.length>0){if(Ot&&Gt){let it=Yt(Lt[0]);e.texStorage2D(i.TEXTURE_2D,mt,pt,it.width,it.height)}for(let it=0,Pt=Lt.length;it<Pt;it++)dt=Lt[it],Ot?z&&e.texSubImage2D(i.TEXTURE_2D,it,0,0,at,St,dt):e.texImage2D(i.TEXTURE_2D,it,pt,at,St,dt);y.generateMipmaps=!1}else if(Ot){if(Gt){let it=Yt(Z);e.texStorage2D(i.TEXTURE_2D,mt,pt,it.width,it.height)}z&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,at,St,Z)}else e.texImage2D(i.TEXTURE_2D,0,pt,at,St,Z);m(y)&&x(st),Q.__version=ut.version,y.onUpdate&&y.onUpdate(y)}R.__version=y.version}function Y(R,y,X){if(y.image.length!==6)return;let st=J(R,y),ht=y.source;e.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+X);let ut=n.get(ht);if(ht.version!==ut.__version||st===!0){e.activeTexture(i.TEXTURE0+X);let Q=oe.getPrimaries(oe.workingColorSpace),W=y.colorSpace===mi?null:oe.getPrimaries(y.colorSpace),Z=y.colorSpace===mi||Q===W?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Z);let at=y.isCompressedTexture||y.image[0].isCompressedTexture,St=y.image[0]&&y.image[0].isDataTexture,pt=[];for(let ft=0;ft<6;ft++)!at&&!St?pt[ft]=g(y.image[ft],!0,s.maxCubemapSize):pt[ft]=St?y.image[ft].image:y.image[ft],pt[ft]=ct(y,pt[ft]);let dt=pt[0],Lt=r.convert(y.format,y.colorSpace),Ot=r.convert(y.type),Gt=S(y.internalFormat,Lt,Ot,y.normalized,y.colorSpace),z=y.isVideoTexture!==!0,mt=ut.__version===void 0||st===!0,it=ht.dataReady,Pt=T(y,dt);xt(i.TEXTURE_CUBE_MAP,y);let Tt;if(at){z&&mt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Pt,Gt,dt.width,dt.height);for(let ft=0;ft<6;ft++){Tt=pt[ft].mipmaps;for(let It=0;It<Tt.length;It++){let Kt=Tt[It];y.format!==fn?Lt!==null?z?it&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,It,0,0,Kt.width,Kt.height,Lt,Kt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,It,Gt,Kt.width,Kt.height,0,Kt.data):Zt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):z?it&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,It,0,0,Kt.width,Kt.height,Lt,Ot,Kt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,It,Gt,Kt.width,Kt.height,0,Lt,Ot,Kt.data)}}}else{if(Tt=y.mipmaps,z&&mt){Tt.length>0&&Pt++;let ft=Yt(pt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,Pt,Gt,ft.width,ft.height)}for(let ft=0;ft<6;ft++)if(St){z?it&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,0,0,pt[ft].width,pt[ft].height,Lt,Ot,pt[ft].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,Gt,pt[ft].width,pt[ft].height,0,Lt,Ot,pt[ft].data);for(let It=0;It<Tt.length;It++){let Se=Tt[It].image[ft].image;z?it&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,It+1,0,0,Se.width,Se.height,Lt,Ot,Se.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,It+1,Gt,Se.width,Se.height,0,Lt,Ot,Se.data)}}else{z?it&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,0,0,Lt,Ot,pt[ft]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,Gt,Lt,Ot,pt[ft]);for(let It=0;It<Tt.length;It++){let Kt=Tt[It];z?it&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,It+1,0,0,Lt,Ot,Kt.image[ft]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,It+1,Gt,Lt,Ot,Kt.image[ft])}}}m(y)&&x(i.TEXTURE_CUBE_MAP),ut.__version=ht.version,y.onUpdate&&y.onUpdate(y)}R.__version=y.version}function Mt(R,y,X,st,ht,ut){let Q=r.convert(X.format,X.colorSpace),W=r.convert(X.type),Z=S(X.internalFormat,Q,W,X.normalized,X.colorSpace),at=n.get(y),St=n.get(X);if(St.__renderTarget=y,!at.__hasExternalTextures){let pt=Math.max(1,y.width>>ut),dt=Math.max(1,y.height>>ut);ht===i.TEXTURE_3D||ht===i.TEXTURE_2D_ARRAY?e.texImage3D(ht,ut,Z,pt,dt,y.depth,0,Q,W,null):e.texImage2D(ht,ut,Z,pt,dt,0,Q,W,null)}e.bindFramebuffer(i.FRAMEBUFFER,R),vt(y)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,st,ht,St.__webglTexture,0,_t(y)):(ht===i.TEXTURE_2D||ht>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ht<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,st,ht,St.__webglTexture,ut),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ct(R,y,X){if(i.bindRenderbuffer(i.RENDERBUFFER,R),y.depthBuffer){let st=y.depthTexture,ht=st&&st.isDepthTexture?st.type:null,ut=E(y.stencilBuffer,ht),Q=y.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;vt(y)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,_t(y),ut,y.width,y.height):X?i.renderbufferStorageMultisample(i.RENDERBUFFER,_t(y),ut,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,ut,y.width,y.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,R)}else{let st=y.textures;for(let ht=0;ht<st.length;ht++){let ut=st[ht],Q=r.convert(ut.format,ut.colorSpace),W=r.convert(ut.type),Z=S(ut.internalFormat,Q,W,ut.normalized,ut.colorSpace);vt(y)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,_t(y),Z,y.width,y.height):X?i.renderbufferStorageMultisample(i.RENDERBUFFER,_t(y),Z,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,Z,y.width,y.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function bt(R,y,X){let st=y.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,R),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let ht=n.get(y.depthTexture);if(ht.__renderTarget=y,(!ht.__webglTexture||y.depthTexture.image.width!==y.width||y.depthTexture.image.height!==y.height)&&(y.depthTexture.image.width=y.width,y.depthTexture.image.height=y.height,y.depthTexture.needsUpdate=!0),st){if(ht.__webglInit===void 0&&(ht.__webglInit=!0,y.depthTexture.addEventListener("dispose",D)),ht.__webglTexture===void 0){ht.__webglTexture=i.createTexture(),e.bindTexture(i.TEXTURE_CUBE_MAP,ht.__webglTexture),xt(i.TEXTURE_CUBE_MAP,y.depthTexture);let at=r.convert(y.depthTexture.format),St=r.convert(y.depthTexture.type),pt;y.depthTexture.format===qn?pt=i.DEPTH_COMPONENT24:y.depthTexture.format===Ni&&(pt=i.DEPTH24_STENCIL8);for(let dt=0;dt<6;dt++)i.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,pt,y.width,y.height,0,at,St,null)}}else L(y.depthTexture,0);let ut=ht.__webglTexture,Q=_t(y),W=st?i.TEXTURE_CUBE_MAP_POSITIVE_X+X:i.TEXTURE_2D,Z=y.depthTexture.format===Ni?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(y.depthTexture.format===qn)vt(y)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Z,W,ut,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,Z,W,ut,0);else if(y.depthTexture.format===Ni)vt(y)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Z,W,ut,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,Z,W,ut,0);else throw new Error("Unknown depthTexture format")}function Vt(R){let y=n.get(R),X=R.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==R.depthTexture){let st=R.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),st){let ht=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,st.removeEventListener("dispose",ht)};st.addEventListener("dispose",ht),y.__depthDisposeCallback=ht}y.__boundDepthTexture=st}if(R.depthTexture&&!y.__autoAllocateDepthBuffer)if(X)for(let st=0;st<6;st++)bt(y.__webglFramebuffer[st],R,st);else{let st=R.texture.mipmaps;st&&st.length>0?bt(y.__webglFramebuffer[0],R,0):bt(y.__webglFramebuffer,R,0)}else if(X){y.__webglDepthbuffer=[];for(let st=0;st<6;st++)if(e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[st]),y.__webglDepthbuffer[st]===void 0)y.__webglDepthbuffer[st]=i.createRenderbuffer(),Ct(y.__webglDepthbuffer[st],R,!1);else{let ht=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ut=y.__webglDepthbuffer[st];i.bindRenderbuffer(i.RENDERBUFFER,ut),i.framebufferRenderbuffer(i.FRAMEBUFFER,ht,i.RENDERBUFFER,ut)}}else{let st=R.texture.mipmaps;if(st&&st.length>0?e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=i.createRenderbuffer(),Ct(y.__webglDepthbuffer,R,!1);else{let ht=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ut=y.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ut),i.framebufferRenderbuffer(i.FRAMEBUFFER,ht,i.RENDERBUFFER,ut)}}e.bindFramebuffer(i.FRAMEBUFFER,null)}function ot(R,y,X){let st=n.get(R);y!==void 0&&Mt(st.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),X!==void 0&&Vt(R)}function yt(R){let y=R.texture,X=n.get(R),st=n.get(y);R.addEventListener("dispose",_);let ht=R.textures,ut=R.isWebGLCubeRenderTarget===!0,Q=ht.length>1;if(Q||(st.__webglTexture===void 0&&(st.__webglTexture=i.createTexture()),st.__version=y.version,o.memory.textures++),ut){X.__webglFramebuffer=[];for(let W=0;W<6;W++)if(y.mipmaps&&y.mipmaps.length>0){X.__webglFramebuffer[W]=[];for(let Z=0;Z<y.mipmaps.length;Z++)X.__webglFramebuffer[W][Z]=i.createFramebuffer()}else X.__webglFramebuffer[W]=i.createFramebuffer()}else{if(y.mipmaps&&y.mipmaps.length>0){X.__webglFramebuffer=[];for(let W=0;W<y.mipmaps.length;W++)X.__webglFramebuffer[W]=i.createFramebuffer()}else X.__webglFramebuffer=i.createFramebuffer();if(Q)for(let W=0,Z=ht.length;W<Z;W++){let at=n.get(ht[W]);at.__webglTexture===void 0&&(at.__webglTexture=i.createTexture(),o.memory.textures++)}if(R.samples>0&&vt(R)===!1){X.__webglMultisampledFramebuffer=i.createFramebuffer(),X.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,X.__webglMultisampledFramebuffer);for(let W=0;W<ht.length;W++){let Z=ht[W];X.__webglColorRenderbuffer[W]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,X.__webglColorRenderbuffer[W]);let at=r.convert(Z.format,Z.colorSpace),St=r.convert(Z.type),pt=S(Z.internalFormat,at,St,Z.normalized,Z.colorSpace,R.isXRRenderTarget===!0),dt=_t(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,dt,pt,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+W,i.RENDERBUFFER,X.__webglColorRenderbuffer[W])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(X.__webglDepthRenderbuffer=i.createRenderbuffer(),Ct(X.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ut){e.bindTexture(i.TEXTURE_CUBE_MAP,st.__webglTexture),xt(i.TEXTURE_CUBE_MAP,y);for(let W=0;W<6;W++)if(y.mipmaps&&y.mipmaps.length>0)for(let Z=0;Z<y.mipmaps.length;Z++)Mt(X.__webglFramebuffer[W][Z],R,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+W,Z);else Mt(X.__webglFramebuffer[W],R,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+W,0);m(y)&&x(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Q){for(let W=0,Z=ht.length;W<Z;W++){let at=ht[W],St=n.get(at),pt=i.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(pt=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(pt,St.__webglTexture),xt(pt,at),Mt(X.__webglFramebuffer,R,at,i.COLOR_ATTACHMENT0+W,pt,0),m(at)&&x(pt)}e.unbindTexture()}else{let W=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(W=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(W,st.__webglTexture),xt(W,y),y.mipmaps&&y.mipmaps.length>0)for(let Z=0;Z<y.mipmaps.length;Z++)Mt(X.__webglFramebuffer[Z],R,y,i.COLOR_ATTACHMENT0,W,Z);else Mt(X.__webglFramebuffer,R,y,i.COLOR_ATTACHMENT0,W,0);m(y)&&x(W),e.unbindTexture()}R.depthBuffer&&Vt(R)}function Et(R){let y=R.textures;for(let X=0,st=y.length;X<st;X++){let ht=y[X];if(m(ht)){let ut=M(R),Q=n.get(ht).__webglTexture;e.bindTexture(ut,Q),x(ut),e.unbindTexture()}}}let At=[],K=[];function I(R){if(R.samples>0){if(vt(R)===!1){let y=R.textures,X=R.width,st=R.height,ht=i.COLOR_BUFFER_BIT,ut=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Q=n.get(R),W=y.length>1;if(W)for(let at=0;at<y.length;at++)e.bindFramebuffer(i.FRAMEBUFFER,Q.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+at,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Q.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+at,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Q.__webglMultisampledFramebuffer);let Z=R.texture.mipmaps;Z&&Z.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Q.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Q.__webglFramebuffer);for(let at=0;at<y.length;at++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(ht|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(ht|=i.STENCIL_BUFFER_BIT)),W){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Q.__webglColorRenderbuffer[at]);let St=n.get(y[at]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,St,0)}i.blitFramebuffer(0,0,X,st,0,0,X,st,ht,i.NEAREST),l===!0&&(At.length=0,K.length=0,At.push(i.COLOR_ATTACHMENT0+at),R.depthBuffer&&R.resolveDepthBuffer===!1&&(At.push(ut),K.push(ut),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,K)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,At))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),W)for(let at=0;at<y.length;at++){e.bindFramebuffer(i.FRAMEBUFFER,Q.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+at,i.RENDERBUFFER,Q.__webglColorRenderbuffer[at]);let St=n.get(y[at]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Q.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+at,i.TEXTURE_2D,St,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Q.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.resolveDepthBuffer===!1&&l){let y=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[y])}}}function _t(R){return Math.min(s.maxSamples,R.samples)}function vt(R){let y=n.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function Dt(R){let y=o.render.frame;f.get(R)!==y&&(f.set(R,y),R.update())}function ct(R,y){let X=R.colorSpace,st=R.format,ht=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||X!==Ys&&X!==mi&&(oe.getTransfer(X)===he?(st!==fn||ht!==hn)&&Zt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):$t("WebGLTextures: Unsupported texture color space:",X)),y}function Yt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=F,this.resetTextureUnits=U,this.getTextureUnits=B,this.setTextureUnits=N,this.setTexture2D=L,this.setTexture2DArray=G,this.setTexture3D=H,this.setTextureCube=nt,this.rebindTextures=ot,this.setupRenderTarget=yt,this.updateRenderTargetMipmap=Et,this.updateMultisampleRenderTarget=I,this.setupDepthRenderbuffer=Vt,this.setupFrameBufferTexture=Mt,this.useMultisampledRTT=vt,this.isReversedDepthBuffer=function(){return e.buffers.depth.getReversed()}}function fx(i,t){function e(n,s=mi){let r,o=oe.getTransfer(s);if(n===hn)return i.UNSIGNED_BYTE;if(n===Ko)return i.UNSIGNED_SHORT_4_4_4_4;if(n===jo)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Zl)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===$l)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===ql)return i.BYTE;if(n===Yl)return i.SHORT;if(n===Ps)return i.UNSIGNED_SHORT;if(n===Jo)return i.INT;if(n===wn)return i.UNSIGNED_INT;if(n===In)return i.FLOAT;if(n===un)return i.HALF_FLOAT;if(n===Jl)return i.ALPHA;if(n===Kl)return i.RGB;if(n===fn)return i.RGBA;if(n===qn)return i.DEPTH_COMPONENT;if(n===Ni)return i.DEPTH_STENCIL;if(n===Qo)return i.RED;if(n===ta)return i.RED_INTEGER;if(n===Ui)return i.RG;if(n===ea)return i.RG_INTEGER;if(n===na)return i.RGBA_INTEGER;if(n===wr||n===Tr||n===Ar||n===Er)if(o===he)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===wr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Tr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ar)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Er)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===wr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Tr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ar)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Er)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ia||n===sa||n===ra||n===oa)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ia)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===sa)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ra)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===oa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===aa||n===la||n===ca||n===ha||n===ua||n===Cr||n===fa)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===aa||n===la)return o===he?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ca)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===ha)return r.COMPRESSED_R11_EAC;if(n===ua)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Cr)return r.COMPRESSED_RG11_EAC;if(n===fa)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===da||n===pa||n===ma||n===ga||n===xa||n===_a||n===va||n===ya||n===ba||n===Ma||n===Sa||n===wa||n===Ta||n===Aa)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===da)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===pa)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ma)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ga)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===xa)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===_a)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===va)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ya)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ba)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ma)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Sa)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===wa)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ta)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Aa)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ea||n===Ca||n===Ra)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Ea)return o===he?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ca)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ra)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Pa||n===Ia||n===Rr||n===Da)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Pa)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ia)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Rr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Da)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Is?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var dx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,px=`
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

}`,_c=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new cr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new He({vertexShader:dx,fragmentShader:px,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new le(new Zi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},vc=class extends zn{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,f=null,h=null,u=null,d=null,p=null,b=typeof XRWebGLBinding<"u",g=new _c,m={},x=e.getContextAttributes(),M=null,S=null,E=[],T=[],D=new Xt,_=null,v=new $e;v.viewport=new Ae;let w=new $e;w.viewport=new Ae;let A=[v,w],P=new Xo,U=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let k=E[J];return k===void 0&&(k=new Ms,E[J]=k),k.getTargetRaySpace()},this.getControllerGrip=function(J){let k=E[J];return k===void 0&&(k=new Ms,E[J]=k),k.getGripSpace()},this.getHand=function(J){let k=E[J];return k===void 0&&(k=new Ms,E[J]=k),k.getHandSpace()};function N(J){let k=T.indexOf(J.inputSource);if(k===-1)return;let $=E[k];$!==void 0&&($.update(J.inputSource,J.frame,c||o),$.dispatchEvent({type:J.type,data:J.inputSource}))}function F(){s.removeEventListener("select",N),s.removeEventListener("selectstart",N),s.removeEventListener("selectend",N),s.removeEventListener("squeeze",N),s.removeEventListener("squeezestart",N),s.removeEventListener("squeezeend",N),s.removeEventListener("end",F),s.removeEventListener("inputsourceschange",O);for(let J=0;J<E.length;J++){let k=T[J];k!==null&&(T[J]=null,E[J].disconnect(k))}U=null,B=null,g.reset();for(let J in m)delete m[J];t.setRenderTarget(M),d=null,u=null,h=null,s=null,S=null,xt.stop(),n.isPresenting=!1,t.setPixelRatio(_),t.setSize(D.width,D.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){r=J,n.isPresenting===!0&&Zt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){a=J,n.isPresenting===!0&&Zt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(J){c=J},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return h===null&&b&&(h=new XRWebGLBinding(s,e)),h},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(J){if(s=J,s!==null){if(M=t.getRenderTarget(),s.addEventListener("select",N),s.addEventListener("selectstart",N),s.addEventListener("selectend",N),s.addEventListener("squeeze",N),s.addEventListener("squeezestart",N),s.addEventListener("squeezeend",N),s.addEventListener("end",F),s.addEventListener("inputsourceschange",O),x.xrCompatible!==!0&&await e.makeXRCompatible(),_=t.getPixelRatio(),t.getSize(D),b&&"createProjectionLayer"in XRWebGLBinding.prototype){let $=null,gt=null,Y=null;x.depth&&(Y=x.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,$=x.stencil?Ni:qn,gt=x.stencil?Is:wn);let Mt={colorFormat:e.RGBA8,depthFormat:Y,scaleFactor:r};h=this.getBinding(),u=h.createProjectionLayer(Mt),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),S=new We(u.textureWidth,u.textureHeight,{format:fn,type:hn,depthTexture:new kn(u.textureWidth,u.textureHeight,gt,void 0,void 0,void 0,void 0,void 0,void 0,$),stencilBuffer:x.stencil,colorSpace:t.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}else{let $={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,$),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),S=new We(d.framebufferWidth,d.framebufferHeight,{format:fn,type:hn,colorSpace:t.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),xt.setContext(s),xt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function O(J){for(let k=0;k<J.removed.length;k++){let $=J.removed[k],gt=T.indexOf($);gt>=0&&(T[gt]=null,E[gt].disconnect($))}for(let k=0;k<J.added.length;k++){let $=J.added[k],gt=T.indexOf($);if(gt===-1){for(let Mt=0;Mt<E.length;Mt++)if(Mt>=T.length){T.push($),gt=Mt;break}else if(T[Mt]===null){T[Mt]=$,gt=Mt;break}if(gt===-1)break}let Y=E[gt];Y&&Y.connect($)}}let L=new V,G=new V;function H(J,k,$){L.setFromMatrixPosition(k.matrixWorld),G.setFromMatrixPosition($.matrixWorld);let gt=L.distanceTo(G),Y=k.projectionMatrix.elements,Mt=$.projectionMatrix.elements,Ct=Y[14]/(Y[10]-1),bt=Y[14]/(Y[10]+1),Vt=(Y[9]+1)/Y[5],ot=(Y[9]-1)/Y[5],yt=(Y[8]-1)/Y[0],Et=(Mt[8]+1)/Mt[0],At=Ct*yt,K=Ct*Et,I=gt/(-yt+Et),_t=I*-yt;if(k.matrixWorld.decompose(J.position,J.quaternion,J.scale),J.translateX(_t),J.translateZ(I),J.matrixWorld.compose(J.position,J.quaternion,J.scale),J.matrixWorldInverse.copy(J.matrixWorld).invert(),Y[10]===-1)J.projectionMatrix.copy(k.projectionMatrix),J.projectionMatrixInverse.copy(k.projectionMatrixInverse);else{let vt=Ct+I,Dt=bt+I,ct=At-_t,Yt=K+(gt-_t),R=Vt*bt/Dt*vt,y=ot*bt/Dt*vt;J.projectionMatrix.makePerspective(ct,Yt,R,y,vt,Dt),J.projectionMatrixInverse.copy(J.projectionMatrix).invert()}}function nt(J,k){k===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(k.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(s===null)return;let k=J.near,$=J.far;g.texture!==null&&(g.depthNear>0&&(k=g.depthNear),g.depthFar>0&&($=g.depthFar)),P.near=w.near=v.near=k,P.far=w.far=v.far=$,(U!==P.near||B!==P.far)&&(s.updateRenderState({depthNear:P.near,depthFar:P.far}),U=P.near,B=P.far),P.layers.mask=J.layers.mask|6,v.layers.mask=P.layers.mask&-5,w.layers.mask=P.layers.mask&-3;let gt=J.parent,Y=P.cameras;nt(P,gt);for(let Mt=0;Mt<Y.length;Mt++)nt(Y[Mt],gt);Y.length===2?H(P,v,w):P.projectionMatrix.copy(v.projectionMatrix),rt(J,P,gt)};function rt(J,k,$){$===null?J.matrix.copy(k.matrixWorld):(J.matrix.copy($.matrixWorld),J.matrix.invert(),J.matrix.multiply(k.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(k.projectionMatrix),J.projectionMatrixInverse.copy(k.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=ys*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(!(u===null&&d===null))return l},this.setFoveation=function(J){l=J,u!==null&&(u.fixedFoveation=J),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=J)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(P)},this.getCameraTexture=function(J){return m[J]};let wt=null;function Rt(J,k){if(f=k.getViewerPose(c||o),p=k,f!==null){let $=f.views;d!==null&&(t.setRenderTargetFramebuffer(S,d.framebuffer),t.setRenderTarget(S));let gt=!1;$.length!==P.cameras.length&&(P.cameras.length=0,gt=!0);for(let bt=0;bt<$.length;bt++){let Vt=$[bt],ot=null;if(d!==null)ot=d.getViewport(Vt);else{let Et=h.getViewSubImage(u,Vt);ot=Et.viewport,bt===0&&(t.setRenderTargetTextures(S,Et.colorTexture,Et.depthStencilTexture),t.setRenderTarget(S))}let yt=A[bt];yt===void 0&&(yt=new $e,yt.layers.enable(bt),yt.viewport=new Ae,A[bt]=yt),yt.matrix.fromArray(Vt.transform.matrix),yt.matrix.decompose(yt.position,yt.quaternion,yt.scale),yt.projectionMatrix.fromArray(Vt.projectionMatrix),yt.projectionMatrixInverse.copy(yt.projectionMatrix).invert(),yt.viewport.set(ot.x,ot.y,ot.width,ot.height),bt===0&&(P.matrix.copy(yt.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),gt===!0&&P.cameras.push(yt)}let Y=s.enabledFeatures;if(Y&&Y.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&b){h=n.getBinding();let bt=h.getDepthInformation($[0]);bt&&bt.isValid&&bt.texture&&g.init(bt,s.renderState)}if(Y&&Y.includes("camera-access")&&b){t.state.unbindTexture(),h=n.getBinding();for(let bt=0;bt<$.length;bt++){let Vt=$[bt].camera;if(Vt){let ot=m[Vt];ot||(ot=new cr,m[Vt]=ot);let yt=h.getCameraImage(Vt);ot.sourceTexture=yt}}}}for(let $=0;$<E.length;$++){let gt=T[$],Y=E[$];gt!==null&&Y!==void 0&&Y.update(gt,k,c||o)}wt&&wt(J,k),k.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:k}),p=null}let xt=new yu;xt.setAnimationLoop(Rt),this.setAnimationLoop=function(J){wt=J},this.dispose=function(){}}},mx=new re,Au=new jt;Au.set(-1,0,0,0,1,0,0,0,1);function gx(i,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,ec(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,x,M,S){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),h(g,m)):m.isMeshPhongMaterial?(r(g,m),f(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),u(g,m),m.isMeshPhysicalMaterial&&d(g,m,S)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),b(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(o(g,m),m.isLineDashedMaterial&&a(g,m)):m.isPointsMaterial?l(g,m,x,M):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===on&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===on&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let x=t.get(m),M=x.envMap,S=x.envMapRotation;M&&(g.envMap.value=M,g.envMapRotation.value.setFromMatrix4(mx.makeRotationFromEuler(S)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Au),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function o(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function a(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,x,M){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*x,g.scale.value=M*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function f(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function h(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function u(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function d(g,m,x){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===on&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=x.texture,g.transmissionSamplerSize.value.set(x.width,x.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function b(g,m){let x=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(x.matrixWorld),g.nearDistance.value=x.shadow.camera.near,g.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function xx(i,t,e,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(x,M){let S=M.program;n.uniformBlockBinding(x,S)}function c(x,M){let S=s[x.id];S===void 0&&(p(x),S=f(x),s[x.id]=S,x.addEventListener("dispose",g));let E=M.program;n.updateUBOMapping(x,E);let T=t.render.frame;r[x.id]!==T&&(u(x),r[x.id]=T)}function f(x){let M=h();x.__bindingPointIndex=M;let S=i.createBuffer(),E=x.__size,T=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,S),i.bufferData(i.UNIFORM_BUFFER,E,T),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,M,S),S}function h(){for(let x=0;x<a;x++)if(o.indexOf(x)===-1)return o.push(x),x;return $t("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(x){let M=s[x.id],S=x.uniforms,E=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let T=0,D=S.length;T<D;T++){let _=Array.isArray(S[T])?S[T]:[S[T]];for(let v=0,w=_.length;v<w;v++){let A=_[v];if(d(A,T,v,E)===!0){let P=A.__offset,U=Array.isArray(A.value)?A.value:[A.value],B=0;for(let N=0;N<U.length;N++){let F=U[N],O=b(F);typeof F=="number"||typeof F=="boolean"?(A.__data[0]=F,i.bufferSubData(i.UNIFORM_BUFFER,P+B,A.__data)):F.isMatrix3?(A.__data[0]=F.elements[0],A.__data[1]=F.elements[1],A.__data[2]=F.elements[2],A.__data[3]=0,A.__data[4]=F.elements[3],A.__data[5]=F.elements[4],A.__data[6]=F.elements[5],A.__data[7]=0,A.__data[8]=F.elements[6],A.__data[9]=F.elements[7],A.__data[10]=F.elements[8],A.__data[11]=0):ArrayBuffer.isView(F)?A.__data.set(new F.constructor(F.buffer,F.byteOffset,A.__data.length)):(F.toArray(A.__data,B),B+=O.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,P,A.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(x,M,S,E){let T=x.value,D=M+"_"+S;if(E[D]===void 0)return typeof T=="number"||typeof T=="boolean"?E[D]=T:ArrayBuffer.isView(T)?E[D]=T.slice():E[D]=T.clone(),!0;{let _=E[D];if(typeof T=="number"||typeof T=="boolean"){if(_!==T)return E[D]=T,!0}else{if(ArrayBuffer.isView(T))return!0;if(_.equals(T)===!1)return _.copy(T),!0}}return!1}function p(x){let M=x.uniforms,S=0,E=16;for(let D=0,_=M.length;D<_;D++){let v=Array.isArray(M[D])?M[D]:[M[D]];for(let w=0,A=v.length;w<A;w++){let P=v[w],U=Array.isArray(P.value)?P.value:[P.value];for(let B=0,N=U.length;B<N;B++){let F=U[B],O=b(F),L=S%E,G=L%O.boundary,H=L+G;S+=G,H!==0&&E-H<O.storage&&(S+=E-H),P.__data=new Float32Array(O.storage/Float32Array.BYTES_PER_ELEMENT),P.__offset=S,S+=O.storage}}}let T=S%E;return T>0&&(S+=E-T),x.__size=S,x.__cache={},this}function b(x){let M={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(M.boundary=4,M.storage=4):x.isVector2?(M.boundary=8,M.storage=8):x.isVector3||x.isColor?(M.boundary=16,M.storage=12):x.isVector4?(M.boundary=16,M.storage=16):x.isMatrix3?(M.boundary=48,M.storage=48):x.isMatrix4?(M.boundary=64,M.storage=64):x.isTexture?Zt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(M.boundary=16,M.storage=x.byteLength):Zt("WebGLRenderer: Unsupported uniform value type.",x),M}function g(x){let M=x.target;M.removeEventListener("dispose",g);let S=o.indexOf(M.__bindingPointIndex);o.splice(S,1),i.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function m(){for(let x in s)i.deleteBuffer(s[x]);o=[],s={},r={}}return{bind:l,update:c,dispose:m}}var _x=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),jn=null;function vx(){return jn===null&&(jn=new or(_x,16,16,Ui,un),jn.name="DFG_LUT",jn.minFilter=be,jn.magFilter=be,jn.wrapS=Xn,jn.wrapT=Xn,jn.generateMipmaps=!1,jn.needsUpdate=!0),jn}var ka=class{constructor(t={}){let{canvas:e=Vh(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:f="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:u=!1,outputBufferType:d=hn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let b=d,g=new Set([na,ea,ta]),m=new Set([hn,wn,Ps,Is,Ko,jo]),x=new Uint32Array(4),M=new Int32Array(4),S=new V,E=null,T=null,D=[],_=[],v=null;this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Sn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let w=this,A=!1,P=null;this._outputColorSpace=nn;let U=0,B=0,N=null,F=-1,O=null,L=new Ae,G=new Ae,H=null,nt=new Bt(0),rt=0,wt=e.width,Rt=e.height,xt=1,J=null,k=null,$=new Ae(0,0,wt,Rt),gt=new Ae(0,0,wt,Rt),Y=!1,Mt=new Ts,Ct=!1,bt=!1,Vt=new re,ot=new V,yt=new Ae,Et={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},At=!1;function K(){return N===null?xt:1}let I=n;function _t(C,q){return e.getContext(C,q)}try{let C={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:f,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"184"}`),e.addEventListener("webglcontextlost",ft,!1),e.addEventListener("webglcontextrestored",It,!1),e.addEventListener("webglcontextcreationerror",Kt,!1),I===null){let q="webgl2";if(I=_t(q,C),I===null)throw _t(q)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(C){throw $t("WebGLRenderer: "+C.message),C}let vt,Dt,ct,Yt,R,y,X,st,ht,ut,Q,W,Z,at,St,pt,dt,Lt,Ot,Gt,z,mt,it;function Pt(){vt=new A0(I),vt.init(),z=new fx(I,vt),Dt=new _0(I,vt,t,z),ct=new hx(I,vt),Dt.reversedDepthBuffer&&u&&ct.buffers.depth.setReversed(!0),Yt=new R0(I),R=new Jg,y=new ux(I,vt,ct,R,Dt,z,Yt),X=new T0(w),st=new Ld(I),mt=new g0(I,st),ht=new E0(I,st,Yt,mt),ut=new I0(I,ht,st,mt,Yt),Lt=new P0(I,Dt,y),St=new v0(R),Q=new $g(w,X,vt,Dt,mt,St),W=new gx(w,R),Z=new jg,at=new sx(vt),dt=new m0(w,X,ct,ut,p,l),pt=new cx(w,ut,Dt),it=new xx(I,Yt,Dt,ct),Ot=new x0(I,vt,Yt),Gt=new C0(I,vt,Yt),Yt.programs=Q.programs,w.capabilities=Dt,w.extensions=vt,w.properties=R,w.renderLists=Z,w.shadowMap=pt,w.state=ct,w.info=Yt}Pt(),b!==hn&&(v=new L0(b,e.width,e.height,s,r));let Tt=new vc(w,I);this.xr=Tt,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let C=vt.get("WEBGL_lose_context");C&&C.loseContext()},this.forceContextRestore=function(){let C=vt.get("WEBGL_lose_context");C&&C.restoreContext()},this.getPixelRatio=function(){return xt},this.setPixelRatio=function(C){C!==void 0&&(xt=C,this.setSize(wt,Rt,!1))},this.getSize=function(C){return C.set(wt,Rt)},this.setSize=function(C,q,et=!0){if(Tt.isPresenting){Zt("WebGLRenderer: Can't change size while VR device is presenting.");return}wt=C,Rt=q,e.width=Math.floor(C*xt),e.height=Math.floor(q*xt),et===!0&&(e.style.width=C+"px",e.style.height=q+"px"),v!==null&&v.setSize(e.width,e.height),this.setViewport(0,0,C,q)},this.getDrawingBufferSize=function(C){return C.set(wt*xt,Rt*xt).floor()},this.setDrawingBufferSize=function(C,q,et){wt=C,Rt=q,xt=et,e.width=Math.floor(C*et),e.height=Math.floor(q*et),this.setViewport(0,0,C,q)},this.setEffects=function(C){if(b===hn){$t("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(C){for(let q=0;q<C.length;q++)if(C[q].isOutputPass===!0){Zt("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}v.setEffects(C||[])},this.getCurrentViewport=function(C){return C.copy(L)},this.getViewport=function(C){return C.copy($)},this.setViewport=function(C,q,et,j){C.isVector4?$.set(C.x,C.y,C.z,C.w):$.set(C,q,et,j),ct.viewport(L.copy($).multiplyScalar(xt).round())},this.getScissor=function(C){return C.copy(gt)},this.setScissor=function(C,q,et,j){C.isVector4?gt.set(C.x,C.y,C.z,C.w):gt.set(C,q,et,j),ct.scissor(G.copy(gt).multiplyScalar(xt).round())},this.getScissorTest=function(){return Y},this.setScissorTest=function(C){ct.setScissorTest(Y=C)},this.setOpaqueSort=function(C){J=C},this.setTransparentSort=function(C){k=C},this.getClearColor=function(C){return C.copy(dt.getClearColor())},this.setClearColor=function(){dt.setClearColor(...arguments)},this.getClearAlpha=function(){return dt.getClearAlpha()},this.setClearAlpha=function(){dt.setClearAlpha(...arguments)},this.clear=function(C=!0,q=!0,et=!0){let j=0;if(C){let tt=!1;if(N!==null){let Ft=N.texture.format;tt=g.has(Ft)}if(tt){let Ft=N.texture.type,kt=m.has(Ft),Ut=dt.getClearColor(),Ht=dt.getClearAlpha(),Wt=Ut.r,Qt=Ut.g,ie=Ut.b;kt?(x[0]=Wt,x[1]=Qt,x[2]=ie,x[3]=Ht,I.clearBufferuiv(I.COLOR,0,x)):(M[0]=Wt,M[1]=Qt,M[2]=ie,M[3]=Ht,I.clearBufferiv(I.COLOR,0,M))}else j|=I.COLOR_BUFFER_BIT}q&&(j|=I.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),et&&(j|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),j!==0&&I.clear(j)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(C){C.setRenderer(this),P=C},this.dispose=function(){e.removeEventListener("webglcontextlost",ft,!1),e.removeEventListener("webglcontextrestored",It,!1),e.removeEventListener("webglcontextcreationerror",Kt,!1),dt.dispose(),Z.dispose(),at.dispose(),R.dispose(),X.dispose(),ut.dispose(),mt.dispose(),it.dispose(),Q.dispose(),Tt.dispose(),Tt.removeEventListener("sessionstart",tn),Tt.removeEventListener("sessionend",kr),ni.stop()};function ft(C){C.preventDefault(),Js("WebGLRenderer: Context Lost."),A=!0}function It(){Js("WebGLRenderer: Context Restored."),A=!1;let C=Yt.autoReset,q=pt.enabled,et=pt.autoUpdate,j=pt.needsUpdate,tt=pt.type;Pt(),Yt.autoReset=C,pt.enabled=q,pt.autoUpdate=et,pt.needsUpdate=j,pt.type=tt}function Kt(C){$t("WebGLRenderer: A WebGL context could not be created. Reason: ",C.statusMessage)}function Se(C){let q=C.target;q.removeEventListener("dispose",Se),ce(q)}function ce(C){gn(C),R.remove(C)}function gn(C){let q=R.get(C).programs;q!==void 0&&(q.forEach(function(et){Q.releaseProgram(et)}),C.isShaderMaterial&&Q.releaseShaderCache(C))}this.renderBufferDirect=function(C,q,et,j,tt,Ft){q===null&&(q=Et);let kt=tt.isMesh&&tt.matrixWorld.determinant()<0,Ut=Ln(C,q,et,j,tt);ct.setMaterial(j,kt);let Ht=et.index,Wt=1;if(j.wireframe===!0){if(Ht=ht.getWireframeAttribute(et),Ht===void 0)return;Wt=2}let Qt=et.drawRange,ie=et.attributes.position,qt=Qt.start*Wt,fe=(Qt.start+Qt.count)*Wt;Ft!==null&&(qt=Math.max(qt,Ft.start*Wt),fe=Math.min(fe,(Ft.start+Ft.count)*Wt)),Ht!==null?(qt=Math.max(qt,0),fe=Math.min(fe,Ht.count)):ie!=null&&(qt=Math.max(qt,0),fe=Math.min(fe,ie.count));let Ce=fe-qt;if(Ce<0||Ce===1/0)return;mt.setup(tt,j,Ut,et,Ht);let Ee,me=Ot;if(Ht!==null&&(Ee=st.get(Ht),me=Gt,me.setIndex(Ee)),tt.isMesh)j.wireframe===!0?(ct.setLineWidth(j.wireframeLinewidth*K()),me.setMode(I.LINES)):me.setMode(I.TRIANGLES);else if(tt.isLine){let qe=j.linewidth;qe===void 0&&(qe=1),ct.setLineWidth(qe*K()),tt.isLineSegments?me.setMode(I.LINES):tt.isLineLoop?me.setMode(I.LINE_LOOP):me.setMode(I.LINE_STRIP)}else tt.isPoints?me.setMode(I.POINTS):tt.isSprite&&me.setMode(I.TRIANGLES);if(tt.isBatchedMesh)if(vt.get("WEBGL_multi_draw"))me.renderMultiDraw(tt._multiDrawStarts,tt._multiDrawCounts,tt._multiDrawCount);else{let qe=tt._multiDrawStarts,zt=tt._multiDrawCounts,_n=tt._multiDrawCount,ae=Ht?st.get(Ht).bytesPerElement:1,Cn=R.get(j).currentProgram.getUniforms();for(let Hn=0;Hn<_n;Hn++)Cn.setValue(I,"_gl_DrawID",Hn),me.render(qe[Hn]/ae,zt[Hn])}else if(tt.isInstancedMesh)me.renderInstances(qt,Ce,tt.count);else if(et.isInstancedBufferGeometry){let qe=et._maxInstanceCount!==void 0?et._maxInstanceCount:1/0,zt=Math.min(et.instanceCount,qe);me.renderInstances(qt,Ce,zt)}else me.render(qt,Ce)};function pe(C,q,et){C.transparent===!0&&C.side===je&&C.forceSinglePass===!1?(C.side=on,C.needsUpdate=!0,En(C,q,et),C.side=fi,C.needsUpdate=!0,En(C,q,et),C.side=je):En(C,q,et)}this.compile=function(C,q,et=null){et===null&&(et=C),T=at.get(et),T.init(q),_.push(T),et.traverseVisible(function(tt){tt.isLight&&tt.layers.test(q.layers)&&(T.pushLight(tt),tt.castShadow&&T.pushShadow(tt))}),C!==et&&C.traverseVisible(function(tt){tt.isLight&&tt.layers.test(q.layers)&&(T.pushLight(tt),tt.castShadow&&T.pushShadow(tt))}),T.setupLights();let j=new Set;return C.traverse(function(tt){if(!(tt.isMesh||tt.isPoints||tt.isLine||tt.isSprite))return;let Ft=tt.material;if(Ft)if(Array.isArray(Ft))for(let kt=0;kt<Ft.length;kt++){let Ut=Ft[kt];pe(Ut,et,tt),j.add(Ut)}else pe(Ft,et,tt),j.add(Ft)}),T=_.pop(),j},this.compileAsync=function(C,q,et=null){let j=this.compile(C,q,et);return new Promise(tt=>{function Ft(){if(j.forEach(function(kt){R.get(kt).currentProgram.isReady()&&j.delete(kt)}),j.size===0){tt(C);return}setTimeout(Ft,10)}vt.get("KHR_parallel_shader_compile")!==null?Ft():setTimeout(Ft,10)})};let Ne=null;function An(C){Ne&&Ne(C)}function tn(){ni.stop()}function kr(){ni.start()}let ni=new yu;ni.setAnimationLoop(An),typeof self<"u"&&ni.setContext(self),this.setAnimationLoop=function(C){Ne=C,Tt.setAnimationLoop(C),C===null?ni.stop():ni.start()},Tt.addEventListener("sessionstart",tn),Tt.addEventListener("sessionend",kr),this.render=function(C,q){if(q!==void 0&&q.isCamera!==!0){$t("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(A===!0)return;P!==null&&P.renderStart(C,q);let et=Tt.enabled===!0&&Tt.isPresenting===!0,j=v!==null&&(N===null||et)&&v.begin(w,N);if(C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),q.parent===null&&q.matrixWorldAutoUpdate===!0&&q.updateMatrixWorld(),Tt.enabled===!0&&Tt.isPresenting===!0&&(v===null||v.isCompositing()===!1)&&(Tt.cameraAutoUpdate===!0&&Tt.updateCamera(q),q=Tt.getCamera()),C.isScene===!0&&C.onBeforeRender(w,C,q,N),T=at.get(C,_.length),T.init(q),T.state.textureUnits=y.getTextureUnits(),_.push(T),Vt.multiplyMatrices(q.projectionMatrix,q.matrixWorldInverse),Mt.setFromProjectionMatrix(Vt,Bn,q.reversedDepth),bt=this.localClippingEnabled,Ct=St.init(this.clippingPlanes,bt),E=Z.get(C,D.length),E.init(),D.push(E),Tt.enabled===!0&&Tt.isPresenting===!0){let kt=w.xr.getDepthSensingMesh();kt!==null&&we(kt,q,-1/0,w.sortObjects)}we(C,q,0,w.sortObjects),E.finish(),w.sortObjects===!0&&E.sort(J,k),At=Tt.enabled===!1||Tt.isPresenting===!1||Tt.hasDepthSensing()===!1,At&&dt.addToRenderList(E,C),this.info.render.frame++,Ct===!0&&St.beginShadows();let tt=T.state.shadowsArray;if(pt.render(tt,C,q),Ct===!0&&St.endShadows(),this.info.autoReset===!0&&this.info.reset(),(j&&v.hasRenderPass())===!1){let kt=E.opaque,Ut=E.transmissive;if(T.setupLights(),q.isArrayCamera){let Ht=q.cameras;if(Ut.length>0)for(let Wt=0,Qt=Ht.length;Wt<Qt;Wt++){let ie=Ht[Wt];Dn(kt,Ut,C,ie)}At&&dt.render(C);for(let Wt=0,Qt=Ht.length;Wt<Qt;Wt++){let ie=Ht[Wt];Ve(E,C,ie,ie.viewport)}}else Ut.length>0&&Dn(kt,Ut,C,q),At&&dt.render(C),Ve(E,C,q)}N!==null&&B===0&&(y.updateMultisampleRenderTarget(N),y.updateRenderTargetMipmap(N)),j&&v.end(w),C.isScene===!0&&C.onAfterRender(w,C,q),mt.resetDefaultState(),F=-1,O=null,_.pop(),_.length>0?(T=_[_.length-1],y.setTextureUnits(T.state.textureUnits),Ct===!0&&St.setGlobalState(w.clippingPlanes,T.state.camera)):T=null,D.pop(),D.length>0?E=D[D.length-1]:E=null,P!==null&&P.renderEnd()};function we(C,q,et,j){if(C.visible===!1)return;if(C.layers.test(q.layers)){if(C.isGroup)et=C.renderOrder;else if(C.isLOD)C.autoUpdate===!0&&C.update(q);else if(C.isLightProbeGrid)T.pushLightProbeGrid(C);else if(C.isLight)T.pushLight(C),C.castShadow&&T.pushShadow(C);else if(C.isSprite){if(!C.frustumCulled||Mt.intersectsSprite(C)){j&&yt.setFromMatrixPosition(C.matrixWorld).applyMatrix4(Vt);let kt=ut.update(C),Ut=C.material;Ut.visible&&E.push(C,kt,Ut,et,yt.z,null)}}else if((C.isMesh||C.isLine||C.isPoints)&&(!C.frustumCulled||Mt.intersectsObject(C))){let kt=ut.update(C),Ut=C.material;if(j&&(C.boundingSphere!==void 0?(C.boundingSphere===null&&C.computeBoundingSphere(),yt.copy(C.boundingSphere.center)):(kt.boundingSphere===null&&kt.computeBoundingSphere(),yt.copy(kt.boundingSphere.center)),yt.applyMatrix4(C.matrixWorld).applyMatrix4(Vt)),Array.isArray(Ut)){let Ht=kt.groups;for(let Wt=0,Qt=Ht.length;Wt<Qt;Wt++){let ie=Ht[Wt],qt=Ut[ie.materialIndex];qt&&qt.visible&&E.push(C,kt,qt,et,yt.z,ie)}}else Ut.visible&&E.push(C,kt,Ut,et,yt.z,null)}}let Ft=C.children;for(let kt=0,Ut=Ft.length;kt<Ut;kt++)we(Ft[kt],q,et,j)}function Ve(C,q,et,j){let{opaque:tt,transmissive:Ft,transparent:kt}=C;T.setupLightsView(et),Ct===!0&&St.setGlobalState(w.clippingPlanes,et),j&&ct.viewport(L.copy(j)),tt.length>0&&ii(tt,q,et),Ft.length>0&&ii(Ft,q,et),kt.length>0&&ii(kt,q,et),ct.buffers.depth.setTest(!0),ct.buffers.depth.setMask(!0),ct.buffers.color.setMask(!0),ct.setPolygonOffset(!1)}function Dn(C,q,et,j){if((et.isScene===!0?et.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[j.id]===void 0){let qt=vt.has("EXT_color_buffer_half_float")||vt.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[j.id]=new We(1,1,{generateMipmaps:!0,type:qt?un:hn,minFilter:Kn,samples:Math.max(4,Dt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:oe.workingColorSpace})}let Ft=T.state.transmissionRenderTarget[j.id],kt=j.viewport||L;Ft.setSize(kt.z*w.transmissionResolutionScale,kt.w*w.transmissionResolutionScale);let Ut=w.getRenderTarget(),Ht=w.getActiveCubeFace(),Wt=w.getActiveMipmapLevel();w.setRenderTarget(Ft),w.getClearColor(nt),rt=w.getClearAlpha(),rt<1&&w.setClearColor(16777215,.5),w.clear(),At&&dt.render(et);let Qt=w.toneMapping;w.toneMapping=Sn;let ie=j.viewport;if(j.viewport!==void 0&&(j.viewport=void 0),T.setupLightsView(j),Ct===!0&&St.setGlobalState(w.clippingPlanes,j),ii(C,et,j),y.updateMultisampleRenderTarget(Ft),y.updateRenderTargetMipmap(Ft),vt.has("WEBGL_multisampled_render_to_texture")===!1){let qt=!1;for(let fe=0,Ce=q.length;fe<Ce;fe++){let Ee=q[fe],{object:me,geometry:qe,material:zt,group:_n}=Ee;if(zt.side===je&&me.layers.test(j.layers)){let ae=zt.side;zt.side=on,zt.needsUpdate=!0,xn(me,et,j,qe,zt,_n),zt.side=ae,zt.needsUpdate=!0,qt=!0}}qt===!0&&(y.updateMultisampleRenderTarget(Ft),y.updateRenderTargetMipmap(Ft))}w.setRenderTarget(Ut,Ht,Wt),w.setClearColor(nt,rt),ie!==void 0&&(j.viewport=ie),w.toneMapping=Qt}function ii(C,q,et){let j=q.isScene===!0?q.overrideMaterial:null;for(let tt=0,Ft=C.length;tt<Ft;tt++){let kt=C[tt],{object:Ut,geometry:Ht,group:Wt}=kt,Qt=kt.material;Qt.allowOverride===!0&&j!==null&&(Qt=j),Ut.layers.test(et.layers)&&xn(Ut,q,et,Ht,Qt,Wt)}}function xn(C,q,et,j,tt,Ft){C.onBeforeRender(w,q,et,j,tt,Ft),C.modelViewMatrix.multiplyMatrices(et.matrixWorldInverse,C.matrixWorld),C.normalMatrix.getNormalMatrix(C.modelViewMatrix),tt.onBeforeRender(w,q,et,j,C,Ft),tt.transparent===!0&&tt.side===je&&tt.forceSinglePass===!1?(tt.side=on,tt.needsUpdate=!0,w.renderBufferDirect(et,q,j,tt,C,Ft),tt.side=fi,tt.needsUpdate=!0,w.renderBufferDirect(et,q,j,tt,C,Ft),tt.side=je):w.renderBufferDirect(et,q,j,tt,C,Ft),C.onAfterRender(w,q,et,j,tt,Ft)}function En(C,q,et){q.isScene!==!0&&(q=Et);let j=R.get(C),tt=T.state.lights,Ft=T.state.shadowsArray,kt=tt.state.version,Ut=Q.getParameters(C,tt.state,Ft,q,et,T.state.lightProbeGridArray),Ht=Q.getProgramCacheKey(Ut),Wt=j.programs;j.environment=C.isMeshStandardMaterial||C.isMeshLambertMaterial||C.isMeshPhongMaterial?q.environment:null,j.fog=q.fog;let Qt=C.isMeshStandardMaterial||C.isMeshLambertMaterial&&!C.envMap||C.isMeshPhongMaterial&&!C.envMap;j.envMap=X.get(C.envMap||j.environment,Qt),j.envMapRotation=j.environment!==null&&C.envMap===null?q.environmentRotation:C.envMapRotation,Wt===void 0&&(C.addEventListener("dispose",Se),Wt=new Map,j.programs=Wt);let ie=Wt.get(Ht);if(ie!==void 0){if(j.currentProgram===ie&&j.lightsStateVersion===kt)return cn(C,Ut),ie}else Ut.uniforms=Q.getUniforms(C),P!==null&&C.isNodeMaterial&&P.build(C,et,Ut),C.onBeforeCompile(Ut,w),ie=Q.acquireProgram(Ut,Ht),Wt.set(Ht,ie),j.uniforms=Ut.uniforms;let qt=j.uniforms;return(!C.isShaderMaterial&&!C.isRawShaderMaterial||C.clipping===!0)&&(qt.clippingPlanes=St.uniform),cn(C,Ut),j.needsLights=gf(C),j.lightsStateVersion=kt,j.needsLights&&(qt.ambientLightColor.value=tt.state.ambient,qt.lightProbe.value=tt.state.probe,qt.directionalLights.value=tt.state.directional,qt.directionalLightShadows.value=tt.state.directionalShadow,qt.spotLights.value=tt.state.spot,qt.spotLightShadows.value=tt.state.spotShadow,qt.rectAreaLights.value=tt.state.rectArea,qt.ltc_1.value=tt.state.rectAreaLTC1,qt.ltc_2.value=tt.state.rectAreaLTC2,qt.pointLights.value=tt.state.point,qt.pointLightShadows.value=tt.state.pointShadow,qt.hemisphereLights.value=tt.state.hemi,qt.directionalShadowMatrix.value=tt.state.directionalShadowMatrix,qt.spotLightMatrix.value=tt.state.spotLightMatrix,qt.spotLightMap.value=tt.state.spotLightMap,qt.pointShadowMatrix.value=tt.state.pointShadowMatrix),j.lightProbeGrid=T.state.lightProbeGridArray.length>0,j.currentProgram=ie,j.uniformsList=null,ie}function Gn(C){if(C.uniformsList===null){let q=C.currentProgram.getUniforms();C.uniformsList=Ls.seqWithValue(q.seq,C.uniforms)}return C.uniformsList}function cn(C,q){let et=R.get(C);et.outputColorSpace=q.outputColorSpace,et.batching=q.batching,et.batchingColor=q.batchingColor,et.instancing=q.instancing,et.instancingColor=q.instancingColor,et.instancingMorph=q.instancingMorph,et.skinning=q.skinning,et.morphTargets=q.morphTargets,et.morphNormals=q.morphNormals,et.morphColors=q.morphColors,et.morphTargetsCount=q.morphTargetsCount,et.numClippingPlanes=q.numClippingPlanes,et.numIntersection=q.numClipIntersection,et.vertexAlphas=q.vertexAlphas,et.vertexTangents=q.vertexTangents,et.toneMapping=q.toneMapping}function Xe(C,q){if(C.length===0)return null;if(C.length===1)return C[0].texture!==null?C[0]:null;S.setFromMatrixPosition(q.matrixWorld);for(let et=0,j=C.length;et<j;et++){let tt=C[et];if(tt.texture!==null&&tt.boundingBox.containsPoint(S))return tt}return null}function Ln(C,q,et,j,tt){q.isScene!==!0&&(q=Et),y.resetTextureUnits();let Ft=q.fog,kt=j.isMeshStandardMaterial||j.isMeshLambertMaterial||j.isMeshPhongMaterial?q.environment:null,Ut=N===null?w.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:oe.workingColorSpace,Ht=j.isMeshStandardMaterial||j.isMeshLambertMaterial&&!j.envMap||j.isMeshPhongMaterial&&!j.envMap,Wt=X.get(j.envMap||kt,Ht),Qt=j.vertexColors===!0&&!!et.attributes.color&&et.attributes.color.itemSize===4,ie=!!et.attributes.tangent&&(!!j.normalMap||j.anisotropy>0),qt=!!et.morphAttributes.position,fe=!!et.morphAttributes.normal,Ce=!!et.morphAttributes.color,Ee=Sn;j.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(Ee=w.toneMapping);let me=et.morphAttributes.position||et.morphAttributes.normal||et.morphAttributes.color,qe=me!==void 0?me.length:0,zt=R.get(j),_n=T.state.lights;if(Ct===!0&&(bt===!0||C!==O)){let xe=C===O&&j.id===F;St.setState(j,C,xe)}let ae=!1;j.version===zt.__version?(zt.needsLights&&zt.lightsStateVersion!==_n.state.version||zt.outputColorSpace!==Ut||tt.isBatchedMesh&&zt.batching===!1||!tt.isBatchedMesh&&zt.batching===!0||tt.isBatchedMesh&&zt.batchingColor===!0&&tt.colorTexture===null||tt.isBatchedMesh&&zt.batchingColor===!1&&tt.colorTexture!==null||tt.isInstancedMesh&&zt.instancing===!1||!tt.isInstancedMesh&&zt.instancing===!0||tt.isSkinnedMesh&&zt.skinning===!1||!tt.isSkinnedMesh&&zt.skinning===!0||tt.isInstancedMesh&&zt.instancingColor===!0&&tt.instanceColor===null||tt.isInstancedMesh&&zt.instancingColor===!1&&tt.instanceColor!==null||tt.isInstancedMesh&&zt.instancingMorph===!0&&tt.morphTexture===null||tt.isInstancedMesh&&zt.instancingMorph===!1&&tt.morphTexture!==null||zt.envMap!==Wt||j.fog===!0&&zt.fog!==Ft||zt.numClippingPlanes!==void 0&&(zt.numClippingPlanes!==St.numPlanes||zt.numIntersection!==St.numIntersection)||zt.vertexAlphas!==Qt||zt.vertexTangents!==ie||zt.morphTargets!==qt||zt.morphNormals!==fe||zt.morphColors!==Ce||zt.toneMapping!==Ee||zt.morphTargetsCount!==qe||!!zt.lightProbeGrid!=T.state.lightProbeGridArray.length>0)&&(ae=!0):(ae=!0,zt.__version=j.version);let Cn=zt.currentProgram;ae===!0&&(Cn=En(j,q,tt),P&&j.isNodeMaterial&&P.onUpdateProgram(j,Cn,zt));let Hn=!1,xi=!1,ns=!1,ge=Cn.getUniforms(),Re=zt.uniforms;if(ct.useProgram(Cn.program)&&(Hn=!0,xi=!0,ns=!0),j.id!==F&&(F=j.id,xi=!0),zt.needsLights){let xe=Xe(T.state.lightProbeGridArray,tt);zt.lightProbeGrid!==xe&&(zt.lightProbeGrid=xe,xi=!0)}if(Hn||O!==C){ct.buffers.depth.getReversed()&&C.reversedDepth!==!0&&(C._reversedDepth=!0,C.updateProjectionMatrix()),ge.setValue(I,"projectionMatrix",C.projectionMatrix),ge.setValue(I,"viewMatrix",C.matrixWorldInverse);let vi=ge.map.cameraPosition;vi!==void 0&&vi.setValue(I,ot.setFromMatrixPosition(C.matrixWorld)),Dt.logarithmicDepthBuffer&&ge.setValue(I,"logDepthBufFC",2/(Math.log(C.far+1)/Math.LN2)),(j.isMeshPhongMaterial||j.isMeshToonMaterial||j.isMeshLambertMaterial||j.isMeshBasicMaterial||j.isMeshStandardMaterial||j.isShaderMaterial)&&ge.setValue(I,"isOrthographic",C.isOrthographicCamera===!0),O!==C&&(O=C,xi=!0,ns=!0)}if(zt.needsLights&&(_n.state.directionalShadowMap.length>0&&ge.setValue(I,"directionalShadowMap",_n.state.directionalShadowMap,y),_n.state.spotShadowMap.length>0&&ge.setValue(I,"spotShadowMap",_n.state.spotShadowMap,y),_n.state.pointShadowMap.length>0&&ge.setValue(I,"pointShadowMap",_n.state.pointShadowMap,y)),tt.isSkinnedMesh){ge.setOptional(I,tt,"bindMatrix"),ge.setOptional(I,tt,"bindMatrixInverse");let xe=tt.skeleton;xe&&(xe.boneTexture===null&&xe.computeBoneTexture(),ge.setValue(I,"boneTexture",xe.boneTexture,y))}tt.isBatchedMesh&&(ge.setOptional(I,tt,"batchingTexture"),ge.setValue(I,"batchingTexture",tt._matricesTexture,y),ge.setOptional(I,tt,"batchingIdTexture"),ge.setValue(I,"batchingIdTexture",tt._indirectTexture,y),ge.setOptional(I,tt,"batchingColorTexture"),tt._colorsTexture!==null&&ge.setValue(I,"batchingColorTexture",tt._colorsTexture,y));let _i=et.morphAttributes;if((_i.position!==void 0||_i.normal!==void 0||_i.color!==void 0)&&Lt.update(tt,et,Cn),(xi||zt.receiveShadow!==tt.receiveShadow)&&(zt.receiveShadow=tt.receiveShadow,ge.setValue(I,"receiveShadow",tt.receiveShadow)),(j.isMeshStandardMaterial||j.isMeshLambertMaterial||j.isMeshPhongMaterial)&&j.envMap===null&&q.environment!==null&&(Re.envMapIntensity.value=q.environmentIntensity),Re.dfgLUT!==void 0&&(Re.dfgLUT.value=vx()),xi){if(ge.setValue(I,"toneMappingExposure",w.toneMappingExposure),zt.needsLights&&Fs(Re,ns),Ft&&j.fog===!0&&W.refreshFogUniforms(Re,Ft),W.refreshMaterialUniforms(Re,j,xt,Rt,T.state.transmissionRenderTarget[C.id]),zt.needsLights&&zt.lightProbeGrid){let xe=zt.lightProbeGrid;Re.probesSH.value=xe.texture,Re.probesMin.value.copy(xe.boundingBox.min),Re.probesMax.value.copy(xe.boundingBox.max),Re.probesResolution.value.copy(xe.resolution)}Ls.upload(I,Gn(zt),Re,y)}if(j.isShaderMaterial&&j.uniformsNeedUpdate===!0&&(Ls.upload(I,Gn(zt),Re,y),j.uniformsNeedUpdate=!1),j.isSpriteMaterial&&ge.setValue(I,"center",tt.center),ge.setValue(I,"modelViewMatrix",tt.modelViewMatrix),ge.setValue(I,"normalMatrix",tt.normalMatrix),ge.setValue(I,"modelMatrix",tt.matrixWorld),j.uniformsGroups!==void 0){let xe=j.uniformsGroups;for(let vi=0,is=xe.length;vi<is;vi++){let Fc=xe[vi];it.update(Fc,Cn),it.bind(Fc,Cn)}}return Cn}function Fs(C,q){C.ambientLightColor.needsUpdate=q,C.lightProbe.needsUpdate=q,C.directionalLights.needsUpdate=q,C.directionalLightShadows.needsUpdate=q,C.pointLights.needsUpdate=q,C.pointLightShadows.needsUpdate=q,C.spotLights.needsUpdate=q,C.spotLightShadows.needsUpdate=q,C.rectAreaLights.needsUpdate=q,C.hemisphereLights.needsUpdate=q}function gf(C){return C.isMeshLambertMaterial||C.isMeshToonMaterial||C.isMeshPhongMaterial||C.isMeshStandardMaterial||C.isShadowMaterial||C.isShaderMaterial&&C.lights===!0}this.getActiveCubeFace=function(){return U},this.getActiveMipmapLevel=function(){return B},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(C,q,et){let j=R.get(C);j.__autoAllocateDepthBuffer=C.resolveDepthBuffer===!1,j.__autoAllocateDepthBuffer===!1&&(j.__useRenderToTexture=!1),R.get(C.texture).__webglTexture=q,R.get(C.depthTexture).__webglTexture=j.__autoAllocateDepthBuffer?void 0:et,j.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(C,q){let et=R.get(C);et.__webglFramebuffer=q,et.__useDefaultFramebuffer=q===void 0};let xf=I.createFramebuffer();this.setRenderTarget=function(C,q=0,et=0){N=C,U=q,B=et;let j=null,tt=!1,Ft=!1;if(C){let Ut=R.get(C);if(Ut.__useDefaultFramebuffer!==void 0){ct.bindFramebuffer(I.FRAMEBUFFER,Ut.__webglFramebuffer),L.copy(C.viewport),G.copy(C.scissor),H=C.scissorTest,ct.viewport(L),ct.scissor(G),ct.setScissorTest(H),F=-1;return}else if(Ut.__webglFramebuffer===void 0)y.setupRenderTarget(C);else if(Ut.__hasExternalTextures)y.rebindTextures(C,R.get(C.texture).__webglTexture,R.get(C.depthTexture).__webglTexture);else if(C.depthBuffer){let Qt=C.depthTexture;if(Ut.__boundDepthTexture!==Qt){if(Qt!==null&&R.has(Qt)&&(C.width!==Qt.image.width||C.height!==Qt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");y.setupDepthRenderbuffer(C)}}let Ht=C.texture;(Ht.isData3DTexture||Ht.isDataArrayTexture||Ht.isCompressedArrayTexture)&&(Ft=!0);let Wt=R.get(C).__webglFramebuffer;C.isWebGLCubeRenderTarget?(Array.isArray(Wt[q])?j=Wt[q][et]:j=Wt[q],tt=!0):C.samples>0&&y.useMultisampledRTT(C)===!1?j=R.get(C).__webglMultisampledFramebuffer:Array.isArray(Wt)?j=Wt[et]:j=Wt,L.copy(C.viewport),G.copy(C.scissor),H=C.scissorTest}else L.copy($).multiplyScalar(xt).floor(),G.copy(gt).multiplyScalar(xt).floor(),H=Y;if(et!==0&&(j=xf),ct.bindFramebuffer(I.FRAMEBUFFER,j)&&ct.drawBuffers(C,j),ct.viewport(L),ct.scissor(G),ct.setScissorTest(H),tt){let Ut=R.get(C.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+q,Ut.__webglTexture,et)}else if(Ft){let Ut=q;for(let Ht=0;Ht<C.textures.length;Ht++){let Wt=R.get(C.textures[Ht]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+Ht,Wt.__webglTexture,et,Ut)}}else if(C!==null&&et!==0){let Ut=R.get(C.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Ut.__webglTexture,et)}F=-1},this.readRenderTargetPixels=function(C,q,et,j,tt,Ft,kt,Ut=0){if(!(C&&C.isWebGLRenderTarget)){$t("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ht=R.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&kt!==void 0&&(Ht=Ht[kt]),Ht){ct.bindFramebuffer(I.FRAMEBUFFER,Ht);try{let Wt=C.textures[Ut],Qt=Wt.format,ie=Wt.type;if(C.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+Ut),!Dt.textureFormatReadable(Qt)){$t("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Dt.textureTypeReadable(ie)){$t("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}q>=0&&q<=C.width-j&&et>=0&&et<=C.height-tt&&I.readPixels(q,et,j,tt,z.convert(Qt),z.convert(ie),Ft)}finally{let Wt=N!==null?R.get(N).__webglFramebuffer:null;ct.bindFramebuffer(I.FRAMEBUFFER,Wt)}}},this.readRenderTargetPixelsAsync=async function(C,q,et,j,tt,Ft,kt,Ut=0){if(!(C&&C.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ht=R.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&kt!==void 0&&(Ht=Ht[kt]),Ht)if(q>=0&&q<=C.width-j&&et>=0&&et<=C.height-tt){ct.bindFramebuffer(I.FRAMEBUFFER,Ht);let Wt=C.textures[Ut],Qt=Wt.format,ie=Wt.type;if(C.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+Ut),!Dt.textureFormatReadable(Qt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Dt.textureTypeReadable(ie))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let qt=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,qt),I.bufferData(I.PIXEL_PACK_BUFFER,Ft.byteLength,I.STREAM_READ),I.readPixels(q,et,j,tt,z.convert(Qt),z.convert(ie),0);let fe=N!==null?R.get(N).__webglFramebuffer:null;ct.bindFramebuffer(I.FRAMEBUFFER,fe);let Ce=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await Hh(I,Ce,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,qt),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,Ft),I.deleteBuffer(qt),I.deleteSync(Ce),Ft}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(C,q=null,et=0){let j=Math.pow(2,-et),tt=Math.floor(C.image.width*j),Ft=Math.floor(C.image.height*j),kt=q!==null?q.x:0,Ut=q!==null?q.y:0;y.setTexture2D(C,0),I.copyTexSubImage2D(I.TEXTURE_2D,et,0,0,kt,Ut,tt,Ft),ct.unbindTexture()};let _f=I.createFramebuffer(),vf=I.createFramebuffer();this.copyTextureToTexture=function(C,q,et=null,j=null,tt=0,Ft=0){let kt,Ut,Ht,Wt,Qt,ie,qt,fe,Ce,Ee=C.isCompressedTexture?C.mipmaps[Ft]:C.image;if(et!==null)kt=et.max.x-et.min.x,Ut=et.max.y-et.min.y,Ht=et.isBox3?et.max.z-et.min.z:1,Wt=et.min.x,Qt=et.min.y,ie=et.isBox3?et.min.z:0;else{let Re=Math.pow(2,-tt);kt=Math.floor(Ee.width*Re),Ut=Math.floor(Ee.height*Re),C.isDataArrayTexture?Ht=Ee.depth:C.isData3DTexture?Ht=Math.floor(Ee.depth*Re):Ht=1,Wt=0,Qt=0,ie=0}j!==null?(qt=j.x,fe=j.y,Ce=j.z):(qt=0,fe=0,Ce=0);let me=z.convert(q.format),qe=z.convert(q.type),zt;q.isData3DTexture?(y.setTexture3D(q,0),zt=I.TEXTURE_3D):q.isDataArrayTexture||q.isCompressedArrayTexture?(y.setTexture2DArray(q,0),zt=I.TEXTURE_2D_ARRAY):(y.setTexture2D(q,0),zt=I.TEXTURE_2D),ct.activeTexture(I.TEXTURE0),ct.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,q.flipY),ct.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,q.premultiplyAlpha),ct.pixelStorei(I.UNPACK_ALIGNMENT,q.unpackAlignment);let _n=ct.getParameter(I.UNPACK_ROW_LENGTH),ae=ct.getParameter(I.UNPACK_IMAGE_HEIGHT),Cn=ct.getParameter(I.UNPACK_SKIP_PIXELS),Hn=ct.getParameter(I.UNPACK_SKIP_ROWS),xi=ct.getParameter(I.UNPACK_SKIP_IMAGES);ct.pixelStorei(I.UNPACK_ROW_LENGTH,Ee.width),ct.pixelStorei(I.UNPACK_IMAGE_HEIGHT,Ee.height),ct.pixelStorei(I.UNPACK_SKIP_PIXELS,Wt),ct.pixelStorei(I.UNPACK_SKIP_ROWS,Qt),ct.pixelStorei(I.UNPACK_SKIP_IMAGES,ie);let ns=C.isDataArrayTexture||C.isData3DTexture,ge=q.isDataArrayTexture||q.isData3DTexture;if(C.isDepthTexture){let Re=R.get(C),_i=R.get(q),xe=R.get(Re.__renderTarget),vi=R.get(_i.__renderTarget);ct.bindFramebuffer(I.READ_FRAMEBUFFER,xe.__webglFramebuffer),ct.bindFramebuffer(I.DRAW_FRAMEBUFFER,vi.__webglFramebuffer);for(let is=0;is<Ht;is++)ns&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,R.get(C).__webglTexture,tt,ie+is),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,R.get(q).__webglTexture,Ft,Ce+is)),I.blitFramebuffer(Wt,Qt,kt,Ut,qt,fe,kt,Ut,I.DEPTH_BUFFER_BIT,I.NEAREST);ct.bindFramebuffer(I.READ_FRAMEBUFFER,null),ct.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(tt!==0||C.isRenderTargetTexture||R.has(C)){let Re=R.get(C),_i=R.get(q);ct.bindFramebuffer(I.READ_FRAMEBUFFER,_f),ct.bindFramebuffer(I.DRAW_FRAMEBUFFER,vf);for(let xe=0;xe<Ht;xe++)ns?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Re.__webglTexture,tt,ie+xe):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Re.__webglTexture,tt),ge?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,_i.__webglTexture,Ft,Ce+xe):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,_i.__webglTexture,Ft),tt!==0?I.blitFramebuffer(Wt,Qt,kt,Ut,qt,fe,kt,Ut,I.COLOR_BUFFER_BIT,I.NEAREST):ge?I.copyTexSubImage3D(zt,Ft,qt,fe,Ce+xe,Wt,Qt,kt,Ut):I.copyTexSubImage2D(zt,Ft,qt,fe,Wt,Qt,kt,Ut);ct.bindFramebuffer(I.READ_FRAMEBUFFER,null),ct.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else ge?C.isDataTexture||C.isData3DTexture?I.texSubImage3D(zt,Ft,qt,fe,Ce,kt,Ut,Ht,me,qe,Ee.data):q.isCompressedArrayTexture?I.compressedTexSubImage3D(zt,Ft,qt,fe,Ce,kt,Ut,Ht,me,Ee.data):I.texSubImage3D(zt,Ft,qt,fe,Ce,kt,Ut,Ht,me,qe,Ee):C.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,Ft,qt,fe,kt,Ut,me,qe,Ee.data):C.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,Ft,qt,fe,Ee.width,Ee.height,me,Ee.data):I.texSubImage2D(I.TEXTURE_2D,Ft,qt,fe,kt,Ut,me,qe,Ee);ct.pixelStorei(I.UNPACK_ROW_LENGTH,_n),ct.pixelStorei(I.UNPACK_IMAGE_HEIGHT,ae),ct.pixelStorei(I.UNPACK_SKIP_PIXELS,Cn),ct.pixelStorei(I.UNPACK_SKIP_ROWS,Hn),ct.pixelStorei(I.UNPACK_SKIP_IMAGES,xi),Ft===0&&q.generateMipmaps&&I.generateMipmap(zt),ct.unbindTexture()},this.initRenderTarget=function(C){R.get(C).__webglFramebuffer===void 0&&y.setupRenderTarget(C)},this.initTexture=function(C){C.isCubeTexture?y.setTextureCube(C,0):C.isData3DTexture?y.setTexture3D(C,0):C.isDataArrayTexture||C.isCompressedArrayTexture?y.setTexture2DArray(C,0):y.setTexture2D(C,0),ct.unbindTexture()},this.resetState=function(){U=0,B=0,N=null,ct.reset(),mt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Bn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=oe._getDrawingBufferColorSpace(t),e.unpackColorSpace=oe._getUnpackColorSpace()}};var Eu={type:"change"},bc={type:"start"},Ru={type:"end"},Ha=new ws,Cu=new Pn,yx=Math.cos(70*tc.DEG2RAD),ze=new V,dn=2*Math.PI,de={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},yc=1e-6,Lr=class extends yr{constructor(t,e=null){super(t,e),this.state=de.NONE,this.target=new V,this.cursor=new V,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:rn.ROTATE,MIDDLE:rn.DOLLY,RIGHT:rn.PAN},this.touches={ONE:Mn.ROTATE,TWO:Mn.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new V,this._lastQuaternion=new Fe,this._lastTargetPosition=new V,this._quat=new Fe().setFromUnitVectors(t.up,new V(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Cs,this._sphericalDelta=new Cs,this._scale=1,this._panOffset=new V,this._rotateStart=new Xt,this._rotateEnd=new Xt,this._rotateDelta=new Xt,this._panStart=new Xt,this._panEnd=new Xt,this._panDelta=new Xt,this._dollyStart=new Xt,this._dollyEnd=new Xt,this._dollyDelta=new Xt,this._dollyDirection=new V,this._mouse=new Xt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Mx.bind(this),this._onPointerDown=bx.bind(this),this._onPointerUp=Sx.bind(this),this._onContextMenu=Px.bind(this),this._onMouseWheel=Ax.bind(this),this._onKeyDown=Ex.bind(this),this._onTouchStart=Cx.bind(this),this._onTouchMove=Rx.bind(this),this._onMouseDown=wx.bind(this),this._onMouseMove=Tx.bind(this),this._interceptControlDown=Ix.bind(this),this._interceptControlUp=Dx.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(t){this._cursorStyle=t,t==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction=""}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Eu),this.update(),this.state=de.NONE}pan(t,e){this._pan(t,e),this.update()}dollyIn(t){this._dollyIn(t),this.update()}dollyOut(t){this._dollyOut(t),this.update()}rotateLeft(t){this._rotateLeft(t),this.update()}rotateUp(t){this._rotateUp(t),this.update()}update(t=null){let e=this.object.position;ze.copy(e).sub(this.target),ze.applyQuaternion(this._quat),this._spherical.setFromVector3(ze),this.autoRotate&&this.state===de.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=dn:n>Math.PI&&(n-=dn),s<-Math.PI?s+=dn:s>Math.PI&&(s-=dn),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(ze.setFromSpherical(this._spherical),ze.applyQuaternion(this._quatInverse),e.copy(this.target).add(ze),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=ze.length();o=this._clampDistance(a*this._scale);let l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let a=new V(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new V(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=ze.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(Ha.origin.copy(this.object.position),Ha.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Ha.direction))<yx?this.object.lookAt(this.target):(Cu.setFromNormalAndCoplanarPoint(this.object.up,this.target),Ha.intersectPlane(Cu,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>yc||8*(1-this._lastQuaternion.dot(this.object.quaternion))>yc||this._lastTargetPosition.distanceToSquared(this.target)>yc?(this.dispatchEvent(Eu),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?dn/60*this.autoRotateSpeed*t:dn/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){ze.setFromMatrixColumn(e,0),ze.multiplyScalar(-t),this._panOffset.add(ze)}_panUp(t,e){this.screenSpacePanning===!0?ze.setFromMatrixColumn(e,1):(ze.setFromMatrixColumn(e,0),ze.crossVectors(this.object.up,ze)),ze.multiplyScalar(t),this._panOffset.add(ze)}_pan(t,e){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;ze.copy(s).sub(this.target);let r=ze.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/n.clientHeight,this.object.matrix),this._panUp(2*e*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=t-n.left,r=e-n.top,o=n.width,a=n.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(dn*this._rotateDelta.x/e.clientHeight),this._rotateUp(dn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(dn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-dn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(dn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-dn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(n,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let n=this._getSecondPointerPosition(t),s=.5*(t.pageX+n.x),r=.5*(t.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(dn*this._rotateDelta.x/e.clientHeight),this._rotateUp(dn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(t.pageX+e.x)*.5,a=(t.pageY+e.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new Xt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,n={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function bx(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function Mx(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function Sx(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Ru),this.state=de.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function wx(i){let t;switch(i.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case rn.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=de.DOLLY;break;case rn.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=de.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=de.ROTATE}break;case rn.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=de.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=de.PAN}break;default:this.state=de.NONE}this.state!==de.NONE&&this.dispatchEvent(bc)}function Tx(i){switch(this.state){case de.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case de.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case de.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function Ax(i){this.enabled===!1||this.enableZoom===!1||this.state!==de.NONE||(i.preventDefault(),this.dispatchEvent(bc),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(Ru))}function Ex(i){this.enabled!==!1&&this._handleKeyDown(i)}function Cx(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Mn.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=de.TOUCH_ROTATE;break;case Mn.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=de.TOUCH_PAN;break;default:this.state=de.NONE}break;case 2:switch(this.touches.TWO){case Mn.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=de.TOUCH_DOLLY_PAN;break;case Mn.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=de.TOUCH_DOLLY_ROTATE;break;default:this.state=de.NONE}break;default:this.state=de.NONE}this.state!==de.NONE&&this.dispatchEvent(bc)}function Rx(i){switch(this._trackPointer(i),this.state){case de.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case de.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case de.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case de.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=de.NONE}}function Px(i){this.enabled!==!1&&i.preventDefault()}function Ix(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Dx(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var ke={uTime:{value:0},uNight:{value:0},uDusk:{value:0},uSunDir:{value:new V(-.5,.6,.6).normalize()},uSunColor:{value:new Bt(1,.95,.85)},uSkyZenith:{value:new Bt(.25,.45,.8)},uSkyHorizon:{value:new Bt(.75,.8,.85)},uMonth:{value:10},uWind:{value:1},uPxWorld:{value:1}},Pu=`
uint hashU(uint a, uint b, uint c) {
  uint h = a * 0x9E3779B1u;
  h ^= (b + 0x7F4A7C15u) * 0x85EBCA77u;
  h ^= (c + 0x165667B1u) * 0xC2B2AE3Du;
  h ^= h >> 15; h *= 0x2C1B3C6Du; h ^= h >> 12; h *= 0x297A2D39u; h ^= h >> 15;
  return h;
}
// Matches hash01() in util.mjs for non-negative integer inputs.
float hash01(float a, float b, float c) {
  return float(hashU(uint(max(a, 0.0) + 0.5), uint(max(b, 0.0) + 0.5), uint(max(c, 0.0) + 0.5))) / 4294967295.0;
}
float lattice(ivec2 i) {
  uint h = uint(i.x) * 0x9E3779B1u ^ uint(i.y) * 0x85EBCA77u;
  h ^= h >> 15; h *= 0x2C1B3C6Du; h ^= h >> 13; h *= 0x297A2D39u; h ^= h >> 16;
  return float(h & 0xFFFFu) / 65535.0;
}
float lattice3(ivec3 i) {
  uint h = uint(i.x) * 0x9E3779B1u ^ uint(i.y) * 0x85EBCA77u ^ uint(i.z) * 0xC2B2AE3Du;
  h ^= h >> 15; h *= 0x2C1B3C6Du; h ^= h >> 13; h *= 0x297A2D39u; h ^= h >> 16;
  return float(h & 0xFFFFu) / 65535.0;
}
float vnoise(vec2 p) {
  vec2 f = fract(p); ivec2 i = ivec2(floor(p));
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(lattice(i), lattice(i + ivec2(1, 0)), f.x),
             mix(lattice(i + ivec2(0, 1)), lattice(i + ivec2(1, 1)), f.x), f.y);
}
float vnoise3(vec3 p) {
  vec3 f = fract(p); ivec3 i = ivec3(floor(p));
  f = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(lattice3(i), lattice3(i + ivec3(1, 0, 0)), f.x),
                mix(lattice3(i + ivec3(0, 1, 0)), lattice3(i + ivec3(1, 1, 0)), f.x), f.y);
  float b = mix(mix(lattice3(i + ivec3(0, 0, 1)), lattice3(i + ivec3(1, 0, 1)), f.x),
                mix(lattice3(i + ivec3(0, 1, 1)), lattice3(i + ivec3(1, 1, 1)), f.x), f.y);
  return mix(a, b, f.z);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(17.3, 9.1); a *= 0.5; }
  return s / 0.9375;
}
// Anti-aliased coverage of the interval [a, b] by a sample of half-width w.
float band(float x, float a, float b, float w) {
  return smoothstep(a - w, a + w, x) - smoothstep(b - w, b + w, x);
}
float inside(float x, float halfWidth, float w) {
  return 1.0 - smoothstep(halfWidth - w, halfWidth + w, abs(x));
}
// What a mirror would show in direction dir: sky above the horizon, a dim street below it.
vec3 skyColor(vec3 dir) {
  float t = clamp(dir.y * 1.25 + 0.05, 0.0, 1.0);
  vec3 sky = mix(uSkyHorizon, uSkyZenith, pow(t, 0.55));
  vec3 street = uSkyHorizon * vec3(0.2, 0.185, 0.17);
  return mix(street, sky, smoothstep(-0.14, 0.05, dir.y));
}
`,Iu=`
uniform float uTime; uniform float uNight; uniform float uDusk; uniform vec3 uSunDir; uniform vec3 uSunColor;
uniform vec3 uSkyZenith; uniform vec3 uSkyHorizon; uniform float uMonth; uniform float uWind; uniform float uPxWorld;
`,Du=!1;function Lx(){let i=te.color_vertex;return i.includes("vColor *= color;")?i.replace("vColor *= color;","vColor *= color * color;"):(Du||console.warn("color_vertex chunk changed; vertex colours are not decoded"),Du=!0,i)}function Tn(i,{key:t,uniforms:e={},vertexPars:n="",displace:s="",vertexMain:r="",fragmentPars:o="",fragmentColor:a="",sqrtColor:l=!0}={}){return i.onBeforeCompile=c=>{Object.assign(c.uniforms,ke,e),c.vertexShader=c.vertexShader.replace("#include <common>",`#include <common>
${Iu}
varying vec3 vWP;
varying vec3 vWN;
${Pu}
${n}`).replace("#include <color_vertex>",l?Lx():"#include <color_vertex>").replace("#include <begin_vertex>",`#include <begin_vertex>
${s}`).replace("#include <project_vertex>",`#include <project_vertex>
        {
          vec4 wp = vec4(transformed, 1.0);
          vec3 wn = objectNormal;
          #ifdef USE_INSTANCING
            wp = instanceMatrix * wp;
            wn = mat3(instanceMatrix) * wn;
          #endif
          vWP = (modelMatrix * wp).xyz;
          vWN = normalize(mat3(modelMatrix) * wn);
        }
        ${r}`),c.fragmentShader=c.fragmentShader.replace("#include <common>",`#include <common>
${Iu}
varying vec3 vWP;
varying vec3 vWN;
vec3 gEmit = vec3(0.0);
${Pu}
${o}`).replace("#include <color_fragment>",`#include <color_fragment>
        vec3 wN = normalize(vWN) * (gl_FrontFacing ? 1.0 : -1.0);
        vec3 wV = isOrthographic ? normalize(vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]))
                                 : normalize(cameraPosition - vWP);
        ${a}`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
totalEmissiveRadiance += gEmit;`)},i.customProgramCacheKey=()=>`live:${t}`,i}var Lu={aFa:2,aWall:4,aInfo:4,aInfo2:4,aWin:4,aTrim:3},Nu={aRoof:4},Oi={aGlow:1},_e={HOUSE:0,MODERN:1,APARTMENT:2,SHOP:3,GLASS:4,RIBBON:5,INSTITUTION:6,FRAME:7,PLAIN:8,BRICK:9},an={DETAIL:1,FRONT:2,SHOPFRONT:4,BANDED:8,TWO_TONE:16,FEATURE:32},Nx=`
attribute vec2 aFa; attribute vec4 aWall; attribute vec4 aInfo; attribute vec4 aInfo2; attribute vec4 aWin; attribute vec3 aTrim;
varying vec2 vFa; flat varying vec4 vWall; flat varying vec4 vInfo; flat varying vec4 vInfo2; flat varying vec4 vWin;
flat varying vec3 vTrim;
`,Ux="vFa = aFa; vWall = aWall; vInfo = aInfo; vInfo2 = aInfo2; vWin = aWin; vTrim = aTrim;",Fx=`
varying vec2 vFa; flat varying vec4 vWall; flat varying vec4 vInfo; flat varying vec4 vInfo2; flat varying vec4 vWin;
flat varying vec3 vTrim;
float bit(float flags, float value) { return step(0.5, mod(floor(flags / value), 2.0)); }
vec3 signTone(float r) {
  if (r < 0.16) return vec3(0.62, 0.05, 0.04);
  if (r < 0.30) return vec3(0.85, 0.52, 0.03);
  if (r < 0.44) return vec3(0.03, 0.16, 0.42);
  if (r < 0.56) return vec3(0.04, 0.3, 0.12);
  if (r < 0.68) return vec3(0.75, 0.72, 0.66);
  if (r < 0.8) return vec3(0.03, 0.03, 0.035);
  if (r < 0.9) return vec3(0.8, 0.22, 0.03);
  return vec3(0.3, 0.05, 0.3);
}
`,Ox=`
{
  float u = vFa.x, v = vFa.y;
  float nb = max(vWall.x, 1.0), floors = max(vWall.y, 1.0), fh = vWall.z, L = vWall.w;
  float seed = vInfo.x, style = floor(vInfo.y + 0.5), flags = floor(vInfo.z + 0.5), ph = vInfo.w;
  float canDetail = bit(flags, 1.0), isFront = bit(flags, 2.0), isShop = bit(flags, 4.0);
  float banded = bit(flags, 8.0), twoTone = bit(flags, 16.0), feature = bit(flags, 32.0);
  vec3 base = diffuseColor.rgb, trim = vTrim;
  float H = floors * fh;
  float px = max(max(fwidth(u), fwidth(v)), 1e-4);
  float aw = px * 0.7;
  float detail = 1.0 - smoothstep(0.45, 1.5, px);
  float fine = 1.0 - smoothstep(0.03, 0.1, px);
  float age = hash01(seed, 7.0, 0.0);
  float tone = fbm(vec2(u * 0.3 + seed * 0.37, v * 0.45 + seed * 0.11));
  vec3 col = base * (0.92 + 0.16 * tone);
  float fres = pow(1.0 - max(dot(wV, wN), 0.0), 3.0);
  vec3 sky = skyColor(reflect(-wV, wN));
  float glint = pow(max(dot(reflect(-uSunDir, wN), wV), 0.0), 120.0) * (1.0 - uNight);

  if (style > 8.5) {                                   // exposed brick
    vec2 bq = vec2(u / 0.24, v / 0.082);
    bq.x += 0.5 * mod(floor(bq.y), 2.0);
    vec2 bf = fract(bq);
    float mortar = max(smoothstep(0.9, 0.97, bf.x), smoothstep(0.82, 0.94, bf.y));
    float bt = lattice(ivec2(floor(bq)) + ivec2(int(seed)));
    vec3 brick = mix(base * 0.72, base * 1.2, bt);
    col = mix(base, mix(brick, vec3(0.42, 0.38, 0.33), mortar), fine) * (0.9 + 0.2 * tone);
  }

  if (v < 0.0) {                                       // plinth
    col = mix(base * 0.45, vec3(0.15, 0.14, 0.13), 0.6) * (0.9 + 0.25 * tone);
  } else if (v >= H) {                                 // parapet
    float cope = smoothstep(H + ph - 0.1 - aw, H + ph - 0.1 + aw, v) * step(0.05, ph);
    col = mix(col, trim * 0.94, cope);
    float streak = smoothstep(0.45, 0.9, vnoise(vec2(u * 2.6 + seed, 1.5)));
    col *= 1.0 - 0.26 * age * streak * (1.0 - cope) * fine;
  } else if (style > 6.5 && style < 7.5) {             // unfinished concrete frame
    float bayW = L / nb;
    float fx = u / bayW, bay = min(floor(fx), nb - 1.0);
    float cu = (fx - bay - 0.5) * bayW;
    float flr = min(floor(v / fh), floors - 1.0), cv = v - flr * fh;
    float column = 1.0 - inside(cu, bayW * 0.5 - 0.2, aw);
    float slab = smoothstep(fh - 0.24 - aw, fh - 0.24 + aw, cv);
    vec3 concrete = vec3(0.32, 0.31, 0.29) * (0.8 + 0.4 * tone);
    float infill = step(hash01(seed, bay + 2.0, flr + 60.0), 0.4);
    vec3 hollow = mix(vec3(0.02), vec3(0.36, 0.15, 0.09) * (0.8 + 0.4 * tone), infill);
    col = mix(mix(concrete, hollow, 0.7 * (1.0 - max(column, slab))), mix(hollow, concrete, max(column, slab)), detail);
  } else if (style > 3.5 && style < 4.5) {             // glass curtain wall
    float bayW = L / nb;
    float fx = u / bayW, bay = min(floor(fx), nb - 1.0);
    float cu = (fx - bay - 0.5) * bayW;
    float flr = min(floor(v / fh), floors - 1.0), cv = v - flr * fh;
    float mull = 1.0 - inside(cu, bayW * 0.5 - 0.035, aw);
    float rail = max(band(cv, fh - 0.98, fh - 0.9, aw), band(cv, 0.0, 0.06, aw));
    float spandrel = smoothstep(fh - 0.94 - aw, fh - 0.94 + aw, cv);
    float tintR = hash01(seed, 4.0, 1.0);
    vec3 tint = mix(vec3(0.02, 0.07, 0.085), vec3(0.03, 0.055, 0.1), tintR);
    vec3 pane = mix(tint, tint * 1.6 + 0.015, spandrel);
    float blind = step(hash01(seed, bay + 3.0, flr + 9.0), 0.3) * (1.0 - spandrel);
    pane = mix(pane, vec3(0.3, 0.29, 0.26), blind * 0.6 * band(cv, fh * 0.45, fh - 0.98, aw));
    float frame = max(mull, rail) * fine;
    col = mix(pane, vec3(0.1, 0.105, 0.11), frame);
    float glassy = 1.0 - frame;
    gEmit += (sky * (0.14 + 0.7 * fres) + skyColor(vec3(wN.x, 0.5, wN.z)) * (0.035 + 0.05 * smoothstep(0.0, H, v))) * glassy;
    gEmit += uSunColor * glint * 3.0 * glassy;
    float lit = step(hash01(seed, floor(bay / 3.0) + 17.0, flr + 3.0), 0.36) * (1.0 - spandrel) * glassy;
    gEmit += mix(vec3(1.0, 0.86, 0.62), vec3(0.82, 0.92, 1.0), step(0.5, hash01(seed, flr + 2.0, 8.0))) * 0.5 * lit * uNight;
  } else {
    // ------------------------------------------------ plaster walls with punched openings
    float bayW = L / nb;
    float fx = u / bayW, bay = min(floor(fx), nb - 1.0);
    float cu = (fx - bay - 0.5) * bayW;
    float flr = min(floor(v / fh), floors - 1.0), cv = v - flr * fh;
    float ground = step(flr, 0.5);
    float hw = vWin.x, sill = vWin.y, head = vWin.z, density = vWin.w;
    float has = canDetail * step(hash01(seed, bay + 1.0, flr + 1.0), density);
    float kind = 0.0;                                  // 0 window, 1 balcony door, 2 door, 3 porch, 4 shopfront

    if (twoTone * ground > 0.5) col = mix(col, trim * (0.86 + 0.14 * tone), 0.82);
    float featBay = floor(hash01(seed, 13.0, 0.0) * nb);
    if (feature > 0.5 && abs(bay - featBay) < 0.5 && isFront > 0.5) col = trim * (0.88 + 0.16 * tone);
    if (style > 4.5 && style < 5.5) {                  // panelled cladding joints
      float joint = max(1.0 - inside(cu, bayW * 0.5 - 0.02, aw), band(cv, fh - 0.03, fh + 0.03, aw));
      col *= 1.0 - 0.3 * joint * fine;
    }
    if (banded > 0.5) col = mix(col, trim, band(cv, fh - 0.16, fh + 0.01, aw) * 0.9 * detail);
    else col *= 1.0 - 0.09 * band(cv, fh - 0.07, fh + 0.01, aw) * detail * step(style, 3.5);

    float balStart = vInfo2.x, balCount = vInfo2.y, balMode = vInfo2.z;
    float onBalcony = 0.0;
    if (balMode > 0.5 && balMode < 1.5) onBalcony = step(balStart - 0.5, bay) * step(bay, balStart + balCount - 0.5);
    if (balMode > 1.5) onBalcony = step(0.5, mod(bay + balStart, 2.0));
    onBalcony *= 1.0 - ground;
    if (onBalcony > 0.5) { hw = min(bayW * 0.5 - 0.4, 0.95); sill = 0.03; head = 2.14; has = canDetail; kind = 1.0; }

    if (style > 4.5 && style < 5.5 && ground < 0.5) {  // ribbon windows
      hw = bayW * 0.5 - 0.04; sill = 0.95; head = 2.3; has = canDetail;
      has *= inside(u - L * 0.5, L * 0.5 - 0.4, aw);
    }
    if (ground > 0.5 && isShop > 0.5) {
      hw = bayW * 0.5 - 0.2; sill = 0.28; head = min(2.8, fh - 0.86); has = 1.0; kind = 4.0;
    } else if (ground > 0.5 && isFront > 0.5 && canDetail > 0.5 && style < 2.5) {
      float doorBay = floor(hash01(seed, 5.0, 0.0) * nb);
      float porchBay = mod(doorBay + 1.0, nb);
      if (abs(bay - doorBay) < 0.5) { hw = 0.52; sill = 0.0; head = 2.08; has = 1.0; kind = 2.0; }
      else if (abs(bay - porchBay) < 0.5 && bayW > 2.7) { hw = min(1.4, bayW * 0.5 - 0.3); sill = 0.0; head = 2.32; has = 1.0; kind = 3.0; }
    }

    float open = inside(cu, hw, aw) * band(cv, sill, head, aw) * has;
    float pane = inside(cu, hw - 0.062, aw) * band(cv, sill + 0.062, head - 0.062, aw) * has;
    float fr = hash01(seed, 3.0, 0.0);
    vec3 frameCol = fr < 0.4 ? vec3(0.085, 0.055, 0.04) : (fr < 0.72 ? vec3(0.74, 0.73, 0.7) : vec3(0.19, 0.2, 0.21));

    // sill, lintel shadow and rain staining under the opening
    if (kind < 0.5) {
      float sillBand = band(cv, sill - 0.09, sill, aw) * inside(cu, hw + 0.09, aw) * has;
      col = mix(col, trim * 1.02, sillBand * 0.85 * detail);
      float drip = has * inside(cu, hw, aw) * smoothstep(sill - 1.25, sill - 0.1, cv) * (1.0 - step(sill - 0.09, cv));
      col *= 1.0 - 0.3 * age * drip * vnoise(vec2(u * 5.0, seed)) * fine;
    }
    // drain pipe on some bay lines
    float pipe = (1.0 - inside(cu, bayW * 0.5 - 0.05, aw)) * step(hash01(seed, bay + 1.0, 77.0), 0.14) * canDetail;
    col = mix(col, col * 0.5, pipe * fine);
    // dirt climbing from the ground and a soft shade under the parapet
    col *= mix(0.8, 1.0, smoothstep(-0.1, 1.9, v));
    col *= 1.0 - 0.1 * age * smoothstep(H - 1.3, H, v) * vnoise(vec2(u * 1.7 + seed, 4.0));

    vec3 opening = frameCol;
    float glass = 0.0;
    vec3 emit = vec3(0.0);
    if (kind > 3.5) {                                   // shopfront: glazing, shutters, fascia
      float shut = step(hash01(seed, bay + 3.0, 90.0), 0.2);
      float post = max(inside(cu, 0.03, aw), band(cv, head - 0.5, head - 0.44, aw));
      vec3 goods = signTone(hash01(seed, floor(cu / 0.45) + 40.0, bay + 7.0)) * 0.5 + 0.12;
      vec3 display = mix(vec3(0.2, 0.17, 0.14), goods, 0.55 * band(cv, sill + 0.15, sill + 1.25, aw) * fine);
      vec3 shutter = vec3(0.3, 0.31, 0.32) * (0.8 + 0.2 * step(0.5, fract(cv / 0.085))) * mix(1.0, 0.92, fine);
      vec3 inner = mix(display, vec3(0.06), post * fine);
      opening = mix(frameCol, mix(inner, shutter, shut), pane);
      glass = pane * (1.0 - shut) * (1.0 - post * fine);
      emit = vec3(1.0, 0.86, 0.66) * 1.5 * glass * (0.55 + 0.45 * goods);
      float fascia = band(cv, fh - 0.8, fh - 0.06, aw);
      vec3 board = signTone(hash01(seed, bay + 5.0, 91.0));
      col = mix(col, board * (0.85 + 0.3 * tone), fascia * detail);
      gEmit += board * 0.5 * fascia * uNight * detail;
    } else if (kind > 2.5) {                            // car porch
      opening = mix(vec3(0.012), vec3(0.07, 0.065, 0.06), smoothstep(1.4, 0.0, cv));
      glass = 0.0; pane = 0.0;
      open = inside(cu, hw, aw) * band(cv, sill, head, aw) * has;
      emit = vec3(1.0, 0.8, 0.5) * 0.25 * open * step(hash01(seed, 31.0, 2.0), 0.5);
    } else if (kind > 1.5) {                            // front door
      float panel = max(inside(abs(cu) - 0.24, 0.012, aw), band(cv, 1.0, 1.03, aw));
      vec3 wood = mix(vec3(0.2, 0.09, 0.04), vec3(0.34, 0.19, 0.09), hash01(seed, 21.0, 0.0));
      opening = mix(frameCol, wood * (1.0 - 0.35 * panel * fine), pane);
      pane = 0.0;
    } else {
      // window or balcony door: glass, mullions, grille, curtains
      float mull = inside(cu, 0.024, aw) * step(0.5, hw);
      float transom = band(cv, head - 0.5, head - 0.455, aw) * step(kind, 0.5);
      float bars = smoothstep(0.38, 0.5, abs(fract(cv / 0.155) - 0.5)) * step(hash01(seed, 9.0, 0.0), 0.55) * step(style, 0.5) * step(kind, 0.5);
      float cr = hash01(seed, bay + 11.0, flr + 31.0);
      float fold = 0.82 + 0.18 * sin(cu * 34.0);
      vec3 cloth = mix(mix(vec3(0.6, 0.53, 0.4), vec3(0.42, 0.2, 0.16), step(0.33, fract(cr * 7.3))),
                       vec3(0.24, 0.36, 0.42), step(0.66, fract(cr * 7.3)));
      float drawn = cr < 0.22 ? 1.0 : (cr < 0.5 ? step(hw * 0.42, abs(cu)) : 0.0);
      vec3 inner = mix(vec3(0.018, 0.024, 0.03), cloth * 0.5 * fold, drawn * mix(0.75, 1.0, fine));
      inner = mix(inner, frameCol, max(mull, transom) * fine);
      inner = mix(inner, vec3(0.03), bars * 0.55 * fine);
      opening = mix(frameCol, inner, pane);
      glass = pane * (1.0 - max(mull, transom) * fine);
      float lr = hash01(seed, bay + 17.0, flr + 3.0);
      vec3 lamp = lr < 0.22 ? vec3(1.0, 0.66, 0.3) : (lr < 0.4 ? vec3(1.0, 0.84, 0.58) : vec3(0.8, 0.9, 1.0));
      emit = lamp * 1.05 * step(lr, 0.5) * glass * mix(vec3(1.0), cloth * 1.6 + 0.2, drawn) * (0.7 + 0.3 * smoothstep(sill, head, cv));
    }
    // far away, openings melt into an averaged wall tone
    float cover = has * clamp(2.0 * hw * (head - sill) / (bayW * fh), 0.0, 0.9);
    col = mix(col, mix(col, vec3(0.05, 0.06, 0.07), 0.8), cover * (1.0 - detail) * 0.75);
    col = mix(col, opening, open * detail);
    glass *= detail;
    gEmit += sky * (0.07 + 0.5 * fres) * glass;
    gEmit += uSunColor * glint * 2.2 * glass;
    gEmit += emit * uNight * mix(0.35, 1.0, detail);
  }
  diffuseColor.rgb = col;
}
`,Bx=`
{
  float seed = vRoof.x, type = floor(vRoof.y + 0.5);
  vec2 p = vWP.xz;
  float fine = 1.0 - smoothstep(0.05, 0.3, uPxWorld);
  float n1 = fbm(p * 0.19 + seed * 0.71);
  float n2 = vnoise(p * 1.9 + seed * 3.0);
  vec3 col = diffuseColor.rgb;
  if (type < 4.5) {                                     // flat terraces
    float stain = smoothstep(0.5, 0.85, fbm(p * 0.4 + seed * 1.7));
    col *= 0.9 + 0.16 * n1;
    col = mix(col, col * 0.66, stain * (type < 1.5 ? 0.45 : 0.25));
    if (type > 3.5) {                                   // clay weathering tiles
      vec2 q = p * 3.3;
      float joint = max(smoothstep(0.4, 0.5, abs(fract(q.x) - 0.5)), smoothstep(0.4, 0.5, abs(fract(q.y) - 0.5)));
      col *= (0.88 + 0.24 * lattice(ivec2(floor(q)))) * (1.0 - 0.3 * joint * fine);
    }
    col *= 0.93 + 0.14 * n2 * fine;
  } else if (type < 5.5) {                              // Mangalore tiles; vRoof.zw = (along eave, up slope) in metres
    vec2 t = vec2(vRoof.z / 0.25, vRoof.w / 0.32);
    float roll = 0.5 + 0.5 * cos(fract(t.x) * 6.2832);
    float lap = smoothstep(0.0, 0.3, fract(t.y));
    vec3 tile = mix(vec3(0.3, 0.085, 0.045), vec3(0.5, 0.19, 0.095), lattice(ivec2(floor(t)) + ivec2(int(seed))));
    col = tile * mix(0.86, 0.66 + 0.34 * roll, fine) * mix(0.9, 0.68 + 0.32 * lap, fine);
    col *= 0.82 + 0.3 * n1;
    col = mix(col, vec3(0.09, 0.085, 0.06), smoothstep(0.6, 0.86, fbm(p * 0.55 + seed)) * 0.5);
  } else if (type < 6.5) {                              // corrugated sheet
    float ridge = 0.5 + 0.5 * cos(vRoof.z * 31.4);
    col *= mix(0.9, 0.78 + 0.22 * ridge, fine) * (0.84 + 0.26 * n1);
    col = mix(col, vec3(0.26, 0.11, 0.05), smoothstep(0.58, 0.86, fbm(p * 0.5 + seed)) * 0.55);
    gEmit += skyColor(reflect(-wV, wN)) * 0.07;
  } else {
    col *= 0.93 + 0.12 * n1;
  }
  diffuseColor.rgb = col;
}
`;function Uu(){return Tn(new Ke({vertexColors:!0}),{key:"wall",vertexPars:Nx,vertexMain:Ux,fragmentPars:Fx,fragmentColor:Ox})}function Fu(){return Tn(new Ke({vertexColors:!0}),{key:"roof",vertexPars:"attribute vec4 aRoof; varying vec4 vRoof;",vertexMain:"vRoof = aRoof;",fragmentPars:"varying vec4 vRoof;",fragmentColor:Bx})}function Bi({doubleSide:i=!1,key:t="detail"}={}){return Tn(new Ke(i?{vertexColors:!0,side:je}:{vertexColors:!0}),{key:t,vertexPars:"attribute float aGlow; varying float vGlow;",vertexMain:"vGlow = aGlow;",fragmentPars:"varying float vGlow;",fragmentColor:`
      float glowDay = max(vGlow - 100.0, 0.0);            // aGlow > 100: lit day and night
      float glowNight = vGlow > 100.0 ? 0.0 : vGlow;
      gEmit += diffuseColor.rgb * (glowNight * uNight + glowDay);
    `})}var ne=(i,t,e)=>Math.min(e,Math.max(t,i)),Jt=(i,t,e)=>i+(t-i)*e,Nr=(i,t,e)=>{let n=ne((e-i)/(t-i),0,1);return n*n*(3-2*n)};function zx(i,t=0,e=0){let n=Math.imul(i>>>0,2654435761);return n^=Math.imul(t+2135587861>>>0,2246822519),n^=Math.imul(e+374761393>>>0,3266489917),n^=n>>>15,n=Math.imul(n,739982445),n^=n>>>12,n=Math.imul(n,695872825),n^=n>>>15,n>>>0}var ye=(i,t=0,e=0)=>zx(i,t,e)/4294967295;function Sc(i){let t=2166136261;for(let e=0;e<i.length;e++)t=Math.imul(t^i.charCodeAt(e),16777619);return(t>>>0)%65521}function qa(i){let t=i>>>0;return()=>{t=t+1831565813>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var Wa=new Bt,Ou=new Map;function lt(i){let t=Ou.get(i);return t||(Wa.set(i),t=[Wa.r,Wa.g,Wa.b],Ou.set(i,t)),t}var Bu=(i,t,e)=>[Jt(i[0],t[0],e),Jt(i[1],t[1],e),Jt(i[2],t[2],e)],Le=(i,t)=>[i[0]*t,i[1]*t,i[2]*t];function pn(i,t){let e=0;for(let s of i)e+=s[1];let n=t*e;for(let s of i)if(n-=s[1],n<=0)return s[0];return i[i.length-1][0]}var Xa=class{constructor(t){Object.assign(this,t)}at(t,e){let n=(t-this.x0)/this.step,s=(e-this.z0)/this.step,r=ne(Math.floor(n),0,this.cols-2),o=ne(Math.floor(s),0,this.rows-2);n-=r,s-=o;let a=o*this.cols+r,l=this.values,c=l[a],f=l[a+1],h=l[a+this.cols],u=l[a+this.cols+1];return n+s<=1?c+(f-c)*n+(h-c)*s:u+(h-u)*(1-n)+(f-u)*(1-s)}},De=class{constructor(t={}){this.position=[],this.normal=[],this.color=[],this.index=[],this.extra={},this.sizes=t;for(let e of Object.keys(t))this.extra[e]=[];this.count=0}vertex(t,e,n,s,r,o,a,l){this.position.push(t,e,n),this.normal.push(s,r,o),this.color.push(a[0],a[1],a[2]);for(let c in this.sizes){let f=this.extra[c],h=l&&l[c],u=this.sizes[c];for(let d=0;d<u;d++)f.push(h?h[d]:0)}return this.count++}quad(t,e,n,s,r,o,a){let l=this.count,c=Array.isArray(a)?a:a?[a]:[];this.vertex(t[0],t[1],t[2],r[0],r[1],r[2],o,c[0]),this.vertex(e[0],e[1],e[2],r[0],r[1],r[2],o,c[1]||c[0]),this.vertex(n[0],n[1],n[2],r[0],r[1],r[2],o,c[2]||c[0]),this.vertex(s[0],s[1],s[2],r[0],r[1],r[2],o,c[3]||c[0]),this.index.push(l,l+1,l+2,l,l+2,l+3)}tri(t,e,n,s,r,o){let a=o||Vn(t,e,n),l=this.count,c=Array.isArray(r)?r:r?[r]:[];this.vertex(t[0],t[1],t[2],a[0],a[1],a[2],s,c[0]),this.vertex(e[0],e[1],e[2],a[0],a[1],a[2],s,c[1]||c[0]),this.vertex(n[0],n[1],n[2],a[0],a[1],a[2],s,c[2]||c[0]),this.index.push(l,l+1,l+2)}face(t,e,n,s,r,o){this.quad(t,e,n,s,Vn(t,e,n),r,o)}box(t,e,n,s,r,o,a,l,{top:c=l,bottom:f=!1,extra:h}={}){let u=Math.cos(a),d=Math.sin(a),p=s/2,b=o/2,g=(x,M,S)=>[t+x*u-M*d,e+S,n+x*d+M*u],m=[[-p,-b],[p,-b],[p,b],[-p,b]];for(let x=0;x<4;x++){let[M,S]=m[x],[E,T]=m[(x+1)%4];this.face(g(E,T,0),g(M,S,0),g(M,S,r),g(E,T,r),l,h)}this.face(g(-p,b,r),g(p,b,r),g(p,-b,r),g(-p,-b,r),c,h),f&&this.face(g(-p,-b,0),g(p,-b,0),g(p,b,0),g(-p,b,0),l,h)}cylinder(t,e,n,s,r,o,a,l,{top:c=l,cap:f=!0,extra:h}={}){let u=(g,m)=>{let x=[];for(let M=0;M<a;M++){let S=M/a*Math.PI*2;x.push([t+Math.cos(S)*g,m,n+Math.sin(S)*g])}return x},d=u(s,e),p=u(r,e+o),b=(s-r)/Math.max(o,1e-4);for(let g=0;g<a;g++){let m=(g+1)%a,x=g/a*Math.PI*2,M=m/a*Math.PI*2,S=Mc([Math.cos(x),b,Math.sin(x)]),E=Mc([Math.cos(M),b,Math.sin(M)]),T=this.count;this.vertex(...d[m],...E,l,h),this.vertex(...d[g],...S,l,h),this.vertex(...p[g],...S,l,h),this.vertex(...p[m],...E,l,h),this.index.push(T,T+1,T+2,T,T+2,T+3)}if(f&&r>.001){let g=this.count;for(let m=0;m<a;m++)this.vertex(...p[m],0,1,0,c,h);for(let m=1;m<a-1;m++)this.index.push(g,g+m+1,g+m)}}barrel(t,e,n,s,r,o,a,l,{end:c=l,extra:f}={}){let h=Math.cos(o),u=Math.sin(o),d=(b,g)=>{let m=b*r/2,x=Math.cos(g)*s,M=Math.sin(g)*s;return[t+m*h-M*u,e+x,n+m*u+M*h]},p=b=>[-Math.sin(b)*u,Math.cos(b),Math.sin(b)*h];for(let b=0;b<a;b++){let g=b/a*Math.PI*2,m=(b+1)/a*Math.PI*2,x=this.count;this.vertex(...d(-1,g),...p(g),l,f),this.vertex(...d(-1,m),...p(m),l,f),this.vertex(...d(1,m),...p(m),l,f),this.vertex(...d(1,g),...p(g),l,f),this.index.push(x,x+1,x+2,x,x+2,x+3)}for(let b of[-1,1]){let g=this.count;for(let m=0;m<a;m++)this.vertex(...d(b,m/a*Math.PI*2),b*h,0,b*u,c,f);for(let m=1;m<a-1;m++)b>0?this.index.push(g,g+m,g+m+1):this.index.push(g,g+m+1,g+m)}}geometry(){let t=new Me;t.setAttribute("position",new ee(this.position,3));let e=new Int8Array(this.normal.length);for(let r=0;r<e.length;r++)e[r]=Math.round(ne(this.normal[r],-1,1)*127);t.setAttribute("normal",new Ue(e,3,!0));let n=new Uint8Array(this.color.length);for(let r=0;r<n.length;r++)n[r]=Math.round(Math.sqrt(ne(this.color[r],0,1))*255);t.setAttribute("color",new er(n,3,!0));for(let r in this.extra)t.setAttribute(r,new ee(this.extra[r],this.sizes[r]));let s=this.count>65535?Uint32Array:Uint16Array;return t.setIndex(new Ue(new s(this.index),1)),t.computeBoundingSphere(),t.computeBoundingBox(),t}};function Vn(i,t,e){let n=t[0]-i[0],s=t[1]-i[1],r=t[2]-i[2],o=e[0]-i[0],a=e[1]-i[1],l=e[2]-i[2];return Mc([s*l-r*a,r*o-n*l,n*a-s*o])}function Mc(i){let t=Math.hypot(i[0],i[1],i[2])||1;return[i[0]/t,i[1]/t,i[2]/t]}function ln(i,t,e){let n=!1;for(let s=0,r=i.length-2;s<i.length;r=s,s+=2){let o=i[s],a=i[s+1],l=i[r],c=i[r+1];a>e!=c>e&&t<(l-o)*(e-a)/(c-a)+o&&(n=!n)}return n}function wc(i){let t=0;for(let e=0,n=i.length-2;e<i.length;n=e,e+=2)t+=i[n]*i[e+1]-i[e]*i[n+1];return t/2}function Tc(i){let t=0,e=0;for(let n=0;n<i.length;n+=2)t+=i[n],e+=i[n+1];return[t/(i.length/2),e/(i.length/2)]}function Ac(i,t,e){let n=1/0;for(let s=0,r=i.length-2;s<i.length;r=s,s+=2){let o=i[r],a=i[r+1],l=i[s],c=i[s+1],f=l-o,h=c-a,u=ne(((t-o)*f+(e-a)*h)/(f*f+h*h||1),0,1);n=Math.min(n,Math.hypot(t-o-f*u,e-a-h*u))}return n}var kx=[["#f0e6d0",9],["#ead9b2",11],["#f0d894",9],["#e8c678",6],["#efc49a",8],["#e6a886",6],["#dc917a",4],["#efcfc6",5],["#c2dcc2",5],["#9fcdb6",3.5],["#b2d2e2",5],["#86b4cc",3],["#d9d7c8",4],["#c2c2b6",2.5],["#dfcca8",8],["#d6a252",3],["#b85f46",2.5],["#f7f2e6",6],["#c7d98a",2],["#7a9ccb",1.6],["#cbb2d6",1.6],["#ad8058",2],["#e9b76a",3],["#f2ddb8",6]],Vx=[["#ece4d2",7],["#e3d3b4",6],["#d9c9b0",5],["#e9cfae",5],["#cfd6d4",3],["#dcb69a",4],["#f3efe6",4],["#b8c9c0",2.5],["#c8a27c",2.5],["#d8dde0",2],["#f0d894",3],["#e6a886",2.5],["#c2dcc2",2]],Gx=[["#e9e6dd",6],["#cfd2d0",5],["#b9bcb8",3.5],["#e3d6bd",6],["#8e949a",2.5],["#d9c3a1",4],["#5d6770",2],["#c7a989",3],["#f2efe6",4],["#a9462f",1.5],["#30506b",1.5],["#e7c15a",1.5],["#ead9b2",5],["#efc49a",3],["#f0d894",3],["#b2d2e2",2],["#dc917a",1.5]],Hx=[["#f7f3ea",10],["#5b4335",5],["#7c3d35",3],["#8d8d86",4],["#2f6e71",2],["#c79a35",2],["#3f4a5a",2],["#a34b3a",2],["#e8dcc0",4]],zu={0:["#cbc4b2","#d3ccb9","#c0baaa","#bfc2ba","#c9bfa6","#b9b3a2"],1:["#a9a292","#9c968a","#b3ab99","#8f9288","#a3957f"],2:["#ece8dc","#e4e0d4"],3:["#b4604a","#a85642","#c06c52"],4:["#c67c5a","#cc8862","#b97050"]},ku=[["#16171a",7],["#1d2a44",1.2],["#d8cf9c",1.3],["#e9e7df",.8],["#3a6f8f",.7]],Vu=["#b7402f","#d9a441","#2f6b57","#274b73","#e7e1d0","#c9682c","#7a2e3a","#3c3c40"],Gu=["#d24a3a","#f0c23c","#3a78c2","#e9e4d8","#3f9a6c","#e07aa0","#f08a3c","#7b4bb0","#ffffff"],Ur=(i,t,e,n)=>Vn(i,t,e)[1]<0?[n,e,t,i]:[i,t,e,n];function Ya(i,t=[]){let e=l=>{let c=[];for(let f=0;f<l.length;f+=2)c.push(new Xt(l[f],l[f+1]));return c},n=e(i),s=t.map(e),r=dr.triangulateShape(n,s),o=n.concat(...s),a=[];for(let[l,c,f]of r){let h=o[l],u=o[c],d=o[f],p=(u.y-h.y)*(d.x-h.x)-(u.x-h.x)*(d.y-h.y);a.push(p>=0?[h,u,d]:[h,d,u])}return a}function Wx(i,t){let e=i.cls,n=i.er.some(o=>o===1||o===2),s=i.er.some(o=>o>=1&&o<=3),r=["commercial","retail","office","hotel"].includes(e)||i.shop||i.office||["restaurant","cafe","bank","fast_food","pub","fuel","marketplace","pharmacy"].includes(i.amenity);return e==="train_station"?"metro":e==="roof"?"canopy":e==="shed"?"shed":e==="construction"?"frame":["temple","mosque","church"].includes(e)||i.amenity==="place_of_worship"?"worship":["school","college","education","kindergarten","government","hospital"].includes(e)?"institution":r||i.lu==="commercial"&&s||i.pois&&n||i.pois&&i.pois.length>1&&s?"shop":e==="apartments"||t>=4?"apartment":"house"}function Xx(i){if(i.length!==8)return null;let t=[0,1,2,3].map(l=>[i[l*2],i[l*2+1]]),e=l=>[t[(l+1)%4][0]-t[l][0],t[(l+1)%4][1]-t[l][1]],n=[0,1,2,3].map(e),s=n.map(l=>Math.hypot(l[0],l[1]));for(let l=0;l<4;l++){let c=n[l],f=n[(l+1)%4];if(Math.abs(c[0]*f[0]+c[1]*f[1])/(s[l]*s[(l+1)%4])>.14)return null}if(Math.abs(s[0]-s[2])/s[0]>.12||Math.abs(s[1]-s[3])/s[1]>.12)return null;let r=s[0]>=s[1]?0:1,o=[(t[0][0]+t[1][0]+t[2][0]+t[3][0])/4,(t[0][1]+t[1][1]+t[2][1]+t[3][1])/4],a=[n[r][0]/s[r],n[r][1]/s[r]];return{centre:o,U:a,V:[-a[1],a[0]],a:(s[r]+s[r+2])/4,b:(s[1-r]+s[3-r])/4}}function Hu(i,t,e){let n=new De(Lu),s=new De(Nu),r=new De(Oi),o=[],a=[],l={buildings:0,walls:0,sunshades:0,balconies:0,tanks:0,solar:0,tiled:0},c=lt("#ffffff");for(let d of i.buildings){let p=Sc(d.id),b=ot=>ye(p,900+ot,0),g=d.ring,m=g.length/2,x=Math.abs(wc(g)),M=d.id==="way/331330210",S=d.lv||Math.max(1,Math.round(d.h/3.1)),E=Wx(d,S);if(E==="metro"&&/Metro Station/.test(d.name||""))continue;M&&(E="toit"),S=ne(S,1,12);let T=ne(d.h/S,2.85,3.5);E==="shop"&&(T=ne(d.h/S,3.1,3.8));let D=S*T,_=d.g1+.28;if(E==="canopy"){let ot=_+Math.max(4.6,d.h),yt=lt(b(1)<.5?"#e8e6e0":"#c9d3d6");for(let[At,K,I]of Ya(g))s.tri([At.x,ot,At.y],[K.x,ot,K.y],[I.x,ot,I.y],yt,{aRoof:[p,6,At.x*.2,0]},[0,1,0]),s.tri([At.x,ot-.45,At.y],[I.x,ot-.45,I.y],[K.x,ot-.45,K.y],Le(yt,.7),{aRoof:[p,7,0,0]},[0,-1,0]);let Et=lt(b(2)<.5?"#c8402f":"#2f5f9a");for(let At=0;At<m;At++){let K=g[At*2],I=g[At*2+1],_t=g[(At+1)%m*2],vt=g[(At+1)%m*2+1],Dt=Math.hypot(_t-K,vt-I)||1;s.quad([K,ot-.45,I],[K,ot,I],[_t,ot,vt],[_t,ot-.45,vt],[(vt-I)/Dt,0,-(_t-K)/Dt],Et,{aRoof:[p,7,0,0]});let[ct,Yt]=Tc(g),R=Jt(K,ct,.12),y=Jt(I,Yt,.12);r.box(R,t.at(R,y),y,.4,ot-.45-t.at(R,y),.4,0,lt("#d9d9d4"))}continue}let v=_e.HOUSE,w,A,P=3,U=.78,B=.9,N=0,F={hw:.62,sill:.98,head:2.12},O=pn([[0,3.2],[1,2],[2,1.5],[3,1.2],[4,1.9]],b(3));if(A=pn(Hx,b(4)),E==="house")w=pn(kx,b(5)),v=b(6)<.3?_e.MODERN:_e.HOUSE,v===_e.MODERN&&(F={hw:.85,sill:.85,head:2.2},N|=b(7)<.55?an.FEATURE:0),b(8)<.3&&(N|=an.BANDED),b(9)<.22&&(N|=an.TWO_TONE),b(10)<.06&&(v=_e.BRICK,w="#9c4a35");else if(E==="apartment")w=pn(Vx,b(5)),v=_e.APARTMENT,P=3.3,U=.9,B=1,F={hw:.72,sill:.95,head:2.15},b(8)<.5&&(N|=an.BANDED),O=pn([[0,3],[1,2],[2,2]],b(3));else if(E==="shop"){w=pn(Gx,b(5));let ot=S>=4?.3:S>=3?.14:.04;v=b(6)<ot?_e.GLASS:b(6)<ot+.3?_e.RIBBON:_e.SHOP,P=v===_e.GLASS?1.5:3.6,U=.92,B=1.1,F={hw:1.05,sill:.9,head:2.3},O=pn([[0,3],[1,2.5],[2,2]],b(3))}else E==="institution"?(w=pn([["#ecd9a4",4],["#e8e2d2",3],["#e3c7a0",2],["#cfd9dc",2],["#f1eee6",2]],b(5)),A=pn([["#8a3c2e",3],["#2e5a7a",2],["#f7f3ea",2]],b(4)),v=_e.INSTITUTION,P=3.4,U=.95,N|=an.BANDED,F={hw:.95,sill:.9,head:2.25}):E==="worship"?(w=pn([["#f3efe4",3],["#f0d489",2],["#e9b7a0",1],["#bfdcc8",1]],b(5)),A=pn([["#c8402f",2],["#d9a441",2],["#2f7d6b",1]],b(4)),v=_e.HOUSE,U=.35,N|=an.BANDED):E==="metro"?(w="#c9cbc9",A="#6b3f8f",v=_e.RIBBON,N|=an.BANDED,P=3.6,U=.9,O=2):E==="frame"?(w="#8d8a84",v=_e.FRAME,B=0,P=3.6,O=1):E==="shed"?(w="#9aa3a6",v=_e.PLAIN,B=0,U=0,O=1):E==="toit"&&(w="#8f4634",A="#3b2a22",v=_e.BRICK,U=.9,B=0,F={hw:.95,sill:.75,head:2.3},P=3.1);d.bcol&&/^#[0-9a-f]{6}$/i.test(d.bcol)&&(w=d.bcol);let L=lt(w),G=lt(A),H=Xx(g),nt=d.roof==="gabled"||d.roof==="hipped"||d.rcol==="red",rt=null;H&&!d.holes.length&&(H.b<9||M)&&(M||nt||E==="house"&&S<=2&&x<190&&b(12)<.13)&&(rt=M||d.roof==="gabled"||b(13)<.35?"gable":"hip");let wt=!rt&&B>0&&d.inset.length>0&&!d.holes.length,Rt=wt?B:0,xt=_+D,J=xt+Rt,k=[G[0],G[1],G[2]],$=[g,...d.holes],gt=[];$.forEach((ot,yt)=>{let Et=ot.length/2;for(let At=0;At<Et;At++){let K=ot[At*2],I=ot[At*2+1],_t=ot[(At+1)%Et*2],vt=ot[(At+1)%Et*2+1],Dt=Math.hypot(_t-K,vt-I);if(Dt<.05)continue;let ct=(_t-K)/Dt,Yt=(vt-I)/Dt,R=Yt,y=-ct,X=yt===0?d.ef[At]:1,st=yt===0?d.ed[At]:4,ht=yt===0?d.er[At]:0,ut=X&1&&st>=.9&&Dt>=1.5,Q=!!(X&2),W=st<3.2,Z=N,at=1,St=0,pt=F;ut&&v!==_e.PLAIN&&(Z|=an.DETAIL,at=Math.max(1,Math.round(Dt/P)),St=U,W&&(pt={hw:Math.min(F.hw,.42),sill:F.sill+.25,head:F.head},St=U*.55),Dt/at<pt.hw*2+.7&&(pt={...pt,hw:Math.max(.3,Dt/at/2-.4)})),X&4&&(E==="house"||E==="apartment"||E==="worship")&&(Z|=an.FRONT);let dt=ut&&Q&&(E==="shop"||E==="toit"||E==="metro"&&!1)&&ht>=1&&ht<=5&&Dt>2.6;dt&&E!=="toit"&&(Z|=an.SHOPFRONT);let Lt=0,Ot=0,Gt=0;ut&&Q&&st>=5&&S>=2&&v!==_e.BRICK&&(E==="house"&&b(20+At)<.7?(Gt=1,Ot=at>=4?2:1,Lt=Math.floor(ye(p,300+At,0)*(at-Ot+1))):E==="apartment"&&at>=2&&(Gt=2,Lt=p%2));let z=t.at(K,I)-.25,mt=t.at(_t,vt)-.25,it={aWall:[at,S,T,Dt],aInfo:[p,v,Z,Rt],aInfo2:[Lt,Ot,Gt,0],aWin:[pt.hw,pt.sill,pt.head,St],aTrim:k};n.quad([K,z,I],[K,J,I],[_t,J,vt],[_t,mt,vt],[R,0,y],L,[{...it,aFa:[0,z-_]},{...it,aFa:[0,J-_]},{...it,aFa:[Dt,J-_]},{...it,aFa:[Dt,mt-_]}]),l.walls++;let Pt={ax:K,az:I,dx:ct,dz:Yt,nx:R,nz:y,L:Dt,nb:at,flags:Z,exposed:ut,facesRoad:Q,tight:W,roadCode:ht,shopfront:dt,w:pt,wallDensity:St,balStart:Lt,balCount:Ot,balMode:Gt,edge:At,ring:yt};if(gt.push(Pt),!ut)continue;let Tt=Dt/at,ft=Math.atan2(Yt,ct),It=(pe,Ne)=>[K+ct*pe+R*Ne,I+Yt*pe+y*Ne],Kt=(pe,Ne)=>Ne>=1&&(Gt===1?pe>=Lt&&pe<Lt+Ot:Gt===2?(pe+Lt)%2===1:!1),Se=v<=_e.APARTMENT||v===_e.INSTITUTION,ce=b(21)<.42,gn=b(22)<.5?Le(L,1.03):G;for(let pe=0;pe<S;pe++){let Ne=_+pe*T;for(let An=0;An<at;An++){let tn=(An+.5)*Tt;if(Kt(An,pe)){let we=Math.min(Tt-.28,3.4),Ve=1.12,[Dn,ii]=It(tn,Ve/2);if(r.box(Dn,Ne-.12,ii,we,.13,Ve,ft,Le(gn,.96),{bottom:!0}),ce){let xn=lt(b(23)<.6?"#26272a":"#e9e6dd"),[En,Gn]=It(tn,Ve-.04);r.box(En,Ne+.92,Gn,we,.05,.05,ft,xn),r.box(En,Ne+.02,Gn,we,.04,.04,ft,xn);let cn=Math.max(3,Math.round(we/.42));for(let Xe=0;Xe<=cn;Xe++){let[Ln,Fs]=It(tn-we/2+we*Xe/cn,Ve-.04);r.box(Ln,Ne,Fs,.035,.93,.035,ft,xn)}for(let Xe of[-1,1]){let[Ln,Fs]=It(tn+Xe*(we/2-.03),Ve/2);r.box(Ln,Ne+.92,Fs,.05,.05,Ve,ft,xn)}}else{let[xn,En]=It(tn,Ve-.05);r.box(xn,Ne,En,we,.96,.1,ft,gn);for(let Gn of[-1,1]){let[cn,Xe]=It(tn+Gn*(we/2-.05),Ve/2);r.box(cn,Ne,Xe,.1,.96,Ve,ft,gn)}}l.balconies++;continue}if(pe===0&&Z&an.SHOPFRONT){if(ye(p,An+60,3)<.5){let we=Tt-.25,Ve=Ne+T-.84,Dn=Ve-.42,ii=1.05,xn=lt(Vu[Math.floor(ye(p,An+61,4)*Vu.length)]),En=It(tn-we/2,.02),Gn=It(tn+we/2,.02),cn=It(tn-we/2,ii),Xe=It(tn+we/2,ii),Ln=Ur([En[0],Ve,En[1]],[cn[0],Dn,cn[1]],[Xe[0],Dn,Xe[1]],[Gn[0],Ve,Gn[1]]);r.face(...Ln,xn),r.face(Ln[3],Ln[2],Ln[1],Ln[0],Le(xn,.6)),r.quad([Xe[0],Dn-.2,Xe[1]],[Xe[0],Dn,Xe[1]],[cn[0],Dn,cn[1]],[cn[0],Dn-.2,cn[1]],[R,0,y],Le(xn,1.15))}continue}if(!Se||W||!(Z&an.DETAIL)||ye(p,An+1,pe+1)>=St)continue;if(pe===0&&Z&an.FRONT){let we=Math.floor(ye(p,5,0)*at);if(An===we||An===(we+1)%at&&Tt>2.7)continue}let[kr,ni]=It(tn,.22);if(r.box(kr,Ne+pt.head+.03,ni,pt.hw*2+.34,.07,.44,ft,Le(b(24)<.6?L:G,1.02),{bottom:!0}),l.sunshades++,pe>=1&&ye(p,An+40,pe+40)<.11&&Tt>pt.hw*2+1.5){let[we,Ve]=It(tn+pt.hw+.58,.16);r.box(we,Ne+pt.sill-.15,Ve,.78,.52,.3,ft,lt("#d5d6d1"),{bottom:!0})}}}}});let Y=Le(lt(zu[O][Math.floor(b(30)*zu[O].length)]),.8+.28*b(31)),Mt={aRoof:[p,O,0,0]},Ct={aRoof:[p,7,0,0]};if(rt){l.tiled++;let{centre:ot,U:yt,V:Et}=H,At=.5,K=H.a+At,I=H.b+At,_t=I*(M?.36:.5),vt=xt+.02,Dt=vt+_t,ct=(ht,ut,Q)=>[ot[0]+yt[0]*ht+Et[0]*ut,Q,ot[1]+yt[1]*ht+Et[1]*ut],Yt=rt==="gable"?K:Math.max(0,K-I),R=Math.hypot(I,_t),y=(ht,ut)=>({aRoof:[p,5,ht,ut]});for(let ht of[-1,1]){let ut=Ur(ct(-K,ht*I,vt),ct(K,ht*I,vt),ct(Yt,0,Dt),ct(-Yt,0,Dt)),W=ut[0][1]!==vt||ut[1][1]!==vt?[y(-Yt,R),y(Yt,R),y(K,0),y(-K,0)]:[y(-K,0),y(K,0),y(Yt,R),y(-Yt,R)];s.face(...ut,c,W)}if(rt==="hip")for(let ht of[-1,1]){let ut=[ct(ht*K,-I,vt),ct(ht*K,I,vt),ct(ht*Yt,0,Dt)],Q=Vn(...ut)[1]<0?[ut[1],ut[0],ut[2]]:ut,W=Math.hypot(K-Yt,_t);s.tri(...Q,c,[y(-I,0),y(I,0),y(0,W)])}else{let ht={aWall:[1,S,T,1],aInfo:[p,v===_e.BRICK?_e.BRICK:_e.PLAIN,0,0],aInfo2:[0,0,0,0],aWin:[0,0,0,0],aTrim:k};for(let ut of[-1,1]){let Q=ct(ut*H.a,-H.b,xt),W=ct(ut*H.a,H.b,xt),Z=ct(ut*H.a,0,xt+_t*(H.b/I)),at=[yt[0]*ut,0,yt[1]*ut],St=Vn(Q,W,Z),dt=St[0]*at[0]+St[2]*at[2]>0?[Q,W,Z]:[W,Q,Z];n.tri(...dt,L,[{...ht,aFa:[0,D+.2]},{...ht,aFa:[H.b*2,D+.2]},{...ht,aFa:[H.b,D+.2+_t]}],at)}}let X=lt("#3a2a22"),st=[ct(-K,-I,vt),ct(K,-I,vt),ct(K,I,vt),ct(-K,I,vt)];for(let ht=0;ht<4;ht++){let ut=st[ht],Q=st[(ht+1)%4],W=pt=>[pt[0],pt[1]-.14,pt[2]],Z=Vn(W(ut),ut,Q),at=(ut[0]+Q[0])/2-ot[0],St=(ut[2]+Q[2])/2-ot[1];Z[0]*at+Z[2]*St>0?s.quad(W(ut),ut,Q,W(Q),Z,X,Ct):s.quad(W(Q),Q,ut,W(ut),[-Z[0],-Z[1],-Z[2]],X,Ct)}}else if(wt){for(let yt of d.inset){for(let[K,I,_t]of Ya(yt.ring,yt.holes))s.tri([K.x,xt,K.y],[I.x,xt,I.y],[_t.x,xt,_t.y],Y,Mt,[0,1,0]);let Et=yt.ring.length/2,At=Le(L,.9);for(let K=0;K<Et;K++){let I=yt.ring[K*2],_t=yt.ring[K*2+1],vt=yt.ring[(K+1)%Et*2],Dt=yt.ring[(K+1)%Et*2+1],ct=Math.hypot(vt-I,Dt-_t)||1;s.quad([vt,xt,Dt],[vt,J,Dt],[I,J,_t],[I,xt,_t],[-(Dt-_t)/ct,0,(vt-I)/ct],At,Ct)}}let ot=Bu(L,G,.5);for(let[yt,Et,At]of Ya(g,d.inset.map(K=>K.ring)))s.tri([yt.x,J,yt.y],[Et.x,J,Et.y],[At.x,J,At.y],ot,Ct,[0,1,0])}else for(let[ot,yt,Et]of Ya(g,d.holes))s.tri([ot.x,J,ot.y],[yt.x,J,yt.y],[Et.x,J,Et.y],Y,E==="shed"?{aRoof:[p,6,ot.x,0]}:Mt,[0,1,0]);let bt=wt?d.inset[0].ring:null;if(bt&&E!=="frame"){let ot=qa(p*7+13),yt=[],Et=(Q,W,Z)=>ln(bt,Q,W)&&Ac(bt,Q,W)>=Z&&yt.every(at=>Math.hypot(at[0]-Q,at[1]-W)>=at[2]+Z),[At,K]=Tc(bt),I=1/0,_t=-1/0,vt=1/0,Dt=-1/0;for(let Q=0;Q<bt.length;Q+=2)I=Math.min(I,bt[Q]),_t=Math.max(_t,bt[Q]),vt=Math.min(vt,bt[Q+1]),Dt=Math.max(Dt,bt[Q+1]);let ct=(Q,W=14)=>{for(let Z=0;Z<W;Z++){let at=Jt(I,_t,ot()),St=Jt(vt,Dt,ot());if(Et(at,St,Q))return yt.push([at,St,Q]),[at,St]}return null},Yt=gt.filter(Q=>Q.ring===0).reduce((Q,W)=>W.L>Q.L?W:Q,{L:0,dx:1,dz:0}),R=Math.atan2(Yt.dz,Yt.dx),y=Math.abs(wc(bt)),X=(Q,W,Z,at,St,pt)=>{let dt=lt(pt);r.cylinder(Q,W,Z,at,at,St,12,dt,{cap:!1}),r.cylinder(Q,W+St,Z,at,at*.34,.2,12,Le(dt,1.25),{cap:!1}),r.cylinder(Q,W+St+.2,Z,at*.34,at*.3,.09,8,Le(dt,1.5)),l.tanks++},st=null;if(y>42&&ot()<(E==="house"?.78:.95)){let Q=E==="house"?2.7:3.6,W=E==="house"?3.3:4.4,Z=E==="house"?2.35:2.9,at=Math.cos(R),St=Math.sin(R);for(let pt=0;pt<24&&!st;pt++){let dt=Jt(I,_t,ot()),Lt=Jt(vt,Dt,ot());![[-1,-1],[1,-1],[1,1],[-1,1]].every(([Gt,z])=>{let mt=dt+Gt*Q/2*at-z*W/2*St,it=Lt+Gt*Q/2*St+z*W/2*at;return ln(bt,mt,it)})||Ac(bt,dt,Lt)>Math.max(Q,W)*.5+1.4||(st={x:dt,z:Lt,sx:Q,sz:W,hgt:Z},yt.push([dt,Lt,Math.max(Q,W)*.62]))}if(st){let pt={aWall:[1,1,st.hgt,1],aInfo:[p+7,_e.HOUSE,0,.12],aInfo2:[0,0,0,0],aWin:[.4,1,2,1],aTrim:k},dt=(z,mt)=>[st.x+z*st.sx/2*at-mt*st.sz/2*St,st.z+z*st.sx/2*St+mt*st.sz/2*at],Lt=[dt(-1,-1),dt(1,-1),dt(1,1),dt(-1,1)],Ot=xt+st.hgt+.12;for(let z=0;z<4;z++){let[mt,it]=Lt[z],[Pt,Tt]=Lt[(z+1)%4],ft=Math.hypot(Pt-mt,Tt-it),It={...pt,aWall:[1,1,st.hgt,ft],aInfo:[p+7,_e.HOUSE,z===0?an.DETAIL:0,.12]};n.quad([mt,xt,it],[mt,Ot,it],[Pt,Ot,Tt],[Pt,xt,Tt],[(Tt-it)/ft,0,-(Pt-mt)/ft],L,[{...It,aFa:[0,0]},{...It,aFa:[0,st.hgt+.12]},{...It,aFa:[ft,st.hgt+.12]},{...It,aFa:[ft,0]}])}let Gt=Ur(...[Lt[0],Lt[1],Lt[2],Lt[3]].map(([z,mt])=>[z,Ot,mt]));if(s.face(...Gt,Y,Mt),ot()<.85){let z=.55+ot()*.22;X(st.x,Ot,st.z,z,1.05+ot()*.35,pn(ku,ot()))}}}let ut=E==="house"?st?ot()<.25?1:0:ot()<.92?1:0:1+Math.floor(ot()*Math.min(4,y/110));for(let Q=0;Q<ut;Q++){let W=.55+ot()*.25,Z=ct(W+.45);if(!Z)break;let at=.55+ot()*.9;r.box(Z[0],xt,Z[1],W*1.7,at,W*1.7,R,lt("#a8a59c")),X(Z[0],xt+at,Z[1],W,1.05+ot()*.4,pn(ku,ot()))}if((E==="house"||E==="apartment")&&ot()<.46){let Q=ct(1.5);if(Q){let W=R;for(let z=0;z<4;z++){let mt=R+z*Math.PI/2;Math.cos(mt-Math.PI/2)>Math.cos(W-Math.PI/2)&&(W=mt)}let Z=Math.cos(W),at=Math.sin(W),St=-at,pt=Z,dt=(z,mt,it)=>[Q[0]+St*z+Z*mt,xt+it,Q[1]+pt*z+at*mt],Lt=lt("#141c2b"),Ot=lt("#b9bdc0"),Gt=Ur(dt(-1,.75,.22),dt(1,.75,.22),dt(1,-.7,.88),dt(-1,-.7,.88));r.face(...Gt,Lt),r.face(Gt[3],Gt[2],Gt[1],Gt[0],Ot),r.barrel(...dt(0,-.86,1.06),.24,2,Math.atan2(pt,St),8,lt("#dfe2e2"));for(let z of[-.9,.9]){let mt=dt(z,-.8,0);r.box(mt[0],xt,mt[2],.06,.86,.06,0,Ot)}l.solar++}}if((E==="shop"||E==="apartment"||E==="institution")&&y>150&&ot()<.24){let Q=ct(4.2,18);if(Q){let W=R;for(let Ot=0;Ot<4;Ot++){let Gt=R+Ot*Math.PI/2;Math.cos(Gt-Math.PI/2)>Math.cos(W-Math.PI/2)&&(W=Gt)}let Z=Math.cos(W),at=Math.sin(W),St=-at,pt=Z,dt=2+Math.floor(ot()*2),Lt=3+Math.floor(ot()*2);for(let Ot=0;Ot<dt;Ot++)for(let Gt=0;Gt<Lt;Gt++){let z=(Gt-(Lt-1)/2)*1.82,mt=(Ot-(dt-1)/2)*2.25,it=(ft,It,Kt)=>[Q[0]+St*(z+ft)+Z*(mt+It),xt+Kt,Q[1]+pt*(z+ft)+at*(mt+It)],Pt=Ur(it(-.86,.55,.28),it(.86,.55,.28),it(.86,-.5,.7),it(-.86,-.5,.7));r.face(...Pt,lt(Gt%2?"#16233d":"#1a2946")),r.face(Pt[3],Pt[2],Pt[1],Pt[0],lt("#9aa0a4"));let Tt=it(0,-.5,0);r.box(Tt[0],xt,Tt[2],.05,.7,.05,0,lt("#9aa0a4"))}l.solar++}}if(E==="shop"||E==="apartment"){let Q=Math.floor(ot()*Math.min(6,y/60));for(let W=0;W<Q;W++){let Z=ct(1);if(!Z)break;r.box(Z[0],xt+.18,Z[1],1.15,.95,.85,R,lt("#c9cbc6")),r.cylinder(Z[0],xt+1.13,Z[1],.36,.36,.03,10,lt("#3b3d40"))}}if(E==="house"&&y>30&&ot()<.34){let Q=ct(1.9);if(Q){let W=Math.cos(R),Z=Math.sin(R),at=1.6,St=lt("#6f6f6a"),pt=[-1,1].map(Lt=>[Q[0]+W*at*Lt,Q[1]+Z*at*Lt]);for(let[Lt,Ot]of pt)r.box(Lt,xt,Ot,.05,1.75,.05,0,St);r.box(Q[0],xt+1.68,Q[1],at*2,.02,.02,R,St);let dt=3+Math.floor(ot()*4);for(let Lt=0;Lt<dt;Lt++){let Ot=(Lt+.5)/dt*2-1,Gt=.3+ot()*.32,z=.5+ot()*.55,mt=Q[0]+W*at*Ot*.9,it=Q[1]+Z*at*Ot*.9;r.box(mt,xt+1.67-z,it,Gt,z,.025,R,lt(Gu[Math.floor(ot()*Gu.length)]),{bottom:!0})}}}if(E==="house"&&ot()<.45){let Q=2+Math.floor(ot()*6);for(let W=0;W<Q;W++){let Z=ct(.32,6);if(!Z)break;r.cylinder(Z[0],xt,Z[1],.2,.26,.34,7,lt("#a85f3f"),{cap:!1}),r.cylinder(Z[0],xt+.3,Z[1],.36,.2,.42+ot()*.3,7,lt(ot()<.5?"#4f7f3c":"#6b9644"))}}}let Vt=gt.filter(ot=>ot.ring===0&&ot.exposed&&ot.facesRoad&&ot.L>2.6);if(Vt.length){let ot=new Map,yt=(d.pois||[]).map(Et=>({n:Et.n,kn:Et.kn,k:Et.k,x:Et.x,z:Et.z}));if(M&&!yt.some(Et=>/toit/i.test(Et.n))){let Et=Vt.find(At=>At.edge===d.front)||Vt[0];yt.unshift({n:"Toit",kn:"\u0C9F\u0CBE\u0CAF\u0CCD\u0C9F\u0CCD",k:"pub",x:Et.ax+Et.dx*Et.L/2,z:Et.az+Et.dz*Et.L/2})}if(d.name&&!yt.some(Et=>Et.n===d.name)){let Et=Vt.find(At=>At.edge===d.front)||Vt[0];yt.unshift({n:d.name,kn:d.kn,k:"building",x:Et.ax+Et.dx*Et.L/2,z:Et.az+Et.dz*Et.L/2})}for(let Et of yt.slice(0,5)){let At=null,K=1/0,I=0;for(let R of Vt){let y=ne((Et.x-R.ax)*R.dx+(Et.z-R.az)*R.dz,0,R.L),X=Math.hypot(Et.x-(R.ax+R.dx*y),Et.z-(R.az+R.dz*y));X<K&&(At=R,K=X,I=y)}if(!At)continue;let _t=ne(Et.n.length*.3+1.2,2.4,Math.min(6.2,At.L-.3)),vt=ot.get(At)||[],Dt=ne(I,_t/2+.1,At.L-_t/2-.1),ct=0;for(;vt.some(R=>R.level===ct&&Math.abs(R.u-Dt)<(R.width+_t)/2+.2)&&ct<S;)ct++;if(ct>=S)continue;vt.push({u:Dt,width:_t,level:ct}),ot.set(At,vt);let Yt=_+ct*T+T-.43;o.push({x:At.ax+At.dx*Dt+At.nx*.09,y:Yt,z:At.az+At.dz*Dt+At.nz*.09,nx:At.nx,nz:At.nz,width:_t,height:.74,name:Et.n,kn:Et.kn,kind:Et.k,seed:Sc(Et.n)})}}a.push({b:d,type:E,style:v,floors:S,fh:T,H:D,yBase:_,yTop:J,wallColor:L,seed:p,walls:gt}),l.buildings++}let f=new le(n.geometry(),Uu()),h=new le(s.geometry(),Fu()),u=new le(r.geometry(),Bi());for(let d of[f,h,u])d.castShadow=!0,d.receiveShadow=!0,e.add(d);return f.name="walls",h.name="roofs",u.name="building-details",l.triangles=(n.index.length+s.index.length+r.index.length)/3,{wallMesh:f,roofMesh:h,detailMesh:u,signs:o,records:a,stats:l}}var qx=`
attribute float aCat;
varying float vCat;
`,Yx=`
varying float vCat;
vec3 sr(float r, float g, float b) { return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }
`,Zx=`
{
  vec2 p = vWP.xz;
  float cat = floor(vCat + 0.5);
  float px = uPxWorld;
  float fine = 1.0 - smoothstep(0.05, 0.3, px);     // sub-metre texture
  float mid = 1.0 - smoothstep(0.5, 2.5, px);       // metre-scale texture
  float big = fbm(p * 0.021 + 3.7);
  float patchy = fbm(p * 0.11);
  float grain = vnoise(p * 2.7) * 0.6 + vnoise(p * 9.0) * 0.4;
  vec3 col;
#if LAYER == 0
  // ---- ground cover by category
  vec3 earth = mix(sr(176., 150., 118.), sr(197., 176., 143.), patchy);
  vec3 cement = mix(sr(176., 170., 158.), sr(198., 191., 176.), patchy);
  vec3 lawn = mix(sr(92., 118., 62.), sr(128., 146., 82.), fbm(p * 0.07 + 11.0));
  vec3 dry = mix(sr(150., 150., 96.), sr(174., 160., 112.), patchy);
  float tuft = smoothstep(0.52, 0.78, fbm(p * 0.33 + 5.0));
  if (cat < 0.5) {                                   // unclassified land
    col = mix(earth, dry, smoothstep(0.35, 0.7, big));
    col = mix(col, lawn * 0.9, tuft * 0.55);
  } else if (cat < 1.5) {                            // residential compound
    float slab = smoothstep(0.42, 0.5, fbm(p * 0.19 + 23.0));
    col = mix(earth * 0.96, cement, slab);
    col = mix(col, lawn * 0.82, smoothstep(0.66, 0.8, fbm(p * 0.27 + 41.0)) * 0.85);
  } else if (cat < 2.5) {                            // commercial forecourt
    vec2 q = p * 1.6;
    float joint = max(smoothstep(0.46, 0.5, abs(fract(q.x) - 0.5)), smoothstep(0.46, 0.5, abs(fract(q.y) - 0.5)));
    col = mix(cement, sr(206., 196., 176.), 0.45) * (0.95 + 0.1 * patchy) * (1.0 - 0.1 * joint * fine);
  } else if (cat < 3.5) {                            // institution grounds: packed red earth
    col = mix(sr(176., 144., 112.), sr(196., 168., 134.), patchy);
    col = mix(col, lawn * 0.92, smoothstep(0.5, 0.75, big) * 0.7);
  } else if (cat < 4.5) {                            // cantonment scrub
    col = mix(dry, lawn * 0.85, smoothstep(0.38, 0.72, fbm(p * 0.05 + 2.0)));
    col = mix(col, earth, smoothstep(0.62, 0.8, fbm(p * 0.15 + 9.0)) * 0.7);
  } else if (cat < 5.5) {                            // construction: Bengaluru red soil
    col = mix(sr(158., 104., 74.), sr(186., 134., 100.), patchy);
    col = mix(col, sr(170., 150., 120.), smoothstep(0.45, 0.8, fbm(p * 0.04 + 61.0)) * 0.6);
    col *= 0.92 + 0.16 * vnoise(p * vec2(0.4, 3.0));
  } else if (cat < 6.5) {                            // park lawn
    col = lawn * (0.92 + 0.14 * vnoise(p * 0.9));
    col = mix(col, sr(156., 146., 96.), smoothstep(0.55, 0.85, fbm(p * 0.12 + 30.0)) * 0.6);
  } else if (cat < 7.5) {                            // garden / orchard
    col = mix(lawn * 0.8, sr(120., 98., 66.), smoothstep(0.35, 0.5, abs(fract(p.x * 0.22 + p.y * 0.05) - 0.5)) * 0.4);
  } else if (cat < 8.5) {                            // paved path
    vec2 q = p * 2.5;
    float joint = max(smoothstep(0.44, 0.5, abs(fract(q.x) - 0.5)), smoothstep(0.44, 0.5, abs(fract(q.y) - 0.5)));
    col = mix(sr(206., 190., 164.), sr(188., 170., 146.), patchy) * (1.0 - 0.14 * joint * fine);
  } else if (cat < 9.5) {                            // playground sand
    col = mix(sr(214., 192., 142.), sr(226., 208., 164.), grain);
  } else if (cat < 10.5) {                           // sports court
    col = mix(sr(92., 128., 112.), sr(108., 140., 122.), patchy);
  } else {                                           // water
    vec3 deep = sr(52., 96., 104.);
    col = deep;
    vec3 n = normalize(vec3(vnoise(p * 0.8 + uTime * 0.12) - 0.5, 4.0, vnoise(p * 0.8 - uTime * 0.1 + 7.0) - 0.5));
    gEmit += skyColor(reflect(-wV, n)) * 0.42;
  }
  col *= 0.9 + 0.2 * grain * fine;
  col *= 0.93 + 0.14 * big;
#elif LAYER == 1
  // ---- carriageway: 0 asphalt, 1 white-topped concrete, 2 paving stones
  vec3 asphalt = sr(92., 93., 96.) * (0.86 + 0.24 * patchy);
  float repair = smoothstep(0.62, 0.66, fbm(p * 0.045 + 50.0));
  asphalt = mix(asphalt, sr(70., 71., 74.), repair * 0.7);
  asphalt *= 0.88 + 0.22 * grain * fine;
  if (cat < 0.5) col = asphalt;
  else if (cat < 1.5) {
    col = sr(168., 163., 152.) * (0.9 + 0.16 * patchy);
    col *= 0.92 + 0.14 * grain * fine;
    col = mix(col, sr(104., 102., 98.), smoothstep(0.55, 0.8, fbm(p * vec2(0.5, 0.06) + 8.0)) * 0.35);
  } else {
    vec2 q = p * 4.0;
    float joint = max(smoothstep(0.42, 0.5, abs(fract(q.x) - 0.5)), smoothstep(0.42, 0.5, abs(fract(q.y) - 0.5)));
    col = mix(sr(150., 132., 120.), sr(170., 150., 134.), patchy) * (1.0 - 0.2 * joint * fine);
  }
  col *= 0.94 + 0.12 * big;
  // wet-look sky sheen at grazing angles
  gEmit += skyColor(reflect(-wV, wN)) * 0.035 * pow(1.0 - max(dot(wV, wN), 0.0), 3.0);
#elif LAYER == 2
  // ---- footpath: interlocking pavers with a red border course
  vec2 q = p * 5.0;
  vec2 cell = floor(q);
  float joint = max(smoothstep(0.4, 0.5, abs(fract(q.x) - 0.5)), smoothstep(0.4, 0.5, abs(fract(q.y) - 0.5)));
  float tone = lattice(ivec2(cell));
  vec3 grey = mix(sr(176., 170., 160.), sr(200., 194., 182.), tone);
  vec3 red = mix(sr(168., 104., 86.), sr(186., 122., 100.), tone);
  float course = step(0.72, fract((cell.x + cell.y) / 7.0));
  col = mix(grey, red, course * 0.55 * fine) * (1.0 - 0.22 * joint * fine);
  col *= 0.88 + 0.2 * patchy;
#elif LAYER == 3
  // ---- kerb stones, painted in alternating bands along main roads
  float stripe = step(0.5, fract((p.x + p.y) / 2.4));
  vec3 painted = mix(sr(40., 40., 42.), sr(228., 190., 60.), stripe);
  col = mix(sr(150., 146., 138.), painted, step(0.5, cat) * 0.9);
  col *= 0.85 + 0.2 * grain;
#else
  col = sr(120., 96., 72.);
#endif
  diffuseColor.rgb = col;
}
`;function $x(i){let t=new Ke(i===3?{side:je}:{});return t.defines={LAYER:i},Tn(t,{key:`surface${i}`,sqrtColor:!1,vertexPars:qx,vertexMain:"vCat = aCat;",fragmentPars:Yx,fragmentColor:Zx})}function Jx(i,t){let{offset:e,count:n,stride:s}=i.layers[t],r=i.bin.subarray(e,e+n),o=new Me;if(s===4){let a=new sr(r,4);o.setAttribute("position",new Ss(a,3,0)),o.setAttribute("aCat",new Ss(a,1,3))}else o.setAttribute("position",new ee(r,3)),o.setAttribute("aCat",new ee(new Float32Array(n/3),1));return o.computeVertexNormals(),o.computeBoundingSphere(),o}function Wu(i,t,e){let n={};for(let[s,r]of[["underlay",4],["ground",0],["road",1],["footpath",2],["kerb",3]]){let o=new le(Jx(i,s),$x(r));o.receiveShadow=!0,o.castShadow=!1,o.name=s,e.add(o),n[s]=o}return e.add(Kx(i,t)),n}function Kx(i,t){let e=i.meta.frame,n=new De({aDepth:1}),s=-46,r=lt("#ffffff"),o=e.length/2,a=0;for(let h=0;h<o;h++){let u=e[h*2],d=e[h*2+1],p=e[(h+1)%o*2],b=e[(h+1)%o*2+1],g=Math.hypot(p-u,b-d),m=Math.ceil(g/8),x=[(b-d)/g,0,-(p-u)/g];for(let M=0;M<m;M++){let S=u+(p-u)*M/m,E=d+(b-d)*M/m,T=u+(p-u)*(M+1)/m,D=d+(b-d)*(M+1)/m,_=t.at(S,E)+.16,v=t.at(T,D)+.16,w=a+g*M/m,A=a+g*(M+1)/m;n.quad([S,s,E],[S,_,E],[T,v,D],[T,s,D],x,r,[{aDepth:[_-s]},{aDepth:[0]},{aDepth:[0]},{aDepth:[v-s]}])}a+=g}let l=[];for(let h=0;h<o;h++)l.push([e[h*2],s,e[h*2+1]]);n.quad(l[0],l[1],l[2],l[3],[0,-1,0],r,{aDepth:[60]});let c=Tn(new Ke({vertexColors:!0}),{key:"base",vertexPars:"attribute float aDepth; varying float vDepth;",vertexMain:"vDepth = aDepth;",fragmentPars:"varying float vDepth; vec3 sr(float r, float g, float b) { return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }",fragmentColor:`
    {
      float along = dot(vWP.xz, vec2(-wN.z, wN.x));
      float d = vDepth + (fbm(vec2(along * 0.05, 3.0)) - 0.5) * 2.4;
      float wobble = fbm(vec2(along * 0.11, d * 0.5));
      vec3 topsoil = sr(104., 82., 62.);
      vec3 laterite = mix(sr(186., 98., 62.), sr(206., 124., 78.), wobble);
      vec3 saprolite = mix(sr(176., 138., 104.), sr(150., 120., 98.), wobble);
      vec3 gneiss = mix(sr(128., 124., 122.), sr(160., 150., 146.), fbm(vec2(along * 0.035 + d * 0.06, d * 0.42)));
      gneiss = mix(gneiss, sr(176., 140., 132.), smoothstep(0.55, 0.75, fbm(vec2(along * 0.02 - d * 0.1, d * 0.2 + 9.0))) * 0.6);
      vec3 col = topsoil;
      col = mix(col, laterite, smoothstep(0.5, 1.1, d));
      col = mix(col, saprolite, smoothstep(5.0, 8.5, d));
      col = mix(col, gneiss, smoothstep(11.0, 15.0, d));
      col *= 0.82 + 0.3 * vnoise(vec2(along * 1.3, d * 2.2));
      col *= mix(1.25, 0.95, smoothstep(20.0, 46.0, d));
      diffuseColor.rgb = col;
    }`}),f=new le(n.geometry(),c);return f.name="base",f.castShadow=!0,f.receiveShadow=!0,f}var jx=9.4,mn=4.55,zi=21.2,Xu=.55,Fr=6;function Qx(i){let t=i.map(s=>{let r=[];for(let o=0;o<s.pts.length;o+=2)r.push([s.pts[o],s.pts[o+1]]);return{pts:r,a:s.nd[0],b:s.nd[s.nd.length-1]}}),e=!0;for(;e;){e=!1;t:for(let s=0;s<t.length;s++)for(let r=0;r<t.length;r++){if(s===r)continue;let o=t[s],a=t[r];if(o.b===a.a)o.pts=o.pts.concat(a.pts.slice(1)),o.b=a.b;else if(o.b===a.b)o.pts=o.pts.concat(a.pts.slice(0,-1).reverse()),o.b=a.a;else if(o.a===a.a)o.pts=a.pts.slice(1).reverse().concat(o.pts),o.a=a.b;else continue;t.splice(r,1),e=!0;break t}}let n=s=>s.reduce((r,o,a)=>a?r+Math.hypot(o[0]-s[a-1][0],o[1]-s[a-1][1]):0,0);return t.map(s=>({pts:s.pts,length:n(s.pts)})).sort((s,r)=>r.length-s.length)}function qu(i){let t=[0];for(let n=1;n<i.length;n++)t.push(t[n-1]+Math.hypot(i[n][0]-i[n-1][0],i[n][1]-i[n-1][1]));let e=t[t.length-1];return{total:e,at(n){n=ne(n,0,e);let s=1;for(;s<t.length-1&&t[s]<n;)s++;let r=(n-t[s-1])/(t[s]-t[s-1]||1);return[Jt(i[s-1][0],i[s][0],r),Jt(i[s-1][1],i[s][1],r)]}}}function t_(i,t,e=2){let[n,s]=Qx(i.rails),r=qu(n.pts),o=s.pts,a=(m,x)=>Math.hypot(m[0]-x[0],m[1]-x[1]);a(n.pts[0],o[0])>a(n.pts[0],o[o.length-1])&&(o=o.slice().reverse());let l=qu(o),c=Math.ceil(r.total/e),f=[];for(let m=0;m<=c;m++){let x=r.at(r.total*m/c),M=l.at(l.total*m/c);f.push({x:(x[0]+M[0])/2,z:(x[1]+M[1])/2,gauge:a(x,M)/2})}for(let m=0;m<6;m++)f=f.map((x,M)=>{if(M===0||M===f.length-1)return x;let S=f[M-1],E=f[M+1];return{x:(S.x+2*x.x+E.x)/4,z:(S.z+2*x.z+E.z)/4,gauge:(S.gauge+2*x.gauge+E.gauge)/4}});let h=i.meta.frame,u=f.map(m=>ln(h,m.x,m.z)),d=u.indexOf(!0),p=u.lastIndexOf(!0);f=f.slice(d,p+1);let b=0;f.forEach((m,x)=>{x&&(b+=Math.hypot(m.x-f[x-1].x,m.z-f[x-1].z)),m.s=b});let g=Math.round(70/e);return f.forEach((m,x)=>{let M=0,S=0;for(let _=Math.max(0,x-g);_<=Math.min(f.length-1,x+g);_++)M+=t.at(f[_].x,f[_].z),S++;m.y=M/S+jx;let E=f[Math.max(0,x-1)],T=f[Math.min(f.length-1,x+1)],D=Math.hypot(T.x-E.x,T.z-E.z)||1;m.tx=(T.x-E.x)/D,m.tz=(T.z-E.z)/D,m.nx=-m.tz,m.nz=m.tx}),{points:f,total:b,step:e}}function Yu(i,t){let e=i.points,n=ne(t/i.total,0,1)*(e.length-1),s=Math.min(e.length-2,Math.floor(n)),r=n-s,o=e[s],a=e[s+1],l=Jt(o.tx,a.tx,r),c=Jt(o.tz,a.tz,r),f=Math.hypot(l,c)||1;return{x:Jt(o.x,a.x,r),y:Jt(o.y,a.y,r),z:Jt(o.z,a.z,r),tx:l/f,tz:c/f,gauge:Jt(o.gauge,a.gauge,r)}}function Ec(i,t,e){let n=0,s=1/0;return i.points.forEach((r,o)=>{let a=(r.x-t)**2+(r.z-e)**2;a<s&&(s=a,n=o)}),{point:i.points[n],distance:Math.sqrt(s)}}function Zu(i,t,e,n){let s=t_(i,t),r=new De(Oi),o=lt("#c2beb1"),a=lt("#a9a598"),l=lt("#9b978b"),c=lt("#3f4144"),f=lt("#aaa69b"),h=lt("#b4b0a4"),u=lt("#d8c26a"),d=s.points,p=i.buildings.find(w=>/Metro Station/.test(w.name||"")&&w.cls==="train_station"),b=null;if(p){let w=p.ring,A=0,P=0;for(let L=0;L<w.length;L+=2)A+=w[L],P+=w[L+1];A/=w.length/2,P/=w.length/2;let U=Ec(s,A,P).point,B=[U.tx,U.tz],N=[-U.tz,U.tx],F=0,O=0;for(let L=0;L<w.length;L+=2)F=Math.max(F,Math.abs((w[L]-A)*B[0]+(w[L+1]-P)*B[1])),O=Math.max(O,Math.abs((w[L]-A)*N[0]+(w[L+1]-P)*N[1]));b={cx:U.x,cz:U.z,U:B,V:N,a:F-1.5,b:Math.max(O,10),s:U.s,y:U.y,ground:t.at(U.x,U.z)}}let g=w=>b&&Math.abs(w.s-b.s)<b.a,m=[[-mn,1.05],[-mn,-.42],[-2.15,-1.95],[2.15,-1.95],[mn,-.42],[mn,1.05],[mn-.22,1.05],[mn-.22,0],[-mn+.22,0],[-mn+.22,1.05],[-mn,1.05]],x=[o,l,l,l,o,a,a,h,a,a],M=(w,A,P)=>[w.x+w.nx*A,w.y+P,w.z+w.nz*A];for(let w=0;w<d.length-1;w++){let A=d[w],P=d[w+1],U=Math.floor(A.s/25)!==Math.floor(P.s/25)?.82:1;for(let B=0;B<m.length-1;B++){let[N,F]=m[B],[O,L]=m[B+1],G=[M(A,N,F),M(P,N,F),M(P,O,L),M(A,O,L)];r.face(...G,Le(x[B],U))}if(!g(A))for(let B of[-1,1]){let N=B*A.gauge,F=B*P.gauge;r.face(M(A,N-1.25,.24),M(A,N+1.25,.24),M(P,F+1.25,.24),M(P,F-1.25,.24),f);for(let G of[-.72,.72])r.face(M(A,N+G-.06,.4),M(A,N+G+.06,.4),M(P,F+G+.06,.4),M(P,F+G-.06,.4),c);let O=N+B*1.5,L=F+B*1.5;r.face(M(A,O-.12,.5),M(A,O+.12,.5),M(P,L+.12,.5),M(P,L-.12,.5),u)}}for(let w of[d[0],d[d.length-1]]){let A=[[-mn,1.05],[-mn,-.42],[-2.15,-1.95],[2.15,-1.95],[mn,-.42],[mn,1.05]].map(([P,U])=>M(w,P,U));for(let P=1;P<A.length-1;P++)r.tri(A[0],A[P],A[P+1],a),r.tri(A[0],A[P+1],A[P],a)}let S=(w,A,P=!0)=>{let U=Ec(s,w,A);if(U.distance>14)return;let B=U.point,N=t.at(w,A),F=(w-B.x)*B.nx+(A-B.z)*B.nz,O=Math.atan2(B.tz,B.tx);if(Math.abs(F)>3.2||!P){let xt=B.y-.4;r.box(w,N-.2,A,1.25,xt-N+.2,1.25,O,o);return}let L=B.y-1.95,G=L-1.5;r.cylinder(w,N-.3,A,1.02,.95,G-N+.3,14,o,{cap:!1});let H=Math.cos(O),nt=Math.sin(O),rt=(xt,J,k)=>[w+xt*H-J*nt,k,A+xt*nt+J*H],wt=[[-1,-1],[1,-1],[1,1],[-1,1]],Rt=[[-1.25,-2.3],[1.25,-2.3],[1.25,2.3],[-1.25,2.3]];for(let xt=0;xt<4;xt++){let J=(xt+1)%4,k=[rt(...wt[J],G),rt(...wt[xt],G),rt(...Rt[xt],L-.45),rt(...Rt[J],L-.45)];r.face(...k,a);let $=[rt(...Rt[J],L-.45),rt(...Rt[xt],L-.45),rt(...Rt[xt],L),rt(...Rt[J],L)];r.face(...$,o)}},E=i.furniture.piers||[];for(let[w,A]of E)S(w,A);let T=-1/0;for(let w of d)if(!(w.s-T<28)){if(E.some(([A,P])=>Math.hypot(A-w.x,P-w.z)<24)||g(w)){T=w.s-14;continue}w.s<6||w.s>s.total-6||(S(w.x,w.z),T=w.s)}b&&e_(r,b,s,t,i,n,p);let D=new le(r.geometry(),Bi({doubleSide:!0,key:"detail2"}));D.castShadow=!0,D.receiveShadow=!0,D.name="metro",e.add(D);let _=i_(s,b,e);return{line:s,station:b,viaduct:D,underViaduct:(w,A)=>Ec(s,w,A).distance<mn+2.6,update:_.update,frontAt:_.frontAt,cycle:_.cycle,plan:_.plan,pointAt:w=>Yu(s,w)}}function e_(i,t,e,n,s,r,o){let{cx:a,cz:l,U:c,V:f,a:h,b:u,y:d}=t,p=(L,G,H)=>[a+c[0]*L+f[0]*G,H,l+c[1]*L+f[1]*G],b=lt("#c9c9c4"),g=lt("#8f918f"),m=lt("#6d3f94"),x=lt("#2a3b40"),M=lt("#b9b6ac"),S=lt("#e2c23a"),E=lt("#3fa29b"),T=lt("#2c7d79"),D=lt("#cfd3d0"),_=d-4.3,v=d+1.12,w=v+4.3,A=3.5,P=(L,G,H,nt,rt,wt)=>{let Rt=[L,G,H,nt];i.face(...Rt,rt,wt?{aGlow:[wt]}:void 0)};for(let L of[-1,1]){P(p(-h,L*u,_),p(h,L*u,_),p(h,L*u,d-.4),p(-h,L*u,d-.4),b),P(p(-h+2,L*(u+.03),_+1),p(h-2,L*(u+.03),_+1),p(h-2,L*(u+.03),_+2.6),p(-h+2,L*(u+.03),_+2.6),x,.9),P(p(-h,L*(u+.04),d-1.15),p(h,L*(u+.04),d-1.15),p(h,L*(u+.04),d-.55),p(-h,L*(u+.04),d-.55),m);for(let H=-Math.floor(h/6);H<=Math.floor(h/6);H++)P(p(H*6-.12,L*(u+.05),_+1),p(H*6+.12,L*(u+.05),_+1),p(H*6+.12,L*(u+.05),_+2.6),p(H*6-.12,L*(u+.05),_+2.6),g);P(p(-h,L*u,d-.4),p(h,L*u,d-.4),p(h,L*u,v+1.25),p(-h,L*u,v+1.25),b),P(p(-h,L*(u-.25),v+1.25),p(h,L*(u-.25),v+1.25),p(h,L*u,v+1.25),p(-h,L*u,v+1.25),g),P(p(-h,L*(u-.25),v),p(h,L*(u-.25),v),p(h,L*(u-.25),v+1.25),p(-h,L*(u-.25),v+1.25),b);let G=3.55;P(p(-h,L*G,v),p(h,L*G,v),p(h,L*(u-.25),v),p(-h,L*(u-.25),v),M),P(p(-h,L*G,v+.012),p(h,L*G,v+.012),p(h,L*(G+.42),v+.012),p(-h,L*(G+.42),v+.012),S),P(p(-h,L*G,d+.2),p(h,L*G,d+.2),p(h,L*G,v),p(-h,L*G,v),g);for(let H=-Math.floor(h/9);H<=Math.floor(h/9);H++){let[nt,,rt]=p(H*9,L*(u-.6),0);i.box(nt,v,rt,.28,w-v,.28,Math.atan2(c[1],c[0]),lt("#e6e8e6"))}P(p(-h+1,L*(u-2.2),w-.25),p(h-1,L*(u-2.2),w-.25),p(h-1,L*(u-2.6),w-.25),p(-h+1,L*(u-2.6),w-.25),lt("#fff4d6"),3.2)}for(let L of[-1,1])P(p(L*h,-u,_),p(L*h,u,_),p(L*h,u,d-.4),p(L*h,-u,d-.4),b),P(p(L*h,-u,d-.4),p(L*h,-3.6,d-.4),p(L*h,-3.6,v+1.25),p(L*h,-u,v+1.25),b),P(p(L*h,3.6,d-.4),p(L*h,u,d-.4),p(L*h,u,v+1.25),p(L*h,3.6,v+1.25),b);P(p(-h,-u,_),p(h,-u,_),p(h,u,_),p(-h,u,_),g),P(p(-h,-3.55,d+.2),p(h,-3.55,d+.2),p(h,3.55,d+.2),p(-h,3.55,d+.2),lt("#a7a399"));for(let L of[-1,1])for(let G of[-.72,.72]){let H=L*2.45+G;P(p(-h,H-.06,d+.4),p(h,H-.06,d+.4),p(h,H+.06,d+.4),p(-h,H+.06,d+.4),lt("#3f4144"))}let U=u+.9,B=16,N=Math.round(2*h/4.6),F=L=>{let G=Math.PI*L;return[-Math.cos(G)*U,w+Math.sin(G)*A]};for(let L=0;L<N;L++){let G=-h+2*h*L/N,H=-h+2*h*(L+1)/N;for(let nt=0;nt<B;nt++){let[rt,wt]=F(nt/B),[Rt,xt]=F((nt+1)/B),J=nt===7||nt===8,k=J?lt("#9ed0cc"):(L+(nt>>2))%2?E:Le(E,.93),$=[p(G+.09,rt,wt),p(H-.09,rt,wt),p(H-.09,Rt,xt),p(G+.09,Rt,xt)],gt=Vn($[0],$[1],$[2])[1]>0?$:[$[3],$[2],$[1],$[0]];i.face(...gt,k,J?{aGlow:[.5]}:void 0),i.face(...[gt[3],gt[2],gt[1],gt[0]].map(([Mt,Ct,bt])=>[Mt,Ct-.12,bt]),D);let Y=[p(G-.09,rt,wt+.07),p(G+.09,rt,wt+.07),p(G+.09,Rt,xt+.07),p(G-.09,Rt,xt+.07)];i.face(...Vn(Y[0],Y[1],Y[2])[1]>0?Y:[Y[3],Y[2],Y[1],Y[0]],T)}}for(let L of[-1,1])for(let G=0;G<B;G++){let[H,nt]=F(G/B),[rt,wt]=F((G+1)/B);P(p(L*h,H,nt),p(L*h,rt,wt),p(L*h,rt,wt-.5),p(L*h,H,nt-.5),T)}for(let L of[-1,1]){let[G,H,nt]=p(0,L*(u+.12),d-.85);r.push({x:G,y:H,z:nt,nx:f[0]*L,nz:f[1]*L,width:13,height:1.05,name:"Indiranagar",kn:"\u0C87\u0C82\u0CA6\u0CBF\u0CB0\u0CBE\u0CA8\u0C97\u0CB0",kind:"metro",seed:1})}let O=(L,G)=>n.at(L,G);for(let L of s.steps||[]){let G=L.pts,H=G[0],nt=G[1],rt=G[G.length-2],wt=G[G.length-1],Rt=Math.hypot(rt-H,wt-nt);if(Rt<7||Math.hypot((H+rt)/2-a,(nt+wt)/2-l)>h+30||s.buildings.some(K=>K!==o&&ln(K.ring,(H+rt)/2,(nt+wt)/2)))continue;let xt=Math.abs((H-a)*f[0]+(nt-l)*f[1]),J=Math.abs((rt-a)*f[0]+(wt-l)*f[1]),k=xt>J?[H,nt]:[rt,wt],$=xt>J?[rt,wt]:[H,nt],gt=($[0]-k[0])/Rt,Y=($[1]-k[1])/Rt,Mt=Math.atan2(Y,gt),Ct=O(...k),bt=_+.3,Vt=Math.round((bt-Ct)/.165),ot=1.5;for(let K=0;K<Vt;K++){let I=(K+.5)/Vt;i.box(k[0]+gt*Rt*I,Ct+K*(bt-Ct)/Vt-.3,k[1]+Y*Rt*I,Rt/Vt+.02,.3+(bt-Ct)/Vt,ot*2,Mt,lt("#bdb9ae"))}for(let K of[-1,1]){let I=-Y*K*ot,_t=gt*K*ot;P([k[0]+I,Ct,k[1]+_t],[$[0]+I,bt,$[1]+_t],[$[0]+I,bt+1.05,$[1]+_t],[k[0]+I,Ct+1.05,k[1]+_t],b)}let yt=2.9,Et=[[k[0]-Y*(ot+.3),Ct+yt,k[1]+gt*(ot+.3)],[k[0]+Y*(ot+.3),Ct+yt,k[1]-gt*(ot+.3)],[$[0]+Y*(ot+.3),bt+yt,$[1]-gt*(ot+.3)],[$[0]-Y*(ot+.3),bt+yt,$[1]+gt*(ot+.3)]],At=Vn(Et[0],Et[1],Et[2])[1]>0?Et:[Et[3],Et[2],Et[1],Et[0]];i.face(...At,m),i.face(...[At[3],At[2],At[1],At[0]].map(([K,I,_t])=>[K,I-.1,_t]),D);for(let[K,I,_t]of[[k[0],k[1],Ct],[$[0],$[1],bt]])for(let vt of[-1,1])i.box(K-Y*vt*(ot+.2),_t,I+gt*vt*(ot+.2),.14,yt,.14,Mt,lt("#e6e8e6"))}}function n_(){let i=new De(Oi),t=lt("#e3e5e4"),e=lt("#6a3d96"),n=lt("#a9adb0"),s=lt("#1b2630"),r=lt("#3a3c40"),o=zi/2,a=1.44,l=.55,c=1.55,f=3.05,h=3.42,u=(d,p)=>{let b=p>0?1:-1,g=(m,x,M,S,E,T)=>{let D=b>0?[[m,M,d],[x,M,d],[x,S,d],[m,S,d]]:[[x,M,d],[m,M,d],[m,S,d],[x,S,d]];i.quad(...D,[0,0,b],E,T?{aGlow:[T]}:void 0)};g(-o,o,l,c-.32,t),g(-o,o,c-.32,c,e),g(-o,o,c,f-.35,t),g(-o,o,f-.35,f,e);for(let m=0;m<4;m++){let x=-o+zi*(.14+.24*m);g(x-.68,x+.68,l+.12,f-.42,lt("#cfd2d2")),g(x-.56,x-.05,c+.1,f-.6,s,1.6),g(x+.05,x+.56,c+.1,f-.6,s,1.6),m<3&&g(x+.95,x+zi*.24-.95,c+.12,f-.62,s,1.6)}};u(a,1),u(-a,-1);for(let d of[-1,1]){let p=d*o,b=(g,m,x,M,S,E)=>{let T=d>0?[[p,x,m],[p,x,g],[p,M,g],[p,M,m]]:[[p,x,g],[p,x,m],[p,M,m],[p,M,g]];i.quad(...T,[d,0,0],S,E?{aGlow:[E]}:void 0)};b(-a,a,l,f,e),b(-a+.25,a-.25,c+.05,f-.3,s,.6),b(-a+.2,-a+.55,l+.35,l+.55,lt("#fff6da"),104),b(a-.55,a-.2,l+.35,l+.55,lt("#fff6da"),104)}i.face([-o,f,a],[o,f,a],[o,h,a*.72],[-o,h,a*.72],n),i.face([o,f,-a],[-o,f,-a],[-o,h,-a*.72],[o,h,-a*.72],n),i.face([-o,h,a*.72],[o,h,a*.72],[o,h,-a*.72],[-o,h,-a*.72],n),i.face([-o,l,-a],[o,l,-a],[o,l,a],[-o,l,a],r);for(let d of[-o*.55,o*.55])i.box(d,h,0,3.2,.28,1.7,0,lt("#8f9396"));for(let d of[-o*.68,o*.68])i.box(d,.05,0,3.4,.5,2.3,0,r);return i.geometry()}function i_(i,t,e){let n=new pi(n_(),Bi({key:"detail"}),Fr*2);n.castShadow=!0,n.receiveShadow=!0,n.frustumCulled=!1,n.name="trains",e.add(n);let s=Fr*zi+(Fr-1)*Xu,r=t?t.s:i.total/2,o=new re,a=new Fe,l=new V,c=new V(1,1,1),f=new re().makeScale(0,0,0),h=new V(0,1,0),u=13,d=15,p=[0,1].map(x=>{let M=x===0,S=M?-s-20:i.total+s+20,E=M?i.total+s+20:-s-20,T=M?r+s/2:r-s/2;return{forward:M,from:S,to:E,halt:T,run1:Math.abs(T-S)/d+5,run2:Math.abs(E-T)/d+5}}),b=Math.max(...p.map(x=>x.run1+u+x.run2))+10;function g(x,M){let S=p[M],E=((x+M*b*.47)%b+b)%b;if(E<S.run1){let D=E/S.run1;return Jt(S.from,S.halt,1-(1-D)*(1-D)*(1-D*.2))}if(E<S.run1+u)return S.halt;let T=Math.min(1,(E-S.run1-u)/S.run2);return Jt(S.halt,S.to,T*T*(1.2-.2*T))}function m(x){for(let M=0;M<2;M++){let S=M===0,E=g(x,M);for(let T=0;T<Fr;T++){let D=T*(zi+Xu)+zi/2,_=S?E-D:E+D,v=M*Fr+T;if(_<zi/2||_>i.total-zi/2){n.setMatrixAt(v,f);continue}let w=Yu(i,_),A=(S?-1:1)*w.gauge;l.set(w.x-w.tz*A,w.y+.42,w.z+w.tx*A),a.setFromAxisAngle(h,-Math.atan2(w.tz,w.tx)+(S?0:Math.PI)),n.setMatrixAt(v,o.compose(l,a,c))}}n.instanceMatrix.needsUpdate=!0}return m(0),{update:m,frontAt:g,cycle:b,plan:p}}var s_=new $n(-1,1,1,-1,0,1),Cc=class extends Me{constructor(){super(),this.setAttribute("position",new ee([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ee([0,2,0,0,2,0],2))}},r_=new Cc,Za=class{constructor(t){this._mesh=new le(r_,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,s_)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var o_="varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",a_=`
precision highp float;
varying vec2 vUv;
uniform sampler2D tDepth; uniform mat4 uProj; uniform mat4 uProjInv; uniform vec2 uRes; uniform float uRadius; uniform float uOrtho;
vec3 viewPos(vec2 uv) {
  float d = texture2D(tDepth, uv).r;
  vec4 p = uProjInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
  return p.xyz / p.w;
}
void main() {
  float depth = texture2D(tDepth, vUv).r;
  if (depth >= 0.99999) { gl_FragColor = vec4(1.0, 1.0, 0.0, 1.0); return; }
  vec3 P = viewPos(vUv);
  vec2 e = 1.0 / uRes;
  vec3 Pr = viewPos(vUv + vec2(e.x, 0.0)), Pl = viewPos(vUv - vec2(e.x, 0.0));
  vec3 Pu = viewPos(vUv + vec2(0.0, e.y)), Pd = viewPos(vUv - vec2(0.0, e.y));
  vec3 dx = abs(Pr.z - P.z) < abs(P.z - Pl.z) ? Pr - P : P - Pl;
  vec3 dy = abs(Pu.z - P.z) < abs(P.z - Pd.z) ? Pu - P : P - Pd;
  vec3 N = normalize(cross(dx, dy));
  float perMetre = uOrtho > 0.5 ? uProj[0][0] : uProj[0][0] / max(-P.z, 0.1);     // NDC per metre
  float radius = uRadius;
  float rUv = radius * perMetre * 0.5;
  float maxUv = 46.0 * e.x;
  if (rUv > maxUv) { radius *= maxUv / rUv; rUv = maxUv; }
  vec2 cell = mod(floor(gl_FragCoord.xy), 4.0);
  float spin = (cell.x * 4.0 + cell.y) * 0.3927 + fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5) * 0.4;
  float R2 = radius * radius, occ = 0.0;
  const int SAMPLES = 14;
  for (int i = 0; i < SAMPLES; i++) {
    float t = (float(i) + 0.5) / float(SAMPLES);
    float a = spin + float(i) * 2.39996;
    vec2 o = vec2(cos(a), sin(a)) * rUv * sqrt(t) * vec2(1.0, uRes.x / uRes.y);
    vec3 v = viewPos(vUv + o) - P;
    float vv = dot(v, v), vn = dot(v, N);
    float f = max(R2 - vv, 0.0);
    occ += f * f * f * max((vn - 0.03 - 0.02 * radius) / (0.02 + vv), 0.0);
  }
  float ao = max(0.0, 1.0 - occ * 5.0 / (R2 * R2 * R2) * (1.0 / float(SAMPLES)) * radius);
  gl_FragColor = vec4(ao, P.z * -0.0005, 0.0, 1.0);
}`,l_=`
precision highp float;
varying vec2 vUv;
uniform sampler2D tAO; uniform vec2 uRes;
void main() {
  vec2 e = 1.0 / uRes;
  vec2 centre = texture2D(tAO, vUv).rg;
  float sum = 0.0, weight = 0.0;
  for (int x = -2; x <= 1; x++) for (int y = -2; y <= 1; y++) {
    vec2 s = texture2D(tAO, vUv + (vec2(float(x), float(y)) + 0.5) * e).rg;
    float w = 1.0 / (1.0 + abs(s.g - centre.g) * 9000.0);
    sum += s.r * w; weight += w;
  }
  gl_FragColor = vec4(sum / weight, centre.g, 0.0, 1.0);
}`,c_=`
precision highp float;
varying vec2 vUv;
uniform sampler2D tScene; uniform vec2 uRes; uniform float uThreshold;
vec3 pick(vec2 uv) {
  vec3 c = min(texture2D(tScene, uv).rgb, vec3(40.0));
  float l = max(c.r, max(c.g, c.b));
  float k = max(l - uThreshold, 0.0) / max(l, 1e-4);
  return c * k / (1.0 + l * 0.12);
}
void main() {
  vec2 e = 1.0 / uRes;
  gl_FragColor = vec4((pick(vUv + e * vec2(-0.5, -0.5)) + pick(vUv + e * vec2(0.5, -0.5))
                     + pick(vUv + e * vec2(-0.5, 0.5)) + pick(vUv + e * vec2(0.5, 0.5))) * 0.25, 1.0);
}`,h_=`
precision highp float;
varying vec2 vUv; uniform sampler2D tMap; uniform vec2 uRes;
void main() {
  vec2 e = 1.0 / uRes;
  vec3 c = texture2D(tMap, vUv).rgb * 4.0;
  c += texture2D(tMap, vUv + e * vec2(-1.0, -1.0)).rgb + texture2D(tMap, vUv + e * vec2(1.0, -1.0)).rgb;
  c += texture2D(tMap, vUv + e * vec2(-1.0, 1.0)).rgb + texture2D(tMap, vUv + e * vec2(1.0, 1.0)).rgb;
  gl_FragColor = vec4(c / 8.0, 1.0);
}`,u_=`
precision highp float;
varying vec2 vUv; uniform sampler2D tMap; uniform sampler2D tAdd; uniform vec2 uRes; uniform float uSpread;
void main() {
  vec2 e = uSpread / uRes;
  vec3 c = texture2D(tMap, vUv + e * vec2(-1.0, 0.0)).rgb + texture2D(tMap, vUv + e * vec2(1.0, 0.0)).rgb
         + texture2D(tMap, vUv + e * vec2(0.0, -1.0)).rgb + texture2D(tMap, vUv + e * vec2(0.0, 1.0)).rgb;
  c = c * 0.125 + texture2D(tMap, vUv).rgb * 0.5;
  gl_FragColor = vec4(c + texture2D(tAdd, vUv).rgb, 1.0);
}`,f_=`
precision highp float;
varying vec2 vUv;
uniform sampler2D tScene; uniform sampler2D tAO; uniform sampler2D tBloom; uniform sampler2D tDepth;
uniform vec2 uRes; uniform float uExposure; uniform float uAO; uniform float uBloom; uniform float uNight;
uniform float uLens; uniform float uFocus; uniform float uTime; uniform float uVignette;
vec3 aces(vec3 c) {
  c = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777) * c;
  vec3 a = c * (c + 0.0245786) - 0.000090537;
  vec3 b = c * (0.983729 * c + 0.4329510) + 0.238081;
  c = a / b;
  c = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602) * c;
  return clamp(c, 0.0, 1.0);
}
vec3 scene(vec2 uv) { return texture2D(tScene, uv).rgb; }
void main() {
  vec3 col = scene(vUv);
  // miniature lens: blur grows away from a horizontal focus band
  float blur = uLens * smoothstep(0.1, 0.5, abs(vUv.y - uFocus));
  if (blur > 0.01) {
    vec2 e = blur * 5.5 / uRes;
    vec3 acc = col; float n = 1.0;
    for (int i = 0; i < 16; i++) {
      float a = float(i) * 2.39996, r = sqrt((float(i) + 0.5) / 16.0);
      acc += scene(vUv + vec2(cos(a), sin(a)) * r * e); n += 1.0;
    }
    col = acc / n;
  }
  float ao = texture2D(tAO, vUv).r;
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  // occlusion mostly darkens ambient light, so ease it off in strong direct light and on emitters
  float occlusion = mix(1.0, ao, uAO * (1.0 - 0.35 * smoothstep(0.6, 2.2, lum)));
  col *= mix(vec3(occlusion), vec3(occlusion * 0.9, occlusion * 0.95, occlusion * 1.04), 0.6);
  col += texture2D(tBloom, vUv).rgb * uBloom;
  col *= uExposure;
  col = aces(col);
  float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(l), col, 1.1);
  col = mix(col, col * vec3(1.035, 1.0, 0.95), smoothstep(0.3, 0.95, l) * (1.0 - uNight));
  col = mix(col, col * vec3(0.93, 0.985, 1.08), (1.0 - smoothstep(0.0, 0.32, l)) * 0.8);
  col = mix(col, col * col * (3.0 - 2.0 * col), 0.14);
  vec2 q = vUv - 0.5;
  col *= 1.0 - uVignette * smoothstep(0.25, 0.95, dot(q, q) * 2.4);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  float grain = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 61.0, vec2(12.9898, 78.233))) * 43758.5453);
  col += (grain - 0.5) / 170.0;
  gl_FragColor = vec4(col, 1.0);
}`;function $u(){let i=new He({depthTest:!1,depthWrite:!1,toneMapped:!1,uniforms:{uTop:{value:new Bt},uBottom:{value:new Bt},uHorizon:{value:new Bt},uZenith:{value:new Bt},uSunDir:{value:null},uSunGlow:{value:new Bt},uInvProj:{value:new re},uCamWorld:{value:new re},uPersp:{value:0}},vertexShader:"varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }",fragmentShader:`
      varying vec2 vUv; uniform vec3 uTop; uniform vec3 uBottom; uniform vec3 uHorizon; uniform vec3 uZenith;
      uniform vec3 uSunDir; uniform vec3 uSunGlow; uniform mat4 uInvProj; uniform mat4 uCamWorld; uniform float uPersp;
      void main() {
        vec2 q = vUv - vec2(0.5, 0.56);
        float t = clamp(1.0 - length(q * vec2(0.9, 1.25)) * 1.25, 0.0, 1.0);
        vec3 studio = mix(uBottom, uTop, t * t * (3.0 - 2.0 * t));
        vec4 ray = uInvProj * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
        vec3 dir = normalize(mat3(uCamWorld) * (ray.xyz / ray.w));
        vec3 sky = mix(uHorizon, uZenith, pow(clamp(dir.y * 1.7, 0.0, 1.0), 0.62));
        sky = mix(sky, uHorizon * 0.86, smoothstep(0.0, -0.3, dir.y));
        float sun = max(dot(dir, uSunDir), 0.0);
        sky += uSunGlow * (pow(sun, 24.0) * 0.22 + pow(sun, 700.0) * 5.0) * step(0.0, dir.y + 0.02);
        gl_FragColor = vec4(mix(studio, sky, uPersp), 1.0);
      }`}),t=new le(new Zi(2,2),i);return t.frustumCulled=!1,t.renderOrder=-1e3,t.name="backdrop",t}var $a=class{constructor(t,{samples:e=4}={}){this.renderer=t,t.toneMapping=Sn,this.size=new Xt(1,1),this.sceneRT=new We(1,1,{type:un,format:fn,samples:e,minFilter:be,magFilter:be}),this.sceneRT.depthTexture=new kn(1,1,wn),this.sceneRT.depthTexture.minFilter=this.sceneRT.depthTexture.magFilter=Ie;let n=()=>new We(1,1,{type:un,minFilter:be,magFilter:be,depthBuffer:!1}),s=()=>new We(1,1,{type:un,minFilter:be,magFilter:be,depthBuffer:!1});this.aoRT=n(),this.aoBlurRT=n(),this.brightRT=s(),this.down=[s(),s(),s(),s(),s()],this.up=[s(),s(),s(),s()];let r=(o,a)=>new He({vertexShader:o_,fragmentShader:o,uniforms:a,depthTest:!1,depthWrite:!1,toneMapped:!1});this.ao=r(a_,{tDepth:{value:this.sceneRT.depthTexture},uProj:{value:new re},uProjInv:{value:new re},uRes:{value:new Xt},uRadius:{value:2.6},uOrtho:{value:1}}),this.aoBlur=r(l_,{tAO:{value:this.aoRT.texture},uRes:{value:new Xt}}),this.bright=r(c_,{tScene:{value:this.sceneRT.texture},uRes:{value:new Xt},uThreshold:{value:1.15}}),this.downMat=r(h_,{tMap:{value:null},uRes:{value:new Xt}}),this.upMat=r(u_,{tMap:{value:null},tAdd:{value:null},uRes:{value:new Xt},uSpread:{value:1}}),this.final=r(f_,{tScene:{value:this.sceneRT.texture},tAO:{value:this.aoBlurRT.texture},tBloom:{value:this.up[0].texture},tDepth:{value:this.sceneRT.depthTexture},uRes:{value:new Xt},uExposure:{value:1},uAO:{value:.8},uBloom:{value:.5},uNight:{value:0},uLens:{value:0},uFocus:{value:.5},uTime:{value:0},uVignette:{value:.26}}),this.quad=new Za(this.ao)}setSize(t,e,n){let s=Math.max(2,Math.round(t*n)),r=Math.max(2,Math.round(e*n));this.size.set(s,r),this.sceneRT.setSize(s,r);let o=Math.ceil(s/2),a=Math.ceil(r/2);this.aoRT.setSize(o,a),this.aoBlurRT.setSize(o,a),this.brightRT.setSize(o,a),this.down.forEach((l,c)=>l.setSize(Math.max(2,o>>c+1),Math.max(2,a>>c+1))),this.up.forEach((l,c)=>l.setSize(Math.max(2,o>>c),Math.max(2,a>>c))),this.final.uniforms.uRes.value.set(s,r)}pass(t,e){this.quad.material=t,this.renderer.setRenderTarget(e),this.quad.render(this.renderer)}render(t,e,{exposure:n=1,night:s=0,time:r=0}={}){let o=this.renderer;o.setRenderTarget(this.sceneRT),o.render(t,e),this.ao.uniforms.uProj.value.copy(e.projectionMatrix),this.ao.uniforms.uProjInv.value.copy(e.projectionMatrixInverse),this.ao.uniforms.uOrtho.value=e.isOrthographicCamera?1:0,this.ao.uniforms.uRes.value.set(this.aoRT.width,this.aoRT.height),this.pass(this.ao,this.aoRT),this.aoBlur.uniforms.uRes.value.set(this.aoRT.width,this.aoRT.height),this.pass(this.aoBlur,this.aoBlurRT),this.bright.uniforms.uRes.value.set(this.size.x,this.size.y),this.bright.uniforms.uThreshold.value=1.25-.55*s,this.pass(this.bright,this.brightRT);let a=this.brightRT;for(let f of this.down)this.downMat.uniforms.tMap.value=a.texture,this.downMat.uniforms.uRes.value.set(a.width,a.height),this.pass(this.downMat,f),a=f;let l=this.down[this.down.length-1];for(let f=this.up.length-1;f>=0;f--){let h=f===0?this.brightRT:this.down[f-1];this.upMat.uniforms.tMap.value=l.texture,this.upMat.uniforms.tAdd.value=h.texture,this.upMat.uniforms.uRes.value.set(l.width,l.height),this.pass(this.upMat,this.up[f]),l=this.up[f]}let c=this.final.uniforms;c.uExposure.value=n,c.uNight.value=s,c.uTime.value=r,c.uBloom.value=.42+.28*s,this.pass(this.final,null)}};var d_={food:[["#8f1d17","#fff3d6"],["#d9861b","#2a1608"],["#f2c531","#3a1a10"],["#3b2416","#f6e3b6"],["#b53a1e","#fff"],["#1f5a3a","#fbe9b0"]],money:[["#123f86","#ffffff"],["#f4f4f0","#123f86"],["#0c5c63","#ffffff"],["#7a1420","#ffffff"]],health:[["#f2f7f2","#157a46"],["#157a46","#ffffff"],["#eaf2fb","#1d4f91"],["#d7262b","#ffffff"]],style:[["#18181b","#f3d9a2"],["#b3266a","#ffffff"],["#f7ecec","#7a1f4a"],["#3a2463","#f2e6ff"],["#f4efe6","#1c1c1c"]],tech:[["#0f2c4f","#7fd6ff"],["#111214","#ffffff"],["#e9eef2","#0e3a66"],["#d92d27","#ffffff"]],metro:[["#5a2d82","#ffffff"]],other:[["#1f3d2f","#f1e6c8"],["#f3ecd9","#5a2a19"],["#24384f","#f3f3f0"],["#6b2f16","#ffe9b8"],["#ece9e2","#27272a"],["#c4511c","#fff6e6"],["#24484a","#e9f6f0"]]},p_=[[/restaurant|cafe|fast_food|pub|bar|ice_cream|juice|bakery|confectionery|pastry|coffee|food|butcher|greengrocer|alcohol/,"food"],[/bank|atm|insurance|accountant|estate|travel/,"money"],[/pharmacy|clinic|hospital|dentist|doctors|healthcare|optician|veterinary/,"health"],[/clothes|beauty|hairdresser|shoes|boutique|tailor|jewelry|gift|florist|spa|fashion/,"style"],[/electronics|mobile|computer|motorcycle|car|tyres|copyshop|it|telecom/,"tech"],[/metro/,"metro"]];async function m_(){try{let i=new FontFace("Namma Kannada","url(fonts/NotoSansKannada.ttf)");return await i.load(),document.fonts.add(i),'"Namma Kannada"'}catch{return'"Kannada Sangam MN", "Noto Sans Kannada"'}}function Rc(i,t,e,n,s,r){let o=n;for(i.font=`${e.weight} ${o}px ${e.family}`;o>r&&i.measureText(t).width>s;)o-=2,i.font=`${e.weight} ${o}px ${e.family}`;return o}async function Ju(i,t,e,{atlas:n=4096}={}){let s=n,r=n>=4096?320:256,o=r/4,a=await m_(),l=Math.floor(s/r),c=Math.floor(s/o),f=l*c,h=i.slice().sort((T,D)=>(D.kind==="metro")-(T.kind==="metro")||(D.kind==="building")-(T.kind==="building")||T.seed-D.seed).slice(0,f),u=document.createElement("canvas");u.width=s;let d=Math.min(s,2**Math.ceil(Math.log2(Math.max(256,Math.ceil(h.length/l)*o))));u.height=d;let p=u.getContext("2d");p.fillStyle="#777",p.fillRect(0,0,s,d),p.textAlign="center",p.textBaseline="middle";let b=[],g=[],m=[];h.forEach((T,D)=>{let _=D%l,v=Math.floor(D/l),w=_*r,A=v*o,P=(p_.find(([ot])=>ot.test(T.kind))||[null,"other"])[1],U=d_[P],[B,N]=U[Math.floor(ye(T.seed,3,1)*U.length)],F=T.width/T.height,O=Math.min(r,o*F),L=O/F,G=2;p.save(),p.beginPath(),p.rect(w,A,r,o),p.clip(),p.fillStyle=B,p.fillRect(w,A,r,o),p.strokeStyle=N,p.globalAlpha=.55,p.lineWidth=2,p.strokeRect(w+G+2,A+G+2,O-2*G-4,L-2*G-4),p.globalAlpha=1,p.fillStyle=N;let H=w+O/2,nt=O-26,rt={weight:ye(T.seed,4,1)<.5?"700":"800",family:ye(T.seed,5,1)<.3?"Georgia, serif":'system-ui, "Helvetica Neue", Arial, sans-serif'};if(T.kn){let ot=Rc(p,T.kn,{weight:"700",family:a},L*.4,nt,12);p.fillText(T.kn,H,A+L*.31+ot*.04,nt),Rc(p,T.name,rt,L*.34,nt,11),p.fillText(T.name,H,A+L*.72,nt)}else Rc(p,T.name,rt,L*.52,nt,12),p.fillText(T.name,H,A+L*.53,nt);p.restore();let wt=T.width/2,Rt=T.nz,xt=-T.nx,J=w/s,k=(w+O)/s,$=1-(A+L)/d,gt=1-A/d,Y=T.y-T.height/2,Mt=T.y+T.height/2,Ct=[T.x-Rt*wt,T.z-xt*wt],bt=[T.x+Rt*wt,T.z+xt*wt],Vt=[[Ct[0],Y,Ct[1],J,$],[bt[0],Y,bt[1],k,$],[bt[0],Mt,bt[1],k,gt],[Ct[0],Mt,Ct[1],J,gt]];for(let ot of[0,1,2,0,2,3]){let yt=Vt[ot];b.push(yt[0],yt[1],yt[2]),g.push(yt[3],yt[4]),m.push(T.nx,0,T.nz)}});let x=new lr(u);x.colorSpace=nn,x.anisotropy=Math.min(8,e.capabilities.getMaxAnisotropy()),x.minFilter=Kn;let M=new Me;M.setAttribute("position",new ee(b,3)),M.setAttribute("normal",new ee(m,3)),M.setAttribute("uv",new ee(g,2));let S=Tn(new Ke({map:x,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),{key:"sign",sqrtColor:!1,fragmentColor:"gEmit += diffuseColor.rgb * (0.06 + 1.25 * uNight);"}),E=new le(M,S);return E.receiveShadow=!0,E.name="signboards",t.add(E),{mesh:E,count:h.length}}var Ja=class{constructor(t,e,n){this.root=document.createElement("div"),this.root.className="labels",t.append(this.root),this.items=[];let s=(a,l,c,f,h,u=0,d="road")=>{let p=document.createElement("div");if(p.className=`label ${d}`,l){let g=document.createElement("span");g.className="kn",g.textContent=l,p.append(g)}let b=document.createElement("span");b.textContent=a,p.append(b),this.root.append(p),this.items.push({el:p,point:new V(c,n.at(c,f)+u,f),rank:h,width:0,height:0,shown:!1})},r=new Set;for(let a of e.labels.roads){if(r.has(a.n))continue;r.add(a.n);let l=a.n.replace("Chinmaya Mission Hospital Road","CMH Road");s(l,a.kn,a.x,a.z,a.c<=2?1:a.c===3?2:4,0,"road")}for(let a of e.labels.areas){if(r.has(a.n)||a.a<1500)continue;r.add(a.n);let l=a.n.split(" - ")[0];s(l,l===a.n?a.kn:null,a.x,a.z,a.t==="park"?2:3,0,a.t==="park"||a.t==="garden"?"park":"place")}let o=e.anchors;s("Indiranagar Metro","\u0C87\u0C82\u0CA6\u0CBF\u0CB0\u0CBE\u0CA8\u0C97\u0CB0 \u0CAE\u0CC6\u0C9F\u0CCD\u0CB0\u0CCB",o["Indiranagar Metro"][0],o["Indiranagar Metro"][1],0,22,"landmark"),s("Toit",null,o.Toit[0],o.Toit[1],0,12,"landmark"),this.items.sort((a,l)=>a.rank-l.rank),this.visible=!0,this.v=new V}setVisible(t){this.visible=t,this.root.hidden=!t}update(t,e,n,s){if(!this.visible)return;let r=[],o=s>.75?1:s>.4?2:s>.16?3:4;for(let a of this.items){let l=a.rank<=o;if(l&&(this.v.copy(a.point).project(t),l=this.v.z<1&&Math.abs(this.v.x)<1.05&&Math.abs(this.v.y)<1.05,l)){let c=(this.v.x*.5+.5)*e,f=(-this.v.y*.5+.5)*n;a.width||(a.width=a.el.offsetWidth||120,a.height=a.el.offsetHeight||30);let h=[c-a.width/2-8,f-a.height/2-5,c+a.width/2+8,f+a.height/2+5];l=!r.some(u=>h[0]<u[2]&&h[2]>u[0]&&h[1]<u[3]&&h[3]>u[1]),l&&(r.push(h),a.el.style.transform=`translate(${c.toFixed(1)}px, ${f.toFixed(1)}px) translate(-50%, -50%)`)}l!==a.shown&&(a.shown=l,a.el.classList.toggle("on",l))}}};var g_=12.97865,x_=77.64014,__=5.5,Ku=[0,31,59,90,120,151,181,212,243,273,304,334,365];function Pc(i,t){let e=2*Math.PI/365*(i-1+(t-12)/24),n=229.18*(75e-6+.001868*Math.cos(e)-.032077*Math.sin(e)-.014615*Math.cos(2*e)-.040849*Math.sin(2*e)),s=.006918-.399912*Math.cos(e)+.070257*Math.sin(e)-.006758*Math.cos(2*e)+907e-6*Math.sin(2*e)-.002697*Math.cos(3*e)+.00148*Math.sin(3*e),o=((t*60+n+4*x_-60*__)/4-180)*Math.PI/180,a=g_*Math.PI/180,l=ne(Math.sin(a)*Math.sin(s)+Math.cos(a)*Math.cos(s)*Math.cos(o),-1,1),c=Math.acos(l),f=Math.acos(ne((Math.sin(s)-Math.sin(a)*l)/(Math.cos(a)*Math.sin(c)||1e-6),-1,1));return o>0&&(f=2*Math.PI-f),{azimuth:f,elevation:Math.PI/2-c}}function Ic(i){let t=(i%12+12)%12,e=Math.floor(t),n=t-e;return Jt(Ku[e],Ku[e+1],n)+1}var gi=(i,t,e,n)=>i.setRGB(Jt(t[0],e[0],n),Jt(t[1],e[1],n),Jt(t[2],e[2],n)),Ka=class{constructor(t){this.sun=new vr(16777215,3),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(4096,4096),this.sun.shadow.bias=-12e-5,this.fill=new xr(16777215,16777215,1),t.add(this.sun,this.sun.target,this.fill),this.direction=new V(0,1,0),this.background=new Bt,this.backgroundLow=new Bt,this.horizon=new Bt,this.zenith=new Bt,this.exposure=1,this.hours=15.5,this.month=10.3,this.update()}set(t,e){this.hours=t,this.month=e,this.update()}update(){let{azimuth:t,elevation:e}=Pc(Ic(this.month),this.hours),n=Math.sin(e),s=Nr(-.06,.1,n),r=Nr(.03,.55,n),o=1-Nr(-.1,.14,n),a=1-Nr(-.2,-.04,n),l=ne(1-Math.abs(n-.02)/.2,0,1);this.elevation=e,this.azimuth=t,this.night=o;let c=new V(Math.sin(t)*Math.cos(e),Math.sin(e),-Math.cos(t)*Math.cos(e)),f=new V(-.42,.78,.46).normalize(),h=c.clone();h.y=Math.max(h.y,.2),h.normalize(),this.direction.copy(h).lerp(f,a).normalize();let u=gi(new Bt,[1,.5,.24],[1,.905,.76],Math.pow(r,.6)),d=new Bt(.42,.55,.9);this.sun.color.copy(u).lerp(d,a),this.sun.intensity=Jt(3.3*s*(.5+.5*Math.pow(r,.5)),.4,a);let p=[.56,.7,1],b=[.62,.5,.62],g=[.07,.1,.21],m=[.56,.47,.36],x=[.36,.26,.22],M=[.035,.04,.065],S=new Bt,E=new Bt;gi(S,b,p,r),gi(E,x,m,r),S.lerp(new Bt(...g),a),E.lerp(new Bt(...M),a),this.fill.color.copy(S),this.fill.groundColor.copy(E),this.fill.intensity=Jt(Jt(1.25,1.3,r),.9,a),gi(ke.uSkyZenith.value,[.2,.22,.42],[.2,.42,.86],r).lerp(new Bt(.012,.02,.05),a),gi(ke.uSkyHorizon.value,[1,.56,.3],[.78,.86,.95],r).lerp(new Bt(.05,.06,.11),a),ke.uSunDir.value.copy(this.direction),ke.uSunColor.value.copy(this.sun.color).multiplyScalar(this.sun.intensity/3.3),ke.uNight.value=o,ke.uDusk.value=l,ke.uMonth.value=(this.month%12+12)%12,gi(this.horizon,[.9,.5,.3],[.6,.69,.8],r).lerp(new Bt(.028,.036,.066),a),gi(this.zenith,[.2,.23,.42],[.15,.31,.62],r).lerp(new Bt(.006,.01,.026),a),gi(this.background,[.5,.42,.46],[.74,.8,.84],r).lerp(new Bt(.035,.045,.075),a),gi(this.backgroundLow,[.3,.25,.27],[.5,.55,.58],r).lerp(new Bt(.012,.016,.03),a),this.exposure=Jt(Jt(1.72,1.2,Math.pow(r,.7)),1.4,a)}fitShadow(t,e=70){let n=this.direction,s=new V(0,1,0).cross(n).normalize(),r=new V().crossVectors(n,s),o=1/0,a=-1/0,l=1/0,c=-1/0;for(let x of t){let M=x.dot(s),S=x.dot(r);o=Math.min(o,M),a=Math.max(a,M),l=Math.min(l,S),c=Math.max(c,S)}let f=Math.max(a-o,c-l)/2+e;f=ne(f,60,1180),f=Math.pow(1.2,Math.ceil(Math.log(f)/Math.log(1.2)));let h=this.sun.shadow.mapSize.x,u=2*f/h,d=Math.round((o+a)/2/u)*u,p=Math.round((l+c)/2/u)*u,b=new V().addScaledVector(s,d).addScaledVector(r,p),g=t.reduce((x,M)=>x+M.dot(n),0)/t.length;b.addScaledVector(n,g);let m=this.sun.shadow.camera;this.sun.target.position.copy(b),this.sun.position.copy(b).addScaledVector(n,1300),this.sun.target.updateMatrixWorld(),m.left=-f,m.right=f,m.top=f,m.bottom=-f,m.near=50,m.far=2600,m.updateProjectionMatrix(),this.sun.shadow.normalBias=ne(u*1.7,.03,1.2),this.shadowTexel=u}};var v_=new Set(["primary","secondary","tertiary"]),ja=["#e6dcc4","#efebe0","#c9c7bd","#d9c7a8","#a9573f","#9a958a","#ead79c","#e3b9a6","#cfd8d2","#d8b88a"],ju=["#1d1d20","#5a2320","#1f3b2c","#1f2f4a","#4a3423","#2b2b2e","#6b6b6e"];function Qu(i){let t=i.roads.nodes,e=i.meta.frame,n=new Map;for(let l of i.roads.ways)l.nd.forEach((c,f)=>n.set(c,(n.get(c)||0)+(f===0||f===l.nd.length-1?1:2)));let s=i.roads.ways.map(l=>{let c=l.nd.map(h=>t[h]),f=[0];for(let h=1;h<c.length;h++)f.push(f[h-1]+Math.hypot(c[h][0]-c[h-1][0],c[h][1]-c[h-1][1]));return{...l,pts:c,acc:f,length:f[f.length-1],major:v_.has(l.cls),junctions:l.nd.map((h,u)=>n.get(h)>=3?f[u]:-1).filter(h=>h>=0)}});return{ways:s,nodes:t,use:n,at:(l,c)=>{c=ne(c,0,l.length);let f=1;for(;f<l.acc.length-1&&l.acc[f]<c;)f++;let h=l.pts[f-1],u=l.pts[f],d=l.acc[f]-l.acc[f-1]||1,p=(c-l.acc[f-1])/d,b=(u[0]-h[0])/d,g=(u[1]-h[1])/d;return{x:Jt(h[0],u[0],p),z:Jt(h[1],u[1],p),tx:b,tz:g}},inside:(l,c)=>ln(e,l,c),nearestRoad:(l,c,f=!1)=>{let h=null,u=1/0;for(let d of s)if(!(f&&!d.major))for(let p=1;p<d.pts.length;p++){let b=d.pts[p-1],g=d.pts[p],m=g[0]-b[0],x=g[1]-b[1],M=m*m+x*x||1,S=ne(((l-b[0])*m+(c-b[1])*x)/M,0,1),E=b[0]+m*S,T=b[1]+x*S,D=Math.hypot(l-E,c-T);if(D<u){u=D;let _=Math.sqrt(M);h={way:d,x:E,z:T,tx:m/_,tz:x/_,d:D}}}return h}}}function tf(i,t,e,n){let s=new De(Oi),r=new De(Oi),o=lt("#e9e6da"),a=lt("#dcb84a"),l=(v,w,A=.035)=>t.at(v,w)+A,c={dashes:0,crossings:0,lamps:0,walls:0,gates:0},f=(v,w,A,P,U,B)=>{let N=Math.hypot(A-v,P-w)||1,F=-(P-w)/N*U,O=(A-v)/N*U,L=[v-F,l(v-F,w-O),w-O],G=[v+F,l(v+F,w+O),w+O],H=[A+F,l(A+F,P+O),P+O],nt=[A-F,l(A-F,P-O),P-O];s.quad(L,G,H,nt,[0,1,0],B)};for(let v of n.ways){if(v.cls==="service"||v.cls==="living_street"||v.length<14)continue;let w=P=>v.junctions.some(U=>Math.abs(U-P)<(v.major?11:7)),A=[];if(v.ow){let P=v.ln||(v.w>7.5?3:2);for(let U=1;U<P;U++)A.push([-v.w/2+v.w*U/P,!0,o]);v.major&&(A.push([-v.w/2+.28,!1,o]),A.push([v.w/2-.28,!1,a]))}else(v.cls!=="residential"||v.w>=6)&&A.push([0,!0,o]);for(let[P,U,B]of A){let N=U?3:5,F=U?4.5:0;for(let O=2;O+N<v.length-2;O+=N+F){if(w(O)||w(O+N))continue;let L=n.at(v,O),G=n.at(v,O+N),H=L.x-L.tz*P,nt=L.z+L.tx*P,rt=G.x-G.tz*P,wt=G.z+G.tx*P;!n.inside(H,nt)||!n.inside(rt,wt)||(f(H,nt,rt,wt,U?.07:.06,U&&v.cls==="residential"?Le(B,.8):B),c.dashes++)}}}let h=new Map;for(let v of n.ways)v.nd.forEach((w,A)=>{h.has(w)||h.set(w,[]),h.get(w).push([v,A])});for(let[v,w,A,P]of i.furniture.crossings||[]){let U=h.get(A);if(!(!U||!P))for(let[B,N]of U){let F=B.pts[Math.max(0,N-1)],O=B.pts[Math.min(B.pts.length-1,N+1)],L=Math.hypot(O[0]-F[0],O[1]-F[1])||1,G=(O[0]-F[0])/L,H=(O[1]-F[1])/L,nt=Math.floor((B.w-.6)/1);for(let rt=0;rt<nt;rt++){let wt=-((nt-1)/2)+rt,Rt=v-H*wt,xt=w+G*wt;f(Rt-G*1.6,xt-H*1.6,Rt+G*1.6,xt+H*1.6,.26,o)}c.crossings++}}let u=[],d=lt("#6f7377"),p=lt("#3d4043");for(let[v,w,A,P]of i.furniture.lamps||[]){if(P)continue;let U=n.nearestRoad(v,w);if(!U)continue;let B=U.way.major,N=Math.max(U.d,.01),F=U.d>.4?(U.x-v)/N:-U.tz,O=U.d>.4?(U.z-w)/N:U.tx,L=B?8.6:6.3,G=B?1.9:1,H=t.at(v,w),nt=ye(Math.round(v*10)+5e3,Math.round(w*10)+5e3,3),rt=A||(B?nt<.7?2:1:nt<.55?1:2),wt=rt===1?lt("#ffb45e"):lt("#e6efff");r.cylinder(v,H,w,.09,.06,L,6,d,{cap:!1});let Rt=Math.atan2(O,F);r.box(v+F*G/2,H+L-.05,w+O*G/2,G,.07,.07,Rt,d);let xt=v+F*(G+.25),J=w+O*(G+.25);r.box(xt,H+L-.14,J,.7,.12,.28,Rt,p,{bottom:!0});let k=Math.cos(Rt),$=Math.sin(Rt),gt=(Y,Mt)=>[xt+Y*k-Mt*$,H+L-.15,J+Y*$+Mt*k];r.quad(gt(-.3,-.1),gt(.3,-.1),gt(.3,.1),gt(-.3,.1),[0,-1,0],wt,{aGlow:[7]}),u.push([xt+F*1.2,J+O*1.2,B?10.5:7.5,wt,rt===1?.8:.42]),c.lamps++}for(let[v,w]of i.furniture.signals||[]){let A=n.nearestRoad(v,w,!0)||n.nearestRoad(v,w);if(!A)continue;let P=A.way.w/2+.6,U=v-A.tz*P,B=w+A.tx*P,N=t.at(U,B),F=Math.atan2(A.tx,-A.tz)+Math.PI;r.cylinder(U,N,B,.1,.08,5.6,6,p,{cap:!1}),r.box(U+A.tz*1.6,N+5.45,B-A.tx*1.6,3.2,.09,.09,F,p);let O=U+A.tz*3,L=B-A.tx*3;r.box(O,N+4.5,L,.34,1,.3,Math.atan2(A.tz,A.tx),lt("#1b1c1e"),{bottom:!0});let G=ye(Math.round(v)+900,Math.round(w)+900,1)<.5?0:2,H=["#ff3b2e","#ffc23a","#3fe07a"];for(let nt=0;nt<3;nt++)for(let rt of[-1,1]){let wt=A.tx*.16*rt,Rt=A.tz*.16*rt;r.box(O+wt,N+5.22-nt*.3,L+Rt,.2,.2,.04,Math.atan2(A.tz,A.tx)+Math.PI/2,lt(nt===G?H[nt]:"#2a2a2c"),{extra:{aGlow:[nt===G?104:0]},bottom:!0})}}for(let v of i.furniture.bus_stops||[]){let w=n.nearestRoad(v.x,v.z);if(!w)continue;let A=Math.max(w.d,.01),P=w.d>.5?(v.x-w.x)/A:-w.tz,U=w.d>.5?(v.z-w.z)/A:w.tx,B=w.way.w/2+1.5,N=w.x+P*B,F=w.z+U*B,O=t.at(N,F)+.15,L=Math.atan2(w.tz,w.tx),G=lt("#8d9499");if(v.shelter){r.box(N,O+2.55,F,6.2,.12,1.9,L,lt("#d8dadb"),{bottom:!0});for(let rt of[-2.8,2.8])for(let wt of[-.7,.7])r.box(N+w.tx*rt+P*wt,O,F+w.tz*rt+U*wt,.09,2.55,.09,L,G);r.box(N+P*.75,O+.5,F+U*.75,5.6,1.5,.06,L,lt("#2f6f9f"),{extra:{aGlow:[.9]},bottom:!0}),r.box(N+P*.25,O+.42,F+U*.25,4.2,.07,.42,L,G,{bottom:!0})}let H=N+w.tx*3.6,nt=F+w.tz*3.6;r.cylinder(H,O,nt,.05,.05,2.9,6,G,{cap:!1}),r.box(H,O+2.35,nt,.62,.62,.05,L,lt("#1f4f9c"),{bottom:!0})}for(let[v,w]of i.furniture.benches||[]){let A=n.nearestRoad(v,w),P=A?Math.atan2(A.tz,A.tx):0,U=t.at(v,w)+.02;r.box(v,U+.36,w,1.6,.07,.46,P,lt("#7a5a3a"),{bottom:!0});for(let B of[-.65,.65])r.box(v+Math.cos(P)*B,U,w+Math.sin(P)*B,.08,.38,.4,P,lt("#4b4d50"))}for(let[v,w]of i.furniture.bins||[])r.cylinder(v,t.at(v,w),w,.26,.3,.85,8,lt("#2f7a4a"));for(let[v,w]of i.furniture.poles||[]){let A=n.nearestRoad(v,w),P=A?Math.atan2(A.tz,A.tx):0,U=t.at(v,w);r.cylinder(v,U,w,.13,.09,8.4,6,lt("#8b8b86"),{cap:!1}),r.box(v,U+7.6,w,.1,.1,1.9,P,lt("#77776f")),r.box(v,U+6.9,w,.1,.1,1.4,P,lt("#77776f"))}for(let[v,w]of i.furniture.transformers||[]){let A=n.nearestRoad(v,w),P=A?Math.atan2(A.tz,A.tx):0,U=t.at(v,w),B=Math.cos(P),N=Math.sin(P);for(let F of[-.9,.9])r.cylinder(v+B*F,U,w+N*F,.12,.1,6.4,6,lt("#8b8b86"),{cap:!1});r.box(v,U+2.5,w,2,.12,.5,P,lt("#6f6f69"),{bottom:!0}),r.box(v,U+2.62,w,1.25,1.35,.85,P,lt("#9ea3a2"),{bottom:!0}),r.box(v,U+5.9,w,2.3,.1,.1,P,lt("#6f6f69"))}for(let[v,w]of i.furniture.flagpoles||[]){let A=t.at(v,w);r.cylinder(v,A,w,.06,.04,10.5,6,lt("#d9dadb"),{cap:!1}),r.box(v+.75,A+9.9,w,1.5,.5,.03,0,lt("#f2c61f"),{bottom:!0}),r.box(v+.75,A+9.4,w,1.5,.5,.03,0,lt("#d5261e"),{bottom:!0})}let b=(v,w,A,P,U)=>{for(let B=0;B+3<v.length;B+=2){let N=v[B],F=v[B+1],O=v[B+2],L=v[B+3],G=Math.hypot(O-N,L-F);if(G<.15)continue;let H=(L-F)/G,nt=-(O-N)/G,rt=H*A/2,wt=nt*A/2,Rt=t.at(N,F)-.1,xt=t.at(O,L)-.1,J=Math.max(Rt,xt)+w+.1;r.quad([N+rt,Rt,F+wt],[N+rt,J,F+wt],[O+rt,J,L+wt],[O+rt,xt,L+wt],[H,0,nt],P),r.quad([O-rt,xt,L-wt],[O-rt,J,L-wt],[N-rt,J,F-wt],[N-rt,Rt,F-wt],[-H,0,-nt],P),r.quad([N-rt,J,F-wt],[O-rt,J,L-wt],[O+rt,J,L+wt],[N+rt,J,F+wt],[0,1,0],U),c.walls++}};for(let v of i.plot_walls||[]){let w=ye(v.s,4,21),A=lt(ja[Math.floor(ye(v.s,5,21)*ja.length)]);v.k===1?b(v.pts,1.35+w*.5,.2,A,Le(A,1.12)):b(v.pts,1.5+w*.35,.16,Le(A,.94),Le(A,1.05))}for(let v of i.barriers||[])v.k==="wall"?b(v.pts,2.1,.24,lt("#cfc8b6"),lt("#ddd7c6")):b(v.pts,1.7,.05,lt("#55595c"),lt("#55595c"));for(let[v,w,A,P,U]of i.gates||[]){let B=Math.hypot(A-v,P-w);if(B<1.5)continue;let N=Math.atan2(P-w,A-v),F=lt(ja[Math.floor(ye(U,5,21)*ja.length)]),O=lt(ju[Math.floor(ye(U,6,21)*ju.length)]),L=Math.min(t.at(v,w),t.at(A,P));for(let[G,H]of[[v,w],[A,P]])r.box(G,L-.1,H,.42,2.15,.42,N,F,{top:Le(F,1.15)}),ye(U,8,21)<.5&&r.cylinder(G,L+2.05,H,.14,.14,.24,6,lt("#fff1cf"),{extra:{aGlow:[3.2]}});r.box((v+A)/2,L+.12,(w+P)/2,B-.44,1.5,.06,N,O,{bottom:!0}),c.gates++}let g=Bi({key:"paint"});g.polygonOffset=!0,g.polygonOffsetFactor=-2,g.polygonOffsetUnits=-4;let m=new le(s.geometry(),g);m.receiveShadow=!0,m.name="road-paint";let x=new le(r.geometry(),Bi());x.castShadow=!0,x.receiveShadow=!0,x.name="street-furniture",e.add(m,x);let M=[],S=[],E=[];for(let[v,w,A,P,U]of u){let B=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([N,F])=>[v+N*A,t.at(v+N*A,w+F*A)+.09,w+F*A,N,F]);for(let N of[0,3,2,0,2,1]){let F=B[N];M.push(F[0],F[1],F[2]),S.push(F[3],F[4]),E.push(P[0]*U,P[1]*U,P[2]*U)}}let T=new Me;T.setAttribute("position",new ee(M,3)),T.setAttribute("uv",new ee(S,2)),T.setAttribute("color",new ee(E,3));let D=new He({transparent:!0,blending:br,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-6,uniforms:{uNight:ke.uNight},vertexShader:"attribute vec3 color; varying vec2 vUv; varying vec3 vTone; void main() { vUv = uv; vTone = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`
      varying vec2 vUv; varying vec3 vTone; uniform float uNight;
      void main() {
        float d = dot(vUv, vUv);
        float a = exp(-d * 4.2) * (1.0 - smoothstep(0.7, 1.0, d));
        gl_FragColor = vec4(vTone * a * uNight * 0.62, 1.0);
      }`}),_=new le(T,D);return _.name="lamp-pools",_.renderOrder=5,e.add(_),{paintMesh:m,streetMesh:x,poolMesh:_,stats:c}}var Or={aGlow:1,aPaint:1},Dc={primary:5,secondary:4,tertiary:3,residential:1,unclassified:1,living_street:.35,service:.12},ef={primary:10.5,secondary:9,tertiary:8,residential:5.6,unclassified:5.6,living_street:3.6,service:3.2},Lc=["#f2f2ee","#f2f2ee","#e9e9e4","#c9ccd0","#c9ccd0","#8f9498","#3a3d42","#1f2023","#9c2a25","#7a1f1c","#2d4f7c","#5a6f8f","#b8a98a","#d9d3c2"],nf=["#1f2023","#9c2a25","#2d4f7c","#e9e9e4","#c9682c","#3f7a52","#6b6f73","#d8b23a","#7a3f8f"],y_=["#e9e4d8","#d24a3a","#3a78c2","#f0c23c","#3f9a6c","#e07aa0","#f08a3c","#7b4bb0","#2f3340","#9fc2d8","#c9b28a","#ffffff","#b33a5a","#4aa3a0"],b_=["#2f66b3","#2f66b3","#3d8a5a","#c2362e","#e6e7e4"];function M_(){return Tn(new Ke({vertexColors:!0}),{key:"vehicle",vertexPars:"attribute float aGlow; attribute float aPaint; attribute vec3 aBody; varying float vGlow;",vertexMain:"vGlow = aGlow; vColor.rgb = mix(vColor.rgb, aBody, aPaint);",fragmentPars:"varying float vGlow;",fragmentColor:`
      float glowDay = max(vGlow - 100.0, 0.0);
      float glowNight = vGlow > 100.0 ? 0.0 : vGlow;
      gEmit += diffuseColor.rgb * (glowNight * uNight + glowDay);
      // a little sky on the paintwork and glass
      gEmit += skyColor(reflect(-wV, wN)) * 0.05;
    `})}var ts={aPaint:[1]},Us=lt("#1c252c"),S_=lt("#17181a"),w_=lt("#b9bdc0"),es=lt("#ffffff"),ti=i=>({aGlow:[i]});function Qa(i,t,e,n){for(let[s,r]of t)i.barrel(s,e,r,e,n,Math.PI/2,8,S_,{end:lt("#55585c")})}function Nc(i){let t=new De(Or),[e,n,s,r,o,a]={hatch:[3.75,1.62,.62,.62,-.35,.92],sedan:[4.35,1.7,.6,.58,-.22,.6],suv:[4.5,1.84,.78,.7,-.3,.95]}[i],l=.3;t.box(0,l,0,e,s,n,0,es,{extra:ts,bottom:!0});let c=-e/2*a,f=e/2*.36-o*0,h=l+s,u=h+r,d=n/2-.08,p=d-.14,b=[f,h,d],g=[f,h,-d],m=[c,h,d],x=[c,h,-d],M=[f-.55,u,p],S=[f-.55,u,-p],E=[c+.3,u,p],T=[c+.3,u,-p];t.face(m,b,M,E,Us),t.face(g,x,T,S,Us),t.face(b,g,S,M,Us),t.face(x,m,E,T,Us),t.face(E,M,S,T,es,ts),Qa(t,[[e*.31,n/2-.1],[e*.31,-n/2+.1],[-e*.31,n/2-.1],[-e*.31,-n/2+.1]],.31,.22);for(let D of[-n/2+.3,n/2-.3])t.box(e/2+.005,l+s-.26,D,.03,.14,.34,0,lt("#fff3d0"),{extra:ti(9)}),t.box(-e/2-.005,l+s-.24,D,.03,.13,.32,0,lt("#ff2a1c"),{extra:ti(4)});return t.geometry()}function T_(){let i=new De(Or),t=lt("#2f7d3f"),e=lt("#f2c21a"),n=lt("#1b1c1e");i.box(-.25,.28,0,1.9,.62,1.28,0,t,{bottom:!0}),i.box(.95,.28,0,.6,.5,.82,0,t,{bottom:!0}),i.box(-.3,.9,0,1.7,.1,1.26,0,n);for(let[s,r]of[[.5,.58],[.5,-.58],[-1.1,.58],[-1.1,-.58]])i.box(s,.9,r,.07,.72,.07,0,n);i.box(.56,.95,0,.05,.62,1.08,0,Us),i.box(-.3,1.6,0,1.95,.12,1.34,0,e,{bottom:!0}),i.box(-1.18,.95,0,.06,.66,1.22,0,e),Qa(i,[[1.05,0],[-.82,.58],[-.82,-.58]],.22,.14),i.box(1.26,.56,0,.03,.12,.18,0,lt("#fff3d0"),{extra:ti(8)});for(let s of[-.5,.5])i.box(-1.22,.5,s,.03,.1,.14,0,lt("#ff2a1c"),{extra:ti(4)});return i.geometry()}function A_(){let i=new De(Or),t=11.4,e=2.5;i.box(0,.42,0,t,.95,e,0,es,{extra:ts,bottom:!0}),i.box(0,1.37,0,t-.05,1,e-.04,0,Us,{extra:ti(1.3)}),i.box(0,2.37,0,t,.42,e,0,es,{extra:ts}),i.box(0,2.79,0,t-1.2,.1,e-.5,0,lt("#d8dadb"));for(let n=-4;n<=4;n++)for(let s of[-e/2-.005,e/2+.005])i.box(n*1.2,1.37,s,.09,1,.02,0,es,{extra:ts});i.box(t/2+.01,2.42,0,.03,.26,1.6,0,lt("#ffb03a"),{extra:ti(103)}),Qa(i,[[t*.32,e/2-.12],[t*.32,-e/2+.12],[-t*.3,e/2-.12],[-t*.3,-e/2+.12]],.48,.3);for(let n of[-e/2+.4,e/2-.4])i.box(t/2+.01,.75,n,.03,.18,.4,0,lt("#fff3d0"),{extra:ti(9)}),i.box(-t/2-.01,.85,n,.03,.2,.3,0,lt("#ff2a1c"),{extra:ti(4)});return i.geometry()}function sf(i){let t=new De(Or);if(Qa(t,[[.62,0],[-.62,0]],.27,.11),t.box(0,.36,0,1.1,.34,.34,0,es,{extra:ts,bottom:!0}),t.box(-.25,.7,0,.72,.12,.3,0,lt("#222326")),t.box(.6,.5,0,.09,.62,.1,0,w_),t.box(.6,1.06,0,.07,.07,.62,0,lt("#222326")),t.box(.72,.86,0,.03,.12,.14,0,lt("#fff3d0"),{extra:ti(8)}),t.box(-.84,.66,0,.03,.08,.12,0,lt("#ff2a1c"),{extra:ti(4)}),i){let e=lt("#9a6b4a");t.box(-.05,.56,.17,.4,.42,.14,0,lt("#2b2f3a")),t.box(-.05,.56,-.17,.4,.42,.14,0,lt("#2b2f3a")),t.box(-.16,.82,0,.3,.6,.42,0,lt("#cfd6dc")),t.box(.16,1.14,.21,.5,.09,.09,0,e),t.box(.16,1.14,-.21,.5,.09,.09,0,e),t.cylinder(-.12,1.43,0,.15,.13,.24,8,lt("#26282c"))}return t.geometry()}function E_(){let i=new De(Or);return i.box(0,0,.09,.16,.8,.14,0,lt("#30333c")),i.box(0,0,-.09,.16,.8,.14,0,lt("#30333c")),i.box(0,.78,0,.24,.62,.42,0,es,{extra:ts}),i.cylinder(0,1.42,0,.11,.11,.2,7,lt("#9a6b4a")),i.cylinder(0,1.6,0,.12,.09,.07,7,lt("#1d1a18")),i.geometry()}function C_(i,t){let e=[],n=new Map,s=r=>ln(t,r[0],r[1]);for(let r of i.ways){let o=0;for(let a=1;a<r.nd.length;a++){if(!(a===r.nd.length-1||i.use.get(r.nd[a])>=3))continue;let c=r.pts.slice(o,a+1);if(c.some(s)){let f=[0];for(let u=1;u<c.length;u++)f.push(f[u-1]+Math.hypot(c[u][0]-c[u-1][0],c[u][1]-c[u-1][1]));let h={id:e.length,way:r,pts:c,acc:f,length:f[f.length-1],from:r.nd[o],to:r.nd[a],oneway:!!r.ow,w:r.w,cls:r.cls};if(h.length>.5){e.push(h);let u=(d,p)=>{n.has(d)||n.set(d,[]),n.get(d).push({link:h,dir:p})};u(h.from,1),h.oneway||u(h.to,-1)}}o=a}}return{links:e,out:n}}function Qi(i,t,e,n,s){let r=t>0?ne(e,0,i.length):ne(i.length-e,0,i.length),o=i.acc,a=1;for(;a<o.length-1&&o[a]<r;)a++;let l=i.pts[a-1],c=i.pts[a],f=o[a]-o[a-1]||1,h=(r-o[a-1])/f,u=(c[0]-l[0])/f*t,d=(c[1]-l[1])/f*t;return s.x=Jt(l[0],c[0],h)+d*n,s.z=Jt(l[1],c[1],h)-u*n,s.tx=u,s.tz=d,s}function rf(i,t,e,n,{moving:s=330,parked:r=760,people:o=420}={}){let a=i.meta.frame,l=C_(n,a),c=qa(20261109),f=M_(),h={hatch:{geometry:Nc("hatch"),length:3.75,paint:Lc,speed:1},sedan:{geometry:Nc("sedan"),length:4.35,paint:Lc,speed:1},suv:{geometry:Nc("suv"),length:4.5,paint:Lc,speed:1},auto:{geometry:T_(),length:2.7,paint:["#2f7d3f"],speed:.82},bus:{geometry:A_(),length:11.4,paint:b_,speed:.78},bike:{geometry:sf(!0),length:1.9,paint:nf,speed:1.08},scooter:{geometry:sf(!1),length:1.9,paint:nf,speed:0},person:{geometry:E_(),length:.5,paint:y_,speed:0}},u=(k,$)=>k.oneway?-k.w/2+k.w*(.14+.72*$):k.w*(.13+.22*$),d=k=>{let $=c();return(k==="primary"||k==="secondary"||k==="tertiary")&&$<.045?"bus":$<.44?"bike":$<.6?"auto":$<.76?"hatch":$<.9?"sedan":"suv"},p=l.links.map(k=>k.length*(Dc[k.cls]||.5)),b=p.reduce((k,$)=>k+$,0),g=()=>{let k=c()*b;for(let $=0;$<p.length;$++)if(k-=p[$],k<=0)return l.links[$];return l.links[l.links.length-1]},m=[];for(let k of l.links){ln(a,k.pts[0][0],k.pts[0][1])||m.push({link:k,dir:1});let $=k.pts[k.pts.length-1];!k.oneway&&!ln(a,$[0],$[1])&&m.push({link:k,dir:-1})}let x=m.map(k=>Dc[k.link.cls]||.5),M=x.reduce((k,$)=>k+$,0),S=()=>{let k=c()*M;for(let $=0;$<m.length;$++)if(k-=x[$],k<=0)return m[$];return m[m.length-1]},E={},T={};function D(k){let $=k.dir>0?k.link.to:k.link.from,gt=(l.out.get($)||[]).filter(bt=>!(bt.link===k.link&&bt.dir===-k.dir));if(!gt.length)return(l.out.get($)||[]).find(Vt=>Vt.link===k.link&&Vt.dir===-k.dir)||null;Qi(k.link,k.dir,k.link.length,0,E);let Y=0,Mt=gt.map(bt=>{Qi(bt.link,bt.dir,.5,0,T);let Vt=Math.max(0,E.tx*T.tx+E.tz*T.tz),ot=k.kind==="bus"&&(bt.link.cls==="residential"||bt.link.cls==="service"||bt.link.cls==="living_street")?.02:1,yt=(Dc[bt.link.cls]||.5)*(.3+Vt)**2*ot;return Y+=yt,yt}),Ct=c()*Y;for(let bt=0;bt<gt.length;bt++)if(Ct-=Mt[bt],Ct<=0)return gt[bt];return gt[gt.length-1]}let _=[],v=(k,$)=>{let gt=$&&m.length?S():null,Y=gt?gt.link:g();k.link=Y,k.dir=gt?gt.dir:Y.oneway||c()<.5?1:-1,k.s=gt?0:c()*Y.length,k.laneT=k.kind==="bike"?.45+c()*.55:k.kind==="bus"?c()*.35:c()*.8,k.next=null,Qi(Y,k.dir,k.s,u(Y,k.laneT),E),k.x=E.x,k.z=E.z,k.heading=Math.atan2(E.tz,E.tx),k.speed=(ef[Y.cls]||5)*h[k.kind].speed*.7};for(let k=0;k<s;k++){let $=g(),gt={kind:d($.cls),temper:.82+c()*.36,paint:0};v(gt,!1),_.push(gt)}let w=[];for(let k of l.links)if(!(!["residential","tertiary","unclassified","living_street"].includes(k.cls)||k.length<22))for(let $ of[-1,1]){let gt=9+c()*8;for(;gt<k.length-9;){if(c()<.42){let Y=(()=>{let Ct=c();return Ct<.4?"scooter":Ct<.52?"auto":Ct<.74?"hatch":Ct<.9?"sedan":"suv"})(),Mt=Y==="scooter"?.55:1.05;if(Qi(k,1,gt,$*(k.w/2-Mt),E),ln(a,E.x,E.z)){let Ct=Math.atan2(E.tz,E.tx)+($>0?0:Math.PI)+(Y==="scooter"?(c()-.5)*1.2+Math.PI/2:(c()-.5)*.08);w.push({kind:Y,x:E.x,z:E.z,heading:Ct})}gt+=h[Y].length+.7+c()*2}else gt+=4+c()*9;if(w.length>=r)break}}let A=[],P=l.links.filter(k=>k.way.fw>0&&k.length>16);for(let k=0;k<o&&P.length;k++){let $=P[Math.floor(c()*P.length)];A.push({link:$,s:c()*$.length,dir:c()<.5?1:-1,side:c()<.5?1:-1,offset:$.w/2+.35+c()*Math.max(.2,$.way.fw-.7),speed:.9+c()*.7,phase:c()*6.28})}let U={},B={};for(let k of _)B[k.kind]=(B[k.kind]||0)+1;for(let k of w)B[k.kind]=(B[k.kind]||0)+1;B.person=A.length;let N={},F=[0,0,0];for(let k of Object.keys(h)){let $=B[k]||0;if(!$)continue;let gt=h[k].geometry,Y=new Float32Array($*3);gt.setAttribute("aBody",new Zn(Y,3));let Mt=new pi(gt,f,$);Mt.castShadow=!0,Mt.receiveShadow=!0,Mt.frustumCulled=!1,Mt.name=`traffic:${k}`,e.add(Mt),U[k]=Mt,N[k]=0;let Ct=h[k].paint;for(let bt=0;bt<$;bt++){let Vt=lt(Ct[Math.floor(c()*Ct.length)]);F[0]=Vt[0],F[1]=Vt[1],F[2]=Vt[2],Y.set(F,bt*3)}}let O=new re,L=new Fe,G=new V,H=new V(1,1,1),nt=new V(0,1,0),rt=new re().makeScale(0,0,0),wt=(k,$,gt,Y,Mt,Ct)=>{G.set(gt,Y,Mt),L.setFromAxisAngle(nt,-Ct),k.setMatrixAt($,O.compose(G,L,H))};for(let k of w)wt(U[k.kind],N[k.kind]++,k.x,t.at(k.x,k.z)+.01,k.z,k.heading);for(let k of _)k.slot=N[k.kind]++;for(let k in U)U[k].instanceMatrix.needsUpdate=!0;let Rt=new Map,xt=!0;function J(k,$){if(!xt)return;Rt.clear();for(let Y of _){let Mt=Y.link.id*2+(Y.dir>0?0:1);Rt.has(Mt)||Rt.set(Mt,[]),Rt.get(Mt).push(Y)}for(let Y of Rt.values()){Y.sort((Mt,Ct)=>Ct.s-Mt.s);for(let Mt=0;Mt<Y.length;Mt++){let Ct=Y[Mt],bt=(ef[Ct.link.cls]||5)*h[Ct.kind].speed*Ct.temper,Vt=Ct.link.length-Ct.s;Vt<12&&(bt*=.55+.45*(Vt/12));for(let ot=Mt-1;ot>=0;ot--){let yt=Y[ot];if(Math.abs(yt.laneT-Ct.laneT)>.34&&Ct.link.oneway)continue;let Et=yt.s-Ct.s-(h[yt.kind].length+h[Ct.kind].length)/2,At=2.2+Ct.speed*.9;Et<At&&(bt=Math.min(bt,yt.speed*ne(Et/At,0,1)));break}Ct.speed+=ne(bt-Ct.speed,-5.5*k,1.9*k),Ct.speed=Math.max(0,Ct.speed)}}for(let Y of _){Y.s+=Y.speed*k;let Mt=3.2+Y.speed*.42;if(Y.s+Mt>Y.link.length&&!Y.next&&(Y.next=D(Y),!Y.next)){v(Y,!0);continue}Y.s>=Y.link.length&&(Y.s-=Y.link.length,Y.link=Y.next.link,Y.dir=Y.next.dir,Y.next=null);let Ct=Y.s+Mt;Ct<=Y.link.length||!Y.next?Qi(Y.link,Y.dir,Ct,u(Y.link,Y.laneT),E):Qi(Y.next.link,Y.next.dir,Ct-Y.link.length,u(Y.next.link,Y.laneT),E);let bt=E.x-Y.x,Vt=E.z-Y.z,ot=Math.hypot(bt,Vt);if(ot>40)Y.x=E.x,Y.z=E.z;else if(ot>.001){let Et=Math.min(ot,Math.max(Y.speed,.6)*k*(ot>Mt*1.3?1.5:1));Y.x+=bt/ot*Et,Y.z+=Vt/ot*Et;let At=Math.atan2(Vt,bt)-Y.heading;At=Math.atan2(Math.sin(At),Math.cos(At)),Y.heading+=At*Math.min(1,k*6)}let yt=U[Y.kind];ln(a,Y.x,Y.z)?wt(yt,Y.slot,Y.x,t.at(Y.x,Y.z)+.01,Y.z,Y.heading):(yt.setMatrixAt(Y.slot,rt),(Math.abs(Y.x)>900||Math.abs(Y.z)>900)&&v(Y,!0))}let gt=U.person;gt&&(A.forEach((Y,Mt)=>{if(Y.s+=Y.speed*k*Y.dir,(Y.s<2||Y.s>Y.link.length-2)&&(Y.dir*=-1,Y.s=ne(Y.s,2,Y.link.length-2)),Qi(Y.link,1,Y.s,Y.side*Y.offset,E),!ln(a,E.x,E.z)){gt.setMatrixAt(Mt,rt);return}let Ct=Math.abs(Math.sin($*5.2*Y.speed+Y.phase))*.035;wt(gt,Mt,E.x,t.at(E.x,E.z)+i.meta.kerb+Ct,E.z,Math.atan2(E.tz,E.tx)+(Y.dir>0?0:Math.PI))}),gt.instanceMatrix.needsUpdate=!0);for(let Y in U)Y!=="person"&&(U[Y].instanceMatrix.needsUpdate=!0)}return J(.016,0),{update:J,meshes:U,setEnabled(k){xt=k},counts:{moving:_.length,parked:w.length,people:A.length,links:l.links.length}}}var hf={"samanea saman":["umbrella",[11,16],[6.5,10],"#4d7838",["#e9a9c0",2,5,.28]],"delonix regia":["umbrella",[8,12],[5,7.6],"#5d8f3e",["#e2432a",3,5,.85]],"peltophorum pterocarpum":["umbrella",[10,14],[4.4,6.6],"#4a7436",["#f2c230",2,4,.7]],"ficus religiosa":["umbrella",[12,17],[6,8.6],"#4f8540"],"ficus benghalensis":["umbrella",[12,17],[7.5,11],"#35602f"],"ficus racemosa":["umbrella",[9,13],[5,6.8],"#3f6e34"],"muntingia calabura":["umbrella",[4.5,7],[3,4.4],"#5f9040"],"swietenia mahagoni":["round",[10,15],[3.6,5.4],"#3f6b33"],"pongamia pinnata":["round",[7,11],[3.6,5.4],"#5c9440",["#d9c6e0",3,4,.4]],"syzygium cumini":["round",[9,14],[4,5.8],"#3a6630"],"azadirachta indica":["round",[9,13],[4,5.8],"#4f8240",["#eef0d8",2,3,.3]],"mangifera indica":["round",[8,12],[4,5.8],"#345f2c",["#c9a36a",0,2,.35]],"artocarpus heterophyllus":["round",[8,12],[3.6,5],"#2f5a2a"],"ficus benjamina":["round",[7,11],[3.6,5.4],"#35602f"],"thespesia populnea":["round",[6,9],[3,4.4],"#55883c",["#f2e07a",0,11,.14]],"simarouba glauca":["round",[7,10],[3.2,4.6],"#4a7c3a"],"annona squamosa":["round",[3.5,5.5],[1.8,2.6],"#5f8f48"],"eugenia uniflora":["round",[3,5],[1.5,2.2],"#4a7a38"],"cordia wallichii":["round",[6,9],[3,4.2],"#4f8040"],"terminalia catappa":["tier",[8,12],[4,6],"#4c8038",["#c2452c",11,1,.5]],"alstonia macrophylla":["tier",[9,14],[3,4.4],"#3f7036"],"markhamia lutea":["oval",[7,11],[2.2,3.4],"#507c38",["#f0cf3a",7,0,.45]],"michelia longifolia":["oval",[7,11],[2,3],"#4a7a3a",["#f3e3a1",4,8,.2]],"millingtonia hortensis":["oval",[12,18],[2,3],"#3f7036",["#f6f3e6",9,11,.5]],"spathodea campanulata":["oval",[10,15],[3.4,5],"#3f7236",["#e8501f",10,2,.6]],"saraca asoca":["oval",[5.5,8.5],[2.2,3.2],"#3d6a34",["#f07a28",1,3,.55]],"leucaena latisiliqua":["oval",[5,8],[2.4,3.4],"#6a9a4a"],"pterospermum acerifolium":["oval",[10,14],[3.2,4.6],"#4a7436"],"ceiba pentandra":["oval",[14,20],[4.5,6.5],"#4f8040"],"ceiba speciosa":["oval",[9,13],[3.6,5],"#4f8040",["#ee8fb0",9,11,.7]],"grevillea robusta":["cone",[12,18],[2.2,3.2],"#6b8c66",["#e8a223",2,4,.5]],"tabebuia rosea":["open",[8,12],[3,4.8],"#6a9648",["#f08fb5",0,2,.92]],"tabebuia impetiginosa":["open",[6,9],[2.5,4],"#64904a",["#d45a9c",11,1,.9]],"bauhinia racemosa":["open",[5,7.5],[2.5,3.6],"#6c9a4a",["#f1ecd2",2,4,.4]],"bauhinia purpurea":["open",[5,7.5],[2.5,3.6],"#6c9a4a",["#c66fb4",8,11,.55]],"bauhinia variegata":["open",[5,7.5],[2.5,3.6],"#6c9a4a",["#e3a1cf",0,2,.6]],"cassia javanica":["open",[7,10],[3.5,5],"#5f9244",["#f3a6bd",3,5,.8]],"plumeria rubra":["open",[3.5,5.5],[2,3],"#5f8f45",["#f7f0d0",2,9,.45]],"moringa oleifera":["open",[5,8],[1.8,2.8],"#7aa652",["#f4f1dc",1,3,.3]],"roystonea regia":["palm",[10,16],[2.5,3.1],"#4f8a3c"],"cocos nucifera":["coconut",[10,15],[2.7,3.3],"#6a9a3e"],"caryota mitis":["fishtail",[5,8],[1.9,2.6],"#3f7a36"],"pritchardia pacifica":["fishtail",[5,8],[1.8,2.4],"#4f8a3c"]},of=[["round",[6.5,11],[2.8,4.6],"#4c7c3a"],["oval",[7,11],[2.3,3.4],"#55863e"],["umbrella",[8,12],[4,6],"#487636"],["round",[5.5,9],[2.4,3.8],"#5a8a42"],["open",[5,8],[2.4,3.6],"#629245"]],R_={"samanea saman":"rain tree","delonix regia":"gulmohar","peltophorum pterocarpum":"copper pod","pongamia pinnata":"honge","azadirachta indica":"neem","mangifera indica":"mango","thespesia populnea":"portia","terminalia catappa":"Indian almond","markhamia lutea":"Nile tulip","michelia longifolia":"champak","millingtonia hortensis":"Indian cork tree","spathodea campanulata":"African tulip","saraca asoca":"ashoka","ceiba speciosa":"silk floss","grevillea robusta":"silver oak","tabebuia rosea":"pink tabebuia","tabebuia impetiginosa":"pink ip\xEA","bauhinia racemosa":"bidi-leaf bauhinia","bauhinia purpurea":"purple bauhinia","bauhinia variegata":"orchid tree","cassia javanica":"pink cassia","plumeria rubra":"frangipani","moringa oleifera":"drumstick"},P_=(i,t,e)=>(i-t+12)%12<=(e-t+12)%12;function uf(i,t){let e=(Math.floor(i)%12+12)%12;return Object.entries(hf).filter(([n,s])=>s[4]&&t[n]&&s[4][3]>=.25&&P_(e,s[4][1],s[4][2])&&(s[4][2]-s[4][1]+12)%12<9).map(([n,s])=>({name:R_[n]||n,count:t[n],color:s[4][0]})).sort((n,s)=>s.count-n.count)}var af=1;function lf(i,t,e){let n=Math.floor(i),s=Math.floor(t),r=Math.floor(e),o=i-n,a=t-s,l=e-r,c=p=>p*p*(3-2*p),f=(p,b,g)=>ye((p+4096)*73+(b+4096)*9973,g+4096,11),h=c(o),u=c(a),d=c(l);return Jt(Jt(Jt(f(n,s,r),f(n+1,s,r),h),Jt(f(n,s+1,r),f(n+1,s+1,r),h),u),Jt(Jt(f(n,s,r+1),f(n+1,s,r+1),h),Jt(f(n,s+1,r+1),f(n+1,s+1,r+1),h),u),d)}var I_=[0,1].map(i=>new pr(1,i).getAttribute("position").array);function D_(i,t){let e=r=>ye(t*31+7,r,5),n=[],s=(r,o,a,l,c=.06)=>{let f=e(40)*Math.PI*2;for(let h=0;h<r;h++){let u=f+h/r*Math.PI*2+(e(h)-.5)*.5,d=o*(.9+.2*e(h+10));n.push({c:[Math.cos(u)*d,a+(e(h+20)-.5)*c,Math.sin(u)*d],s:[l[0]*(.88+.24*e(h+30)),l[1],l[2]*(.88+.24*e(h+31))]})}};return i==="umbrella"?(n.push({c:[0,.84,0],s:[.58,.16,.58]}),s(7,.56,.76,[.46,.16,.46]),s(3,.22,.88,[.36,.1,.36],.04),{lobes:n,base:.6,trunk:.72}):i==="round"?(n.push({c:[0,.7,0],s:[.7,.28,.7]}),s(5,.46,.64,[.52,.21,.52],.16),s(3,.3,.84,[.42,.13,.42],.06),{lobes:n,base:.42,trunk:.62}):i==="oval"?(n.push({c:[.04,.44,0],s:[.72,.16,.72]}),n.push({c:[-.05,.6,.04],s:[.98,.2,.98]}),n.push({c:[.03,.78,-.03],s:[.8,.17,.8]}),n.push({c:[0,.91,0],s:[.46,.09,.46]}),{lobes:n,base:.3,trunk:.6}):i==="cone"?(n.push({c:[0,.32,0],s:[1,.13,1]}),n.push({c:[.03,.49,0],s:[.84,.15,.84]}),n.push({c:[-.02,.66,.02],s:[.62,.14,.62]}),n.push({c:[0,.82,0],s:[.4,.12,.4]}),n.push({c:[0,.94,0],s:[.2,.06,.2]}),{lobes:n,base:.22,trunk:.85}):i==="tier"?(n.push({c:[0,.5,0],s:[1,.085,1]}),n.push({c:[.03,.7,.02],s:[.78,.08,.78]}),n.push({c:[0,.89,0],s:[.5,.08,.5]}),{lobes:n,base:.42,trunk:.9}):(n.push({c:[.08,.86,.05],s:[.46,.13,.46]}),s(5,.5,.72,[.46,.16,.46],.2),{lobes:n,base:.5,trunk:.7})}function L_(i,t,e=1){let n=D_(i,t),s=I_[e],r=[],o=[],a=[],l=(d,p,b,g,m)=>{r.push(d[0],d[1],d[2]),o.push(p[0],p[1],p[2]),a.push(b,g,m)},c=Jt(n.base,1,.45);n.lobes.forEach((d,p)=>{for(let b=0;b<s.length;b+=3){let g=s[b],m=s[b+1],x=s[b+2],M=1+.42*(lf(g*2.3+p*5.1+t,m*2.3+3.3,x*2.3+p)-.5)+.2*(lf(g*5.1+p*2.7,m*5.1+t*3.1,x*5.1+9)-.5),S=[d.c[0]+g*d.s[0]*M,d.c[1]+m*d.s[1]*M,d.c[2]+x*d.s[2]*M],E=[S[0],(S[1]-c)*2.2,S[2]],T=Math.hypot(E[0],E[1],E[2])||1,D=[g*.34+E[0]/T*.66,m*.34+E[1]/T*.66,x*.34+E[2]/T*.66],_=Math.hypot(D[0],D[1],D[2])||1,v=(S[1]-n.base)/(1-n.base),w=Math.min(1,Math.hypot(S[0],S[2]));l(S,[D[0]/_,D[1]/_,D[2]/_],1,v,.35+.65*Math.max(w,v*.8))}});let f=(d,p,b,g,m=6)=>{let x=[p[0]-d[0],p[1]-d[1],p[2]-d[2]],M=Math.hypot(x[0],x[1],x[2])||1,S=Math.abs(x[1]/M)>.9?[1,0,0]:[0,1,0],E=[x[1]*S[2]-x[2]*S[1],x[2]*S[0]-x[0]*S[2],x[0]*S[1]-x[1]*S[0]],T=Math.hypot(E[0],E[1],E[2])||1,D=[E[0]/T,E[1]/T,E[2]/T],_=[(x[1]*D[2]-x[2]*D[1])/M,(x[2]*D[0]-x[0]*D[2])/M,(x[0]*D[1]-x[1]*D[0])/M],v=(w,A,P)=>{let U=P/m*Math.PI*2,B=Math.cos(U),N=Math.sin(U),F=[D[0]*B+_[0]*N,D[1]*B+_[1]*N,D[2]*B+_[2]*N];return[[w[0]+F[0]*A,w[1]+F[1]*A,w[2]+F[2]*A],F]};for(let w=0;w<m;w++){let[A,P]=v(d,b,w),[U,B]=v(d,b,w+1),[N]=v(p,g,w),[F]=v(p,g,w+1);l(A,P,0,0,1),l(U,B,0,0,1),l(N,P,0,0,1),l(U,B,0,0,1),l(F,B,0,0,1),l(N,P,0,0,1)}},h=i==="umbrella"?.075:.06;if(f([0,0,0],[0,n.trunk*.72,0],h,h*.72),f([0,n.trunk*.7,0],[0,n.trunk,0],h*.72,h*.4),i==="umbrella"||i==="round"||i==="open")for(let d of n.lobes.slice(1,5))f([0,n.trunk*.6,0],[d.c[0]*.8,d.c[1]-d.s[1]*.35,d.c[2]*.8],h*.5,h*.22,5);let u=new Me;return u.setAttribute("position",new ee(r,3)),u.setAttribute("normal",new ee(o,3)),u.setAttribute("aTree",new ee(a,3)),u.setAttribute("aFr",new ee(new Float32Array(r.length/3*2),2)),u}function N_(i,t){let e=[],n=[],s=[],r=[],o=(x,M,S,E,T,D)=>{e.push(...x),n.push(...M),s.push(S,E,T),r.push(D[0],D[1])},a=x=>ye(t*17+3,x,9),l=i==="fishtail"?.62:.8,c=i==="coconut"?.16:0,f=x=>[c*x*x,l*x,c*.4*x*x],h=i==="coconut"?.05:i==="fishtail"?.045:.062,u=7,d=6;for(let x=0;x<d;x++){let M=x/d,S=(x+1)/d,E=f(M),T=f(S),D=i==="palm"?1+.25*Math.sin(Math.PI*Math.min(1,M*1.6)):1,_=i==="palm"?1+.25*Math.sin(Math.PI*Math.min(1,S*1.6)):1,v=i==="palm"&&M>=.82?2:0;for(let w=0;w<u;w++){let A=w/u*Math.PI*2,P=(w+1)/u*Math.PI*2,U=[Math.cos(A),0,Math.sin(A)],B=[Math.cos(P),0,Math.sin(P)],N=(H,nt,rt)=>[H[0]+nt[0]*rt,H[1],H[2]+nt[2]*rt],F=N(E,U,h*D),O=N(E,B,h*D),L=N(T,U,h*_*.94),G=N(T,B,h*_*.94);o(F,U,v,0,1,[0,0]),o(L,U,v,0,1,[0,0]),o(O,B,v,0,1,[0,0]),o(O,B,v,0,1,[0,0]),o(L,U,v,0,1,[0,0]),o(G,B,v,0,1,[0,0])}}let p=f(1),b=i==="fishtail"?9:i==="coconut"?15:13,g=7;for(let x=0;x<b;x++){let M=x/b*Math.PI*2+a(x)*.5,S=i==="fishtail"?.55+.35*a(x+20):.15+.75*a(x+20),E=(i==="coconut"?1:.92)*(.82+.18*a(x+40)),T=[Math.cos(M),Math.sin(M)],D=[-T[1],T[0]],_=v=>{let w=E*(v*(.55+.45*(1-S*.5))),A=(.2+.16*S)*Math.sin(Math.min(1,v*(.9+S*.5))*Math.PI*.62)-(.3-.16*S)*v*v;return[p[0]+T[0]*w,p[1]+A,p[2]+T[1]*w]};for(let v=0;v<g;v++){let w=v/g,A=(v+1)/g,P=_(w),U=_(A),B=.2*Math.sin(Math.PI*(.12+.88*w))**.7,N=.2*Math.sin(Math.PI*(.12+.88*A))**.7,F=i==="fishtail"?.02:.07;for(let O of[-1,1]){let L=[P[0]+D[0]*B*O,P[1]-F*(B/.2),P[2]+D[1]*B*O],G=[U[0]+D[0]*N*O,U[1]-F*(N/.2),U[2]+D[1]*N*O],H=[D[0]*O*.35,.94,D[1]*O*.35],nt=.4+.6*w;o(P,H,3,nt,1,[w,0]),o(U,H,3,nt,1,[A,0]),o(L,H,3,nt,1,[w,O]),o(L,H,3,nt,1,[w,O]),o(U,H,3,nt,1,[A,0]),o(G,H,3,nt,1,[A,O])}}}let m=new Me;return m.setAttribute("position",new ee(e,3)),m.setAttribute("normal",new ee(n,3)),m.setAttribute("aTree",new ee(s,3)),m.setAttribute("aFr",new ee(r,2)),m}var U_=`
attribute vec3 aTree; attribute vec2 aFr; attribute vec3 aBloomCol; attribute vec4 aSeason;
varying vec3 vTree; varying vec2 vFr; varying vec3 vBloomCol; varying float vBloom; varying float vPhase;
float monthWindow(float m, float a, float b) {
  float len = mod(b - a + 12.0, 12.0) + 1.0;
  float d = mod(m - a + 12.0, 12.0);
  float rise = smoothstep(-0.6, 0.4, d > 11.4 ? d - 12.0 : d);
  return rise * (1.0 - smoothstep(len - 0.4, len + 0.6, d));
}
`,F_=`
{
  float phase = aSeason.w;
  float sway = sin(uTime * 1.15 + phase * 6.28) + 0.5 * sin(uTime * 2.3 + phase * 11.0 + position.x * 5.0);
  float flutter = sin(uTime * 3.4 + position.x * 9.0 + position.z * 7.0 + phase * 20.0);
  float leafy = step(0.5, aTree.x);
  transformed.x += (sway * 0.014 * position.y + flutter * 0.006 * leafy) * uWind;
  transformed.z += (sway * 0.009 * position.y - flutter * 0.005 * leafy) * uWind;
}
`,O_=`
vTree = aTree; vFr = aFr; vBloomCol = aBloomCol; vPhase = aSeason.w;
vBloom = aSeason.z * monthWindow(uMonth, aSeason.x, aSeason.y);
`,B_=`
varying vec3 vTree; varying vec2 vFr; varying vec3 vBloomCol; varying float vBloom; varying float vPhase;
`,z_=`
{
  float kind = floor(vTree.x + 0.5);
  vec3 leaf = diffuseColor.rgb;
  float px = uPxWorld;
  if (kind < 0.5) {                                    // bark
    float bark = vnoise(vec2(vWP.y * 5.0, (vWP.x + vWP.z) * 9.0));
    diffuseColor.rgb = mix(vec3(0.12, 0.085, 0.06), vec3(0.24, 0.19, 0.15), bark) * (0.7 + 0.5 * vPhase);
  } else if (kind > 1.5 && kind < 2.5) {               // royal palm crownshaft
    diffuseColor.rgb = leaf * vec3(0.9, 1.15, 0.7);
  } else if (kind > 2.5) {                             // palm frond with leaflets cut from the blade
    float teeth = step(0.5, fract(vFr.x * 17.0 + abs(vFr.y) * 1.5));
    float edge = smoothstep(0.18, 0.3, abs(vFr.y));
    float keep = 1.0 - edge * teeth * (1.0 - smoothstep(0.05, 0.25, px));
    if (keep < 0.5) discard;
    float rib = 1.0 - smoothstep(0.0, 0.1, abs(vFr.y));
    diffuseColor.rgb = mix(leaf * (0.75 + 0.5 * vnoise(vWP.xz * 3.0)), leaf * vec3(1.35, 1.3, 0.8), rib * 0.6);
    diffuseColor.rgb *= mix(0.72, 1.1, vTree.y);
    gEmit += leaf * uSunColor * 0.2 * pow(max(dot(-wV, uSunDir), 0.0), 2.0) * (1.0 - uNight);
  } else {                                             // foliage
    float clump = vnoise3(vWP * 0.62 + vPhase * 17.0);
    float tuft = 0.5 * vnoise3(vWP * 3.4 + 3.0) + 0.5 * vnoise3(vWP * 8.2 + 11.0);
    float fleck = vnoise3(vWP * 6.5);
    float near = 1.0 - smoothstep(0.12, 0.7, px);
    float shade = mix(0.55, 1.12, smoothstep(-0.1, 0.9, vTree.y)) * mix(0.74, 1.0, vTree.z);
    vec3 col = leaf * 1.36 * (0.82 + 0.36 * clump);
    // leaf clusters: bright tufts and dark gaps between them
    col *= mix(1.0, 0.76 + 0.46 * smoothstep(0.32, 0.68, tuft), near);
    col *= 0.9 + 0.2 * fleck * near;
    // warm where the sun lands, cool in the crown's own shade
    float sunny = smoothstep(-0.15, 0.75, dot(wN, uSunDir));
    col = mix(col * vec3(0.78, 0.94, 1.0), col * vec3(1.2, 1.12, 0.74), sunny * (1.0 - uNight));
    // blossom: clusters on the outer, upward faces
    float cell = vnoise3(vWP * 4.6 + 31.0) * 0.55 + vnoise3(vWP * 11.0) * 0.45;
    float outer = smoothstep(-0.25, 0.45, wN.y) * smoothstep(0.15, 0.7, vTree.z);
    float petals = smoothstep(1.0 - vBloom * 0.82, 1.0 - vBloom * 0.82 + 0.12, cell + outer * 0.22 - 0.1);
    col = mix(col, vBloomCol * (0.82 + 0.3 * fleck), petals * step(0.01, vBloom));
    diffuseColor.rgb = col * shade;
    // ragged leafy outline instead of a hard polygon edge
    float rim = max(dot(wN, wV), 0.0);
    float ragged = vnoise3(vWP * 3.1 + 5.0);
    if (rim < 0.34 * ragged * (1.0 - smoothstep(0.08, 0.45, px))) discard;
    // light through the canopy when the sun is behind it
    gEmit += leaf * uSunColor * 0.16 * pow(max(dot(-wV, uSunDir), 0.0), 2.0) * (1.0 - uNight) * shade;
  }
}
`;function cf(i){return Tn(new Ke(i?{side:je}:{}),{key:i?"palm":"tree",sqrtColor:!1,vertexPars:U_,displace:F_,vertexMain:O_,fragmentPars:B_,fragmentColor:z_})}function ff(i,t,e,n=()=>!1,{detail:s=1}={}){let o=new Map,a=i.trees,l={};for(let E=0;E<a.length;E+=4){let T=a[E],D=a[E+1],_=i.species[a[E+2]],v=a[E+3],w=rt=>ye(v,rt,77),A=hf[_];A||(A=of[Math.floor(w(1)*of.length)]);let[P,U,B,N,F]=A,O=.62+.38*Math.sqrt(w(2)),L=P==="palm"||P==="coconut"||P==="fishtail",G=Jt(U[0],U[1],w(3))*(L?Jt(.8,1,O):O)*(L?1:af),H=Jt(B[0],B[1],w(4))*(L?1:O*af);if(n(T,D)){let rt=Math.min(1,5.6/G);G*=rt,H=Math.min(H*Math.max(rt,.6),2.4)}let nt=`${P}:${Math.floor(w(5)*3)}`;o.has(nt)||o.set(nt,{shape:P,variant:Math.floor(w(5)*3),items:[]}),o.get(nt).items.push({x:T,z:D,y:t.at(T,D),height:G,radius:H,turn:w(6)*Math.PI*2,leafHex:N,bloom:F,phase:w(7),tint:w(8),light:w(9)}),l[_]=(l[_]||0)+1}let c=new re,f=new Fe,h=new V,u=new V,d=new V(0,1,0),p=new Bt,b=new Bt,g={},m=cf(!1),x=cf(!0),M=[],S=0;for(let E of o.values()){let T=["palm","coconut","fishtail"].includes(E.shape),D=T?N_(E.shape,E.variant):L_(E.shape,E.variant,s),_=E.items.length,v=new pi(D,T?x:m,_),w=new Float32Array(_*3),A=new Float32Array(_*4);E.items.forEach((P,U)=>{h.set(P.x,P.y-.05,P.z),f.setFromAxisAngle(d,P.turn),u.set(P.radius,P.height,P.radius),v.setMatrixAt(U,c.compose(h,f,u)),p.set(P.leafHex).getHSL(g),p.setHSL(g.h+(P.tint-.5)*.05,g.s*(.78+.22*P.light),g.l*(.84+.3*P.light)),v.setColorAt(U,p),P.bloom?(b.set(P.bloom[0]),w.set([b.r,b.g,b.b],U*3),A.set([P.bloom[1],P.bloom[2],P.bloom[3]*(.75+.25*P.light),P.phase],U*4)):A.set([0,0,0,P.phase],U*4)}),D.setAttribute("aBloomCol",new Zn(w,3)),D.setAttribute("aSeason",new Zn(A,4)),v.instanceMatrix.needsUpdate=!0,v.instanceColor.needsUpdate=!0,v.computeBoundingSphere(),v.castShadow=!0,v.receiveShadow=!0,v.name=`trees:${E.shape}`,e.add(v),M.push(v),S+=D.getAttribute("position").count/3*_}return{meshes:M,triangles:S,tally:l}}var ei=i=>document.querySelector(i),Br=ei("#stage"),mf=ei("#status"),df=Math.acos(1/Math.sqrt(3)),tl=new URLSearchParams(location.search),pf=new URL(import.meta.url).search,k_=["January","February","March","April","May","June","July","August","September","October","November","December"],Uc=tl.get("q")||(matchMedia("(pointer: coarse)").matches||Math.min(screen.width,screen.height)<700?"lite":"high"),zr=Uc==="lite";async function V_(){let[i,t]=await Promise.all([fetch(`scene.json${pf}`).then(e=>{if(!e.ok)throw new Error("scene.json missing");return e.json()}),fetch(`scene.bin${pf}`).then(e=>{if(!e.ok)throw new Error("scene.bin missing");return e.arrayBuffer()})]);return i.bin=new Float32Array(t),i}async function G_(){let i=await V_(),t=new Xa(i.terrain),e;try{e=new ka({antialias:!1,powerPreference:"high-performance"})}catch{throw new Error("This scene needs WebGL 2, which this browser or device does not offer.")}let n=e.getContext();if(!e.extensions.has("EXT_color_buffer_float")&&!e.extensions.has("EXT_color_buffer_half_float"))throw new Error("This device cannot draw the scene: it lacks floating-point render targets.");let s=0;try{let K=n.getInternalformatParameter(n.RENDERBUFFER,n.RGBA16F,n.SAMPLES);K&&K.length&&(s=Math.min(4,Math.max(...K)))}catch{s=0}let r=Number(tl.get("dpr"))||Math.min(devicePixelRatio,zr?1.5:2);e.setPixelRatio(r),e.shadowMap.enabled=!0,e.shadowMap.type=$i,e.domElement.setAttribute("aria-label","Indiranagar in three dimensions. Drag to move, scroll or pinch to zoom."),e.domElement.tabIndex=0,Br.prepend(e.domElement);let o=new tr,a=new ci;o.add(a);let l=new Ka(o);zr&&l.sun.shadow.mapSize.set(2048,2048);let c=new $a(e,{samples:s}),f=$u();f.material.uniforms.uSunDir.value=ke.uSunDir.value,o.add(f),o.fog=new Qs(16777215,0);let h=performance.now();Wu(i,t,a);let u=Hu(i,t,a),d=Qu(i),p=Zu(i,t,a,u.signs),b=ff(i,t,a,p.underViaduct,{detail:zr?0:1}),g=tf(i,t,a,d),m=rf(i,t,a,d,zr?{moving:200,parked:480,people:160}:void 0),x=await Ju(u.signs,a,e,{atlas:zr?2048:4096}),M=new Ja(Br,i,t);console.info(`built in ${(performance.now()-h).toFixed(0)} ms`,JSON.stringify({quality:Uc,samples:s,...u.stats,treeTriangles:b.triangles,...g.stats,...m.counts,signs:x.count}));let S=new $n(-1,1,1,-1,1,7e3),E=new $e(32,1,1,9e3),T=new Lr(S,e.domElement),D=new Lr(E,e.domElement);for(let K of[T,D])K.enableDamping=!0,K.dampingFactor=.12,K.screenSpacePanning=!1,K.zoomToCursor=!0;T.mouseButtons={LEFT:rn.PAN,MIDDLE:rn.DOLLY,RIGHT:rn.ROTATE},T.touches={ONE:Mn.PAN,TWO:Mn.DOLLY_ROTATE},T.minPolarAngle=T.maxPolarAngle=df,T.minZoom=.5,T.maxZoom=70,D.mouseButtons={LEFT:rn.ROTATE,MIDDLE:rn.DOLLY,RIGHT:rn.PAN},D.touches={ONE:Mn.ROTATE,TWO:Mn.DOLLY_PAN},D.minPolarAngle=.1,D.maxPolarAngle=Math.PI/2-.04,D.minDistance=10,D.maxDistance=3400;let _="iso",[v]=i.meta.iso_frame_m,w={width:1,height:1},A=matchMedia("(pointer: coarse)").matches;function P(K,I,_t,vt,Dt,ct){K.target.copy(_t);let Yt=Math.sin(Dt);I.position.set(_t.x+Math.sin(vt)*Yt*ct,_t.y+Math.cos(Dt)*ct,_t.z+Math.cos(vt)*Yt*ct),I.lookAt(_t),K.update()}function U({mode:K=_,x:I=0,z:_t=0,span:vt,azimuth:Dt,polar:ct,lift:Yt=0}={}){_=K;let R=new V(I,t.at(I,_t)+Yt,_t);_==="iso"?(P(T,S,R,Dt??T.getAzimuthalAngle(),df,3e3),vt&&(S.zoom=ne(v/vt,T.minZoom,T.maxZoom)),S.updateProjectionMatrix()):P(D,E,R,Dt??D.getAzimuthalAngle(),ct??D.getPolarAngle(),vt??520),T.enabled=_==="iso",D.enabled=_==="orbit",document.querySelectorAll("[data-mode]").forEach(y=>y.setAttribute("aria-pressed",String(y.dataset.mode===_))),ei("#hint").textContent=A?_==="iso"?"Drag to move \xB7 Pinch to zoom \xB7 Twist to turn":"Drag to orbit \xB7 Pinch to zoom \xB7 Two fingers to move":_==="iso"?"Drag to move \xB7 Right-drag to turn \xB7 Scroll to zoom":"Drag to orbit \xB7 Right-drag to move \xB7 Scroll to zoom"}function B(){let K=Br.clientWidth,I=Br.clientHeight;w.width=K,w.height=I,e.setPixelRatio(r),e.setSize(K,I,!1),c.setSize(K,I,r),E.aspect=K/I,E.updateProjectionMatrix();let _t=v/2;S.left=-_t,S.right=_t,S.top=_t*I/K,S.bottom=-S.top,S.updateProjectionMatrix()}let N=new V,F=new V,O=new V,L=[[-1,-1],[1,-1],[1,1],[-1,1],[0,0],[0,-1],[0,1]];function G(K,I){let _t=[],vt=t.at(I.target.x,I.target.z),Dt=ne(K.position.distanceTo(I.target)*2.6,180,1700);for(let[ct,Yt]of L){K.isOrthographicCamera?(F.set(ct,Yt,-1).unproject(K),K.getWorldDirection(O)):(F.copy(K.position),O.copy(N.set(ct,Yt,.5).unproject(K)).sub(F).normalize());let R=O.y<-.015?(vt-F.y)/O.y:Dt;K.isOrthographicCamera||(R=Math.min(R,Dt));let y=F.clone().addScaledVector(O,R);y.x=ne(y.x,-800,800),y.z=ne(y.z,-800,800),y.y=vt,_t.push(y,y.clone().setY(vt+34))}return _t}let H={hours:Number(tl.get("t")??14.4),month:Number(tl.get("m")??10.27)},nt=ei("#time"),rt=ei("#month");function wt(){let K=Math.floor(H.hours),I=Math.round((H.hours-K)*60)%60,_t=K>=12?"pm":"am",vt=(K+11)%12+1,{elevation:Dt}=Pc(Ic(H.month),H.hours),ct=Dt<-.1?"night":Dt<.06?H.hours<12?"dawn":"dusk":Dt<.35?H.hours<12?"morning light":"evening light":"daylight";ei("#time-label").textContent=`${vt}:${String(I).padStart(2,"0")} ${_t} \xB7 ${ct}`;let Yt=(Math.floor(H.month)%12+12)%12;ei("#month-label").textContent=k_[Yt];let R=uf(H.month,b.tally).slice(0,4);ei("#bloom").replaceChildren(...R.length?R.map(y=>{let X=document.createElement("span");return X.className="chip",X.style.setProperty("--dot",y.color),X.textContent=`${y.name} \xB7 ${y.count}`,X}):[Object.assign(document.createElement("span"),{className:"chip quiet",textContent:"Few trees in flower"})])}function Rt(K=H.hours,I=H.month,_t=!1){H.hours=K,H.month=I,l.set(K,I);let vt=f.material.uniforms;vt.uTop.value.copy(l.background),vt.uBottom.value.copy(l.backgroundLow),vt.uHorizon.value.copy(l.horizon),vt.uZenith.value.copy(l.zenith),vt.uSunGlow.value.copy(l.sun.color).multiplyScalar(l.night>.5?.25:1),o.fog.color.copy(l.horizon),!_t&&(nt.value=String(K),rt.value=String((I%12+12)%12),wt())}nt.addEventListener("input",()=>Rt(Number(nt.value),H.month)),rt.addEventListener("input",()=>Rt(H.hours,Number(rt.value))),document.querySelectorAll("[data-time]").forEach(K=>K.addEventListener("click",()=>Rt(Number(K.dataset.time)))),document.querySelectorAll("[data-mode]").forEach(K=>K.addEventListener("click",()=>{let I=_==="iso"?T:D,{x:_t,z:vt}=I.target;K.dataset.mode!==_&&(K.dataset.mode==="iso"?U({mode:"iso",x:_t,z:vt,azimuth:D.getAzimuthalAngle(),span:ne(E.position.distanceTo(D.target)*.8,40,v*1.6)}):U({mode:"orbit",x:_t,z:vt,azimuth:T.getAzimuthalAngle(),polar:1,span:ne(v/S.zoom*1.3,50,2600)}))}));let xt=()=>w.width/w.height<.8,J={whole:{x:0,z:0,span:v*1.03},metro:{x:-150,z:38,span:290},toit:{x:46,z:-74,span:150},park:{x:122,z:78,span:220},junction:{x:78,z:28,span:250}};document.querySelectorAll("[data-place]").forEach(K=>K.addEventListener("click",()=>{let I=J[K.dataset.place],_t=xt()&&K.dataset.place!=="whole"?I.span*.6:I.span;U(_==="iso"?{...I,span:_t}:{x:I.x,z:I.z,span:I.span*1.3})}));let k=K=>{c.final.uniforms.uLens.value=K},$={labels:K=>M.setVisible(K),traffic:K=>{m.setEnabled(K);for(let I in m.meshes)m.meshes[I].visible=K||!["bike","person"].includes(I)},lens:K=>k(K?1:0)};document.querySelectorAll("[data-toggle]").forEach(K=>K.addEventListener("click",()=>{let I=K.getAttribute("aria-pressed")!=="true";K.setAttribute("aria-pressed",String(I)),$[K.dataset.toggle](I)})),addEventListener("keydown",K=>{if(K.target instanceof HTMLInputElement)return;let I=K.key.toLowerCase();if(I==="q"||I==="e"){let _t=_==="iso"?T:D;U({x:_t.target.x,z:_t.target.z,azimuth:_t.getAzimuthalAngle()+(I==="q"?1:-1)*Math.PI/2,span:_==="orbit"?E.position.distanceTo(D.target):void 0})}I==="n"&&Rt(H.hours>18||H.hours<6?14.4:19.4),I==="h"&&document.body.classList.toggle("bare")});let gt=ei("#more");gt&&innerWidth>720&&(gt.open=!0),new ResizeObserver(B).observe(Br),B(),Rt(H.hours,H.month),U(xt()?{mode:"iso",x:-50,z:34,span:250,azimuth:Math.PI/4}:{mode:"iso",x:20,z:30,span:430,azimuth:Math.PI/4});let Y=0;function Mt(K){ke.uTime.value+=K,m.update(K,ke.uTime.value),p.update(ke.uTime.value);let I=_==="iso"?S:E,_t=_==="iso"?T:D;_t.update(),_t.target.x=ne(_t.target.x,-760,760),_t.target.z=ne(_t.target.z,-760,760);let vt=I.isOrthographicCamera?(I.top-I.bottom)/I.zoom/w.height:2*I.position.distanceTo(_t.target)*Math.tan(I.fov*Math.PI/360)/w.height;if(ke.uPxWorld.value=vt/r,I.isPerspectiveCamera){let Dt=I.position.distanceTo(_t.target);I.near=ne(Dt*.04,.6,30),I.far=Dt+4200,I.updateProjectionMatrix()}f.material.uniforms.uPersp.value=I.isPerspectiveCamera?1:0,f.material.uniforms.uInvProj.value.copy(I.projectionMatrixInverse),f.material.uniforms.uCamWorld.value.copy(I.matrixWorld),o.fog.density=I.isPerspectiveCamera?26e-5:0,l.fitShadow(G(I,_t)),c.render(o,I,{exposure:l.exposure,night:l.night,time:ke.uTime.value}),M.update(I,w.width,w.height,vt),++Y===4&&(mf.textContent=`${i.meta.counts.buildings.toLocaleString()} buildings \xB7 ${i.meta.counts.trees.toLocaleString()} recorded trees of ${i.meta.counts.species} species \xB7 ${i.meta.counts.lamps} mapped street lamps`,document.body.classList.add("ready"),window.__ready=!0)}let Ct=performance.now(),bt=0,Vt=Ct,ot=0,yt=!1,Et=K=>{let I=Math.min(.1,(K-Ct)/1e3);if(Ct=K,Mt(I),ot++,K-Vt>2e3){let _t=ot*1e3/(K-Vt);Vt=K,ot=0,window.__fps=_t,bt=_t<26?bt+1:0,bt>=2&&(bt=0,r>1?(r=Math.max(1,r-.5),B()):yt||(yt=!0,b.meshes.forEach(vt=>{vt.castShadow=!1}),m.meshes.person&&(m.meshes.person.visible=!1)))}};e.setAnimationLoop(Et);let At={begin(){e.setAnimationLoop(null),document.body.classList.add("bare"),M.setVisible(!1)},frame(K,I="image/jpeg",_t=.97){return Mt(K),e.domElement.toDataURL(I,_t)},end(){Ct=performance.now(),e.setAnimationLoop(Et)}};window.__app={setView:U,setTime:Rt,setLens:k,tick:Mt,capture:At,sky:l,post:c,renderer:e,scene:o,data:i,terrain:t,metro:p,traffic:m,trees:b,labels:M,toggles:$,quality:Uc,get mode(){return _},iso:S,orbit:E,G:ke}}G_().catch(i=>{let t=/WebGL|device/.test(i.message)?i.message:"The scene could not load. Please refresh to try again.";mf.textContent=t;let e=ei("#loading-text");e&&(e.textContent=t),console.error(i),window.__ready=!0});
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
