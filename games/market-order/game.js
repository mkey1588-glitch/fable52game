var od=0,Ih=1,ld=2;var ju=1,Vc=2,pn=3,zn=0,Qe=1,li=2,ji=0,Nn=1,ci=2,Lh=3,Dh=4,cd=5,ns=100,hd=101,ud=102,fd=103,dd=104,pd=200,md=201,gd=202,xd=203,ml=204,gl=205,yd=206,vd=207,_d=208,Md=209,bd=210,Sd=211,wd=212,Td=213,Ed=214,xl=0,yl=1,vl=2,Ns=3,_l=4,Ml=5,bl=6,Sl=7,Qu=0,Ad=1,Cd=2,Fn=0,Gc=1,Wc=2,Xc=3,Lr=4,Rd=5,qc=6,Yc=7,Uh="attached",Pd="detached",tf=300,Fs=301,zs=302,wl=303,Tl=304,no=306,_r=1e3,as=1001,El=1002,_i=1003,Id=1004;var kr=1005;var Ki=1006,Lo=1007;var gn=1008;var vn=1009,ef=1010,nf=1011,Mr=1012,$c=1013,os=1014,ki=1015,bi=1016,Zc=1017,Jc=1018,Os=1020,sf=35902,rf=1021,af=1022,Ci=1023,of=1024,lf=1025,Ls=1026,Bs=1027,Kc=1028,jc=1029,cf=1030,Qc=1031;var th=1033,xa=33776,ya=33777,va=33778,_a=33779,Al=35840,Cl=35841,Rl=35842,Pl=35843,Il=36196,Ll=37492,Dl=37496,Ul=37808,Nl=37809,Fl=37810,zl=37811,Ol=37812,Bl=37813,kl=37814,Hl=37815,Vl=37816,Gl=37817,Wl=37818,Xl=37819,ql=37820,Yl=37821,Ma=36492,$l=36494,Zl=36495,hf=36283,Jl=36284,Kl=36285,jl=36286;var ba=2300,Ql=2301,Do=2302,Nh=2400,Fh=2401,zh=2402;var Ld=3200,Dd=3201;var uf=0,Ud=1,Un="",oi="srgb",Zs="srgb-linear",so="linear",pe="srgb";var ms=7680;var Oh=519,Nd=512,Fd=513,zd=514,ff=515,Od=516,Bd=517,kd=518,Hd=519,Bh=35044,kn=35048;var kh="300 es",xn=2e3,Sa=2001,On=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let n=this._listeners[t];if(n!==void 0){let r=n.indexOf(e);r!==-1&&n.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let i=this._listeners[t.type];if(i!==void 0){t.target=this;let n=i.slice(0);for(let r=0,a=n.length;r<a;r++)n[r].call(this,t);t.target=null}}},Je=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Uo=Math.PI/180,wa=180/Math.PI;function us(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Je[s&255]+Je[s>>8&255]+Je[s>>16&255]+Je[s>>24&255]+"-"+Je[t&255]+Je[t>>8&255]+"-"+Je[t>>16&15|64]+Je[t>>24&255]+"-"+Je[e&63|128]+Je[e>>8&255]+"-"+Je[e>>16&255]+Je[e>>24&255]+Je[i&255]+Je[i>>8&255]+Je[i>>16&255]+Je[i>>24&255]).toLowerCase()}function Xe(s,t,e){return Math.max(t,Math.min(e,s))}function Vd(s,t){return(s%t+t)%t}function No(s,t,e){return(1-e)*s+e*t}function ar(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function ai(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}var rt=class s{constructor(t=0,e=0){s.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Xe(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),n=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*i-a*n+t.x,this.y=r*n+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Wt=class s{constructor(t,e,i,n,r,a,o,l,h){s.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,a,o,l,h)}set(t,e,i,n,r,a,o,l,h){let u=this.elements;return u[0]=t,u[1]=n,u[2]=o,u[3]=e,u[4]=r,u[5]=l,u[6]=i,u[7]=a,u[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,a=i[0],o=i[3],l=i[6],h=i[1],u=i[4],f=i[7],c=i[2],p=i[5],m=i[8],x=n[0],g=n[3],d=n[6],_=n[1],y=n[4],v=n[7],w=n[2],S=n[5],A=n[8];return r[0]=a*x+o*_+l*w,r[3]=a*g+o*y+l*S,r[6]=a*d+o*v+l*A,r[1]=h*x+u*_+f*w,r[4]=h*g+u*y+f*S,r[7]=h*d+u*v+f*A,r[2]=c*x+p*_+m*w,r[5]=c*g+p*y+m*S,r[8]=c*d+p*v+m*A,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],h=t[7],u=t[8];return e*a*u-e*o*h-i*r*u+i*o*l+n*r*h-n*a*l}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],h=t[7],u=t[8],f=u*a-o*h,c=o*l-u*r,p=h*r-a*l,m=e*f+i*c+n*p;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/m;return t[0]=f*x,t[1]=(n*h-u*i)*x,t[2]=(o*i-n*a)*x,t[3]=c*x,t[4]=(u*e-n*l)*x,t[5]=(n*r-o*e)*x,t[6]=p*x,t[7]=(i*l-h*e)*x,t[8]=(a*e-i*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,r,a,o){let l=Math.cos(r),h=Math.sin(r);return this.set(i*l,i*h,-i*(l*a+h*o)+a+t,-n*h,n*l,-n*(-h*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Fo.makeScale(t,e)),this}rotate(t){return this.premultiply(Fo.makeRotation(-t)),this}translate(t,e){return this.premultiply(Fo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Fo=new Wt;function df(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Ta(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Gd(){let s=Ta("canvas");return s.style.display="block",s}var Hh={};function pr(s){s in Hh||(Hh[s]=!0,console.warn(s))}function Wd(s,t,e){return new Promise(function(i,n){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:n();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}function Xd(s){let t=s.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function qd(s){let t=s.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var ee={enabled:!0,workingColorSpace:Zs,spaces:{},convert:function(s,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===pe&&(s.r=yn(s.r),s.g=yn(s.g),s.b=yn(s.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(s.applyMatrix3(this.spaces[t].toXYZ),s.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===pe&&(s.r=Ds(s.r),s.g=Ds(s.g),s.b=Ds(s.b))),s},fromWorkingColorSpace:function(s,t){return this.convert(s,this.workingColorSpace,t)},toWorkingColorSpace:function(s,t){return this.convert(s,t,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Un?so:this.spaces[s].transfer},getLuminanceCoefficients:function(s,t=this.workingColorSpace){return s.fromArray(this.spaces[t].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,t,e){return s.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}};function yn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Ds(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var Vh=[.64,.33,.3,.6,.15,.06],Gh=[.2126,.7152,.0722],Wh=[.3127,.329],Xh=new Wt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),qh=new Wt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);ee.define({[Zs]:{primaries:Vh,whitePoint:Wh,transfer:so,toXYZ:Xh,fromXYZ:qh,luminanceCoefficients:Gh,workingColorSpaceConfig:{unpackColorSpace:oi},outputColorSpaceConfig:{drawingBufferColorSpace:oi}},[oi]:{primaries:Vh,whitePoint:Wh,transfer:pe,toXYZ:Xh,fromXYZ:qh,luminanceCoefficients:Gh,outputColorSpaceConfig:{drawingBufferColorSpace:oi}}});var gs,tc=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{gs===void 0&&(gs=Ta("canvas")),gs.width=t.width,gs.height=t.height;let i=gs.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=gs}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Ta("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let n=i.getImageData(0,0,t.width,t.height),r=n.data;for(let a=0;a<r.length;a++)r[a]=yn(r[a]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(yn(e[i]/255)*255):e[i]=yn(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Yd=0,Ea=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Yd++}),this.uuid=us(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let r;if(Array.isArray(n)){r=[];for(let a=0,o=n.length;a<o;a++)n[a].isDataTexture?r.push(zo(n[a].image)):r.push(zo(n[a]))}else r=zo(n);i.url=r}return e||(t.images[this.uuid]=i),i}};function zo(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?tc.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var $d=0,hi=class s extends On{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,i=as,n=as,r=Ki,a=gn,o=Ci,l=vn,h=s.DEFAULT_ANISOTROPY,u=Un){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:$d++}),this.uuid=us(),this.name="",this.source=new Ea(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=r,this.minFilter=a,this.anisotropy=h,this.format=o,this.internalFormat=null,this.type=l,this.offset=new rt(0,0),this.repeat=new rt(1,1),this.center=new rt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Wt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==tf)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case _r:t.x=t.x-Math.floor(t.x);break;case as:t.x=t.x<0?0:1;break;case El:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case _r:t.y=t.y-Math.floor(t.y);break;case as:t.y=t.y<0?0:1;break;case El:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};hi.DEFAULT_IMAGE=null;hi.DEFAULT_MAPPING=tf;hi.DEFAULT_ANISOTROPY=1;var Te=class s{constructor(t=0,e=0,i=0,n=1){s.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*n+a[12]*r,this.y=a[1]*e+a[5]*i+a[9]*n+a[13]*r,this.z=a[2]*e+a[6]*i+a[10]*n+a[14]*r,this.w=a[3]*e+a[7]*i+a[11]*n+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,n,r,l=t.elements,h=l[0],u=l[4],f=l[8],c=l[1],p=l[5],m=l[9],x=l[2],g=l[6],d=l[10];if(Math.abs(u-c)<.01&&Math.abs(f-x)<.01&&Math.abs(m-g)<.01){if(Math.abs(u+c)<.1&&Math.abs(f+x)<.1&&Math.abs(m+g)<.1&&Math.abs(h+p+d-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let y=(h+1)/2,v=(p+1)/2,w=(d+1)/2,S=(u+c)/4,A=(f+x)/4,C=(m+g)/4;return y>v&&y>w?y<.01?(i=0,n=.707106781,r=.707106781):(i=Math.sqrt(y),n=S/i,r=A/i):v>w?v<.01?(i=.707106781,n=0,r=.707106781):(n=Math.sqrt(v),i=S/n,r=C/n):w<.01?(i=.707106781,n=.707106781,r=0):(r=Math.sqrt(w),i=A/r,n=C/r),this.set(i,n,r,e),this}let _=Math.sqrt((g-m)*(g-m)+(f-x)*(f-x)+(c-u)*(c-u));return Math.abs(_)<.001&&(_=1),this.x=(g-m)/_,this.y=(f-x)/_,this.z=(c-u)/_,this.w=Math.acos((h+p+d-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ec=class extends On{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new Te(0,0,t,e),this.scissorTest=!1,this.viewport=new Te(0,0,t,e);let n={width:t,height:e,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ki,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);let r=new hi(n,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);r.flipY=!1,r.generateMipmaps=i.generateMipmaps,r.internalFormat=i.internalFormat,this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let n=0,r=this.textures.length;n<r;n++)this.textures[n].image.width=t,this.textures[n].image.height=e,this.textures[n].image.depth=i;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let i=0,n=t.textures.length;i<n;i++)this.textures[i]=t.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new Ea(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},qe=class extends ec{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Aa=class extends hi{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=_i,this.minFilter=_i,this.wrapR=as,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var ic=class extends hi{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=_i,this.minFilter=_i,this.wrapR=as,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Qi=class{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,r,a,o){let l=i[n+0],h=i[n+1],u=i[n+2],f=i[n+3],c=r[a+0],p=r[a+1],m=r[a+2],x=r[a+3];if(o===0){t[e+0]=l,t[e+1]=h,t[e+2]=u,t[e+3]=f;return}if(o===1){t[e+0]=c,t[e+1]=p,t[e+2]=m,t[e+3]=x;return}if(f!==x||l!==c||h!==p||u!==m){let g=1-o,d=l*c+h*p+u*m+f*x,_=d>=0?1:-1,y=1-d*d;if(y>Number.EPSILON){let w=Math.sqrt(y),S=Math.atan2(w,d*_);g=Math.sin(g*S)/w,o=Math.sin(o*S)/w}let v=o*_;if(l=l*g+c*v,h=h*g+p*v,u=u*g+m*v,f=f*g+x*v,g===1-o){let w=1/Math.sqrt(l*l+h*h+u*u+f*f);l*=w,h*=w,u*=w,f*=w}}t[e]=l,t[e+1]=h,t[e+2]=u,t[e+3]=f}static multiplyQuaternionsFlat(t,e,i,n,r,a){let o=i[n],l=i[n+1],h=i[n+2],u=i[n+3],f=r[a],c=r[a+1],p=r[a+2],m=r[a+3];return t[e]=o*m+u*f+l*p-h*c,t[e+1]=l*m+u*c+h*f-o*p,t[e+2]=h*m+u*p+o*c-l*f,t[e+3]=u*m-o*f-l*c-h*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,n=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,h=o(i/2),u=o(n/2),f=o(r/2),c=l(i/2),p=l(n/2),m=l(r/2);switch(a){case"XYZ":this._x=c*u*f+h*p*m,this._y=h*p*f-c*u*m,this._z=h*u*m+c*p*f,this._w=h*u*f-c*p*m;break;case"YXZ":this._x=c*u*f+h*p*m,this._y=h*p*f-c*u*m,this._z=h*u*m-c*p*f,this._w=h*u*f+c*p*m;break;case"ZXY":this._x=c*u*f-h*p*m,this._y=h*p*f+c*u*m,this._z=h*u*m+c*p*f,this._w=h*u*f-c*p*m;break;case"ZYX":this._x=c*u*f-h*p*m,this._y=h*p*f+c*u*m,this._z=h*u*m-c*p*f,this._w=h*u*f+c*p*m;break;case"YZX":this._x=c*u*f+h*p*m,this._y=h*p*f+c*u*m,this._z=h*u*m-c*p*f,this._w=h*u*f-c*p*m;break;case"XZY":this._x=c*u*f-h*p*m,this._y=h*p*f-c*u*m,this._z=h*u*m+c*p*f,this._w=h*u*f+c*p*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],n=e[4],r=e[8],a=e[1],o=e[5],l=e[9],h=e[2],u=e[6],f=e[10],c=i+o+f;if(c>0){let p=.5/Math.sqrt(c+1);this._w=.25/p,this._x=(u-l)*p,this._y=(r-h)*p,this._z=(a-n)*p}else if(i>o&&i>f){let p=2*Math.sqrt(1+i-o-f);this._w=(u-l)/p,this._x=.25*p,this._y=(n+a)/p,this._z=(r+h)/p}else if(o>f){let p=2*Math.sqrt(1+o-i-f);this._w=(r-h)/p,this._x=(n+a)/p,this._y=.25*p,this._z=(l+u)/p}else{let p=2*Math.sqrt(1+f-i-o);this._w=(a-n)/p,this._x=(r+h)/p,this._y=(l+u)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Xe(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,n=t._y,r=t._z,a=t._w,o=e._x,l=e._y,h=e._z,u=e._w;return this._x=i*u+a*o+n*h-r*l,this._y=n*u+a*l+r*o-i*h,this._z=r*u+a*h+i*l-n*o,this._w=a*u-i*o-n*l-r*h,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let i=this._x,n=this._y,r=this._z,a=this._w,o=a*t._w+i*t._x+n*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=i,this._y=n,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let p=1-e;return this._w=p*a+e*this._w,this._x=p*i+e*this._x,this._y=p*n+e*this._y,this._z=p*r+e*this._z,this.normalize(),this}let h=Math.sqrt(l),u=Math.atan2(h,o),f=Math.sin((1-e)*u)/h,c=Math.sin(e*u)/h;return this._w=a*f+this._w*c,this._x=i*f+this._x*c,this._y=n*f+this._y*c,this._z=r*f+this._z*c,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class s{constructor(t=0,e=0,i=0){s.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Yh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Yh.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*n,this.y=r[1]*e+r[4]*i+r[7]*n,this.z=r[2]*e+r[5]*i+r[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=t.elements,a=1/(r[3]*e+r[7]*i+r[11]*n+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*n+r[12])*a,this.y=(r[1]*e+r[5]*i+r[9]*n+r[13])*a,this.z=(r[2]*e+r[6]*i+r[10]*n+r[14])*a,this}applyQuaternion(t){let e=this.x,i=this.y,n=this.z,r=t.x,a=t.y,o=t.z,l=t.w,h=2*(a*n-o*i),u=2*(o*e-r*n),f=2*(r*i-a*e);return this.x=e+l*h+a*f-o*u,this.y=i+l*u+o*h-r*f,this.z=n+l*f+r*u-a*h,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n,this.y=r[1]*e+r[5]*i+r[9]*n,this.z=r[2]*e+r[6]*i+r[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,n=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=n*l-r*o,this.y=r*a-i*l,this.z=i*o-n*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Oo.copy(this).projectOnVector(t),this.sub(Oo)}reflect(t){return this.sub(Oo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Xe(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Oo=new L,Yh=new Qi,tn=class{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(zi.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(zi.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=zi.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,zi):zi.fromBufferAttribute(r,a),zi.applyMatrix4(t.matrixWorld),this.expandByPoint(zi);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Hr.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Hr.copy(i.boundingBox)),Hr.applyMatrix4(t.matrixWorld),this.union(Hr)}let n=t.children;for(let r=0,a=n.length;r<a;r++)this.expandByObject(n[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,zi),zi.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(or),Vr.subVectors(this.max,or),xs.subVectors(t.a,or),ys.subVectors(t.b,or),vs.subVectors(t.c,or),Cn.subVectors(ys,xs),Rn.subVectors(vs,ys),Jn.subVectors(xs,vs);let e=[0,-Cn.z,Cn.y,0,-Rn.z,Rn.y,0,-Jn.z,Jn.y,Cn.z,0,-Cn.x,Rn.z,0,-Rn.x,Jn.z,0,-Jn.x,-Cn.y,Cn.x,0,-Rn.y,Rn.x,0,-Jn.y,Jn.x,0];return!Bo(e,xs,ys,vs,Vr)||(e=[1,0,0,0,1,0,0,0,1],!Bo(e,xs,ys,vs,Vr))?!1:(Gr.crossVectors(Cn,Rn),e=[Gr.x,Gr.y,Gr.z],Bo(e,xs,ys,vs,Vr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,zi).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(zi).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(cn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),cn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),cn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),cn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),cn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),cn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),cn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),cn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(cn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},cn=[new L,new L,new L,new L,new L,new L,new L,new L],zi=new L,Hr=new tn,xs=new L,ys=new L,vs=new L,Cn=new L,Rn=new L,Jn=new L,or=new L,Vr=new L,Gr=new L,Kn=new L;function Bo(s,t,e,i,n){for(let r=0,a=s.length-3;r<=a;r+=3){Kn.fromArray(s,r);let o=n.x*Math.abs(Kn.x)+n.y*Math.abs(Kn.y)+n.z*Math.abs(Kn.z),l=t.dot(Kn),h=e.dot(Kn),u=i.dot(Kn);if(Math.max(-Math.max(l,h,u),Math.min(l,h,u))>o)return!1}return!0}var Zd=new tn,lr=new L,ko=new L,Mi=class{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):Zd.setFromPoints(t).getCenter(i);let n=0;for(let r=0,a=t.length;r<a;r++)n=Math.max(n,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;lr.subVectors(t,this.center);let e=lr.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(lr,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ko.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(lr.copy(t.center).add(ko)),this.expandByPoint(lr.copy(t.center).sub(ko))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},hn=new L,Ho=new L,Wr=new L,Pn=new L,Vo=new L,Xr=new L,Go=new L,ks=class{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,hn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=hn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(hn.copy(this.origin).addScaledVector(this.direction,e),hn.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){Ho.copy(t).add(e).multiplyScalar(.5),Wr.copy(e).sub(t).normalize(),Pn.copy(this.origin).sub(Ho);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Wr),o=Pn.dot(this.direction),l=-Pn.dot(Wr),h=Pn.lengthSq(),u=Math.abs(1-a*a),f,c,p,m;if(u>0)if(f=a*l-o,c=a*o-l,m=r*u,f>=0)if(c>=-m)if(c<=m){let x=1/u;f*=x,c*=x,p=f*(f+a*c+2*o)+c*(a*f+c+2*l)+h}else c=r,f=Math.max(0,-(a*c+o)),p=-f*f+c*(c+2*l)+h;else c=-r,f=Math.max(0,-(a*c+o)),p=-f*f+c*(c+2*l)+h;else c<=-m?(f=Math.max(0,-(-a*r+o)),c=f>0?-r:Math.min(Math.max(-r,-l),r),p=-f*f+c*(c+2*l)+h):c<=m?(f=0,c=Math.min(Math.max(-r,-l),r),p=c*(c+2*l)+h):(f=Math.max(0,-(a*r+o)),c=f>0?r:Math.min(Math.max(-r,-l),r),p=-f*f+c*(c+2*l)+h);else c=a>0?-r:r,f=Math.max(0,-(a*c+o)),p=-f*f+c*(c+2*l)+h;return i&&i.copy(this.origin).addScaledVector(this.direction,f),n&&n.copy(Ho).addScaledVector(Wr,c),p}intersectSphere(t,e){hn.subVectors(t.center,this.origin);let i=hn.dot(this.direction),n=hn.dot(hn)-i*i,r=t.radius*t.radius;if(n>r)return null;let a=Math.sqrt(r-n),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,r,a,o,l,h=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,c=this.origin;return h>=0?(i=(t.min.x-c.x)*h,n=(t.max.x-c.x)*h):(i=(t.max.x-c.x)*h,n=(t.min.x-c.x)*h),u>=0?(r=(t.min.y-c.y)*u,a=(t.max.y-c.y)*u):(r=(t.max.y-c.y)*u,a=(t.min.y-c.y)*u),i>a||r>n||((r>i||isNaN(i))&&(i=r),(a<n||isNaN(n))&&(n=a),f>=0?(o=(t.min.z-c.z)*f,l=(t.max.z-c.z)*f):(o=(t.max.z-c.z)*f,l=(t.min.z-c.z)*f),i>l||o>n)||((o>i||i!==i)&&(i=o),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,hn)!==null}intersectTriangle(t,e,i,n,r){Vo.subVectors(e,t),Xr.subVectors(i,t),Go.crossVectors(Vo,Xr);let a=this.direction.dot(Go),o;if(a>0){if(n)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Pn.subVectors(this.origin,t);let l=o*this.direction.dot(Xr.crossVectors(Pn,Xr));if(l<0)return null;let h=o*this.direction.dot(Vo.cross(Pn));if(h<0||l+h>a)return null;let u=-o*Pn.dot(Go);return u<0?null:this.at(u/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Yt=class s{constructor(t,e,i,n,r,a,o,l,h,u,f,c,p,m,x,g){s.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,a,o,l,h,u,f,c,p,m,x,g)}set(t,e,i,n,r,a,o,l,h,u,f,c,p,m,x,g){let d=this.elements;return d[0]=t,d[4]=e,d[8]=i,d[12]=n,d[1]=r,d[5]=a,d[9]=o,d[13]=l,d[2]=h,d[6]=u,d[10]=f,d[14]=c,d[3]=p,d[7]=m,d[11]=x,d[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,i=t.elements,n=1/_s.setFromMatrixColumn(t,0).length(),r=1/_s.setFromMatrixColumn(t,1).length(),a=1/_s.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,n=t.y,r=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(n),h=Math.sin(n),u=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let c=a*u,p=a*f,m=o*u,x=o*f;e[0]=l*u,e[4]=-l*f,e[8]=h,e[1]=p+m*h,e[5]=c-x*h,e[9]=-o*l,e[2]=x-c*h,e[6]=m+p*h,e[10]=a*l}else if(t.order==="YXZ"){let c=l*u,p=l*f,m=h*u,x=h*f;e[0]=c+x*o,e[4]=m*o-p,e[8]=a*h,e[1]=a*f,e[5]=a*u,e[9]=-o,e[2]=p*o-m,e[6]=x+c*o,e[10]=a*l}else if(t.order==="ZXY"){let c=l*u,p=l*f,m=h*u,x=h*f;e[0]=c-x*o,e[4]=-a*f,e[8]=m+p*o,e[1]=p+m*o,e[5]=a*u,e[9]=x-c*o,e[2]=-a*h,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let c=a*u,p=a*f,m=o*u,x=o*f;e[0]=l*u,e[4]=m*h-p,e[8]=c*h+x,e[1]=l*f,e[5]=x*h+c,e[9]=p*h-m,e[2]=-h,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let c=a*l,p=a*h,m=o*l,x=o*h;e[0]=l*u,e[4]=x-c*f,e[8]=m*f+p,e[1]=f,e[5]=a*u,e[9]=-o*u,e[2]=-h*u,e[6]=p*f+m,e[10]=c-x*f}else if(t.order==="XZY"){let c=a*l,p=a*h,m=o*l,x=o*h;e[0]=l*u,e[4]=-f,e[8]=h*u,e[1]=c*f+x,e[5]=a*u,e[9]=p*f-m,e[2]=m*f-p,e[6]=o*u,e[10]=x*f+c}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Jd,t,Kd)}lookAt(t,e,i){let n=this.elements;return yi.subVectors(t,e),yi.lengthSq()===0&&(yi.z=1),yi.normalize(),In.crossVectors(i,yi),In.lengthSq()===0&&(Math.abs(i.z)===1?yi.x+=1e-4:yi.z+=1e-4,yi.normalize(),In.crossVectors(i,yi)),In.normalize(),qr.crossVectors(yi,In),n[0]=In.x,n[4]=qr.x,n[8]=yi.x,n[1]=In.y,n[5]=qr.y,n[9]=yi.y,n[2]=In.z,n[6]=qr.z,n[10]=yi.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,a=i[0],o=i[4],l=i[8],h=i[12],u=i[1],f=i[5],c=i[9],p=i[13],m=i[2],x=i[6],g=i[10],d=i[14],_=i[3],y=i[7],v=i[11],w=i[15],S=n[0],A=n[4],C=n[8],b=n[12],M=n[1],P=n[5],D=n[9],N=n[13],O=n[2],q=n[6],G=n[10],st=n[14],W=n[3],X=n[7],ct=n[11],dt=n[15];return r[0]=a*S+o*M+l*O+h*W,r[4]=a*A+o*P+l*q+h*X,r[8]=a*C+o*D+l*G+h*ct,r[12]=a*b+o*N+l*st+h*dt,r[1]=u*S+f*M+c*O+p*W,r[5]=u*A+f*P+c*q+p*X,r[9]=u*C+f*D+c*G+p*ct,r[13]=u*b+f*N+c*st+p*dt,r[2]=m*S+x*M+g*O+d*W,r[6]=m*A+x*P+g*q+d*X,r[10]=m*C+x*D+g*G+d*ct,r[14]=m*b+x*N+g*st+d*dt,r[3]=_*S+y*M+v*O+w*W,r[7]=_*A+y*P+v*q+w*X,r[11]=_*C+y*D+v*G+w*ct,r[15]=_*b+y*N+v*st+w*dt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[12],a=t[1],o=t[5],l=t[9],h=t[13],u=t[2],f=t[6],c=t[10],p=t[14],m=t[3],x=t[7],g=t[11],d=t[15];return m*(+r*l*f-n*h*f-r*o*c+i*h*c+n*o*p-i*l*p)+x*(+e*l*p-e*h*c+r*a*c-n*a*p+n*h*u-r*l*u)+g*(+e*h*f-e*o*p-r*a*f+i*a*p+r*o*u-i*h*u)+d*(-n*o*u-e*l*f+e*o*c+n*a*f-i*a*c+i*l*u)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],a=t[4],o=t[5],l=t[6],h=t[7],u=t[8],f=t[9],c=t[10],p=t[11],m=t[12],x=t[13],g=t[14],d=t[15],_=f*g*h-x*c*h+x*l*p-o*g*p-f*l*d+o*c*d,y=m*c*h-u*g*h-m*l*p+a*g*p+u*l*d-a*c*d,v=u*x*h-m*f*h+m*o*p-a*x*p-u*o*d+a*f*d,w=m*f*l-u*x*l-m*o*c+a*x*c+u*o*g-a*f*g,S=e*_+i*y+n*v+r*w;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/S;return t[0]=_*A,t[1]=(x*c*r-f*g*r-x*n*p+i*g*p+f*n*d-i*c*d)*A,t[2]=(o*g*r-x*l*r+x*n*h-i*g*h-o*n*d+i*l*d)*A,t[3]=(f*l*r-o*c*r-f*n*h+i*c*h+o*n*p-i*l*p)*A,t[4]=y*A,t[5]=(u*g*r-m*c*r+m*n*p-e*g*p-u*n*d+e*c*d)*A,t[6]=(m*l*r-a*g*r-m*n*h+e*g*h+a*n*d-e*l*d)*A,t[7]=(a*c*r-u*l*r+u*n*h-e*c*h-a*n*p+e*l*p)*A,t[8]=v*A,t[9]=(m*f*r-u*x*r-m*i*p+e*x*p+u*i*d-e*f*d)*A,t[10]=(a*x*r-m*o*r+m*i*h-e*x*h-a*i*d+e*o*d)*A,t[11]=(u*o*r-a*f*r-u*i*h+e*f*h+a*i*p-e*o*p)*A,t[12]=w*A,t[13]=(u*x*n-m*f*n+m*i*c-e*x*c-u*i*g+e*f*g)*A,t[14]=(m*o*n-a*x*n-m*i*l+e*x*l+a*i*g-e*o*g)*A,t[15]=(a*f*n-u*o*n+u*i*l-e*f*l-a*i*c+e*o*c)*A,this}scale(t){let e=this.elements,i=t.x,n=t.y,r=t.z;return e[0]*=i,e[4]*=n,e[8]*=r,e[1]*=i,e[5]*=n,e[9]*=r,e[2]*=i,e[6]*=n,e[10]*=r,e[3]*=i,e[7]*=n,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),n=Math.sin(e),r=1-i,a=t.x,o=t.y,l=t.z,h=r*a,u=r*o;return this.set(h*a+i,h*o-n*l,h*l+n*o,0,h*o+n*l,u*o+i,u*l-n*a,0,h*l-n*o,u*l+n*a,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,r,a){return this.set(1,i,r,0,t,1,a,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){let n=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,h=r+r,u=a+a,f=o+o,c=r*h,p=r*u,m=r*f,x=a*u,g=a*f,d=o*f,_=l*h,y=l*u,v=l*f,w=i.x,S=i.y,A=i.z;return n[0]=(1-(x+d))*w,n[1]=(p+v)*w,n[2]=(m-y)*w,n[3]=0,n[4]=(p-v)*S,n[5]=(1-(c+d))*S,n[6]=(g+_)*S,n[7]=0,n[8]=(m+y)*A,n[9]=(g-_)*A,n[10]=(1-(c+x))*A,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){let n=this.elements,r=_s.set(n[0],n[1],n[2]).length(),a=_s.set(n[4],n[5],n[6]).length(),o=_s.set(n[8],n[9],n[10]).length();this.determinant()<0&&(r=-r),t.x=n[12],t.y=n[13],t.z=n[14],Oi.copy(this);let h=1/r,u=1/a,f=1/o;return Oi.elements[0]*=h,Oi.elements[1]*=h,Oi.elements[2]*=h,Oi.elements[4]*=u,Oi.elements[5]*=u,Oi.elements[6]*=u,Oi.elements[8]*=f,Oi.elements[9]*=f,Oi.elements[10]*=f,e.setFromRotationMatrix(Oi),i.x=r,i.y=a,i.z=o,this}makePerspective(t,e,i,n,r,a,o=xn){let l=this.elements,h=2*r/(e-t),u=2*r/(i-n),f=(e+t)/(e-t),c=(i+n)/(i-n),p,m;if(o===xn)p=-(a+r)/(a-r),m=-2*a*r/(a-r);else if(o===Sa)p=-a/(a-r),m=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=u,l[9]=c,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,n,r,a,o=xn){let l=this.elements,h=1/(e-t),u=1/(i-n),f=1/(a-r),c=(e+t)*h,p=(i+n)*u,m,x;if(o===xn)m=(a+r)*f,x=-2*f;else if(o===Sa)m=r*f,x=-1*f;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*h,l[4]=0,l[8]=0,l[12]=-c,l[1]=0,l[5]=2*u,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=x,l[14]=-m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},_s=new L,Oi=new Yt,Jd=new L(0,0,0),Kd=new L(1,1,1),In=new L,qr=new L,yi=new L,$h=new Yt,Zh=new Qi,Ri=class s{constructor(t=0,e=0,i=0,n=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let n=t.elements,r=n[0],a=n[4],o=n[8],l=n[1],h=n[5],u=n[9],f=n[2],c=n[6],p=n[10];switch(e){case"XYZ":this._y=Math.asin(Xe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(c,h),this._z=0);break;case"YXZ":this._x=Math.asin(-Xe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,h)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(Xe(c,-1,1)),Math.abs(c)<.9999999?(this._y=Math.atan2(-f,p),this._z=Math.atan2(-a,h)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Xe(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(c,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,h));break;case"YZX":this._z=Math.asin(Xe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,h),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Xe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(c,h),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return $h.makeRotationFromQuaternion(t),this.setFromRotationMatrix($h,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Zh.setFromEuler(this),this.setFromQuaternion(Zh,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ri.DEFAULT_ORDER="XYZ";var Ca=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},jd=0,Jh=new L,Ms=new Qi,un=new Yt,Yr=new L,cr=new L,Qd=new L,tp=new Qi,Kh=new L(1,0,0),jh=new L(0,1,0),Qh=new L(0,0,1),tu={type:"added"},ep={type:"removed"},bs={type:"childadded",child:null},Wo={type:"childremoved",child:null},Fe=class s extends On{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:jd++}),this.uuid=us(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new L,e=new Ri,i=new Qi,n=new L(1,1,1);function r(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new Yt},normalMatrix:{value:new Wt}}),this.matrix=new Yt,this.matrixWorld=new Yt,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ca,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ms.setFromAxisAngle(t,e),this.quaternion.multiply(Ms),this}rotateOnWorldAxis(t,e){return Ms.setFromAxisAngle(t,e),this.quaternion.premultiply(Ms),this}rotateX(t){return this.rotateOnAxis(Kh,t)}rotateY(t){return this.rotateOnAxis(jh,t)}rotateZ(t){return this.rotateOnAxis(Qh,t)}translateOnAxis(t,e){return Jh.copy(t).applyQuaternion(this.quaternion),this.position.add(Jh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Kh,t)}translateY(t){return this.translateOnAxis(jh,t)}translateZ(t){return this.translateOnAxis(Qh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(un.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Yr.copy(t):Yr.set(t,e,i);let n=this.parent;this.updateWorldMatrix(!0,!1),cr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?un.lookAt(cr,Yr,this.up):un.lookAt(Yr,cr,this.up),this.quaternion.setFromRotationMatrix(un),n&&(un.extractRotation(n.matrixWorld),Ms.setFromRotationMatrix(un),this.quaternion.premultiply(Ms.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(tu),bs.child=t,this.dispatchEvent(bs),bs.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(ep),Wo.child=t,this.dispatchEvent(Wo),Wo.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),un.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),un.multiply(t.parent.matrixWorld)),t.applyMatrix4(un),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(tu),bs.child=t,this.dispatchEvent(bs),bs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){let a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let n=this.children;for(let r=0,a=n.length;r<a;r++)n[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(cr,t,Qd),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(cr,tp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let n=this.children;for(let r=0,a=n.length;r<a;r++)n[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let n={};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.castShadow===!0&&(n.castShadow=!0),this.receiveShadow===!0&&(n.receiveShadow=!0),this.visible===!1&&(n.visible=!1),this.frustumCulled===!1&&(n.frustumCulled=!1),this.renderOrder!==0&&(n.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(n.matrixAutoUpdate=!1),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.visibility=this._visibility,n.active=this._active,n.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.geometryCount=this._geometryCount,n.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere={center:n.boundingSphere.center.toArray(),radius:n.boundingSphere.radius}),this.boundingBox!==null&&(n.boundingBox={min:n.boundingBox.min.toArray(),max:n.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let h=0,u=l.length;h<u;h++){let f=l[h];r(t.shapes,f)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,h=this.material.length;l<h;l++)o.push(r(t.materials,this.material[l]));n.material=o}else n.material=r(t.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];n.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),h=a(t.textures),u=a(t.images),f=a(t.shapes),c=a(t.skeletons),p=a(t.animations),m=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),h.length>0&&(i.textures=h),u.length>0&&(i.images=u),f.length>0&&(i.shapes=f),c.length>0&&(i.skeletons=c),p.length>0&&(i.animations=p),m.length>0&&(i.nodes=m)}return i.object=n,i;function a(o){let l=[];for(let h in o){let u=o[h];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let n=t.children[i];this.add(n.clone())}return this}};Fe.DEFAULT_UP=new L(0,1,0);Fe.DEFAULT_MATRIX_AUTO_UPDATE=!0;Fe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Bi=new L,fn=new L,Xo=new L,dn=new L,Ss=new L,ws=new L,eu=new L,qo=new L,Yo=new L,$o=new L,Zo=new Te,Jo=new Te,Ko=new Te,ss=class s{constructor(t=new L,e=new L,i=new L){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),Bi.subVectors(t,e),n.cross(Bi);let r=n.lengthSq();return r>0?n.multiplyScalar(1/Math.sqrt(r)):n.set(0,0,0)}static getBarycoord(t,e,i,n,r){Bi.subVectors(n,e),fn.subVectors(i,e),Xo.subVectors(t,e);let a=Bi.dot(Bi),o=Bi.dot(fn),l=Bi.dot(Xo),h=fn.dot(fn),u=fn.dot(Xo),f=a*h-o*o;if(f===0)return r.set(0,0,0),null;let c=1/f,p=(h*l-o*u)*c,m=(a*u-o*l)*c;return r.set(1-p-m,m,p)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,dn)===null?!1:dn.x>=0&&dn.y>=0&&dn.x+dn.y<=1}static getInterpolation(t,e,i,n,r,a,o,l){return this.getBarycoord(t,e,i,n,dn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,dn.x),l.addScaledVector(a,dn.y),l.addScaledVector(o,dn.z),l)}static getInterpolatedAttribute(t,e,i,n,r,a){return Zo.setScalar(0),Jo.setScalar(0),Ko.setScalar(0),Zo.fromBufferAttribute(t,e),Jo.fromBufferAttribute(t,i),Ko.fromBufferAttribute(t,n),a.setScalar(0),a.addScaledVector(Zo,r.x),a.addScaledVector(Jo,r.y),a.addScaledVector(Ko,r.z),a}static isFrontFacing(t,e,i,n){return Bi.subVectors(i,e),fn.subVectors(t,e),Bi.cross(fn).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Bi.subVectors(this.c,this.b),fn.subVectors(this.a,this.b),Bi.cross(fn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,r){return s.getInterpolation(t,this.a,this.b,this.c,e,i,n,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,n=this.b,r=this.c,a,o;Ss.subVectors(n,i),ws.subVectors(r,i),qo.subVectors(t,i);let l=Ss.dot(qo),h=ws.dot(qo);if(l<=0&&h<=0)return e.copy(i);Yo.subVectors(t,n);let u=Ss.dot(Yo),f=ws.dot(Yo);if(u>=0&&f<=u)return e.copy(n);let c=l*f-u*h;if(c<=0&&l>=0&&u<=0)return a=l/(l-u),e.copy(i).addScaledVector(Ss,a);$o.subVectors(t,r);let p=Ss.dot($o),m=ws.dot($o);if(m>=0&&p<=m)return e.copy(r);let x=p*h-l*m;if(x<=0&&h>=0&&m<=0)return o=h/(h-m),e.copy(i).addScaledVector(ws,o);let g=u*m-p*f;if(g<=0&&f-u>=0&&p-m>=0)return eu.subVectors(r,n),o=(f-u)/(f-u+(p-m)),e.copy(n).addScaledVector(eu,o);let d=1/(g+x+c);return a=x*d,o=c*d,e.copy(i).addScaledVector(Ss,a).addScaledVector(ws,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},pf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ln={h:0,s:0,l:0},$r={h:0,s:0,l:0};function jo(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var ft=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=oi){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ee.toWorkingColorSpace(this,e),this}setRGB(t,e,i,n=ee.workingColorSpace){return this.r=t,this.g=e,this.b=i,ee.toWorkingColorSpace(this,n),this}setHSL(t,e,i,n=ee.workingColorSpace){if(t=Vd(t,1),e=Xe(e,0,1),i=Xe(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,a=2*i-r;this.r=jo(a,r,t+1/3),this.g=jo(a,r,t),this.b=jo(a,r,t-1/3)}return ee.toWorkingColorSpace(this,n),this}setStyle(t,e=oi){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=n[1],o=n[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=n[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=oi){let i=pf[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=yn(t.r),this.g=yn(t.g),this.b=yn(t.b),this}copyLinearToSRGB(t){return this.r=Ds(t.r),this.g=Ds(t.g),this.b=Ds(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=oi){return ee.fromWorkingColorSpace(Ke.copy(this),t),Math.round(Xe(Ke.r*255,0,255))*65536+Math.round(Xe(Ke.g*255,0,255))*256+Math.round(Xe(Ke.b*255,0,255))}getHexString(t=oi){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ee.workingColorSpace){ee.fromWorkingColorSpace(Ke.copy(this),e);let i=Ke.r,n=Ke.g,r=Ke.b,a=Math.max(i,n,r),o=Math.min(i,n,r),l,h,u=(o+a)/2;if(o===a)l=0,h=0;else{let f=a-o;switch(h=u<=.5?f/(a+o):f/(2-a-o),a){case i:l=(n-r)/f+(n<r?6:0);break;case n:l=(r-i)/f+2;break;case r:l=(i-n)/f+4;break}l/=6}return t.h=l,t.s=h,t.l=u,t}getRGB(t,e=ee.workingColorSpace){return ee.fromWorkingColorSpace(Ke.copy(this),e),t.r=Ke.r,t.g=Ke.g,t.b=Ke.b,t}getStyle(t=oi){ee.fromWorkingColorSpace(Ke.copy(this),t);let e=Ke.r,i=Ke.g,n=Ke.b;return t!==oi?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(Ln),this.setHSL(Ln.h+t,Ln.s+e,Ln.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Ln),t.getHSL($r);let i=No(Ln.h,$r.h,e),n=No(Ln.s,$r.s,e),r=No(Ln.l,$r.l,e);return this.setHSL(i,n,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,n=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*n,this.g=r[1]*e+r[4]*i+r[7]*n,this.b=r[2]*e+r[5]*i+r[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ke=new ft;ft.NAMES=pf;var ip=0,_n=class extends On{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ip++}),this.uuid=us(),this.name="",this.blending=Nn,this.side=zn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ml,this.blendDst=gl,this.blendEquation=ns,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ft(0,0,0),this.blendAlpha=0,this.depthFunc=Ns,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Oh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ms,this.stencilZFail=ms,this.stencilZPass=ms,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Nn&&(i.blending=this.blending),this.side!==zn&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==ml&&(i.blendSrc=this.blendSrc),this.blendDst!==gl&&(i.blendDst=this.blendDst),this.blendEquation!==ns&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Ns&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Oh&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ms&&(i.stencilFail=this.stencilFail),this.stencilZFail!==ms&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==ms&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=n(t.textures),a=n(t.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let n=e.length;i=new Array(n);for(let r=0;r!==n;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},he=class extends _n{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new ft(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ri,this.combine=Qu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Ne=new L,Zr=new rt,Ee=class{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Bh,this.updateRanges=[],this.gpuType=ki,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,r=this.itemSize;n<r;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Zr.fromBufferAttribute(this,e),Zr.applyMatrix3(t),this.setXY(e,Zr.x,Zr.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ne.fromBufferAttribute(this,e),Ne.applyMatrix3(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ne.fromBufferAttribute(this,e),Ne.applyMatrix4(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ne.fromBufferAttribute(this,e),Ne.applyNormalMatrix(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ne.fromBufferAttribute(this,e),Ne.transformDirection(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=ar(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=ai(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=ar(e,this.array)),e}setX(t,e){return this.normalized&&(e=ai(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=ar(e,this.array)),e}setY(t,e){return this.normalized&&(e=ai(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=ar(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ai(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=ar(e,this.array)),e}setW(t,e){return this.normalized&&(e=ai(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=ai(e,this.array),i=ai(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=ai(e,this.array),i=ai(i,this.array),n=ai(n,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,r){return t*=this.itemSize,this.normalized&&(e=ai(e,this.array),i=ai(i,this.array),n=ai(n,this.array),r=ai(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Bh&&(t.usage=this.usage),t}};var Bn=class extends Ee{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Hs=class extends Ee{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var jt=class extends Ee{constructor(t,e,i){super(new Float32Array(t),e,i)}},np=0,Ai=new Yt,Qo=new Fe,Ts=new L,vi=new tn,hr=new tn,Ge=new L,xe=class s extends On{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:np++}),this.uuid=us(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(df(t)?Hs:Bn)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Wt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Ai.makeRotationFromQuaternion(t),this.applyMatrix4(Ai),this}rotateX(t){return Ai.makeRotationX(t),this.applyMatrix4(Ai),this}rotateY(t){return Ai.makeRotationY(t),this.applyMatrix4(Ai),this}rotateZ(t){return Ai.makeRotationZ(t),this.applyMatrix4(Ai),this}translate(t,e,i){return Ai.makeTranslation(t,e,i),this.applyMatrix4(Ai),this}scale(t,e,i){return Ai.makeScale(t,e,i),this.applyMatrix4(Ai),this}lookAt(t){return Qo.lookAt(t),Qo.updateMatrix(),this.applyMatrix4(Qo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ts).negate(),this.translate(Ts.x,Ts.y,Ts.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let n=0,r=t.length;n<r;n++){let a=t[n];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new jt(i,3))}else{for(let i=0,n=e.count;i<n;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new tn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){let r=e[i];vi.setFromBufferAttribute(r),this.morphTargetsRelative?(Ge.addVectors(this.boundingBox.min,vi.min),this.boundingBox.expandByPoint(Ge),Ge.addVectors(this.boundingBox.max,vi.max),this.boundingBox.expandByPoint(Ge)):(this.boundingBox.expandByPoint(vi.min),this.boundingBox.expandByPoint(vi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Mi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){let i=this.boundingSphere.center;if(vi.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];hr.setFromBufferAttribute(o),this.morphTargetsRelative?(Ge.addVectors(vi.min,hr.min),vi.expandByPoint(Ge),Ge.addVectors(vi.max,hr.max),vi.expandByPoint(Ge)):(vi.expandByPoint(hr.min),vi.expandByPoint(hr.max))}vi.getCenter(i);let n=0;for(let r=0,a=t.count;r<a;r++)Ge.fromBufferAttribute(t,r),n=Math.max(n,i.distanceToSquared(Ge));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let h=0,u=o.count;h<u;h++)Ge.fromBufferAttribute(o,h),l&&(Ts.fromBufferAttribute(t,h),Ge.add(Ts)),n=Math.max(n,i.distanceToSquared(Ge))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,n=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ee(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let C=0;C<i.count;C++)o[C]=new L,l[C]=new L;let h=new L,u=new L,f=new L,c=new rt,p=new rt,m=new rt,x=new L,g=new L;function d(C,b,M){h.fromBufferAttribute(i,C),u.fromBufferAttribute(i,b),f.fromBufferAttribute(i,M),c.fromBufferAttribute(r,C),p.fromBufferAttribute(r,b),m.fromBufferAttribute(r,M),u.sub(h),f.sub(h),p.sub(c),m.sub(c);let P=1/(p.x*m.y-m.x*p.y);isFinite(P)&&(x.copy(u).multiplyScalar(m.y).addScaledVector(f,-p.y).multiplyScalar(P),g.copy(f).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(P),o[C].add(x),o[b].add(x),o[M].add(x),l[C].add(g),l[b].add(g),l[M].add(g))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let C=0,b=_.length;C<b;++C){let M=_[C],P=M.start,D=M.count;for(let N=P,O=P+D;N<O;N+=3)d(t.getX(N+0),t.getX(N+1),t.getX(N+2))}let y=new L,v=new L,w=new L,S=new L;function A(C){w.fromBufferAttribute(n,C),S.copy(w);let b=o[C];y.copy(b),y.sub(w.multiplyScalar(w.dot(b))).normalize(),v.crossVectors(S,b);let P=v.dot(l[C])<0?-1:1;a.setXYZW(C,y.x,y.y,y.z,P)}for(let C=0,b=_.length;C<b;++C){let M=_[C],P=M.start,D=M.count;for(let N=P,O=P+D;N<O;N+=3)A(t.getX(N+0)),A(t.getX(N+1)),A(t.getX(N+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Ee(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let c=0,p=i.count;c<p;c++)i.setXYZ(c,0,0,0);let n=new L,r=new L,a=new L,o=new L,l=new L,h=new L,u=new L,f=new L;if(t)for(let c=0,p=t.count;c<p;c+=3){let m=t.getX(c+0),x=t.getX(c+1),g=t.getX(c+2);n.fromBufferAttribute(e,m),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,g),u.subVectors(a,r),f.subVectors(n,r),u.cross(f),o.fromBufferAttribute(i,m),l.fromBufferAttribute(i,x),h.fromBufferAttribute(i,g),o.add(u),l.add(u),h.add(u),i.setXYZ(m,o.x,o.y,o.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(g,h.x,h.y,h.z)}else for(let c=0,p=e.count;c<p;c+=3)n.fromBufferAttribute(e,c+0),r.fromBufferAttribute(e,c+1),a.fromBufferAttribute(e,c+2),u.subVectors(a,r),f.subVectors(n,r),u.cross(f),i.setXYZ(c+0,u.x,u.y,u.z),i.setXYZ(c+1,u.x,u.y,u.z),i.setXYZ(c+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Ge.fromBufferAttribute(t,e),Ge.normalize(),t.setXYZ(e,Ge.x,Ge.y,Ge.z)}toNonIndexed(){function t(o,l){let h=o.array,u=o.itemSize,f=o.normalized,c=new h.constructor(l.length*u),p=0,m=0;for(let x=0,g=l.length;x<g;x++){o.isInterleavedBufferAttribute?p=l[x]*o.data.stride+o.offset:p=l[x]*u;for(let d=0;d<u;d++)c[m++]=h[p++]}return new Ee(c,u,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,i=this.index.array,n=this.attributes;for(let o in n){let l=n[o],h=t(l,i);e.setAttribute(o,h)}let r=this.morphAttributes;for(let o in r){let l=[],h=r[o];for(let u=0,f=h.length;u<f;u++){let c=h[u],p=t(c,i);l.push(p)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let h=a[o];e.addGroup(h.start,h.count,h.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let h in l)l[h]!==void 0&&(t[h]=l[h]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let h=i[l];t.data.attributes[l]=h.toJSON(t.data)}let n={},r=!1;for(let l in this.morphAttributes){let h=this.morphAttributes[l],u=[];for(let f=0,c=h.length;f<c;f++){let p=h[f];u.push(p.toJSON(t.data))}u.length>0&&(n[l]=u,r=!0)}r&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone(e));let n=t.attributes;for(let h in n){let u=n[h];this.setAttribute(h,u.clone(e))}let r=t.morphAttributes;for(let h in r){let u=[],f=r[h];for(let c=0,p=f.length;c<p;c++)u.push(f[c].clone(e));this.morphAttributes[h]=u}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let h=0,u=a.length;h<u;h++){let f=a[h];this.addGroup(f.start,f.count,f.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},iu=new Yt,jn=new ks,Jr=new Mi,nu=new L,Kr=new L,jr=new L,Qr=new L,tl=new L,ta=new L,su=new L,ea=new L,Bt=class extends Fe{constructor(t=new xe,e=new he){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){let o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let i=this.geometry,n=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(n,t);let o=this.morphTargetInfluences;if(r&&o){ta.set(0,0,0);for(let l=0,h=r.length;l<h;l++){let u=o[l],f=r[l];u!==0&&(tl.fromBufferAttribute(f,t),a?ta.addScaledVector(tl,u):ta.addScaledVector(tl.sub(e),u))}e.add(ta)}return e}raycast(t,e){let i=this.geometry,n=this.material,r=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Jr.copy(i.boundingSphere),Jr.applyMatrix4(r),jn.copy(t.ray).recast(t.near),!(Jr.containsPoint(jn.origin)===!1&&(jn.intersectSphere(Jr,nu)===null||jn.origin.distanceToSquared(nu)>(t.far-t.near)**2))&&(iu.copy(r).invert(),jn.copy(t.ray).applyMatrix4(iu),!(i.boundingBox!==null&&jn.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,jn)))}_computeIntersections(t,e,i){let n,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,h=r.attributes.uv,u=r.attributes.uv1,f=r.attributes.normal,c=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,x=c.length;m<x;m++){let g=c[m],d=a[g.materialIndex],_=Math.max(g.start,p.start),y=Math.min(o.count,Math.min(g.start+g.count,p.start+p.count));for(let v=_,w=y;v<w;v+=3){let S=o.getX(v),A=o.getX(v+1),C=o.getX(v+2);n=ia(this,d,t,i,h,u,f,S,A,C),n&&(n.faceIndex=Math.floor(v/3),n.face.materialIndex=g.materialIndex,e.push(n))}}else{let m=Math.max(0,p.start),x=Math.min(o.count,p.start+p.count);for(let g=m,d=x;g<d;g+=3){let _=o.getX(g),y=o.getX(g+1),v=o.getX(g+2);n=ia(this,a,t,i,h,u,f,_,y,v),n&&(n.faceIndex=Math.floor(g/3),e.push(n))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,x=c.length;m<x;m++){let g=c[m],d=a[g.materialIndex],_=Math.max(g.start,p.start),y=Math.min(l.count,Math.min(g.start+g.count,p.start+p.count));for(let v=_,w=y;v<w;v+=3){let S=v,A=v+1,C=v+2;n=ia(this,d,t,i,h,u,f,S,A,C),n&&(n.faceIndex=Math.floor(v/3),n.face.materialIndex=g.materialIndex,e.push(n))}}else{let m=Math.max(0,p.start),x=Math.min(l.count,p.start+p.count);for(let g=m,d=x;g<d;g+=3){let _=g,y=g+1,v=g+2;n=ia(this,a,t,i,h,u,f,_,y,v),n&&(n.faceIndex=Math.floor(g/3),e.push(n))}}}};function sp(s,t,e,i,n,r,a,o){let l;if(t.side===Qe?l=i.intersectTriangle(a,r,n,!0,o):l=i.intersectTriangle(n,r,a,t.side===zn,o),l===null)return null;ea.copy(o),ea.applyMatrix4(s.matrixWorld);let h=e.ray.origin.distanceTo(ea);return h<e.near||h>e.far?null:{distance:h,point:ea.clone(),object:s}}function ia(s,t,e,i,n,r,a,o,l,h){s.getVertexPosition(o,Kr),s.getVertexPosition(l,jr),s.getVertexPosition(h,Qr);let u=sp(s,t,e,i,Kr,jr,Qr,su);if(u){let f=new L;ss.getBarycoord(su,Kr,jr,Qr,f),n&&(u.uv=ss.getInterpolatedAttribute(n,o,l,h,f,new rt)),r&&(u.uv1=ss.getInterpolatedAttribute(r,o,l,h,f,new rt)),a&&(u.normal=ss.getInterpolatedAttribute(a,o,l,h,f,new L),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));let c={a:o,b:l,c:h,normal:new L,materialIndex:0};ss.getNormal(Kr,jr,Qr,c.normal),u.face=c,u.barycoord=f}return u}var ii=class s extends xe{constructor(t=1,e=1,i=1,n=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:r,depthSegments:a};let o=this;n=Math.floor(n),r=Math.floor(r),a=Math.floor(a);let l=[],h=[],u=[],f=[],c=0,p=0;m("z","y","x",-1,-1,i,e,t,a,r,0),m("z","y","x",1,-1,i,e,-t,a,r,1),m("x","z","y",1,1,t,i,e,n,a,2),m("x","z","y",1,-1,t,i,-e,n,a,3),m("x","y","z",1,-1,t,e,i,n,r,4),m("x","y","z",-1,-1,t,e,-i,n,r,5),this.setIndex(l),this.setAttribute("position",new jt(h,3)),this.setAttribute("normal",new jt(u,3)),this.setAttribute("uv",new jt(f,2));function m(x,g,d,_,y,v,w,S,A,C,b){let M=v/A,P=w/C,D=v/2,N=w/2,O=S/2,q=A+1,G=C+1,st=0,W=0,X=new L;for(let ct=0;ct<G;ct++){let dt=ct*P-N;for(let Ut=0;Ut<q;Ut++){let Zt=Ut*M-D;X[x]=Zt*_,X[g]=dt*y,X[d]=O,h.push(X.x,X.y,X.z),X[x]=0,X[g]=0,X[d]=S>0?1:-1,u.push(X.x,X.y,X.z),f.push(Ut/A),f.push(1-ct/C),st+=1}}for(let ct=0;ct<C;ct++)for(let dt=0;dt<A;dt++){let Ut=c+dt+q*ct,Zt=c+dt+q*(ct+1),$=c+(dt+1)+q*(ct+1),it=c+(dt+1)+q*ct;l.push(Ut,Zt,it),l.push(Zt,$,it),W+=6}o.addGroup(p,W,b),p+=W,c+=st}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Vs(s){let t={};for(let e in s){t[e]={};for(let i in s[e]){let n=s[e][i];n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)?n.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone():Array.isArray(n)?t[e][i]=n.slice():t[e][i]=n}}return t}function ti(s){let t={};for(let e=0;e<s.length;e++){let i=Vs(s[e]);for(let n in i)t[n]=i[n]}return t}function rp(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function mf(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ee.workingColorSpace}var Hn={clone:Vs,merge:ti},ap=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,op=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ye=class extends _n{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ap,this.fragmentShader=op,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Vs(t.uniforms),this.uniformsGroups=rp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let n in this.uniforms){let a=this.uniforms[n].value;a&&a.isTexture?e.uniforms[n]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[n]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[n]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[n]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[n]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[n]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[n]={type:"m4",value:a.toArray()}:e.uniforms[n]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}},Ra=class extends Fe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Yt,this.projectionMatrix=new Yt,this.projectionMatrixInverse=new Yt,this.coordinateSystem=xn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Dn=new L,ru=new rt,au=new rt,je=class extends Ra{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=wa*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Uo*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return wa*2*Math.atan(Math.tan(Uo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Dn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Dn.x,Dn.y).multiplyScalar(-t/Dn.z),Dn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Dn.x,Dn.y).multiplyScalar(-t/Dn.z)}getViewSize(t,e){return this.getViewBounds(t,ru,au),e.subVectors(au,ru)}setViewOffset(t,e,i,n,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Uo*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,r=-.5*n,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,h=a.fullHeight;r+=a.offsetX*n/l,e-=a.offsetY*i/h,n*=a.width/l,i*=a.height/h}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+n,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Es=-90,As=1,nc=class extends Fe{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new je(Es,As,t,e);n.layers=this.layers,this.add(n);let r=new je(Es,As,t,e);r.layers=this.layers,this.add(r);let a=new je(Es,As,t,e);a.layers=this.layers,this.add(a);let o=new je(Es,As,t,e);o.layers=this.layers,this.add(o);let l=new je(Es,As,t,e);l.layers=this.layers,this.add(l);let h=new je(Es,As,t,e);h.layers=this.layers,this.add(h)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,n,r,a,o,l]=e;for(let h of e)this.remove(h);if(t===xn)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Sa)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let h of e)this.add(h),h.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,h,u]=this.children,f=t.getRenderTarget(),c=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let x=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,n),t.render(e,r),t.setRenderTarget(i,1,n),t.render(e,a),t.setRenderTarget(i,2,n),t.render(e,o),t.setRenderTarget(i,3,n),t.render(e,l),t.setRenderTarget(i,4,n),t.render(e,h),i.texture.generateMipmaps=x,t.setRenderTarget(i,5,n),t.render(e,u),t.setRenderTarget(f,c,p),t.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},Pa=class extends hi{constructor(t,e,i,n,r,a,o,l,h,u){t=t!==void 0?t:[],e=e!==void 0?e:Fs,super(t,e,i,n,r,a,o,l,h,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},sc=class extends qe{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new Pa(n,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Ki}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},n=new ii(5,5,5),r=new ye({name:"CubemapFromEquirect",uniforms:Vs(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Qe,blending:ji});r.uniforms.tEquirect.value=e;let a=new Bt(n,r),o=e.minFilter;return e.minFilter===gn&&(e.minFilter=Ki),new nc(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,i,n){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,n);t.setRenderTarget(r)}},el=new L,lp=new L,cp=new Wt,mn=class{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let n=el.subVectors(i,e).cross(lp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let i=t.delta(el),n=this.normal.dot(i);if(n===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/n;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||cp.getNormalMatrix(t),n=this.coplanarPoint(el).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Qn=new Mi,na=new L,br=class{constructor(t=new mn,e=new mn,i=new mn,n=new mn,r=new mn,a=new mn){this.planes=[t,e,i,n,r,a]}set(t,e,i,n,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(n),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=xn){let i=this.planes,n=t.elements,r=n[0],a=n[1],o=n[2],l=n[3],h=n[4],u=n[5],f=n[6],c=n[7],p=n[8],m=n[9],x=n[10],g=n[11],d=n[12],_=n[13],y=n[14],v=n[15];if(i[0].setComponents(l-r,c-h,g-p,v-d).normalize(),i[1].setComponents(l+r,c+h,g+p,v+d).normalize(),i[2].setComponents(l+a,c+u,g+m,v+_).normalize(),i[3].setComponents(l-a,c-u,g-m,v-_).normalize(),i[4].setComponents(l-o,c-f,g-x,v-y).normalize(),e===xn)i[5].setComponents(l+o,c+f,g+x,v+y).normalize();else if(e===Sa)i[5].setComponents(o,f,x,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Qn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Qn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Qn)}intersectsSprite(t){return Qn.center.set(0,0,0),Qn.radius=.7071067811865476,Qn.applyMatrix4(t.matrixWorld),this.intersectsSphere(Qn)}intersectsSphere(t){let e=this.planes,i=t.center,n=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let n=e[i];if(na.x=n.normal.x>0?t.max.x:t.min.x,na.y=n.normal.y>0?t.max.y:t.min.y,na.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(na)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function gf(){let s=null,t=!1,e=null,i=null;function n(r,a){e(r,a),i=s.requestAnimationFrame(n)}return{start:function(){t!==!0&&e!==null&&(i=s.requestAnimationFrame(n),t=!0)},stop:function(){s.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function hp(s){let t=new WeakMap;function e(o,l){let h=o.array,u=o.usage,f=h.byteLength,c=s.createBuffer();s.bindBuffer(l,c),s.bufferData(l,h,u),o.onUploadCallback();let p;if(h instanceof Float32Array)p=s.FLOAT;else if(h instanceof Uint16Array)o.isFloat16BufferAttribute?p=s.HALF_FLOAT:p=s.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=s.SHORT;else if(h instanceof Uint32Array)p=s.UNSIGNED_INT;else if(h instanceof Int32Array)p=s.INT;else if(h instanceof Int8Array)p=s.BYTE;else if(h instanceof Uint8Array)p=s.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:c,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:o.version,size:f}}function i(o,l,h){let u=l.array,f=l.updateRanges;if(s.bindBuffer(h,o),f.length===0)s.bufferSubData(h,0,u);else{f.sort((p,m)=>p.start-m.start);let c=0;for(let p=1;p<f.length;p++){let m=f[c],x=f[p];x.start<=m.start+m.count+1?m.count=Math.max(m.count,x.start+x.count-m.start):(++c,f[c]=x)}f.length=c+1;for(let p=0,m=f.length;p<m;p++){let x=f[p];s.bufferSubData(h,x.start*u.BYTES_PER_ELEMENT,u,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function n(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let u=t.get(o);(!u||u.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let h=t.get(o);if(h===void 0)t.set(o,e(o,l));else if(h.version<o.version){if(h.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,o,l),h.version=o.version}}return{get:n,remove:r,update:a}}var Pi=class s extends xe{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};let r=t/2,a=e/2,o=Math.floor(i),l=Math.floor(n),h=o+1,u=l+1,f=t/o,c=e/l,p=[],m=[],x=[],g=[];for(let d=0;d<u;d++){let _=d*c-a;for(let y=0;y<h;y++){let v=y*f-r;m.push(v,-_,0),x.push(0,0,1),g.push(y/o),g.push(1-d/l)}}for(let d=0;d<l;d++)for(let _=0;_<o;_++){let y=_+h*d,v=_+h*(d+1),w=_+1+h*(d+1),S=_+1+h*d;p.push(y,v,S),p.push(v,w,S)}this.setIndex(p),this.setAttribute("position",new jt(m,3)),this.setAttribute("normal",new jt(x,3)),this.setAttribute("uv",new jt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}},up=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,fp=`#ifdef USE_ALPHAHASH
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
#endif`,dp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,pp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,mp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,gp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,xp=`#ifdef USE_AOMAP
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
#endif`,yp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,vp=`#ifdef USE_BATCHING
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
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,_p=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Mp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,bp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Sp=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,wp=`#ifdef USE_IRIDESCENCE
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
#endif`,Tp=`#ifdef USE_BUMPMAP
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
#endif`,Ep=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Ap=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Cp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Rp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Pp=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Ip=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Lp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Dp=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Up=`#define PI 3.141592653589793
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
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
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
} // validated`,Np=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Fp=`vec3 transformedNormal = objectNormal;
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
#endif`,zp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Op=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Bp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,kp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Hp="gl_FragColor = linearToOutputTexel( gl_FragColor );",Vp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Gp=`#ifdef USE_ENVMAP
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
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Wp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Xp=`#ifdef USE_ENVMAP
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
#endif`,qp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Yp=`#ifdef USE_ENVMAP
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
#endif`,$p=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Zp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Jp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Kp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,jp=`#ifdef USE_GRADIENTMAP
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
}`,Qp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,tm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,em=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,im=`uniform bool receiveShadow;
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
#endif`,nm=`#ifdef USE_ENVMAP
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
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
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
#endif`,sm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,rm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,am=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,om=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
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
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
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
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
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
#endif`,cm=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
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
		float v = 0.5 / ( gv + gl );
		return saturate(v);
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
	vec3 f0 = material.specularColor;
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
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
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
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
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
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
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
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,hm=`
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
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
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
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,um=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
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
#endif`,fm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,dm=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,pm=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,mm=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,gm=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,xm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,ym=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,vm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,_m=`#if defined( USE_POINTS_UV )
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
#endif`,Mm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,bm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Sm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,wm=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Tm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Em=`#ifdef USE_MORPHTARGETS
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
#endif`,Am=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Cm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Rm=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Pm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Im=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Lm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Dm=`#ifdef USE_NORMALMAP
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
#endif`,Um=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Nm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Fm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,zm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Om=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Bm=`vec3 packNormalToRGB( const in vec3 normal ) {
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
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,km=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Hm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Vm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Gm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Wm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Xm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,qm=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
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
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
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
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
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
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Ym=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,$m=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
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
#endif`,Zm=`float getShadowMask() {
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
	#if NUM_POINT_LIGHT_SHADOWS > 0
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
}`,Jm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Km=`#ifdef USE_SKINNING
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
#endif`,jm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Qm=`#ifdef USE_SKINNING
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
#endif`,t0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,e0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,i0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,n0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,s0=`#ifdef USE_TRANSMISSION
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
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,r0=`#ifdef USE_TRANSMISSION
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
#endif`,a0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,o0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,l0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,c0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,h0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,u0=`uniform sampler2D t2D;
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
}`,f0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,d0=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,p0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,m0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,g0=`#include <common>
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
}`,x0=`#if DEPTH_PACKING == 3200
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
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,y0=`#define DISTANCE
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
}`,v0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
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
	gl_FragColor = packDepthToRGBA( dist );
}`,_0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,M0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,b0=`uniform float scale;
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
}`,S0=`uniform vec3 diffuse;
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
}`,w0=`#include <common>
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
}`,T0=`uniform vec3 diffuse;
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
}`,E0=`#define LAMBERT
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
}`,A0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
}`,C0=`#define MATCAP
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
}`,R0=`#define MATCAP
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
}`,P0=`#define NORMAL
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
}`,I0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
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
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,L0=`#define PHONG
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
}`,D0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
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
}`,U0=`#define STANDARD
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
}`,N0=`#define STANDARD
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
#include <packing>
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
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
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
}`,F0=`#define TOON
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
}`,z0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
}`,O0=`uniform float size;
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
}`,B0=`uniform vec3 diffuse;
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
}`,k0=`#include <common>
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
}`,H0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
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
}`,V0=`uniform float rotation;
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
}`,G0=`uniform vec3 diffuse;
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
}`,Kt={alphahash_fragment:up,alphahash_pars_fragment:fp,alphamap_fragment:dp,alphamap_pars_fragment:pp,alphatest_fragment:mp,alphatest_pars_fragment:gp,aomap_fragment:xp,aomap_pars_fragment:yp,batching_pars_vertex:vp,batching_vertex:_p,begin_vertex:Mp,beginnormal_vertex:bp,bsdfs:Sp,iridescence_fragment:wp,bumpmap_pars_fragment:Tp,clipping_planes_fragment:Ep,clipping_planes_pars_fragment:Ap,clipping_planes_pars_vertex:Cp,clipping_planes_vertex:Rp,color_fragment:Pp,color_pars_fragment:Ip,color_pars_vertex:Lp,color_vertex:Dp,common:Up,cube_uv_reflection_fragment:Np,defaultnormal_vertex:Fp,displacementmap_pars_vertex:zp,displacementmap_vertex:Op,emissivemap_fragment:Bp,emissivemap_pars_fragment:kp,colorspace_fragment:Hp,colorspace_pars_fragment:Vp,envmap_fragment:Gp,envmap_common_pars_fragment:Wp,envmap_pars_fragment:Xp,envmap_pars_vertex:qp,envmap_physical_pars_fragment:nm,envmap_vertex:Yp,fog_vertex:$p,fog_pars_vertex:Zp,fog_fragment:Jp,fog_pars_fragment:Kp,gradientmap_pars_fragment:jp,lightmap_pars_fragment:Qp,lights_lambert_fragment:tm,lights_lambert_pars_fragment:em,lights_pars_begin:im,lights_toon_fragment:sm,lights_toon_pars_fragment:rm,lights_phong_fragment:am,lights_phong_pars_fragment:om,lights_physical_fragment:lm,lights_physical_pars_fragment:cm,lights_fragment_begin:hm,lights_fragment_maps:um,lights_fragment_end:fm,logdepthbuf_fragment:dm,logdepthbuf_pars_fragment:pm,logdepthbuf_pars_vertex:mm,logdepthbuf_vertex:gm,map_fragment:xm,map_pars_fragment:ym,map_particle_fragment:vm,map_particle_pars_fragment:_m,metalnessmap_fragment:Mm,metalnessmap_pars_fragment:bm,morphinstance_vertex:Sm,morphcolor_vertex:wm,morphnormal_vertex:Tm,morphtarget_pars_vertex:Em,morphtarget_vertex:Am,normal_fragment_begin:Cm,normal_fragment_maps:Rm,normal_pars_fragment:Pm,normal_pars_vertex:Im,normal_vertex:Lm,normalmap_pars_fragment:Dm,clearcoat_normal_fragment_begin:Um,clearcoat_normal_fragment_maps:Nm,clearcoat_pars_fragment:Fm,iridescence_pars_fragment:zm,opaque_fragment:Om,packing:Bm,premultiplied_alpha_fragment:km,project_vertex:Hm,dithering_fragment:Vm,dithering_pars_fragment:Gm,roughnessmap_fragment:Wm,roughnessmap_pars_fragment:Xm,shadowmap_pars_fragment:qm,shadowmap_pars_vertex:Ym,shadowmap_vertex:$m,shadowmask_pars_fragment:Zm,skinbase_vertex:Jm,skinning_pars_vertex:Km,skinning_vertex:jm,skinnormal_vertex:Qm,specularmap_fragment:t0,specularmap_pars_fragment:e0,tonemapping_fragment:i0,tonemapping_pars_fragment:n0,transmission_fragment:s0,transmission_pars_fragment:r0,uv_pars_fragment:a0,uv_pars_vertex:o0,uv_vertex:l0,worldpos_vertex:c0,background_vert:h0,background_frag:u0,backgroundCube_vert:f0,backgroundCube_frag:d0,cube_vert:p0,cube_frag:m0,depth_vert:g0,depth_frag:x0,distanceRGBA_vert:y0,distanceRGBA_frag:v0,equirect_vert:_0,equirect_frag:M0,linedashed_vert:b0,linedashed_frag:S0,meshbasic_vert:w0,meshbasic_frag:T0,meshlambert_vert:E0,meshlambert_frag:A0,meshmatcap_vert:C0,meshmatcap_frag:R0,meshnormal_vert:P0,meshnormal_frag:I0,meshphong_vert:L0,meshphong_frag:D0,meshphysical_vert:U0,meshphysical_frag:N0,meshtoon_vert:F0,meshtoon_frag:z0,points_vert:O0,points_frag:B0,shadow_vert:k0,shadow_frag:H0,sprite_vert:V0,sprite_frag:G0},pt={common:{diffuse:{value:new ft(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Wt}},envmap:{envMap:{value:null},envMapRotation:{value:new Wt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Wt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Wt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Wt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Wt},normalScale:{value:new rt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Wt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Wt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Wt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Wt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ft(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ft(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0},uvTransform:{value:new Wt}},sprite:{diffuse:{value:new ft(16777215)},opacity:{value:1},center:{value:new rt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}}},Ji={basic:{uniforms:ti([pt.common,pt.specularmap,pt.envmap,pt.aomap,pt.lightmap,pt.fog]),vertexShader:Kt.meshbasic_vert,fragmentShader:Kt.meshbasic_frag},lambert:{uniforms:ti([pt.common,pt.specularmap,pt.envmap,pt.aomap,pt.lightmap,pt.emissivemap,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.fog,pt.lights,{emissive:{value:new ft(0)}}]),vertexShader:Kt.meshlambert_vert,fragmentShader:Kt.meshlambert_frag},phong:{uniforms:ti([pt.common,pt.specularmap,pt.envmap,pt.aomap,pt.lightmap,pt.emissivemap,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.fog,pt.lights,{emissive:{value:new ft(0)},specular:{value:new ft(1118481)},shininess:{value:30}}]),vertexShader:Kt.meshphong_vert,fragmentShader:Kt.meshphong_frag},standard:{uniforms:ti([pt.common,pt.envmap,pt.aomap,pt.lightmap,pt.emissivemap,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.roughnessmap,pt.metalnessmap,pt.fog,pt.lights,{emissive:{value:new ft(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Kt.meshphysical_vert,fragmentShader:Kt.meshphysical_frag},toon:{uniforms:ti([pt.common,pt.aomap,pt.lightmap,pt.emissivemap,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.gradientmap,pt.fog,pt.lights,{emissive:{value:new ft(0)}}]),vertexShader:Kt.meshtoon_vert,fragmentShader:Kt.meshtoon_frag},matcap:{uniforms:ti([pt.common,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.fog,{matcap:{value:null}}]),vertexShader:Kt.meshmatcap_vert,fragmentShader:Kt.meshmatcap_frag},points:{uniforms:ti([pt.points,pt.fog]),vertexShader:Kt.points_vert,fragmentShader:Kt.points_frag},dashed:{uniforms:ti([pt.common,pt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Kt.linedashed_vert,fragmentShader:Kt.linedashed_frag},depth:{uniforms:ti([pt.common,pt.displacementmap]),vertexShader:Kt.depth_vert,fragmentShader:Kt.depth_frag},normal:{uniforms:ti([pt.common,pt.bumpmap,pt.normalmap,pt.displacementmap,{opacity:{value:1}}]),vertexShader:Kt.meshnormal_vert,fragmentShader:Kt.meshnormal_frag},sprite:{uniforms:ti([pt.sprite,pt.fog]),vertexShader:Kt.sprite_vert,fragmentShader:Kt.sprite_frag},background:{uniforms:{uvTransform:{value:new Wt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Kt.background_vert,fragmentShader:Kt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Wt}},vertexShader:Kt.backgroundCube_vert,fragmentShader:Kt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Kt.cube_vert,fragmentShader:Kt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Kt.equirect_vert,fragmentShader:Kt.equirect_frag},distanceRGBA:{uniforms:ti([pt.common,pt.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Kt.distanceRGBA_vert,fragmentShader:Kt.distanceRGBA_frag},shadow:{uniforms:ti([pt.lights,pt.fog,{color:{value:new ft(0)},opacity:{value:1}}]),vertexShader:Kt.shadow_vert,fragmentShader:Kt.shadow_frag}};Ji.physical={uniforms:ti([Ji.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Wt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Wt},clearcoatNormalScale:{value:new rt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Wt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Wt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Wt},sheen:{value:0},sheenColor:{value:new ft(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Wt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Wt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Wt},transmissionSamplerSize:{value:new rt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Wt},attenuationDistance:{value:0},attenuationColor:{value:new ft(0)},specularColor:{value:new ft(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Wt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Wt},anisotropyVector:{value:new rt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Wt}}]),vertexShader:Kt.meshphysical_vert,fragmentShader:Kt.meshphysical_frag};var sa={r:0,b:0,g:0},ts=new Ri,W0=new Yt;function X0(s,t,e,i,n,r,a){let o=new ft(0),l=r===!0?0:1,h,u,f=null,c=0,p=null;function m(_){let y=_.isScene===!0?_.background:null;return y&&y.isTexture&&(y=(_.backgroundBlurriness>0?e:t).get(y)),y}function x(_){let y=!1,v=m(_);v===null?d(o,l):v&&v.isColor&&(d(v,1),y=!0);let w=s.xr.getEnvironmentBlendMode();w==="additive"?i.buffers.color.setClear(0,0,0,1,a):w==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(s.autoClear||y)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function g(_,y){let v=m(y);v&&(v.isCubeTexture||v.mapping===no)?(u===void 0&&(u=new Bt(new ii(1,1,1),new ye({name:"BackgroundCubeMaterial",uniforms:Vs(Ji.backgroundCube.uniforms),vertexShader:Ji.backgroundCube.vertexShader,fragmentShader:Ji.backgroundCube.fragmentShader,side:Qe,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(w,S,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(u)),ts.copy(y.backgroundRotation),ts.x*=-1,ts.y*=-1,ts.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(ts.y*=-1,ts.z*=-1),u.material.uniforms.envMap.value=v,u.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(W0.makeRotationFromEuler(ts)),u.material.toneMapped=ee.getTransfer(v.colorSpace)!==pe,(f!==v||c!==v.version||p!==s.toneMapping)&&(u.material.needsUpdate=!0,f=v,c=v.version,p=s.toneMapping),u.layers.enableAll(),_.unshift(u,u.geometry,u.material,0,0,null)):v&&v.isTexture&&(h===void 0&&(h=new Bt(new Pi(2,2),new ye({name:"BackgroundMaterial",uniforms:Vs(Ji.background.uniforms),vertexShader:Ji.background.vertexShader,fragmentShader:Ji.background.fragmentShader,side:zn,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),Object.defineProperty(h.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(h)),h.material.uniforms.t2D.value=v,h.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,h.material.toneMapped=ee.getTransfer(v.colorSpace)!==pe,v.matrixAutoUpdate===!0&&v.updateMatrix(),h.material.uniforms.uvTransform.value.copy(v.matrix),(f!==v||c!==v.version||p!==s.toneMapping)&&(h.material.needsUpdate=!0,f=v,c=v.version,p=s.toneMapping),h.layers.enableAll(),_.unshift(h,h.geometry,h.material,0,0,null))}function d(_,y){_.getRGB(sa,mf(s)),i.buffers.color.setClear(sa.r,sa.g,sa.b,y,a)}return{getClearColor:function(){return o},setClearColor:function(_,y=1){o.set(_),l=y,d(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(_){l=_,d(o,l)},render:x,addToRenderList:g}}function q0(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),i={},n=c(null),r=n,a=!1;function o(M,P,D,N,O){let q=!1,G=f(N,D,P);r!==G&&(r=G,h(r.object)),q=p(M,N,D,O),q&&m(M,N,D,O),O!==null&&t.update(O,s.ELEMENT_ARRAY_BUFFER),(q||a)&&(a=!1,v(M,P,D,N),O!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(O).buffer))}function l(){return s.createVertexArray()}function h(M){return s.bindVertexArray(M)}function u(M){return s.deleteVertexArray(M)}function f(M,P,D){let N=D.wireframe===!0,O=i[M.id];O===void 0&&(O={},i[M.id]=O);let q=O[P.id];q===void 0&&(q={},O[P.id]=q);let G=q[N];return G===void 0&&(G=c(l()),q[N]=G),G}function c(M){let P=[],D=[],N=[];for(let O=0;O<e;O++)P[O]=0,D[O]=0,N[O]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:D,attributeDivisors:N,object:M,attributes:{},index:null}}function p(M,P,D,N){let O=r.attributes,q=P.attributes,G=0,st=D.getAttributes();for(let W in st)if(st[W].location>=0){let ct=O[W],dt=q[W];if(dt===void 0&&(W==="instanceMatrix"&&M.instanceMatrix&&(dt=M.instanceMatrix),W==="instanceColor"&&M.instanceColor&&(dt=M.instanceColor)),ct===void 0||ct.attribute!==dt||dt&&ct.data!==dt.data)return!0;G++}return r.attributesNum!==G||r.index!==N}function m(M,P,D,N){let O={},q=P.attributes,G=0,st=D.getAttributes();for(let W in st)if(st[W].location>=0){let ct=q[W];ct===void 0&&(W==="instanceMatrix"&&M.instanceMatrix&&(ct=M.instanceMatrix),W==="instanceColor"&&M.instanceColor&&(ct=M.instanceColor));let dt={};dt.attribute=ct,ct&&ct.data&&(dt.data=ct.data),O[W]=dt,G++}r.attributes=O,r.attributesNum=G,r.index=N}function x(){let M=r.newAttributes;for(let P=0,D=M.length;P<D;P++)M[P]=0}function g(M){d(M,0)}function d(M,P){let D=r.newAttributes,N=r.enabledAttributes,O=r.attributeDivisors;D[M]=1,N[M]===0&&(s.enableVertexAttribArray(M),N[M]=1),O[M]!==P&&(s.vertexAttribDivisor(M,P),O[M]=P)}function _(){let M=r.newAttributes,P=r.enabledAttributes;for(let D=0,N=P.length;D<N;D++)P[D]!==M[D]&&(s.disableVertexAttribArray(D),P[D]=0)}function y(M,P,D,N,O,q,G){G===!0?s.vertexAttribIPointer(M,P,D,O,q):s.vertexAttribPointer(M,P,D,N,O,q)}function v(M,P,D,N){x();let O=N.attributes,q=D.getAttributes(),G=P.defaultAttributeValues;for(let st in q){let W=q[st];if(W.location>=0){let X=O[st];if(X===void 0&&(st==="instanceMatrix"&&M.instanceMatrix&&(X=M.instanceMatrix),st==="instanceColor"&&M.instanceColor&&(X=M.instanceColor)),X!==void 0){let ct=X.normalized,dt=X.itemSize,Ut=t.get(X);if(Ut===void 0)continue;let Zt=Ut.buffer,$=Ut.type,it=Ut.bytesPerElement,Et=$===s.INT||$===s.UNSIGNED_INT||X.gpuType===$c;if(X.isInterleavedBufferAttribute){let ht=X.data,Dt=ht.stride,Ht=X.offset;if(ht.isInstancedInterleavedBuffer){for(let Ot=0;Ot<W.locationSize;Ot++)d(W.location+Ot,ht.meshPerAttribute);M.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=ht.meshPerAttribute*ht.count)}else for(let Ot=0;Ot<W.locationSize;Ot++)g(W.location+Ot);s.bindBuffer(s.ARRAY_BUFFER,Zt);for(let Ot=0;Ot<W.locationSize;Ot++)y(W.location+Ot,dt/W.locationSize,$,ct,Dt*it,(Ht+dt/W.locationSize*Ot)*it,Et)}else{if(X.isInstancedBufferAttribute){for(let ht=0;ht<W.locationSize;ht++)d(W.location+ht,X.meshPerAttribute);M.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=X.meshPerAttribute*X.count)}else for(let ht=0;ht<W.locationSize;ht++)g(W.location+ht);s.bindBuffer(s.ARRAY_BUFFER,Zt);for(let ht=0;ht<W.locationSize;ht++)y(W.location+ht,dt/W.locationSize,$,ct,dt*it,dt/W.locationSize*ht*it,Et)}}else if(G!==void 0){let ct=G[st];if(ct!==void 0)switch(ct.length){case 2:s.vertexAttrib2fv(W.location,ct);break;case 3:s.vertexAttrib3fv(W.location,ct);break;case 4:s.vertexAttrib4fv(W.location,ct);break;default:s.vertexAttrib1fv(W.location,ct)}}}}_()}function w(){C();for(let M in i){let P=i[M];for(let D in P){let N=P[D];for(let O in N)u(N[O].object),delete N[O];delete P[D]}delete i[M]}}function S(M){if(i[M.id]===void 0)return;let P=i[M.id];for(let D in P){let N=P[D];for(let O in N)u(N[O].object),delete N[O];delete P[D]}delete i[M.id]}function A(M){for(let P in i){let D=i[P];if(D[M.id]===void 0)continue;let N=D[M.id];for(let O in N)u(N[O].object),delete N[O];delete D[M.id]}}function C(){b(),a=!0,r!==n&&(r=n,h(r.object))}function b(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:o,reset:C,resetDefaultState:b,dispose:w,releaseStatesOfGeometry:S,releaseStatesOfProgram:A,initAttributes:x,enableAttribute:g,disableUnusedAttributes:_}}function Y0(s,t,e){let i;function n(h){i=h}function r(h,u){s.drawArrays(i,h,u),e.update(u,i,1)}function a(h,u,f){f!==0&&(s.drawArraysInstanced(i,h,u,f),e.update(u,i,f))}function o(h,u,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,h,0,u,0,f);let p=0;for(let m=0;m<f;m++)p+=u[m];e.update(p,i,1)}function l(h,u,f,c){if(f===0)return;let p=t.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<h.length;m++)a(h[m],u[m],c[m]);else{p.multiDrawArraysInstancedWEBGL(i,h,0,u,0,c,0,f);let m=0;for(let x=0;x<f;x++)m+=u[x]*c[x];e.update(m,i,1)}}this.setMode=n,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function $0(s,t,e,i){let n;function r(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let A=t.get("EXT_texture_filter_anisotropic");n=s.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function a(A){return!(A!==Ci&&i.convert(A)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){let C=A===bi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==vn&&i.convert(A)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==ki&&!C)}function l(A){if(A==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let h=e.precision!==void 0?e.precision:"highp",u=l(h);u!==h&&(console.warn("THREE.WebGLRenderer:",h,"not supported, using",u,"instead."),h=u);let f=e.logarithmicDepthBuffer===!0,c=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),p=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),m=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),d=s.getParameter(s.MAX_VERTEX_ATTRIBS),_=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),y=s.getParameter(s.MAX_VARYING_VECTORS),v=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),w=m>0,S=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:h,logarithmicDepthBuffer:f,reverseDepthBuffer:c,maxTextures:p,maxVertexTextures:m,maxTextureSize:x,maxCubemapSize:g,maxAttributes:d,maxVertexUniforms:_,maxVaryings:y,maxFragmentUniforms:v,vertexTextures:w,maxSamples:S}}function Z0(s){let t=this,e=null,i=0,n=!1,r=!1,a=new mn,o=new Wt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,c){let p=f.length!==0||c||i!==0||n;return n=c,i=f.length,p},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,c){e=u(f,c,0)},this.setState=function(f,c,p){let m=f.clippingPlanes,x=f.clipIntersection,g=f.clipShadows,d=s.get(f);if(!n||m===null||m.length===0||r&&!g)r?u(null):h();else{let _=r?0:i,y=_*4,v=d.clippingState||null;l.value=v,v=u(m,c,y,p);for(let w=0;w!==y;++w)v[w]=e[w];d.clippingState=v,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=_}};function h(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function u(f,c,p,m){let x=f!==null?f.length:0,g=null;if(x!==0){if(g=l.value,m!==!0||g===null){let d=p+x*4,_=c.matrixWorldInverse;o.getNormalMatrix(_),(g===null||g.length<d)&&(g=new Float32Array(d));for(let y=0,v=p;y!==x;++y,v+=4)a.copy(f[y]).applyMatrix4(_,o),a.normal.toArray(g,v),g[v+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}function J0(s){let t=new WeakMap;function e(a,o){return o===wl?a.mapping=Fs:o===Tl&&(a.mapping=zs),a}function i(a){if(a&&a.isTexture){let o=a.mapping;if(o===wl||o===Tl)if(t.has(a)){let l=t.get(a).texture;return e(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let h=new sc(l.height);return h.fromEquirectangularTexture(s,a),t.set(a,h),a.addEventListener("dispose",n),e(h.texture,a.mapping)}else return null}}return a}function n(a){let o=a.target;o.removeEventListener("dispose",n);let l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}var Gs=class extends Ra{constructor(t=-1,e=1,i=1,n=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2,r=i-t,a=i+t,o=n+e,l=n-e;if(this.view!==null&&this.view.enabled){let h=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=h*this.view.offsetX,a=r+h*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Ps=4,ou=[.125,.215,.35,.446,.526,.582],rs=20,il=new Gs,lu=new ft,nl=null,sl=0,rl=0,al=!1,is=(1+Math.sqrt(5))/2,Cs=1/is,cu=[new L(-is,Cs,0),new L(is,Cs,0),new L(-Cs,0,is),new L(Cs,0,is),new L(0,is,-Cs),new L(0,is,Cs),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)],Ws=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,n=100){nl=this._renderer.getRenderTarget(),sl=this._renderer.getActiveCubeFace(),rl=this._renderer.getActiveMipmapLevel(),al=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,i,n,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=fu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=uu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(nl,sl,rl),this._renderer.xr.enabled=al,t.scissorTest=!1,ra(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Fs||t.mapping===zs?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),nl=this._renderer.getRenderTarget(),sl=this._renderer.getActiveCubeFace(),rl=this._renderer.getActiveMipmapLevel(),al=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:Ki,minFilter:Ki,generateMipmaps:!1,type:bi,format:Ci,colorSpace:Zs,depthBuffer:!1},n=hu(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=hu(t,e,i);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=K0(r)),this._blurMaterial=j0(r,t,e)}return n}_compileMaterial(t){let e=new Bt(this._lodPlanes[0],t);this._renderer.compile(e,il)}_sceneToCubeUV(t,e,i,n){let o=new je(90,1,e,i),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,c=u.toneMapping;u.getClearColor(lu),u.toneMapping=Fn,u.autoClear=!1;let p=new he({name:"PMREM.Background",side:Qe,depthWrite:!1,depthTest:!1}),m=new Bt(new ii,p),x=!1,g=t.background;g?g.isColor&&(p.color.copy(g),t.background=null,x=!0):(p.color.copy(lu),x=!0);for(let d=0;d<6;d++){let _=d%3;_===0?(o.up.set(0,l[d],0),o.lookAt(h[d],0,0)):_===1?(o.up.set(0,0,l[d]),o.lookAt(0,h[d],0)):(o.up.set(0,l[d],0),o.lookAt(0,0,h[d]));let y=this._cubeSize;ra(n,_*y,d>2?y:0,y,y),u.setRenderTarget(n),x&&u.render(m,o),u.render(t,o)}m.geometry.dispose(),m.material.dispose(),u.toneMapping=c,u.autoClear=f,t.background=g}_textureToCubeUV(t,e){let i=this._renderer,n=t.mapping===Fs||t.mapping===zs;n?(this._cubemapMaterial===null&&(this._cubemapMaterial=fu()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=uu());let r=n?this._cubemapMaterial:this._equirectMaterial,a=new Bt(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;ra(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(a,il)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let n=this._lodPlanes.length;for(let r=1;r<n;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=cu[(n-r-1)%cu.length];this._blur(t,r-1,r,a,o)}e.autoClear=i}_blur(t,e,i,n,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,i,n,"latitudinal",r),this._halfBlur(a,t,i,i,n,"longitudinal",r)}_halfBlur(t,e,i,n,r,a,o){let l=this._renderer,h=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let u=3,f=new Bt(this._lodPlanes[n],h),c=h.uniforms,p=this._sizeLods[i]-1,m=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*rs-1),x=r/m,g=isFinite(r)?1+Math.floor(u*x):rs;g>rs&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${rs}`);let d=[],_=0;for(let A=0;A<rs;++A){let C=A/x,b=Math.exp(-C*C/2);d.push(b),A===0?_+=b:A<g&&(_+=2*b)}for(let A=0;A<d.length;A++)d[A]=d[A]/_;c.envMap.value=t.texture,c.samples.value=g,c.weights.value=d,c.latitudinal.value=a==="latitudinal",o&&(c.poleAxis.value=o);let{_lodMax:y}=this;c.dTheta.value=m,c.mipInt.value=y-i;let v=this._sizeLods[n],w=3*v*(n>y-Ps?n-y+Ps:0),S=4*(this._cubeSize-v);ra(e,w,S,3*v,2*v),l.setRenderTarget(e),l.render(f,il)}};function K0(s){let t=[],e=[],i=[],n=s,r=s-Ps+1+ou.length;for(let a=0;a<r;a++){let o=Math.pow(2,n);e.push(o);let l=1/o;a>s-Ps?l=ou[a-s+Ps-1]:a===0&&(l=0),i.push(l);let h=1/(o-2),u=-h,f=1+h,c=[u,u,f,u,f,f,u,u,f,f,u,f],p=6,m=6,x=3,g=2,d=1,_=new Float32Array(x*m*p),y=new Float32Array(g*m*p),v=new Float32Array(d*m*p);for(let S=0;S<p;S++){let A=S%3*2/3-1,C=S>2?0:-1,b=[A,C,0,A+2/3,C,0,A+2/3,C+1,0,A,C,0,A+2/3,C+1,0,A,C+1,0];_.set(b,x*m*S),y.set(c,g*m*S);let M=[S,S,S,S,S,S];v.set(M,d*m*S)}let w=new xe;w.setAttribute("position",new Ee(_,x)),w.setAttribute("uv",new Ee(y,g)),w.setAttribute("faceIndex",new Ee(v,d)),t.push(w),n>Ps&&n--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function hu(s,t,e){let i=new qe(s,t,e);return i.texture.mapping=no,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function ra(s,t,e,i,n){s.viewport.set(t,e,i,n),s.scissor.set(t,e,i,n)}function j0(s,t,e){let i=new Float32Array(rs),n=new L(0,1,0);return new ye({name:"SphericalGaussianBlur",defines:{n:rs,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:n}},vertexShader:eh(),fragmentShader:`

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
		`,blending:ji,depthTest:!1,depthWrite:!1})}function uu(){return new ye({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:eh(),fragmentShader:`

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
		`,blending:ji,depthTest:!1,depthWrite:!1})}function fu(){return new ye({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:eh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ji,depthTest:!1,depthWrite:!1})}function eh(){return`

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
	`}function Q0(s){let t=new WeakMap,e=null;function i(o){if(o&&o.isTexture){let l=o.mapping,h=l===wl||l===Tl,u=l===Fs||l===zs;if(h||u){let f=t.get(o),c=f!==void 0?f.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==c)return e===null&&(e=new Ws(s)),f=h?e.fromEquirectangular(o,f):e.fromCubemap(o,f),f.texture.pmremVersion=o.pmremVersion,t.set(o,f),f.texture;if(f!==void 0)return f.texture;{let p=o.image;return h&&p&&p.height>0||u&&p&&n(p)?(e===null&&(e=new Ws(s)),f=h?e.fromEquirectangular(o):e.fromCubemap(o),f.texture.pmremVersion=o.pmremVersion,t.set(o,f),o.addEventListener("dispose",r),f.texture):null}}}return o}function n(o){let l=0,h=6;for(let u=0;u<h;u++)o[u]!==void 0&&l++;return l===h}function r(o){let l=o.target;l.removeEventListener("dispose",r);let h=t.get(l);h!==void 0&&(t.delete(l),h.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:a}}function tg(s){let t={};function e(i){if(t[i]!==void 0)return t[i];let n;switch(i){case"WEBGL_depth_texture":n=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":n=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":n=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":n=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:n=s.getExtension(i)}return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let n=e(i);return n===null&&pr("THREE.WebGLRenderer: "+i+" extension not supported."),n}}}function eg(s,t,e,i){let n={},r=new WeakMap;function a(f){let c=f.target;c.index!==null&&t.remove(c.index);for(let m in c.attributes)t.remove(c.attributes[m]);for(let m in c.morphAttributes){let x=c.morphAttributes[m];for(let g=0,d=x.length;g<d;g++)t.remove(x[g])}c.removeEventListener("dispose",a),delete n[c.id];let p=r.get(c);p&&(t.remove(p),r.delete(c)),i.releaseStatesOfGeometry(c),c.isInstancedBufferGeometry===!0&&delete c._maxInstanceCount,e.memory.geometries--}function o(f,c){return n[c.id]===!0||(c.addEventListener("dispose",a),n[c.id]=!0,e.memory.geometries++),c}function l(f){let c=f.attributes;for(let m in c)t.update(c[m],s.ARRAY_BUFFER);let p=f.morphAttributes;for(let m in p){let x=p[m];for(let g=0,d=x.length;g<d;g++)t.update(x[g],s.ARRAY_BUFFER)}}function h(f){let c=[],p=f.index,m=f.attributes.position,x=0;if(p!==null){let _=p.array;x=p.version;for(let y=0,v=_.length;y<v;y+=3){let w=_[y+0],S=_[y+1],A=_[y+2];c.push(w,S,S,A,A,w)}}else if(m!==void 0){let _=m.array;x=m.version;for(let y=0,v=_.length/3-1;y<v;y+=3){let w=y+0,S=y+1,A=y+2;c.push(w,S,S,A,A,w)}}else return;let g=new(df(c)?Hs:Bn)(c,1);g.version=x;let d=r.get(f);d&&t.remove(d),r.set(f,g)}function u(f){let c=r.get(f);if(c){let p=f.index;p!==null&&c.version<p.version&&h(f)}else h(f);return r.get(f)}return{get:o,update:l,getWireframeAttribute:u}}function ig(s,t,e){let i;function n(c){i=c}let r,a;function o(c){r=c.type,a=c.bytesPerElement}function l(c,p){s.drawElements(i,p,r,c*a),e.update(p,i,1)}function h(c,p,m){m!==0&&(s.drawElementsInstanced(i,p,r,c*a,m),e.update(p,i,m))}function u(c,p,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,c,0,m);let g=0;for(let d=0;d<m;d++)g+=p[d];e.update(g,i,1)}function f(c,p,m,x){if(m===0)return;let g=t.get("WEBGL_multi_draw");if(g===null)for(let d=0;d<c.length;d++)h(c[d]/a,p[d],x[d]);else{g.multiDrawElementsInstancedWEBGL(i,p,0,r,c,0,x,0,m);let d=0;for(let _=0;_<m;_++)d+=p[_]*x[_];e.update(d,i,1)}}this.setMode=n,this.setIndex=o,this.render=l,this.renderInstances=h,this.renderMultiDraw=u,this.renderMultiDrawInstances=f}function ng(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function sg(s,t,e){let i=new WeakMap,n=new Te;function r(a,o,l){let h=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=u!==void 0?u.length:0,c=i.get(o);if(c===void 0||c.count!==f){let b=function(){A.dispose(),i.delete(o),o.removeEventListener("dispose",b)};c!==void 0&&c.texture.dispose();let p=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],d=o.morphAttributes.normal||[],_=o.morphAttributes.color||[],y=0;p===!0&&(y=1),m===!0&&(y=2),x===!0&&(y=3);let v=o.attributes.position.count*y,w=1;v>t.maxTextureSize&&(w=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let S=new Float32Array(v*w*4*f),A=new Aa(S,v,w,f);A.type=ki,A.needsUpdate=!0;let C=y*4;for(let M=0;M<f;M++){let P=g[M],D=d[M],N=_[M],O=v*w*4*M;for(let q=0;q<P.count;q++){let G=q*C;p===!0&&(n.fromBufferAttribute(P,q),S[O+G+0]=n.x,S[O+G+1]=n.y,S[O+G+2]=n.z,S[O+G+3]=0),m===!0&&(n.fromBufferAttribute(D,q),S[O+G+4]=n.x,S[O+G+5]=n.y,S[O+G+6]=n.z,S[O+G+7]=0),x===!0&&(n.fromBufferAttribute(N,q),S[O+G+8]=n.x,S[O+G+9]=n.y,S[O+G+10]=n.z,S[O+G+11]=N.itemSize===4?n.w:1)}}c={count:f,texture:A,size:new rt(v,w)},i.set(o,c),o.addEventListener("dispose",b)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let p=0;for(let x=0;x<h.length;x++)p+=h[x];let m=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(s,"morphTargetBaseInfluence",m),l.getUniforms().setValue(s,"morphTargetInfluences",h)}l.getUniforms().setValue(s,"morphTargetsTexture",c.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",c.size)}return{update:r}}function rg(s,t,e,i){let n=new WeakMap;function r(l){let h=i.render.frame,u=l.geometry,f=t.get(l,u);if(n.get(f)!==h&&(t.update(f),n.set(f,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),n.get(l)!==h&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),n.set(l,h))),l.isSkinnedMesh){let c=l.skeleton;n.get(c)!==h&&(c.update(),n.set(c,h))}return f}function a(){n=new WeakMap}function o(l){let h=l.target;h.removeEventListener("dispose",o),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:r,dispose:a}}var Ia=class extends hi{constructor(t,e,i,n,r,a,o,l,h,u=Ls){if(u!==Ls&&u!==Bs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&u===Ls&&(i=os),i===void 0&&u===Bs&&(i=Os),super(null,n,r,a,o,l,u,i,h),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:_i,this.minFilter=l!==void 0?l:_i,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},xf=new hi,du=new Ia(1,1),yf=new Aa,vf=new ic,_f=new Pa,pu=[],mu=[],gu=new Float32Array(16),xu=new Float32Array(9),yu=new Float32Array(4);function Js(s,t,e){let i=s[0];if(i<=0||i>0)return s;let n=t*e,r=pu[n];if(r===void 0&&(r=new Float32Array(n),pu[n]=r),t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Be(s,t){if(s.length!==t.length)return!1;for(let e=0,i=s.length;e<i;e++)if(s[e]!==t[e])return!1;return!0}function ke(s,t){for(let e=0,i=t.length;e<i;e++)s[e]=t[e]}function ro(s,t){let e=mu[t];e===void 0&&(e=new Int32Array(t),mu[t]=e);for(let i=0;i!==t;++i)e[i]=s.allocateTextureUnit();return e}function ag(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function og(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Be(e,t))return;s.uniform2fv(this.addr,t),ke(e,t)}}function lg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Be(e,t))return;s.uniform3fv(this.addr,t),ke(e,t)}}function cg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Be(e,t))return;s.uniform4fv(this.addr,t),ke(e,t)}}function hg(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(Be(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),ke(e,t)}else{if(Be(e,i))return;yu.set(i),s.uniformMatrix2fv(this.addr,!1,yu),ke(e,i)}}function ug(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(Be(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),ke(e,t)}else{if(Be(e,i))return;xu.set(i),s.uniformMatrix3fv(this.addr,!1,xu),ke(e,i)}}function fg(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(Be(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),ke(e,t)}else{if(Be(e,i))return;gu.set(i),s.uniformMatrix4fv(this.addr,!1,gu),ke(e,i)}}function dg(s,t){let e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function pg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Be(e,t))return;s.uniform2iv(this.addr,t),ke(e,t)}}function mg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Be(e,t))return;s.uniform3iv(this.addr,t),ke(e,t)}}function gg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Be(e,t))return;s.uniform4iv(this.addr,t),ke(e,t)}}function xg(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function yg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Be(e,t))return;s.uniform2uiv(this.addr,t),ke(e,t)}}function vg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Be(e,t))return;s.uniform3uiv(this.addr,t),ke(e,t)}}function _g(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Be(e,t))return;s.uniform4uiv(this.addr,t),ke(e,t)}}function Mg(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_2D_SHADOW?(du.compareFunction=ff,r=du):r=xf,e.setTexture2D(t||r,n)}function bg(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||vf,n)}function Sg(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTextureCube(t||_f,n)}function wg(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||yf,n)}function Tg(s){switch(s){case 5126:return ag;case 35664:return og;case 35665:return lg;case 35666:return cg;case 35674:return hg;case 35675:return ug;case 35676:return fg;case 5124:case 35670:return dg;case 35667:case 35671:return pg;case 35668:case 35672:return mg;case 35669:case 35673:return gg;case 5125:return xg;case 36294:return yg;case 36295:return vg;case 36296:return _g;case 35678:case 36198:case 36298:case 36306:case 35682:return Mg;case 35679:case 36299:case 36307:return bg;case 35680:case 36300:case 36308:case 36293:return Sg;case 36289:case 36303:case 36311:case 36292:return wg}}function Eg(s,t){s.uniform1fv(this.addr,t)}function Ag(s,t){let e=Js(t,this.size,2);s.uniform2fv(this.addr,e)}function Cg(s,t){let e=Js(t,this.size,3);s.uniform3fv(this.addr,e)}function Rg(s,t){let e=Js(t,this.size,4);s.uniform4fv(this.addr,e)}function Pg(s,t){let e=Js(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function Ig(s,t){let e=Js(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function Lg(s,t){let e=Js(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function Dg(s,t){s.uniform1iv(this.addr,t)}function Ug(s,t){s.uniform2iv(this.addr,t)}function Ng(s,t){s.uniform3iv(this.addr,t)}function Fg(s,t){s.uniform4iv(this.addr,t)}function zg(s,t){s.uniform1uiv(this.addr,t)}function Og(s,t){s.uniform2uiv(this.addr,t)}function Bg(s,t){s.uniform3uiv(this.addr,t)}function kg(s,t){s.uniform4uiv(this.addr,t)}function Hg(s,t,e){let i=this.cache,n=t.length,r=ro(e,n);Be(i,r)||(s.uniform1iv(this.addr,r),ke(i,r));for(let a=0;a!==n;++a)e.setTexture2D(t[a]||xf,r[a])}function Vg(s,t,e){let i=this.cache,n=t.length,r=ro(e,n);Be(i,r)||(s.uniform1iv(this.addr,r),ke(i,r));for(let a=0;a!==n;++a)e.setTexture3D(t[a]||vf,r[a])}function Gg(s,t,e){let i=this.cache,n=t.length,r=ro(e,n);Be(i,r)||(s.uniform1iv(this.addr,r),ke(i,r));for(let a=0;a!==n;++a)e.setTextureCube(t[a]||_f,r[a])}function Wg(s,t,e){let i=this.cache,n=t.length,r=ro(e,n);Be(i,r)||(s.uniform1iv(this.addr,r),ke(i,r));for(let a=0;a!==n;++a)e.setTexture2DArray(t[a]||yf,r[a])}function Xg(s){switch(s){case 5126:return Eg;case 35664:return Ag;case 35665:return Cg;case 35666:return Rg;case 35674:return Pg;case 35675:return Ig;case 35676:return Lg;case 5124:case 35670:return Dg;case 35667:case 35671:return Ug;case 35668:case 35672:return Ng;case 35669:case 35673:return Fg;case 5125:return zg;case 36294:return Og;case 36295:return Bg;case 36296:return kg;case 35678:case 36198:case 36298:case 36306:case 35682:return Hg;case 35679:case 36299:case 36307:return Vg;case 35680:case 36300:case 36308:case 36293:return Gg;case 36289:case 36303:case 36311:case 36292:return Wg}}var rc=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Tg(e.type)}},ac=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Xg(e.type)}},oc=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let n=this.seq;for(let r=0,a=n.length;r!==a;++r){let o=n[r];o.setValue(t,e[o.id],i)}}},ol=/(\w+)(\])?(\[|\.)?/g;function vu(s,t){s.seq.push(t),s.map[t.id]=t}function qg(s,t,e){let i=s.name,n=i.length;for(ol.lastIndex=0;;){let r=ol.exec(i),a=ol.lastIndex,o=r[1],l=r[2]==="]",h=r[3];if(l&&(o=o|0),h===void 0||h==="["&&a+2===n){vu(e,h===void 0?new rc(o,s,t):new ac(o,s,t));break}else{let f=e.map[o];f===void 0&&(f=new oc(o),vu(e,f)),e=f}}}var Us=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let n=0;n<i;++n){let r=t.getActiveUniform(e,n),a=t.getUniformLocation(e,r.name);qg(r,a,this)}}setValue(t,e,i,n){let r=this.map[e];r!==void 0&&r.setValue(t,i,n)}setOptional(t,e,i){let n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,n)}}static seqWithValue(t,e){let i=[];for(let n=0,r=t.length;n!==r;++n){let a=t[n];a.id in e&&i.push(a)}return i}};function _u(s,t,e){let i=s.createShader(t);return s.shaderSource(i,e),s.compileShader(i),i}var Yg=37297,$g=0;function Zg(s,t){let e=s.split(`
`),i=[],n=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=n;a<r;a++){let o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}var Mu=new Wt;function Jg(s){ee._getMatrix(Mu,ee.workingColorSpace,s);let t=`mat3( ${Mu.elements.map(e=>e.toFixed(4))} )`;switch(ee.getTransfer(s)){case so:return[t,"LinearTransferOETF"];case pe:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function bu(s,t,e){let i=s.getShaderParameter(t,s.COMPILE_STATUS),n=s.getShaderInfoLog(t).trim();if(i&&n==="")return"";let r=/ERROR: 0:(\d+)/.exec(n);if(r){let a=parseInt(r[1]);return e.toUpperCase()+`

`+n+`

`+Zg(s.getShaderSource(t),a)}else return n}function Kg(s,t){let e=Jg(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function jg(s,t){let e;switch(t){case Gc:e="Linear";break;case Wc:e="Reinhard";break;case Xc:e="Cineon";break;case Lr:e="ACESFilmic";break;case qc:e="AgX";break;case Yc:e="Neutral";break;case Rd:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var aa=new L;function Qg(){ee.getLuminanceCoefficients(aa);let s=aa.x.toFixed(4),t=aa.y.toFixed(4),e=aa.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function tx(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(mr).join(`
`)}function ex(s){let t=[];for(let e in s){let i=s[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function ix(s,t){let e={},i=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){let r=s.getActiveAttrib(t,n),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function mr(s){return s!==""}function Su(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function wu(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var nx=/^[ \t]*#include +<([\w\d./]+)>/gm;function lc(s){return s.replace(nx,rx)}var sx=new Map;function rx(s,t){let e=Kt[t];if(e===void 0){let i=sx.get(t);if(i!==void 0)e=Kt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return lc(e)}var ax=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Tu(s){return s.replace(ax,ox)}function ox(s,t,e,i){let n="";for(let r=parseInt(t);r<parseInt(e);r++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return n}function Eu(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function lx(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===ju?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===Vc?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===pn&&(t="SHADOWMAP_TYPE_VSM"),t}function cx(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case Fs:case zs:t="ENVMAP_TYPE_CUBE";break;case no:t="ENVMAP_TYPE_CUBE_UV";break}return t}function hx(s){let t="ENVMAP_MODE_REFLECTION";return s.envMap&&s.envMapMode===zs&&(t="ENVMAP_MODE_REFRACTION"),t}function ux(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case Qu:t="ENVMAP_BLENDING_MULTIPLY";break;case Ad:t="ENVMAP_BLENDING_MIX";break;case Cd:t="ENVMAP_BLENDING_ADD";break}return t}function fx(s){let t=s.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function dx(s,t,e,i){let n=s.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=lx(e),h=cx(e),u=hx(e),f=ux(e),c=fx(e),p=tx(e),m=ex(r),x=n.createProgram(),g,d,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(mr).join(`
`),g.length>0&&(g+=`
`),d=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(mr).join(`
`),d.length>0&&(d+=`
`)):(g=[Eu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(mr).join(`
`),d=[Eu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMap?"#define "+f:"",c?"#define CUBEUV_TEXEL_WIDTH "+c.texelWidth:"",c?"#define CUBEUV_TEXEL_HEIGHT "+c.texelHeight:"",c?"#define CUBEUV_MAX_MIP "+c.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Fn?"#define TONE_MAPPING":"",e.toneMapping!==Fn?Kt.tonemapping_pars_fragment:"",e.toneMapping!==Fn?jg("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Kt.colorspace_pars_fragment,Kg("linearToOutputTexel",e.outputColorSpace),Qg(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(mr).join(`
`)),a=lc(a),a=Su(a,e),a=wu(a,e),o=lc(o),o=Su(o,e),o=wu(o,e),a=Tu(a),o=Tu(o),e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,g=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,d=["#define varying in",e.glslVersion===kh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===kh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);let y=_+g+a,v=_+d+o,w=_u(n,n.VERTEX_SHADER,y),S=_u(n,n.FRAGMENT_SHADER,v);n.attachShader(x,w),n.attachShader(x,S),e.index0AttributeName!==void 0?n.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&n.bindAttribLocation(x,0,"position"),n.linkProgram(x);function A(P){if(s.debug.checkShaderErrors){let D=n.getProgramInfoLog(x).trim(),N=n.getShaderInfoLog(w).trim(),O=n.getShaderInfoLog(S).trim(),q=!0,G=!0;if(n.getProgramParameter(x,n.LINK_STATUS)===!1)if(q=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(n,x,w,S);else{let st=bu(n,w,"vertex"),W=bu(n,S,"fragment");console.error("THREE.WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(x,n.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+D+`
`+st+`
`+W)}else D!==""?console.warn("THREE.WebGLProgram: Program Info Log:",D):(N===""||O==="")&&(G=!1);G&&(P.diagnostics={runnable:q,programLog:D,vertexShader:{log:N,prefix:g},fragmentShader:{log:O,prefix:d}})}n.deleteShader(w),n.deleteShader(S),C=new Us(n,x),b=ix(n,x)}let C;this.getUniforms=function(){return C===void 0&&A(this),C};let b;this.getAttributes=function(){return b===void 0&&A(this),b};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=n.getProgramParameter(x,Yg)),M},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=$g++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=w,this.fragmentShader=S,this}var px=0,cc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,i=t.fragmentShader,n=this._getShaderStage(e),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(t);return a.has(n)===!1&&(a.add(n),n.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new hc(t),e.set(t,i)),i}},hc=class{constructor(t){this.id=px++,this.code=t,this.usedTimes=0}};function mx(s,t,e,i,n,r,a){let o=new Ca,l=new cc,h=new Set,u=[],f=n.logarithmicDepthBuffer,c=n.vertexTextures,p=n.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(b){return h.add(b),b===0?"uv":`uv${b}`}function g(b,M,P,D,N){let O=D.fog,q=N.geometry,G=b.isMeshStandardMaterial?D.environment:null,st=(b.isMeshStandardMaterial?e:t).get(b.envMap||G),W=st&&st.mapping===no?st.image.height:null,X=m[b.type];b.precision!==null&&(p=n.getMaxPrecision(b.precision),p!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",p,"instead."));let ct=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,dt=ct!==void 0?ct.length:0,Ut=0;q.morphAttributes.position!==void 0&&(Ut=1),q.morphAttributes.normal!==void 0&&(Ut=2),q.morphAttributes.color!==void 0&&(Ut=3);let Zt,$,it,Et;if(X){let me=Ji[X];Zt=me.vertexShader,$=me.fragmentShader}else Zt=b.vertexShader,$=b.fragmentShader,l.update(b),it=l.getVertexShaderID(b),Et=l.getFragmentShaderID(b);let ht=s.getRenderTarget(),Dt=s.state.buffers.depth.getReversed(),Ht=N.isInstancedMesh===!0,Ot=N.isBatchedMesh===!0,ae=!!b.map,j=!!b.matcap,ot=!!st,I=!!b.aoMap,It=!!b.lightMap,et=!!b.bumpMap,bt=!!b.normalMap,ut=!!b.displacementMap,Ft=!!b.emissiveMap,_t=!!b.metalnessMap,R=!!b.roughnessMap,T=b.anisotropy>0,B=b.clearcoat>0,Z=b.dispersion>0,Q=b.iridescence>0,J=b.sheen>0,At=b.transmission>0,mt=T&&!!b.anisotropyMap,Mt=B&&!!b.clearcoatMap,te=B&&!!b.clearcoatNormalMap,at=B&&!!b.clearcoatRoughnessMap,St=Q&&!!b.iridescenceMap,zt=Q&&!!b.iridescenceThicknessMap,kt=J&&!!b.sheenColorMap,wt=J&&!!b.sheenRoughnessMap,se=!!b.specularMap,Jt=!!b.specularColorMap,Me=!!b.specularIntensityMap,U=At&&!!b.transmissionMap,gt=At&&!!b.thicknessMap,Y=!!b.gradientMap,K=!!b.alphaMap,vt=b.alphaTest>0,xt=!!b.alphaHash,Xt=!!b.extensions,Le=Fn;b.toneMapped&&(ht===null||ht.isXRRenderTarget===!0)&&(Le=s.toneMapping);let Ze={shaderID:X,shaderType:b.type,shaderName:b.name,vertexShader:Zt,fragmentShader:$,defines:b.defines,customVertexShaderID:it,customFragmentShaderID:Et,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:p,batching:Ot,batchingColor:Ot&&N._colorsTexture!==null,instancing:Ht,instancingColor:Ht&&N.instanceColor!==null,instancingMorph:Ht&&N.morphTexture!==null,supportsVertexTextures:c,outputColorSpace:ht===null?s.outputColorSpace:ht.isXRRenderTarget===!0?ht.texture.colorSpace:Zs,alphaToCoverage:!!b.alphaToCoverage,map:ae,matcap:j,envMap:ot,envMapMode:ot&&st.mapping,envMapCubeUVHeight:W,aoMap:I,lightMap:It,bumpMap:et,normalMap:bt,displacementMap:c&&ut,emissiveMap:Ft,normalMapObjectSpace:bt&&b.normalMapType===Ud,normalMapTangentSpace:bt&&b.normalMapType===uf,metalnessMap:_t,roughnessMap:R,anisotropy:T,anisotropyMap:mt,clearcoat:B,clearcoatMap:Mt,clearcoatNormalMap:te,clearcoatRoughnessMap:at,dispersion:Z,iridescence:Q,iridescenceMap:St,iridescenceThicknessMap:zt,sheen:J,sheenColorMap:kt,sheenRoughnessMap:wt,specularMap:se,specularColorMap:Jt,specularIntensityMap:Me,transmission:At,transmissionMap:U,thicknessMap:gt,gradientMap:Y,opaque:b.transparent===!1&&b.blending===Nn&&b.alphaToCoverage===!1,alphaMap:K,alphaTest:vt,alphaHash:xt,combine:b.combine,mapUv:ae&&x(b.map.channel),aoMapUv:I&&x(b.aoMap.channel),lightMapUv:It&&x(b.lightMap.channel),bumpMapUv:et&&x(b.bumpMap.channel),normalMapUv:bt&&x(b.normalMap.channel),displacementMapUv:ut&&x(b.displacementMap.channel),emissiveMapUv:Ft&&x(b.emissiveMap.channel),metalnessMapUv:_t&&x(b.metalnessMap.channel),roughnessMapUv:R&&x(b.roughnessMap.channel),anisotropyMapUv:mt&&x(b.anisotropyMap.channel),clearcoatMapUv:Mt&&x(b.clearcoatMap.channel),clearcoatNormalMapUv:te&&x(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:at&&x(b.clearcoatRoughnessMap.channel),iridescenceMapUv:St&&x(b.iridescenceMap.channel),iridescenceThicknessMapUv:zt&&x(b.iridescenceThicknessMap.channel),sheenColorMapUv:kt&&x(b.sheenColorMap.channel),sheenRoughnessMapUv:wt&&x(b.sheenRoughnessMap.channel),specularMapUv:se&&x(b.specularMap.channel),specularColorMapUv:Jt&&x(b.specularColorMap.channel),specularIntensityMapUv:Me&&x(b.specularIntensityMap.channel),transmissionMapUv:U&&x(b.transmissionMap.channel),thicknessMapUv:gt&&x(b.thicknessMap.channel),alphaMapUv:K&&x(b.alphaMap.channel),vertexTangents:!!q.attributes.tangent&&(bt||T),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!q.attributes.uv&&(ae||K),fog:!!O,useFog:b.fog===!0,fogExp2:!!O&&O.isFogExp2,flatShading:b.flatShading===!0,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:f,reverseDepthBuffer:Dt,skinning:N.isSkinnedMesh===!0,morphTargets:q.morphAttributes.position!==void 0,morphNormals:q.morphAttributes.normal!==void 0,morphColors:q.morphAttributes.color!==void 0,morphTargetsCount:dt,morphTextureStride:Ut,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:b.dithering,shadowMapEnabled:s.shadowMap.enabled&&P.length>0,shadowMapType:s.shadowMap.type,toneMapping:Le,decodeVideoTexture:ae&&b.map.isVideoTexture===!0&&ee.getTransfer(b.map.colorSpace)===pe,decodeVideoTextureEmissive:Ft&&b.emissiveMap.isVideoTexture===!0&&ee.getTransfer(b.emissiveMap.colorSpace)===pe,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===li,flipSided:b.side===Qe,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Xt&&b.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Xt&&b.extensions.multiDraw===!0||Ot)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return Ze.vertexUv1s=h.has(1),Ze.vertexUv2s=h.has(2),Ze.vertexUv3s=h.has(3),h.clear(),Ze}function d(b){let M=[];if(b.shaderID?M.push(b.shaderID):(M.push(b.customVertexShaderID),M.push(b.customFragmentShaderID)),b.defines!==void 0)for(let P in b.defines)M.push(P),M.push(b.defines[P]);return b.isRawShaderMaterial===!1&&(_(M,b),y(M,b),M.push(s.outputColorSpace)),M.push(b.customProgramCacheKey),M.join()}function _(b,M){b.push(M.precision),b.push(M.outputColorSpace),b.push(M.envMapMode),b.push(M.envMapCubeUVHeight),b.push(M.mapUv),b.push(M.alphaMapUv),b.push(M.lightMapUv),b.push(M.aoMapUv),b.push(M.bumpMapUv),b.push(M.normalMapUv),b.push(M.displacementMapUv),b.push(M.emissiveMapUv),b.push(M.metalnessMapUv),b.push(M.roughnessMapUv),b.push(M.anisotropyMapUv),b.push(M.clearcoatMapUv),b.push(M.clearcoatNormalMapUv),b.push(M.clearcoatRoughnessMapUv),b.push(M.iridescenceMapUv),b.push(M.iridescenceThicknessMapUv),b.push(M.sheenColorMapUv),b.push(M.sheenRoughnessMapUv),b.push(M.specularMapUv),b.push(M.specularColorMapUv),b.push(M.specularIntensityMapUv),b.push(M.transmissionMapUv),b.push(M.thicknessMapUv),b.push(M.combine),b.push(M.fogExp2),b.push(M.sizeAttenuation),b.push(M.morphTargetsCount),b.push(M.morphAttributeCount),b.push(M.numDirLights),b.push(M.numPointLights),b.push(M.numSpotLights),b.push(M.numSpotLightMaps),b.push(M.numHemiLights),b.push(M.numRectAreaLights),b.push(M.numDirLightShadows),b.push(M.numPointLightShadows),b.push(M.numSpotLightShadows),b.push(M.numSpotLightShadowsWithMaps),b.push(M.numLightProbes),b.push(M.shadowMapType),b.push(M.toneMapping),b.push(M.numClippingPlanes),b.push(M.numClipIntersection),b.push(M.depthPacking)}function y(b,M){o.disableAll(),M.supportsVertexTextures&&o.enable(0),M.instancing&&o.enable(1),M.instancingColor&&o.enable(2),M.instancingMorph&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),M.dispersion&&o.enable(20),M.batchingColor&&o.enable(21),b.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reverseDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),b.push(o.mask)}function v(b){let M=m[b.type],P;if(M){let D=Ji[M];P=Hn.clone(D.uniforms)}else P=b.uniforms;return P}function w(b,M){let P;for(let D=0,N=u.length;D<N;D++){let O=u[D];if(O.cacheKey===M){P=O,++P.usedTimes;break}}return P===void 0&&(P=new dx(s,M,b,r),u.push(P)),P}function S(b){if(--b.usedTimes===0){let M=u.indexOf(b);u[M]=u[u.length-1],u.pop(),b.destroy()}}function A(b){l.remove(b)}function C(){l.dispose()}return{getParameters:g,getProgramCacheKey:d,getUniforms:v,acquireProgram:w,releaseProgram:S,releaseShaderCache:A,programs:u,dispose:C}}function gx(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function i(a){s.delete(a)}function n(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:r}}function xx(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function Au(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Cu(){let s=[],t=0,e=[],i=[],n=[];function r(){t=0,e.length=0,i.length=0,n.length=0}function a(f,c,p,m,x,g){let d=s[t];return d===void 0?(d={id:f.id,object:f,geometry:c,material:p,groupOrder:m,renderOrder:f.renderOrder,z:x,group:g},s[t]=d):(d.id=f.id,d.object=f,d.geometry=c,d.material=p,d.groupOrder=m,d.renderOrder=f.renderOrder,d.z=x,d.group=g),t++,d}function o(f,c,p,m,x,g){let d=a(f,c,p,m,x,g);p.transmission>0?i.push(d):p.transparent===!0?n.push(d):e.push(d)}function l(f,c,p,m,x,g){let d=a(f,c,p,m,x,g);p.transmission>0?i.unshift(d):p.transparent===!0?n.unshift(d):e.unshift(d)}function h(f,c){e.length>1&&e.sort(f||xx),i.length>1&&i.sort(c||Au),n.length>1&&n.sort(c||Au)}function u(){for(let f=t,c=s.length;f<c;f++){let p=s[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:n,init:r,push:o,unshift:l,finish:u,sort:h}}function yx(){let s=new WeakMap;function t(i,n){let r=s.get(i),a;return r===void 0?(a=new Cu,s.set(i,[a])):n>=r.length?(a=new Cu,r.push(a)):a=r[n],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function vx(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new L,color:new ft};break;case"SpotLight":e={position:new L,direction:new L,color:new ft,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new ft,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new ft,groundColor:new ft};break;case"RectAreaLight":e={color:new ft,position:new L,halfWidth:new L,halfHeight:new L};break}return s[t.id]=e,e}}}function _x(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new rt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new rt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new rt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var Mx=0;function bx(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function Sx(s){let t=new vx,e=_x(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)i.probe.push(new L);let n=new L,r=new Yt,a=new Yt;function o(h){let u=0,f=0,c=0;for(let b=0;b<9;b++)i.probe[b].set(0,0,0);let p=0,m=0,x=0,g=0,d=0,_=0,y=0,v=0,w=0,S=0,A=0;h.sort(bx);for(let b=0,M=h.length;b<M;b++){let P=h[b],D=P.color,N=P.intensity,O=P.distance,q=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)u+=D.r*N,f+=D.g*N,c+=D.b*N;else if(P.isLightProbe){for(let G=0;G<9;G++)i.probe[G].addScaledVector(P.sh.coefficients[G],N);A++}else if(P.isDirectionalLight){let G=t.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let st=P.shadow,W=e.get(P);W.shadowIntensity=st.intensity,W.shadowBias=st.bias,W.shadowNormalBias=st.normalBias,W.shadowRadius=st.radius,W.shadowMapSize=st.mapSize,i.directionalShadow[p]=W,i.directionalShadowMap[p]=q,i.directionalShadowMatrix[p]=P.shadow.matrix,_++}i.directional[p]=G,p++}else if(P.isSpotLight){let G=t.get(P);G.position.setFromMatrixPosition(P.matrixWorld),G.color.copy(D).multiplyScalar(N),G.distance=O,G.coneCos=Math.cos(P.angle),G.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),G.decay=P.decay,i.spot[x]=G;let st=P.shadow;if(P.map&&(i.spotLightMap[w]=P.map,w++,st.updateMatrices(P),P.castShadow&&S++),i.spotLightMatrix[x]=st.matrix,P.castShadow){let W=e.get(P);W.shadowIntensity=st.intensity,W.shadowBias=st.bias,W.shadowNormalBias=st.normalBias,W.shadowRadius=st.radius,W.shadowMapSize=st.mapSize,i.spotShadow[x]=W,i.spotShadowMap[x]=q,v++}x++}else if(P.isRectAreaLight){let G=t.get(P);G.color.copy(D).multiplyScalar(N),G.halfWidth.set(P.width*.5,0,0),G.halfHeight.set(0,P.height*.5,0),i.rectArea[g]=G,g++}else if(P.isPointLight){let G=t.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),G.distance=P.distance,G.decay=P.decay,P.castShadow){let st=P.shadow,W=e.get(P);W.shadowIntensity=st.intensity,W.shadowBias=st.bias,W.shadowNormalBias=st.normalBias,W.shadowRadius=st.radius,W.shadowMapSize=st.mapSize,W.shadowCameraNear=st.camera.near,W.shadowCameraFar=st.camera.far,i.pointShadow[m]=W,i.pointShadowMap[m]=q,i.pointShadowMatrix[m]=P.shadow.matrix,y++}i.point[m]=G,m++}else if(P.isHemisphereLight){let G=t.get(P);G.skyColor.copy(P.color).multiplyScalar(N),G.groundColor.copy(P.groundColor).multiplyScalar(N),i.hemi[d]=G,d++}}g>0&&(s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=pt.LTC_FLOAT_1,i.rectAreaLTC2=pt.LTC_FLOAT_2):(i.rectAreaLTC1=pt.LTC_HALF_1,i.rectAreaLTC2=pt.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=f,i.ambient[2]=c;let C=i.hash;(C.directionalLength!==p||C.pointLength!==m||C.spotLength!==x||C.rectAreaLength!==g||C.hemiLength!==d||C.numDirectionalShadows!==_||C.numPointShadows!==y||C.numSpotShadows!==v||C.numSpotMaps!==w||C.numLightProbes!==A)&&(i.directional.length=p,i.spot.length=x,i.rectArea.length=g,i.point.length=m,i.hemi.length=d,i.directionalShadow.length=_,i.directionalShadowMap.length=_,i.pointShadow.length=y,i.pointShadowMap.length=y,i.spotShadow.length=v,i.spotShadowMap.length=v,i.directionalShadowMatrix.length=_,i.pointShadowMatrix.length=y,i.spotLightMatrix.length=v+w-S,i.spotLightMap.length=w,i.numSpotLightShadowsWithMaps=S,i.numLightProbes=A,C.directionalLength=p,C.pointLength=m,C.spotLength=x,C.rectAreaLength=g,C.hemiLength=d,C.numDirectionalShadows=_,C.numPointShadows=y,C.numSpotShadows=v,C.numSpotMaps=w,C.numLightProbes=A,i.version=Mx++)}function l(h,u){let f=0,c=0,p=0,m=0,x=0,g=u.matrixWorldInverse;for(let d=0,_=h.length;d<_;d++){let y=h[d];if(y.isDirectionalLight){let v=i.directional[f];v.direction.setFromMatrixPosition(y.matrixWorld),n.setFromMatrixPosition(y.target.matrixWorld),v.direction.sub(n),v.direction.transformDirection(g),f++}else if(y.isSpotLight){let v=i.spot[p];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(g),v.direction.setFromMatrixPosition(y.matrixWorld),n.setFromMatrixPosition(y.target.matrixWorld),v.direction.sub(n),v.direction.transformDirection(g),p++}else if(y.isRectAreaLight){let v=i.rectArea[m];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(g),a.identity(),r.copy(y.matrixWorld),r.premultiply(g),a.extractRotation(r),v.halfWidth.set(y.width*.5,0,0),v.halfHeight.set(0,y.height*.5,0),v.halfWidth.applyMatrix4(a),v.halfHeight.applyMatrix4(a),m++}else if(y.isPointLight){let v=i.point[c];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(g),c++}else if(y.isHemisphereLight){let v=i.hemi[x];v.direction.setFromMatrixPosition(y.matrixWorld),v.direction.transformDirection(g),x++}}}return{setup:o,setupView:l,state:i}}function Ru(s){let t=new Sx(s),e=[],i=[];function n(u){h.camera=u,e.length=0,i.length=0}function r(u){e.push(u)}function a(u){i.push(u)}function o(){t.setup(e)}function l(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:n,state:h,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function wx(s){let t=new WeakMap;function e(n,r=0){let a=t.get(n),o;return a===void 0?(o=new Ru(s),t.set(n,[o])):r>=a.length?(o=new Ru(s),a.push(o)):o=a[r],o}function i(){t=new WeakMap}return{get:e,dispose:i}}var uc=class extends _n{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Ld,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},fc=class extends _n{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},Tx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ex=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Ax(s,t,e){let i=new br,n=new rt,r=new rt,a=new Te,o=new uc({depthPacking:Dd}),l=new fc,h={},u=e.maxTextureSize,f={[zn]:Qe,[Qe]:zn,[li]:li},c=new ye({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new rt},radius:{value:4}},vertexShader:Tx,fragmentShader:Ex}),p=c.clone();p.defines.HORIZONTAL_PASS=1;let m=new xe;m.setAttribute("position",new Ee(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Bt(m,c),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ju;let d=this.type;this.render=function(S,A,C){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||S.length===0)return;let b=s.getRenderTarget(),M=s.getActiveCubeFace(),P=s.getActiveMipmapLevel(),D=s.state;D.setBlending(ji),D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let N=d!==pn&&this.type===pn,O=d===pn&&this.type!==pn;for(let q=0,G=S.length;q<G;q++){let st=S[q],W=st.shadow;if(W===void 0){console.warn("THREE.WebGLShadowMap:",st,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;n.copy(W.mapSize);let X=W.getFrameExtents();if(n.multiply(X),r.copy(W.mapSize),(n.x>u||n.y>u)&&(n.x>u&&(r.x=Math.floor(u/X.x),n.x=r.x*X.x,W.mapSize.x=r.x),n.y>u&&(r.y=Math.floor(u/X.y),n.y=r.y*X.y,W.mapSize.y=r.y)),W.map===null||N===!0||O===!0){let dt=this.type!==pn?{minFilter:_i,magFilter:_i}:{};W.map!==null&&W.map.dispose(),W.map=new qe(n.x,n.y,dt),W.map.texture.name=st.name+".shadowMap",W.camera.updateProjectionMatrix()}s.setRenderTarget(W.map),s.clear();let ct=W.getViewportCount();for(let dt=0;dt<ct;dt++){let Ut=W.getViewport(dt);a.set(r.x*Ut.x,r.y*Ut.y,r.x*Ut.z,r.y*Ut.w),D.viewport(a),W.updateMatrices(st,dt),i=W.getFrustum(),v(A,C,W.camera,st,this.type)}W.isPointLightShadow!==!0&&this.type===pn&&_(W,C),W.needsUpdate=!1}d=this.type,g.needsUpdate=!1,s.setRenderTarget(b,M,P)};function _(S,A){let C=t.update(x);c.defines.VSM_SAMPLES!==S.blurSamples&&(c.defines.VSM_SAMPLES=S.blurSamples,p.defines.VSM_SAMPLES=S.blurSamples,c.needsUpdate=!0,p.needsUpdate=!0),S.mapPass===null&&(S.mapPass=new qe(n.x,n.y)),c.uniforms.shadow_pass.value=S.map.texture,c.uniforms.resolution.value=S.mapSize,c.uniforms.radius.value=S.radius,s.setRenderTarget(S.mapPass),s.clear(),s.renderBufferDirect(A,null,C,c,x,null),p.uniforms.shadow_pass.value=S.mapPass.texture,p.uniforms.resolution.value=S.mapSize,p.uniforms.radius.value=S.radius,s.setRenderTarget(S.map),s.clear(),s.renderBufferDirect(A,null,C,p,x,null)}function y(S,A,C,b){let M=null,P=C.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(P!==void 0)M=P;else if(M=C.isPointLight===!0?l:o,s.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){let D=M.uuid,N=A.uuid,O=h[D];O===void 0&&(O={},h[D]=O);let q=O[N];q===void 0&&(q=M.clone(),O[N]=q,A.addEventListener("dispose",w)),M=q}if(M.visible=A.visible,M.wireframe=A.wireframe,b===pn?M.side=A.shadowSide!==null?A.shadowSide:A.side:M.side=A.shadowSide!==null?A.shadowSide:f[A.side],M.alphaMap=A.alphaMap,M.alphaTest=A.alphaTest,M.map=A.map,M.clipShadows=A.clipShadows,M.clippingPlanes=A.clippingPlanes,M.clipIntersection=A.clipIntersection,M.displacementMap=A.displacementMap,M.displacementScale=A.displacementScale,M.displacementBias=A.displacementBias,M.wireframeLinewidth=A.wireframeLinewidth,M.linewidth=A.linewidth,C.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let D=s.properties.get(M);D.light=C}return M}function v(S,A,C,b,M){if(S.visible===!1)return;if(S.layers.test(A.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&M===pn)&&(!S.frustumCulled||i.intersectsObject(S))){S.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,S.matrixWorld);let N=t.update(S),O=S.material;if(Array.isArray(O)){let q=N.groups;for(let G=0,st=q.length;G<st;G++){let W=q[G],X=O[W.materialIndex];if(X&&X.visible){let ct=y(S,X,b,M);S.onBeforeShadow(s,S,A,C,N,ct,W),s.renderBufferDirect(C,null,N,ct,S,W),S.onAfterShadow(s,S,A,C,N,ct,W)}}}else if(O.visible){let q=y(S,O,b,M);S.onBeforeShadow(s,S,A,C,N,q,null),s.renderBufferDirect(C,null,N,q,S,null),S.onAfterShadow(s,S,A,C,N,q,null)}}let D=S.children;for(let N=0,O=D.length;N<O;N++)v(D[N],A,C,b,M)}function w(S){S.target.removeEventListener("dispose",w);for(let C in h){let b=h[C],M=S.target.uuid;M in b&&(b[M].dispose(),delete b[M])}}}var Cx={[xl]:yl,[vl]:bl,[_l]:Sl,[Ns]:Ml,[yl]:xl,[bl]:vl,[Sl]:_l,[Ml]:Ns};function Rx(s,t){function e(){let U=!1,gt=new Te,Y=null,K=new Te(0,0,0,0);return{setMask:function(vt){Y!==vt&&!U&&(s.colorMask(vt,vt,vt,vt),Y=vt)},setLocked:function(vt){U=vt},setClear:function(vt,xt,Xt,Le,Ze){Ze===!0&&(vt*=Le,xt*=Le,Xt*=Le),gt.set(vt,xt,Xt,Le),K.equals(gt)===!1&&(s.clearColor(vt,xt,Xt,Le),K.copy(gt))},reset:function(){U=!1,Y=null,K.set(-1,0,0,0)}}}function i(){let U=!1,gt=!1,Y=null,K=null,vt=null;return{setReversed:function(xt){if(gt!==xt){let Xt=t.get("EXT_clip_control");gt?Xt.clipControlEXT(Xt.LOWER_LEFT_EXT,Xt.ZERO_TO_ONE_EXT):Xt.clipControlEXT(Xt.LOWER_LEFT_EXT,Xt.NEGATIVE_ONE_TO_ONE_EXT);let Le=vt;vt=null,this.setClear(Le)}gt=xt},getReversed:function(){return gt},setTest:function(xt){xt?ht(s.DEPTH_TEST):Dt(s.DEPTH_TEST)},setMask:function(xt){Y!==xt&&!U&&(s.depthMask(xt),Y=xt)},setFunc:function(xt){if(gt&&(xt=Cx[xt]),K!==xt){switch(xt){case xl:s.depthFunc(s.NEVER);break;case yl:s.depthFunc(s.ALWAYS);break;case vl:s.depthFunc(s.LESS);break;case Ns:s.depthFunc(s.LEQUAL);break;case _l:s.depthFunc(s.EQUAL);break;case Ml:s.depthFunc(s.GEQUAL);break;case bl:s.depthFunc(s.GREATER);break;case Sl:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}K=xt}},setLocked:function(xt){U=xt},setClear:function(xt){vt!==xt&&(gt&&(xt=1-xt),s.clearDepth(xt),vt=xt)},reset:function(){U=!1,Y=null,K=null,vt=null,gt=!1}}}function n(){let U=!1,gt=null,Y=null,K=null,vt=null,xt=null,Xt=null,Le=null,Ze=null;return{setTest:function(me){U||(me?ht(s.STENCIL_TEST):Dt(s.STENCIL_TEST))},setMask:function(me){gt!==me&&!U&&(s.stencilMask(me),gt=me)},setFunc:function(me,Ni,on){(Y!==me||K!==Ni||vt!==on)&&(s.stencilFunc(me,Ni,on),Y=me,K=Ni,vt=on)},setOp:function(me,Ni,on){(xt!==me||Xt!==Ni||Le!==on)&&(s.stencilOp(me,Ni,on),xt=me,Xt=Ni,Le=on)},setLocked:function(me){U=me},setClear:function(me){Ze!==me&&(s.clearStencil(me),Ze=me)},reset:function(){U=!1,gt=null,Y=null,K=null,vt=null,xt=null,Xt=null,Le=null,Ze=null}}}let r=new e,a=new i,o=new n,l=new WeakMap,h=new WeakMap,u={},f={},c=new WeakMap,p=[],m=null,x=!1,g=null,d=null,_=null,y=null,v=null,w=null,S=null,A=new ft(0,0,0),C=0,b=!1,M=null,P=null,D=null,N=null,O=null,q=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),G=!1,st=0,W=s.getParameter(s.VERSION);W.indexOf("WebGL")!==-1?(st=parseFloat(/^WebGL (\d)/.exec(W)[1]),G=st>=1):W.indexOf("OpenGL ES")!==-1&&(st=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),G=st>=2);let X=null,ct={},dt=s.getParameter(s.SCISSOR_BOX),Ut=s.getParameter(s.VIEWPORT),Zt=new Te().fromArray(dt),$=new Te().fromArray(Ut);function it(U,gt,Y,K){let vt=new Uint8Array(4),xt=s.createTexture();s.bindTexture(U,xt),s.texParameteri(U,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(U,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Xt=0;Xt<Y;Xt++)U===s.TEXTURE_3D||U===s.TEXTURE_2D_ARRAY?s.texImage3D(gt,0,s.RGBA,1,1,K,0,s.RGBA,s.UNSIGNED_BYTE,vt):s.texImage2D(gt+Xt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,vt);return xt}let Et={};Et[s.TEXTURE_2D]=it(s.TEXTURE_2D,s.TEXTURE_2D,1),Et[s.TEXTURE_CUBE_MAP]=it(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Et[s.TEXTURE_2D_ARRAY]=it(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Et[s.TEXTURE_3D]=it(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ht(s.DEPTH_TEST),a.setFunc(Ns),et(!1),bt(Ih),ht(s.CULL_FACE),I(ji);function ht(U){u[U]!==!0&&(s.enable(U),u[U]=!0)}function Dt(U){u[U]!==!1&&(s.disable(U),u[U]=!1)}function Ht(U,gt){return f[U]!==gt?(s.bindFramebuffer(U,gt),f[U]=gt,U===s.DRAW_FRAMEBUFFER&&(f[s.FRAMEBUFFER]=gt),U===s.FRAMEBUFFER&&(f[s.DRAW_FRAMEBUFFER]=gt),!0):!1}function Ot(U,gt){let Y=p,K=!1;if(U){Y=c.get(gt),Y===void 0&&(Y=[],c.set(gt,Y));let vt=U.textures;if(Y.length!==vt.length||Y[0]!==s.COLOR_ATTACHMENT0){for(let xt=0,Xt=vt.length;xt<Xt;xt++)Y[xt]=s.COLOR_ATTACHMENT0+xt;Y.length=vt.length,K=!0}}else Y[0]!==s.BACK&&(Y[0]=s.BACK,K=!0);K&&s.drawBuffers(Y)}function ae(U){return m!==U?(s.useProgram(U),m=U,!0):!1}let j={[ns]:s.FUNC_ADD,[hd]:s.FUNC_SUBTRACT,[ud]:s.FUNC_REVERSE_SUBTRACT};j[fd]=s.MIN,j[dd]=s.MAX;let ot={[pd]:s.ZERO,[md]:s.ONE,[gd]:s.SRC_COLOR,[ml]:s.SRC_ALPHA,[bd]:s.SRC_ALPHA_SATURATE,[_d]:s.DST_COLOR,[yd]:s.DST_ALPHA,[xd]:s.ONE_MINUS_SRC_COLOR,[gl]:s.ONE_MINUS_SRC_ALPHA,[Md]:s.ONE_MINUS_DST_COLOR,[vd]:s.ONE_MINUS_DST_ALPHA,[Sd]:s.CONSTANT_COLOR,[wd]:s.ONE_MINUS_CONSTANT_COLOR,[Td]:s.CONSTANT_ALPHA,[Ed]:s.ONE_MINUS_CONSTANT_ALPHA};function I(U,gt,Y,K,vt,xt,Xt,Le,Ze,me){if(U===ji){x===!0&&(Dt(s.BLEND),x=!1);return}if(x===!1&&(ht(s.BLEND),x=!0),U!==cd){if(U!==g||me!==b){if((d!==ns||v!==ns)&&(s.blendEquation(s.FUNC_ADD),d=ns,v=ns),me)switch(U){case Nn:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case ci:s.blendFunc(s.ONE,s.ONE);break;case Lh:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Dh:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case Nn:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case ci:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case Lh:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Dh:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}_=null,y=null,w=null,S=null,A.set(0,0,0),C=0,g=U,b=me}return}vt=vt||gt,xt=xt||Y,Xt=Xt||K,(gt!==d||vt!==v)&&(s.blendEquationSeparate(j[gt],j[vt]),d=gt,v=vt),(Y!==_||K!==y||xt!==w||Xt!==S)&&(s.blendFuncSeparate(ot[Y],ot[K],ot[xt],ot[Xt]),_=Y,y=K,w=xt,S=Xt),(Le.equals(A)===!1||Ze!==C)&&(s.blendColor(Le.r,Le.g,Le.b,Ze),A.copy(Le),C=Ze),g=U,b=!1}function It(U,gt){U.side===li?Dt(s.CULL_FACE):ht(s.CULL_FACE);let Y=U.side===Qe;gt&&(Y=!Y),et(Y),U.blending===Nn&&U.transparent===!1?I(ji):I(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),a.setFunc(U.depthFunc),a.setTest(U.depthTest),a.setMask(U.depthWrite),r.setMask(U.colorWrite);let K=U.stencilWrite;o.setTest(K),K&&(o.setMask(U.stencilWriteMask),o.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),o.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),Ft(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?ht(s.SAMPLE_ALPHA_TO_COVERAGE):Dt(s.SAMPLE_ALPHA_TO_COVERAGE)}function et(U){M!==U&&(U?s.frontFace(s.CW):s.frontFace(s.CCW),M=U)}function bt(U){U!==od?(ht(s.CULL_FACE),U!==P&&(U===Ih?s.cullFace(s.BACK):U===ld?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Dt(s.CULL_FACE),P=U}function ut(U){U!==D&&(G&&s.lineWidth(U),D=U)}function Ft(U,gt,Y){U?(ht(s.POLYGON_OFFSET_FILL),(N!==gt||O!==Y)&&(s.polygonOffset(gt,Y),N=gt,O=Y)):Dt(s.POLYGON_OFFSET_FILL)}function _t(U){U?ht(s.SCISSOR_TEST):Dt(s.SCISSOR_TEST)}function R(U){U===void 0&&(U=s.TEXTURE0+q-1),X!==U&&(s.activeTexture(U),X=U)}function T(U,gt,Y){Y===void 0&&(X===null?Y=s.TEXTURE0+q-1:Y=X);let K=ct[Y];K===void 0&&(K={type:void 0,texture:void 0},ct[Y]=K),(K.type!==U||K.texture!==gt)&&(X!==Y&&(s.activeTexture(Y),X=Y),s.bindTexture(U,gt||Et[U]),K.type=U,K.texture=gt)}function B(){let U=ct[X];U!==void 0&&U.type!==void 0&&(s.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function Z(){try{s.compressedTexImage2D.apply(s,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Q(){try{s.compressedTexImage3D.apply(s,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function J(){try{s.texSubImage2D.apply(s,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function At(){try{s.texSubImage3D.apply(s,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function mt(){try{s.compressedTexSubImage2D.apply(s,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Mt(){try{s.compressedTexSubImage3D.apply(s,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function te(){try{s.texStorage2D.apply(s,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function at(){try{s.texStorage3D.apply(s,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function St(){try{s.texImage2D.apply(s,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function zt(){try{s.texImage3D.apply(s,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function kt(U){Zt.equals(U)===!1&&(s.scissor(U.x,U.y,U.z,U.w),Zt.copy(U))}function wt(U){$.equals(U)===!1&&(s.viewport(U.x,U.y,U.z,U.w),$.copy(U))}function se(U,gt){let Y=h.get(gt);Y===void 0&&(Y=new WeakMap,h.set(gt,Y));let K=Y.get(U);K===void 0&&(K=s.getUniformBlockIndex(gt,U.name),Y.set(U,K))}function Jt(U,gt){let K=h.get(gt).get(U);l.get(gt)!==K&&(s.uniformBlockBinding(gt,K,U.__bindingPointIndex),l.set(gt,K))}function Me(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),u={},X=null,ct={},f={},c=new WeakMap,p=[],m=null,x=!1,g=null,d=null,_=null,y=null,v=null,w=null,S=null,A=new ft(0,0,0),C=0,b=!1,M=null,P=null,D=null,N=null,O=null,Zt.set(0,0,s.canvas.width,s.canvas.height),$.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ht,disable:Dt,bindFramebuffer:Ht,drawBuffers:Ot,useProgram:ae,setBlending:I,setMaterial:It,setFlipSided:et,setCullFace:bt,setLineWidth:ut,setPolygonOffset:Ft,setScissorTest:_t,activeTexture:R,bindTexture:T,unbindTexture:B,compressedTexImage2D:Z,compressedTexImage3D:Q,texImage2D:St,texImage3D:zt,updateUBOMapping:se,uniformBlockBinding:Jt,texStorage2D:te,texStorage3D:at,texSubImage2D:J,texSubImage3D:At,compressedTexSubImage2D:mt,compressedTexSubImage3D:Mt,scissor:kt,viewport:wt,reset:Me}}function Pu(s,t,e,i){let n=Px(i);switch(e){case rf:return s*t;case of:return s*t;case lf:return s*t*2;case Kc:return s*t/n.components*n.byteLength;case jc:return s*t/n.components*n.byteLength;case cf:return s*t*2/n.components*n.byteLength;case Qc:return s*t*2/n.components*n.byteLength;case af:return s*t*3/n.components*n.byteLength;case Ci:return s*t*4/n.components*n.byteLength;case th:return s*t*4/n.components*n.byteLength;case xa:case ya:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case va:case _a:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Cl:case Pl:return Math.max(s,16)*Math.max(t,8)/4;case Al:case Rl:return Math.max(s,8)*Math.max(t,8)/2;case Il:case Ll:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Dl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Ul:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Nl:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case Fl:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case zl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case Ol:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Bl:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case kl:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Hl:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case Vl:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Gl:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Wl:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case Xl:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case ql:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Yl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Ma:case $l:case Zl:return Math.ceil(s/4)*Math.ceil(t/4)*16;case hf:case Jl:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Kl:case jl:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Px(s){switch(s){case vn:case ef:return{byteLength:1,components:1};case Mr:case nf:case bi:return{byteLength:2,components:1};case Zc:case Jc:return{byteLength:2,components:4};case os:case $c:case ki:return{byteLength:4,components:1};case sf:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}function Ix(s,t,e,i,n,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new rt,u=new WeakMap,f,c=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(R,T){return p?new OffscreenCanvas(R,T):Ta("canvas")}function x(R,T,B){let Z=1,Q=_t(R);if((Q.width>B||Q.height>B)&&(Z=B/Math.max(Q.width,Q.height)),Z<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let J=Math.floor(Z*Q.width),At=Math.floor(Z*Q.height);f===void 0&&(f=m(J,At));let mt=T?m(J,At):f;return mt.width=J,mt.height=At,mt.getContext("2d").drawImage(R,0,0,J,At),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+J+"x"+At+")."),mt}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),R;return R}function g(R){return R.generateMipmaps}function d(R){s.generateMipmap(R)}function _(R){return R.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?s.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function y(R,T,B,Z,Q=!1){if(R!==null){if(s[R]!==void 0)return s[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let J=T;if(T===s.RED&&(B===s.FLOAT&&(J=s.R32F),B===s.HALF_FLOAT&&(J=s.R16F),B===s.UNSIGNED_BYTE&&(J=s.R8)),T===s.RED_INTEGER&&(B===s.UNSIGNED_BYTE&&(J=s.R8UI),B===s.UNSIGNED_SHORT&&(J=s.R16UI),B===s.UNSIGNED_INT&&(J=s.R32UI),B===s.BYTE&&(J=s.R8I),B===s.SHORT&&(J=s.R16I),B===s.INT&&(J=s.R32I)),T===s.RG&&(B===s.FLOAT&&(J=s.RG32F),B===s.HALF_FLOAT&&(J=s.RG16F),B===s.UNSIGNED_BYTE&&(J=s.RG8)),T===s.RG_INTEGER&&(B===s.UNSIGNED_BYTE&&(J=s.RG8UI),B===s.UNSIGNED_SHORT&&(J=s.RG16UI),B===s.UNSIGNED_INT&&(J=s.RG32UI),B===s.BYTE&&(J=s.RG8I),B===s.SHORT&&(J=s.RG16I),B===s.INT&&(J=s.RG32I)),T===s.RGB_INTEGER&&(B===s.UNSIGNED_BYTE&&(J=s.RGB8UI),B===s.UNSIGNED_SHORT&&(J=s.RGB16UI),B===s.UNSIGNED_INT&&(J=s.RGB32UI),B===s.BYTE&&(J=s.RGB8I),B===s.SHORT&&(J=s.RGB16I),B===s.INT&&(J=s.RGB32I)),T===s.RGBA_INTEGER&&(B===s.UNSIGNED_BYTE&&(J=s.RGBA8UI),B===s.UNSIGNED_SHORT&&(J=s.RGBA16UI),B===s.UNSIGNED_INT&&(J=s.RGBA32UI),B===s.BYTE&&(J=s.RGBA8I),B===s.SHORT&&(J=s.RGBA16I),B===s.INT&&(J=s.RGBA32I)),T===s.RGB&&B===s.UNSIGNED_INT_5_9_9_9_REV&&(J=s.RGB9_E5),T===s.RGBA){let At=Q?so:ee.getTransfer(Z);B===s.FLOAT&&(J=s.RGBA32F),B===s.HALF_FLOAT&&(J=s.RGBA16F),B===s.UNSIGNED_BYTE&&(J=At===pe?s.SRGB8_ALPHA8:s.RGBA8),B===s.UNSIGNED_SHORT_4_4_4_4&&(J=s.RGBA4),B===s.UNSIGNED_SHORT_5_5_5_1&&(J=s.RGB5_A1)}return(J===s.R16F||J===s.R32F||J===s.RG16F||J===s.RG32F||J===s.RGBA16F||J===s.RGBA32F)&&t.get("EXT_color_buffer_float"),J}function v(R,T){let B;return R?T===null||T===os||T===Os?B=s.DEPTH24_STENCIL8:T===ki?B=s.DEPTH32F_STENCIL8:T===Mr&&(B=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===os||T===Os?B=s.DEPTH_COMPONENT24:T===ki?B=s.DEPTH_COMPONENT32F:T===Mr&&(B=s.DEPTH_COMPONENT16),B}function w(R,T){return g(R)===!0||R.isFramebufferTexture&&R.minFilter!==_i&&R.minFilter!==Ki?Math.log2(Math.max(T.width,T.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?T.mipmaps.length:1}function S(R){let T=R.target;T.removeEventListener("dispose",S),C(T),T.isVideoTexture&&u.delete(T)}function A(R){let T=R.target;T.removeEventListener("dispose",A),M(T)}function C(R){let T=i.get(R);if(T.__webglInit===void 0)return;let B=R.source,Z=c.get(B);if(Z){let Q=Z[T.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&b(R),Object.keys(Z).length===0&&c.delete(B)}i.remove(R)}function b(R){let T=i.get(R);s.deleteTexture(T.__webglTexture);let B=R.source,Z=c.get(B);delete Z[T.__cacheKey],a.memory.textures--}function M(R){let T=i.get(R);if(R.depthTexture&&(R.depthTexture.dispose(),i.remove(R.depthTexture)),R.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(T.__webglFramebuffer[Z]))for(let Q=0;Q<T.__webglFramebuffer[Z].length;Q++)s.deleteFramebuffer(T.__webglFramebuffer[Z][Q]);else s.deleteFramebuffer(T.__webglFramebuffer[Z]);T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer[Z])}else{if(Array.isArray(T.__webglFramebuffer))for(let Z=0;Z<T.__webglFramebuffer.length;Z++)s.deleteFramebuffer(T.__webglFramebuffer[Z]);else s.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&s.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let Z=0;Z<T.__webglColorRenderbuffer.length;Z++)T.__webglColorRenderbuffer[Z]&&s.deleteRenderbuffer(T.__webglColorRenderbuffer[Z]);T.__webglDepthRenderbuffer&&s.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let B=R.textures;for(let Z=0,Q=B.length;Z<Q;Z++){let J=i.get(B[Z]);J.__webglTexture&&(s.deleteTexture(J.__webglTexture),a.memory.textures--),i.remove(B[Z])}i.remove(R)}let P=0;function D(){P=0}function N(){let R=P;return R>=n.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+n.maxTextures),P+=1,R}function O(R){let T=[];return T.push(R.wrapS),T.push(R.wrapT),T.push(R.wrapR||0),T.push(R.magFilter),T.push(R.minFilter),T.push(R.anisotropy),T.push(R.internalFormat),T.push(R.format),T.push(R.type),T.push(R.generateMipmaps),T.push(R.premultiplyAlpha),T.push(R.flipY),T.push(R.unpackAlignment),T.push(R.colorSpace),T.join()}function q(R,T){let B=i.get(R);if(R.isVideoTexture&&ut(R),R.isRenderTargetTexture===!1&&R.version>0&&B.__version!==R.version){let Z=R.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{$(B,R,T);return}}e.bindTexture(s.TEXTURE_2D,B.__webglTexture,s.TEXTURE0+T)}function G(R,T){let B=i.get(R);if(R.version>0&&B.__version!==R.version){$(B,R,T);return}e.bindTexture(s.TEXTURE_2D_ARRAY,B.__webglTexture,s.TEXTURE0+T)}function st(R,T){let B=i.get(R);if(R.version>0&&B.__version!==R.version){$(B,R,T);return}e.bindTexture(s.TEXTURE_3D,B.__webglTexture,s.TEXTURE0+T)}function W(R,T){let B=i.get(R);if(R.version>0&&B.__version!==R.version){it(B,R,T);return}e.bindTexture(s.TEXTURE_CUBE_MAP,B.__webglTexture,s.TEXTURE0+T)}let X={[_r]:s.REPEAT,[as]:s.CLAMP_TO_EDGE,[El]:s.MIRRORED_REPEAT},ct={[_i]:s.NEAREST,[Id]:s.NEAREST_MIPMAP_NEAREST,[kr]:s.NEAREST_MIPMAP_LINEAR,[Ki]:s.LINEAR,[Lo]:s.LINEAR_MIPMAP_NEAREST,[gn]:s.LINEAR_MIPMAP_LINEAR},dt={[Nd]:s.NEVER,[Hd]:s.ALWAYS,[Fd]:s.LESS,[ff]:s.LEQUAL,[zd]:s.EQUAL,[kd]:s.GEQUAL,[Od]:s.GREATER,[Bd]:s.NOTEQUAL};function Ut(R,T){if(T.type===ki&&t.has("OES_texture_float_linear")===!1&&(T.magFilter===Ki||T.magFilter===Lo||T.magFilter===kr||T.magFilter===gn||T.minFilter===Ki||T.minFilter===Lo||T.minFilter===kr||T.minFilter===gn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(R,s.TEXTURE_WRAP_S,X[T.wrapS]),s.texParameteri(R,s.TEXTURE_WRAP_T,X[T.wrapT]),(R===s.TEXTURE_3D||R===s.TEXTURE_2D_ARRAY)&&s.texParameteri(R,s.TEXTURE_WRAP_R,X[T.wrapR]),s.texParameteri(R,s.TEXTURE_MAG_FILTER,ct[T.magFilter]),s.texParameteri(R,s.TEXTURE_MIN_FILTER,ct[T.minFilter]),T.compareFunction&&(s.texParameteri(R,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(R,s.TEXTURE_COMPARE_FUNC,dt[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===_i||T.minFilter!==kr&&T.minFilter!==gn||T.type===ki&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||i.get(T).__currentAnisotropy){let B=t.get("EXT_texture_filter_anisotropic");s.texParameterf(R,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,n.getMaxAnisotropy())),i.get(T).__currentAnisotropy=T.anisotropy}}}function Zt(R,T){let B=!1;R.__webglInit===void 0&&(R.__webglInit=!0,T.addEventListener("dispose",S));let Z=T.source,Q=c.get(Z);Q===void 0&&(Q={},c.set(Z,Q));let J=O(T);if(J!==R.__cacheKey){Q[J]===void 0&&(Q[J]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,B=!0),Q[J].usedTimes++;let At=Q[R.__cacheKey];At!==void 0&&(Q[R.__cacheKey].usedTimes--,At.usedTimes===0&&b(T)),R.__cacheKey=J,R.__webglTexture=Q[J].texture}return B}function $(R,T,B){let Z=s.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(Z=s.TEXTURE_2D_ARRAY),T.isData3DTexture&&(Z=s.TEXTURE_3D);let Q=Zt(R,T),J=T.source;e.bindTexture(Z,R.__webglTexture,s.TEXTURE0+B);let At=i.get(J);if(J.version!==At.__version||Q===!0){e.activeTexture(s.TEXTURE0+B);let mt=ee.getPrimaries(ee.workingColorSpace),Mt=T.colorSpace===Un?null:ee.getPrimaries(T.colorSpace),te=T.colorSpace===Un||mt===Mt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,te);let at=x(T.image,!1,n.maxTextureSize);at=Ft(T,at);let St=r.convert(T.format,T.colorSpace),zt=r.convert(T.type),kt=y(T.internalFormat,St,zt,T.colorSpace,T.isVideoTexture);Ut(Z,T);let wt,se=T.mipmaps,Jt=T.isVideoTexture!==!0,Me=At.__version===void 0||Q===!0,U=J.dataReady,gt=w(T,at);if(T.isDepthTexture)kt=v(T.format===Bs,T.type),Me&&(Jt?e.texStorage2D(s.TEXTURE_2D,1,kt,at.width,at.height):e.texImage2D(s.TEXTURE_2D,0,kt,at.width,at.height,0,St,zt,null));else if(T.isDataTexture)if(se.length>0){Jt&&Me&&e.texStorage2D(s.TEXTURE_2D,gt,kt,se[0].width,se[0].height);for(let Y=0,K=se.length;Y<K;Y++)wt=se[Y],Jt?U&&e.texSubImage2D(s.TEXTURE_2D,Y,0,0,wt.width,wt.height,St,zt,wt.data):e.texImage2D(s.TEXTURE_2D,Y,kt,wt.width,wt.height,0,St,zt,wt.data);T.generateMipmaps=!1}else Jt?(Me&&e.texStorage2D(s.TEXTURE_2D,gt,kt,at.width,at.height),U&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,at.width,at.height,St,zt,at.data)):e.texImage2D(s.TEXTURE_2D,0,kt,at.width,at.height,0,St,zt,at.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){Jt&&Me&&e.texStorage3D(s.TEXTURE_2D_ARRAY,gt,kt,se[0].width,se[0].height,at.depth);for(let Y=0,K=se.length;Y<K;Y++)if(wt=se[Y],T.format!==Ci)if(St!==null)if(Jt){if(U)if(T.layerUpdates.size>0){let vt=Pu(wt.width,wt.height,T.format,T.type);for(let xt of T.layerUpdates){let Xt=wt.data.subarray(xt*vt/wt.data.BYTES_PER_ELEMENT,(xt+1)*vt/wt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,Y,0,0,xt,wt.width,wt.height,1,St,Xt)}T.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,Y,0,0,0,wt.width,wt.height,at.depth,St,wt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,Y,kt,wt.width,wt.height,at.depth,0,wt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Jt?U&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,Y,0,0,0,wt.width,wt.height,at.depth,St,zt,wt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,Y,kt,wt.width,wt.height,at.depth,0,St,zt,wt.data)}else{Jt&&Me&&e.texStorage2D(s.TEXTURE_2D,gt,kt,se[0].width,se[0].height);for(let Y=0,K=se.length;Y<K;Y++)wt=se[Y],T.format!==Ci?St!==null?Jt?U&&e.compressedTexSubImage2D(s.TEXTURE_2D,Y,0,0,wt.width,wt.height,St,wt.data):e.compressedTexImage2D(s.TEXTURE_2D,Y,kt,wt.width,wt.height,0,wt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Jt?U&&e.texSubImage2D(s.TEXTURE_2D,Y,0,0,wt.width,wt.height,St,zt,wt.data):e.texImage2D(s.TEXTURE_2D,Y,kt,wt.width,wt.height,0,St,zt,wt.data)}else if(T.isDataArrayTexture)if(Jt){if(Me&&e.texStorage3D(s.TEXTURE_2D_ARRAY,gt,kt,at.width,at.height,at.depth),U)if(T.layerUpdates.size>0){let Y=Pu(at.width,at.height,T.format,T.type);for(let K of T.layerUpdates){let vt=at.data.subarray(K*Y/at.data.BYTES_PER_ELEMENT,(K+1)*Y/at.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,K,at.width,at.height,1,St,zt,vt)}T.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,at.width,at.height,at.depth,St,zt,at.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,kt,at.width,at.height,at.depth,0,St,zt,at.data);else if(T.isData3DTexture)Jt?(Me&&e.texStorage3D(s.TEXTURE_3D,gt,kt,at.width,at.height,at.depth),U&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,at.width,at.height,at.depth,St,zt,at.data)):e.texImage3D(s.TEXTURE_3D,0,kt,at.width,at.height,at.depth,0,St,zt,at.data);else if(T.isFramebufferTexture){if(Me)if(Jt)e.texStorage2D(s.TEXTURE_2D,gt,kt,at.width,at.height);else{let Y=at.width,K=at.height;for(let vt=0;vt<gt;vt++)e.texImage2D(s.TEXTURE_2D,vt,kt,Y,K,0,St,zt,null),Y>>=1,K>>=1}}else if(se.length>0){if(Jt&&Me){let Y=_t(se[0]);e.texStorage2D(s.TEXTURE_2D,gt,kt,Y.width,Y.height)}for(let Y=0,K=se.length;Y<K;Y++)wt=se[Y],Jt?U&&e.texSubImage2D(s.TEXTURE_2D,Y,0,0,St,zt,wt):e.texImage2D(s.TEXTURE_2D,Y,kt,St,zt,wt);T.generateMipmaps=!1}else if(Jt){if(Me){let Y=_t(at);e.texStorage2D(s.TEXTURE_2D,gt,kt,Y.width,Y.height)}U&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,St,zt,at)}else e.texImage2D(s.TEXTURE_2D,0,kt,St,zt,at);g(T)&&d(Z),At.__version=J.version,T.onUpdate&&T.onUpdate(T)}R.__version=T.version}function it(R,T,B){if(T.image.length!==6)return;let Z=Zt(R,T),Q=T.source;e.bindTexture(s.TEXTURE_CUBE_MAP,R.__webglTexture,s.TEXTURE0+B);let J=i.get(Q);if(Q.version!==J.__version||Z===!0){e.activeTexture(s.TEXTURE0+B);let At=ee.getPrimaries(ee.workingColorSpace),mt=T.colorSpace===Un?null:ee.getPrimaries(T.colorSpace),Mt=T.colorSpace===Un||At===mt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Mt);let te=T.isCompressedTexture||T.image[0].isCompressedTexture,at=T.image[0]&&T.image[0].isDataTexture,St=[];for(let K=0;K<6;K++)!te&&!at?St[K]=x(T.image[K],!0,n.maxCubemapSize):St[K]=at?T.image[K].image:T.image[K],St[K]=Ft(T,St[K]);let zt=St[0],kt=r.convert(T.format,T.colorSpace),wt=r.convert(T.type),se=y(T.internalFormat,kt,wt,T.colorSpace),Jt=T.isVideoTexture!==!0,Me=J.__version===void 0||Z===!0,U=Q.dataReady,gt=w(T,zt);Ut(s.TEXTURE_CUBE_MAP,T);let Y;if(te){Jt&&Me&&e.texStorage2D(s.TEXTURE_CUBE_MAP,gt,se,zt.width,zt.height);for(let K=0;K<6;K++){Y=St[K].mipmaps;for(let vt=0;vt<Y.length;vt++){let xt=Y[vt];T.format!==Ci?kt!==null?Jt?U&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,vt,0,0,xt.width,xt.height,kt,xt.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,vt,se,xt.width,xt.height,0,xt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Jt?U&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,vt,0,0,xt.width,xt.height,kt,wt,xt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,vt,se,xt.width,xt.height,0,kt,wt,xt.data)}}}else{if(Y=T.mipmaps,Jt&&Me){Y.length>0&&gt++;let K=_t(St[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,gt,se,K.width,K.height)}for(let K=0;K<6;K++)if(at){Jt?U&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,St[K].width,St[K].height,kt,wt,St[K].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,se,St[K].width,St[K].height,0,kt,wt,St[K].data);for(let vt=0;vt<Y.length;vt++){let Xt=Y[vt].image[K].image;Jt?U&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,vt+1,0,0,Xt.width,Xt.height,kt,wt,Xt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,vt+1,se,Xt.width,Xt.height,0,kt,wt,Xt.data)}}else{Jt?U&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,kt,wt,St[K]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,se,kt,wt,St[K]);for(let vt=0;vt<Y.length;vt++){let xt=Y[vt];Jt?U&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,vt+1,0,0,kt,wt,xt.image[K]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,vt+1,se,kt,wt,xt.image[K])}}}g(T)&&d(s.TEXTURE_CUBE_MAP),J.__version=Q.version,T.onUpdate&&T.onUpdate(T)}R.__version=T.version}function Et(R,T,B,Z,Q,J){let At=r.convert(B.format,B.colorSpace),mt=r.convert(B.type),Mt=y(B.internalFormat,At,mt,B.colorSpace),te=i.get(T),at=i.get(B);if(at.__renderTarget=T,!te.__hasExternalTextures){let St=Math.max(1,T.width>>J),zt=Math.max(1,T.height>>J);Q===s.TEXTURE_3D||Q===s.TEXTURE_2D_ARRAY?e.texImage3D(Q,J,Mt,St,zt,T.depth,0,At,mt,null):e.texImage2D(Q,J,Mt,St,zt,0,At,mt,null)}e.bindFramebuffer(s.FRAMEBUFFER,R),bt(T)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Z,Q,at.__webglTexture,0,et(T)):(Q===s.TEXTURE_2D||Q>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,Z,Q,at.__webglTexture,J),e.bindFramebuffer(s.FRAMEBUFFER,null)}function ht(R,T,B){if(s.bindRenderbuffer(s.RENDERBUFFER,R),T.depthBuffer){let Z=T.depthTexture,Q=Z&&Z.isDepthTexture?Z.type:null,J=v(T.stencilBuffer,Q),At=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,mt=et(T);bt(T)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,mt,J,T.width,T.height):B?s.renderbufferStorageMultisample(s.RENDERBUFFER,mt,J,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,J,T.width,T.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,At,s.RENDERBUFFER,R)}else{let Z=T.textures;for(let Q=0;Q<Z.length;Q++){let J=Z[Q],At=r.convert(J.format,J.colorSpace),mt=r.convert(J.type),Mt=y(J.internalFormat,At,mt,J.colorSpace),te=et(T);B&&bt(T)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,te,Mt,T.width,T.height):bt(T)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,te,Mt,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,Mt,T.width,T.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Dt(R,T){if(T&&T.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,R),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let Z=i.get(T.depthTexture);Z.__renderTarget=T,(!Z.__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),q(T.depthTexture,0);let Q=Z.__webglTexture,J=et(T);if(T.depthTexture.format===Ls)bt(T)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,Q,0,J):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,Q,0);else if(T.depthTexture.format===Bs)bt(T)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,Q,0,J):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,Q,0);else throw new Error("Unknown depthTexture format")}function Ht(R){let T=i.get(R),B=R.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==R.depthTexture){let Z=R.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),Z){let Q=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,Z.removeEventListener("dispose",Q)};Z.addEventListener("dispose",Q),T.__depthDisposeCallback=Q}T.__boundDepthTexture=Z}if(R.depthTexture&&!T.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");Dt(T.__webglFramebuffer,R)}else if(B){T.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer[Z]),T.__webglDepthbuffer[Z]===void 0)T.__webglDepthbuffer[Z]=s.createRenderbuffer(),ht(T.__webglDepthbuffer[Z],R,!1);else{let Q=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,J=T.__webglDepthbuffer[Z];s.bindRenderbuffer(s.RENDERBUFFER,J),s.framebufferRenderbuffer(s.FRAMEBUFFER,Q,s.RENDERBUFFER,J)}}else if(e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=s.createRenderbuffer(),ht(T.__webglDepthbuffer,R,!1);else{let Z=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Q=T.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,Q),s.framebufferRenderbuffer(s.FRAMEBUFFER,Z,s.RENDERBUFFER,Q)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Ot(R,T,B){let Z=i.get(R);T!==void 0&&Et(Z.__webglFramebuffer,R,R.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),B!==void 0&&Ht(R)}function ae(R){let T=R.texture,B=i.get(R),Z=i.get(T);R.addEventListener("dispose",A);let Q=R.textures,J=R.isWebGLCubeRenderTarget===!0,At=Q.length>1;if(At||(Z.__webglTexture===void 0&&(Z.__webglTexture=s.createTexture()),Z.__version=T.version,a.memory.textures++),J){B.__webglFramebuffer=[];for(let mt=0;mt<6;mt++)if(T.mipmaps&&T.mipmaps.length>0){B.__webglFramebuffer[mt]=[];for(let Mt=0;Mt<T.mipmaps.length;Mt++)B.__webglFramebuffer[mt][Mt]=s.createFramebuffer()}else B.__webglFramebuffer[mt]=s.createFramebuffer()}else{if(T.mipmaps&&T.mipmaps.length>0){B.__webglFramebuffer=[];for(let mt=0;mt<T.mipmaps.length;mt++)B.__webglFramebuffer[mt]=s.createFramebuffer()}else B.__webglFramebuffer=s.createFramebuffer();if(At)for(let mt=0,Mt=Q.length;mt<Mt;mt++){let te=i.get(Q[mt]);te.__webglTexture===void 0&&(te.__webglTexture=s.createTexture(),a.memory.textures++)}if(R.samples>0&&bt(R)===!1){B.__webglMultisampledFramebuffer=s.createFramebuffer(),B.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let mt=0;mt<Q.length;mt++){let Mt=Q[mt];B.__webglColorRenderbuffer[mt]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,B.__webglColorRenderbuffer[mt]);let te=r.convert(Mt.format,Mt.colorSpace),at=r.convert(Mt.type),St=y(Mt.internalFormat,te,at,Mt.colorSpace,R.isXRRenderTarget===!0),zt=et(R);s.renderbufferStorageMultisample(s.RENDERBUFFER,zt,St,R.width,R.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+mt,s.RENDERBUFFER,B.__webglColorRenderbuffer[mt])}s.bindRenderbuffer(s.RENDERBUFFER,null),R.depthBuffer&&(B.__webglDepthRenderbuffer=s.createRenderbuffer(),ht(B.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(J){e.bindTexture(s.TEXTURE_CUBE_MAP,Z.__webglTexture),Ut(s.TEXTURE_CUBE_MAP,T);for(let mt=0;mt<6;mt++)if(T.mipmaps&&T.mipmaps.length>0)for(let Mt=0;Mt<T.mipmaps.length;Mt++)Et(B.__webglFramebuffer[mt][Mt],R,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,Mt);else Et(B.__webglFramebuffer[mt],R,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0);g(T)&&d(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(At){for(let mt=0,Mt=Q.length;mt<Mt;mt++){let te=Q[mt],at=i.get(te);e.bindTexture(s.TEXTURE_2D,at.__webglTexture),Ut(s.TEXTURE_2D,te),Et(B.__webglFramebuffer,R,te,s.COLOR_ATTACHMENT0+mt,s.TEXTURE_2D,0),g(te)&&d(s.TEXTURE_2D)}e.unbindTexture()}else{let mt=s.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(mt=R.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(mt,Z.__webglTexture),Ut(mt,T),T.mipmaps&&T.mipmaps.length>0)for(let Mt=0;Mt<T.mipmaps.length;Mt++)Et(B.__webglFramebuffer[Mt],R,T,s.COLOR_ATTACHMENT0,mt,Mt);else Et(B.__webglFramebuffer,R,T,s.COLOR_ATTACHMENT0,mt,0);g(T)&&d(mt),e.unbindTexture()}R.depthBuffer&&Ht(R)}function j(R){let T=R.textures;for(let B=0,Z=T.length;B<Z;B++){let Q=T[B];if(g(Q)){let J=_(R),At=i.get(Q).__webglTexture;e.bindTexture(J,At),d(J),e.unbindTexture()}}}let ot=[],I=[];function It(R){if(R.samples>0){if(bt(R)===!1){let T=R.textures,B=R.width,Z=R.height,Q=s.COLOR_BUFFER_BIT,J=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,At=i.get(R),mt=T.length>1;if(mt)for(let Mt=0;Mt<T.length;Mt++)e.bindFramebuffer(s.FRAMEBUFFER,At.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Mt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,At.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Mt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,At.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,At.__webglFramebuffer);for(let Mt=0;Mt<T.length;Mt++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(Q|=s.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(Q|=s.STENCIL_BUFFER_BIT)),mt){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,At.__webglColorRenderbuffer[Mt]);let te=i.get(T[Mt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,te,0)}s.blitFramebuffer(0,0,B,Z,0,0,B,Z,Q,s.NEAREST),l===!0&&(ot.length=0,I.length=0,ot.push(s.COLOR_ATTACHMENT0+Mt),R.depthBuffer&&R.resolveDepthBuffer===!1&&(ot.push(J),I.push(J),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,I)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,ot))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),mt)for(let Mt=0;Mt<T.length;Mt++){e.bindFramebuffer(s.FRAMEBUFFER,At.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Mt,s.RENDERBUFFER,At.__webglColorRenderbuffer[Mt]);let te=i.get(T[Mt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,At.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Mt,s.TEXTURE_2D,te,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,At.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.resolveDepthBuffer===!1&&l){let T=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[T])}}}function et(R){return Math.min(n.maxSamples,R.samples)}function bt(R){let T=i.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function ut(R){let T=a.render.frame;u.get(R)!==T&&(u.set(R,T),R.update())}function Ft(R,T){let B=R.colorSpace,Z=R.format,Q=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||B!==Zs&&B!==Un&&(ee.getTransfer(B)===pe?(Z!==Ci||Q!==vn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),T}function _t(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(h.width=R.naturalWidth||R.width,h.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(h.width=R.displayWidth,h.height=R.displayHeight):(h.width=R.width,h.height=R.height),h}this.allocateTextureUnit=N,this.resetTextureUnits=D,this.setTexture2D=q,this.setTexture2DArray=G,this.setTexture3D=st,this.setTextureCube=W,this.rebindTextures=Ot,this.setupRenderTarget=ae,this.updateRenderTargetMipmap=j,this.updateMultisampleRenderTarget=It,this.setupDepthRenderbuffer=Ht,this.setupFrameBufferTexture=Et,this.useMultisampledRTT=bt}function Lx(s,t){function e(i,n=Un){let r,a=ee.getTransfer(n);if(i===vn)return s.UNSIGNED_BYTE;if(i===Zc)return s.UNSIGNED_SHORT_4_4_4_4;if(i===Jc)return s.UNSIGNED_SHORT_5_5_5_1;if(i===sf)return s.UNSIGNED_INT_5_9_9_9_REV;if(i===ef)return s.BYTE;if(i===nf)return s.SHORT;if(i===Mr)return s.UNSIGNED_SHORT;if(i===$c)return s.INT;if(i===os)return s.UNSIGNED_INT;if(i===ki)return s.FLOAT;if(i===bi)return s.HALF_FLOAT;if(i===rf)return s.ALPHA;if(i===af)return s.RGB;if(i===Ci)return s.RGBA;if(i===of)return s.LUMINANCE;if(i===lf)return s.LUMINANCE_ALPHA;if(i===Ls)return s.DEPTH_COMPONENT;if(i===Bs)return s.DEPTH_STENCIL;if(i===Kc)return s.RED;if(i===jc)return s.RED_INTEGER;if(i===cf)return s.RG;if(i===Qc)return s.RG_INTEGER;if(i===th)return s.RGBA_INTEGER;if(i===xa||i===ya||i===va||i===_a)if(a===pe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===xa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ya)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===va)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===_a)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===xa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ya)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===va)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===_a)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Al||i===Cl||i===Rl||i===Pl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Al)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Cl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Rl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Pl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Il||i===Ll||i===Dl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Il||i===Ll)return a===pe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Dl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Ul||i===Nl||i===Fl||i===zl||i===Ol||i===Bl||i===kl||i===Hl||i===Vl||i===Gl||i===Wl||i===Xl||i===ql||i===Yl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Ul)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Nl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Fl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===zl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Ol)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Bl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===kl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Hl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Vl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Gl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Wl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Xl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===ql)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Yl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Ma||i===$l||i===Zl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===Ma)return a===pe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===$l)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Zl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===hf||i===Jl||i===Kl||i===jl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===Ma)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Jl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Kl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===jl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Os?s.UNSIGNED_INT_24_8:s[i]!==void 0?s[i]:null}return{convert:e}}var dc=class extends je{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},ei=class extends Fe{constructor(){super(),this.isGroup=!0,this.type="Group"}},Dx={type:"move"},gr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ei,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ei,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ei,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,r=null,a=null,o=this._targetRay,l=this._grip,h=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(h&&t.hand){a=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,i),d=this._getHandJoint(h,x);g!==null&&(d.matrix.fromArray(g.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=g.radius),d.visible=g!==null}let u=h.joints["index-finger-tip"],f=h.joints["thumb-tip"],c=u.position.distanceTo(f.position),p=.02,m=.005;h.inputState.pinching&&c>p+m?(h.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!h.inputState.pinching&&c<=p-m&&(h.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&r!==null&&(n=r),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Dx)))}return o!==null&&(o.visible=n!==null),l!==null&&(l.visible=r!==null),h!==null&&(h.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new ei;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},Ux=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Nx=`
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

}`,pc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,i){if(this.texture===null){let n=new hi,r=t.properties.get(n);r.__webglTexture=e.texture,(e.depthNear!=i.depthNear||e.depthFar!=i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new ye({vertexShader:Ux,fragmentShader:Nx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Bt(new Pi(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},mc=class extends On{constructor(t,e){super();let i=this,n=null,r=1,a=null,o="local-floor",l=1,h=null,u=null,f=null,c=null,p=null,m=null,x=new pc,g=e.getContextAttributes(),d=null,_=null,y=[],v=[],w=new rt,S=null,A=new je;A.viewport=new Te;let C=new je;C.viewport=new Te;let b=[A,C],M=new dc,P=null,D=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let it=y[$];return it===void 0&&(it=new gr,y[$]=it),it.getTargetRaySpace()},this.getControllerGrip=function($){let it=y[$];return it===void 0&&(it=new gr,y[$]=it),it.getGripSpace()},this.getHand=function($){let it=y[$];return it===void 0&&(it=new gr,y[$]=it),it.getHandSpace()};function N($){let it=v.indexOf($.inputSource);if(it===-1)return;let Et=y[it];Et!==void 0&&(Et.update($.inputSource,$.frame,h||a),Et.dispatchEvent({type:$.type,data:$.inputSource}))}function O(){n.removeEventListener("select",N),n.removeEventListener("selectstart",N),n.removeEventListener("selectend",N),n.removeEventListener("squeeze",N),n.removeEventListener("squeezestart",N),n.removeEventListener("squeezeend",N),n.removeEventListener("end",O),n.removeEventListener("inputsourceschange",q);for(let $=0;$<y.length;$++){let it=v[$];it!==null&&(v[$]=null,y[$].disconnect(it))}P=null,D=null,x.reset(),t.setRenderTarget(d),p=null,c=null,f=null,n=null,_=null,Zt.stop(),i.isPresenting=!1,t.setPixelRatio(S),t.setSize(w.width,w.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){o=$,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return h||a},this.setReferenceSpace=function($){h=$},this.getBaseLayer=function(){return c!==null?c:p},this.getBinding=function(){return f},this.getFrame=function(){return m},this.getSession=function(){return n},this.setSession=async function($){if(n=$,n!==null){if(d=t.getRenderTarget(),n.addEventListener("select",N),n.addEventListener("selectstart",N),n.addEventListener("selectend",N),n.addEventListener("squeeze",N),n.addEventListener("squeezestart",N),n.addEventListener("squeezeend",N),n.addEventListener("end",O),n.addEventListener("inputsourceschange",q),g.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(w),n.renderState.layers===void 0){let it={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(n,e,it),n.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),_=new qe(p.framebufferWidth,p.framebufferHeight,{format:Ci,type:vn,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let it=null,Et=null,ht=null;g.depth&&(ht=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,it=g.stencil?Bs:Ls,Et=g.stencil?Os:os);let Dt={colorFormat:e.RGBA8,depthFormat:ht,scaleFactor:r};f=new XRWebGLBinding(n,e),c=f.createProjectionLayer(Dt),n.updateRenderState({layers:[c]}),t.setPixelRatio(1),t.setSize(c.textureWidth,c.textureHeight,!1),_=new qe(c.textureWidth,c.textureHeight,{format:Ci,type:vn,depthTexture:new Ia(c.textureWidth,c.textureHeight,Et,void 0,void 0,void 0,void 0,void 0,void 0,it),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:c.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),h=null,a=await n.requestReferenceSpace(o),Zt.setContext(n),Zt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function q($){for(let it=0;it<$.removed.length;it++){let Et=$.removed[it],ht=v.indexOf(Et);ht>=0&&(v[ht]=null,y[ht].disconnect(Et))}for(let it=0;it<$.added.length;it++){let Et=$.added[it],ht=v.indexOf(Et);if(ht===-1){for(let Ht=0;Ht<y.length;Ht++)if(Ht>=v.length){v.push(Et),ht=Ht;break}else if(v[Ht]===null){v[Ht]=Et,ht=Ht;break}if(ht===-1)break}let Dt=y[ht];Dt&&Dt.connect(Et)}}let G=new L,st=new L;function W($,it,Et){G.setFromMatrixPosition(it.matrixWorld),st.setFromMatrixPosition(Et.matrixWorld);let ht=G.distanceTo(st),Dt=it.projectionMatrix.elements,Ht=Et.projectionMatrix.elements,Ot=Dt[14]/(Dt[10]-1),ae=Dt[14]/(Dt[10]+1),j=(Dt[9]+1)/Dt[5],ot=(Dt[9]-1)/Dt[5],I=(Dt[8]-1)/Dt[0],It=(Ht[8]+1)/Ht[0],et=Ot*I,bt=Ot*It,ut=ht/(-I+It),Ft=ut*-I;if(it.matrixWorld.decompose($.position,$.quaternion,$.scale),$.translateX(Ft),$.translateZ(ut),$.matrixWorld.compose($.position,$.quaternion,$.scale),$.matrixWorldInverse.copy($.matrixWorld).invert(),Dt[10]===-1)$.projectionMatrix.copy(it.projectionMatrix),$.projectionMatrixInverse.copy(it.projectionMatrixInverse);else{let _t=Ot+ut,R=ae+ut,T=et-Ft,B=bt+(ht-Ft),Z=j*ae/R*_t,Q=ot*ae/R*_t;$.projectionMatrix.makePerspective(T,B,Z,Q,_t,R),$.projectionMatrixInverse.copy($.projectionMatrix).invert()}}function X($,it){it===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(it.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(n===null)return;let it=$.near,Et=$.far;x.texture!==null&&(x.depthNear>0&&(it=x.depthNear),x.depthFar>0&&(Et=x.depthFar)),M.near=C.near=A.near=it,M.far=C.far=A.far=Et,(P!==M.near||D!==M.far)&&(n.updateRenderState({depthNear:M.near,depthFar:M.far}),P=M.near,D=M.far),A.layers.mask=$.layers.mask|2,C.layers.mask=$.layers.mask|4,M.layers.mask=A.layers.mask|C.layers.mask;let ht=$.parent,Dt=M.cameras;X(M,ht);for(let Ht=0;Ht<Dt.length;Ht++)X(Dt[Ht],ht);Dt.length===2?W(M,A,C):M.projectionMatrix.copy(A.projectionMatrix),ct($,M,ht)};function ct($,it,Et){Et===null?$.matrix.copy(it.matrixWorld):($.matrix.copy(Et.matrixWorld),$.matrix.invert(),$.matrix.multiply(it.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(it.projectionMatrix),$.projectionMatrixInverse.copy(it.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=wa*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(c===null&&p===null))return l},this.setFoveation=function($){l=$,c!==null&&(c.fixedFoveation=$),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=$)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(M)};let dt=null;function Ut($,it){if(u=it.getViewerPose(h||a),m=it,u!==null){let Et=u.views;p!==null&&(t.setRenderTargetFramebuffer(_,p.framebuffer),t.setRenderTarget(_));let ht=!1;Et.length!==M.cameras.length&&(M.cameras.length=0,ht=!0);for(let Ht=0;Ht<Et.length;Ht++){let Ot=Et[Ht],ae=null;if(p!==null)ae=p.getViewport(Ot);else{let ot=f.getViewSubImage(c,Ot);ae=ot.viewport,Ht===0&&(t.setRenderTargetTextures(_,ot.colorTexture,c.ignoreDepthValues?void 0:ot.depthStencilTexture),t.setRenderTarget(_))}let j=b[Ht];j===void 0&&(j=new je,j.layers.enable(Ht),j.viewport=new Te,b[Ht]=j),j.matrix.fromArray(Ot.transform.matrix),j.matrix.decompose(j.position,j.quaternion,j.scale),j.projectionMatrix.fromArray(Ot.projectionMatrix),j.projectionMatrixInverse.copy(j.projectionMatrix).invert(),j.viewport.set(ae.x,ae.y,ae.width,ae.height),Ht===0&&(M.matrix.copy(j.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),ht===!0&&M.cameras.push(j)}let Dt=n.enabledFeatures;if(Dt&&Dt.includes("depth-sensing")){let Ht=f.getDepthInformation(Et[0]);Ht&&Ht.isValid&&Ht.texture&&x.init(t,Ht,n.renderState)}}for(let Et=0;Et<y.length;Et++){let ht=v[Et],Dt=y[Et];ht!==null&&Dt!==void 0&&Dt.update(ht,it,h||a)}dt&&dt($,it),it.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:it}),m=null}let Zt=new gf;Zt.setAnimationLoop(Ut),this.setAnimationLoop=function($){dt=$},this.dispose=function(){}}},es=new Ri,Fx=new Yt;function zx(s,t){function e(g,d){g.matrixAutoUpdate===!0&&g.updateMatrix(),d.value.copy(g.matrix)}function i(g,d){d.color.getRGB(g.fogColor.value,mf(s)),d.isFog?(g.fogNear.value=d.near,g.fogFar.value=d.far):d.isFogExp2&&(g.fogDensity.value=d.density)}function n(g,d,_,y,v){d.isMeshBasicMaterial||d.isMeshLambertMaterial?r(g,d):d.isMeshToonMaterial?(r(g,d),f(g,d)):d.isMeshPhongMaterial?(r(g,d),u(g,d)):d.isMeshStandardMaterial?(r(g,d),c(g,d),d.isMeshPhysicalMaterial&&p(g,d,v)):d.isMeshMatcapMaterial?(r(g,d),m(g,d)):d.isMeshDepthMaterial?r(g,d):d.isMeshDistanceMaterial?(r(g,d),x(g,d)):d.isMeshNormalMaterial?r(g,d):d.isLineBasicMaterial?(a(g,d),d.isLineDashedMaterial&&o(g,d)):d.isPointsMaterial?l(g,d,_,y):d.isSpriteMaterial?h(g,d):d.isShadowMaterial?(g.color.value.copy(d.color),g.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(g,d){g.opacity.value=d.opacity,d.color&&g.diffuse.value.copy(d.color),d.emissive&&g.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(g.map.value=d.map,e(d.map,g.mapTransform)),d.alphaMap&&(g.alphaMap.value=d.alphaMap,e(d.alphaMap,g.alphaMapTransform)),d.bumpMap&&(g.bumpMap.value=d.bumpMap,e(d.bumpMap,g.bumpMapTransform),g.bumpScale.value=d.bumpScale,d.side===Qe&&(g.bumpScale.value*=-1)),d.normalMap&&(g.normalMap.value=d.normalMap,e(d.normalMap,g.normalMapTransform),g.normalScale.value.copy(d.normalScale),d.side===Qe&&g.normalScale.value.negate()),d.displacementMap&&(g.displacementMap.value=d.displacementMap,e(d.displacementMap,g.displacementMapTransform),g.displacementScale.value=d.displacementScale,g.displacementBias.value=d.displacementBias),d.emissiveMap&&(g.emissiveMap.value=d.emissiveMap,e(d.emissiveMap,g.emissiveMapTransform)),d.specularMap&&(g.specularMap.value=d.specularMap,e(d.specularMap,g.specularMapTransform)),d.alphaTest>0&&(g.alphaTest.value=d.alphaTest);let _=t.get(d),y=_.envMap,v=_.envMapRotation;y&&(g.envMap.value=y,es.copy(v),es.x*=-1,es.y*=-1,es.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(es.y*=-1,es.z*=-1),g.envMapRotation.value.setFromMatrix4(Fx.makeRotationFromEuler(es)),g.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=d.reflectivity,g.ior.value=d.ior,g.refractionRatio.value=d.refractionRatio),d.lightMap&&(g.lightMap.value=d.lightMap,g.lightMapIntensity.value=d.lightMapIntensity,e(d.lightMap,g.lightMapTransform)),d.aoMap&&(g.aoMap.value=d.aoMap,g.aoMapIntensity.value=d.aoMapIntensity,e(d.aoMap,g.aoMapTransform))}function a(g,d){g.diffuse.value.copy(d.color),g.opacity.value=d.opacity,d.map&&(g.map.value=d.map,e(d.map,g.mapTransform))}function o(g,d){g.dashSize.value=d.dashSize,g.totalSize.value=d.dashSize+d.gapSize,g.scale.value=d.scale}function l(g,d,_,y){g.diffuse.value.copy(d.color),g.opacity.value=d.opacity,g.size.value=d.size*_,g.scale.value=y*.5,d.map&&(g.map.value=d.map,e(d.map,g.uvTransform)),d.alphaMap&&(g.alphaMap.value=d.alphaMap,e(d.alphaMap,g.alphaMapTransform)),d.alphaTest>0&&(g.alphaTest.value=d.alphaTest)}function h(g,d){g.diffuse.value.copy(d.color),g.opacity.value=d.opacity,g.rotation.value=d.rotation,d.map&&(g.map.value=d.map,e(d.map,g.mapTransform)),d.alphaMap&&(g.alphaMap.value=d.alphaMap,e(d.alphaMap,g.alphaMapTransform)),d.alphaTest>0&&(g.alphaTest.value=d.alphaTest)}function u(g,d){g.specular.value.copy(d.specular),g.shininess.value=Math.max(d.shininess,1e-4)}function f(g,d){d.gradientMap&&(g.gradientMap.value=d.gradientMap)}function c(g,d){g.metalness.value=d.metalness,d.metalnessMap&&(g.metalnessMap.value=d.metalnessMap,e(d.metalnessMap,g.metalnessMapTransform)),g.roughness.value=d.roughness,d.roughnessMap&&(g.roughnessMap.value=d.roughnessMap,e(d.roughnessMap,g.roughnessMapTransform)),d.envMap&&(g.envMapIntensity.value=d.envMapIntensity)}function p(g,d,_){g.ior.value=d.ior,d.sheen>0&&(g.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),g.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(g.sheenColorMap.value=d.sheenColorMap,e(d.sheenColorMap,g.sheenColorMapTransform)),d.sheenRoughnessMap&&(g.sheenRoughnessMap.value=d.sheenRoughnessMap,e(d.sheenRoughnessMap,g.sheenRoughnessMapTransform))),d.clearcoat>0&&(g.clearcoat.value=d.clearcoat,g.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(g.clearcoatMap.value=d.clearcoatMap,e(d.clearcoatMap,g.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,e(d.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(g.clearcoatNormalMap.value=d.clearcoatNormalMap,e(d.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===Qe&&g.clearcoatNormalScale.value.negate())),d.dispersion>0&&(g.dispersion.value=d.dispersion),d.iridescence>0&&(g.iridescence.value=d.iridescence,g.iridescenceIOR.value=d.iridescenceIOR,g.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(g.iridescenceMap.value=d.iridescenceMap,e(d.iridescenceMap,g.iridescenceMapTransform)),d.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=d.iridescenceThicknessMap,e(d.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),d.transmission>0&&(g.transmission.value=d.transmission,g.transmissionSamplerMap.value=_.texture,g.transmissionSamplerSize.value.set(_.width,_.height),d.transmissionMap&&(g.transmissionMap.value=d.transmissionMap,e(d.transmissionMap,g.transmissionMapTransform)),g.thickness.value=d.thickness,d.thicknessMap&&(g.thicknessMap.value=d.thicknessMap,e(d.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=d.attenuationDistance,g.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(g.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(g.anisotropyMap.value=d.anisotropyMap,e(d.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=d.specularIntensity,g.specularColor.value.copy(d.specularColor),d.specularColorMap&&(g.specularColorMap.value=d.specularColorMap,e(d.specularColorMap,g.specularColorMapTransform)),d.specularIntensityMap&&(g.specularIntensityMap.value=d.specularIntensityMap,e(d.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,d){d.matcap&&(g.matcap.value=d.matcap)}function x(g,d){let _=t.get(d).light;g.referencePosition.value.setFromMatrixPosition(_.matrixWorld),g.nearDistance.value=_.shadow.camera.near,g.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function Ox(s,t,e,i){let n={},r={},a=[],o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(_,y){let v=y.program;i.uniformBlockBinding(_,v)}function h(_,y){let v=n[_.id];v===void 0&&(m(_),v=u(_),n[_.id]=v,_.addEventListener("dispose",g));let w=y.program;i.updateUBOMapping(_,w);let S=t.render.frame;r[_.id]!==S&&(c(_),r[_.id]=S)}function u(_){let y=f();_.__bindingPointIndex=y;let v=s.createBuffer(),w=_.__size,S=_.usage;return s.bindBuffer(s.UNIFORM_BUFFER,v),s.bufferData(s.UNIFORM_BUFFER,w,S),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,y,v),v}function f(){for(let _=0;_<o;_++)if(a.indexOf(_)===-1)return a.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function c(_){let y=n[_.id],v=_.uniforms,w=_.__cache;s.bindBuffer(s.UNIFORM_BUFFER,y);for(let S=0,A=v.length;S<A;S++){let C=Array.isArray(v[S])?v[S]:[v[S]];for(let b=0,M=C.length;b<M;b++){let P=C[b];if(p(P,S,b,w)===!0){let D=P.__offset,N=Array.isArray(P.value)?P.value:[P.value],O=0;for(let q=0;q<N.length;q++){let G=N[q],st=x(G);typeof G=="number"||typeof G=="boolean"?(P.__data[0]=G,s.bufferSubData(s.UNIFORM_BUFFER,D+O,P.__data)):G.isMatrix3?(P.__data[0]=G.elements[0],P.__data[1]=G.elements[1],P.__data[2]=G.elements[2],P.__data[3]=0,P.__data[4]=G.elements[3],P.__data[5]=G.elements[4],P.__data[6]=G.elements[5],P.__data[7]=0,P.__data[8]=G.elements[6],P.__data[9]=G.elements[7],P.__data[10]=G.elements[8],P.__data[11]=0):(G.toArray(P.__data,O),O+=st.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,D,P.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function p(_,y,v,w){let S=_.value,A=y+"_"+v;if(w[A]===void 0)return typeof S=="number"||typeof S=="boolean"?w[A]=S:w[A]=S.clone(),!0;{let C=w[A];if(typeof S=="number"||typeof S=="boolean"){if(C!==S)return w[A]=S,!0}else if(C.equals(S)===!1)return C.copy(S),!0}return!1}function m(_){let y=_.uniforms,v=0,w=16;for(let A=0,C=y.length;A<C;A++){let b=Array.isArray(y[A])?y[A]:[y[A]];for(let M=0,P=b.length;M<P;M++){let D=b[M],N=Array.isArray(D.value)?D.value:[D.value];for(let O=0,q=N.length;O<q;O++){let G=N[O],st=x(G),W=v%w,X=W%st.boundary,ct=W+X;v+=X,ct!==0&&w-ct<st.storage&&(v+=w-ct),D.__data=new Float32Array(st.storage/Float32Array.BYTES_PER_ELEMENT),D.__offset=v,v+=st.storage}}}let S=v%w;return S>0&&(v+=w-S),_.__size=v,_.__cache={},this}function x(_){let y={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(y.boundary=4,y.storage=4):_.isVector2?(y.boundary=8,y.storage=8):_.isVector3||_.isColor?(y.boundary=16,y.storage=12):_.isVector4?(y.boundary=16,y.storage=16):_.isMatrix3?(y.boundary=48,y.storage=48):_.isMatrix4?(y.boundary=64,y.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),y}function g(_){let y=_.target;y.removeEventListener("dispose",g);let v=a.indexOf(y.__bindingPointIndex);a.splice(v,1),s.deleteBuffer(n[y.id]),delete n[y.id],delete r[y.id]}function d(){for(let _ in n)s.deleteBuffer(n[_]);a=[],n={},r={}}return{bind:l,update:h,dispose:d}}var La=class{constructor(t={}){let{canvas:e=Gd(),context:i=null,depth:n=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:h=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:f=!1,reverseDepthBuffer:c=!1}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=a;let m=new Uint32Array(4),x=new Int32Array(4),g=null,d=null,_=[],y=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=oi,this.toneMapping=Fn,this.toneMappingExposure=1;let v=this,w=!1,S=0,A=0,C=null,b=-1,M=null,P=new Te,D=new Te,N=null,O=new ft(0),q=0,G=e.width,st=e.height,W=1,X=null,ct=null,dt=new Te(0,0,G,st),Ut=new Te(0,0,G,st),Zt=!1,$=new br,it=!1,Et=!1,ht=new Yt,Dt=new Yt,Ht=new L,Ot=new Te,ae={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},j=!1;function ot(){return C===null?W:1}let I=i;function It(E,F){return e.getContext(E,F)}try{let E={alpha:!0,depth:n,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:h,powerPreference:u,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r170"),e.addEventListener("webglcontextlost",K,!1),e.addEventListener("webglcontextrestored",vt,!1),e.addEventListener("webglcontextcreationerror",xt,!1),I===null){let F="webgl2";if(I=It(F,E),I===null)throw It(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw console.error("THREE.WebGLRenderer: "+E.message),E}let et,bt,ut,Ft,_t,R,T,B,Z,Q,J,At,mt,Mt,te,at,St,zt,kt,wt,se,Jt,Me,U;function gt(){et=new tg(I),et.init(),Jt=new Lx(I,et),bt=new $0(I,et,t,Jt),ut=new Rx(I,et),bt.reverseDepthBuffer&&c&&ut.buffers.depth.setReversed(!0),Ft=new ng(I),_t=new gx,R=new Ix(I,et,ut,_t,bt,Jt,Ft),T=new J0(v),B=new Q0(v),Z=new hp(I),Me=new q0(I,Z),Q=new eg(I,Z,Ft,Me),J=new rg(I,Q,Z,Ft),kt=new sg(I,bt,R),at=new Z0(_t),At=new mx(v,T,B,et,bt,Me,at),mt=new zx(v,_t),Mt=new yx,te=new wx(et),zt=new X0(v,T,B,ut,J,p,l),St=new Ax(v,J,bt),U=new Ox(I,Ft,bt,ut),wt=new Y0(I,et,Ft),se=new ig(I,et,Ft),Ft.programs=At.programs,v.capabilities=bt,v.extensions=et,v.properties=_t,v.renderLists=Mt,v.shadowMap=St,v.state=ut,v.info=Ft}gt();let Y=new mc(v,I);this.xr=Y,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let E=et.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=et.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return W},this.setPixelRatio=function(E){E!==void 0&&(W=E,this.setSize(G,st,!1))},this.getSize=function(E){return E.set(G,st)},this.setSize=function(E,F,H=!0){if(Y.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}G=E,st=F,e.width=Math.floor(E*W),e.height=Math.floor(F*W),H===!0&&(e.style.width=E+"px",e.style.height=F+"px"),this.setViewport(0,0,E,F)},this.getDrawingBufferSize=function(E){return E.set(G*W,st*W).floor()},this.setDrawingBufferSize=function(E,F,H){G=E,st=F,W=H,e.width=Math.floor(E*H),e.height=Math.floor(F*H),this.setViewport(0,0,E,F)},this.getCurrentViewport=function(E){return E.copy(P)},this.getViewport=function(E){return E.copy(dt)},this.setViewport=function(E,F,H,V){E.isVector4?dt.set(E.x,E.y,E.z,E.w):dt.set(E,F,H,V),ut.viewport(P.copy(dt).multiplyScalar(W).round())},this.getScissor=function(E){return E.copy(Ut)},this.setScissor=function(E,F,H,V){E.isVector4?Ut.set(E.x,E.y,E.z,E.w):Ut.set(E,F,H,V),ut.scissor(D.copy(Ut).multiplyScalar(W).round())},this.getScissorTest=function(){return Zt},this.setScissorTest=function(E){ut.setScissorTest(Zt=E)},this.setOpaqueSort=function(E){X=E},this.setTransparentSort=function(E){ct=E},this.getClearColor=function(E){return E.copy(zt.getClearColor())},this.setClearColor=function(){zt.setClearColor.apply(zt,arguments)},this.getClearAlpha=function(){return zt.getClearAlpha()},this.setClearAlpha=function(){zt.setClearAlpha.apply(zt,arguments)},this.clear=function(E=!0,F=!0,H=!0){let V=0;if(E){let z=!1;if(C!==null){let lt=C.texture.format;z=lt===th||lt===Qc||lt===jc}if(z){let lt=C.texture.type,yt=lt===vn||lt===os||lt===Mr||lt===Os||lt===Zc||lt===Jc,Ct=zt.getClearColor(),Rt=zt.getClearAlpha(),Vt=Ct.r,qt=Ct.g,Pt=Ct.b;yt?(m[0]=Vt,m[1]=qt,m[2]=Pt,m[3]=Rt,I.clearBufferuiv(I.COLOR,0,m)):(x[0]=Vt,x[1]=qt,x[2]=Pt,x[3]=Rt,I.clearBufferiv(I.COLOR,0,x))}else V|=I.COLOR_BUFFER_BIT}F&&(V|=I.DEPTH_BUFFER_BIT),H&&(V|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",K,!1),e.removeEventListener("webglcontextrestored",vt,!1),e.removeEventListener("webglcontextcreationerror",xt,!1),Mt.dispose(),te.dispose(),_t.dispose(),T.dispose(),B.dispose(),J.dispose(),Me.dispose(),U.dispose(),At.dispose(),Y.dispose(),Y.removeEventListener("sessionstart",Sh),Y.removeEventListener("sessionend",wh),Zn.stop()};function K(E){E.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),w=!0}function vt(){console.log("THREE.WebGLRenderer: Context Restored."),w=!1;let E=Ft.autoReset,F=St.enabled,H=St.autoUpdate,V=St.needsUpdate,z=St.type;gt(),Ft.autoReset=E,St.enabled=F,St.autoUpdate=H,St.needsUpdate=V,St.type=z}function xt(E){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function Xt(E){let F=E.target;F.removeEventListener("dispose",Xt),Le(F)}function Le(E){Ze(E),_t.remove(E)}function Ze(E){let F=_t.get(E).programs;F!==void 0&&(F.forEach(function(H){At.releaseProgram(H)}),E.isShaderMaterial&&At.releaseShaderCache(E))}this.renderBufferDirect=function(E,F,H,V,z,lt){F===null&&(F=ae);let yt=z.isMesh&&z.matrixWorld.determinant()<0,Ct=sd(E,F,H,V,z);ut.setMaterial(V,yt);let Rt=H.index,Vt=1;if(V.wireframe===!0){if(Rt=Q.getWireframeAttribute(H),Rt===void 0)return;Vt=2}let qt=H.drawRange,Pt=H.attributes.position,le=qt.start*Vt,be=(qt.start+qt.count)*Vt;lt!==null&&(le=Math.max(le,lt.start*Vt),be=Math.min(be,(lt.start+lt.count)*Vt)),Rt!==null?(le=Math.max(le,0),be=Math.min(be,Rt.count)):Pt!=null&&(le=Math.max(le,0),be=Math.min(be,Pt.count));let Se=be-le;if(Se<0||Se===1/0)return;Me.setup(z,V,Ct,H,Rt);let ri,fe=wt;if(Rt!==null&&(ri=Z.get(Rt),fe=se,fe.setIndex(ri)),z.isMesh)V.wireframe===!0?(ut.setLineWidth(V.wireframeLinewidth*ot()),fe.setMode(I.LINES)):fe.setMode(I.TRIANGLES);else if(z.isLine){let Lt=V.linewidth;Lt===void 0&&(Lt=1),ut.setLineWidth(Lt*ot()),z.isLineSegments?fe.setMode(I.LINES):z.isLineLoop?fe.setMode(I.LINE_LOOP):fe.setMode(I.LINE_STRIP)}else z.isPoints?fe.setMode(I.POINTS):z.isSprite&&fe.setMode(I.TRIANGLES);if(z.isBatchedMesh)if(z._multiDrawInstances!==null)fe.renderMultiDrawInstances(z._multiDrawStarts,z._multiDrawCounts,z._multiDrawCount,z._multiDrawInstances);else if(et.get("WEBGL_multi_draw"))fe.renderMultiDraw(z._multiDrawStarts,z._multiDrawCounts,z._multiDrawCount);else{let Lt=z._multiDrawStarts,ln=z._multiDrawCounts,de=z._multiDrawCount,Fi=Rt?Z.get(Rt).bytesPerElement:1,ps=_t.get(V).currentProgram.getUniforms();for(let xi=0;xi<de;xi++)ps.setValue(I,"_gl_DrawID",xi),fe.render(Lt[xi]/Fi,ln[xi])}else if(z.isInstancedMesh)fe.renderInstances(le,Se,z.count);else if(H.isInstancedBufferGeometry){let Lt=H._maxInstanceCount!==void 0?H._maxInstanceCount:1/0,ln=Math.min(H.instanceCount,Lt);fe.renderInstances(le,Se,ln)}else fe.render(le,Se)};function me(E,F,H){E.transparent===!0&&E.side===li&&E.forceSinglePass===!1?(E.side=Qe,E.needsUpdate=!0,Br(E,F,H),E.side=zn,E.needsUpdate=!0,Br(E,F,H),E.side=li):Br(E,F,H)}this.compile=function(E,F,H=null){H===null&&(H=E),d=te.get(H),d.init(F),y.push(d),H.traverseVisible(function(z){z.isLight&&z.layers.test(F.layers)&&(d.pushLight(z),z.castShadow&&d.pushShadow(z))}),E!==H&&E.traverseVisible(function(z){z.isLight&&z.layers.test(F.layers)&&(d.pushLight(z),z.castShadow&&d.pushShadow(z))}),d.setupLights();let V=new Set;return E.traverse(function(z){if(!(z.isMesh||z.isPoints||z.isLine||z.isSprite))return;let lt=z.material;if(lt)if(Array.isArray(lt))for(let yt=0;yt<lt.length;yt++){let Ct=lt[yt];me(Ct,H,z),V.add(Ct)}else me(lt,H,z),V.add(lt)}),y.pop(),d=null,V},this.compileAsync=function(E,F,H=null){let V=this.compile(E,F,H);return new Promise(z=>{function lt(){if(V.forEach(function(yt){_t.get(yt).currentProgram.isReady()&&V.delete(yt)}),V.size===0){z(E);return}setTimeout(lt,10)}et.get("KHR_parallel_shader_compile")!==null?lt():setTimeout(lt,10)})};let Ni=null;function on(E){Ni&&Ni(E)}function Sh(){Zn.stop()}function wh(){Zn.start()}let Zn=new gf;Zn.setAnimationLoop(on),typeof self<"u"&&Zn.setContext(self),this.setAnimationLoop=function(E){Ni=E,Y.setAnimationLoop(E),E===null?Zn.stop():Zn.start()},Y.addEventListener("sessionstart",Sh),Y.addEventListener("sessionend",wh),this.render=function(E,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(w===!0)return;if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),Y.enabled===!0&&Y.isPresenting===!0&&(Y.cameraAutoUpdate===!0&&Y.updateCamera(F),F=Y.getCamera()),E.isScene===!0&&E.onBeforeRender(v,E,F,C),d=te.get(E,y.length),d.init(F),y.push(d),Dt.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),$.setFromProjectionMatrix(Dt),Et=this.localClippingEnabled,it=at.init(this.clippingPlanes,Et),g=Mt.get(E,_.length),g.init(),_.push(g),Y.enabled===!0&&Y.isPresenting===!0){let lt=v.xr.getDepthSensingMesh();lt!==null&&Io(lt,F,-1/0,v.sortObjects)}Io(E,F,0,v.sortObjects),g.finish(),v.sortObjects===!0&&g.sort(X,ct),j=Y.enabled===!1||Y.isPresenting===!1||Y.hasDepthSensing()===!1,j&&zt.addToRenderList(g,E),this.info.render.frame++,it===!0&&at.beginShadows();let H=d.state.shadowsArray;St.render(H,E,F),it===!0&&at.endShadows(),this.info.autoReset===!0&&this.info.reset();let V=g.opaque,z=g.transmissive;if(d.setupLights(),F.isArrayCamera){let lt=F.cameras;if(z.length>0)for(let yt=0,Ct=lt.length;yt<Ct;yt++){let Rt=lt[yt];Eh(V,z,E,Rt)}j&&zt.render(E);for(let yt=0,Ct=lt.length;yt<Ct;yt++){let Rt=lt[yt];Th(g,E,Rt,Rt.viewport)}}else z.length>0&&Eh(V,z,E,F),j&&zt.render(E),Th(g,E,F);C!==null&&(R.updateMultisampleRenderTarget(C),R.updateRenderTargetMipmap(C)),E.isScene===!0&&E.onAfterRender(v,E,F),Me.resetDefaultState(),b=-1,M=null,y.pop(),y.length>0?(d=y[y.length-1],it===!0&&at.setGlobalState(v.clippingPlanes,d.state.camera)):d=null,_.pop(),_.length>0?g=_[_.length-1]:g=null};function Io(E,F,H,V){if(E.visible===!1)return;if(E.layers.test(F.layers)){if(E.isGroup)H=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(F);else if(E.isLight)d.pushLight(E),E.castShadow&&d.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||$.intersectsSprite(E)){V&&Ot.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Dt);let yt=J.update(E),Ct=E.material;Ct.visible&&g.push(E,yt,Ct,H,Ot.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||$.intersectsObject(E))){let yt=J.update(E),Ct=E.material;if(V&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Ot.copy(E.boundingSphere.center)):(yt.boundingSphere===null&&yt.computeBoundingSphere(),Ot.copy(yt.boundingSphere.center)),Ot.applyMatrix4(E.matrixWorld).applyMatrix4(Dt)),Array.isArray(Ct)){let Rt=yt.groups;for(let Vt=0,qt=Rt.length;Vt<qt;Vt++){let Pt=Rt[Vt],le=Ct[Pt.materialIndex];le&&le.visible&&g.push(E,yt,le,H,Ot.z,Pt)}}else Ct.visible&&g.push(E,yt,Ct,H,Ot.z,null)}}let lt=E.children;for(let yt=0,Ct=lt.length;yt<Ct;yt++)Io(lt[yt],F,H,V)}function Th(E,F,H,V){let z=E.opaque,lt=E.transmissive,yt=E.transparent;d.setupLightsView(H),it===!0&&at.setGlobalState(v.clippingPlanes,H),V&&ut.viewport(P.copy(V)),z.length>0&&Or(z,F,H),lt.length>0&&Or(lt,F,H),yt.length>0&&Or(yt,F,H),ut.buffers.depth.setTest(!0),ut.buffers.depth.setMask(!0),ut.buffers.color.setMask(!0),ut.setPolygonOffset(!1)}function Eh(E,F,H,V){if((H.isScene===!0?H.overrideMaterial:null)!==null)return;d.state.transmissionRenderTarget[V.id]===void 0&&(d.state.transmissionRenderTarget[V.id]=new qe(1,1,{generateMipmaps:!0,type:et.has("EXT_color_buffer_half_float")||et.has("EXT_color_buffer_float")?bi:vn,minFilter:gn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ee.workingColorSpace}));let lt=d.state.transmissionRenderTarget[V.id],yt=V.viewport||P;lt.setSize(yt.z,yt.w);let Ct=v.getRenderTarget();v.setRenderTarget(lt),v.getClearColor(O),q=v.getClearAlpha(),q<1&&v.setClearColor(16777215,.5),v.clear(),j&&zt.render(H);let Rt=v.toneMapping;v.toneMapping=Fn;let Vt=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),d.setupLightsView(V),it===!0&&at.setGlobalState(v.clippingPlanes,V),Or(E,H,V),R.updateMultisampleRenderTarget(lt),R.updateRenderTargetMipmap(lt),et.has("WEBGL_multisampled_render_to_texture")===!1){let qt=!1;for(let Pt=0,le=F.length;Pt<le;Pt++){let be=F[Pt],Se=be.object,ri=be.geometry,fe=be.material,Lt=be.group;if(fe.side===li&&Se.layers.test(V.layers)){let ln=fe.side;fe.side=Qe,fe.needsUpdate=!0,Ah(Se,H,V,ri,fe,Lt),fe.side=ln,fe.needsUpdate=!0,qt=!0}}qt===!0&&(R.updateMultisampleRenderTarget(lt),R.updateRenderTargetMipmap(lt))}v.setRenderTarget(Ct),v.setClearColor(O,q),Vt!==void 0&&(V.viewport=Vt),v.toneMapping=Rt}function Or(E,F,H){let V=F.isScene===!0?F.overrideMaterial:null;for(let z=0,lt=E.length;z<lt;z++){let yt=E[z],Ct=yt.object,Rt=yt.geometry,Vt=V===null?yt.material:V,qt=yt.group;Ct.layers.test(H.layers)&&Ah(Ct,F,H,Rt,Vt,qt)}}function Ah(E,F,H,V,z,lt){E.onBeforeRender(v,F,H,V,z,lt),E.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),z.onBeforeRender(v,F,H,V,E,lt),z.transparent===!0&&z.side===li&&z.forceSinglePass===!1?(z.side=Qe,z.needsUpdate=!0,v.renderBufferDirect(H,F,V,z,E,lt),z.side=zn,z.needsUpdate=!0,v.renderBufferDirect(H,F,V,z,E,lt),z.side=li):v.renderBufferDirect(H,F,V,z,E,lt),E.onAfterRender(v,F,H,V,z,lt)}function Br(E,F,H){F.isScene!==!0&&(F=ae);let V=_t.get(E),z=d.state.lights,lt=d.state.shadowsArray,yt=z.state.version,Ct=At.getParameters(E,z.state,lt,F,H),Rt=At.getProgramCacheKey(Ct),Vt=V.programs;V.environment=E.isMeshStandardMaterial?F.environment:null,V.fog=F.fog,V.envMap=(E.isMeshStandardMaterial?B:T).get(E.envMap||V.environment),V.envMapRotation=V.environment!==null&&E.envMap===null?F.environmentRotation:E.envMapRotation,Vt===void 0&&(E.addEventListener("dispose",Xt),Vt=new Map,V.programs=Vt);let qt=Vt.get(Rt);if(qt!==void 0){if(V.currentProgram===qt&&V.lightsStateVersion===yt)return Rh(E,Ct),qt}else Ct.uniforms=At.getUniforms(E),E.onBeforeCompile(Ct,v),qt=At.acquireProgram(Ct,Rt),Vt.set(Rt,qt),V.uniforms=Ct.uniforms;let Pt=V.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Pt.clippingPlanes=at.uniform),Rh(E,Ct),V.needsLights=ad(E),V.lightsStateVersion=yt,V.needsLights&&(Pt.ambientLightColor.value=z.state.ambient,Pt.lightProbe.value=z.state.probe,Pt.directionalLights.value=z.state.directional,Pt.directionalLightShadows.value=z.state.directionalShadow,Pt.spotLights.value=z.state.spot,Pt.spotLightShadows.value=z.state.spotShadow,Pt.rectAreaLights.value=z.state.rectArea,Pt.ltc_1.value=z.state.rectAreaLTC1,Pt.ltc_2.value=z.state.rectAreaLTC2,Pt.pointLights.value=z.state.point,Pt.pointLightShadows.value=z.state.pointShadow,Pt.hemisphereLights.value=z.state.hemi,Pt.directionalShadowMap.value=z.state.directionalShadowMap,Pt.directionalShadowMatrix.value=z.state.directionalShadowMatrix,Pt.spotShadowMap.value=z.state.spotShadowMap,Pt.spotLightMatrix.value=z.state.spotLightMatrix,Pt.spotLightMap.value=z.state.spotLightMap,Pt.pointShadowMap.value=z.state.pointShadowMap,Pt.pointShadowMatrix.value=z.state.pointShadowMatrix),V.currentProgram=qt,V.uniformsList=null,qt}function Ch(E){if(E.uniformsList===null){let F=E.currentProgram.getUniforms();E.uniformsList=Us.seqWithValue(F.seq,E.uniforms)}return E.uniformsList}function Rh(E,F){let H=_t.get(E);H.outputColorSpace=F.outputColorSpace,H.batching=F.batching,H.batchingColor=F.batchingColor,H.instancing=F.instancing,H.instancingColor=F.instancingColor,H.instancingMorph=F.instancingMorph,H.skinning=F.skinning,H.morphTargets=F.morphTargets,H.morphNormals=F.morphNormals,H.morphColors=F.morphColors,H.morphTargetsCount=F.morphTargetsCount,H.numClippingPlanes=F.numClippingPlanes,H.numIntersection=F.numClipIntersection,H.vertexAlphas=F.vertexAlphas,H.vertexTangents=F.vertexTangents,H.toneMapping=F.toneMapping}function sd(E,F,H,V,z){F.isScene!==!0&&(F=ae),R.resetTextureUnits();let lt=F.fog,yt=V.isMeshStandardMaterial?F.environment:null,Ct=C===null?v.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:Zs,Rt=(V.isMeshStandardMaterial?B:T).get(V.envMap||yt),Vt=V.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,qt=!!H.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),Pt=!!H.morphAttributes.position,le=!!H.morphAttributes.normal,be=!!H.morphAttributes.color,Se=Fn;V.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(Se=v.toneMapping);let ri=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,fe=ri!==void 0?ri.length:0,Lt=_t.get(V),ln=d.state.lights;if(it===!0&&(Et===!0||E!==M)){let Ei=E===M&&V.id===b;at.setState(V,E,Ei)}let de=!1;V.version===Lt.__version?(Lt.needsLights&&Lt.lightsStateVersion!==ln.state.version||Lt.outputColorSpace!==Ct||z.isBatchedMesh&&Lt.batching===!1||!z.isBatchedMesh&&Lt.batching===!0||z.isBatchedMesh&&Lt.batchingColor===!0&&z.colorTexture===null||z.isBatchedMesh&&Lt.batchingColor===!1&&z.colorTexture!==null||z.isInstancedMesh&&Lt.instancing===!1||!z.isInstancedMesh&&Lt.instancing===!0||z.isSkinnedMesh&&Lt.skinning===!1||!z.isSkinnedMesh&&Lt.skinning===!0||z.isInstancedMesh&&Lt.instancingColor===!0&&z.instanceColor===null||z.isInstancedMesh&&Lt.instancingColor===!1&&z.instanceColor!==null||z.isInstancedMesh&&Lt.instancingMorph===!0&&z.morphTexture===null||z.isInstancedMesh&&Lt.instancingMorph===!1&&z.morphTexture!==null||Lt.envMap!==Rt||V.fog===!0&&Lt.fog!==lt||Lt.numClippingPlanes!==void 0&&(Lt.numClippingPlanes!==at.numPlanes||Lt.numIntersection!==at.numIntersection)||Lt.vertexAlphas!==Vt||Lt.vertexTangents!==qt||Lt.morphTargets!==Pt||Lt.morphNormals!==le||Lt.morphColors!==be||Lt.toneMapping!==Se||Lt.morphTargetsCount!==fe)&&(de=!0):(de=!0,Lt.__version=V.version);let Fi=Lt.currentProgram;de===!0&&(Fi=Br(V,F,z));let ps=!1,xi=!1,sr=!1,we=Fi.getUniforms(),Zi=Lt.uniforms;if(ut.useProgram(Fi.program)&&(ps=!0,xi=!0,sr=!0),V.id!==b&&(b=V.id,xi=!0),ps||M!==E){ut.buffers.depth.getReversed()?(ht.copy(E.projectionMatrix),Xd(ht),qd(ht),we.setValue(I,"projectionMatrix",ht)):we.setValue(I,"projectionMatrix",E.projectionMatrix),we.setValue(I,"viewMatrix",E.matrixWorldInverse);let En=we.map.cameraPosition;En!==void 0&&En.setValue(I,Ht.setFromMatrixPosition(E.matrixWorld)),bt.logarithmicDepthBuffer&&we.setValue(I,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&we.setValue(I,"isOrthographic",E.isOrthographicCamera===!0),M!==E&&(M=E,xi=!0,sr=!0)}if(z.isSkinnedMesh){we.setOptional(I,z,"bindMatrix"),we.setOptional(I,z,"bindMatrixInverse");let Ei=z.skeleton;Ei&&(Ei.boneTexture===null&&Ei.computeBoneTexture(),we.setValue(I,"boneTexture",Ei.boneTexture,R))}z.isBatchedMesh&&(we.setOptional(I,z,"batchingTexture"),we.setValue(I,"batchingTexture",z._matricesTexture,R),we.setOptional(I,z,"batchingIdTexture"),we.setValue(I,"batchingIdTexture",z._indirectTexture,R),we.setOptional(I,z,"batchingColorTexture"),z._colorsTexture!==null&&we.setValue(I,"batchingColorTexture",z._colorsTexture,R));let rr=H.morphAttributes;if((rr.position!==void 0||rr.normal!==void 0||rr.color!==void 0)&&kt.update(z,H,Fi),(xi||Lt.receiveShadow!==z.receiveShadow)&&(Lt.receiveShadow=z.receiveShadow,we.setValue(I,"receiveShadow",z.receiveShadow)),V.isMeshGouraudMaterial&&V.envMap!==null&&(Zi.envMap.value=Rt,Zi.flipEnvMap.value=Rt.isCubeTexture&&Rt.isRenderTargetTexture===!1?-1:1),V.isMeshStandardMaterial&&V.envMap===null&&F.environment!==null&&(Zi.envMapIntensity.value=F.environmentIntensity),xi&&(we.setValue(I,"toneMappingExposure",v.toneMappingExposure),Lt.needsLights&&rd(Zi,sr),lt&&V.fog===!0&&mt.refreshFogUniforms(Zi,lt),mt.refreshMaterialUniforms(Zi,V,W,st,d.state.transmissionRenderTarget[E.id]),Us.upload(I,Ch(Lt),Zi,R)),V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(Us.upload(I,Ch(Lt),Zi,R),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&we.setValue(I,"center",z.center),we.setValue(I,"modelViewMatrix",z.modelViewMatrix),we.setValue(I,"normalMatrix",z.normalMatrix),we.setValue(I,"modelMatrix",z.matrixWorld),V.isShaderMaterial||V.isRawShaderMaterial){let Ei=V.uniformsGroups;for(let En=0,An=Ei.length;En<An;En++){let Ph=Ei[En];U.update(Ph,Fi),U.bind(Ph,Fi)}}return Fi}function rd(E,F){E.ambientLightColor.needsUpdate=F,E.lightProbe.needsUpdate=F,E.directionalLights.needsUpdate=F,E.directionalLightShadows.needsUpdate=F,E.pointLights.needsUpdate=F,E.pointLightShadows.needsUpdate=F,E.spotLights.needsUpdate=F,E.spotLightShadows.needsUpdate=F,E.rectAreaLights.needsUpdate=F,E.hemisphereLights.needsUpdate=F}function ad(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return S},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(E,F,H){_t.get(E.texture).__webglTexture=F,_t.get(E.depthTexture).__webglTexture=H;let V=_t.get(E);V.__hasExternalTextures=!0,V.__autoAllocateDepthBuffer=H===void 0,V.__autoAllocateDepthBuffer||et.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),V.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(E,F){let H=_t.get(E);H.__webglFramebuffer=F,H.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(E,F=0,H=0){C=E,S=F,A=H;let V=!0,z=null,lt=!1,yt=!1;if(E){let Rt=_t.get(E);if(Rt.__useDefaultFramebuffer!==void 0)ut.bindFramebuffer(I.FRAMEBUFFER,null),V=!1;else if(Rt.__webglFramebuffer===void 0)R.setupRenderTarget(E);else if(Rt.__hasExternalTextures)R.rebindTextures(E,_t.get(E.texture).__webglTexture,_t.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let Pt=E.depthTexture;if(Rt.__boundDepthTexture!==Pt){if(Pt!==null&&_t.has(Pt)&&(E.width!==Pt.image.width||E.height!==Pt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");R.setupDepthRenderbuffer(E)}}let Vt=E.texture;(Vt.isData3DTexture||Vt.isDataArrayTexture||Vt.isCompressedArrayTexture)&&(yt=!0);let qt=_t.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(qt[F])?z=qt[F][H]:z=qt[F],lt=!0):E.samples>0&&R.useMultisampledRTT(E)===!1?z=_t.get(E).__webglMultisampledFramebuffer:Array.isArray(qt)?z=qt[H]:z=qt,P.copy(E.viewport),D.copy(E.scissor),N=E.scissorTest}else P.copy(dt).multiplyScalar(W).floor(),D.copy(Ut).multiplyScalar(W).floor(),N=Zt;if(ut.bindFramebuffer(I.FRAMEBUFFER,z)&&V&&ut.drawBuffers(E,z),ut.viewport(P),ut.scissor(D),ut.setScissorTest(N),lt){let Rt=_t.get(E.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+F,Rt.__webglTexture,H)}else if(yt){let Rt=_t.get(E.texture),Vt=F||0;I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,Rt.__webglTexture,H||0,Vt)}b=-1},this.readRenderTargetPixels=function(E,F,H,V,z,lt,yt){if(!(E&&E.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ct=_t.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&yt!==void 0&&(Ct=Ct[yt]),Ct){ut.bindFramebuffer(I.FRAMEBUFFER,Ct);try{let Rt=E.texture,Vt=Rt.format,qt=Rt.type;if(!bt.textureFormatReadable(Vt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!bt.textureTypeReadable(qt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=E.width-V&&H>=0&&H<=E.height-z&&I.readPixels(F,H,V,z,Jt.convert(Vt),Jt.convert(qt),lt)}finally{let Rt=C!==null?_t.get(C).__webglFramebuffer:null;ut.bindFramebuffer(I.FRAMEBUFFER,Rt)}}},this.readRenderTargetPixelsAsync=async function(E,F,H,V,z,lt,yt){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ct=_t.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&yt!==void 0&&(Ct=Ct[yt]),Ct){let Rt=E.texture,Vt=Rt.format,qt=Rt.type;if(!bt.textureFormatReadable(Vt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!bt.textureTypeReadable(qt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(F>=0&&F<=E.width-V&&H>=0&&H<=E.height-z){ut.bindFramebuffer(I.FRAMEBUFFER,Ct);let Pt=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,Pt),I.bufferData(I.PIXEL_PACK_BUFFER,lt.byteLength,I.STREAM_READ),I.readPixels(F,H,V,z,Jt.convert(Vt),Jt.convert(qt),0);let le=C!==null?_t.get(C).__webglFramebuffer:null;ut.bindFramebuffer(I.FRAMEBUFFER,le);let be=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await Wd(I,be,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,Pt),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,lt),I.deleteBuffer(Pt),I.deleteSync(be),lt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(E,F=null,H=0){E.isTexture!==!0&&(pr("WebGLRenderer: copyFramebufferToTexture function signature has changed."),F=arguments[0]||null,E=arguments[1]);let V=Math.pow(2,-H),z=Math.floor(E.image.width*V),lt=Math.floor(E.image.height*V),yt=F!==null?F.x:0,Ct=F!==null?F.y:0;R.setTexture2D(E,0),I.copyTexSubImage2D(I.TEXTURE_2D,H,0,0,yt,Ct,z,lt),ut.unbindTexture()},this.copyTextureToTexture=function(E,F,H=null,V=null,z=0){E.isTexture!==!0&&(pr("WebGLRenderer: copyTextureToTexture function signature has changed."),V=arguments[0]||null,E=arguments[1],F=arguments[2],z=arguments[3]||0,H=null);let lt,yt,Ct,Rt,Vt,qt,Pt,le,be,Se=E.isCompressedTexture?E.mipmaps[z]:E.image;H!==null?(lt=H.max.x-H.min.x,yt=H.max.y-H.min.y,Ct=H.isBox3?H.max.z-H.min.z:1,Rt=H.min.x,Vt=H.min.y,qt=H.isBox3?H.min.z:0):(lt=Se.width,yt=Se.height,Ct=Se.depth||1,Rt=0,Vt=0,qt=0),V!==null?(Pt=V.x,le=V.y,be=V.z):(Pt=0,le=0,be=0);let ri=Jt.convert(F.format),fe=Jt.convert(F.type),Lt;F.isData3DTexture?(R.setTexture3D(F,0),Lt=I.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(R.setTexture2DArray(F,0),Lt=I.TEXTURE_2D_ARRAY):(R.setTexture2D(F,0),Lt=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,F.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,F.unpackAlignment);let ln=I.getParameter(I.UNPACK_ROW_LENGTH),de=I.getParameter(I.UNPACK_IMAGE_HEIGHT),Fi=I.getParameter(I.UNPACK_SKIP_PIXELS),ps=I.getParameter(I.UNPACK_SKIP_ROWS),xi=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,Se.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,Se.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Rt),I.pixelStorei(I.UNPACK_SKIP_ROWS,Vt),I.pixelStorei(I.UNPACK_SKIP_IMAGES,qt);let sr=E.isDataArrayTexture||E.isData3DTexture,we=F.isDataArrayTexture||F.isData3DTexture;if(E.isRenderTargetTexture||E.isDepthTexture){let Zi=_t.get(E),rr=_t.get(F),Ei=_t.get(Zi.__renderTarget),En=_t.get(rr.__renderTarget);ut.bindFramebuffer(I.READ_FRAMEBUFFER,Ei.__webglFramebuffer),ut.bindFramebuffer(I.DRAW_FRAMEBUFFER,En.__webglFramebuffer);for(let An=0;An<Ct;An++)sr&&I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,_t.get(E).__webglTexture,z,qt+An),E.isDepthTexture?(we&&I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,_t.get(F).__webglTexture,z,be+An),I.blitFramebuffer(Rt,Vt,lt,yt,Pt,le,lt,yt,I.DEPTH_BUFFER_BIT,I.NEAREST)):we?I.copyTexSubImage3D(Lt,z,Pt,le,be+An,Rt,Vt,lt,yt):I.copyTexSubImage2D(Lt,z,Pt,le,be+An,Rt,Vt,lt,yt);ut.bindFramebuffer(I.READ_FRAMEBUFFER,null),ut.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else we?E.isDataTexture||E.isData3DTexture?I.texSubImage3D(Lt,z,Pt,le,be,lt,yt,Ct,ri,fe,Se.data):F.isCompressedArrayTexture?I.compressedTexSubImage3D(Lt,z,Pt,le,be,lt,yt,Ct,ri,Se.data):I.texSubImage3D(Lt,z,Pt,le,be,lt,yt,Ct,ri,fe,Se):E.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,z,Pt,le,lt,yt,ri,fe,Se.data):E.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,z,Pt,le,Se.width,Se.height,ri,Se.data):I.texSubImage2D(I.TEXTURE_2D,z,Pt,le,lt,yt,ri,fe,Se);I.pixelStorei(I.UNPACK_ROW_LENGTH,ln),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,de),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Fi),I.pixelStorei(I.UNPACK_SKIP_ROWS,ps),I.pixelStorei(I.UNPACK_SKIP_IMAGES,xi),z===0&&F.generateMipmaps&&I.generateMipmap(Lt),ut.unbindTexture()},this.copyTextureToTexture3D=function(E,F,H=null,V=null,z=0){return E.isTexture!==!0&&(pr("WebGLRenderer: copyTextureToTexture3D function signature has changed."),H=arguments[0]||null,V=arguments[1]||null,E=arguments[2],F=arguments[3],z=arguments[4]||0),pr('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(E,F,H,V,z)},this.initRenderTarget=function(E){_t.get(E).__webglFramebuffer===void 0&&R.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?R.setTextureCube(E,0):E.isData3DTexture?R.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?R.setTexture2DArray(E,0):R.setTexture2D(E,0),ut.unbindTexture()},this.resetState=function(){S=0,A=0,C=null,ut.reset(),Me.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return xn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=ee._getDrawingBufferColorSpace(t),e.unpackColorSpace=ee._getUnpackColorSpace()}},Da=class s{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new ft(t),this.density=e}clone(){return new s(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Xs=class extends Fe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ri,this.environmentIntensity=1,this.environmentRotation=new Ri,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var Iu=new L,Lu=new Te,Du=new Te,Bx=new L,Uu=new Yt,oa=new L,ll=new Mi,Nu=new Yt,cl=new ks,Ua=class extends Bt{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Uh,this.bindMatrix=new Yt,this.bindMatrixInverse=new Yt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new tn),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,oa),this.boundingBox.expandByPoint(oa)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Mi),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,oa),this.boundingSphere.expandByPoint(oa)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}raycast(t,e){let i=this.material,n=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ll.copy(this.boundingSphere),ll.applyMatrix4(n),t.ray.intersectsSphere(ll)!==!1&&(Nu.copy(n).invert(),cl.copy(t.ray).applyMatrix4(Nu),!(this.boundingBox!==null&&cl.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,cl)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new Te,e=this.geometry.attributes.skinWeight;for(let i=0,n=e.count;i<n;i++){t.fromBufferAttribute(e,i);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(i,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===Uh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Pd?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let i=this.skeleton,n=this.geometry;Lu.fromBufferAttribute(n.attributes.skinIndex,t),Du.fromBufferAttribute(n.attributes.skinWeight,t),Iu.copy(e).applyMatrix4(this.bindMatrix),e.set(0,0,0);for(let r=0;r<4;r++){let a=Du.getComponent(r);if(a!==0){let o=Lu.getComponent(r);Uu.multiplyMatrices(i.bones[o].matrixWorld,i.boneInverses[o]),e.addScaledVector(Bx.copy(Iu).applyMatrix4(Uu),a)}}return e.applyMatrix4(this.bindMatrixInverse)}},Sr=class extends Fe{constructor(){super(),this.isBone=!0,this.type="Bone"}},Na=class extends hi{constructor(t=null,e=1,i=1,n,r,a,o,l,h=_i,u=_i,f,c){super(null,a,o,l,h,u,n,r,f,c),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Fu=new Yt,kx=new Yt,Fa=class s{constructor(t=[],e=[]){this.uuid=us(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,n=this.bones.length;i<n;i++)this.boneInverses.push(new Yt)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let i=new Yt;this.bones[t]&&i.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&i.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let t=this.bones,e=this.boneInverses,i=this.boneMatrices,n=this.boneTexture;for(let r=0,a=t.length;r<a;r++){let o=t[r]?t[r].matrixWorld:kx;Fu.multiplyMatrices(o,e[r]),Fu.toArray(i,r*16)}n!==null&&(n.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let i=new Na(e,t,t,Ci,ki);return i.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=i,this}getBoneByName(t){for(let e=0,i=this.bones.length;e<i;e++){let n=this.bones[e];if(n.name===t)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let i=0,n=t.bones.length;i<n;i++){let r=t.bones[i],a=e[r];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),a=new Sr),this.bones.push(a),this.boneInverses.push(new Yt().fromArray(t.boneInverses[i]))}return this.init(),this}toJSON(){let t={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,i=this.boneInverses;for(let n=0,r=e.length;n<r;n++){let a=e[n];t.bones.push(a.uuid);let o=i[n];t.boneInverses.push(o.toArray())}return t}},wr=class extends Ee{constructor(t,e,i,n=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Rs=new Yt,zu=new Yt,la=[],Ou=new tn,Hx=new Yt,ur=new Bt,fr=new Mi,Hi=class extends Bt{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new wr(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let n=0;n<i;n++)this.setMatrixAt(n,Hx)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new tn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Rs),Ou.copy(t.boundingBox).applyMatrix4(Rs),this.boundingBox.union(Ou)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Mi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Rs),fr.copy(t.boundingSphere).applyMatrix4(Rs),this.boundingSphere.union(fr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,n=this.morphTexture.source.data.data,r=i.length+1,a=t*r+1;for(let o=0;o<i.length;o++)i[o]=n[a+o]}raycast(t,e){let i=this.matrixWorld,n=this.count;if(ur.geometry=this.geometry,ur.material=this.material,ur.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),fr.copy(this.boundingSphere),fr.applyMatrix4(i),t.ray.intersectsSphere(fr)!==!1))for(let r=0;r<n;r++){this.getMatrixAt(r,Rs),zu.multiplyMatrices(i,Rs),ur.matrixWorld=zu,ur.raycast(t,la);for(let a=0,o=la.length;a<o;a++){let l=la[a];l.instanceId=r,l.object=this,e.push(l)}la.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new wr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let i=e.morphTargetInfluences,n=i.length+1;this.morphTexture===null&&(this.morphTexture=new Na(new Float32Array(n*this.count),n,this.count,Kc,ki));let r=this.morphTexture.source.data.data,a=0;for(let h=0;h<i.length;h++)a+=i[h];let o=this.geometry.morphTargetsRelative?1:1-a,l=n*t;r[l]=o,r.set(i,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var gc=class extends _n{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new ft(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},za=new L,Oa=new L,Bu=new Yt,dr=new ks,ca=new Mi,hl=new L,ku=new L,xc=class extends Fe{constructor(t=new xe,e=new gc){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[0];for(let n=1,r=e.count;n<r;n++)za.fromBufferAttribute(e,n-1),Oa.fromBufferAttribute(e,n),i[n]=i[n-1],i[n]+=za.distanceTo(Oa);t.setAttribute("lineDistance",new jt(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let i=this.geometry,n=this.matrixWorld,r=t.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),ca.copy(i.boundingSphere),ca.applyMatrix4(n),ca.radius+=r,t.ray.intersectsSphere(ca)===!1)return;Bu.copy(n).invert(),dr.copy(t.ray).applyMatrix4(Bu);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,h=this.isLineSegments?2:1,u=i.index,c=i.attributes.position;if(u!==null){let p=Math.max(0,a.start),m=Math.min(u.count,a.start+a.count);for(let x=p,g=m-1;x<g;x+=h){let d=u.getX(x),_=u.getX(x+1),y=ha(this,t,dr,l,d,_);y&&e.push(y)}if(this.isLineLoop){let x=u.getX(m-1),g=u.getX(p),d=ha(this,t,dr,l,x,g);d&&e.push(d)}}else{let p=Math.max(0,a.start),m=Math.min(c.count,a.start+a.count);for(let x=p,g=m-1;x<g;x+=h){let d=ha(this,t,dr,l,x,x+1);d&&e.push(d)}if(this.isLineLoop){let x=ha(this,t,dr,l,m-1,p);x&&e.push(x)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){let o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function ha(s,t,e,i,n,r){let a=s.geometry.attributes.position;if(za.fromBufferAttribute(a,n),Oa.fromBufferAttribute(a,r),e.distanceSqToSegment(za,Oa,hl,ku)>i)return;hl.applyMatrix4(s.matrixWorld);let l=t.ray.origin.distanceTo(hl);if(!(l<t.near||l>t.far))return{distance:l,point:ku.clone().applyMatrix4(s.matrixWorld),index:n,face:null,faceIndex:null,barycoord:null,object:s}}var Hu=new L,Vu=new L,Ba=class extends xc{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[];for(let n=0,r=e.count;n<r;n+=2)Hu.fromBufferAttribute(e,n),Vu.fromBufferAttribute(e,n+1),i[n]=n===0?0:i[n-1],i[n+1]=i[n]+Hu.distanceTo(Vu);t.setAttribute("lineDistance",new jt(i,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var yc=class extends _n{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new ft(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Gu=new Yt,vc=new ks,ua=new Mi,fa=new L,ka=class extends Fe{constructor(t=new xe,e=new yc){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let i=this.geometry,n=this.matrixWorld,r=t.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),ua.copy(i.boundingSphere),ua.applyMatrix4(n),ua.radius+=r,t.ray.intersectsSphere(ua)===!1)return;Gu.copy(n).invert(),vc.copy(t.ray).applyMatrix4(Gu);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,h=i.index,f=i.attributes.position;if(h!==null){let c=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let m=c,x=p;m<x;m++){let g=h.getX(m);fa.fromBufferAttribute(f,g),Wu(fa,g,l,n,t,e,this)}}else{let c=Math.max(0,a.start),p=Math.min(f.count,a.start+a.count);for(let m=c,x=p;m<x;m++)fa.fromBufferAttribute(f,m),Wu(fa,m,l,n,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){let o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Wu(s,t,e,i,n,r,a){let o=vc.distanceSqToPoint(s);if(o<e){let l=new L;vc.closestPointToPoint(s,l),l.applyMatrix4(i);let h=n.ray.origin.distanceTo(l);if(h<n.near||h>n.far)return;r.push({distance:h,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var Ha=class extends hi{constructor(t,e,i,n,r,a,o,l,h){super(t,e,i,n,r,a,o,l,h),this.isCanvasTexture=!0,this.needsUpdate=!0}},Ii=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,n=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),r+=i.distanceTo(n),e.push(r),n=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let i=this.getLengths(),n=0,r=i.length,a;e?a=e:a=t*i[r-1];let o=0,l=r-1,h;for(;o<=l;)if(n=Math.floor(o+(l-o)/2),h=i[n]-a,h<0)o=n+1;else if(h>0)l=n-1;else{l=n;break}if(n=l,i[n]===a)return n/(r-1);let u=i[n],c=i[n+1]-u,p=(a-u)/c;return(n+p)/(r-1)}getTangent(t,e){let n=t-1e-4,r=t+1e-4;n<0&&(n=0),r>1&&(r=1);let a=this.getPoint(n),o=this.getPoint(r),l=e||(a.isVector2?new rt:new L);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e){let i=new L,n=[],r=[],a=[],o=new L,l=new Yt;for(let p=0;p<=t;p++){let m=p/t;n[p]=this.getTangentAt(m,new L)}r[0]=new L,a[0]=new L;let h=Number.MAX_VALUE,u=Math.abs(n[0].x),f=Math.abs(n[0].y),c=Math.abs(n[0].z);u<=h&&(h=u,i.set(1,0,0)),f<=h&&(h=f,i.set(0,1,0)),c<=h&&i.set(0,0,1),o.crossVectors(n[0],i).normalize(),r[0].crossVectors(n[0],o),a[0].crossVectors(n[0],r[0]);for(let p=1;p<=t;p++){if(r[p]=r[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(n[p-1],n[p]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(Xe(n[p-1].dot(n[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(o,m))}a[p].crossVectors(n[p],r[p])}if(e===!0){let p=Math.acos(Xe(r[0].dot(r[t]),-1,1));p/=t,n[0].dot(o.crossVectors(r[0],r[t]))>0&&(p=-p);for(let m=1;m<=t;m++)r[m].applyMatrix4(l.makeRotationAxis(n[m],p*m)),a[m].crossVectors(n[m],r[m])}return{tangents:n,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},Tr=class extends Ii{constructor(t=0,e=0,i=1,n=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=n,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new rt){let i=e,n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=n;for(;r>n;)r-=n;r<Number.EPSILON&&(a?r=0:r=n),this.aClockwise===!0&&!a&&(r===n?r=-n:r=r-n);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),h=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let u=Math.cos(this.aRotation),f=Math.sin(this.aRotation),c=l-this.aX,p=h-this.aY;l=c*u-p*f+this.aX,h=c*f+p*u+this.aY}return i.set(l,h)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},_c=class extends Tr{constructor(t,e,i,n,r,a){super(t,e,i,i,n,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function ih(){let s=0,t=0,e=0,i=0;function n(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,h){n(a,o,h*(o-r),h*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,h,u,f){let c=(a-r)/h-(o-r)/(h+u)+(o-a)/u,p=(o-a)/u-(l-a)/(u+f)+(l-o)/f;c*=u,p*=u,n(a,o,c,p)},calc:function(r){let a=r*r,o=a*r;return s+t*r+e*a+i*o}}}var da=new L,ul=new ih,fl=new ih,dl=new ih,Mc=class extends Ii{constructor(t=[],e=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=n}getPoint(t,e=new L){let i=e,n=this.points,r=n.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let h,u;this.closed||o>0?h=n[(o-1)%r]:(da.subVectors(n[0],n[1]).add(n[0]),h=da);let f=n[o%r],c=n[(o+1)%r];if(this.closed||o+2<r?u=n[(o+2)%r]:(da.subVectors(n[r-1],n[r-2]).add(n[r-1]),u=da),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,m=Math.pow(h.distanceToSquared(f),p),x=Math.pow(f.distanceToSquared(c),p),g=Math.pow(c.distanceToSquared(u),p);x<1e-4&&(x=1),m<1e-4&&(m=x),g<1e-4&&(g=x),ul.initNonuniformCatmullRom(h.x,f.x,c.x,u.x,m,x,g),fl.initNonuniformCatmullRom(h.y,f.y,c.y,u.y,m,x,g),dl.initNonuniformCatmullRom(h.z,f.z,c.z,u.z,m,x,g)}else this.curveType==="catmullrom"&&(ul.initCatmullRom(h.x,f.x,c.x,u.x,this.tension),fl.initCatmullRom(h.y,f.y,c.y,u.y,this.tension),dl.initCatmullRom(h.z,f.z,c.z,u.z,this.tension));return i.set(ul.calc(l),fl.calc(l),dl.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new L().fromArray(n))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Xu(s,t,e,i,n){let r=(i-t)*.5,a=(n-e)*.5,o=s*s,l=s*o;return(2*e-2*i+r+a)*l+(-3*e+3*i-2*r-a)*o+r*s+e}function Vx(s,t){let e=1-s;return e*e*t}function Gx(s,t){return 2*(1-s)*s*t}function Wx(s,t){return s*s*t}function xr(s,t,e,i){return Vx(s,t)+Gx(s,e)+Wx(s,i)}function Xx(s,t){let e=1-s;return e*e*e*t}function qx(s,t){let e=1-s;return 3*e*e*s*t}function Yx(s,t){return 3*(1-s)*s*s*t}function $x(s,t){return s*s*s*t}function yr(s,t,e,i,n){return Xx(s,t)+qx(s,e)+Yx(s,i)+$x(s,n)}var Va=class extends Ii{constructor(t=new rt,e=new rt,i=new rt,n=new rt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new rt){let i=e,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(yr(t,n.x,r.x,a.x,o.x),yr(t,n.y,r.y,a.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},bc=class extends Ii{constructor(t=new L,e=new L,i=new L,n=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new L){let i=e,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(yr(t,n.x,r.x,a.x,o.x),yr(t,n.y,r.y,a.y,o.y),yr(t,n.z,r.z,a.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Ga=class extends Ii{constructor(t=new rt,e=new rt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new rt){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new rt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Sc=class extends Ii{constructor(t=new L,e=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new L){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new L){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Wa=class extends Ii{constructor(t=new rt,e=new rt,i=new rt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new rt){let i=e,n=this.v0,r=this.v1,a=this.v2;return i.set(xr(t,n.x,r.x,a.x),xr(t,n.y,r.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},wc=class extends Ii{constructor(t=new L,e=new L,i=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new L){let i=e,n=this.v0,r=this.v1,a=this.v2;return i.set(xr(t,n.x,r.x,a.x),xr(t,n.y,r.y,a.y),xr(t,n.z,r.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Xa=class extends Ii{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new rt){let i=e,n=this.points,r=(n.length-1)*t,a=Math.floor(r),o=r-a,l=n[a===0?a:a-1],h=n[a],u=n[a>n.length-2?n.length-1:a+1],f=n[a>n.length-3?n.length-1:a+2];return i.set(Xu(o,l.x,h.x,u.x,f.x),Xu(o,l.y,h.y,u.y,f.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new rt().fromArray(n))}return this}},Tc=Object.freeze({__proto__:null,ArcCurve:_c,CatmullRomCurve3:Mc,CubicBezierCurve:Va,CubicBezierCurve3:bc,EllipseCurve:Tr,LineCurve:Ga,LineCurve3:Sc,QuadraticBezierCurve:Wa,QuadraticBezierCurve3:wc,SplineCurve:Xa}),Ec=class extends Ii{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Tc[i](e,t))}return this}getPoint(t,e){let i=t*this.getLength(),n=this.getCurveLengths(),r=0;for(;r<n.length;){if(n[r]>=i){let a=n[r]-i,o=this.curves[r],l=o.getLength(),h=l===0?0:1-a/l;return o.getPointAt(h,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let i=0,n=this.curves.length;i<n;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],i;for(let n=0,r=this.curves;n<r.length;n++){let a=r[n],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let h=0;h<l.length;h++){let u=l[h];i&&i.equals(u)||(e.push(u),i=u)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let n=t.curves[e];this.curves.push(n.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){let n=this.curves[e];t.curves.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let n=t.curves[e];this.curves.push(new Tc[n.type]().fromJSON(n))}return this}},qa=class extends Ec{constructor(t){super(),this.type="Path",this.currentPoint=new rt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let i=new Ga(this.currentPoint.clone(),new rt(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,n){let r=new Wa(this.currentPoint.clone(),new rt(t,e),new rt(i,n));return this.curves.push(r),this.currentPoint.set(i,n),this}bezierCurveTo(t,e,i,n,r,a){let o=new Va(this.currentPoint.clone(),new rt(t,e),new rt(i,n),new rt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),i=new Xa(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,n,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,i,n,r,a),this}absarc(t,e,i,n,r,a){return this.absellipse(t,e,i,i,n,r,a),this}ellipse(t,e,i,n,r,a,o,l){let h=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(t+h,e+u,i,n,r,a,o,l),this}absellipse(t,e,i,n,r,a,o,l){let h=new Tr(t,e,i,n,r,a,o,l);if(this.curves.length>0){let f=h.getPoint(0);f.equals(this.currentPoint)||this.lineTo(f.x,f.y)}this.curves.push(h);let u=h.getPoint(1);return this.currentPoint.copy(u),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}};var Ae=class s extends xe{constructor(t=1,e=1,i=1,n=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:n,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let h=this;n=Math.floor(n),r=Math.floor(r);let u=[],f=[],c=[],p=[],m=0,x=[],g=i/2,d=0;_(),a===!1&&(t>0&&y(!0),e>0&&y(!1)),this.setIndex(u),this.setAttribute("position",new jt(f,3)),this.setAttribute("normal",new jt(c,3)),this.setAttribute("uv",new jt(p,2));function _(){let v=new L,w=new L,S=0,A=(e-t)/i;for(let C=0;C<=r;C++){let b=[],M=C/r,P=M*(e-t)+t;for(let D=0;D<=n;D++){let N=D/n,O=N*l+o,q=Math.sin(O),G=Math.cos(O);w.x=P*q,w.y=-M*i+g,w.z=P*G,f.push(w.x,w.y,w.z),v.set(q,A,G).normalize(),c.push(v.x,v.y,v.z),p.push(N,1-M),b.push(m++)}x.push(b)}for(let C=0;C<n;C++)for(let b=0;b<r;b++){let M=x[b][C],P=x[b+1][C],D=x[b+1][C+1],N=x[b][C+1];(t>0||b!==0)&&(u.push(M,P,N),S+=3),(e>0||b!==r-1)&&(u.push(P,D,N),S+=3)}h.addGroup(d,S,0),d+=S}function y(v){let w=m,S=new rt,A=new L,C=0,b=v===!0?t:e,M=v===!0?1:-1;for(let D=1;D<=n;D++)f.push(0,g*M,0),c.push(0,M,0),p.push(.5,.5),m++;let P=m;for(let D=0;D<=n;D++){let O=D/n*l+o,q=Math.cos(O),G=Math.sin(O);A.x=b*G,A.y=g*M,A.z=b*q,f.push(A.x,A.y,A.z),c.push(0,M,0),S.x=q*.5+.5,S.y=G*.5*M+.5,p.push(S.x,S.y),m++}for(let D=0;D<n;D++){let N=w+D,O=P+D;v===!0?u.push(O,O+1,N):u.push(O+1,O,N),C+=3}h.addGroup(d,C,v===!0?1:2),d+=C}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Er=class s extends Ae{constructor(t=1,e=1,i=32,n=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,i,n,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:n,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new s(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ac=class s extends xe{constructor(t=[],e=[],i=1,n=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:n};let r=[],a=[];o(n),h(i),u(),this.setAttribute("position",new jt(r,3)),this.setAttribute("normal",new jt(r.slice(),3)),this.setAttribute("uv",new jt(a,2)),n===0?this.computeVertexNormals():this.normalizeNormals();function o(_){let y=new L,v=new L,w=new L;for(let S=0;S<e.length;S+=3)p(e[S+0],y),p(e[S+1],v),p(e[S+2],w),l(y,v,w,_)}function l(_,y,v,w){let S=w+1,A=[];for(let C=0;C<=S;C++){A[C]=[];let b=_.clone().lerp(v,C/S),M=y.clone().lerp(v,C/S),P=S-C;for(let D=0;D<=P;D++)D===0&&C===S?A[C][D]=b:A[C][D]=b.clone().lerp(M,D/P)}for(let C=0;C<S;C++)for(let b=0;b<2*(S-C)-1;b++){let M=Math.floor(b/2);b%2===0?(c(A[C][M+1]),c(A[C+1][M]),c(A[C][M])):(c(A[C][M+1]),c(A[C+1][M+1]),c(A[C+1][M]))}}function h(_){let y=new L;for(let v=0;v<r.length;v+=3)y.x=r[v+0],y.y=r[v+1],y.z=r[v+2],y.normalize().multiplyScalar(_),r[v+0]=y.x,r[v+1]=y.y,r[v+2]=y.z}function u(){let _=new L;for(let y=0;y<r.length;y+=3){_.x=r[y+0],_.y=r[y+1],_.z=r[y+2];let v=g(_)/2/Math.PI+.5,w=d(_)/Math.PI+.5;a.push(v,1-w)}m(),f()}function f(){for(let _=0;_<a.length;_+=6){let y=a[_+0],v=a[_+2],w=a[_+4],S=Math.max(y,v,w),A=Math.min(y,v,w);S>.9&&A<.1&&(y<.2&&(a[_+0]+=1),v<.2&&(a[_+2]+=1),w<.2&&(a[_+4]+=1))}}function c(_){r.push(_.x,_.y,_.z)}function p(_,y){let v=_*3;y.x=t[v+0],y.y=t[v+1],y.z=t[v+2]}function m(){let _=new L,y=new L,v=new L,w=new L,S=new rt,A=new rt,C=new rt;for(let b=0,M=0;b<r.length;b+=9,M+=6){_.set(r[b+0],r[b+1],r[b+2]),y.set(r[b+3],r[b+4],r[b+5]),v.set(r[b+6],r[b+7],r[b+8]),S.set(a[M+0],a[M+1]),A.set(a[M+2],a[M+3]),C.set(a[M+4],a[M+5]),w.copy(_).add(y).add(v).divideScalar(3);let P=g(w);x(S,M+0,_,P),x(A,M+2,y,P),x(C,M+4,v,P)}}function x(_,y,v,w){w<0&&_.x===1&&(a[y]=_.x-1),v.x===0&&v.z===0&&(a[y]=w/2/Math.PI+.5)}function g(_){return Math.atan2(_.z,-_.x)}function d(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.vertices,t.indices,t.radius,t.details)}};var qs=class extends qa{constructor(t){super(t),this.uuid=us(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let i=0,n=this.holes.length;i<n;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let n=t.holes[e];this.holes.push(n.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){let n=this.holes[e];t.holes.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let n=t.holes[e];this.holes.push(new qa().fromJSON(n))}return this}},Zx={triangulate:function(s,t,e=2){let i=t&&t.length,n=i?t[0]*e:s.length,r=Mf(s,0,n,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,h,u,f,c,p;if(i&&(r=ty(s,t,r,e)),s.length>80*e){o=h=s[0],l=u=s[1];for(let m=e;m<n;m+=e)f=s[m],c=s[m+1],f<o&&(o=f),c<l&&(l=c),f>h&&(h=f),c>u&&(u=c);p=Math.max(h-o,u-l),p=p!==0?32767/p:0}return Ar(r,a,e,o,l,p,0),a}};function Mf(s,t,e,i,n){let r,a;if(n===uy(s,t,e,i)>0)for(r=t;r<e;r+=i)a=qu(r,s[r],s[r+1],a);else for(r=e-i;r>=t;r-=i)a=qu(r,s[r],s[r+1],a);return a&&ao(a,a.next)&&(Rr(a),a=a.next),a}function ls(s,t){if(!s)return s;t||(t=s);let e=s,i;do if(i=!1,!e.steiner&&(ao(e,e.next)||Ie(e.prev,e,e.next)===0)){if(Rr(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function Ar(s,t,e,i,n,r,a){if(!s)return;!a&&r&&ry(s,i,n,r);let o=s,l,h;for(;s.prev!==s.next;){if(l=s.prev,h=s.next,r?Kx(s,i,n,r):Jx(s)){t.push(l.i/e|0),t.push(s.i/e|0),t.push(h.i/e|0),Rr(s),s=h.next,o=h.next;continue}if(s=h,s===o){a?a===1?(s=jx(ls(s),t,e),Ar(s,t,e,i,n,r,2)):a===2&&Qx(s,t,e,i,n,r):Ar(ls(s),t,e,i,n,r,1);break}}}function Jx(s){let t=s.prev,e=s,i=s.next;if(Ie(t,e,i)>=0)return!1;let n=t.x,r=e.x,a=i.x,o=t.y,l=e.y,h=i.y,u=n<r?n<a?n:a:r<a?r:a,f=o<l?o<h?o:h:l<h?l:h,c=n>r?n>a?n:a:r>a?r:a,p=o>l?o>h?o:h:l>h?l:h,m=i.next;for(;m!==t;){if(m.x>=u&&m.x<=c&&m.y>=f&&m.y<=p&&Is(n,o,r,l,a,h,m.x,m.y)&&Ie(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Kx(s,t,e,i){let n=s.prev,r=s,a=s.next;if(Ie(n,r,a)>=0)return!1;let o=n.x,l=r.x,h=a.x,u=n.y,f=r.y,c=a.y,p=o<l?o<h?o:h:l<h?l:h,m=u<f?u<c?u:c:f<c?f:c,x=o>l?o>h?o:h:l>h?l:h,g=u>f?u>c?u:c:f>c?f:c,d=Cc(p,m,t,e,i),_=Cc(x,g,t,e,i),y=s.prevZ,v=s.nextZ;for(;y&&y.z>=d&&v&&v.z<=_;){if(y.x>=p&&y.x<=x&&y.y>=m&&y.y<=g&&y!==n&&y!==a&&Is(o,u,l,f,h,c,y.x,y.y)&&Ie(y.prev,y,y.next)>=0||(y=y.prevZ,v.x>=p&&v.x<=x&&v.y>=m&&v.y<=g&&v!==n&&v!==a&&Is(o,u,l,f,h,c,v.x,v.y)&&Ie(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;y&&y.z>=d;){if(y.x>=p&&y.x<=x&&y.y>=m&&y.y<=g&&y!==n&&y!==a&&Is(o,u,l,f,h,c,y.x,y.y)&&Ie(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;v&&v.z<=_;){if(v.x>=p&&v.x<=x&&v.y>=m&&v.y<=g&&v!==n&&v!==a&&Is(o,u,l,f,h,c,v.x,v.y)&&Ie(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function jx(s,t,e){let i=s;do{let n=i.prev,r=i.next.next;!ao(n,r)&&bf(n,i,i.next,r)&&Cr(n,r)&&Cr(r,n)&&(t.push(n.i/e|0),t.push(i.i/e|0),t.push(r.i/e|0),Rr(i),Rr(i.next),i=s=r),i=i.next}while(i!==s);return ls(i)}function Qx(s,t,e,i,n,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&ly(a,o)){let l=Sf(a,o);a=ls(a,a.next),l=ls(l,l.next),Ar(a,t,e,i,n,r,0),Ar(l,t,e,i,n,r,0);return}o=o.next}a=a.next}while(a!==s)}function ty(s,t,e,i){let n=[],r,a,o,l,h;for(r=0,a=t.length;r<a;r++)o=t[r]*i,l=r<a-1?t[r+1]*i:s.length,h=Mf(s,o,l,i,!1),h===h.next&&(h.steiner=!0),n.push(oy(h));for(n.sort(ey),r=0;r<n.length;r++)e=iy(n[r],e);return e}function ey(s,t){return s.x-t.x}function iy(s,t){let e=ny(s,t);if(!e)return t;let i=Sf(e,s);return ls(i,i.next),ls(e,e.next)}function ny(s,t){let e=t,i=-1/0,n,r=s.x,a=s.y;do{if(a<=e.y&&a>=e.next.y&&e.next.y!==e.y){let c=e.x+(a-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(c<=r&&c>i&&(i=c,n=e.x<e.next.x?e:e.next,c===r))return n}e=e.next}while(e!==t);if(!n)return null;let o=n,l=n.x,h=n.y,u=1/0,f;e=n;do r>=e.x&&e.x>=l&&r!==e.x&&Is(a<h?r:i,a,l,h,a<h?i:r,a,e.x,e.y)&&(f=Math.abs(a-e.y)/(r-e.x),Cr(e,s)&&(f<u||f===u&&(e.x>n.x||e.x===n.x&&sy(n,e)))&&(n=e,u=f)),e=e.next;while(e!==o);return n}function sy(s,t){return Ie(s.prev,s,t.prev)<0&&Ie(t.next,s,s.next)<0}function ry(s,t,e,i){let n=s;do n.z===0&&(n.z=Cc(n.x,n.y,t,e,i)),n.prevZ=n.prev,n.nextZ=n.next,n=n.next;while(n!==s);n.prevZ.nextZ=null,n.prevZ=null,ay(n)}function ay(s){let t,e,i,n,r,a,o,l,h=1;do{for(e=s,s=null,r=null,a=0;e;){for(a++,i=e,o=0,t=0;t<h&&(o++,i=i.nextZ,!!i);t++);for(l=h;o>0||l>0&&i;)o!==0&&(l===0||!i||e.z<=i.z)?(n=e,e=e.nextZ,o--):(n=i,i=i.nextZ,l--),r?r.nextZ=n:s=n,n.prevZ=r,r=n;e=i}r.nextZ=null,h*=2}while(a>1);return s}function Cc(s,t,e,i,n){return s=(s-e)*n|0,t=(t-i)*n|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function oy(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function Is(s,t,e,i,n,r,a,o){return(n-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(i-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(n-a)*(i-o)}function ly(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!cy(s,t)&&(Cr(s,t)&&Cr(t,s)&&hy(s,t)&&(Ie(s.prev,s,t.prev)||Ie(s,t.prev,t))||ao(s,t)&&Ie(s.prev,s,s.next)>0&&Ie(t.prev,t,t.next)>0)}function Ie(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function ao(s,t){return s.x===t.x&&s.y===t.y}function bf(s,t,e,i){let n=ma(Ie(s,t,e)),r=ma(Ie(s,t,i)),a=ma(Ie(e,i,s)),o=ma(Ie(e,i,t));return!!(n!==r&&a!==o||n===0&&pa(s,e,t)||r===0&&pa(s,i,t)||a===0&&pa(e,s,i)||o===0&&pa(e,t,i))}function pa(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function ma(s){return s>0?1:s<0?-1:0}function cy(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&bf(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function Cr(s,t){return Ie(s.prev,s,s.next)<0?Ie(s,t,s.next)>=0&&Ie(s,s.prev,t)>=0:Ie(s,t,s.prev)<0||Ie(s,s.next,t)<0}function hy(s,t){let e=s,i=!1,n=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&n<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==s);return i}function Sf(s,t){let e=new Rc(s.i,s.x,s.y),i=new Rc(t.i,t.x,t.y),n=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=n,n.prev=e,i.next=e,e.prev=i,r.next=i,i.prev=r,i}function qu(s,t,e,i){let n=new Rc(s,t,e);return i?(n.next=i.next,n.prev=i,i.next.prev=n,i.next=n):(n.prev=n,n.next=n),n}function Rr(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Rc(s,t,e){this.i=s,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function uy(s,t,e,i){let n=0;for(let r=t,a=e-i;r<e;r+=i)n+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return n}var vr=class s{static area(t){let e=t.length,i=0;for(let n=e-1,r=0;r<e;n=r++)i+=t[n].x*t[r].y-t[r].x*t[n].y;return i*.5}static isClockWise(t){return s.area(t)<0}static triangulateShape(t,e){let i=[],n=[],r=[];Yu(t),$u(i,t);let a=t.length;e.forEach(Yu);for(let l=0;l<e.length;l++)n.push(a),a+=e[l].length,$u(i,e[l]);let o=Zx.triangulate(i,n);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function Yu(s){let t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function $u(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}var Ya=class s extends xe{constructor(t=new qs([new rt(.5,.5),new rt(-.5,.5),new rt(-.5,-.5),new rt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let i=this,n=[],r=[];for(let o=0,l=t.length;o<l;o++){let h=t[o];a(h)}this.setAttribute("position",new jt(n,3)),this.setAttribute("uv",new jt(r,2)),this.computeVertexNormals();function a(o){let l=[],h=e.curveSegments!==void 0?e.curveSegments:12,u=e.steps!==void 0?e.steps:1,f=e.depth!==void 0?e.depth:1,c=e.bevelEnabled!==void 0?e.bevelEnabled:!0,p=e.bevelThickness!==void 0?e.bevelThickness:.2,m=e.bevelSize!==void 0?e.bevelSize:p-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3,d=e.extrudePath,_=e.UVGenerator!==void 0?e.UVGenerator:fy,y,v=!1,w,S,A,C;d&&(y=d.getSpacedPoints(u),v=!0,c=!1,w=d.computeFrenetFrames(u,!1),S=new L,A=new L,C=new L),c||(g=0,p=0,m=0,x=0);let b=o.extractPoints(h),M=b.shape,P=b.holes;if(!vr.isClockWise(M)){M=M.reverse();for(let j=0,ot=P.length;j<ot;j++){let I=P[j];vr.isClockWise(I)&&(P[j]=I.reverse())}}let N=vr.triangulateShape(M,P),O=M;for(let j=0,ot=P.length;j<ot;j++){let I=P[j];M=M.concat(I)}function q(j,ot,I){return ot||console.error("THREE.ExtrudeGeometry: vec does not exist"),j.clone().addScaledVector(ot,I)}let G=M.length,st=N.length;function W(j,ot,I){let It,et,bt,ut=j.x-ot.x,Ft=j.y-ot.y,_t=I.x-j.x,R=I.y-j.y,T=ut*ut+Ft*Ft,B=ut*R-Ft*_t;if(Math.abs(B)>Number.EPSILON){let Z=Math.sqrt(T),Q=Math.sqrt(_t*_t+R*R),J=ot.x-Ft/Z,At=ot.y+ut/Z,mt=I.x-R/Q,Mt=I.y+_t/Q,te=((mt-J)*R-(Mt-At)*_t)/(ut*R-Ft*_t);It=J+ut*te-j.x,et=At+Ft*te-j.y;let at=It*It+et*et;if(at<=2)return new rt(It,et);bt=Math.sqrt(at/2)}else{let Z=!1;ut>Number.EPSILON?_t>Number.EPSILON&&(Z=!0):ut<-Number.EPSILON?_t<-Number.EPSILON&&(Z=!0):Math.sign(Ft)===Math.sign(R)&&(Z=!0),Z?(It=-Ft,et=ut,bt=Math.sqrt(T)):(It=ut,et=Ft,bt=Math.sqrt(T/2))}return new rt(It/bt,et/bt)}let X=[];for(let j=0,ot=O.length,I=ot-1,It=j+1;j<ot;j++,I++,It++)I===ot&&(I=0),It===ot&&(It=0),X[j]=W(O[j],O[I],O[It]);let ct=[],dt,Ut=X.concat();for(let j=0,ot=P.length;j<ot;j++){let I=P[j];dt=[];for(let It=0,et=I.length,bt=et-1,ut=It+1;It<et;It++,bt++,ut++)bt===et&&(bt=0),ut===et&&(ut=0),dt[It]=W(I[It],I[bt],I[ut]);ct.push(dt),Ut=Ut.concat(dt)}for(let j=0;j<g;j++){let ot=j/g,I=p*Math.cos(ot*Math.PI/2),It=m*Math.sin(ot*Math.PI/2)+x;for(let et=0,bt=O.length;et<bt;et++){let ut=q(O[et],X[et],It);ht(ut.x,ut.y,-I)}for(let et=0,bt=P.length;et<bt;et++){let ut=P[et];dt=ct[et];for(let Ft=0,_t=ut.length;Ft<_t;Ft++){let R=q(ut[Ft],dt[Ft],It);ht(R.x,R.y,-I)}}}let Zt=m+x;for(let j=0;j<G;j++){let ot=c?q(M[j],Ut[j],Zt):M[j];v?(A.copy(w.normals[0]).multiplyScalar(ot.x),S.copy(w.binormals[0]).multiplyScalar(ot.y),C.copy(y[0]).add(A).add(S),ht(C.x,C.y,C.z)):ht(ot.x,ot.y,0)}for(let j=1;j<=u;j++)for(let ot=0;ot<G;ot++){let I=c?q(M[ot],Ut[ot],Zt):M[ot];v?(A.copy(w.normals[j]).multiplyScalar(I.x),S.copy(w.binormals[j]).multiplyScalar(I.y),C.copy(y[j]).add(A).add(S),ht(C.x,C.y,C.z)):ht(I.x,I.y,f/u*j)}for(let j=g-1;j>=0;j--){let ot=j/g,I=p*Math.cos(ot*Math.PI/2),It=m*Math.sin(ot*Math.PI/2)+x;for(let et=0,bt=O.length;et<bt;et++){let ut=q(O[et],X[et],It);ht(ut.x,ut.y,f+I)}for(let et=0,bt=P.length;et<bt;et++){let ut=P[et];dt=ct[et];for(let Ft=0,_t=ut.length;Ft<_t;Ft++){let R=q(ut[Ft],dt[Ft],It);v?ht(R.x,R.y+y[u-1].y,y[u-1].x+I):ht(R.x,R.y,f+I)}}}$(),it();function $(){let j=n.length/3;if(c){let ot=0,I=G*ot;for(let It=0;It<st;It++){let et=N[It];Dt(et[2]+I,et[1]+I,et[0]+I)}ot=u+g*2,I=G*ot;for(let It=0;It<st;It++){let et=N[It];Dt(et[0]+I,et[1]+I,et[2]+I)}}else{for(let ot=0;ot<st;ot++){let I=N[ot];Dt(I[2],I[1],I[0])}for(let ot=0;ot<st;ot++){let I=N[ot];Dt(I[0]+G*u,I[1]+G*u,I[2]+G*u)}}i.addGroup(j,n.length/3-j,0)}function it(){let j=n.length/3,ot=0;Et(O,ot),ot+=O.length;for(let I=0,It=P.length;I<It;I++){let et=P[I];Et(et,ot),ot+=et.length}i.addGroup(j,n.length/3-j,1)}function Et(j,ot){let I=j.length;for(;--I>=0;){let It=I,et=I-1;et<0&&(et=j.length-1);for(let bt=0,ut=u+g*2;bt<ut;bt++){let Ft=G*bt,_t=G*(bt+1),R=ot+It+Ft,T=ot+et+Ft,B=ot+et+_t,Z=ot+It+_t;Ht(R,T,B,Z)}}}function ht(j,ot,I){l.push(j),l.push(ot),l.push(I)}function Dt(j,ot,I){Ot(j),Ot(ot),Ot(I);let It=n.length/3,et=_.generateTopUV(i,n,It-3,It-2,It-1);ae(et[0]),ae(et[1]),ae(et[2])}function Ht(j,ot,I,It){Ot(j),Ot(ot),Ot(It),Ot(ot),Ot(I),Ot(It);let et=n.length/3,bt=_.generateSideWallUV(i,n,et-6,et-3,et-2,et-1);ae(bt[0]),ae(bt[1]),ae(bt[3]),ae(bt[1]),ae(bt[2]),ae(bt[3])}function Ot(j){n.push(l[j*3+0]),n.push(l[j*3+1]),n.push(l[j*3+2])}function ae(j){r.push(j.x),r.push(j.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,i=this.parameters.options;return dy(e,i,t)}static fromJSON(t,e){let i=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];i.push(o)}let n=t.options.extrudePath;return n!==void 0&&(t.options.extrudePath=new Tc[n.type]().fromJSON(n)),new s(i,t.options)}},fy={generateTopUV:function(s,t,e,i,n){let r=t[e*3],a=t[e*3+1],o=t[i*3],l=t[i*3+1],h=t[n*3],u=t[n*3+1];return[new rt(r,a),new rt(o,l),new rt(h,u)]},generateSideWallUV:function(s,t,e,i,n,r){let a=t[e*3],o=t[e*3+1],l=t[e*3+2],h=t[i*3],u=t[i*3+1],f=t[i*3+2],c=t[n*3],p=t[n*3+1],m=t[n*3+2],x=t[r*3],g=t[r*3+1],d=t[r*3+2];return Math.abs(o-u)<Math.abs(a-h)?[new rt(a,1-l),new rt(h,1-f),new rt(c,1-m),new rt(x,1-d)]:[new rt(o,1-l),new rt(u,1-f),new rt(p,1-m),new rt(g,1-d)]}};function dy(s,t,e){if(e.shapes=[],Array.isArray(s))for(let i=0,n=s.length;i<n;i++){let r=s[i];e.shapes.push(r.uuid)}else e.shapes.push(s.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var Pr=class s extends Ac{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2,n=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(n,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}};var Li=class s extends xe{constructor(t=1,e=32,i=16,n=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),h=0,u=[],f=new L,c=new L,p=[],m=[],x=[],g=[];for(let d=0;d<=i;d++){let _=[],y=d/i,v=0;d===0&&a===0?v=.5/e:d===i&&l===Math.PI&&(v=-.5/e);for(let w=0;w<=e;w++){let S=w/e;f.x=-t*Math.cos(n+S*r)*Math.sin(a+y*o),f.y=t*Math.cos(a+y*o),f.z=t*Math.sin(n+S*r)*Math.sin(a+y*o),m.push(f.x,f.y,f.z),c.copy(f).normalize(),x.push(c.x,c.y,c.z),g.push(S+v,1-y),_.push(h++)}u.push(_)}for(let d=0;d<i;d++)for(let _=0;_<e;_++){let y=u[d][_+1],v=u[d][_],w=u[d+1][_],S=u[d+1][_+1];(d!==0||a>0)&&p.push(y,v,S),(d!==i-1||l<Math.PI)&&p.push(v,w,S)}this.setIndex(p),this.setAttribute("position",new jt(m,3)),this.setAttribute("normal",new jt(x,3)),this.setAttribute("uv",new jt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var $a=class s extends xe{constructor(t=1,e=.4,i=12,n=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:n,arc:r},i=Math.floor(i),n=Math.floor(n);let a=[],o=[],l=[],h=[],u=new L,f=new L,c=new L;for(let p=0;p<=i;p++)for(let m=0;m<=n;m++){let x=m/n*r,g=p/i*Math.PI*2;f.x=(t+e*Math.cos(g))*Math.cos(x),f.y=(t+e*Math.cos(g))*Math.sin(x),f.z=e*Math.sin(g),o.push(f.x,f.y,f.z),u.x=t*Math.cos(x),u.y=t*Math.sin(x),c.subVectors(f,u).normalize(),l.push(c.x,c.y,c.z),h.push(m/n),h.push(p/i)}for(let p=1;p<=i;p++)for(let m=1;m<=n;m++){let x=(n+1)*p+m-1,g=(n+1)*(p-1)+m-1,d=(n+1)*(p-1)+m,_=(n+1)*p+m;a.push(x,g,_),a.push(g,d,_)}this.setIndex(a),this.setAttribute("position",new jt(o,3)),this.setAttribute("normal",new jt(l,3)),this.setAttribute("uv",new jt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}},Za=class s extends xe{constructor(t=1,e=.4,i=64,n=8,r=2,a=3){super(),this.type="TorusKnotGeometry",this.parameters={radius:t,tube:e,tubularSegments:i,radialSegments:n,p:r,q:a},i=Math.floor(i),n=Math.floor(n);let o=[],l=[],h=[],u=[],f=new L,c=new L,p=new L,m=new L,x=new L,g=new L,d=new L;for(let y=0;y<=i;++y){let v=y/i*r*Math.PI*2;_(v,r,a,t,p),_(v+.01,r,a,t,m),g.subVectors(m,p),d.addVectors(m,p),x.crossVectors(g,d),d.crossVectors(x,g),x.normalize(),d.normalize();for(let w=0;w<=n;++w){let S=w/n*Math.PI*2,A=-e*Math.cos(S),C=e*Math.sin(S);f.x=p.x+(A*d.x+C*x.x),f.y=p.y+(A*d.y+C*x.y),f.z=p.z+(A*d.z+C*x.z),l.push(f.x,f.y,f.z),c.subVectors(f,p).normalize(),h.push(c.x,c.y,c.z),u.push(y/i),u.push(w/n)}}for(let y=1;y<=i;y++)for(let v=1;v<=n;v++){let w=(n+1)*(y-1)+(v-1),S=(n+1)*y+(v-1),A=(n+1)*y+v,C=(n+1)*(y-1)+v;o.push(w,S,C),o.push(S,A,C)}this.setIndex(o),this.setAttribute("position",new jt(l,3)),this.setAttribute("normal",new jt(h,3)),this.setAttribute("uv",new jt(u,2));function _(y,v,w,S,A){let C=Math.cos(y),b=Math.sin(y),M=w/v*y,P=Math.cos(M);A.x=S*(2+P)*.5*C,A.y=S*(2+P)*b*.5,A.z=S*Math.sin(M)*.5}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.tubularSegments,t.radialSegments,t.p,t.q)}};var Ja=class extends ye{static get type(){return"RawShaderMaterial"}constructor(t){super(t),this.isRawShaderMaterial=!0}},Ce=class extends _n{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new ft(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ft(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=uf,this.normalScale=new rt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ri,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Ka=class extends Ce{static get type(){return"MeshPhysicalMaterial"}constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new rt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Xe(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new ft(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new ft(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new ft(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}};function ga(s,t,e){return!s||!e&&s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function py(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}var Ys=class{constructor(t,e,i,n){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,n=e[i],r=e[i-1];i:{t:{let a;e:{n:if(!(t<n)){for(let o=i+2;;){if(n===void 0){if(t<r)break n;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=n,n=e[++i],t<n)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(n=r,r=e[--i-1],t>=r)break t}a=i,i=0;break e}break i}for(;i<a;){let o=i+a>>>1;t<e[o]?a=o:i=o+1}if(n=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,n)}return this.interpolate_(i,r,t,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,n=this.valueSize,r=t*n;for(let a=0;a!==n;++a)e[a]=i[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Pc=class extends Ys{constructor(t,e,i,n){super(t,e,i,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Nh,endingEnd:Nh}}intervalChanged_(t,e,i){let n=this.parameterPositions,r=t-2,a=t+1,o=n[r],l=n[a];if(o===void 0)switch(this.getSettings_().endingStart){case Fh:r=t,o=2*e-i;break;case zh:r=n.length-2,o=e+n[r]-n[r+1];break;default:r=t,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Fh:a=t,l=2*i-e;break;case zh:a=1,l=i+n[1]-n[0];break;default:a=t-1,l=e}let h=(i-e)*.5,u=this.valueSize;this._weightPrev=h/(e-o),this._weightNext=h/(l-i),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,h=l-o,u=this._offsetPrev,f=this._offsetNext,c=this._weightPrev,p=this._weightNext,m=(i-e)/(n-e),x=m*m,g=x*m,d=-c*g+2*c*x-c*m,_=(1+c)*g+(-1.5-2*c)*x+(-.5+c)*m+1,y=(-1-p)*g+(1.5+p)*x+.5*m,v=p*g-p*x;for(let w=0;w!==o;++w)r[w]=d*a[u+w]+_*a[h+w]+y*a[l+w]+v*a[f+w];return r}},Ic=class extends Ys{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,h=l-o,u=(i-e)/(n-e),f=1-u;for(let c=0;c!==o;++c)r[c]=a[h+c]*f+a[l+c]*u;return r}},Lc=class extends Ys{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t){return this.copySampleValue_(t-1)}},Vi=class{constructor(t,e,i,n){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=ga(e,this.TimeBufferType),this.values=ga(i,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:ga(t.times,Array),values:ga(t.values,Array)};let n=t.getInterpolation();n!==t.DefaultInterpolation&&(i.interpolation=n)}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Lc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ic(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Pc(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case ba:e=this.InterpolantFactoryMethodDiscrete;break;case Ql:e=this.InterpolantFactoryMethodLinear;break;case Do:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ba;case this.InterpolantFactoryMethodLinear:return Ql;case this.InterpolantFactoryMethodSmooth:return Do}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]*=t}return this}trim(t,e){let i=this.times,n=i.length,r=0,a=n-1;for(;r!==n&&i[r]<t;)++r;for(;a!==-1&&i[a]>e;)--a;if(++a,r!==0||a!==n){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,n=this.values,r=i.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(n!==void 0&&py(n))for(let o=0,l=n.length;o!==l;++o){let h=n[o];if(isNaN(h)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,h),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),n=this.getInterpolation()===Do,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,h=t[o],u=t[o+1];if(h!==u&&(o!==1||h!==t[0]))if(n)l=!0;else{let f=o*i,c=f-i,p=f+i;for(let m=0;m!==i;++m){let x=e[f+m];if(x!==e[c+m]||x!==e[p+m]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let f=o*i,c=a*i;for(let p=0;p!==i;++p)e[c+p]=e[f+p]}++a}}if(r>0){t[a]=t[r];for(let o=r*i,l=a*i,h=0;h!==i;++h)e[l+h]=e[o+h];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,n=new i(this.name,t,e);return n.createInterpolant=this.createInterpolant,n}};Vi.prototype.TimeBufferType=Float32Array;Vi.prototype.ValueBufferType=Float32Array;Vi.prototype.DefaultInterpolation=Ql;var cs=class extends Vi{constructor(t,e,i){super(t,e,i)}};cs.prototype.ValueTypeName="bool";cs.prototype.ValueBufferType=Array;cs.prototype.DefaultInterpolation=ba;cs.prototype.InterpolantFactoryMethodLinear=void 0;cs.prototype.InterpolantFactoryMethodSmooth=void 0;var Dc=class extends Vi{};Dc.prototype.ValueTypeName="color";var Uc=class extends Vi{};Uc.prototype.ValueTypeName="number";var Nc=class extends Ys{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-e)/(n-e),h=t*o;for(let u=h+o;h!==u;h+=4)Qi.slerpFlat(r,0,a,h-o,a,h,l);return r}},ja=class extends Vi{InterpolantFactoryMethodLinear(t){return new Nc(this.times,this.values,this.getValueSize(),t)}};ja.prototype.ValueTypeName="quaternion";ja.prototype.InterpolantFactoryMethodSmooth=void 0;var hs=class extends Vi{constructor(t,e,i){super(t,e,i)}};hs.prototype.ValueTypeName="string";hs.prototype.ValueBufferType=Array;hs.prototype.DefaultInterpolation=ba;hs.prototype.InterpolantFactoryMethodLinear=void 0;hs.prototype.InterpolantFactoryMethodSmooth=void 0;var Fc=class extends Vi{};Fc.prototype.ValueTypeName="vector";var zc=class{constructor(t,e,i){let n=this,r=!1,a=0,o=0,l,h=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this.itemStart=function(u){o++,r===!1&&n.onStart!==void 0&&n.onStart(u,a,o),r=!0},this.itemEnd=function(u){a++,n.onProgress!==void 0&&n.onProgress(u,a,o),a===o&&(r=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(u){n.onError!==void 0&&n.onError(u)},this.resolveURL=function(u){return l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,f){return h.push(u,f),this},this.removeHandler=function(u){let f=h.indexOf(u);return f!==-1&&h.splice(f,2),this},this.getHandler=function(u){for(let f=0,c=h.length;f<c;f+=2){let p=h[f],m=h[f+1];if(p.global&&(p.lastIndex=0),p.test(u))return m}return null}}},my=new zc,Oc=class{constructor(t){this.manager=t!==void 0?t:my,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let i=this;return new Promise(function(n,r){i.load(t,n,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Oc.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ir=class extends Fe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new ft(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},Qa=class extends Ir{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Fe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ft(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},pl=new Yt,Zu=new L,Ju=new L,to=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new rt(512,512),this.map=null,this.mapPass=null,this.matrix=new Yt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new br,this._frameExtents=new rt(1,1),this._viewportCount=1,this._viewports=[new Te(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,i=this.matrix;Zu.setFromMatrixPosition(t.matrixWorld),e.position.copy(Zu),Ju.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Ju),e.updateMatrixWorld(),pl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(pl),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(pl)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Bc=class extends to{constructor(){super(new je(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(t){let e=this.camera,i=wa*2*t.angle*this.focus,n=this.mapSize.width/this.mapSize.height,r=t.distance||e.far;(i!==e.fov||n!==e.aspect||r!==e.far)&&(e.fov=i,e.aspect=n,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this}},eo=class extends Ir{constructor(t,e,i=0,n=Math.PI/3,r=0,a=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Fe.DEFAULT_UP),this.updateMatrix(),this.target=new Fe,this.distance=i,this.angle=n,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new Bc}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var kc=class extends to{constructor(){super(new Gs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},io=class extends Ir{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Fe.DEFAULT_UP),this.updateMatrix(),this.target=new Fe,this.shadow=new kc}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var $s=class{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=Ku(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let e=Ku();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}};function Ku(){return performance.now()}var nh="\\[\\]\\.:\\/",gy=new RegExp("["+nh+"]","g"),sh="[^"+nh+"]",xy="[^"+nh.replace("\\.","")+"]",yy=/((?:WC+[\/:])*)/.source.replace("WC",sh),vy=/(WCOD+)?/.source.replace("WCOD",xy),_y=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",sh),My=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",sh),by=new RegExp("^"+yy+vy+_y+My+"$"),Sy=["material","materials","bones","map"],Hc=class{constructor(t,e,i){let n=i||Pe.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,n)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,n=this._bindings[i];n!==void 0&&n.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let n=this._targetGroup.nCachedObjects_,r=i.length;n!==r;++n)i[n].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Pe=class s{constructor(t,e,i){this.path=e,this.parsedPath=i||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,i):new s(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(gy,"")}static parseTrackName(t){let e=by.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},n=i.nodeName&&i.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let r=i.nodeName.substring(n+1);Sy.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,n),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=i(o.children);if(l)return l}return null},n=i(t.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)t[e++]=i[n]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,n=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let h=e.objectIndex;switch(i){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===h){h=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(h!==void 0){if(t[h]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[h]}}let a=t[n];if(a===void 0){let h=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+h+"."+n+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(n==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=n;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Pe.Composite=Hc;Pe.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Pe.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Pe.prototype.GetterByBindingType=[Pe.prototype._getValue_direct,Pe.prototype._getValue_array,Pe.prototype._getValue_arrayElement,Pe.prototype._getValue_toArray];Pe.prototype.SetterByBindingTypeAndVersioning=[[Pe.prototype._setValue_direct,Pe.prototype._setValue_direct_setNeedsUpdate,Pe.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Pe.prototype._setValue_array,Pe.prototype._setValue_array_setNeedsUpdate,Pe.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Pe.prototype._setValue_arrayElement,Pe.prototype._setValue_arrayElement_setNeedsUpdate,Pe.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Pe.prototype._setValue_fromArray,Pe.prototype._setValue_fromArray_setNeedsUpdate,Pe.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var ev=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"170"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="170");var oo={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var Si=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},wy=new Gs(-1,1,1,-1,0,1),rh=class extends xe{constructor(){super(),this.setAttribute("position",new jt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new jt([0,2,0,0,2,0],2))}},Ty=new rh,Vn=class{constructor(t){this._mesh=new Bt(Ty,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,wy)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var Ks=class extends Si{constructor(t,e){super(),this.textureID=e!==void 0?e:"tDiffuse",t instanceof ye?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Hn.clone(t.uniforms),this.material=new ye({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this.fsQuad=new Vn(this.material)}render(t,e,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this.fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}};var Dr=class extends Si{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,i){let n=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(n.REPLACE,n.REPLACE,n.REPLACE),r.buffers.stencil.setFunc(n.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),t.setRenderTarget(i),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(n.EQUAL,1,4294967295),r.buffers.stencil.setOp(n.KEEP,n.KEEP,n.KEEP),r.buffers.stencil.setLocked(!0)}},lo=class extends Si{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}};var co=class{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){let i=t.getSize(new rt);this._width=i.width,this._height=i.height,e=new qe(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:bi}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Ks(oo),this.copyPass.material.blending=ji,this.clock=new $s}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());let e=this.renderer.getRenderTarget(),i=!1;for(let n=0,r=this.passes.length;n<r;n++){let a=this.passes[n];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(n),a.render(this.renderer,this.writeBuffer,this.readBuffer,t,i),a.needsSwap){if(i){let o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}Dr!==void 0&&(a instanceof Dr?i=!0:a instanceof lo&&(i=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){let e=this.renderer.getSize(new rt);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;let i=this._width*this._pixelRatio,n=this._height*this._pixelRatio;this.renderTarget1.setSize(i,n),this.renderTarget2.setSize(i,n);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(i,n)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var ho=class extends Si{constructor(t,e,i=null,n=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=i,this.clearColor=n,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new ft}render(t,e,i){let n=t.autoClear;t.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),t.autoClear=n}};var wf={name:"LuminosityHighPassShader",shaderID:"luminosityHighPass",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new ft(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var js=class s extends Si{constructor(t,e,i,n){super(),this.strength=e!==void 0?e:1,this.radius=i,this.threshold=n,this.resolution=t!==void 0?new rt(t.x,t.y):new rt(256,256),this.clearColor=new ft(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new qe(r,a,{type:bi}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let f=0;f<this.nMips;f++){let c=new qe(r,a,{type:bi});c.texture.name="UnrealBloomPass.h"+f,c.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(c);let p=new qe(r,a,{type:bi});p.texture.name="UnrealBloomPass.v"+f,p.texture.generateMipmaps=!1,this.renderTargetsVertical.push(p),r=Math.round(r/2),a=Math.round(a/2)}let o=wf;this.highPassUniforms=Hn.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=n,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new ye({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let l=[3,5,7,9,11];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let f=0;f<this.nMips;f++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(l[f])),this.separableBlurMaterials[f].uniforms.invSize.value=new rt(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;let h=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=h,this.bloomTintColors=[new L(1,1,1),new L(1,1,1),new L(1,1,1),new L(1,1,1),new L(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;let u=oo;this.copyUniforms=Hn.clone(u.uniforms),this.blendMaterial=new ye({uniforms:this.copyUniforms,vertexShader:u.vertexShader,fragmentShader:u.fragmentShader,blending:ci,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new ft,this.oldClearAlpha=1,this.basic=new he,this.fsQuad=new Vn(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(t,e){let i=Math.round(t/2),n=Math.round(e/2);this.renderTargetBright.setSize(i,n);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(i,n),this.renderTargetsVertical[r].setSize(i,n),this.separableBlurMaterials[r].uniforms.invSize.value=new rt(1/i,1/n),i=Math.round(i/2),n=Math.round(n/2)}render(t,e,i,n,r){t.getClearColor(this._oldClearColor),this.oldClearAlpha=t.getClearAlpha();let a=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=i.texture,t.setRenderTarget(null),t.clear(),this.fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this.fsQuad.render(t);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this.fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=s.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this.fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=s.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this.fsQuad.render(t),o=this.renderTargetsVertical[l];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(i),this.fsQuad.render(t)),t.setClearColor(this._oldClearColor,this.oldClearAlpha),t.autoClear=a}getSeperableBlurMaterial(t){let e=[];for(let i=0;i<t;i++)e.push(.39894*Math.exp(-.5*i*i/(t*t))/t);return new ye({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new rt(.5,.5)},direction:{value:new rt(.5,.5)},gaussianCoefficients:{value:e}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(t){return new ye({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}};js.BlurDirectionX=new rt(1,0);js.BlurDirectionY=new rt(0,1);var Tf={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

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

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var uo=class extends Si{constructor(){super();let t=Tf;this.uniforms=Hn.clone(t.uniforms),this.material=new Ja({name:t.name,uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader}),this.fsQuad=new Vn(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,e,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},ee.getTransfer(this._outputColorSpace)===pe&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Gc?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Wc?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Xc?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Lr?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===qc?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Yc&&(this.material.defines.NEUTRAL_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}};var fo=[1,1,1],ze=class{constructor(){this.p=[],this.n=[],this.uv=[],this.c=[],this.i=[],this.count=0}quad(t,e,i,n,r=fo,a=null){let o=e[0]-t[0],l=e[1]-t[1],h=e[2]-t[2],u=n[0]-t[0],f=n[1]-t[1],c=n[2]-t[2],p=l*c-h*f,m=h*u-o*c,x=o*f-l*u,g=Math.hypot(p,m,x)||1;p/=g,m/=g,x/=g;let d=this.count;this.p.push(...t,...e,...i,...n);for(let _=0;_<4;_++)this.n.push(p,m,x),this.c.push(r[0],r[1],r[2]);a?this.uv.push(...a):this.uv.push(0,0,1,0,1,1,0,1),this.i.push(d,d+1,d+2,d,d+2,d+3),this.count+=4}tri(t,e,i,n=fo){let r=e[0]-t[0],a=e[1]-t[1],o=e[2]-t[2],l=i[0]-t[0],h=i[1]-t[1],u=i[2]-t[2],f=a*u-o*h,c=o*l-r*u,p=r*h-a*l,m=Math.hypot(f,c,p)||1;f/=m,c/=m,p/=m;let x=this.count;this.p.push(...t,...e,...i);for(let g=0;g<3;g++)this.n.push(f,c,p),this.c.push(n[0],n[1],n[2]);this.uv.push(0,0,1,0,.5,1),this.i.push(x,x+1,x+2),this.count+=3}box(t,e,i,n,r,a,o={}){let l=o.color||fo,h=t-n/2,u=t+n/2,f=e-r/2,c=e+r/2,p=i-a/2,m=i+a/2,x=o.tile?o.tile[0]:n,g=o.tile?o.tile[1]:r,d=o.uOff||0,_=o.vOff||0;if(o.sides!==!1){let y=_,v=_+r/g,w=o.tile?n/x:1,S=o.tile?a/x:1;this.quad([h,f,m],[u,f,m],[u,c,m],[h,c,m],l,[d,y,d+w,y,d+w,v,d,v]),this.quad([u,f,p],[h,f,p],[h,c,p],[u,c,p],l,[d,y,d+w,y,d+w,v,d,v]),this.quad([u,f,m],[u,f,p],[u,c,p],[u,c,m],l,[d,y,d+S,y,d+S,v,d,v]),this.quad([h,f,p],[h,f,m],[h,c,m],[h,c,p],l,[d,y,d+S,y,d+S,v,d,v])}if(o.top!==!1){let y=o.topTile||0,v=y?[h/y,m/y,u/y,m/y,u/y,p/y,h/y,p/y]:null;this.quad([h,c,m],[u,c,m],[u,c,p],[h,c,p],o.topColor||l,v)}o.bottom&&this.quad([h,f,p],[u,f,p],[u,f,m],[h,f,m],l)}geo(t,e,i=fo){let n=t.index?t.toNonIndexed():t,r=n.attributes.position,a=n.attributes.normal,o=n.attributes.uv,l=new L,h=new Wt().getNormalMatrix(e),u=this.count;for(let f=0;f<r.count;f++)l.fromBufferAttribute(r,f).applyMatrix4(e),this.p.push(l.x,l.y,l.z),l.fromBufferAttribute(a,f).applyMatrix3(h).normalize(),this.n.push(l.x,l.y,l.z),o?this.uv.push(o.getX(f),o.getY(f)):this.uv.push(0,0),this.c.push(i[0],i[1],i[2]),this.i.push(u+f);this.count+=r.count,n!==t&&n.dispose()}build(){let t=new xe;return t.setAttribute("position",new jt(this.p,3)),t.setAttribute("normal",new jt(this.n,3)),t.setAttribute("uv",new jt(this.uv,2)),t.setAttribute("color",new jt(this.c,3)),t.setIndex(this.count>65535?new Hs(this.i,1):new Bn(this.i,1)),t.computeBoundingSphere(),t.computeBoundingBox(),t}},Ey=new Yt,Ef=new Qi,Af=new Ri,Cf=new L,Rf=new L;function oe(s,t,e,i=0,n=0,r=0,a=1,o=a,l=a){return Af.set(i,n,r,"YXZ"),Ef.setFromEuler(Af),Rf.set(s,t,e),Cf.set(a,o,l),Ey.clone().compose(Rf,Ef,Cf)}var wi=Math.PI*2,tt=(s,t,e)=>s<t?t:s>e?e:s,ce=(s,t,e)=>s+(t-s)*e,ie=(s,t,e,i)=>s+(t-s)*(1-Math.exp(-e*i));var Gi=s=>s<0?-1:1;function bn(s,t){let e=(t-s)%wi;return e>Math.PI&&(e-=wi),e<-Math.PI&&(e+=wi),e}function ui(s,t,e,i){return s+bn(s,t)*(1-Math.exp(-e*i))}function Ti(s){let t=s>>>0,e=()=>{t|=0,t=t+1831565813|0;let i=Math.imul(t^t>>>15,1|t);return i=i+Math.imul(i^i>>>7,61|i)^i,((i^i>>>14)>>>0)/4294967296};return e.range=(i,n)=>i+(n-i)*e(),e.int=(i,n)=>Math.floor(i+(n-i+1)*e()),e.pick=i=>i[Math.floor(e()*i.length)],e.chance=i=>e()<i,e}var nt=(s=0,t=1)=>s+(t-s)*Math.random(),Gt=s=>s[Math.floor(Math.random()*s.length)];var Wi=(s,t=2)=>(s<0?"-$":"$")+Math.abs(s).toLocaleString("en-US",{minimumFractionDigits:t,maximumFractionDigits:t}),ne=(s,t,e,i)=>{let n=s-e,r=t-i;return n*n+r*r};function Ay(s){return[(s>>16&255)/255,(s>>8&255)/255,(s&255)/255]}function Tt(s){return Ay(s).map(e=>e<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4))}function ni(s,t){let e=document.createElement("canvas");return e.width=s,e.height=t,e}function fi(s,t=!0,e=!0){let i=new Ha(s);return t&&(i.colorSpace=oi),e&&(i.wrapS=i.wrapT=_r),i.anisotropy=8,i.generateMipmaps=!0,i.minFilter=gn,i}function ah(s,t,e,i,n){let r=s.getImageData(0,0,t,e),a=r.data;for(let o=0;o<a.length;o+=4){let l=(n()-.5)*i;a[o]+=l,a[o+1]+=l,a[o+2]+=l}s.putImageData(r,0,0)}function Pf(s,t=1){let e=Ti(t*7919+13),i=512,n=512,r=ni(i,n),a=ni(i,n),o=ni(i,n),l=r.getContext("2d"),h=a.getContext("2d"),u=o.getContext("2d");h.fillStyle="#000",h.fillRect(0,0,i,n);let f=(x,g)=>`rgb(255,${Math.round(x*255)},${Math.round(g*255)})`,c=()=>{let x=e();return x<.55?"#ffd9a0":x<.8?"#fff1d6":x<.93?"#cfe6ff":"#9ad0ff"},p=8,m=8;if(s==="glass"){p=8,m=8,l.fillStyle="#1b2a38",l.fillRect(0,0,i,n),u.fillStyle=f(.12,.9),u.fillRect(0,0,i,n);let x=i/p,g=n/m;for(let d=0;d<m;d++)for(let _=0;_<p;_++){let y=34+e()*26;l.fillStyle=`rgb(${y*.55},${y*.9},${y*1.25})`,l.fillRect(_*x+2,d*g+2,x-4,g-4),e()<.3&&(h.fillStyle=c(),h.globalAlpha=.35+e()*.55,h.fillRect(_*x+3,d*g+3,x-6,g-6),h.globalAlpha=1)}l.fillStyle="#0c1218";for(let d=0;d<=p;d++)l.fillRect(d*x-1.5,0,3,n);for(let d=0;d<=m;d++)l.fillRect(0,d*g-2,i,4);u.fillStyle=f(.5,.6);for(let d=0;d<=p;d++)u.fillRect(d*x-1.5,0,3,n);for(let d=0;d<=m;d++)u.fillRect(0,d*g-2,i,4)}else if(s==="office"||s==="concrete"){p=8,m=8,l.fillStyle=s==="office"?"#d9d4cb":"#bdb8b0",l.fillRect(0,0,i,n),ah(l,i,n,14,e),u.fillStyle=f(.9,0),u.fillRect(0,0,i,n);let x=i/p,g=n/m;for(let d=0;d<m;d++){let _=s==="concrete";for(let y=0;y<p;y++){let v=_?y*x:y*x+x*.16,w=_?x:x*.68,S=d*g+g*.2,A=g*.56,C=30+e()*22;l.fillStyle=`rgb(${C*.7},${C*.95},${C*1.2})`,l.fillRect(v,S,w,A),l.fillStyle="rgba(0,0,0,0.35)",l.fillRect(v,S,w,3),_?(l.fillStyle="#6d6a66",l.fillRect(v+x-2,S,2,A)):(l.fillStyle="#8f8a82",l.fillRect(v-2,S+A,w+4,4)),u.fillStyle=f(.14,.85),u.fillRect(v,S,w,A),e()<.36&&(h.fillStyle=c(),h.globalAlpha=.4+e()*.6,h.fillRect(v+1,S+1,w-2,A-2),h.globalAlpha=1)}}}else if(s==="brick"){p=6,m=6,l.fillStyle="#8a4a3a",l.fillRect(0,0,i,n);for(let d=0;d<n;d+=8)for(let _=d/8%2?0:-12;_<i;_+=24){let y=e()*26-13;l.fillStyle=`rgb(${138+y},${74+y*.6},${58+y*.5})`,l.fillRect(_+1,d+1,22,6.5)}l.fillStyle="rgba(40,20,14,0.25)";for(let d=0;d<n;d+=8)l.fillRect(0,d,i,1);u.fillStyle=f(.95,0),u.fillRect(0,0,i,n);let x=i/p,g=n/m;for(let d=0;d<m;d++)for(let _=0;_<p;_++){let y=_*x+x*.24,v=x*.52,w=d*g+g*.16,S=g*.62;l.fillStyle="#e6dccb",l.fillRect(y-4,w-5,v+8,S+11);let A=26+e()*18;l.fillStyle=`rgb(${A*.8},${A},${A*1.15})`,l.fillRect(y,w,v,S),l.fillStyle="#e6dccb",l.fillRect(y,w+S*.48,v,3),l.fillRect(y+v/2-1.5,w,3,S),u.fillStyle=f(.18,.7),u.fillRect(y,w,v,S),e()<.42&&(h.fillStyle=e()<.8?"#ffc98a":"#a8d4ff",h.globalAlpha=.45+e()*.55,h.fillRect(y,w,v,S),h.globalAlpha=1,h.fillStyle="#000",h.fillRect(y,w+S*.48,v,3),h.fillRect(y+v/2-1.5,w,3,S))}}else if(s==="datacenter"){p=8,m=4,l.fillStyle="#c9ced2",l.fillRect(0,0,i,n);for(let x=0;x<i;x+=8)l.fillStyle=x%16?"rgba(0,0,0,0.07)":"rgba(255,255,255,0.08)",l.fillRect(x,0,4,n);u.fillStyle=f(.55,.5),u.fillRect(0,0,i,n),l.fillStyle="#20262b",l.fillRect(0,n*.46,i,12),l.fillRect(0,n*.96,i,20),h.fillStyle="#39ffd0",h.fillRect(0,n*.47,i,5);for(let x=0;x<16;x++)l.fillStyle="#1a1f24",l.fillRect(x*32+6,n*.12,20,30),e()<.6&&(h.fillStyle=e()<.5?"#39ffd0":"#ffb347",h.fillRect(x*32+12,n*.14,3,3))}else if(s==="shop"){p=4,m=1,l.fillStyle="#2a2622",l.fillRect(0,0,i,n),u.fillStyle=f(.7,.1),u.fillRect(0,0,i,n);let x=i/p;for(let d=0;d<p;d++){let _=d===1,y=d*x+10,v=x-20,w=n*.2,S=n*.72,A=l.createLinearGradient(0,w,0,w+S);A.addColorStop(0,"#3d4c57"),A.addColorStop(1,"#1d2830"),l.fillStyle=A,l.fillRect(y,w,v,S),u.fillStyle=f(.1,.8),u.fillRect(y,w,v,S),h.fillStyle=["#ffd49a","#ffe9c4","#bfe3ff","#ffc1d8"][Math.floor(e()*4)],h.globalAlpha=.5+e()*.4,h.fillRect(y+2,w+2,v-4,S-4),h.globalAlpha=1,h.fillStyle="rgba(0,0,0,0.55)";for(let C=0;C<5;C++)h.fillRect(y+8+e()*(v-40),w+S*(.45+e()*.35),14+e()*30,S*.3);_&&(l.fillStyle="#14100e",l.fillRect(y+v/2-2,w,4,S),h.fillStyle="#000",h.fillRect(y+v/2-2,w,4,S))}let g=["#b3322c","#1f5b4a","#1c3d6b","#c08a2c"][Math.floor(e()*4)];l.fillStyle=g,l.fillRect(0,n*.04,i,n*.12);for(let d=0;d<i;d+=32)l.fillStyle="rgba(255,255,255,0.75)",l.fillRect(d,n*.04,16,n*.12)}return{map:fi(r),emissiveMap:fi(a),ormMap:fi(o,!1),cols:p,rows:m}}function If(){let s=Ti(4242),t=512,e=ni(t,t),i=ni(t,t),n=e.getContext("2d"),r=i.getContext("2d");n.fillStyle="#3a3b3f",n.fillRect(0,0,t,t);for(let a=0;a<2600;a++){let o=40+s()*46;n.fillStyle=`rgba(${o},${o},${o+3},${.25+s()*.5})`,n.fillRect(s()*t,s()*t,1+s()*2,1+s()*2)}for(let a=0;a<7;a++)n.fillStyle=`rgba(20,20,22,${.12+s()*.15})`,n.fillRect(s()*t,s()*t,40+s()*120,30+s()*90);n.strokeStyle="rgba(15,15,17,0.55)",n.lineWidth=1.2;for(let a=0;a<9;a++){let o=s()*t,l=s()*t;n.beginPath(),n.moveTo(o,l);for(let h=0;h<8;h++)o+=(s()-.5)*70,l+=(s()-.5)*70,n.lineTo(o,l);n.stroke()}r.fillStyle="rgb(255,235,0)",r.fillRect(0,0,t,t);for(let a=0;a<26;a++){let o=s()*t,l=s()*t,h=30+s()*80,u=r.createRadialGradient(o,l,0,o,l,h);u.addColorStop(0,"rgba(255,70,0,0.9)"),u.addColorStop(1,"rgba(255,70,0,0)"),r.fillStyle=u;for(let f of[-t,0,t])for(let c of[-t,0,t])r.setTransform(1,0,0,1,f,c),r.fillRect(o-h,l-h,h*2,h*2);r.setTransform(1,0,0,1,0,0)}return{map:fi(e),ormMap:fi(i,!1)}}function Lf(s){let e=ni(512,512),i=e.getContext("2d");i.drawImage(s.image,0,0);let n=512/16;i.fillStyle="#d9b23c",i.fillRect(8*n-.28*n,0,.12*n,512),i.fillRect(8*n+.16*n,0,.12*n,512),i.fillStyle="rgba(235,235,230,0.9)";for(let r of[4.8,11.2])i.fillRect(r*n-.07*n,0,.14*n,512*.42);i.fillStyle="rgba(235,235,230,0.55)";for(let r of[1.95,14.05])for(let a=0;a<4;a++)i.fillRect(r*n-.05*n,a/4*512,.1*n,512*.012+.6*n);i.fillStyle="rgba(235,235,230,0.9)",i.fillRect(.45*n,0,.14*n,512),i.fillRect(15.41*n,0,.14*n,512),i.globalCompositeOperation="multiply";for(let r of[2.3,6,10,13.7]){let a=i.createLinearGradient((r-1)*n,0,(r+1)*n,0);a.addColorStop(0,"rgba(255,255,255,1)"),a.addColorStop(.5,"rgba(205,205,205,1)"),a.addColorStop(1,"rgba(255,255,255,1)"),i.fillStyle=a,i.fillRect((r-1)*n,0,2*n,512)}return i.globalCompositeOperation="source-over",fi(e)}function Df(s){let e=ni(512,128),i=e.getContext("2d");i.drawImage(s.image,0,0);let n=512/16;i.fillStyle="rgba(236,236,230,0.92)";for(let r=.7;r<15.5;r+=1.25)i.fillRect(r*n,14,.62*n,86);return i.fillRect(0,118,512,8),fi(e)}function Uf(){let s=Ti(99),t=256,e=ni(t,t),i=e.getContext("2d");i.fillStyle="#a9a59d",i.fillRect(0,0,t,t);for(let n=0;n<4;n++)for(let r=0;r<4;r++){let a=160+s()*22;i.fillStyle=`rgb(${a},${a-3},${a-9})`,i.fillRect(r*64+1.5,n*64+1.5,61,61)}return ah(i,t,t,12,s),fi(e)}function Nf(){let s=Ti(7),t=256,e=ni(t,t),i=e.getContext("2d");i.fillStyle="#4f7a3a",i.fillRect(0,0,t,t);for(let n=0;n<5e3;n++){let r=s();i.fillStyle=`rgba(${50+r*50},${100+r*70},${40+r*30},0.5)`,i.fillRect(s()*t,s()*t,2,3)}return fi(e)}function Ff(){let s=Ti(31),t=256,e=ni(t,t),i=e.getContext("2d");i.fillStyle="#5b5a5e",i.fillRect(0,0,t,t),ah(i,t,t,22,s),i.strokeStyle="rgba(0,0,0,0.25)",i.lineWidth=2;for(let n=0;n<=4;n++)i.beginPath(),i.moveTo(n*64,0),i.lineTo(n*64,t),i.stroke();return fi(e)}function zf(){let t=ni(256,256),e=t.getContext("2d");e.fillStyle="#f1b521",e.fillRect(0,0,256,256),e.fillStyle="#17171a";for(let i=-256;i<256*2;i+=96)e.beginPath(),e.moveTo(0,i+64),e.lineTo(256/2,i),e.lineTo(256,i+64),e.lineTo(256,i+104),e.lineTo(256/2,i+40),e.lineTo(0,i+104),e.fill();return fi(t)}function po(){let t=ni(128,128),e=t.getContext("2d"),i=e.createRadialGradient(64,64,0,64,64,64);return i.addColorStop(0,"rgba(255,255,255,1)"),i.addColorStop(.25,"rgba(255,255,255,0.55)"),i.addColorStop(.6,"rgba(255,255,255,0.14)"),i.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=i,e.fillRect(0,0,128,128),fi(t,!0,!1)}function oh(s,t={}){let e=t.fg||"#ffffff",i=t.bg||null,n=t.font||'800 92px "Archivo", "Arial Narrow", Arial, sans-serif',r=ni(8,8),a=r.getContext("2d");a.font=n;let o=Math.ceil(a.measureText(s).width)+56,l=ni(Math.min(2048,o),128),h=l.getContext("2d");i&&(h.fillStyle=i,h.fillRect(0,0,l.width,l.height)),h.font=n,h.textBaseline="middle",h.textAlign="center",t.glow!==!1&&(h.shadowColor=e,h.shadowBlur=18),h.fillStyle=e,h.fillText(s,l.width/2,68,l.width-30),t.outline&&(h.shadowBlur=0,h.strokeStyle=e,h.lineWidth=5,h.strokeRect(8,8,l.width-16,l.height-16));let u=fi(l,!0,!1);return u.userData={aspect:l.width/l.height},u}function Of(s,t){let e=ni(s,t),i=fi(e,!0,!1);return{canvas:e,ctx:e.getContext("2d"),texture:i}}var He=88;var ue=9,di=8,mo=72,ve=352,Nt=384,Oe=.16,$t=s=>(s-4)*He,ge=s=>(s-3.5)*He,lh=[1.75,4.55],Gn=44,fs=600,en=Math.ceil(fs*2/Gn),Cy=["DINER","NOODLES","OPEN 24H","PAWN","ESPRESSO","RECORDS","ARCADE","BODEGA","TAQUERIA","LAUNDRY","HOTEL","BAR","BOOKS","PHARMACY","TATTOO","BAKERY","CINEMA","KARAOKE"],Ry=["#ff3d6e","#35e0ff","#ffd23f","#7dff8a","#ff8a3d","#c08bff","#ffffff"];function Wn(s,t){return s===3&&t===3?"exchange":s===4&&t===3?"tower":s<=1&&t>=3&&t<=4?"park":s>=6&&t<=1?"campus":s>=4&&t>=6?"docks":s<=2&&t<=2?"old":s>=2&&s<=5&&t>=2&&t<=5?"fin":"mid"}var go=class{constructor(t,e,i){this.scene=t,this.tape=e,this.q=i,this.boxes=[],this.ramps=[],this.solids=[],this.props=[],this.lands=[],this.grid=new Array(en*en),this.parking=[],this.neonMats=[],this.emissiveMats=[],this.lampPositions=[],this.roofSpots=[],this.time=0,this.r=Ti(20261119),this.lands.push({x0:-Nt,x1:Nt,z0:-Nt,z1:Nt}),this.B={},this.makeMaterials(),this.buildGround(),this.buildBlocks(),this.buildRibbon(),this.buildWaterfront(),this.buildProps(),this.finish(),this.buildPylons(),this.buildTrafficLights()}b(t){return this.B[t]||(this.B[t]=new ze)}cellsFor(t,e,i,n,r){let a=tt(Math.floor((t+fs)/Gn),0,en-1),o=tt(Math.floor((e+fs)/Gn),0,en-1),l=tt(Math.floor((i+fs)/Gn),0,en-1),h=tt(Math.floor((n+fs)/Gn),0,en-1);for(let u=a;u<=o;u++)for(let f=l;f<=h;f++)r(u+f*en)}cell(t,e){let i=tt(Math.floor((t+fs)/Gn),0,en-1),n=tt(Math.floor((e+fs)/Gn),0,en-1);return this.grid[i+n*en]}ensure(t){return this.grid[t]||(this.grid[t]={boxes:[],ramps:[],solids:[],props:[]})}addBox(t,e,i,n,r,a=-10){let o={x0:t,x1:e,z0:i,z1:n,top:r,base:a};return this.boxes.push(o),this.cellsFor(t-2,e+2,i-2,n+2,l=>this.ensure(l).boxes.push(o)),o}addSolid(t,e,i){let n={x:t,z:e,r:i};this.solids.push(n),this.cellsFor(t-i-2,t+i+2,e-i-2,e+i+2,r=>this.ensure(r).solids.push(n))}addProp(t,e,i,n=0){sn[t].solid&&this.addSolid(e,i,sn[t].r);let r={type:t,x:e,z:i,rot:n,alive:!0,r:sn[t].r,idx:-1};return this.props.push(r),this.cellsFor(e-1,e+1,i-1,i+1,a=>this.ensure(a).props.push(r)),r}addRamp(t,e,i,n,r,a,o=0,l=!0){let h={x:t,z:e,dir:i,len:n,wid:r,h:a,base:o,s:Math.sin(i),c:Math.cos(i)};this.ramps.push(h);let u=Math.hypot(n,r)/2+2;if(this.cellsFor(t-u,t+u,e-u,e+u,f=>this.ensure(f).ramps.push(h)),l){let f=new xe,c=r/2,p=n/2,m=(C,b,M)=>[t+h.s*C-h.c*b,M,e+h.c*C+h.s*b],x=this.b("ramp"),g=this.b("steel"),d=m(-p,-c,o+.02),_=m(-p,c,o+.02),y=m(p,c,o+a),v=m(p,-c,o+a);x.quad(_,d,v,y,[1,1,1],[0,0,1,0,1,n/6,0,n/6]);let w=m(p,c,o),S=m(p,-c,o),A=Tt(2764083);g.quad(v,S,w,y,A),g.tri(d,S,v,A),g.tri(_,y,w,A)}return h}rampH(t,e,i){let n=e-t.x,r=i-t.z,a=n*t.s+r*t.c,o=-n*t.c+r*t.s;return Math.abs(a)>t.len/2||Math.abs(o)>t.wid/2?null:t.base+t.h*(a+t.len/2)/t.len}curbAt(t,e){if(Math.abs(t)>Nt||Math.abs(e)>Nt)return!1;if(Math.abs(t)>ve+8||Math.abs(e)>ve+8)return!0;let i=((t+ve)%He+He)%He,n=((e+ve)%He+He)%He;return!(i<8||i>He-8||n<8||n>He-8)}onLand(t,e){for(let i of this.lands)if(t>=i.x0&&t<=i.x1&&e>=i.z0&&e<=i.z1)return i;return null}groundAt(t,e,i=0,n=.8){let r=this.onLand(t,e),a=r?r.y||0:-6,o=this.cell(t,e);if(o){for(let l of o.boxes)t>l.x0&&t<l.x1&&e>l.z0&&e<l.z1&&l.top<=i+n&&l.top>a&&(a=l.top);for(let l of o.ramps){let h=this.rampH(l,t,e);h!==null&&h<=i+n+.4&&h>a&&(a=h)}}return a}rampBlocked(t,e,i){let n=this.cell(t,e);if(!n)return!1;for(let r of n.ramps){let a=this.rampH(r,t,e);if(a!==null&&a>i+1.2&&r.base<i+1)return!0}return!1}resolveCircle(t,e,i,n){let r=this.cell(t.x,t.z);if(!r)return null;let a=null,o=0;for(let l of r.boxes){if(l.top<=i+.8||l.base>i+1.6)continue;let h=tt(t.x,l.x0,l.x1),u=tt(t.z,l.z0,l.z1),f=t.x-h,c=t.z-u,p=f*f+c*c;if(p>=e*e)continue;let m,x,g;if(p>1e-8){let d=Math.sqrt(p);m=f/d,x=c/d,g=e-d}else{let d=t.x-l.x0,_=l.x1-t.x,y=t.z-l.z0,v=l.z1-t.z,w=Math.min(d,_,y,v);w===d?(m=-1,x=0):w===_?(m=1,x=0):w===y?(m=0,x=-1):(m=0,x=1),g=w+e}t.x+=m*g,t.z+=x*g,g>o&&(o=g,a=n,n.nx=m,n.nz=x,n.pen=g)}for(let l of r.solids){if(i>6)continue;let h=t.x-l.x,u=t.z-l.z,f=e+l.r,c=h*h+u*u;if(c>=f*f||c<1e-8)continue;let p=Math.sqrt(c),m=f-p;t.x+=h/p*m,t.z+=u/p*m,m>o&&(o=m,a=n,n.nx=h/p,n.nz=u/p,n.pen=m)}return a}rayClear(t,e,i,n,r=3){let a=1,o=i-t,l=n-e,h=Math.hypot(o,l),u=Math.max(1,Math.ceil(h/Gn)),f=new Set;for(let c=0;c<=u;c++){let p=this.cell(t+o*c/u,e+l*c/u);if(p)for(let m of p.boxes){if(m.top<r||f.has(m))continue;f.add(m);let x=0,g=1;if(Math.abs(o)<1e-6){if(t<m.x0||t>m.x1)continue}else{let d=(m.x0-t)/o,_=(m.x1-t)/o;d>_&&([d,_]=[_,d]),x=Math.max(x,d),g=Math.min(g,_)}if(Math.abs(l)<1e-6){if(e<m.z0||e>m.z1)continue}else{let d=(m.z0-e)/l,_=(m.z1-e)/l;d>_&&([d,_]=[_,d]),x=Math.max(x,d),g=Math.min(g,_)}x<=g&&x<a&&(a=x)}}return a}makeMaterials(){let t=this.M={},e=(r,a,o={})=>{let l=Pf(r,a),h=new Ce({map:l.map,emissiveMap:l.emissiveMap,emissive:16777215,emissiveIntensity:0,roughnessMap:l.ormMap,metalnessMap:l.ormMap,roughness:1,metalness:1,vertexColors:!0,envMapIntensity:1,...o});return this.emissiveMats.push(h),h};t.glass=e("glass",1),t.glass2=e("glass",2),t.office=e("office",3),t.office2=e("office",4),t.concrete=e("concrete",5),t.brick=e("brick",6),t.brick2=e("brick",8),t.datacenter=e("datacenter",7),t.shop=e("shop",9),t.shop2=e("shop",10),t.shop.userData.boost=t.shop2.userData.boost=.7,t.datacenter.userData.boost=2.2;let i=If();this.asphaltTex=i;let n=r=>new Ce({map:r,roughnessMap:i.ormMap,metalnessMap:i.ormMap,roughness:1,metalness:0,vertexColors:!0,envMapIntensity:.5});t.asphalt=n(i.map),t.road=n(Lf(i.map)),t.cross=n(Df(i.map)),this.roadMats=[t.asphalt,t.road,t.cross],t.paving=new Ce({map:Uf(),roughness:.92,vertexColors:!0}),t.grass=new Ce({map:Nf(),roughness:1,vertexColors:!0}),t.roof=new Ce({map:Ff(),roughness:.95,vertexColors:!0}),t.trim=new Ce({roughness:.85,vertexColors:!0}),t.steel=new Ce({roughness:.5,metalness:.7,vertexColors:!0}),t.ramp=new Ce({map:zf(),roughness:.6,metalness:.2,vertexColors:!0}),t.gold=new Ce({color:14263361,roughness:.28,metalness:1}),t.crownUp=new he({color:4063130,toneMapped:!1}),t.crownDn=new he({color:16731486,toneMapped:!1}),t.crownUp.userData.base=new ft(2883466),t.crownDn.userData.base=new ft(16726863),this.neonMats.push(t.crownUp,t.crownDn),t.ribUp=new he({color:4063130,toneMapped:!1,fog:!1}),t.ribDn=new he({color:16731486,toneMapped:!1,fog:!1}),t.ribUp.userData.base=new ft(2883466).multiplyScalar(1.5),t.ribDn.userData.base=new ft(16726863).multiplyScalar(1.5),this.neonMats.push(t.ribUp,t.ribDn)}neon(t,e){let i="neon:"+t+e;if(!this.M[i]){let n=oh(t,{fg:e}),r=new he({map:n,transparent:!0,toneMapped:!1,depthWrite:!1,side:li});r.userData.aspect=n.userData.aspect,r.userData.base=new ft(16777215),this.M[i]=r,this.neonMats.push(r)}return i}buildGround(){let t=[1,1,1];this.b("asphalt").quad([-Nt,-.03,Nt],[Nt,-.03,Nt],[Nt,-.03,-Nt],[-Nt,-.03,-Nt],t,[0,0,48,0,48,48,0,48]);let i=this.b("road"),n=this.b("cross"),r=this.b("asphalt");for(let f=0;f<ue;f++)for(let c=0;c<ue;c++){let p=$t(f),m=$t(c);if(r.quad([p-8,0,m+8],[p+8,0,m+8],[p+8,0,m-8],[p-8,0,m-8],t,[0,0,1,0,1,1,0,1]),f<ue-1){let x=p+8,g=p+He-8;n.quad([x,0,m-8],[x,0,m+8],[x+4,0,m+8],[x+4,0,m-8],t,[0,0,1,0,1,1,0,1]),n.quad([g,0,m+8],[g,0,m-8],[g-4,0,m-8],[g-4,0,m+8],t,[0,0,1,0,1,1,0,1]),i.quad([x+4,0,m-8],[x+4,0,m+8],[g-4,0,m+8],[g-4,0,m-8],t,[0,0,1,0,1,4,0,4])}if(c<ue-1){let x=m+8,g=m+He-8;n.quad([p+8,0,x],[p-8,0,x],[p-8,0,x+4],[p+8,0,x+4],t,[0,0,1,0,1,1,0,1]),n.quad([p-8,0,g],[p+8,0,g],[p+8,0,g-4],[p-8,0,g-4],t,[0,0,1,0,1,1,0,1]),i.quad([p+8,0,x+4],[p-8,0,x+4],[p-8,0,g-4],[p+8,0,g-4],t,[0,0,1,0,1,4,0,4])}}let a=this.b("paving"),o=Tt(14209732),l=(f,c,p,m)=>a.box((f+c)/2,Oe/2,(p+m)/2,c-f,Oe,m-p,{color:o,topTile:4});l(-Nt,Nt,-Nt,-ve-8),l(-Nt,Nt,ve+8,Nt),l(-Nt,-ve-8,-ve-8,ve+8),l(ve+8,Nt,-ve-8,ve+8);let h=this.b("trim"),u=Tt(5922146);h.box(0,-3,0,Nt*2+1,6,Nt*2+1,{color:u,top:!1})}profAt(t){let e=this.tape.profile,i=e.length,n=tt(Math.floor((t+ve)/(ve*2)*i),0,i-1);return{h:e[n],up:this.tape.profileUp[n]}}building(t,e,i,n,r,a,o={}){let l=this.r,h=this.M,u=o.tint||Tt([16777215,15921126,15133682,16116188,14673890][l.int(0,4)]),f=o.shop?4.6:0;f&&this.b(l.chance(.5)?"shop":"shop2").box(t,f/2,e,i,f,n,{tile:[16,4.6],top:!1,uOff:l.int(0,3)*.25,color:[1,1,1]});let c=this.b(a),p=a.startsWith("brick")?[19.2,19.8]:a==="datacenter"?[32,14]:[25.6,28.8],m=f,x=i,g=n,d=o.tiers||1,_=r-f;for(let w=0;w<d;w++){let S=w===d-1?_:_*(d===2?.62:.45);c.box(t,m+S/2,e,x,S,g,{tile:p,top:!1,uOff:l.int(0,7)/8,vOff:l.int(0,7)/8,color:u}),this.b("roof").quad([t-x/2,m+S,e+g/2],[t+x/2,m+S,e+g/2],[t+x/2,m+S,e-g/2],[t-x/2,m+S,e-g/2],Tt(12170928),[0,0,x/8,0,x/8,g/8,0,g/8]);let A=Tt(9276038),C=.9,b=.5,M=this.b("trim");M.box(t,m+S+C/2,e+g/2-b/2,x,C,b,{color:A}),M.box(t,m+S+C/2,e-g/2+b/2,x,C,b,{color:A}),M.box(t+x/2-b/2,m+S+C/2,e,b,C,g-b*2,{color:A}),M.box(t-x/2+b/2,m+S+C/2,e,b,C,g-b*2,{color:A}),m+=S,_-=S,w<d-1&&(x*=.74,g*=.74)}let y=this.b("trim"),v=o.clutter??l.int(1,3);for(let w=0;w<v;w++){let S=l.range(2,5),A=l.range(2,4),C=l.range(1.2,2.8);y.box(t+l.range(-x/2+3,x/2-3),m+C/2,e+l.range(-g/2+3,g/2-3),S,C,A,{color:Tt(10132126)})}if(o.crown){let w=o.crown==="up",S=m>60?2.4:1.3;this.b(w?"crownUp":"crownDn").box(t,m+.6+S/2+.4,e,x+.3,S,g+.3,{top:!1})}if(r>60&&l.chance(.7)&&(y.box(t,m+8,e,.5,16,.5,{color:Tt(4473924)}),this.beacons.push([t,m+16.3,e])),a.startsWith("brick")&&l.chance(.6)){let w=t+l.range(-x/4,x/4),S=e+l.range(-g/4,g/4);this.b("trim").geo(new Ae(1.7,1.7,3.2,10),oe(w,m+4,S),Tt(8018496)),this.b("trim").geo(new Er(1.9,1.1,10),oe(w,m+6.1,S),Tt(6112820));for(let[A,C]of[[1,1],[-1,1],[1,-1],[-1,-1]])this.b("steel").box(w+A*1.1,m+1.2,S+C*1.1,.18,2.4,.18,{color:Tt(3355443)})}return this.addBox(t-i/2,t+i/2,e-n/2,e+n/2,r),r<12&&this.roofSpots.push({x:t,z:e,y:r,w:i,d:n}),m}signOn(t,e,i,n,r,a,o,l,h=1.5){let u=this.neon(o,l),f=this.M[u].userData.aspect,c=Math.min(h*f,(r<2?i:n)*.8),p=c/f,m=.25,x=this.b(u);r===0?x.quad([t-c/2,a,e+n/2+m],[t+c/2,a,e+n/2+m],[t+c/2,a+p,e+n/2+m],[t-c/2,a+p,e+n/2+m]):r===1?x.quad([t+c/2,a,e-n/2-m],[t-c/2,a,e-n/2-m],[t-c/2,a+p,e-n/2-m],[t+c/2,a+p,e-n/2-m]):r===2?x.quad([t+i/2+m,a,e+c/2],[t+i/2+m,a,e-c/2],[t+i/2+m,a+p,e-c/2],[t+i/2+m,a+p,e+c/2]):x.quad([t-i/2-m,a,e-c/2],[t-i/2-m,a,e+c/2],[t-i/2-m,a+p,e+c/2],[t-i/2-m,a+p,e-c/2])}buildBlocks(){let t=this.r;this.beacons=[],this.treeSpots=[],this.screens=[];for(let e=0;e<di;e++)for(let i=0;i<di;i++){let n=ge(e),r=ge(i),a=Wn(e,i);this.b(a==="park"?"grass":"paving").box(n,Oe/2,r,mo,Oe,mo,{color:a==="park"?[1,1,1]:Tt(15131352),topTile:a==="park"?6:4});let l=this.profAt(n),h=Math.exp(-(r*r)/(300*150)),u=.4+1.25*l.h;if(a==="exchange"){this.buildExchange(n,r);continue}if(a==="tower"){this.buildTower(n,r);continue}if(a==="park"){this.buildPark(n,r,e,i);continue}if(a==="campus"){this.buildCampus(n,r,e,i);continue}if(a==="docks"){this.buildDocks(n,r,e,i);continue}let f=a==="fin"?t.pick([0,1,2,3,3]):a==="old"?t.pick([3,3,1,2]):t.pick([1,2,3,3]),c=8,p=62,m=p/2,x=(p-c)/2,g=c/2+x/2,d=f===0?[[0,0,p,p]]:f===1?[[-g,0,x,p],[g,0,x,p]]:f===2?[[0,-g,p,x],[0,g,p,x]]:[[-g,-g,x,x],[g,-g,x,x],[-g,g,x,x],[g,g,x,x]];if(f===3&&t.chance(.3)){let _=t.int(0,3),[y,v]=d[_];d.splice(_,1),this.plaza(n+y,r+v,x)}for(let[_,y,v,w]of d){let S=n+_,A=r+y,C,b,M=1,P=!0,D=null;if(i===3&&y+w/2>m-1||i===4&&y-w/2<-m+1){let q=this.profAt(S);C=t.pick(["glass","glass2","glass"]),b=Math.max(18,24+176*q.h-t.range(0,5)),M=b>90?3:b>48?2:1,D=q.up?"up":"dn"}else if(a==="fin"){C=t.pick(["glass","glass2","glass","office","office2"]);let q=this.profAt(S);b=(20+130*q.h)*(.4+.42*h)*t.range(.9,1.04),b=Math.max(22,b),M=b>80?3:b>45?2:1,D=q.up?"up":"dn"}else if(a==="old")C=t.pick(["brick","brick2","brick"]),b=t.int(4,6)*3.3*(.8+.4*u),P=t.chance(.5);else{C=t.pick(["office","office2","concrete","brick2","glass2"]);let q=this.profAt(S);b=Math.max(11,(12+84*q.h)*(.45+.4*h)*t.range(.92,1.05)),M=b>50?2:1,b>30&&(D=q.up?"up":"dn")}let O=t.range(0,1.5);if(this.building(S,A,v-O,w-O,b,C,{shop:P,tiers:M,crown:D}),P){let q=[];y+w/2>m-1&&q.push(0),y-w/2<-m+1&&q.push(1),_+v/2>m-1&&q.push(2),_-v/2<-m+1&&q.push(3);for(let G of q)!(e===0&&i===6&&G===0)&&t.chance(.75)&&this.signOn(S,A,v-O,w-O,G,4.9,t.pick(Cy),t.pick(Ry),t.range(1.3,2.1))}}if(e===0&&i===6){let _=this.neon("WREN'S GARAGE","#ffb347"),y=this.M[_].userData.aspect,v=13,w=v/y,S=n-16,A=r+31.4;this.b(_).quad([S-v/2,5.2,A],[S+v/2,5.2,A],[S+v/2,5.2+w,A],[S-v/2,5.2+w,A]),this.b("trim").box(S,2.2,r+30.9,9,4.4,.5,{color:Tt(1842980)})}f===1&&t.chance(.8)&&this.parking.push({x:n+2,z:r+t.range(-18,18),yaw:0}),f===2&&t.chance(.8)&&this.parking.push({x:n+t.range(-18,18),z:r-2,yaw:Math.PI/2}),f===3&&(this.parking.push({x:n+2,z:r+t.range(10,22),yaw:0}),t.chance(.5)&&this.parking.push({x:n-t.range(10,22),z:r+2,yaw:Math.PI/2}))}}plaza(t,e,i){let n=this.r;for(let r=0;r<5;r++)this.treeSpots.push([t+n.range(-i/2+3,i/2-3),e+n.range(-i/2+3,i/2-3),n.range(.9,1.3)]);for(let r=0;r<3;r++)this.addProp("bench",t+n.range(-8,8),e+n.range(-8,8),n.range(0,wi));this.parking.push({x:t+n.range(-4,4),z:e+n.range(-4,4),yaw:n.range(0,wi)})}buildExchange(t,e){let i=Tt(15327952),n=this.b("trim");n.box(t,1,e-6,58,2,46,{color:i}),this.addBox(t-29,t+29,e-29,e+17,2);for(let l=0;l<5;l++)n.box(t,.2+l*.4,e+17+(4-l)*.9+.45,40-l*.6,.4,.9,{color:i});this.addRamp(t,e+19.5,Math.PI,5,40,2,0,!1),this.b("office").box(t,13,e-9,52,22,36,{tile:[25.6,28.8],top:!1,color:Tt(16774364)}),this.b("roof").quad([t-26,24,e+9],[t+26,24,e+9],[t+26,24,e-27],[t-26,24,e-27],Tt(12170928),[0,0,6,0,6,4,0,4]),this.addBox(t-26,t+26,e-27,e+9,24);for(let l=0;l<8;l++){let h=t-21+l*6;n.geo(new Ae(.95,1.1,14,14),oe(h,9,e+12),i),n.box(h,2.3,e+12,2.8,.6,2.8,{color:i}),n.box(h,16.2,e+12,2.6,.5,2.6,{color:i}),this.addSolid(h,e+12,1.1)}n.box(t,17.7,e+11,48,2.6,5,{color:i});let r=[t-24,19,e+13.5],a=[t+24,19,e+13.5],o=[t,25.5,e+13.5];n.tri(r,a,o,i),n.quad([t-24,19,e+8.5],r,o,[t,25.5,e+8.5],i),n.quad(a,[t+24,19,e+8.5],[t,25.5,e+8.5],o,i),this.screens.push({x:t,y:9.5,z:e+9.2,w:40,h:11,ry:0}),this.screens.push({x:t+26.2,y:14,z:e-9,w:30,h:9,ry:Math.PI/2},{x:t-26.2,y:14,z:e-9,w:30,h:9,ry:-Math.PI/2},{x:t,y:14,z:e-27.2,w:40,h:9,ry:Math.PI}),this.exchange={x:t,z:e};for(let l of[-1,1])this.addProp("planter",t+l*24,e+26),this.addProp("planter",t+l*12,e+30),this.treeSpots.push([t+l*30,e+28,1.2])}buildTower(t,e){let i=Tt(14676991),n=0,r=[[50,60],[40,50],[30,44],[20,30]];for(let[a,o]of r)this.b("glass").box(t,n+o/2,e,a,o,a,{tile:[25.6,28.8],top:!1,color:i}),this.b("roof").quad([t-a/2,n+o,e+a/2],[t+a/2,n+o,e+a/2],[t+a/2,n+o,e-a/2],[t-a/2,n+o,e-a/2],Tt(9079434)),n+=o;this.b("steel").box(t,n+17,e,1.6,34,1.6,{color:Tt(13421772)}),this.addBox(t-25,t+25,e-25,e+25,184),this.towerTop={x:t,z:e,y:n+34},this.tower={x:t,z:e,h:n},this.screens.push({x:t,y:9,z:e+25.3,w:34,h:9,ry:0},{x:t-25.3,y:9,z:e,w:34,h:9,ry:-Math.PI/2}),this.beacons.push([t,n+34.5,e])}buildPark(t,e,i,n){let r=this.r;for(let l=0;l<26;l++){let h=t+r.range(-33,33),u=e+r.range(-33,33);Math.abs(h-t)<5||Math.abs(u-e)<5||this.treeSpots.push([h,u,r.range(1,1.7)])}let a=this.b("paving"),o=Tt(13617076);a.box(t,Oe+.01,e,6,.02,mo,{color:o,topTile:4,sides:!1}),a.box(t,Oe+.012,e,mo,.02,6,{color:o,topTile:4,sides:!1});for(let l=0;l<4;l++)this.addProp("bench",t+(l<2?-4:4),e+(l%2?-14:14),l<2?Math.PI/2:-Math.PI/2);i===0&&n===3&&this.addRamp(t-16,e+16,Math.PI/4,12,6,3.2),i===1&&n===4&&(this.b("trim").geo(new Ae(7,7.4,1.2,8),oe(t+18,.6,e+18),Tt(15261903)),this.addBox(t+13,t+23,e+13,e+23,1.2),this.addRamp(t+18,e+26,Math.PI,6,5,1.2,0),this.bandstand={x:t+18,z:e+18,y:1.2})}buildCampus(t,e,i,n){let r=this.r,a=Tt(15925240),o=16+6*((i+n)%2);if(i===6&&n===1){this.building(t+14,e-16,30,26,18,"glass2",{tint:a,clutter:1}),this.building(t-18,e-4,22,50,12,"glass",{tint:a,clutter:1}),this.campus={x:t+10,z:e+16};for(let l=0;l<8;l++)this.treeSpots.push([t+r.range(-6,30),e+r.range(6,30),1.1])}else this.building(t-16,e,26,58,o,"glass2",{tint:a,tiers:1}),this.building(t+17,e-14,24,28,o+8,"glass",{tint:a}),this.building(t+17,e+17,24,22,9,"office2",{tint:a}),this.parking.push({x:t+1.5,z:e+r.range(-20,20),yaw:0})}buildDocks(t,e,i,n){let r=this.r,a=[11879226,3108008,4033114,14065964,9211796,13200172];if((i+n)%2===0){this.building(t,e-12,58,32,13,"datacenter",{tint:[1,1,1],clutter:4});for(let o=0;o<6;o++){let l=t-24+o*9.6,h=r.int(1,3),u=e+18;for(let f=0;f<h;f++)this.b("trim").box(l,1.3+f*2.6+Oe,u,2.5,2.6,12.2,{color:Tt(r.pick(a))});this.addBox(l-1.25,l+1.25,u-6.1,u+6.1,h*2.6+Oe)}}else this.building(t-16,e,26,58,11,"datacenter",{tint:[1,1,1],clutter:3}),this.building(t+16,e+14,26,30,8.5,"concrete",{tint:Tt(14209216),clutter:2}),this.addRamp(t+16,e-9,0,14,7,8.5,Oe*0),this.parking.push({x:t+16,z:e-24,yaw:Math.PI/2})}buildWaterfront(){let t=this.b("trim"),e=Tt(9071178),i=this.b("paving"),n=$t(6),r=Nt,a=Nt+110;t.box(n,-.25,(r+a)/2,18,.5,a-r,{color:e}),this.lands.push({x0:n-9,x1:n+9,z0:r,z1:a});for(let c=r+6;c<a;c+=16)for(let p of[-1,1])t.box(n+p*8,-3,c,.9,6,.9,{color:Tt(4864554)});this.addRamp(n,a-13,0,24,11,8.5);let o=a+72;t.box(n,.2,o,30,1.6,90,{color:Tt(3817542)}),this.lands.push({x0:n-15,x1:n+15,z0:o-45,z1:o+45,y:1}),this.b("ramp").quad([n-15,1.02,o+45],[n+15,1.02,o+45],[n+15,1.02,o-45],[n-15,1.02,o-45],[.5,.5,.5],[0,0,4,0,4,11,0,11]),this.addRamp(n,o-36,Math.PI,16,10,7,1),this.barge={x:n,z:o,y:1},this.pier={x:n,z0:r,z1:a};let l=$t(2);t.box(Nt+40,-.25,l,80,.5,16,{color:e}),this.lands.push({x0:Nt,x1:Nt+80,z0:l-8,z1:l+8}),this.ferry={x:Nt+68,z:l};let h=$t(5);t.box(-Nt-30,-.25,h,60,.5,14,{color:e}),this.lands.push({x0:-Nt-60,x1:-Nt,z0:h-7,z1:h+7}),this.addRamp(-Nt-46,h,-Math.PI/2,14,8,4.5);let u=Tt(2568764),f=Ti(5);for(let c=0;c<90;c++){let p=c/90*wi,m=1500+f()*500,x=120+f()*220,g=30+f()*150*(.4+.6*Math.abs(Math.sin(p*2.3)));this.b("far").box(Math.sin(p)*m,g/2-4,Math.cos(p)*m,x,g,x,{color:u})}}buildProps(){let t=this.r;for(let e=0;e<di;e++)for(let i=0;i<di;i++){let n=ge(e),r=ge(i),a=Wn(e,i),o=36;for(let u=0;u<4;u++)for(let f of[-22,22]){let c=o-1.1,p,m,x;u===0?(p=n+f,m=r+c,x=0):u===1?(p=n+f,m=r-c,x=Math.PI):u===2?(p=n+c,m=r+f,x=Math.PI/2):(p=n-c,m=r+f,x=-Math.PI/2),this.addProp("lamp",p,m,x)}let l=a==="old"?["hydrant","bin","bench","mailbox"]:a==="docks"?["cone","cone","barrel","bin"]:["hydrant","bin","newsbox","meter","meter","mailbox","cone"],h=a==="park"?4:9;for(let u=0;u<h;u++){let f=t.int(0,3),c=t.range(-30,30),p=o-t.range(1,2.2),m,x;Math.abs(Math.abs(c)-22)<2.5||(f===0?(m=n+c,x=r+p):f===1?(m=n+c,x=r-p):f===2?(m=n+p,x=r+c):(m=n-p,x=r+c),this.addProp(t.pick(l),m,x,f<2?0:Math.PI/2))}if(a!=="docks"&&a!=="park")for(let u=0;u<4;u++)for(let f of[-11,0,11]){if(!t.chance(a==="old"?.8:a==="fin"?.35:.5))continue;let c=o-3.4,p,m;u===0?(p=n+f,m=r+c):u===1?(p=n+f,m=r-c):u===2?(p=n+c,m=r+f):(p=n-c,m=r+f),this.treeSpots.push([p,m,t.range(.75,1.05)])}}for(let e=-360;e<=360;e+=40)this.addProp("lamp",e,Nt-3,Math.PI),this.addProp("lamp",e,-Nt+3,0),this.addProp("lamp",Nt-3,e,-Math.PI/2),this.addProp("lamp",-Nt+3,e,Math.PI/2),t.chance(.6)&&this.addProp("bench",e+12,Nt-5,0)}finish(){let t=this.scene,e=this.M;e.far=new he({vertexColors:!0,fog:!0}),this.meshes={};for(let m in this.B){let x=this.B[m];if(!x.count)continue;let g=new Bt(x.build(),e[m]),d=m==="asphalt"||m==="road"||m==="cross"||m==="paving"||m==="grass",_=m.startsWith("neon")||m.startsWith("crown")||m==="far";g.castShadow=!d&&!_,g.receiveShadow=!_,g.matrixAutoUpdate=!1,m.startsWith("neon")&&(g.renderOrder=2),t.add(g),this.meshes[m]=g}this.B=null;let i=new Ae(.16,.24,2.6,6);i.translate(0,1.3,0);let n=new Pr(1.9,1);n.scale(1,.85,1),n.translate(0,3.8,0);{let m=n.attributes.position,x=Ti(3);for(let g=0;g<m.count;g++){let d=.85+x()*.3;m.setXYZ(g,m.getX(g)*d,(m.getY(g)-3.8)*d+3.8,m.getZ(g)*d)}n.computeVertexNormals()}let r=this.treeSpots.length,a=new Hi(i,new Ce({color:4863526,roughness:1}),r),o=new Hi(n,new Ce({color:16777215,roughness:.9,flatShading:!0}),r),l=new ft,h=Ti(77);this.treeSpots.forEach(([m,x,g],d)=>{let _=oe(m,Oe,x,0,h()*wi,0,g,g*(.9+h()*.3),g);a.setMatrixAt(d,_),o.setMatrixAt(d,_),l.setHSL(.26+h()*.1,.42+h()*.2,.2+h()*.12),o.setColorAt(d,l),this.addSolid(m,x,.35)}),a.castShadow=o.castShadow=!0,o.receiveShadow=!0,t.add(a,o),this.propMeshes={};for(let m in sn){let x=this.props.filter(y=>y.type===m);if(!x.length)continue;let g=sn[m],d=g.geo(),_=new Hi(d,new Ce({vertexColors:!0,roughness:g.rough??.6,metalness:g.metal??.2}),x.length);x.forEach((y,v)=>{y.idx=v,_.setMatrixAt(v,oe(y.x,Oe,y.z,0,y.rot,0))}),_.castShadow=!0,_.receiveShadow=!0,t.add(_),this.propMeshes[m]=_,g.geoCache=d}let u=this.props.filter(m=>m.type==="lamp");this.lamps=u,this.lampMat=new he({color:16769712,toneMapped:!1}),this.lampHeads=new Hi(new ii(.34,.1,.9),this.lampMat,u.length);let f=new Pi(1,1);f.rotateX(-Math.PI/2),this.poolMat=new he({map:po(),color:16761466,transparent:!0,opacity:0,blending:ci,depthWrite:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-2}),this.pools=new Hi(f,this.poolMat,u.length),u.forEach((m,x)=>{let g=Math.sin(m.rot),d=Math.cos(m.rot);m.hx=m.x+g*2.4,m.hz=m.z+d*2.4,this.lampHeads.setMatrixAt(x,oe(m.hx,7.05,m.hz,0,m.rot,0)),this.pools.setMatrixAt(x,oe(m.hx+g*1.5,.05,m.hz+d*1.5,0,0,0,20,1,20))}),this.pools.renderOrder=1,t.add(this.lampHeads,this.pools);let c=new Li(.7,8,6);this.beaconMat=new he({color:16722474,toneMapped:!1});let p=new Hi(c,this.beaconMat,this.beacons.length);this.beacons.forEach((m,x)=>p.setMatrixAt(x,oe(m[0],m[1],m[2]))),t.add(p),this.screenTex=Of(1024,288),this.screenMat=new he({map:this.screenTex.texture,toneMapped:!1}),this.screenMat.userData.base=new ft(16777215);for(let m of this.screens){let x=new Bt(new Pi(m.w,m.h),this.screenMat);x.position.set(m.x,m.y,m.z),x.rotation.y=m.ry,t.add(x);let g=new Bt(new ii(m.w+1,m.h+1,.4),e.steel);g.position.copy(x.position),g.rotation.y=m.ry,g.translateZ(-.25),t.add(g)}if(this.tower){this.thermoMat=new he({color:2883466,toneMapped:!1}),this.thermo=[];for(let[x,g]of[[1,1],[-1,1],[1,-1],[-1,-1]]){let d=new Bt(new ii(1.2,1,1.2),this.thermoMat);d.position.set(this.tower.x+x*25.2,0,this.tower.z+g*25.2),t.add(d),this.thermo.push(d)}let m=new Bt(new Li(2.4,12,8),this.thermoMat);m.position.set(this.towerTop.x,this.towerTop.y,this.towerTop.z),t.add(m)}if(this.campus){let m=new ei;m.position.set(this.campus.x,Oe,this.campus.z);let x=new Bt(new Za(3.2,.9,120,16,2,3),e.gold);x.position.y=7.5,x.castShadow=!0,m.add(x),this.knot=x;let g=new Bt(new Ae(2.6,3.2,2.4,20),new Ce({color:2829617,roughness:.4}));g.position.y=1.2,g.castShadow=!0,m.add(g),t.add(m),this.addSolid(this.campus.x,this.campus.z,3.2);let d=oh(this.tape.symbol,{fg:"#ffffff",font:'900 100px "Archivo Black", "Archivo", Arial, sans-serif'}),_=new he({map:d,transparent:!0,toneMapped:!1,side:li});_.userData.base=new ft(16777215),this.neonMats.push(_);let y=new Bt(new Pi(5*d.userData.aspect,5),_);y.position.set(this.campus.x+4,20.8,this.campus.z-19.2+.4-.4),y.position.z=this.campus.z-32+13.3,t.add(y)}}buildPylons(){let t=this.pylonN=40;this.pylonBody=new Hi(new ii(1,1,1),new he({toneMapped:!1}),t),this.pylonWick=new Hi(new ii(1,1,1),new Ce({color:2106410,roughness:.4,metalness:.8}),t),this.pylonBody.instanceMatrix.setUsage(kn),this.pylonWick.instanceMatrix.setUsage(kn),this.pylonBody.frustumCulled=this.pylonWick.frustumCulled=!1,this.scene.add(this.pylonBody,this.pylonWick),this.pylonZ=Nt+150,this.pylonX0=-330,this.pylonDX=13}setPylons(t,e,i,n){let r=this.pylonN,a=new ft,o=Math.max(0,t.length-r),l=Math.max(1e-6,i-e),h=u=>6+(u-e)/l*86;for(let u=0;u<r;u++){let f=t[o+u],c=this.pylonX0+u*this.pylonDX;if(!f){this.pylonBody.setMatrixAt(u,oe(c,-50,this.pylonZ,0,0,0,.001)),this.pylonWick.setMatrixAt(u,oe(c,2,this.pylonZ,0,0,0,.8,14,.8));continue}let p=h(f.o),m=h(f.c),x=h(f.l),g=h(f.h),d=f.c>=f.o,_=Math.min(p,m),y=Math.max(p,m,_+.8);this.pylonBody.setMatrixAt(u,oe(c,(_+y)/2,this.pylonZ,0,0,0,7,y-_,7)),this.pylonWick.setMatrixAt(u,oe(c,(g-4)/2,this.pylonZ,0,0,0,.9,g+4,.9)),a.set(d?2883466:16726863).multiplyScalar(.55+.95*n),this.pylonBody.setColorAt(u,a)}this.pylonBody.instanceMatrix.needsUpdate=!0,this.pylonWick.instanceMatrix.needsUpdate=!0,this.pylonBody.instanceColor&&(this.pylonBody.instanceColor.needsUpdate=!0)}buildTrafficLights(){this._tlSign=-1;let t=new ze,e={ns:[new ze,new ze,new ze],ew:[new ze,new ze,new ze]},i=Tt(2763824),n=new Li(.26,8,6);for(let o=0;o<ue;o++)for(let l=0;l<ue;l++){let h=$t(o),u=$t(l),f=(c,p,m,x,g)=>{t.box(c,3.4,p,.28,6.8,.28,{color:i}),t.box(c+m*3.6,6.6,p+x*3.6,Math.abs(m)*7.2+.2,.2,Math.abs(x)*7.2+.2,{color:i});for(let d of[3.4,6.8]){let _=c+m*d,y=p+x*d;t.box(_,6,y,.5,1.5,.5,{color:Tt(1382170)});let v=-x,w=m;for(let S=0;S<3;S++)e[g][S].geo(n,oe(_+v*.22*this._tlSign,6.45-S*.45,y+w*.22*this._tlSign))}this.addSolid(c,p,.25)};f(h-9.2,u+9.2,1,0,"ns"),f(h+9.2,u-9.2,-1,0,"ns"),f(h+9.2,u+9.2,0,-1,"ew"),f(h-9.2,u-9.2,0,1,"ew")}let r=new Bt(t.build(),this.M.steel);r.castShadow=!0,this.scene.add(r),this.tl={ns:[],ew:[]};let a=[16722731,16756768,2883450];for(let o of["ns","ew"])for(let l=0;l<3;l++){let h=new he({color:a[l],toneMapped:!1}),u=new Bt(e[o][l].build(),h);this.scene.add(u),this.tl[o].push({m:h,base:new ft(a[l])})}this.tlPhase=0}signal(t){let e=this.tlPhase%28,i=e<11?"g":e<14?"y":"r",n=e<14?"r":e<25?"g":"y";return t==="ns"?i:n}smashProp(t){if(!t.alive)return;t.alive=!1;let e=this.propMeshes[t.type];if(e.setMatrixAt(t.idx,oe(0,-100,0,0,0,0,.001)),e.instanceMatrix.needsUpdate=!0,t.type==="lamp"){let i=this.lamps.indexOf(t);this.lampHeads.setMatrixAt(i,oe(0,-100,0,0,0,0,.001)),this.pools.setMatrixAt(i,oe(0,-100,0,0,0,0,.001)),this.lampHeads.instanceMatrix.needsUpdate=!0,this.pools.instanceMatrix.needsUpdate=!0}}update(t,e){this.time+=t,this.tlPhase+=t;let i=e.night;for(let n of["ns","ew"]){let r=this.signal(n),a=r==="r"?0:r==="y"?1:2;this.tl[n].forEach((o,l)=>o.m.color.copy(o.base).multiplyScalar(l===a?2.2:.06))}for(let n of this.emissiveMats)n.emissiveIntensity=i*1.05*(n.userData.boost||1)+.02;for(let n of this.neonMats)n.color.copy(n.userData.base).multiplyScalar(.5+i*1.7);this.screenMat.color.setScalar(.85+i*1),this.lampMat.color.setRGB(1,.86,.66).multiplyScalar(.25+i*3.2),this.poolMat.opacity=i*.5,this.beaconMat.color.setRGB(1,.12,.12).multiplyScalar(.3+(Math.sin(this.time*3.2)>.3?2.6:.2)*(.3+i));for(let n of this.roadMats)n.roughness=ce(1,.42,e.wet),n.envMapIntensity=ce(.35,1.5,e.wet),n.color.setScalar(ce(1,.62,e.wet)),n.metalness=ce(0,.25,e.wet);this.knot&&(this.knot.rotation.y+=t*.25)}buildRibbon(){let t=this.tape.profile,e=this.tape.profileUp,i=t.length,n=o=>-ve+(o+.5)/i*ve*2,r=o=>34+176*t[o],a=0;for(let o=0;o<i-1;o++){let l=n(o),h=n(o+1),u=r(o),f=r(o+1),c=this.b(e[o+1]?"ribUp":"ribDn"),p=1.8,m=1.7;for(let[x,g]of[[[l,u-m,a-p],[h,f-m,a-p]],[[l,u-m,a+p],[h,f-m,a+p]]])c.quad(x,g,[g[0],g[1]+m*2,g[2]],[x[0],x[1]+m*2,x[2]]);c.quad([l,u+m,a+p],[h,f+m,a+p],[h,f+m,a-p],[l,u+m,a-p]),c.quad([l,u-m,a-p],[h,f-m,a-p],[h,f-m,a+p],[l,u-m,a+p]),o%4===0&&this.b("trim").box(l,u/2,a,.22,u,.22,{color:Tt(2765120)})}this.b("trim").box(n(i-1),r(i-1)/2,a,.22,r(i-1),.22,{color:Tt(2765120)}),this.ribbon={x0:n(0),y0:r(0),x1:n(i-1),y1:r(i-1)};for(let[o,l,h,u]of[[n(0),r(0),this.tape.profileSource.startsWith("6")?"6 MONTHS AGO":"THE OPEN","#f3ead8"],[n(i-1),r(i-1),this.tape.symbol+" NOW",e[i-1]?"#2bff8a":"#ff4d5e"]]){let f=this.neon(h,u),c=this.M[f].userData.aspect,p=46,m=p/c,x=l+5;this.b(f).quad([o-p/2,x,a+.2],[o+p/2,x,a+.2],[o+p/2,x+m,a+.2],[o-p/2,x+m,a+.2])}}setThermo(t,e){if(!this.thermo)return;let i=Math.max(2,this.tower.h*t);for(let n of this.thermo)n.scale.y=i,n.position.y=i/2;this.thermoMat.color.set(e?2883466:16726863).multiplyScalar(.95)}};function nn(s){return()=>{let t=new ze;return s(t),t.build()}}var sn={lamp:{r:.22,mass:60,geo:nn(s=>{let t=Tt(2829875);s.geo(new Ae(.09,.14,7,8),oe(0,3.5,0),t),s.box(0,7.05,1.2,.12,.12,2.5,{color:t}),s.box(0,.25,0,.42,.5,.42,{color:t})}),metal:.7,rough:.45},hydrant:{r:.3,mass:30,geo:nn(s=>{let t=Tt(12728107);s.geo(new Ae(.17,.2,.7,10),oe(0,.35,0),t),s.geo(new Li(.18,10,6),oe(0,.72,0),t),s.box(0,.45,0,.58,.14,.14,{color:t})})},bin:{r:.36,mass:14,geo:nn(s=>{s.geo(new Ae(.34,.28,.95,10),oe(0,.48,0),Tt(3104080)),s.geo(new Ae(.36,.36,.08,10),oe(0,.98,0),Tt(1908514))})},newsbox:{r:.34,mass:18,geo:nn(s=>{s.box(0,.6,0,.5,1,.45,{color:Tt(2779081)}),s.box(0,.05,0,.3,.1,.3,{color:Tt(2236962)}),s.box(0,.78,.23,.36,.36,.02,{color:Tt(14542574)})})},mailbox:{r:.36,mass:22,geo:nn(s=>{let t=Tt(2047882);s.box(0,.62,0,.55,.9,.5,{color:t}),s.geo(new Ae(.275,.275,.5,10,1,!1,0,Math.PI),oe(0,1.07,0,Math.PI/2,0,Math.PI/2),t);for(let[e,i]of[[.2,.2],[-.2,.2],[.2,-.2],[-.2,-.2]])s.box(e,.09,i,.06,.18,.06,{color:Tt(1118481)})})},meter:{r:.14,mass:8,geo:nn(s=>{s.geo(new Ae(.04,.04,1.1,6),oe(0,.55,0),Tt(7829367)),s.box(0,1.22,0,.18,.3,.14,{color:Tt(3356476)})}),metal:.6},cone:{r:.25,mass:3,geo:nn(s=>{s.geo(new Er(.2,.7,10),oe(0,.4,0),Tt(16738842)),s.box(0,.03,0,.46,.06,.46,{color:Tt(16738842)}),s.geo(new Ae(.105,.14,.14,10),oe(0,.42,0),Tt(16777215))})},barrel:{r:.36,mass:16,geo:nn(s=>{s.geo(new Ae(.33,.33,.95,12),oe(0,.48,0),Tt(14711578)),s.geo(new Ae(.34,.34,.14,12),oe(0,.62,0),Tt(16777215))})},bench:{r:.7,mass:30,geo:nn(s=>{let t=Tt(8018492),e=Tt(2236962);s.box(0,.45,0,1.7,.08,.5,{color:t}),s.box(0,.78,-.23,1.7,.4,.06,{color:t}),s.box(-.7,.22,0,.08,.45,.46,{color:e}),s.box(.7,.22,0,.08,.45,.46,{color:e})})},planter:{r:.9,mass:200,solid:!0,geo:nn(s=>{s.box(0,.4,0,1.6,.8,1.6,{color:Tt(9407106)}),s.geo(new Pr(.8,0),oe(0,1.2,0),Tt(4160058))})}};var Xi=(s,t,e,i,n,r,a,o,l)=>({h:s,zen:new ft(t),hor:new ft(e),sun:new ft(i),sunI:n,amb:new ft(r),ambI:a,night:o,cloudCol:new ft(l)}),xo=[Xi(0,263954,857904,9414911,.7,3689088,1.05,1,1712696),Xi(5.2,395802,1713220,9414911,.7,3689088,1.05,1,2042178),Xi(6.3,2833780,16749670,16752736,1.3,7171992,.8,.5,14256762),Xi(7.4,3830984,16765857,16764828,2.7,9414088,1,.04,16773344),Xi(10,2915296,12180735,16773596,3.3,10467805,1.1,0,16777215),Xi(13.5,2783454,12574975,16774888,3.5,10730976,1.15,0,16777215),Xi(16.4,3829700,16767398,16763018,3.1,10135752,1,.02,16770760),Xi(18,3358846,16743237,16744512,2.1,8023958,.85,.4,14711386),Xi(19,1317436,8141408,12610176,.6,3816554,.75,.85,4862032),Xi(20.2,329748,989750,9414911,.7,3689088,1.05,1,1712696),Xi(24,263954,857904,9414911,.7,3689088,1.05,1,1712696)],kf=`
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*noise(p); p=p*2.03+vec2(17.1,3.7); a*=.5; } return s; }
`,yo=class{constructor(t,e,i){this.scene=t,this.renderer=e,this.hour=9,this.cloud=.2,this.rain=0,this.flash=0,this.nextFlash=5,this.envTimer=0,this.lastEnvKey="",this.env={night:0,wet:0,rain:0,sunDir:new L(0,1,0),fogColor:new ft,thunder:!1},this.u={uZen:{value:new ft},uHor:{value:new ft},uSunDir:{value:new L(0,1,0)},uSunCol:{value:new ft},uCloudCol:{value:new ft},uCloud:{value:.2},uTime:{value:0},uStars:{value:0},uFlash:{value:0}};let n=new ye({uniforms:this.u,side:Qe,depthWrite:!1,depthTest:!1,fog:!1,vertexShader:"varying vec3 vDir; void main(){ vDir = position; vec4 p = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*p; }",fragmentShader:`varying vec3 vDir; uniform vec3 uZen,uHor,uSunDir,uSunCol,uCloudCol; uniform float uCloud,uTime,uStars,uFlash; ${kf}
      void main(){ vec3 d = normalize(vDir);
        float t = pow(clamp(1.-max(d.y,0.),0.,1.), 2.4);
        vec3 col = mix(uZen, uHor, t);
        if(d.y<0.) col = mix(uHor, uHor*0.55, clamp(-d.y*5.,0.,1.));
        float sd = max(dot(d,uSunDir),0.);
        float clear = 1.-uCloud*0.85;
        col += uSunCol*(smoothstep(0.9993,0.9997,sd)*14. + pow(sd,60.)*0.5 + pow(sd,6.)*0.14)*clear;
        if(uStars>0.01 && d.y>0.){ vec3 g=floor(d*260.); float h=fract(sin(dot(g,vec3(12.9898,78.233,37.719)))*43758.5453); col += vec3(step(0.9972,h))*uStars*smoothstep(0.02,0.3,d.y)*(0.6+h); }
        vec2 uv = d.xz/(abs(d.y)+0.16)*1.1 + vec2(uTime*0.008, uTime*0.003);
        float c = fbm(uv*1.3);
        float th = 0.72-uCloud*0.62;
        float cov = smoothstep(th, th+0.28, c)*smoothstep(-0.02,0.14,d.y);
        float shade = fbm(uv*3.1+4.);
        vec3 cc = mix(uCloudCol*0.55, uCloudCol*1.05 + uSunCol*0.3*pow(sd,4.), shade)*(1.-uCloud*0.35);
        col = mix(col, cc, cov*0.94);
        col += uFlash*vec3(0.8,0.85,1.)*(0.25+cov);
        gl_FragColor = vec4(col,1.);
      }`});this.dome=new Bt(new Li(2800,32,20),n),this.dome.renderOrder=-10,this.dome.frustumCulled=!1,t.add(this.dome),this.sun=new io(16777215,3),this.sun.castShadow=!0;let r=i.shadow;this.sun.shadow.mapSize.set(r,r);let a=this.sun.shadow.camera;a.left=-120,a.right=120,a.top=120,a.bottom=-120,a.near=10,a.far=700,this.sun.shadow.bias=-5e-4,this.sun.shadow.normalBias=.5,t.add(this.sun,this.sun.target),this.hemi=new Qa(16777215,3816e3,1),t.add(this.hemi),t.fog=new Da(12376306,.0016),this.pmrem=new Ws(e),this.envScene=new Xs,this.envDome=new Bt(new Li(50,24,16),n),this.envScene.add(this.envDome),this.wu={uTime:this.u.uTime,uZen:this.u.uZen,uHor:this.u.uHor,uSunDir:this.u.uSunDir,uSunCol:this.u.uSunCol,uFog:{value:new ft},uFogD:{value:.0016},uDeep:{value:new ft(731708)},uCity:{value:0}};let o=new ye({uniforms:this.wu,fog:!1,vertexShader:"varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",fragmentShader:`varying vec3 vW; uniform vec3 uZen,uHor,uSunDir,uSunCol,uFog,uDeep; uniform float uTime,uFogD,uCity; ${kf}
      void main(){ vec2 p = vW.xz; float t=uTime;
        float e=0.6; 
        float h0 = fbm(p*0.07+vec2(t*0.12,t*0.07)) + 0.5*fbm(p*0.21-vec2(t*0.2,0.));
        float hx = fbm((p+vec2(e,0.))*0.07+vec2(t*0.12,t*0.07)) + 0.5*fbm((p+vec2(e,0.))*0.21-vec2(t*0.2,0.));
        float hz = fbm((p+vec2(0.,e))*0.07+vec2(t*0.12,t*0.07)) + 0.5*fbm((p+vec2(0.,e))*0.21-vec2(t*0.2,0.));
        vec3 n = normalize(vec3((h0-hx)*2.2, 1., (h0-hz)*2.2));
        vec3 v = normalize(cameraPosition - vW);
        float fr = pow(1.-max(dot(n,v),0.),4.);
        vec3 r = reflect(-v,n); r.y = abs(r.y);
        vec3 skyc = mix(uHor, uZen, pow(clamp(r.y,0.,1.),0.55));
        vec3 col = mix(uDeep*(0.35+0.65*clamp(uSunCol.g,0.1,1.)), skyc, 0.18+0.82*fr);
        col += uSunCol*pow(max(dot(r,uSunDir),0.),260.)*5.;
        // glow of the city / candle pylons on the water near shore
        float dcity = max(abs(vW.x), abs(vW.z)) - 384.; col += vec3(1.0,0.72,0.4)*uCity*0.10*exp(-max(dcity,0.)*0.012)*(0.5+0.8*noise(p*vec2(0.9,0.12)+t*0.4));
        float d = length(cameraPosition - vW); float f = 1.-exp(-uFogD*uFogD*d*d*1.0);
        col = mix(col, uFog, clamp(f,0.,1.));
        gl_FragColor = vec4(col,1.);
      }`});this.water=new Bt(new Pi(9e3,9e3).rotateX(-Math.PI/2),o),this.water.position.y=-.9,t.add(this.water);let l=i.rain,h=new Float32Array(l*6),u=new Float32Array(l*2);for(let c=0;c<l;c++){let p=Math.random(),m=Math.random(),x=Math.random();h.set([p,m,x,p,m,x],c*6),u[c*2]=0,u[c*2+1]=1}let f=new xe;f.setAttribute("position",new Ee(h,3)),f.setAttribute("aEnd",new Ee(u,1)),this.ru={uTime:this.u.uTime,uCam:{value:new L},uAlpha:{value:0},uVel:{value:new L}},this.rainMesh=new Ba(f,new ye({uniforms:this.ru,transparent:!0,depthWrite:!1,blending:ci,fog:!1,vertexShader:`attribute float aEnd; uniform float uTime; uniform vec3 uCam, uVel; varying float vA;
        void main(){ vec3 box = vec3(46., 26., 46.); vec3 b = position; b.y = fract(b.y - uTime*(1.5+b.x*0.5)); b.x = fract(b.x + uTime*0.06);
          vec3 p = (fract(b + uCam/box) - 0.5)*box; vec3 w = uCam + vec3(-p.x, p.y, -p.z); w = uCam + (fract(b - uCam/box) - 0.5)*box;
          vec3 streak = vec3(0.12, 1.0, 0.0)*0.9 - uVel*0.022; w += streak*aEnd; vA = 1.-aEnd*0.7;
          gl_Position = projectionMatrix*viewMatrix*vec4(w,1.); }`,fragmentShader:"uniform float uAlpha; varying float vA; void main(){ gl_FragColor = vec4(vec3(0.75,0.82,0.95)*uAlpha*vA, 1.); }"})),this.rainMesh.frustumCulled=!1,this.rainMesh.visible=!1,t.add(this.rainMesh),this._a=new ft,this._b=new ft,this._gray=new ft}sample(t){t=(t%24+24)%24;let e=0;for(;e<xo.length-2&&xo[e+1].h<=t;)e++;let i=xo[e],n=xo[e+1],r=tt((t-i.h)/(n.h-i.h),0,1);return{a:i,b:n,t:r}}update(t,e,i,n,r,a){this.hour=e,this.cloud=ie(this.cloud,i.cloud,.25,t),this.rain=ie(this.rain,i.rain,.2,t);let{a:o,b:l,t:h}=this.sample(e),u=this.u,f=this.cloud,c=this.env,p=D=>this._a.copy(o[D]).lerp(l[D],h),m=ce(o.night,l.night,h),x=tt((e-5.8)/(19.2-5.8),0,1),g=e>5.8&&e<19.2,d,_;g?(d=Math.sin(x*Math.PI)*1.05+.03,_=ce(-1.75,1.75,x)):(d=.85,_=.9);let y=Math.cos(d);c.sunDir.set(-Math.sin(_)*y,Math.sin(d),Math.cos(_)*y*.9+.1).normalize(),u.uSunDir.value.copy(c.sunDir);let v=this._gray.setRGB(.42,.45,.5).multiplyScalar(ce(1,.14,m)*ce(1,.6,this.rain));u.uZen.value.copy(p("zen")).lerp(v,f*.85),u.uHor.value.copy(p("hor")).lerp(this._b.copy(v).multiplyScalar(1.25),f*.8),u.uSunCol.value.copy(p("sun")).multiplyScalar(g?1:.35),u.uCloudCol.value.copy(p("cloudCol")).multiplyScalar(ce(1,.5,this.rain)),u.uCloud.value=tt(.12+f*.95,0,1),u.uTime.value+=t,u.uStars.value=m*(1-f),c.thunder=!1,i.storm>.3&&(this.nextFlash-=t,this.nextFlash<=0&&(this.flash=1,this.nextFlash=4+Math.random()*10/i.storm,c.thunder=!0)),this.flash=Math.max(0,this.flash-t*(this.flash>.6?6:1.6));let w=this.flash>.6||this.flash>.25&&this.flash<.4?1:0;u.uFlash.value=w*1.5;let S=ce(o.sunI,l.sunI,h)*(1-f*.8);this.sun.color.copy(p("sun")),this.sun.intensity=S+w*3,this.hemi.color.copy(p("amb")).lerp(v,f*.5),this.hemi.groundColor.copy(this.hemi.color).multiplyScalar(.45),this.hemi.intensity=ce(o.ambI,l.ambI,h)*(1+f*.35)+w*2,c.fogColor.copy(u.uHor.value).lerp(u.uZen.value,.25).multiplyScalar(ce(1,.75,m)),this.scene.fog.color.copy(c.fogColor),this.scene.fog.density=ce(.0013,.0052,Math.max(this.rain,f*.35))+m*4e-4,this.wu.uFog.value.copy(c.fogColor),this.wu.uFogD.value=this.scene.fog.density,this.wu.uCity.value=m,c.night=tt(Math.max(m,this.rain*.55,f*.25),0,1),c.trueNight=m,c.rain=this.rain,c.cloud=f,c.wet=ie(c.wet,this.rain>.08?1:0,this.rain>.08?.25:.03,t),this.dome.position.copy(n.position),this.water.position.x=Math.round(n.position.x/50)*50*0;let A=this.sun.shadow,C=240/A.mapSize.x,b=Math.round(r.x/C)*C,M=Math.round(r.z/C)*C;this.sun.target.position.set(b,0,M),this.sun.position.set(b+c.sunDir.x*320,c.sunDir.y*320,M+c.sunDir.z*320),this.sun.target.updateMatrixWorld(),this.rainMesh.visible=this.rain>.02,this.ru.uAlpha.value=this.rain*.55,this.ru.uCam.value.copy(n.position),a&&this.ru.uVel.value.copy(a),this.envTimer-=t;let P=e.toFixed(1)+"|"+f.toFixed(1);this.envTimer<=0&&P!==this.lastEnvKey&&(this.envTimer=1.5,this.lastEnvKey=P,this.refreshEnv())}refreshEnv(){let t=this.envRT;this.envRT=this.pmrem.fromScene(this.envScene,0,1,100),this.scene.environment=this.envRT.texture,t&&t.dispose()}};var wn={sedan:{L:4.6,W:1.86,wr:.34,gc:.3,wheels:[-1.38,1.42],top:[[-2.3,.5],[-2.28,.92],[-1.5,.98],[.85,.96],[2.05,.8],[2.3,.62],[2.3,.42]],cab:{x0:-1.62,x1:.95,r0:.62,r1:.85,roof:1.44,belt:.95,w:1.62},max:42,acc:13,mass:1400,hp:135,wb:2.8},coupe:{L:4.4,W:1.92,wr:.35,gc:.24,wheels:[-1.3,1.36],top:[[-2.2,.46],[-2.18,.9],[-1.2,.9],[.6,.84],[1.9,.64],[2.2,.5],[2.2,.36]],cab:{x0:-1.75,x1:.75,r0:1.15,r1:.9,roof:1.2,belt:.86,w:1.6},spoiler:!0,max:60,acc:21,mass:1250,hp:120,grip:1.12,wb:2.66},hatch:{L:3.9,W:1.76,wr:.31,gc:.28,wheels:[-1.2,1.22],top:[[-1.95,.5],[-1.93,.95],[-1.6,1],[.8,.96],[1.75,.8],[1.95,.62],[1.95,.42]],cab:{x0:-1.9,x1:.9,r0:.3,r1:.8,roof:1.46,belt:.96,w:1.56},max:38,acc:12,mass:1100,hp:115,wb:2.42},suv:{L:4.9,W:2.02,wr:.4,gc:.38,wheels:[-1.5,1.5],top:[[-2.45,.62],[-2.43,1.1],[-1.9,1.14],[.9,1.12],[2.2,1],[2.45,.8],[2.45,.5]],cab:{x0:-2.4,x1:1,r0:.28,r1:.7,roof:1.78,belt:1.1,w:1.8},max:46,acc:15,mass:2100,hp:175,wb:3},van:{L:5.3,W:2.06,wr:.37,gc:.36,wheels:[-1.6,1.7],top:[[-2.65,.6],[-2.63,1.2],[1.75,1.2],[2.45,1],[2.65,.8],[2.65,.5]],cab:{x0:-2.63,x1:1.95,r0:.04,r1:.55,roof:2.2,belt:1.18,w:1.94,panel:!0},max:37,acc:10.5,mass:2400,hp:175,wb:3.3},truck:{L:6.6,W:2.4,wr:.46,gc:.5,wheels:[-2,2.2],top:[[-3.3,.8],[-3.3,1.2],[2.3,1.2],[3.1,1.15],[3.3,.9],[3.3,.6]],cab:{x0:1.35,x1:3.05,r0:.02,r1:.4,roof:2.5,belt:1.18,w:2.2},box:{x0:-3.25,x1:1.2,h:3.15},max:33,acc:9,mass:6e3,hp:320,wb:4.2}};wn.taxi={...wn.sedan,roofSign:!0,fixedColor:15906565};wn.police={...wn.sedan,lightbar:!0,twoTone:!0,max:55,acc:20,hp:170,mass:1600,grip:1.1};wn.cruiser={...wn.suv,lightbar:!0,twoTone:!0,max:52,acc:19,hp:240,mass:2400,grip:1.05};wn.armored={...wn.truck,fixedColor:3817800,max:31,acc:8.5,hp:520,mass:8e3};var Py=[12597547,2056104,15263976,1776929,9345702,3046747,14254635,6963104,15778841,8003371,4157327,12568012],ch={},hh=new Map,uh,fh,Wf,dh;var ph,mh,Hf,Sn={headMat:null,redBar:null,blueBar:null,beamMat:null};function Iy(){uh||(uh=new Ce({color:725272,roughness:.06,metalness:.95,envMapIntensity:1.8}),fh=new he({color:16774102,toneMapped:!1}),Sn.headMat=fh,Wf=new Ce({vertexColors:!0,roughness:.75,metalness:.3}),ph=new he({color:16719904,toneMapped:!1}),mh=new he({color:2121983,toneMapped:!1}),Sn.redBar=ph,Sn.blueBar=mh,Hf=po(),dh=new he({map:Hf,color:16773324,transparent:!0,opacity:0,blending:ci,depthWrite:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-3}),Sn.beamMat=dh)}function Vf(s){return hh.has(s)||hh.set(s,new Ka({color:s,vertexColors:!0,roughness:.34,metalness:.55,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.3})),hh.get(s)}function Ly(s,t,e,i){let n=new qs;n.moveTo(s[0][0],s[0][1]);for(let l=1;l<s.length;l++)n.lineTo(s[l][0],s[l][1]);let r=s[s.length-1][0],a=s[0][0],o=i+.08;n.lineTo(r-.06,t);for(let l of[e[1],e[0]])n.lineTo(l+o,t),n.lineTo(l+o,i),n.absarc(l,i,o,0,Math.PI,!1),n.lineTo(l-o,t);return n.lineTo(a+.06,t),n.closePath(),n}function Gf(s,t,e){let i=new Ya(s,{depth:t-e*2,bevelEnabled:!0,bevelThickness:e,bevelSize:e,bevelOffset:-e,bevelSegments:2,steps:1,curveSegments:6}),n=new Yt().makeTranslation(t/2-e,0,0).multiply(new Yt().makeRotationY(-Math.PI/2));return{g:i,m:n}}function Dy(s){if(ch[s])return ch[s];Iy();let t=wn[s],e=new ze,i=new ze,n=new ze,r=new ze,a=[new ze,new ze],o=[1,1,1],l=Tt(1447963),h=t.twoTone,u=h?Tt(1053724):o,f=h?Tt(15921906):o;{let{g:X,m:ct}=Gf(Ly(t.top,t.gc,t.wheels,t.wr),t.W,.07);e.geo(X,ct,u),X.dispose()}let c=t.cab,p=c.roof-c.belt;{let X=new qs;X.moveTo(c.x0,c.belt-.06),X.lineTo(c.x0+c.r0,c.roof),X.lineTo(c.x1-c.r1,c.roof),X.lineTo(c.x1,c.belt-.06),X.closePath();let{g:ct,m:dt}=Gf(X,c.w,.08);e.geo(ct,dt,f),ct.dispose()}let m=c.w/2+.012,x=c.belt+.07,g=c.roof-.1,d=X=>(X-c.belt)/p,_=X=>c.x0+c.r0*d(X)+.14,y=X=>c.x1-c.r1*d(X)-.14,v=(X,ct,dt,Ut)=>{i.quad([m,x,ct],[m,x,X],[m,g,dt],[m,g,Ut]),i.quad([-m,x,X],[-m,x,ct],[-m,g,Ut],[-m,g,dt])},w=(c.x0+c.x1)/2+(c.r0-c.r1)*.2;c.panel?v(c.x1-1.5,y(x),c.x1-1.5,y(g)):t.box?v(c.x0+.3,y(x),c.x0+.3,y(g)):(v(_(x),w-.06,_(g),w-.06),v(w+.06,y(x),w+.06,y(g)));let S=c.w/2-.12,A=.014;{let X=p,ct=c.r1,dt=Math.hypot(X,ct),Ut=X/dt*A,Zt=ct/dt*A,$=c.x1-c.r1*d(x)+Ut,it=c.x1-c.r1*d(g)+Ut;i.quad([-S,x+Zt,$],[S,x+Zt,$],[S,g+Zt,it],[-S,g+Zt,it])}if(!c.panel&&!t.box){let X=p,ct=c.r0,dt=Math.hypot(X,ct),Ut=X/dt*A,Zt=ct/dt*A,$=c.x0+c.r0*d(x)-Ut,it=c.x0+c.r0*d(g)-Ut;i.quad([S,x+Zt,$],[-S,x+Zt,$],[-S,g+Zt,it],[S,g+Zt,it])}let C=t.L/2,b=-t.L/2,M=t.top[t.top.length-2][1],P=t.top[1][1]-.14;for(let X of[-1,1])n.box(X*(t.W/2-.38),M-.02,C-.02,.44,.15,.12),r.box(X*(t.W/2-.36),P,b+0,.48,.13,.1),e.box(X*(t.W/2+.06),c.belt+.1,c.x1-.1,.16,.1,.16,{color:l});if(e.box(0,t.gc+.12,C-.02,t.W*.6,.2,.12,{color:l}),e.box(0,t.gc+.04,C+.02,t.W-.1,.16,.16,{color:l}),e.box(0,t.gc+.04,b-.02,t.W-.1,.16,.16,{color:l}),e.box(0,t.top[1][1]-.36,b-.01,.52,.13,.04,{color:Tt(15263968)}),t.spoiler){e.box(0,1.02,b+.22,t.W-.3,.05,.3,{color:l});for(let X of[-1,1])e.box(X*.6,.95,b+.24,.06,.14,.2,{color:l})}if(t.box){let X=t.box;e.box(0,(1+X.h)/2,(X.x0+X.x1)/2,t.W,X.h-1,X.x1-X.x0,{color:f}),e.box(0,1.9,(X.x0+X.x1)/2,t.W+.04,.12,X.x1-X.x0-.3,{color:l})}if(t.roofSign&&n.box(0,c.roof+.14,(c.x0+c.x1)/2+.1,.7,.2,.26),t.lightbar){let X=(c.x0+c.x1)/2+.15;e.box(0,c.roof+.05,X,1.2,.06,.3,{color:l}),a[0].box(-.32,c.roof+.14,X,.52,.13,.24),a[1].box(.32,c.roof+.14,X,.52,.13,.24)}let D=new ze,N=Tt(1184274),O=Tt(12172482),q=t.wr,G=(X,ct,dt)=>D.geo(new Ae(X,X,ct,18),oe(0,0,0,0,0,Math.PI/2),dt);G(q,.26,N),G(q*.62,.28,O);for(let X=0;X<5;X++)D.geo(new ii(.3,q*1.12,.07),oe(0,0,0,X/5*Math.PI,0,0),Tt(2763824));let st=D.build(),W={T:t,body:e.build(),glass:i.build(),head:n.build(),tail:r.build(),wheel:st,bar:t.lightbar?[a[0].build(),a[1].build()]:null};return ch[s]=W}var Uy=(()=>{let s=new Pi(1,1);return s.rotateX(-Math.PI/2),s})(),pi={nx:0,nz:0,pen:0},qi={x:0,z:0},Ny=1,rn=class{constructor(t,e,i){this.game=t,this.type=e,this.id=Ny++;let n=Dy(e),r=n.T;this.T=r,this.color=r.fixedColor??i??Gt(Py),this.x=0,this.z=0,this.y=0,this.vx=0,this.vz=0,this.vy=0,this.yaw=0,this.yawRate=0,this.steer=0,this.grounded=!0,this.prevG=0,this.air=0,this.slip=0,this.health=r.hp,this.engineOn=!0,this.in={throttle:0,brake:0,steer:0,hand:!1,boost:!1},this.mode="dyn",this.sleep=0,this.driver=!1,this.siren=!1,this.stuck=0,this.rev=0,this.pitch=0,this.roll=0,this.bob=0,this.bobV=0,this.spin=0,this.curb=0,this.lastVf=0,this.hitCd=0,this.smoke=0,this.r=r.W*.56,this.offs=[r.L*.31,0,-r.L*.31];let a=this.mesh=new ei,o=this.body=new ei;a.add(o);let l=new Bt(n.body,r.twoTone?Vf(16777215):Vf(this.color));l.castShadow=!0,l.receiveShadow=!0,o.add(l),o.add(new Bt(n.glass,uh)),o.add(new Bt(n.head,fh)),this.tailMat=new he({color:5572616,toneMapped:!1}),o.add(new Bt(n.tail,this.tailMat)),n.bar&&(o.add(new Bt(n.bar[0],ph)),o.add(new Bt(n.bar[1],mh))),this.wheels=[];for(let[u,f]of r.wheels.entries())for(let c of[-1,1]){let p=new Bt(n.wheel,Wf);p.position.set(c*(r.W/2-.16),r.wr,f),p.castShadow=!0,a.add(p),this.wheels.push({m:p,front:u===1})}let h=new Bt(Uy,dh);h.scale.set(9,1,16),h.position.set(0,.06,r.L/2+7),h.renderOrder=1,a.add(h),this.beam=h,t.scene.add(a)}get speed(){return Math.hypot(this.vx,this.vz)}get fwdSpeed(){return this.vx*Math.sin(this.yaw)+this.vz*Math.cos(this.yaw)}place(t,e,i,n=null){this.x=t,this.z=e,this.yaw=i,this.vx=this.vz=this.vy=0,this.yawRate=0,this.y=n??this.game.world.groundAt(t,e,2),this.prevG=this.y,this.grounded=!0,this.sync(0)}dispose(){this.game.scene.remove(this.mesh),this.tailMat.dispose(),this.dead=!0}damage(t){if(this.invuln)return;let e=this.health;this.health=Math.max(0,this.health-t),this.health<=0&&e>0&&(this.engineOn=!1,this.game.onCarWrecked(this))}physics(t){let e=this.game.world,i=this.T,n=this.in,r=Math.sin(this.yaw),a=Math.cos(this.yaw),o=r,l=a,h=-a,u=r,f=this.vx*o+this.vz*l,c=this.vx*h+this.vz*u,p=(i.grip||1)*this.game.gripMul;if(this.grounded){let S=i.max*(n.boost?1.28:1)*(this.health<i.hp*.25?.7:1);if(n.throttle>0&&this.engineOn){let N=1-Math.pow(tt(f/S,0,1),2.4);f+=i.acc*(n.boost?1.7:1)*n.throttle*N*t*Math.min(1,.55+p*.45),f<0&&(f+=16*t)}n.brake>0&&(f>.6?f=Math.max(0,f-34*n.brake*p*t):this.engineOn&&(f=Math.max(-i.max*.33,f-i.acc*.8*n.brake*t)));let A=n.throttle>0||n.brake>0?.06:.42;f-=f*A*t,this.engineOn||(f-=f*.8*t);let C=Math.abs(f),b=25*p,M=Math.min(.6,Math.atan(i.wb*b*1.1/Math.max(C*C,1)));this.steer=ie(this.steer,n.steer*M,n.steer===0?12:8,t);let P=-(f/i.wb)*Math.tan(this.steer);n.hand&&C>6&&(P*=1.5),this.yawRate=ie(this.yawRate,P,n.hand?4.5:10,t);let D=(n.hand?8:27)*p;c+=tt(-c,-D*t,D*t),this.slip=Math.atan2(Math.abs(c),Math.abs(f)+3),n.hand&&(f-=Gi(f)*Math.min(Math.abs(f),7*t)),f-=f*this.slip*.3*t}else this.yawRate*=1-.4*t,this.yawRate-=n.steer*.5*t,this.slip=0;this.vx=o*f+h*c,this.vz=l*f+u*c,this.accel=(f-this.lastVf)/t,this.lastVf=f,this.latA=f*this.yawRate,this.yaw+=this.yawRate*t;let m=this.x+this.vx*t,x=this.z+this.vz*t,g=Math.sin(this.yaw),d=Math.cos(this.yaw),_=0,y=0,v=0;for(let S of this.offs){qi.x=m+g*S,qi.z=x+d*S;let A=qi.x,C=qi.z,b=e.resolveCircle(qi,this.r,this.y,pi);if(!b&&S!==0&&e.rampBlocked(qi.x,qi.z,this.y)){let P=this.speed||1;pi.nx=-this.vx/P,pi.nz=-this.vz/P,qi.x=A-this.vx*t*1.2,qi.z=C-this.vz*t*1.2,b=pi}if(!b)continue;m+=qi.x-A,x+=qi.z-C;let M=this.vx*pi.nx+this.vz*pi.nz;if(M<0){this.vx-=1.22*M*pi.nx,this.vz-=1.22*M*pi.nz;let P=-pi.nz,D=pi.nx,N=this.vx*P+this.vz*D;this.vx-=P*N*.08,this.vz-=D*N*.08,this.yawRate+=tt(S*(d*pi.nx-g*pi.nz)*-M*.035,-2.5,2.5),-M>_&&(_=-M,y=pi.nx,v=pi.nz)}}_>1.5&&this.game.onCarImpact(this,_,m-y*this.r,x-v*this.r,null),this.x=m,this.z=x;let w=e.groundAt(this.x,this.z,this.y);if(this.vy-=26*t,this.y+=this.vy*t,this.y<=w+.001){let S=tt((w-this.prevG)/t,-40,26);if(w-this.prevG>this.speed*t*.9+.03&&(S=0),!this.grounded){let A=S-this.vy;A>5&&(this.bobV-=A*.5,this.game.onCarLand(this,A,this.air))}this.grounded=!0,this.y=w,this.vy=this.wasGrounded?S:Math.max(0,S),this.air=0}else this.grounded=this.y-w<.06,this.grounded||(this.air+=t);this.wasGrounded=this.grounded,this.prevG=w,this.y<-1.6&&!e.onLand(this.x,this.z)&&this.game.onCarSunk(this),this.hitCd-=t}driveTo(t,e,i,n,r={}){let a=this.in,o=t-this.x,l=e-this.z,h=Math.hypot(o,l),u=this.fwdSpeed,f=bn(this.yaw,Math.atan2(o,l));if(this.rev>0)return this.rev-=n,a.throttle=0,a.brake=1,a.steer=Gi(f)*1,a.hand=!1,h;a.steer=tt(-f*2.2,-1,1);let c=Math.abs(f)>.5?Math.max(9,i*(1-Math.min(1,Math.abs(f)/1.6)*.72)):i;if(a.throttle=u<c?1:0,a.brake=u>c+5?1:0,a.hand=Math.abs(f)>1&&u>14&&!!r.drift,a.boost=!1,r.avoid){let p=Math.sin(this.yaw),m=Math.cos(this.yaw),x=8+Math.abs(u)*.75,g=1e9,d=0,_=0;for(let y of this.game.cars){if(y===this||y===r.ignore||y.dead)continue;let v=y.x-this.x,w=y.z-this.z;if(Math.abs(v)>x+4||Math.abs(w)>x+4)continue;let S=v*p+w*m;if(S<1.5||S>x)continue;let A=w*p-v*m;Math.abs(A)>(this.T.W+y.T.L*.5+y.T.W*.5)*.5+.8||S<g&&(g=S,d=A,_=u-(y.vx*p+y.vz*m))}g<1e9&&(a.steer=tt(a.steer+(d>=0?-1:1)*tt(1.5-g/x,.35,1),-1,1),a.hand=!1,_>4&&g<3.5+_*.55&&(a.throttle=0,a.brake=.8))}return Math.abs(u)<1.2&&a.throttle?(this.stuck+=n,this.stuck>1.2&&(this.rev=1.1,this.stuck=0)):this.stuck=Math.max(0,this.stuck-n*2),h}sync(t){let e=this.T,i=this.mesh,n=this.game.world;if(t>0){let o=tt(-(this.accel||0)*.0035,-.07,.07),l=tt((this.latA||0)*.006,-.09,.09),h=0;if(this.grounded){let u=Math.sin(this.yaw),f=Math.cos(this.yaw),c=n.groundAt(this.x+u*1.4,this.z+f*1.4,this.y+.5),p=n.groundAt(this.x-u*1.4,this.z-f*1.4,this.y+.5);h=Math.atan2(p-c,2.8),Math.abs(c-p)>2.5&&(h=0)}else h=tt(-this.vy*.018,-.5,.5);this.pitch=ie(this.pitch,h+(this.grounded?o:0),this.grounded?12:3,t),this.roll=ie(this.roll,this.grounded?l:0,8,t),this.bobV+=(-this.bob*160-this.bobV*14)*t,this.bob=tt(this.bob+this.bobV*t,-.22,.2),this.curb=ie(this.curb,n.curbAt(this.x,this.z)&&this.y<.3?.16:0,18,t),this.spin+=this.fwdSpeed/e.wr*t}i.position.set(this.x,this.y+this.curb,this.z),i.rotation.set(0,this.yaw,0),this.body.position.y=this.bob,this.body.rotation.set(this.pitch,0,this.roll);for(let o of this.wheels)o.m.rotation.set(this.spin,o.front?-this.steer*1.1:0,0,"YXZ");let r=this.in.brake>0&&this.fwdSpeed>.5,a=this.game.env.night;this.tailMat.color.setRGB(1,.06,.04).multiplyScalar(r?3.2:.25+a*.9),this.beam.visible=a>.25&&this.engineOn&&this.mode!=="parked"}};function Xf(s,t,e){let i=s.x-t.x,n=s.z-t.z,r=(s.T.L+t.T.L)/2+1;if(i*i+n*n>r*r||Math.abs(s.y-t.y)>1.8)return 0;let a=Math.sin(s.yaw),o=Math.cos(s.yaw),l=Math.sin(t.yaw),h=Math.cos(t.yaw),u=0,f=s.mode==="ai",c=t.mode==="ai",p=s.T.mass,m=t.T.mass;f&&(p*=6),c&&(m*=6);for(let x of s.offs)for(let g of t.offs){let d=s.x+a*x,_=s.z+o*x,y=t.x+l*g,v=t.z+h*g,w=d-y,S=_-v,A=w*w+S*S,C=s.r+t.r;if(A>=C*C||A<1e-6)continue;let b=Math.sqrt(A);w/=b,S/=b;let M=C-b,P=m/(p+m),D=p/(p+m);f||(s.x+=w*M*(c?1:P),s.z+=S*M*(c?1:P)),c||(t.x-=w*M*(f?1:D),t.z-=S*M*(f?1:D));let N=(s.vx-t.vx)*w+(s.vz-t.vz)*S;if(N<0){let O=-1.25*N/(1/p+1/m);s.vx+=O/p*w,s.vz+=O/p*S,t.vx-=O/m*w,t.vz-=O/m*S,s.yawRate+=tt(x*(o*w-a*S)*(O/p)*.05,-2,2),t.yawRate-=tt(g*(h*w-l*S)*(O/m)*.05,-2,2),-N>u&&(u=-N)}}return u>0&&e.onCarsCollide(s,t,u),u}var qf=["sedan","sedan","sedan","hatch","hatch","suv","suv","van","taxi","taxi","coupe","truck"],mi=s=>tt(Math.round(s/He)+4,0,ue-1);function gh(s,t){let[e,i]=s.node,n=Math.sign(t[0]-e),r=Math.sign(t[1]-i),a=-r,o=n;s.pts=[[$t(e)+a*1.9+n*11,$t(i)+o*1.9+r*11],[$t(t[0])+a*1.9-n*11,$t(t[1])+o*1.9-r*11]],s.f=[n,r],s.prev=s.node,s.node=t}function xh(s,t){for(;s.pts.length;){let e=s.pts[0],i=t.x-e[0],n=t.z-e[1];if(i*i+n*n<49||i*s.f[0]+n*s.f[1]>0)s.pts.shift();else break}}var vo=class{constructor(t,e){this.game=t,this.cars=[],this.target=e;for(let i=0;i<e;i++)this.spawn(i<3?"police":Gt(qf))}setSeg(t){t.dx=Gi(t.na-t.a)*(t.na!==t.a?1:0),t.dz=Gi(t.nb-t.b)*(t.nb!==t.b?1:0);let e=lh[t.lane],i=-t.dz,n=t.dx;t.p0x=$t(t.a)+t.dx*10+i*e,t.p0z=$t(t.b)+t.dz*10+n*e,t.len=He-20,t.piece=0}chooseNext(t){let e=[];for(let[n,r]of[[1,0],[-1,0],[0,1],[0,-1]]){let a=t.na+n,o=t.nb+r;a<0||o<0||a>=ue||o>=ue||a===t.a&&o===t.b||(e.push([a,o]),n===t.dx&&r===t.dz&&e.push([a,o],[a,o]))}let i=Gt(e);t.ca=i[0],t.cb=i[1]}setTurn(t){let e=t.ca-t.na,i=t.cb-t.nb,n=lh[t.lane];if(t.q0x=t.p0x+t.dx*t.len,t.q0z=t.p0z+t.dz*t.len,t.q1x=$t(t.na)+e*10+-i*n,t.q1z=$t(t.nb)+i*10+e*n,e===t.dx&&i===t.dz)t.qcx=(t.q0x+t.q1x)/2,t.qcz=(t.q0z+t.q1z)/2;else{let r=(t.q1x-t.q0x)*t.dx+(t.q1z-t.q0z)*t.dz;t.qcx=t.q0x+t.dx*r,t.qcz=t.q0z+t.dz*r}t.len=(Math.hypot(t.qcx-t.q0x,t.qcz-t.q0z)+Math.hypot(t.q1x-t.qcx,t.q1z-t.qcz))*.9+.01,t.piece=1}attach(t,e,i,n,r,a,o){let l=t.ai={a:e,b:i,na:n,nb:r,lane:a,s:o,speed:0,want:nt(10,14.5),wait:0};this.setSeg(l),this.chooseNext(l),t.mode="ai",t.driver=!0,t.engineOn=!0,this.pose(t,0)}randomSeg(){let t=Math.floor(Math.random()*ue),e=Math.floor(Math.random()*ue),i=[[1,0],[-1,0],[0,1],[0,-1]].filter(([r,a])=>t+r>=0&&t+r<ue&&e+a>=0&&e+a<ue),n=Gt(i);return[t,e,t+n[0],e+n[1]]}spawn(t,e=null){let i=this.game,n,r,a,o,l=0;do n=this.randomSeg(),r=nt(4,He-26),a=$t(n[0])+(n[2]-n[0])*(10+r),o=$t(n[1])+(n[3]-n[1])*(10+r),l++;while(l<30&&(ne(a,o,i.focus.x,i.focus.z)<(i.started?12100:1600)||this.cars.some(h=>ne(h.x,h.z,a,o)<225)));return e||(e=new rn(i,t),this.cars.push(e),i.cars.push(e)),e.health=e.T.hp,e.vx=e.vz=e.vy=0,e.yawRate=0,e.y=0,e.smoke=0,this.attach(e,n[0],n[1],n[2],n[3],Math.random()<.5?0:1,r),e}pose(t,e){let i=t.ai,n,r,a;if(i.piece===0)n=i.p0x+i.dx*i.s,r=i.p0z+i.dz*i.s,a=Math.atan2(i.dx,i.dz);else{let o=tt(i.s/i.len,0,1),l=1-o;n=l*l*i.q0x+2*l*o*i.qcx+o*o*i.q1x,r=l*l*i.q0z+2*l*o*i.qcz+o*o*i.q1z,a=Math.atan2(2*l*(i.qcx-i.q0x)+2*o*(i.q1x-i.qcx),2*l*(i.qcz-i.q0z)+2*o*(i.q1z-i.qcz))}if(e>0){let o=bn(t.yaw,a);t.steer=ie(t.steer,tt(-o/e*.25,-.5,.5),8,e),t.yawRate=o/e,t.vx=(n-t.x)/e,t.vz=(r-t.z)/e,t.accel=0,t.latA=i.speed*t.yawRate}t.x=n,t.z=r,t.yaw=a,t.y=0,t.grounded=!0}knock(t){t.mode==="ai"&&(t.mode="dyn",t.in.throttle=0,t.in.brake=.4,t.in.steer=0,t.in.hand=!1,t.stall=0,t.wasAgent=!0)}release(t){let e=this.cars.indexOf(t);e>=0&&this.cars.splice(e,1),t.ai=null,t.wasAgent=!1}update(t){let e=this.game,i=e.world,n=e.cars,r=e.focus;for(;this.cars.length<this.target;)this.spawn(Gt(qf));for(let a of this.cars){if(a.mode==="dyn"){a.stall+=t,a.in.brake=.5,(a.stall>4&&ne(a.x,a.z,r.x,r.z)>9025||a.sunk)&&(a.sunk=!1,this.spawn(null,a));continue}if(a.mode!=="ai")continue;let o=a.ai,l=Math.sin(a.yaw),h=Math.cos(a.yaw),u=o.want*e.trafficSpeed;if(o.piece===0&&o.s>o.len-7&&o.s<o.len-.5){let c=i.signal(o.dz!==0?"ns":"ew");(c==="r"||c==="y"&&o.s<o.len-4)&&(u=0)}let f=5.5+o.speed*.9;for(let c of n){if(c===a||c.hidden)continue;let p=c.x-a.x,m=c.z-a.z;if(Math.abs(p)>24||Math.abs(m)>24)continue;let x=p*l+m*h,g=Math.abs(-p*h+m*l);x>0&&x<f+c.T.L/2&&g<2.1&&(u=Math.min(u,x<7?0:Math.max(0,c.fwdSpeed*.9)))}if(e.player.onFoot){let c=e.player.x-a.x,p=e.player.z-a.z,m=c*l+p*h,x=Math.abs(-c*h+p*l);m>0&&m<f+2&&x<1.8&&(u=0)}u<.5&&o.speed<.5?(o.wait+=t,o.wait>9&&o.piece===1&&(u=6)):o.wait=0,o.speed=u>o.speed?Math.min(u,o.speed+5*t):Math.max(u,o.speed-16*t),a.in.brake=u<o.speed-.5||o.speed<.3?1:0,o.s+=o.speed*t,o.s>=o.len&&(o.s-=o.len,o.piece===0?this.setTurn(o):(o.a=o.na,o.b=o.nb,o.na=o.ca,o.nb=o.cb,this.setSeg(o),this.chooseNext(o))),this.pose(a,t)}}},_o=class{constructor(t){this.game=t,this.units=[],this.flash=0}spawnUnit(t){let e=this.game,i=e.focus,n=e.traffic,r=null,a=4e4;for(let f of n.cars)if(f.type==="police"&&f.mode==="ai"){let c=ne(f.x,f.z,i.x,i.z);c<a&&(a=c,r=f)}if(r){n.release(r),r.mode="chase",r.unit={wp:null,t:0},this.units.push(r);return}let o=t>=3&&Math.random()<.5?"cruiser":"police",l=[];for(let f=0;f<ue;f++)for(let c=0;c<ue;c++){let p=$t(f),m=$t(c),x=Math.hypot(p-i.x,m-i.z);x>100&&x<210&&l.push([p,m,e.world.rayClear(p,m,i.x,i.z)<1?0:1])}l.sort((f,c)=>f[2]-c[2]+(Math.random()-.5)*.8);let h=l[0]||[$t(4),$t(4)],u=new rn(e,o);u.place(h[0],h[1],Math.atan2(i.x-h[0],i.z-h[1])),u.mode="chase",u.driver=!0,u.unit={wp:null,t:0},e.cars.push(u),this.units.push(u)}report(t,e){this.lx=t,this.lz=e}retire(t){t.mode="retire",t.unit.t=0}update(t,e,i){let n=this.game,r=n.world,a=n.focus,o=n.focusVel,l=e===0?0:e+(e>=3?1:0)+(i.bear>.65&&e>=2?1:0),h=this.units.filter(f=>f.mode==="chase");if(h.length<l)this.spawnT=(this.spawnT||0)-t,this.spawnT<=0&&(this.spawnUnit(e),this.spawnT=1.2);else if(h.length>l){let f=h[0];for(let c of h)ne(c.x,c.z,a.x,a.z)>ne(f.x,f.z,a.x,a.z)&&(f=c);this.retire(f)}this.seen||this.lx===void 0?(this.lx=a.x+o.x*1.5,this.lz=a.z+o.z*1.5,this.unseenT=0):this.unseenT+=t,this.flash+=t,this.seen=!1,this.close=null;let u=1e9;for(let f=this.units.length-1;f>=0;f--){let c=this.units[f],p=Math.hypot(c.x-a.x,c.z-a.z);if(c.sunk||c.health<=0||c.mode==="retire"&&(p>110||c.unit.t>14)||c.mode==="chase"&&p>330){c.health<=0&&!c.sunk&&p<120?(c.mode="dyn",c.in.throttle=0,c.in.brake=1,c.driver=!1,n.wrecks.push(c)):(c.dispose(),n.cars.splice(n.cars.indexOf(c),1)),this.units.splice(f,1);continue}if(c.unit.t+=t,c.mode==="retire"){c.driveTo(c.x+(c.x-a.x),c.z+(c.z-a.z),13,t),c.physics(t);continue}let m=p<90&&r.rayClear(c.x,c.z,a.x,a.z)>=1;m&&p<70&&(this.seen=!0),p<18&&(this.seen=!0),p<u&&(u=p,this.close=c);let x,g;if(m||p<16){let y=tt(p/45,.1,.9);x=a.x+o.x*y,g=a.z+o.z*y,c.unit.nav=null}else{let y=this.unseenT<2?a.x:this.lx,v=this.unseenT<2?a.z:this.lz,w=c.unit.nav;if((!w||Math.hypot((w.pts[0]||[c.x])[0]-c.x,(w.pts[0]||[0,c.z])[1]-c.z)>120)&&(w=c.unit.nav={node:[mi(c.x),mi(c.z)],prev:null,pts:[],f:[0,0]}),xh(w,c),!w.pts.length){let[S,A]=w.node,C=mi(y)-S,b=mi(v)-A,M=null;if(C===0&&b===0){if(this.unseenT>=2){let P=[[1,0],[-1,0],[0,1],[0,-1]].map(([D,N])=>[S+D,A+N]).filter(([D,N])=>D>=0&&N>=0&&D<ue&&N<ue&&!(w.prev&&w.prev[0]===D&&w.prev[1]===N));M=P[Math.floor(Math.random()*P.length)]}}else Math.abs(C)>=Math.abs(b)?M=[S+Gi(C),A]:M=[S,A+Gi(b)];M&&gh(w,M)}w.pts.length?(x=w.pts[0][0],g=w.pts[0][1]):(x=y,g=v)}let d=n.player.car,_=Math.min(c.T.max*1.06,(d?d.T.max:24)*tt(.9+e*.035+i.bear*.13-i.bull*.07,.84,1.16))*(p>60?1.08:1);c.driveTo(x,g,p<10&&n.focusSpeed<4?4:p<32?Math.min(_,n.focusSpeed+5+e*1.6):_,t,{drift:!0,avoid:!0,ignore:n.player.car}),p<9&&n.focusSpeed<3&&(c.in.throttle=0,c.in.brake=1),c.physics(t)}this.closeDist=u}clear(){for(let t of this.units)t.mode==="chase"&&this.retire(t)}},Yf=["sedan","sedan","hatch","hatch","suv","coupe","coupe","van","sedan","suv"],Fy=(s,t,e,i)=>{let n=s*73856093^t*19349663^e*83492791^i*2654435761;return n=Math.imul(n^n>>>13,1274126177),((n^n>>>16)>>>0)/4294967296},Mo=class{constructor(t,e){this.game=t,this.max=e,this.active=new Map,this.used=new Set,this.t=0,this.fill(!0)}fill(t){let e=this.game,i=e.focus,n=[],r=mi(i.x),a=mi(i.z);for(let o=0;o<2;o++)for(let l=Math.max(0,r-2);l<=Math.min(ue-1,r+2);l++)for(let h=Math.max(0,a-2);h<=Math.min(ue-1,a+2);h++)if(!(o===0?l>=ue-1:h>=ue-1))for(let u=-1;u<=1;u+=2)for(let f=0;f<8;f++){let c=((o*9+l)*9+h)*16+(u>0?8:0)+f;if(this.active.has(c)||this.used.has(c))continue;let p=Fy(o+1,l+3,h+7,(u+2)*8+f);if(p>.34)continue;let m=21+f*6.6,x=o===0?$t(l)+m:$t(l)+u*7.2,g=o===0?$t(h)+u*7.2:$t(h)+m,d=ne(x,g,i.x,i.z);d>22500||!t&&d<3844||n.push([d,c,x,g,o===0?u>0?Math.PI/2:-Math.PI/2:u<0?0:Math.PI,p])}n.sort((o,l)=>o[0]-l[0]);for(let[,o,l,h,u,f]of n){if(this.active.size>=this.max)break;let c=new rn(e,Yf[Math.floor(f*2941)%Yf.length]);c.place(l,h,u),c.mode="parked",c.bay=o,e.cars.push(c),this.active.set(o,c)}}update(t){if(this.t-=t,this.t>0)return;this.t=.6;let e=this.game,i=e.focus;for(let[n,r]of this.active){if(r.dead){this.active.delete(n),this.used.add(n);continue}if(r.mode!=="parked"){this.active.delete(n),this.used.add(n),r!==e.player.car&&!e.wrecks.includes(r)&&e.wrecks.push(r);continue}ne(r.x,r.z,i.x,i.z)>31684&&(this.active.delete(n),e.removeCar(r))}this.fill(!1)}};function Zf(s,t=!1){let e=s[0].index!==null,i=new Set(Object.keys(s[0].attributes)),n=new Set(Object.keys(s[0].morphAttributes)),r={},a={},o=s[0].morphTargetsRelative,l=new xe,h=0;for(let u=0;u<s.length;++u){let f=s[u],c=0;if(e!==(f.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in f.attributes){if(!i.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(f.attributes[p]),c++}if(c!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(o!==f.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in f.morphAttributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;a[p]===void 0&&(a[p]=[]),a[p].push(f.morphAttributes[p])}if(t){let p;if(e)p=f.index.count;else if(f.attributes.position!==void 0)p=f.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;l.addGroup(h,p,u),h+=p}}if(e){let u=0,f=[];for(let c=0;c<s.length;++c){let p=s[c].index;for(let m=0;m<p.count;++m)f.push(p.getX(m)+u);u+=s[c].attributes.position.count}l.setIndex(f)}for(let u in r){let f=$f(r[u]);if(!f)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;l.setAttribute(u,f)}for(let u in a){let f=a[u][0].length;if(f===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[u]=[];for(let c=0;c<f;++c){let p=[];for(let x=0;x<a[u].length;++x)p.push(a[u][x][c]);let m=$f(p);if(!m)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;l.morphAttributes[u].push(m)}}return l}function $f(s){let t,e,i,n=-1,r=0;for(let h=0;h<s.length;++h){let u=s[h];if(t===void 0&&(t=u.array.constructor),t!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=u.itemSize),e!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=u.normalized),i!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(n===-1&&(n=u.gpuType),n!==u.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=u.count*e}let a=new t(r),o=new Ee(a,e,i),l=0;for(let h=0;h<s.length;++h){let u=s[h];if(u.isInterleavedBufferAttribute){let f=l/e;for(let c=0,p=u.count;c<p;c++)for(let m=0;m<e;m++){let x=u.getComponent(c,m);o.setComponent(c+f,m,x)}}else a.set(u.array,l);l+=u.count*e}return n!==void 0&&(o.gpuType=n),o}var $i=0,Re=1,_e=2,We=3,Ye=4,Ue=5,De=6,Di=7,Yi=8,Ui=9,an=10,vh=11,zy=[-1,0,1,1,3,1,5,0,7,0,9],Oy=new Ce({vertexColors:!0,roughness:.8,metalness:0}),By=[15845283,14724230,13209443,11039050,8015666,5913126,15782068],ky=[1775122,2759956,4862494,7031338,13218442,10132122,9056028,15261904],Jf=[12597547,3043253,15921906,2238513,3968346,14853419,8081315,14248842,4871520,2795424,15764028],Hy=[2303790,3885675,5591114,1776929,7035461,3096149,8025190],Vy=[2042436,2829619,3817290,4866102,1382171,5923440],Gy=[14248842,3043253,14853419,8081315,1776929,12597547,3968346,15921906],Qs=new ft;function Qt(s,t,e,i){let n=t.index?t.toNonIndexed():t;n.deleteAttribute("uv"),t!==n&&t.dispose();let r=n.attributes.position.count,a=new Float32Array(r*3),o=new Uint16Array(r*4),l=new Float32Array(r*4);Qs.setHex(i);for(let h=0;h<r;h++)a[h*3]=Qs.r,a[h*3+1]=Qs.g,a[h*3+2]=Qs.b,o[h*4]=e,l[h*4]=1;n.setAttribute("color",new Ee(a,3)),n.setAttribute("skinIndex",new Bn(o,4)),n.setAttribute("skinWeight",new jt(l,4)),s.push(n)}var gi=(s,t,e,i,n=0,r=0,a=1,o=1,l=8)=>{let h=new Ae(s,t,e-i,l,1);return h.scale(a,1,o),h.translate(n,(e+i)/2,r),h},si=(s,t,e,i,n,r)=>{let a=new ii(s,t,e);return a.translate(i,n,r),a},Tn=(s,t,e,i,n=1,r=1,a=1,o=8,l=6,h=0,u=Math.PI)=>{let f=new Li(s,o,l,0,wi,h,u);return f.scale(n,r,a),f.translate(t,e,i),f},yh=(s,t)=>(Qs.setHex(s).multiplyScalar(t),Qs.getHex()),Kf={fin:["suit","suit","suit","coat","dress","casual"],exchange:["suit","suit","coat","dress"],tower:["suit","suit","coat","dress"],mid:["casual","casual","hoodie","dress","suit","coat","jogger"],old:["casual","hoodie","hoodie","dress","coat","casual"],park:["jogger","jogger","casual","dress","hoodie"],campus:["hoodie","casual","casual","jogger"],docks:["worker","worker","hoodie"]};function Nr(s={}){let t=s.kind||"casual",e=[],i=s.build??nt(.9,1.13),n=s.skin??Gt(By),r=s.hair??Gt(ky),a=s.shirt??Gt(Jf),o=s.pants??Gt(Hy),l=Gt([15921906,2763310,7029800,1381914]),h=Math.random()<.5,u=!1,f=null,c=s.cap?"cap":Gt(["short","short","short","long","bun","bald","cap","beanie"]),p=s.cap??Gt(Jf);t==="suit"?(a=Gt(Vy),o=a,l=1184276,h=!0,c=Gt(["short","short","short","long","bun","bald"])):t==="hoodie"?(a=Gt([4871520,8003371,3033658,2238513,14254635,4157327,9080726]),h=!0):t==="dress"?(a=Gt(Gy),u=!0,f=a,c=Gt(["long","long","bun","short"]),h=Math.random()<.4):t==="worker"?(a=16742938,o=3885675,l=4864554,h=!0,c="hardhat"):t==="jogger"?(a=Gt([16731501,3531007,13041469,16752412,15921906]),o=Gt([1776929,3043253,5591114]),l=Gt([15921906,16731501,13041469]),h=!1,u=!0,f=o,c=Gt(["short","bun","cap","long"])):t==="coat"&&(a=Gt([12098418,2829619,5914166,6975322,8007482]),h=!0,l=1710621),s.long&&(h=!0);let m=.205*i+.036,x=u?n:o,g=h?a:n,d=t==="dress"?n:o,_=[[0,.95,0],[0,1.07,0],[0,1.53,0],[m,1.43,0],[m,1.15,0],[-m,1.43,0],[-m,1.15,0],[.092,.93,0],[.092,.5,0],[-.092,.93,0],[-.092,.5,0]];for(let[C,b,M]of[[1,Di,Yi],[-1,Ui,an]]){let P=.092*C;Qt(e,gi(.086*(.6+.4*i),.064,.96,.5,P),b,d),Qt(e,Tn(.064,P,.5,0),M,x),Qt(e,gi(.06,.045,.5,.09,P),M,x),Qt(e,si(.1,.09,.25,P,.045,.045),M,l)}Qt(e,gi(.158*i,.15*i,1.09,.88,0,0,1,.68,10),$i,f??o),Qt(e,gi(.205*i,.158*i,1.47,1.07,0,0,1,.64,10),Re,a),Qt(e,Tn(.205*i,0,1.47,0,1,.2,.64,10,4),Re,a),Qt(e,gi(.046,.052,1.58,1.46),Re,n);for(let[C,b,M]of[[1,We,Ye],[-1,Ue,De]]){let P=m*C,D=t==="dress"&&!h||t==="jogger"?n:a;Qt(e,Tn(.067,P,1.43,0),b,t==="jogger"?n:a),Qt(e,gi(.058,.048,1.43,1.15,P),b,D),Qt(e,Tn(.048,P,1.15,0),M,g),Qt(e,gi(.046,.037,1.15,.9,P),M,g),Qt(e,Tn(.046,P,.865,0,.75,1.15,1),M,n)}Qt(e,Tn(.118,0,1.672,.004,.94,1.12,1,12,9),_e,n),Qt(e,si(.024,.03,.014,.045,1.686,.108),_e,1446671),Qt(e,si(.024,.03,.014,-.045,1.686,.108),_e,1446671),Qt(e,si(.024,.042,.03,0,1.652,.116),_e,yh(n,.86)),Qt(e,si(.046,.01,.012,0,1.612,.106),_e,yh(n,.5));let y=(C,b,M=1.7,P=-.014,D=1.08)=>Qt(e,Tn(C,0,M,P,.98,D,1.03,12,5,0,Math.PI*.52),_e,b);c==="short"?y(.127,r):c==="long"?(y(.129,r),Qt(e,si(.215,.25,.075,0,1.6,-.088),_e,r)):c==="bun"?(y(.127,r),Qt(e,Tn(.052,0,1.815,-.07),_e,r)):c==="cap"?(y(.129,p,1.705,-.005,.95),Qt(e,si(.19,.018,.12,0,1.722,.15),_e,p)):c==="beanie"?y(.134,p,1.7,-.008,1.2):c==="hardhat"&&(y(.137,15778841,1.71,0,1),Qt(e,gi(.165,.165,1.728,1.712,0,.012,1,1.05,12),_e,15778841)),t==="suit"?(Qt(e,gi(.166*i,.162*i,1.1,.84,0,0,1,.7,10),$i,a),Qt(e,si(.1,.3,.02,0,1.31,.125*i),Re,16053488),Qt(e,si(.034,.27,.02,0,1.3,.134*i),Re,Gt([11545130,2056104,13934615,3046747,6963104])),Math.random()<.45&&Qt(e,si(.06,.26,.36,-m,.72,.02),De,Gt([3811868,1382171,7029800]))):t==="dress"?Qt(e,gi(.16*i,.27,1.06,.5,0,0,1,.82,10),$i,a):t==="coat"?(Qt(e,gi(.17*i,.21,1.1,.56,0,0,1,.72,10),$i,a),Qt(e,gi(.075,.075,1.54,1.45,0,0,1,1,8),Re,Gt([12597547,15921906,3043253,14853419]))):t==="hoodie"?(Qt(e,Tn(.105,0,1.49,-.095,1.2,.8,.8),Re,a),Qt(e,si(.2,.09,.03,0,1.17,.11*i),Re,yh(a,.8))):t==="worker"?(Qt(e,gi(.21*i,.165*i,1.42,1.09,0,0,1,.66,10),Re,16769357),Qt(e,si(.42*i,.035,.28,0,1.2,0),Re,13685976),Qt(e,si(.42*i,.035,.28,0,1.33,0),Re,13685976)):t==="jogger"&&Qt(e,gi(.16*i,.165*i,1,.74,0,0,1,.74,10),$i,o),(s.bag||t!=="suit"&&t!=="worker"&&Math.random()<.22)&&Qt(e,si(.27,.34,.13,0,1.27,-.19*i),Re,s.bag??Gt([2830134,8003371,4157327,7035461])),Qt(e,si(.04,.085,.012,-m+.02,.86,.045),De,789776);let v=Zf(e);for(let C of e)C.dispose();v.boundingSphere=new Mi(new L(0,.9,0),1.9);let w=[];for(let C=0;C<vh;C++){let b=new Sr,M=zy[C];w.push(b),M>=0?(w[M].add(b),b.position.set(_[C][0]-_[M][0],_[C][1]-_[M][1],_[C][2]-_[M][2])):b.position.set(_[C][0],_[C][1],_[C][2])}let S=new Ua(v,Oy);S.add(w[0]),S.bind(new Fa(w)),S.castShadow=!0;let A=new ei;return A.add(S),A.scale.setScalar(s.scale??nt(.93,1.07)),{grp:A,mesh:S,bones:w,tg:new Float32Array(vh*3),ty:0,phase:Math.random()*6,clock:Math.random()*10,kind:t,dispose(){v.dispose(),S.skeleton.dispose()}}}var k=(s,t,e=0,i=0,n=0)=>{let r=s.tg,a=t*3;r[a]=e,r[a+1]=i,r[a+2]=n};function Fr(s,t,e=14){let i=t<=0?1:1-Math.exp(-e*t),n=s.tg,r=s.bones;for(let a=0;a<vh;a++){let o=r[a].rotation,l=a*3;o.set(o.x+(n[l]-o.x)*i,o.y+(n[l+1]-o.y)*i,o.z+(n[l+2]-o.z)*i)}r[0].position.y+=(.95+s.ty-r[0].position.y)*i}function Ur(s,t,e,i=0){let n=tt((e-2.4)/3.4,0,1),r=tt(e/1.2,0,1);s.phase+=t*(e<.1?0:3.3+e*1.2);let a=Math.sin(s.phase),o=Math.cos(s.phase),l=ce(.5,1,n)*r,h=ce(.8,1.8,n)*r;k(s,Di,-a*l-n*.12,0,.02),k(s,Ui,a*l-n*.12,0,-.02),k(s,Yi,.05+Math.max(0,o)*h+n*.2),k(s,an,.05+Math.max(0,-o)*h+n*.2);let u=l*ce(.7,.95,n)*(1+i*.5),f=ce(.18,1.5,n);k(s,We,a*u,0,.07+i*.25),k(s,Ue,-a*u,0,-.07-i*.25),k(s,Ye,-(f+Math.max(0,-a)*.35*r)),k(s,De,-(f+Math.max(0,a)*.35*r)),k(s,Re,.03+n*.22-i*.12,-a*.14*r*(1+i),0),k(s,_e,-n*.14-i*.1,a*.06*r,0),k(s,$i,0,a*.07*r,a*.04*i),s.ty=Math.abs(o)*.035*r*(1+n)-n*.035-.012*r}var $e={idle(s,t){s.tg.fill(0),k(s,Re,Math.sin(t*1.7)*.015),k(s,We,.02,0,.08),k(s,Ye,-.14),k(s,Ue,.02,0,-.08),k(s,De,-.14),k(s,Di,0,0,.03),k(s,Ui,0,0,-.03),k(s,_e,0,Math.sin(t*.45)*.2,0),s.ty=0},phone(s,t){$e.idle(s,t),k(s,Ue,-.55,0,-.3),k(s,De,-2.25),k(s,_e,0,.1,.12),k(s,$i,0,0,Math.sin(t*.6)*.03)},text(s,t){$e.idle(s,t),k(s,Ue,-.4,0,.1),k(s,De,-1.35),k(s,_e,.42,-.1,0)},chat(s,t){$e.idle(s,t),k(s,Ue,-.35+Math.sin(t*3.1)*.18,0,-.2),k(s,De,-1.25+Math.sin(t*4.3)*.35),k(s,_e,Math.sin(t*2.6)*.07,0,0),k(s,We,-.1,0,.1),k(s,Ye,-.5+Math.sin(t*2.2)*.2)},flail(s){let t=s.phase;k(s,We,-2.75+Math.sin(t*1.7)*.4,0,.4+Math.sin(t*1.1)*.35),k(s,Ye,-.4+Math.sin(t*2.3)*.35),k(s,Ue,-2.75+Math.sin(t*1.7+2)*.4,0,-.4-Math.sin(t*1.3)*.35),k(s,De,-.4+Math.sin(t*2.1+1)*.35),k(s,_e,-.32,Math.sin(t*.9)*.3,0)},clutch(s){k(s,We,-2.35,0,-.5),k(s,Ye,-2.15),k(s,Ue,-2.35,0,.5),k(s,De,-2.15),k(s,_e,.22,Math.sin(s.phase*.8)*.35,0)},cower(s,t){s.tg.fill(0),k(s,Di,-1.5,0,.12),k(s,Ui,-1.5,0,-.12),k(s,Yi,2.1),k(s,an,2.1),k(s,Re,.62,0,Math.sin(t*38)*.03),k(s,We,-2.45,0,-.5),k(s,Ye,-1.9),k(s,Ue,-2.45,0,.5),k(s,De,-1.9),k(s,_e,.4),s.ty=-.49},kneel(s,t){if(s.tg.fill(0),k(s,Di,-.12,0,.1),k(s,Ui,-.12,0,-.1),k(s,Yi,1.62),k(s,an,1.62),s.ty=-.44,t%4.4<2.4){let e=Math.sin(t*11)*.06;k(s,We,-2.85+e,0,.5),k(s,Ue,-2.85-e,0,-.5),k(s,Ye,-.2),k(s,De,-.2),k(s,_e,-.6),k(s,Re,-.18)}else{let e=Math.sin(t*9)*.05;k(s,We,-1.15,0,-.35),k(s,Ue,-1.15,0,.35),k(s,Ye,-2.3),k(s,De,-2.3),k(s,_e,.5+e),k(s,Re,.5+e)}},dance(s,t){s.tg.fill(0);let e=Math.sin(t*7.4),i=Math.sin(t*3.7);s.ty=Math.abs(e)*.07-.05,k(s,$i,0,i*.4,e*.08),k(s,Re,0,-i*.3,i*.14),k(s,_e,-.1,i*.25,-i*.1),k(s,Di,-.3+e*.25,0,.12),k(s,Ui,-.3-e*.25,0,-.12),k(s,Yi,.55-e*.3),k(s,an,.55+e*.3),k(s,We,-2.2+e*.65,0,.35),k(s,Ye,-.95-e*.3),k(s,Ue,-2.2-e*.65,0,-.35),k(s,De,-.95+e*.3)},cheer(s,t){s.tg.fill(0);let e=t%.72/.72,i=Math.sin(Math.PI*e),n=Math.sin(t*16)*.12;s.ty=i*.34-.07*(1-i),k(s,We,-2.9+n,0,.42),k(s,Ue,-2.9-n,0,-.42),k(s,Ye,-.12),k(s,De,-.12),k(s,_e,-.3),k(s,Re,-.1),k(s,Di,-.25*i-.25*(1-i),0,.06),k(s,Ui,-.25*i-.25*(1-i),0,-.06),k(s,Yi,.7*i+.5*(1-i)),k(s,an,.7*i+.5*(1-i))},toss(s,t){$e.idle(s,t);let e=t%1.3/1.3,i=e<.35?e/.35:Math.max(0,1-(e-.35)/.5);k(s,We,-.5-i*2.3,0,.3),k(s,Ue,-.5-i*2.3,0,-.3),k(s,Ye,-1.2+i*1),k(s,De,-1.2+i*1),k(s,_e,-i*.4),s.ty=i*.05},punch(s,t,e){$e.guard(s,0);let i=e?Ue:We,n=e?De:Ye,r=e?1:-1;t<.28?(k(s,i,.55,0,-r*.3),k(s,n,-2.1),k(s,Re,.05,-r*.3,0)):t<.62&&(k(s,i,-1.52,0,r*.12),k(s,n,-.12),k(s,Re,.18,r*.55,0),k(s,$i,0,r*.2,0))},guard(s,t){s.tg.fill(0),k(s,We,-.8,0,-.15),k(s,Ye,-1.9),k(s,Ue,-.75,0,.15),k(s,De,-1.85),k(s,Di,-.24,0,.05),k(s,Ui,.16,0,-.05),k(s,Yi,.22),k(s,an,.25),k(s,Re,.08,.22,0),k(s,_e,0,-.18,0),s.ty=-.05+Math.sin(t*6.5)*.015},stagger(s,t){s.tg.fill(0),k(s,Re,-.5,0,Math.sin(t*20)*.1),k(s,_e,-.35),k(s,We,.35,0,.95),k(s,Ue,.35,0,-.95),k(s,Ye,-.5),k(s,De,-.5),k(s,Di,.3),k(s,Ui,-.25),k(s,Yi,.3),k(s,an,.2),s.ty=-.04},down(s,t){s.tg.fill(0),k(s,$i,-1.5,0,0),k(s,We,0,0,1.25),k(s,Ue,0,0,-1.25),k(s,Ye,-.3),k(s,De,-.3),k(s,Di,.12,0,.22),k(s,Ui,.12,0,-.22),k(s,Yi,.3),k(s,an,.15),k(s,_e,.1,Math.sin(t*3)*.3,0),s.ty=-.8},dive(s){s.tg.fill(0),k(s,$i,1.38),k(s,We,-2.7,0,.2),k(s,Ue,-2.7,0,-.2),k(s,Di,.1),k(s,Ui,.2),k(s,Yi,.3),s.ty=-.5},air(s){s.tg.fill(0),k(s,Di,-.6),k(s,Ui,.15),k(s,Yi,.9),k(s,an,.5),k(s,We,-.7,0,.6),k(s,Ue,-.3,0,-.6),k(s,Ye,-.6),k(s,De,-.6),k(s,Re,.1),s.ty=0},fist(s,t){$e.idle(s,t),k(s,Ue,-2.45,0,-.2),k(s,De,-1+Math.sin(t*14)*.4),k(s,Re,.12,.15,0),k(s,_e,-.1)}};function Qf(s,t,e){e>.15?Ur(s,t,e):(s.clock+=t,$e.idle(s,s.clock)),Fr(s,t,16)}var jf={panic:["SELL! SELL!","IT'S CRASHING!","{S} IS FALLING!","GET OUT WHILE YOU CAN!","MY SAVINGS!","I BOUGHT THE TOP!","AAAAAH!","RED CANDLES!","I'M RUINED!","NOT AGAIN!","WHO IS SELLING?!","EVERYBODY OUT!"],party:["{S} IS UP!","GREEN CANDLES!","WE'RE RICH!","NEW HIGH!","DRINKS ON ME!","BUY! BUY! BUY!","I KNEW IT!","BEST DAY EVER!","UP ONLY!","NEVER SELLING!"],calm:["Quiet tape today.","{S} has barely moved.","Nice day.","Lunch?"],hit:["OW!","WHAT WAS THAT FOR?","HELP!","HEY!"],fight:["YOU WANT SOME?","COME HERE!","RIGHT. THAT IS IT."],bump:["WATCH IT!","HEY!","EXCUSE YOU."],jack:["HEY! MY CAR!","THAT'S MINE!","COME BACK!"],car:["WHOA!","LEARN TO DRIVE!","ARE YOU BLIND?"],ko:["...","ugh"]};function Wy(s,t){let e=s.tape.state,i=s.tape.symbol,n=e.dayPct>=0,r=Math.abs(e.dayPct).toFixed(1),a=e.bars&&e.bars[e.bi],o=a?(e.price/a.o-1)*100:0;if(t.mood==="panic")return Gt([`CAN'T TALK. ${i} JUST DROPPED ${Math.abs(o).toFixed(2)}%.`,`${i} IS FALLING AND YOU WANT TO CHAT?`,"RED CANDLE. EVERYONE PANICS. EVEN THE POLICE."]);if(t.mood==="party")return Gt([`${i} JUST JUMPED ${Math.abs(o).toFixed(2)}%! EVERYTHING IS GREAT!`,"GREEN CANDLE! EVEN THE POLICE ARE RELAXED!",`${i} ONLY GOES UP!`]);let l=[`${i} is ${n?"up":"down"} ${r}% today. ${e.rain>.1?"That is why it is raining.":n?"That is why the sky is clear.":"That is why it is so grey."}`,`When ${i} drops, the police get rough. When it climbs, they go easy.`,`See the line of light over the towers? That is ${i}'s chart, west to east.`,`Heavy trading means heavy traffic. Right now it is ${s.density>1.12?"heavy":s.density<.82?"light":"about normal"}.`,"This whole town loses its mind on a red candle. Wait and see.",`You get paid in ${i} shares? Brave.`,"The candles out in the south bay are today's session. Count them."];return l[t.talkN=((t.talkN??Math.floor(Math.random()*l.length))+1)%l.length]}var qn=33.6,tr=qn*8;function Xn(s,t,e){e=(e%tr+tr)%tr;let i=Math.floor(e/(qn*2)),n=e-i*qn*2-qn;return i===0?[s+n,t-qn,Math.PI/2]:i===1?[s+qn,t+n,0]:i===2?[s-n,t+qn,-Math.PI/2]:[s-qn,t-n,Math.PI]}var re={x:0,z:0},er={nx:0,nz:0,pen:0},bo=class{constructor(t,e){this.game=t,this.list=[],this.panic=0,this.joy=0,this.spikeP=0,this.spikeJ=0,this.sayCd=0,this.crowd={panic:0,joy:0,calm:0},this.fighters=0;for(let i=0;i<e;i++)this.list.push(this.make());for(let i of this.list)this.respawn(i,!0)}make(t){let e=Nr({kind:t||"casual"});return this.game.scene.add(e.grp),{ch:e,state:"walk",x:0,y:0,z:0,vx:0,vy:0,vz:0,t:0,yaw:0,speed:nt(1.15,1.7),dir:Math.random()<.5?1:-1,s:0,cx:0,cz:0,nerve:nt(.1,.92),joyNerve:nt(.1,.92),tough:Math.random()<.24,hp:2,mood:"calm",act:"",actT:0,stopT:nt(6,40),say:nt(0,6),kindOf:e.kind,atk:0,lie:0}}respawn(t,e=!1){let i=this.game,n=i.focus,r,a,o=0,l=null,h=1e12,u=0;for(;o<16&&u<3;){o++;let p=tt(Math.round(n.x/88+3.5)+Math.floor(nt(-1.2,2.2)),0,di-1),m=tt(Math.round(n.z/88+3.5)+Math.floor(nt(-1.2,2.2)),0,di-1),x=nt(0,tr),g=Xn(ge(p),ge(m),x),d=ne(g[0],g[1],n.x,n.z);if(!(!e&&d<2116)&&(u++,(d<h||!l)&&(h=d,l=[p,m,x,g]),e&&u>=2))break}if(!l){let p=tt(Math.round(n.x/88+3.5),0,di-1),m=tt(Math.round(n.z/88+3.5),0,di-1),x=nt(0,tr);l=[p,m,x,Xn(ge(p),ge(m),x)]}r=l[0],a=l[1],t.cx=ge(r),t.cz=ge(a),t.s=l[2],t.x=l[3][0],t.z=l[3][1];let f=Gt(Kf[Wn(r,a)]||Kf.mid);f!==t.kindOf&&(i.scene.remove(t.ch.grp),t.ch.dispose(),t.ch=Nr({kind:f}),t.kindOf=f,i.scene.add(t.ch.grp)),t.state="walk",t.y=Oe,t.hp=t.tough?4:2,t.mood="calm",t.act="",t.vx=t.vz=t.vy=0,t.stopT=nt(5,40),t.lie=0;let c=Xn(t.cx,t.cz,t.s);t.yaw=c[2]+(t.dir<0?Math.PI:0),$e.idle(t.ch,0),Fr(t.ch,0)}bubble(t,e,i=2.2,n=!1){if(!n&&this.sayCd>0)return;let r=this.game;if(ne(t.x,t.z,r.focus.x,r.focus.z)>1156)return;let a=jf[e]?Gt(jf[e]).replace("{S}",r.tape.symbol):e;r.hud.bubble(t,a,i,e==="panic"?"dn":e==="party"?"up":""),this.sayCd=n?.25:.7}home(t){t.cx=ge(tt(Math.round(t.x/88+3.5),0,di-1)),t.cz=ge(tt(Math.round(t.z/88+3.5),0,di-1));let e=0,i=1e9;for(let n=0;n<tr;n+=3){let r=Xn(t.cx,t.cz,n),a=ne(r[0],r[1],t.x,t.z);a<i&&(i=a,e=n)}t.s=e}scare(t,e,i,n){t.state==="dive"||t.state==="down"||t.state==="getup"||(t.state="dive",t.vx=e*5.4,t.vz=i*5.4,t.vy=4.4,t.yaw=Math.atan2(e,i),t.t=0,this.game.onPedScare(t,n),this.bubble(t,"car",1.6))}eject(t){let e=this.game.focus,i=null,n=-1;for(let l of this.list){if(l.state!=="walk"&&l.state!=="stand")continue;let h=ne(l.x,l.z,e.x,e.z);h>n&&(n=h,i=l)}let r=i||this.list[0],a=Math.cos(t.yaw),o=-Math.sin(t.yaw);return r.x=t.x+a*2.3,r.z=t.z+o*2.3,r.y=t.y,r.yaw=Math.atan2(-a,-o),r.state="stagger",r.t=.7,r.vx=a*3.5,r.vz=o*3.5,r.next=r.tough?"fist":"flee",r.ch.grp.visible=!0,r.mood="calm",this.bubble(r,"jack",2.4,!0),r}nearest(t,e,i){let n=null,r=i*i;for(let a of this.list){if(a.state==="down"||a.state==="dive")continue;let o=ne(a.x,a.z,t,e);o<r&&(r=o,n=a)}return n}talk(t){let e=this.game,i=e.player;t.state==="fight"||t.state==="stagger"||(t.state="talk",t.t=3.4,t.vx=t.vz=0,t.yawT=Math.atan2(i.x-t.x,i.z-t.z),e.hud.bubble(t,Wy(e,t),3.6,t.mood==="panic"?"dn":t.mood==="party"?"up":"",!0))}punch(t,e,i,n){let r=this.game,a=Math.sin(i),o=Math.cos(i),l=null,h=1.75*1.75;for(let f of this.list){if(f.state==="down"||f.state==="dive")continue;let c=f.x-t,p=f.z-e,m=c*c+p*p;m<h&&(c*a+p*o)/(Math.sqrt(m)||1)>.3&&(h=m,l=f)}if(!l)return null;let u=l;u.hp-=1,u.vx=a*4.2,u.vz=o*4.2,u.yawT=null,u.yaw=Math.atan2(-a,-o),u.mood="calm",u.act="",u.hp<=0?(u.state="down",u.t=nt(4.5,8),u.vx*=1.5,u.vz*=1.5,this.bubble(u,"ko",1.5,!0)):(u.state="stagger",u.t=u.tough?.32:.5,u.next=u.tough?"fight":"flee",this.bubble(u,u.tough?"fight":"hit",1.8,!0));for(let f of this.list)f===u||ne(f.x,f.z,t,e)>289||f.state!=="walk"&&f.state!=="stand"&&f.state!=="mood"||(f.tough&&this.fighters<2&&Math.random()<.4?(f.state="fight",f.t=14,f.atk=nt(.4,1),this.fighters++,this.bubble(f,"fight",1.8)):(f.state="flee",f.t=nt(3,5.5)));return u}setMood(t){let e=this.game,i=e.tape.state;this.spikeP=Math.max(0,this.spikeP-t/16),this.spikeJ=Math.max(0,this.spikeJ-t/16),this.panic=ie(this.panic,i.crowdPanic||0,.9,t),this.joy=ie(this.joy,i.crowdJoy||0,.9,t),this.pl=Math.max(this.panic,this.spikeP),this.jl=Math.max(this.joy,this.spikeJ)*(1-this.pl)}event(t){t==="selloff"?(this.spikeP=1,this.spikeJ=0):t==="rally"&&(this.spikeJ=1,this.spikeP=0)}move(t,e,i,n,r){let a=n-t.x,o=r-t.z,l=Math.hypot(a,o)||1;return re.x=t.x+a/l*i*e,re.z=t.z+o/l*i*e,this.game.world.resolveCircle(re,.34,t.y,er),t.x=re.x,t.z=re.z,t.yaw=ui(t.yaw,Math.atan2(a,o),10,e),l}update(t){let e=this.game,i=e.focus,n=e.cars,r=e.player,a=r.onFoot&&e.started;this.setMood(t),this.sayCd-=t;let o=0,l=0,h=0,u=0;for(let c of this.list){let p=ne(c.x,c.z,i.x,i.z);if(p>16384){this.respawn(c);continue}let m=p<5625,x=c.ch;x.grp.visible=p<15625,x.clock+=t,c.say-=t;let g=null,d=0,_=14;if(c.state==="walk"||c.state==="stand"||c.state==="mood"){let y=this.pl>c.nerve+.04?"panic":this.jl>c.joyNerve+.04?"party":c.mood==="panic"&&this.pl>c.nerve-.1?"panic":c.mood==="party"&&this.jl>c.joyNerve-.1?"party":"calm";y!==c.mood&&(c.mood=y,c.actT=0,y==="calm"?(c.state="walk",c.act=""):(c.state="mood",c.act=y==="panic"?Gt(["run","run","run","clutch","cower","kneel"]):Gt(["dance","dance","cheer","cheer","toss","strut"]),c.runT=0,m&&this.bubble(c,y,2.2)))}if(m&&p<2025&&(c.mood==="panic"?o++:c.mood==="party"?l++:h++),c.state==="walk"){c.s+=c.dir*c.speed*t;let y=Xn(c.cx,c.cz,c.s);if(c.x=y[0],c.z=y[1],c.yaw=ui(c.yaw,y[2]+(c.dir<0?Math.PI:0),8,t),c.y=Oe,d=c.speed,c.stopT-=t,c.stopT<=0){c.state="stand",c.t=nt(5,13),c.act=Gt(["phone","text","text","look"]);let v=null;for(let w of this.list)if(w!==c&&w.state==="walk"&&ne(w.x,w.z,c.x,c.z)<9){v=w;break}v?(c.act="chat",v.state="stand",v.act="chat",v.t=c.t,v.yawT=Math.atan2(c.x-v.x,c.z-v.z),c.yawT=Math.atan2(v.x-c.x,v.z-c.z)):c.yawT=c.yaw+nt(-1.5,1.5)}}else if(c.state==="stand")c.t-=t,c.yawT!=null&&(c.yaw=ui(c.yaw,c.yawT,6,t)),g=c.act==="look"?"idle":c.act,c.t<=0&&(c.state="walk",c.stopT=nt(14,50),c.yawT=null);else if(c.state==="mood"){if(c.actT+=t,c.act==="run"||c.act==="clutch"){c.runT-=t,c.runT<=0&&(c.runT=nt(.9,3.2),Math.random()<.55&&(c.dir=-c.dir),c.runSp=nt(5.2,7.4)),c.s+=c.dir*c.runSp*t;let y=Xn(c.cx,c.cz,c.s);c.x=y[0],c.z=y[1],c.yaw=ui(c.yaw,y[2]+(c.dir<0?Math.PI:0),12,t),c.y=Oe,d=c.runSp,g=c.act==="run"?"flail":"clutch"}else if(c.act==="strut"){c.s+=c.dir*1.9*t;let y=Xn(c.cx,c.cz,c.s);c.x=y[0],c.z=y[1],c.yaw=ui(c.yaw,y[2]+(c.dir<0?Math.PI:0),8,t),d=1.9,g="strut"}else g=c.act,c.act==="toss"&&m&&x.clock%1.3<t*1.5&&e.fx.confetti(c.x,c.y+2.1,c.z,10,1.6),(c.act==="dance"||c.act==="cheer")&&(c.yaw+=t*(c.act==="dance"?.9:0));m&&c.say<=0&&(c.say=nt(3.5,9),this.bubble(c,c.mood,2))}else if(c.state==="talk")c.t-=t,c.yawT!=null&&(c.yaw=ui(c.yaw,c.yawT,9,t)),g="chat",c.t<=0&&(c.state=c.mood==="calm"?"walk":"mood",c.yawT=null);else if(c.state==="dive")c.vy-=16*t,c.x+=c.vx*t,c.y+=c.vy*t,c.z+=c.vz*t,g="dive",_=10,c.y<=Oe&&(c.y=Oe,c.state="down",c.t=nt(.9,1.6),c.lie=1);else if(c.state==="stagger")c.t-=t,re.x=c.x+c.vx*t,re.z=c.z+c.vz*t,e.world.resolveCircle(re,.34,c.y,er),c.x=re.x,c.z=re.z,c.vx*=1-5*t,c.vz*=1-5*t,g="stagger",_=22,c.t<=0&&(c.state=c.next||"flee",c.t=c.state==="fight"?14:c.state==="fist"?3.2:nt(3.5,6),c.atk=nt(.5,1),c.state==="fight"&&this.fighters++);else if(c.state==="down")c.t-=t,re.x=c.x+c.vx*t,re.z=c.z+c.vz*t,e.world.resolveCircle(re,.34,c.y,er),c.x=re.x,c.z=re.z,c.vx*=1-6*t,c.vz*=1-6*t,g=c.lie?"dive":"down",_=12,c.t<=0&&(c.state="getup",c.t=.9,c.hp=Math.max(c.hp,1),c.lie=0);else if(c.state==="getup")c.t-=t,g="idle",_=5,c.t<=0&&(c.state="return",this.home(c));else if(c.state==="flee"){c.t-=t;let y=c.x-i.x,v=c.z-i.z,w=Math.hypot(y,v)||1;this.move(c,t,6.2,c.x+y/w*5,c.z+v/w*5),d=6.2,g="flail",(c.t<=0||w>45)&&(c.state="return",this.home(c))}else if(c.state==="fist")c.t-=t,c.yaw=ui(c.yaw,Math.atan2(i.x-c.x,i.z-c.z),8,t),g="fist",c.t<=0&&(c.state="return",this.home(c));else if(c.state==="fight"){u++,c.t-=t;let y=r.x-c.x,v=r.z-c.z,w=Math.hypot(y,v);c.t<=0||w>34||!a?(c.state=!a&&w<12?"fist":"return",c.t=2.6,this.home(c)):c.swing>0?(c.swing-=t,g="punch",_=26,c.yaw=ui(c.yaw,Math.atan2(y,v),10,t),!c.landed&&c.swing<.22&&(c.landed=!0,w<1.55?e.onPlayerHurt(13,y/(w||1),v/(w||1)):e.audio.play("swing",.35))):w>1.15?(this.move(c,t,4.3,r.x,r.z),d=4.3):(c.yaw=ui(c.yaw,Math.atan2(y,v),10,t),g="guard",c.atk-=t,c.atk<=0&&(c.atk=nt(.85,1.5),c.swing=.42,c.landed=!1,c.right=!c.right))}else if(c.state==="return"){let y=Xn(c.cx,c.cz,c.s),v=this.move(c,t,3.1,y[0],y[1]);d=3.1,c.y=ie(c.y,Oe,8,t),v<.4&&(c.state=c.mood==="calm"?"walk":"mood",c.hp=c.tough?4:2)}if(a&&p<.55*.55&&(c.state==="walk"||c.state==="stand"||c.state==="mood"||c.state==="talk")){if(r.moveSpeed>6.5){let y=1/(r.moveSpeed||1);c.state="stagger",c.t=.45,c.vx=r.vx*y*3.2,c.vz=r.vz*y*3.2,c.next="return",this.home(c),this.bubble(c,"bump",1.6,!0)}else if(c.state!=="walk"&&c.state!=="mood"){let y=Math.sqrt(p)||1;c.x+=(c.x-r.x)/y*(.55-y),c.z+=(c.z-r.z)/y*(.55-y)}}if(c.state!=="dive"&&c.state!=="down"&&c.state!=="getup")for(let y of n){let v=c.x-y.x,w=c.z-y.z;if(Math.abs(v)>12||Math.abs(w)>12)continue;let S=y.vx*y.vx+y.vz*y.vz;if(S<30||y.mode==="ai")continue;let A=tt((v*y.vx+w*y.vz)/S,0,.8),C=v-y.vx*A,b=w-y.vz*A,M=Math.hypot(C,b);if(M<2){let P=Math.sqrt(S),D=C/(M||1),N=b/(M||1);M<.05&&(D=-y.vz/P,N=y.vx/P),c.state==="fight"&&(this.fighters=Math.max(0,this.fighters-1)),this.scare(c,D,N,y);break}}m&&(g==="flail"||g==="clutch"?(Ur(x,t,d),$e[g](x)):g==="strut"?Ur(x,t,d,1):g==="punch"?$e.punch(x,1-c.swing/.42,c.right):g?$e[g](x,x.clock):d>.1?Ur(x,t,d):$e.idle(x,x.clock),Fr(x,t,_)),x.grp.position.set(c.x,c.y,c.z),x.grp.rotation.y=c.yaw}this.fighters=u;let f=o+l+h||1;this.crowd.panic=ie(this.crowd.panic,o/f*Math.min(1,o/3),3,t),this.crowd.joy=ie(this.crowd.joy,l/f*Math.min(1,l/3),3,t),this.crowd.calm=ie(this.crowd.calm,Math.min(1,h/8),3,t)}},So=class{constructor(t){this.game=t,this.ch=Nr({shirt:14964526,pants:1975600,skin:14263418,cap:1975600,bag:2830134,scale:1.03,build:1.04,long:!0}),t.scene.add(this.ch.grp),this.x=0,this.z=0,this.y=0,this.vx=0,this.vz=0,this.vy=0,this.yaw=0,this.onFoot=!0,this.car=null,this.grounded=!0,this.stun=0,this.moveSpeed=0,this.health=100,this.hurtT=9,this.punchT=0,this.right=!1}place(t,e,i=0){this.x=t,this.z=e,this.yaw=i,this.y=this.game.world.groundAt(t,e,3),this.vx=this.vz=this.vy=0,$e.idle(this.ch,0),Fr(this.ch,0)}update(t,e,i){let n=this.game,r=n.world,a=Math.sin(i),o=Math.cos(i),l=this.ch,h=e.moveX||0,u=e.moveY||0,f=Math.hypot(h,u);f>1&&(h/=f,u/=f);let c=(e.sprint?8.4:5.4)*(this.punchT>0?.35:1),p=(a*u-o*h)*c,m=(o*u+a*h)*c;this.stun>0&&(this.stun-=t,p=m=0);let x=this.grounded?12:2;if(this.vx=ie(this.vx,p,this.stun>0?2:x,t),this.vz=ie(this.vz,m,this.stun>0?2:x,t),e.jump&&this.grounded&&this.stun<=0&&(this.vy=6.6,this.grounded=!1),e.punch&&this.punchT<=0&&this.stun<=0&&this.grounded){this.punchT=.36,this.landed=!1,this.right=!this.right;let y=n.peds.nearest(this.x,this.z,2.3);y&&Math.abs(bn(this.yaw,Math.atan2(y.x-this.x,y.z-this.z)))<1.9&&(this.yaw=Math.atan2(y.x-this.x,y.z-this.z))}this.punchT>0&&(this.punchT-=t,!this.landed&&this.punchT<.2&&(this.landed=!0,n.onPlayerPunch())),this.hurtT+=t,this.hurtT>4.5&&(this.health=Math.min(100,this.health+t*12)),re.x=this.x+this.vx*t,re.z=this.z+this.vz*t,r.resolveCircle(re,.36,this.y,er);for(let y of n.cars){let v=re.x-y.x,w=re.z-y.z;if(Math.abs(v)>6||Math.abs(w)>6||Math.abs(y.y-this.y)>1.6)continue;let S=Math.sin(y.yaw),A=Math.cos(y.yaw);for(let C of y.offs){let b=re.x-(y.x+S*C),M=re.z-(y.z+A*C),P=y.r+.34,D=b*b+M*M;if(D<P*P&&D>1e-6){let N=Math.sqrt(D);re.x+=b/N*(P-N),re.z+=M/N*(P-N);let O=y.speed;O>5&&this.stun<=0&&(this.stun=.9,this.vx=y.vx*.7+b/N*4,this.vz=y.vz*.7+M/N*4,this.vy=4,this.grounded=!1,n.onPlayerHit(y,O))}}}this.x=re.x,this.z=re.z;let g=r.groundAt(this.x,this.z,this.y,.55)+(r.curbAt(this.x,this.z)&&this.y<.5?Oe:0);this.vy-=22*t,this.y+=this.vy*t,this.y<=g?(this.y=g,this.vy=0,this.grounded=!0):this.grounded=this.y-g<.05;let d=Math.hypot(this.vx,this.vz);this.moveSpeed=d,d>.4&&this.stun<=0&&this.punchT<=0&&(this.yaw=ui(this.yaw,Math.atan2(this.vx,this.vz),14,t)),l.clock+=t;let _=18;this.stun>0?($e.stagger(l,l.clock),_=22):this.punchT>0?($e.punch(l,1-this.punchT/.36,this.right),_=30):this.grounded?d>.3?Ur(l,t,d):$e.idle(l,l.clock):$e.air(l),Fr(l,t,_),l.grp.position.set(this.x,this.y,this.z),l.grp.rotation.y=this.yaw,this.y<-1.2&&!r.onLand(this.x,this.z)&&n.onPlayerSwim()}hurt(t,e,i){this.health-=t,this.hurtT=0,this.stun=.3,this.vx=e*4.5,this.vz=i*4.5}nearestCar(t=3.6){let e=null,i=t*t;for(let n of this.game.cars){if(n.dead||n.locked)continue;let r=Math.sin(n.yaw),a=Math.cos(n.yaw);for(let o of n.offs){let l=ne(this.x,this.z,n.x+r*o,n.z+a*o);l<i&&(i=l,e=n)}}return e}enter(t){this.car=t,this.onFoot=!1,this.ch.grp.visible=!1,t.mode="player",t.in.brake=0,t.driver=!0,this.punchT=0}exit(){let t=this.car,e=this.game.world;if(!t)return;let i=Math.cos(t.yaw),n=-Math.sin(t.yaw),r=t.T.W/2+.75;re.x=t.x+i*r,re.z=t.z+n*r,e.resolveCircle(re,.4,t.y,er)&&(re.x=t.x-i*r,re.z=t.z-n*r,e.resolveCircle(re,.4,t.y,er)),this.x=re.x,this.z=re.z,this.y=t.y,this.yaw=t.yaw,this.vx=t.vx*.5,this.vz=t.vz*.5,this.vy=0,t.mode="dyn",t.in.throttle=0,t.in.steer=0,t.in.brake=.6,t.in.hand=!0,t.in.boost=!1,t.driver=!1,this.car=null,this.onFoot=!0,this.ch.grp.visible=!0}};var wo=class{constructor(t,e,i){this.max=e,this.n=0,this.cursor=0,this.pos=new Float32Array(e*3),this.col=new Float32Array(e*4),this.size=new Float32Array(e),this.vel=new Float32Array(e*3),this.life=new Float32Array(e),this.maxLife=new Float32Array(e),this.s0=new Float32Array(e),this.s1=new Float32Array(e),this.a0=new Float32Array(e),this.grav=new Float32Array(e),this.drag=new Float32Array(e);let n=this.geo=new xe;n.setAttribute("position",new Ee(this.pos,3).setUsage(kn)),n.setAttribute("aCol",new Ee(this.col,4).setUsage(kn)),n.setAttribute("aSize",new Ee(this.size,1).setUsage(kn)),this.mat=new ye({transparent:!0,depthWrite:!1,blending:i?ci:Nn,uniforms:{uScale:{value:600},uSquare:{value:0}},vertexShader:"attribute vec4 aCol; attribute float aSize; varying vec4 vCol; uniform float uScale; void main(){ vCol=aCol; vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv; gl_PointSize = aSize*uScale/max(-mv.z,0.1); }",fragmentShader:`varying vec4 vCol; void main(){ vec2 p = gl_PointCoord-0.5; float d = length(p)*2.; float a = smoothstep(1.,${i?"0.0":"0.35"},d); if(a<0.01) discard; gl_FragColor = vec4(vCol.rgb, vCol.a*a); }`}),this.mesh=new ka(n,this.mat),this.mesh.frustumCulled=!1,this.mesh.renderOrder=5,t.add(this.mesh)}emit(t,e,i,n,r,a,o,l,h,u,f,c,p,m=0,x=0){let g=this.cursor;this.cursor=(this.cursor+1)%this.max,this.pos[g*3]=t,this.pos[g*3+1]=e,this.pos[g*3+2]=i,this.vel[g*3]=n,this.vel[g*3+1]=r,this.vel[g*3+2]=a,this.life[g]=o,this.maxLife[g]=o,this.s0[g]=l,this.s1[g]=h,this.col[g*4]=u,this.col[g*4+1]=f,this.col[g*4+2]=c,this.a0[g]=p,this.grav[g]=m,this.drag[g]=x}update(t){let{pos:e,vel:i,life:n,maxLife:r,col:a,size:o}=this;for(let l=0;l<this.max;l++){if(n[l]<=0){o[l]!==0&&(o[l]=0);continue}n[l]-=t;let h=1-Math.max(0,n[l])/r[l];i[l*3+1]-=this.grav[l]*t;let u=1-this.drag[l]*t;i[l*3]*=u,i[l*3+1]*=u,i[l*3+2]*=u,e[l*3]+=i[l*3]*t,e[l*3+1]+=i[l*3+1]*t,e[l*3+2]+=i[l*3+2]*t,this.grav[l]>5&&e[l*3+1]<.05&&(e[l*3+1]=.05,i[l*3+1]*=-.3,i[l*3]*=.6,i[l*3+2]*=.6),o[l]=this.s0[l]+(this.s1[l]-this.s0[l])*h,a[l*4+3]=this.a0[l]*(1-h)*Math.min(1,h*12)}this.geo.attributes.position.needsUpdate=!0,this.geo.attributes.aCol.needsUpdate=!0,this.geo.attributes.aSize.needsUpdate=!0}},To=class{constructor(t){let e=t.scene;this.game=t,this.soft=new wo(e,1400,!1),this.add=new wo(e,1600,!0);let i=this.skidN=700;this.skidPos=new Float32Array(i*12),this.skidCur=0;let n=new xe;n.setAttribute("position",new Ee(this.skidPos,3).setUsage(kn));let r=[];for(let a=0;a<i;a++)r.push(a*4,a*4+1,a*4+2,a*4,a*4+2,a*4+3);n.setIndex(r),this.skids=new Bt(n,new he({color:328965,transparent:!0,opacity:.5,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2})),this.skids.frustumCulled=!1,this.skids.renderOrder=1,e.add(this.skids),this.debris=[],this.debrisMat=new Ce({vertexColors:!0,roughness:.6,metalness:.2}),this.texts=[]}resize(t){this.soft.mat.uniforms.uScale.value=t*.9,this.add.mat.uniforms.uScale.value=t*.9}smoke(t,e,i,n,r,a=1,o=.5,l=1){for(let h=0;h<a;h++)this.soft.emit(t+nt(-.2,.2),e,i+nt(-.2,.2),n+nt(-.6,.6),nt(.5,1.6),r+nt(-.6,.6),nt(.7,1.5),.5*l,2.6*l,o,o,o*1.03,.34,-.4,.8)}dust(t,e,i,n=6){for(let r=0;r<n;r++)this.soft.emit(t,e,i,nt(-3,3),nt(.5,2.5),nt(-3,3),nt(.5,1.1),.5,2.4,.62,.58,.5,.3,0,1.5)}sparks(t,e,i,n,r,a=10,o=6){for(let l=0;l<a;l++)this.add.emit(t,e+nt(.2,.7),i,n*nt(1,o)+nt(-3,3),nt(1,5),r*nt(1,o)+nt(-3,3),nt(.25,.6),.16,.02,1.6,.9,.3,1,14,.5)}splash(t,e,i,n=30,r=9){for(let a=0;a<n;a++){let o=nt(0,wi),l=nt(1,4);this.soft.emit(t,e,i,Math.cos(o)*l,nt(r*.4,r),Math.sin(o)*l,nt(.7,1.4),.3,.9,.8,.9,1,.55,16,.2)}}geyser(t,e){this.geysers=this.geysers||[],this.geysers.push({x:t,z:e,t:5})}confetti(t,e,i,n=120,r=8){let a=[[1,.25,.4],[.2,.9,1],[1,.85,.2],[.4,1,.5],[1,1,1]];for(let o=0;o<n;o++){let l=a[o%5];this.soft.emit(t,e,i,nt(-r,r),nt(4,14),nt(-r,r),nt(2,4.5),.22,.2,l[0],l[1],l[2],1,7,1.6)}}flash(t,e,i,n,r,a,o=6,l=.25){this.add.emit(t,e,i,0,0,0,l,o,o*1.6,n,r,a,1,0,0)}firework(t,e,i){let n=[[1,.3,.4],[.3,1,.6],[.4,.7,1],[1,.85,.3]][Math.floor(nt(0,4))];for(let r=0;r<70;r++){let a=nt(0,wi),o=nt(-1.2,1.2),l=nt(8,16);this.add.emit(t,e,i,Math.cos(a)*Math.cos(o)*l,Math.sin(o)*l,Math.sin(a)*Math.cos(o)*l,nt(1,1.9),.9,.2,n[0]*2,n[1]*2,n[2]*2,1,3.5,1.2)}this.flash(t,e,i,n[0],n[1],n[2],40,.3)}skid(t,e,i,n,r=.26){let a=i-t,o=n-e,l=Math.hypot(a,o);if(l<.02||l>4)return;let h=-o/l*r*.5,u=a/l*r*.5,f=this.skidCur*12,c=this.skidPos,p=.025;c[f]=t-h,c[f+1]=p,c[f+2]=e-u,c[f+3]=t+h,c[f+4]=p,c[f+5]=e+u,c[f+6]=i+h,c[f+7]=p,c[f+8]=n+u,c[f+9]=i-h,c[f+10]=p,c[f+11]=n-u,this.skidCur=(this.skidCur+1)%this.skidN,this.skids.geometry.attributes.position.needsUpdate=!0}debrisFrom(t,e,i,n){let r=sn[t.type].geoCache;if(!r)return;let a=new Bt(r,this.debrisMat);a.castShadow=!0,a.position.set(t.x,.16,t.z),a.rotation.y=t.rot,this.game.scene.add(a);let o=t.type==="lamp";if(this.debris.push({m:a,vx:e*(o?.25:.8)+nt(-2,2),vy:o?1:nt(3,6)+n*.12,vz:i*(o?.25:.8)+nt(-2,2),wx:o?0:nt(-7,7),wz:o?0:nt(-7,7),t:7,lamp:o,fall:0,ax:-i,az:e}),this.debris.length>46){let l=this.debris.shift();this.game.scene.remove(l.m)}}update(t){this.soft.update(t),this.add.update(t);for(let e=this.debris.length-1;e>=0;e--){let i=this.debris[e],n=i.m;if(i.t-=t,i.lamp){i.fall=Math.min(Math.PI/2-.03,i.fall+(1.2+i.fall*5)*t);let r=Math.hypot(i.ax,i.az)||1;n.quaternion.setFromAxisAngle(Xy.set(i.ax/r,0,i.az/r),i.fall),n.position.x+=i.vx*t,n.position.z+=i.vz*t,i.vx*=1-3*t,i.vz*=1-3*t}else i.vy-=20*t,n.position.x+=i.vx*t,n.position.y+=i.vy*t,n.position.z+=i.vz*t,n.rotation.x+=i.wx*t,n.rotation.z+=i.wz*t,n.position.y<.25&&(n.position.y=.25,i.vy=Math.abs(i.vy)*.35,i.vx*=.6,i.vz*=.6,i.wx*=.5,i.wz*=.5,i.vy<1&&(i.vy=0,i.wx=i.wz=0));i.t<1&&n.scale.setScalar(Math.max(.001,i.t)),i.t<=0&&(this.game.scene.remove(n),this.debris.splice(e,1))}if(this.geysers)for(let e=this.geysers.length-1;e>=0;e--){let i=this.geysers[e];i.t-=t;for(let n=0;n<3;n++)this.soft.emit(i.x,.3,i.z,nt(-1,1),nt(9,13)*Math.min(1,i.t),nt(-1,1),nt(.8,1.3),.35,1.1,.8,.9,1,.5,16,.1);i.t<=0&&this.geysers.splice(e,1)}}},Xy=new L;var td={symbol:"ANT",name:"Anthropic, PBC Class A Common Stock",currency:"USD",exchange:"NasdaqGS",price:100.45,prevClose:83,chartPrevClose:83,gmtoffset:-18e3,marketOpen:!0,regular:[1795098600,1795122e3],asOf:1795109397,interval:60,intraday:[[1795099020,83,83,83,83,0],[1795106880,111.5,112.5,110,111.1301,140269027],[1795106940,111.2,114.99,110.12,111.68,20408729],[1795107e3,111.68,113.31,110.11,110.935,14575145],[1795107060,110.98,111.83,107,107.47,18516551],[1795107120,107.85,109,106,107.83,10815695],[1795107180,107.8724,111.33,106.53,110.97,16199882],[1795107240,110.98,112.59,108,111.51,10279407],[1795107300,111.46,111.97,108.2,109.1343,10727395],[1795107360,109.1,110.1,106.63,107.11,10698824],[1795107420,107.074,109,106.01,106.83,8714547],[1795107480,106.87,108,105.5,106.4,9142517],[1795107540,106.4,106.48,105,105.03,12338447],[1795107600,105.06,105.8828,105,105.05,13280956],[1795107660,105.1482,105.92,103.75,104.78,15315107],[1795107720,102.76,105.5,102.23,102.76,14022118],[1795107780,102.72,104,100.2,100.24,14137287],[1795107840,100.2722,101.93,100.1101,101.22,8063520],[1795107900,101.24,101.44,98.24,99.16,19898783],[1795107960,99.1,100.88,98.61,100.4228,5940926],[1795108020,101.465,102.15,99.99,101.465,6730154],[1795108080,101.45,102.99,100.99,102.185,5706700],[1795108140,102.17,103.1395,102.1,102.36,5245623],[1795108200,102.35,102.63,100.65,101.1954,4918521],[1795108260,101.205,101.3837,100.5,100.515,3932826],[1795108320,100.6,101.14,100.1001,100.215,4004637],[1795108380,100.18,101,99.12,99.685,6086577],[1795108440,99.685,99.81,98.63,99.3855,3172911],[1795108500,98.09,100,98,98.08,4400847],[1795108560,98.06,98.38,97.09,97.1228,4816170],[1795108620,97.09,97.74,96.5,96.845,6501966],[1795108680,96.845,97.05,95.35,95.4475,7359474],[1795108740,96.12,96.29,95.05,96.09,443275934],[1795108800,98.02,98.2,96,98.02,5420813],[1795108860,98.0681,99.13,97.81,99.05,5661723],[1795108920,99.096,99.98,98.52,99.6515,4602320],[1795108980,99.6502,100.66,99.46,99.8699,5521579],[1795109040,99.8699,101,99.35,100.923,3662346],[1795109100,100.89,101.1367,100.35,100.73,2306329],[1795109160,100.8,101.62,100.57,100.8,2658562],[1795109220,100.78,100.93,99.97,100.2375,3420643],[1795109280,100.44,100.47,99.37,100.44,2674380],[1795109396,100.4499,100.4499,100.4499,100.4499,0]],daily:[[1795109395,111.5,114.99,95.05,100.51,480717614]]};var _h=70;function Yy(s){let t=2166136261;for(let e=0;e<s.length;e++)t^=s.charCodeAt(e),t=Math.imul(t,16777619);return t>>>0}function ed(s){let t=Ti(Yy(s)),e=()=>{let u=0;for(;u===0;)u=t();return Math.sqrt(-2*Math.log(u))*Math.cos(6.283*t())},i=.012+t()*.03,n=20+t()*300,r=[],a=[],o=Math.floor(Date.now()/864e5)*86400-190*86400;for(let u=0;u<126;u++){let f=n;n*=Math.exp(e()*i+4e-4),r.push([o+u*86400*1.45,f,Math.max(f,n)*1.004,Math.min(f,n)*.996,n,1e6])}let l=n,h=Math.floor(Date.now()/864e5)*86400-5*86400+14.5*3600;for(let u=0;u<5;u++)for(let f=0;f<78;f++){let c=n;n*=Math.exp(e()*i/8.8),a.push([h+u*86400+f*300,c,Math.max(c,n)*1.0008,Math.min(c,n)*.9992,n,5e4*(1+2*Math.abs(e()))])}return{symbol:s,name:s+" (simulated tape)",price:n,prevClose:l,chartPrevClose:l,gmtoffset:-18e3,marketOpen:!1,interval:300,intraday:a,daily:r,synthetic:!0,asOf:Math.floor(Date.now()/1e3)}}async function id(s){let t=await fetch("/api/tape?symbol="+encodeURIComponent(s),{cache:"no-store"});if(!t.ok)throw new Error("tape "+t.status);let e=await t.json();if(e.error)throw new Error(e.error);return e}var Eo=class s{static async load(t){t=(t||"ANT").toUpperCase();let e,i="";try{e=await id(t)}catch{t==="ANT"?(e=td,i="snapshot"):(e=ed(t),i="simulated")}return new s(e,i)}constructor(t,e){this.note=e,this.events=[],this.t=0,this.mood=0,this.refreshT=30,this.nightT=0,this.phase="open",this.ingest(t,!0);let i=this.sessions.length-1;this.si=i,this.bi=this.liveCapable()?Math.max(0,this.sessions[i].bars.length-26):0,this.frac=0,this.state={price:0,dayPct:0,bear:0,bull:0,mood:0,dayZ:0,volRatio:1,hour:9.5,skyHour:8,live:!1,phase:"open",label:"",cloud:.2,rain:0,storm:0},this.compute()}liveCapable(){let t=this.data;return!!t.marketOpen&&!t.synthetic&&this.note!=="snapshot"}ingest(t,e){this.data=t,this.symbol=t.symbol,this.name=(t.name||t.symbol).replace(/,? (Inc\.?|Corporation|PBC|Corp\.?|Class [A-Z]|Common Stock|Holdings|plc|Ltd\.?)/gi,"").replace(/\s+/g," ").trim(),this.barSeconds=t.interval===60?2.5:7;let i=t.intraday.map(x=>({t:x[0],o:x[1],h:x[2],l:x[3],c:x[4],v:x[5]})).filter((x,g,d)=>x.v>0||g===d.length-1&&t.marketOpen),n=t.gmtoffset||0,r=new Map;for(let x of i){let g=Math.floor((x.t+n)/86400);r.has(g)||r.set(g,[]),r.get(g).push(x)}let a=[...r.keys()].sort((x,g)=>x-g),o=t.chartPrevClose??t.prevClose??(i[0]&&i[0].o),l=[];for(let x of a){let g=r.get(x);if(g.length<2)continue;let d=new Date(x*864e5);l.push({key:x,label:d.toLocaleDateString("en-US",{month:"short",day:"numeric",timeZone:"UTC"}),bars:g,prevClose:o}),o=g[g.length-1].c}if(!l.length){let x=ed(t.symbol);return x.name=t.name,this.ingest({...x,synthetic:!0},e)}let h=[];for(let x of l)for(let g of x.bars)g.o>0&&h.push(Math.log(g.c/g.o));let u=x=>{if(x.length<2)return 0;let g=x.reduce((d,_)=>d+_,0)/x.length;return Math.sqrt(x.reduce((d,_)=>d+(_-g)*(_-g),0)/(x.length-1))};this.sigma=Math.max(u(h),4e-4);let f=(t.daily||[]).map(x=>x[4]).filter(x=>x>0),c=[];for(let x=1;x<f.length;x++)c.push(Math.log(f[x]/f[x-1]));let p=23400/(t.interval||300);this.dailySigma=c.length>=10?Math.max(u(c),.004):Math.max(this.sigma*Math.sqrt(p)*.4,.006),this.annVol=this.dailySigma*Math.sqrt(252),this.rating=this.annVol<.2?"CALM":this.annVol<.33?"STEADY":this.annVol<.5?"LIVELY":this.annVol<.8?"WILD":"FERAL";let m=[];for(let x of l)for(let g of x.bars)m.push(g.v);if(m.sort((x,g)=>x-g),this.medVol=m[Math.floor(m.length/2)]||1,e){let x=f.length>=20?f:i.map(v=>v.c),g=32,d=[];for(let v=0;v<g;v++){let w=Math.floor(v/g*x.length),S=Math.max(w+1,Math.floor((v+1)/g*x.length)),A=0;for(let C=w;C<S;C++)A+=x[Math.min(C,x.length-1)];d.push(A/(S-w))}let _=Math.min(...d),y=Math.max(...d);this.profile=d.map(v=>y>_?(v-_)/(y-_):.5),this.profileUp=d.map((v,w)=>w===0?!0:v>=d[w-1]),this.profileSource=f.length>=20?"6 months of daily closes":"today's session",this.sessions=l}else for(let x of l){let g=this.sessions.find(d=>d.key===x.key);g?g.bars=x.bars:this.sessions.push(x)}}get session(){return this.sessions[this.si]}async refresh(){try{let t=await id(this.symbol);this.ingest(t,!1)}catch{}}compute(){let t=this.session,e=this.state,i=t.bars,n=Math.min(this.bi,i.length-1),r=i[n],a=tt(this.frac,0,1),o=r.c>=r.o,l=o?r.l:r.h,h=o?r.h:r.l,u;a<.3?u=ce(r.o,l,a/.3):a<.7?u=ce(l,h,(a-.3)/.4):u=ce(h,r.c,(a-.7)/.3),e.live&&(u=r.c*(1+Math.sin(this.t*1.7)*3e-4+Math.sin(this.t*.61)*4e-4)),e.price=u,e.dayPct=(u/t.prevClose-1)*100,e.prevClose=t.prevClose,e.open=i[0].o;let f=-1e9,c=1e9;for(let y=0;y<=n;y++)f=Math.max(f,i[y].h),c=Math.min(c,i[y].l);f=Math.max(f,u),c=Math.min(c,u),e.hi=f,e.lo=c;let p=Math.log(u/r.o)/this.sigma,m=this.mood*.6+tt(p,-3,3)*.4*a+this.mood*.4*(1-a),x=tt((f-u)/f/(2*this.dailySigma),0,1),g=this.phase==="after";e.mood=g?0:m,e.bear=g?0:tt(-m*.55+x*.55,0,1),e.bull=g?0:tt(m*.7,0,1)*(1-x*.5),e.dd=x,e.crowdPanic=g?0:tt(-m*1.05+x*.22-.12,0,1),e.crowdJoy=g?0:tt(m*1.05-.12,0,1)*(1-x*.3),e.dayZ=Math.log(u/t.prevClose)/this.dailySigma,e.cloud=tt(.22-e.dayZ*.36,.02,1),e.rain=tt((-e.dayZ-.7)/1.1,0,1),e.storm=tt((-e.dayZ-1.9)/1,0,1),e.volRatio=tt(r.v/this.medVol,.3,3);let d=this.data.gmtoffset||0,_=((r.t+d)%86400+86400)%86400+a*(this.data.interval||300);if(e.hour=_/3600,e.phase=this.phase,e.label=t.label,e.bi=n,e.bars=i,!g)e.skyHour=7.2+tt((e.hour-9.5)/6.5,-.2,1.05)*10.9;else{let y=tt(this.nightT/_h,0,1),v=y<.2?y/.2*.25:y>.85?.75+(y-.85)/.15*.25:.25+(y-.2)/.65*.5;e.skyHour=(18.1+v*13.1)%24}this.override&&Object.assign(e,this.override)}update(t){this.t+=t;let e=this.state,i=this.session;if(this.phase==="open"){let n=this.bi>=i.bars.length-1,r=this.si===this.sessions.length-1;if(n&&this.frac>=1)r&&this.liveCapable()?(e.live=!0,this.frac=1):(e.live=!1,this.phase="after",this.nightT=0,this.events.push({type:"close",pct:e.dayPct}));else if(e.live=!1,this.frac+=t/this.barSeconds,this.frac>=1&&!n){let a=i.bars[this.bi],o=Math.log(a.c/a.o)/this.sigma;this.mood=this.mood*.6+tt(o,-3,3)*.4,o<-1.7?this.events.push({type:"selloff",z:o,pct:(a.c/a.o-1)*100}):o>1.7&&this.events.push({type:"rally",z:o,pct:(a.c/a.o-1)*100}),this.lastBar={z:o,pct:(a.c/a.o-1)*100},this.events.push({type:"bar",z:o,pct:(a.c/a.o-1)*100}),this.bi++,this.frac=0}if((this.liveCapable()||r&&this.data.marketOpen)&&(this.refreshT-=t,this.refreshT<=0)){this.refreshT=e.live?20:45;let a=i.bars.length;this.refresh().then(()=>{e.live&&this.session.bars.length>a&&(this.bi=Math.min(this.bi+1,this.session.bars.length-1),this.frac=0)})}}else this.nightT+=t,this.nightT>=_h&&(this.phase="open",this.si=(this.si+1)%this.sessions.length,this.bi=0,this.frac=0,this.mood=0,this.events.push({type:"open"}));this.compute()}skipToNextPhase(){this.phase==="open"?(this.bi=this.session.bars.length-1,this.frac=1,this.data.marketOpen=!1):this.nightT=_h}};var Yn=new L,ds=s=>document.getElementById(s),Ao=class{constructor(t){this.g=t,this.el={};for(let i of["hud","sym","coname","mode","price","chg","when","chart","cCops","cCrowd","why","cRoads","cTraffic","cash","shares","heat","heatlabel","radio","objective","objtext","objtimer","objbar","toasts","feed","banner","prompt","subtitle","map","district","spd","hp","boost","carname","bustwrap","fade","speedo"])this.el[i]=ds(i);this.cctx=this.el.chart.getContext("2d"),this.mctx=this.el.map.getContext("2d"),this.pips=[...this.el.heat.children],this.t=0,this.slow=0,this.subT=0,this.banT=0,this.radT=0,this.lastPrompt=null;let e=t.tape;this.el.sym.textContent=e.symbol,this.el.coname.textContent=e.name,ds("howlist").innerHTML=[`<b>Skyline.</b> The towers, and the line of light strung over the central avenue, trace ${e.profileSource} of ${e.symbol}, west to east. Green rose, red fell.`,"<b>People.</b> The crowd follows each candle: panic on red, a street party on green, a quiet stroll when the tape is flat. Press <b>E</b> to talk to anyone, <b>F</b> or click to throw a punch.","<b>Cops.</b> Police heat follows the tape. Red candles make them escalate faster, drive harder and give up later. Green candles calm them. A sharp sell-off adds a wanted level; a rally removes one.","<b>Weather.</b> It is the day's change. Up days are clear, down days cloud over and then rain, and wet roads have less grip.",`<b>Wallet.</b> You are paid in ${e.symbol} shares, so your cash moves with the price.`,"<b>Traffic.</b> It follows trading volume.","<b>Clock.</b> Each in-game day replays a real trading session bar by bar. When it catches up to now, the city runs live. The candles standing in the south bay are the session so far."].map(i=>`<li>${i}</li>`).join("")}whyLine(){let t=this.g,e=t.tape,i=e.state,n=e.symbol,r=e.lastBar;if(i.phase==="after")return"Market closed. The town rests until the next session opens.";let a=r?`<b class="${r.pct>=0?"up":"dn"}">${r.pct>=0?"\u25B2":"\u25BC"} ${Math.abs(r.pct).toFixed(2)}%</b> last candle`:`${n} <b class="${i.dayPct>=0?"up":"dn"}">${i.dayPct>=0?"+":""}${i.dayPct.toFixed(1)}%</b> today`,o=t.peds,l=i.bear>.75?"police rabid":i.bear>.45?"police faster and harsher":i.bear>.18?"police on alert":i.bull>.4?"police easy-going":"police calm",h=o.pl>.55?"people in full panic":o.pl>.22?"people uneasy":o.jl>.55?"people partying in the street":o.jl>.22?"people cheerful":"people calm";return`${a}: ${l}, ${h}.`}brief(){let t=this.g,e=t.tape,i=e.state,n=e.symbol,r=i.dayPct>=0,a=(r?"+":"")+i.dayPct.toFixed(1)+"%",o=i.bear>.75?"RABID":i.bear>.45?"TWITCHY":i.bear>.18?"ALERT":i.bull>.4?"LAZY":"CALM",l=i.bear>.18?"dn":i.bull>.4?"up":"",h=i.storm>.3?"STORM":i.rain>.2?"RAIN":i.cloud>.5?"OVERCAST":"CLEAR",u=t.density>1.12?"HEAVY":t.density<.82?"LIGHT":"NORMAL",f=i.crowdPanic>.55?"PANIC":i.crowdPanic>.22?"NERVOUS":i.crowdJoy>.55?"PARTY":i.crowdJoy>.22?"CHEERY":"CALM",c=i.crowdPanic>.22?"dn":i.crowdJoy>.22?"up":"";ds("brieftitle").textContent=`${n} runs this town`,ds("brieflede").innerHTML=`Everything below is read from the real ${n} tape${e.note==="simulated"?" (simulated here, no market data found)":""} and keeps changing as it moves. ${n} is at <b>${Wi(i.price)}</b>, <b class="${r?"up":"dn"}">${a}</b> on the day.`,ds("brieflist").innerHTML=[["SKYLINE","THE CHART","",`The towers, and the line of light strung over them, trace ${e.profileSource} of ${n} from west to east. Green rose, red fell.`],["POLICE",o,l,"They follow each candle. Red candles make them faster, more numerous and slower to give up. Green candles calm them down."],["PEOPLE",f,c,"The crowd lives on the tape. Red candles send them running and screaming. Green candles start a street party."],["WEATHER",h,i.rain>.2?"dn":"",`It is the day's change, now ${a}. Up days are clear. Down days cloud over, then rain, and wet roads have less grip.`],["TRAFFIC",u,"",`It follows trading volume, now ${i.volRatio.toFixed(1)} times the usual.`],["WALLET",Wi(t.shares*i.price),"",`You hold ${t.shares} ${n} shares and jobs pay in shares, so your cash moves with the price.`]].map(([p,m,x,g])=>`<div><b>${p}</b><em class="${x}">${m}</em><span>${g}</span></div>`).join("")}pulse(t){let e=ds("pulse");e.className=t?"up":"",e.offsetWidth,e.className=(t?"up ":"")+"go"}bubble(t,e,i=2.2,n="",r=!1){let a=this.bubs=this.bubs||[],o=a.find(l=>l.p===t);if(!o){if(a.length>=7){if(!r)return;a.shift().el.remove()}let l=document.createElement("div");l.className="bub",ds("bubbles").appendChild(l),o={p:t,el:l},a.push(o)}o.el.className="bub "+n,o.el.textContent=e,o.t=i,o.dur=i}updateBubbles(t){let e=this.bubs;if(!e||!e.length)return;let i=this.g.camera,n=innerWidth,r=innerHeight;for(let a=e.length-1;a>=0;a--){let o=e[a];if(o.t-=t,o.t<=0){o.el.remove(),e.splice(a,1);continue}Yn.set(o.p.x,o.p.y+2.05,o.p.z);let l=Yn.distanceTo(i.position);if(Yn.project(i),Yn.z>1||l>46||Math.abs(Yn.x)>1.1||Math.abs(Yn.y)>1.1){o.el.style.opacity=0;continue}let h=tt(9/l,.55,1.15);o.el.style.opacity=Math.min(1,o.t*4,(o.dur-o.t)*8+.2),o.el.style.transform=`translate(${(Yn.x+1)/2*n}px,${(1-Yn.y)/2*r}px) translate(-50%,-100%) scale(${h.toFixed(2)})`}}show(t){this.el.hud.classList.toggle("on",t)}toast(t,e="",i=3.2){let n=document.createElement("div");for(n.className="toast card "+e,n.textContent=t,this.el.toasts.appendChild(n);this.el.toasts.children.length>3;)this.el.toasts.firstChild.remove();setTimeout(()=>n.remove(),i*1e3)}feed(t,e=""){let i=document.createElement("div");for(i.textContent=t,e&&(i.className=e),this.el.feed.appendChild(i);this.el.feed.children.length>5;)this.el.feed.firstChild.remove();setTimeout(()=>i.remove(),2200)}banner(t,e="",i="",n=3.2){let r=this.el.banner;r.className="on "+i,r.children[0].textContent=t,r.children[1].textContent=e,this.banT=n}subtitle(t,e,i){this.el.subtitle.innerHTML=`<b>${t}</b>`+e,this.el.subtitle.style.opacity=1,this.subT=i}prompt(t){if(t===this.lastPrompt)return;this.lastPrompt=t;let e=this.el.prompt;t?(e.innerHTML=t,e.style.display="block"):e.style.display="none"}objective(t,e="",i=null){let n=this.el.objective;if(!t){n.style.display="none";return}n.style.display="block",this.el.objtext.textContent!==t&&(this.el.objtext.textContent=t),this.el.objtimer.textContent=e,this.el.objtimer.style.display=e?"block":"none",this.el.objbar.style.display=i==null?"none":"block",i!=null&&(this.el.objbar.firstElementChild.style.width=tt(i,0,1)*100+"%")}radio(t){this.el.radio.textContent="\u266A "+t,this.el.radio.classList.add("on"),this.radT=3}fade(t){this.el.fade.style.opacity=t?1:0}update(t){let e=this.g,i=e.tape.state,n=this.el;this.t+=t,this.slow-=t,this.subT>0&&(this.subT-=t,this.subT<=0&&(n.subtitle.style.opacity=0)),this.banT>0&&(this.banT-=t,this.banT<=0&&(n.banner.className="")),this.radT>0&&(this.radT-=t,this.radT<=0&&n.radio.classList.remove("on"));let r=e.player.car,a=Math.round((r?Math.abs(r.fwdSpeed):e.player.moveSpeed)*2.237),o=e.player;n.spd.textContent=a,n.speedo.style.opacity=r||o.health<99?1:0,this.updateBubbles(t),r||(n.hp.firstElementChild.style.width=tt(o.health/100,0,1)*100+"%",n.hp.firstElementChild.style.background=o.health<35?"var(--dn)":"var(--paper)",n.boost.firstElementChild.style.width="0%"),r&&(n.hp.firstElementChild.style.width=tt(r.health/r.T.hp,0,1)*100+"%",n.hp.firstElementChild.style.background=r.health/r.T.hp<.3?"var(--dn)":"var(--paper)",n.boost.firstElementChild.style.width=e.boost*100+"%");let l=e.heat;if(this.pips.forEach((g,d)=>{g.className="pip"+(d<l.level?" on"+(l.cooling?" cool":""):"")}),n.bustwrap.style.display=l.bustT>.15?"block":"none",l.bustT>.15&&(n.bustwrap.querySelector("i").style.width=tt(l.bustT/l.bustTime,0,1)*100+"%"),this.drawMap(),this.slow>0)return;this.slow=.2,n.price.textContent=Wi(i.price);let h=i.dayPct>=0;n.chg.textContent=(h?"+":"")+i.dayPct.toFixed(2)+"%",n.chg.className=h?"up":"dn",n.mode.textContent=i.phase==="after"?"CLOSED":i.live?"LIVE":e.tape.note==="simulated"?"SIM":"REPLAY",n.mode.className=i.live?"live":"";let u=Math.floor(i.hour),f=Math.floor((i.hour-u)*60);n.when.textContent=i.phase==="after"?i.label+" \xB7 after hours":`${i.label} \xB7 ${(u+11)%12+1}:${String(f).padStart(2,"0")} ${u<12?"AM":"PM"}`,n.cCops.textContent=i.phase==="after"?"OFF TAPE":i.bear>.75?"RABID":i.bear>.45?"TWITCHY":i.bear>.18?"ALERT":i.bull>.4?"LAZY":"CALM",n.cCops.className=i.bear>.45?"dn":i.bull>.4?"up":"";let c=e.env;n.cRoads.textContent=i.storm>.3?"STORM":c.rain>.25?"WET":c.wet>.4?"DAMP":"DRY",n.cRoads.className=c.rain>.25?"dn":"",n.cTraffic.textContent=e.density>1.12?"HEAVY":e.density<.82?"LIGHT":"NORMAL";let p=e.peds,m=p.pl>.55?"PANIC":p.pl>.22?"NERVOUS":p.jl>.55?"PARTY":p.jl>.22?"CHEERY":"CALM";n.cCrowd.textContent=m,n.cCrowd.className=p.pl>.22?"dn":p.jl>.22?"up":"";let x=this.whyLine();x!==this.lastWhy&&(this.lastWhy=x,n.why.innerHTML=x),n.cash.textContent=Wi(e.shares*i.price),n.shares.textContent=e.shares.toFixed(2)+" sh "+e.tape.symbol,n.cash.className="mono "+(i.price>=(this.lastPrice||i.price)?"":"dn"),this.lastPrice=i.price,n.heatlabel.textContent=l.level>0?l.cooling?"LOSING THEM":"WANTED":"",n.carname.textContent=r?r.label||r.type.toUpperCase():"ON FOOT",n.district.textContent=e.districtName(),this.drawChart(this.cctx,528,128,!1)}drawChart(t,e,i,n){let r=this.g,a=r.tape.state,o=a.bars,l=o.length,h=r.tape.liveCapable()&&r.tape.si===r.tape.sessions.length-1;t.clearRect(0,0,e,i),n&&(t.fillStyle="#05080f",t.fillRect(0,0,e,i));let u=1e9,f=-1e9;for(let w of o)u=Math.min(u,w.l),f=Math.max(f,w.h);u=Math.min(u,a.prevClose),f=Math.max(f,a.prevClose);let c=(f-u)*.08||1;u-=c,f+=c;let p=n?380:4,m=e-(n?24:6),x=h?Math.max(l+6,40):l,g=w=>p+(w+.5)/x*(m-p),d=w=>i-6-(w-u)/(f-u)*(i-12);t.setLineDash([6,6]),t.strokeStyle="rgba(243,234,216,0.3)",t.lineWidth=1.5,t.beginPath(),t.moveTo(p,d(a.prevClose)),t.lineTo(m,d(a.prevClose)),t.stroke(),t.setLineDash([]);let _=Math.max(1.5,(m-p)/x*.62);for(let w=0;w<l;w++){let S=o[w],A=w<a.bi,C=w===a.bi,b=S.o,M=S.c,P=S.h,D=S.l;C&&(M=a.price,P=Math.max(b,M),D=Math.min(b,M));let N=M>=b;t.globalAlpha=A||C?1:.2,t.fillStyle=t.strokeStyle=A||C?N?"#2bff8a":"#ff4d5e":"#f3ead8",t.lineWidth=Math.max(1,_*.18),t.beginPath(),t.moveTo(g(w),d(P)),t.lineTo(g(w),d(D)),t.stroke();let O=d(Math.max(b,M)),q=d(Math.min(b,M));t.fillRect(g(w)-_/2,O,_,Math.max(1.5,q-O))}t.globalAlpha=1;let y=g(a.bi),v=d(a.price);if(t.fillStyle="#fff",t.beginPath(),t.arc(y+_*.5,v,n?7:4,0,7),t.fill(),n){let w=a.dayPct>=0;t.textBaseline="alphabetic",t.fillStyle="#f3ead8",t.font='900 110px "Archivo Black", Arial',t.fillText(r.tape.symbol,26,112,330),t.font='700 74px "JetBrains Mono", monospace',t.fillText(a.price.toFixed(2),26,196,330),t.fillStyle=w?"#2bff8a":"#ff4d5e",t.font='700 54px "JetBrains Mono", monospace',t.fillText((w?"\u25B2 +":"\u25BC ")+a.dayPct.toFixed(2)+"%",26,262,330)}}drawScreen(){let t=this.g.world.screenTex;this.drawChart(t.ctx,1024,288,!0),t.texture.needsUpdate=!0}drawMap(){let t=this.g,e=this.mctx,i=376,n=i/2,r=1.25,a=t.focus,o=t.camYaw,l=Math.sin(o),h=Math.cos(o);e.setTransform(1,0,0,1,0,0),e.fillStyle="#0d2233",e.fillRect(0,0,i,i),e.setTransform(-h*r,-l*r,l*r,-h*r,n,n+40),e.translate(-a.x,-a.z),e.fillStyle="#2a3038",e.fillRect(-Nt,-Nt,Nt*2,Nt*2);for(let p of t.world.lands)p!==t.world.lands[0]&&e.fillRect(p.x0,p.z0,p.x1-p.x0,p.z1-p.z0);let u=190;for(let p=0;p<di;p++)for(let m=0;m<di;m++){let x=ge(p),g=ge(m);if(Math.abs(x-a.x)>u+40||Math.abs(g-a.z)>u+40)continue;let d=Wn(p,m);e.fillStyle=d==="park"?"#2d5a3a":d==="docks"?"#3a4450":d==="fin"||d==="tower"||d==="exchange"?"#4a5568":"#3d4654",e.fillRect(x-36,g-36,72,72)}e.fillStyle="#151a22";for(let p=0;p<ue;p++){let m=$t(p);Math.abs(m-a.x)<u+10&&e.fillRect(m-8,-360,16,720),Math.abs(m-a.z)<u+10&&e.fillRect(-360,m-8,720,16)}let f=(p,m,x,g,d)=>{let _=p-a.x,y=m-a.z,v=Math.hypot(_,y),w=128/1;if(v>w){if(!d)return;_*=w/v,y*=w/v}e.fillStyle=x,e.beginPath(),e.arc(a.x+_,a.z+y,g,0,7),e.fill()};for(let p of t.cars){if(p.mode==="ai"||p.mode==="dyn"||p.mode==="parked"){p.type==="police"&&p.mode==="ai"&&f(p.x,p.z,"#6fa8ff",3.2);continue}p.mode==="chase"&&f(p.x,p.z,Math.sin(this.t*14)>0?"#ff4d5e":"#4d8bff",5)}for(let p of t.blips)f(p.x,p.z,p.color||"#ffb347",p.r||7,!0);e.setTransform(1,0,0,1,0,0);let c=t.focusYaw-o;e.translate(n,n+40),e.rotate(-c),e.fillStyle="#fff",e.strokeStyle="#0b1220",e.lineWidth=3,e.beginPath(),e.moveTo(0,-15),e.lineTo(10,11),e.lineTo(0,5),e.lineTo(-10,11),e.closePath(),e.fill(),e.stroke(),e.setTransform(1,0,0,1,0,0)}};var $y=["crash1","crash2","crash3","horn","siren","splash","cash","pass","fail","thunder","rain","city","door","clatter","smash","whoosh","land","bust","pickup","alert","pop","bell","panic","cheer","murmur","punch1","punch2","swing","oof","scream1","scream2","whoop","hey"],Mh=[{id:"radio1",name:"BULL RUN FM",ident:"id1"},{id:"radio2",name:"LOW TIDE 88",ident:"id2"},{id:"radio3",name:"AFTER HOURS",ident:"id3"}],Co=class{constructor(){this.ctx=null,this.buf={},this.muted=!1,this.station=-1,this.loops={},this.voiceQ=[],this.voicePlaying=!1,this.onSubtitle=null}async init(){if(this.ctx)return;let t=window.AudioContext||window.webkitAudioContext;if(!t)return;let e=this.ctx=new t;this.master=e.createGain(),this.master.gain.value=.9;let i=e.createDynamicsCompressor();i.threshold.value=-14,i.ratio.value=4,this.master.connect(i),i.connect(e.destination),this.sfxBus=e.createGain(),this.sfxBus.connect(this.master),this.musicBus=e.createGain(),this.musicBus.gain.value=0,this.musicBus.connect(this.master),this.voiceBus=e.createGain(),this.voiceBus.gain.value=1.15,this.voiceBus.connect(this.master),this.eng={g:e.createGain(),f:e.createBiquadFilter(),o:[]},this.eng.g.gain.value=0,this.eng.f.type="lowpass",this.eng.f.frequency.value=400,this.eng.f.Q.value=1.5,this.eng.f.connect(this.eng.g),this.eng.g.connect(this.sfxBus);for(let[o,l,h]of[["sawtooth",0,.5],["sawtooth",9,.35],["square",-1200,.4]]){let u=e.createOscillator(),f=e.createGain();u.type=o,u.detune.value=l,f.gain.value=h,u.connect(f),f.connect(this.eng.f),u.start(),this.eng.o.push(u)}let n=e.createBuffer(1,e.sampleRate*2,e.sampleRate),r=n.getChannelData(0);for(let o=0;o<r.length;o++)r[o]=Math.random()*2-1;let a=(o,l,h)=>{let u=e.createBufferSource();u.buffer=n,u.loop=!0;let f=e.createBiquadFilter();f.type=o,f.frequency.value=l,f.Q.value=h;let c=e.createGain();return c.gain.value=0,u.connect(f),f.connect(c),c.connect(this.sfxBus),u.start(),{f,g:c}};this.skid=a("bandpass",1900,6),this.wind=a("lowpass",500,.5),this.gear=1,this.rpm=0,this.loadAll()}async load(t){try{let e=await fetch("audio/"+t+".mp3");if(!e.ok)return;let i=await e.arrayBuffer();this.buf[t]=await this.ctx.decodeAudioData(i)}catch{}}loadAll(){for(let t of $y)this.load(t).then(()=>{t==="city"&&this.loop("city",0),t==="rain"&&this.loop("rain",0),t==="siren"&&this.loop("siren",0),(t==="panic"||t==="cheer"||t==="murmur")&&this.loop(t,0)})}play(t,e=1,i=1){if(!this.ctx||!this.buf[t])return null;let n=this.ctx.createBufferSource();n.buffer=this.buf[t],n.playbackRate.value=i;let r=this.ctx.createGain();return r.gain.value=e,n.connect(r),r.connect(this.sfxBus),n.start(),n}loop(t,e){if(!this.ctx||!this.buf[t]||this.loops[t])return;let i=this.ctx.createBufferSource();i.buffer=this.buf[t],i.loop=!0;let n=this.ctx.createGain();n.gain.value=e,i.connect(n),n.connect(this.sfxBus),i.start(),this.loops[t]=n}setLoop(t,e){let i=this.loops[t];i&&i.gain.setTargetAtTime(e,this.ctx.currentTime,.25)}crash(t){this.play(t>14?"crash1":Gt(["crash2","crash3","crash2"]),tt(t/16,.15,1),nt(.9,1.15))}blip(t=880,e=.08,i=.12,n="square"){if(!this.ctx)return;let r=this.ctx,a=r.createOscillator(),o=r.createGain();a.type=n,a.frequency.value=t,o.gain.setValueAtTime(i,r.currentTime),o.gain.exponentialRampToValueAtTime(.001,r.currentTime+e),a.connect(o),o.connect(this.sfxBus),a.start(),a.stop(r.currentTime+e+.02)}say(t,e,i="WREN"){this.voiceQ.push({id:t,text:e,who:i}),this.pump()}async pump(){if(this.voicePlaying||!this.voiceQ.length)return;let t=this.voiceQ.shift();this.voicePlaying=!0;let e=Math.max(2.5,t.text.length*.06);if(this.ctx){this.buf[t.id]||await this.load(t.id);let i=this.buf[t.id];if(i){let n=this.ctx.createBufferSource();n.buffer=i,n.connect(this.voiceBus),n.start(),e=i.duration+.3,this.duck=1}}this.onSubtitle&&t.text&&this.onSubtitle(t.who,t.text,e),setTimeout(()=>{this.voicePlaying=!1,this.duck=0,this.pump()},e*1e3)}async setStation(t){if(!this.ctx)return;if(this.station=t,this.musicSrc){try{this.musicSrc.stop()}catch{}this.musicSrc=null}if(t<0)return;let e=Mh[t];if(this.buf[e.id]||await this.load(e.id),this.station!==t||!this.buf[e.id])return;let i=this.ctx.createBufferSource();if(i.buffer=this.buf[e.id],i.loop=!0,i.connect(this.musicBus),i.start(0,Math.random()*Math.max(1,i.buffer.duration-5)),this.musicSrc=i,this.buf[e.ident]||await this.load(e.ident),this.buf[e.ident]&&this.station===t){let n=this.ctx.createBufferSource();n.buffer=this.buf[e.ident];let r=this.ctx.createGain();r.gain.value=.9,n.connect(r),r.connect(this.musicBus),n.start(this.ctx.currentTime+.6)}}nextStation(){let t=this.station+1>=Mh.length?-1:this.station+1;return this.setStation(t),t<0?"RADIO OFF":Mh[t].name}setMuted(t){this.muted=t,this.master&&(this.master.gain.value=t?0:.9)}update(t,e){if(!this.ctx)return;let i=this.ctx.currentTime;if(e.inCar){let r=e.max,a=5,o=tt(Math.abs(e.speed)/r,0,1.2),l=o*a,h=tt(Math.floor(l),0,a-1),u=tt(l-h,0,1.3),f=.25+(h===0?u*.75:.42+u*.58)+(e.airborne?.3:0)+(e.slip>.3&&e.throttle?.15:0);this.rpm=ie(this.rpm,e.engineOn?f:0,h!==this.gear?5:9,t),this.gear=h;let c=46+this.rpm*132*(e.boost?1.08:1);for(let p of this.eng.o)p.frequency.setTargetAtTime(c,i,.03);this.eng.f.frequency.setTargetAtTime(240+this.rpm*1500+(e.throttle?900:0),i,.05),this.eng.g.gain.setTargetAtTime(e.engineOn?.05+(e.throttle?.075:.02)+this.rpm*.03:0,i,.06),this.skid.g.gain.setTargetAtTime(tt((e.slip-.16)*.9,0,.26)*(Math.abs(e.speed)>5&&!e.airborne?1:0)*(e.wet?.4:1),i,.05),this.skid.f.frequency.setTargetAtTime(1500+Math.abs(e.speed)*22,i,.1)}else this.eng.g.gain.setTargetAtTime(0,i,.1),this.skid.g.gain.setTargetAtTime(0,i,.05);this.wind.g.gain.setTargetAtTime(tt(Math.abs(e.speed)/60,0,1)**2*.2,i,.1),this.wind.f.frequency.setTargetAtTime(300+Math.abs(e.speed)*14,i,.1),this.setLoop("city",e.inCar?.08:.2);let n=e.inCar?.45:1;this.setLoop("panic",(e.panic||0)*.5*n),this.setLoop("cheer",(e.joy||0)*.45*n),this.setLoop("murmur",(e.calm||0)*.16*n),this.setLoop("rain",e.rain*.5),this.setLoop("siren",e.siren),this.musicBus.gain.setTargetAtTime(e.inCar&&this.station>=0?this.duck?.14:.42:0,i,.3)}};var Ro=class{constructor(){this.keys=new Set,this.edges=new Set,this.orbit={dx:0,dy:0,active:!1,t:99},this.touch={x:0,y:0,on:!1,btn:{}},this.isTouch=!1,this.padPrev=[],addEventListener("keydown",c=>{c.target.tagName!=="INPUT"&&(this.keys.has(c.code)||this.edges.add(c.code),this.keys.add(c.code),["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Tab"].includes(c.code)&&c.preventDefault())}),addEventListener("keyup",c=>this.keys.delete(c.code)),addEventListener("blur",()=>this.keys.clear());let t=document.getElementById("game"),e=0,i=0,n=0;t.addEventListener("mousedown",c=>{this.orbit.active=!0,e=c.clientX,i=c.clientY,n=performance.now()}),addEventListener("mouseup",c=>{this.orbit.active&&Math.hypot(c.clientX-e,c.clientY-i)<6&&performance.now()-n<350&&this.edges.add("KeyF"),this.orbit.active=!1}),addEventListener("mousemove",c=>{this.orbit.active&&(this.orbit.dx+=c.movementX,this.orbit.dy+=c.movementY,this.orbit.t=0)}),addEventListener("touchstart",()=>{this.isTouch||(this.isTouch=!0,document.body.classList.add("touch"))},{passive:!0});let r=document.getElementById("stick"),a=document.getElementById("knob"),o=null,l=0,h=0,u=c=>{let p=c.clientX-l,m=c.clientY-h,x=Math.hypot(p,m),g=50,d=x>g?g/x:1;this.touch.x=p*d/g,this.touch.y=-m*d/g,a.firstElementChild.style.transform=`translate(${p*d}px,${m*d}px)`};r.addEventListener("touchstart",c=>{let p=c.changedTouches[0];o=p.identifier,l=p.clientX,h=p.clientY;let m=r.getBoundingClientRect();a.style.display="block",a.style.left=l-m.left+"px",a.style.top=h-m.top+"px",this.touch.on=!0,c.preventDefault()},{passive:!1}),r.addEventListener("touchmove",c=>{for(let p of c.changedTouches)p.identifier===o&&u(p);c.preventDefault()},{passive:!1});let f=c=>{for(let p of c.changedTouches)p.identifier===o&&(o=null,this.touch.x=this.touch.y=0,this.touch.on=!1,a.style.display="none",a.firstElementChild.style.transform="")};r.addEventListener("touchend",f),r.addEventListener("touchcancel",f);for(let[c,p,m]of[["tGas","gas"],["tBrk","brake"],["tHb","hand","KeyF"],["tBst","boost"],["tUse","use","KeyE"],["tRad","radio","KeyR"],["tPause","pause","Escape"]]){let x=document.getElementById(c);x.addEventListener("touchstart",d=>{this.touch.btn[p]=!0,x.classList.add("act"),m&&this.edges.add(m),d.preventDefault()},{passive:!1});let g=()=>{this.touch.btn[p]=!1,x.classList.remove("act")};x.addEventListener("touchend",g),x.addEventListener("touchcancel",g)}}hit(t){return this.edges.has(t)}read(){let t=this.keys,e=this.touch,i=e.btn,n=(...h)=>h.some(u=>t.has(u)),r=(n("KeyD","ArrowRight")?1:0)-(n("KeyA","ArrowLeft")?1:0),a=(n("KeyW","ArrowUp")?1:0)-(n("KeyS","ArrowDown")?1:0),o={steer:r,throttle:Math.max(0,a),brake:Math.max(0,-a),hand:t.has("Space"),boost:n("ShiftLeft","ShiftRight"),moveX:r,moveY:a,sprint:n("ShiftLeft","ShiftRight"),jump:this.edges.has("Space"),punch:this.edges.has("KeyF"),lookBack:t.has("KeyC"),horn:t.has("KeyH")};this.isTouch&&(o.steer=tt(o.steer+e.x*1.25,-1,1),i.gas&&(o.throttle=1),i.brake&&(o.brake=1),i.hand&&(o.hand=!0),i.boost&&(o.boost=!0,o.sprint=!0),o.moveX=tt(o.moveX+e.x,-1,1),o.moveY=tt(o.moveY+e.y,-1,1),Math.hypot(e.x,e.y)>.92&&(o.sprint=!0));let l=navigator.getGamepads?navigator.getGamepads():[];for(let h of l){if(!h||!h.connected||h.axes.length<2)continue;let u=x=>Math.abs(x)<.14?0:x,f=x=>h.buttons[x]?h.buttons[x].value:0,c=u(h.axes[0]),p=u(h.axes[1]);if(c&&(o.steer=tt(c*1.1,-1,1),o.moveX=c),p&&(o.moveY=-p),f(7)>.05&&(o.throttle=f(7)),f(6)>.05&&(o.brake=f(6)),f(0)&&(o.hand=!0),(f(2)||f(5))&&(o.boost=!0,o.sprint=!0),h.axes.length>=4){let x=u(h.axes[2]),g=u(h.axes[3]);(x||g)&&(this.orbit.dx+=x*14,this.orbit.dy+=g*8,this.orbit.t=0)}let m={3:"KeyE",9:"Escape",4:"KeyR",1:"KeyC",12:"KeyH",2:"KeyF"};for(let x in m){let g=f(+x)>.5;g&&!this.padPrev[x]&&(this.edges.add(m[x]),+x==0&&(o.jump=!0)),this.padPrev[x]=g}f(1)>.5&&(o.lookBack=!0);break}return o}endFrame(){this.edges.clear()}};var ir=(s,t,e,i=4.6)=>{let n=ge(s),r=ge(t),a=36+i;return e==="n"?{x:n,z:r-a}:e==="s"?{x:n,z:r+a}:e==="e"?{x:n+a,z:r}:{x:n-a,z:r}},nr=s=>(s=Math.max(0,Math.ceil(s)),Math.floor(s/60)+":"+String(s%60).padStart(2,"0"));function nd(s,t,e,i,n){let r=s.focus,a=e.nav,o=!1;if((!a||a.pts.length&&Math.hypot(a.pts[0][0]-t.x,a.pts[0][1]-t.z)>130)&&(a=e.nav={node:[mi(t.x),mi(t.z)],prev:null,pts:[],f:[0,0]},o=!e.placed),xh(a,t),!a.pts.length){let[h,u]=a.node,f=a.prev||[h,u],c=null,p=-1e9;for(let[m,x]of[[1,0],[-1,0],[0,1],[0,-1]]){let g=h+m,d=u+x;if(g<0||d<0||g>=ue||d>=ue||g===f[0]&&d===f[1])continue;let _=Math.hypot($t(g)-r.x,$t(d)-r.z)+nt(0,60)-(g===0||d===0||g===ue-1||d===ue-1?30:0);_>p&&(p=_,c=[g,d])}gh(a,c||f),o&&(e.placed=!0,t.place(a.pts[0][0],a.pts[0][1],Math.atan2(a.f[0],a.f[1])))}let l=a.pts[0];t.driveTo(l[0],l[1],n,i,{avoid:!0,ignore:s.player.car})}var zr=[{title:"Borrowed Time",pay:8,brief:["m1_brief","There's a red coupe parked by the Exchange tower. Its owner is in a very long meeting. Bring it to my garage before he's out, and keep it pretty."],passLine:["m1_pass","Not a scratch I can't buff out. You'll do."],start(s,t){let e=s.g,i=ge(4)+6,n=ge(3)+30.5;t.car=s.own(e.spawnCar("coupe",i,n,Math.PI/2,12597547)),t.car.label="THE COUPE",t.car.keep=!0,t.mk=s.mark(i,n,{r:2.6}),t.left=100},update(s,t,e){let i=s.g,n=i.player;if(t.stage===0){i.hud.objective("Take the red coupe by the Exchange tower");return}t.left-=e;let r=t.car.health/t.car.T.hp;if(t.left<=0)return s.fail("The owner came back");if(r<.4)return s.fail("Too much damage");i.hud.objective(n.car===t.car?"Deliver it to Wren's garage, in one piece":"Get back in the coupe",nr(t.left),(r-.4)/.6),n.car===t.car&&i.inMarker(t.mk)&&t.car.speed<7&&s.pass()},on(s,t,e,i){let n=s.g;e==="enter"&&i===t.car&&t.stage===0&&(t.stage=1,t.mk.remove(),t.mk=s.mark(n.garage.x,n.garage.z),n.setHeat(1),n.hud.toast("Car alarm: the police have your plate","red",3)),(e==="wrecked"||e==="sunk")&&i===t.car&&s.fail("The coupe is ruined")}},{title:"Four Drops",pay:10,brief:["m2_brief","Four packages, four addresses, and a client who counts seconds. Any car will do. Go."],passLine:["m2_pass","Four for four. The client says thank you, which is rare."],start(s,t){t.drops=[ir(6,1,"s"),ir(1,1,"e"),ir(2,5,"n"),ir(5,6,"w")].map(e=>s.mark(e.x,e.z,{r:3.2})),t.left=170,t.n=0},update(s,t,e){let i=s.g;if(t.left-=e,t.left<=0)return s.fail("Too slow");for(let n of t.drops)!n.done&&i.inMarker(n)&&i.focusSpeed<16&&(n.done=!0,n.remove(),t.n++,i.audio.play("pickup",.7),i.hud.feed(`DROP ${t.n} OF 4`,"up"),t.left+=8);i.hud.objective(`Make the four drops (${t.n}/4)`,nr(t.left)),t.n>=4&&s.pass()}},{title:"Getaway",pay:14,brief:["m3_brief","Some friends of mine are making a withdrawal at the bank. Park outside, keep the engine running, and when they get in, you disappear."],passLine:["m3_pass","Everyone home, nobody followed. That's the job."],start(s,t){let e=t.bank=ir(2,4,"s");t.mk=s.mark(e.x,e.z),t.wait=0},update(s,t,e){let i=s.g,n=i.player;if(t.stage===0){let r=n.car&&i.inMarker(t.mk)&&n.car.speed<1.5;t.wait=r?t.wait+e:Math.max(0,t.wait-e*2),i.hud.objective(r?"Keep the engine running":"Park outside the bank, in a car","",r?t.wait/5:null),t.wait>=5&&(t.stage=1,t.car=n.car,t.car.keep=!0,t.t1=0,t.mk.remove(),t.crew=[0,1,2].map(a=>{let o=Nr({shirt:1776929,pants:1776929,cap:1776929,bag:7035461});return i.scene.add(o.grp),{ch:o,x:t.bank.x-3+a*3,z:t.bank.z-6.5}}),i.audio.play("alert",.6))}else if(t.stage===1){t.t1+=e,i.cutscene=!1;let r=!0;for(let a of t.crew){let o=t.car.x-a.x,l=t.car.z-a.z,h=Math.hypot(o,l);h>1.6?(r=!1,a.x+=o/h*7*e,a.z+=l/h*7*e,Qf(a.ch,e,7),a.ch.grp.position.set(a.x,.16,a.z),a.ch.grp.rotation.y=Math.atan2(o,l)):a.ch.grp.visible=!1}if(i.hud.objective("They are getting in"),n.car!==t.car)return s.fail("You left your crew behind");if(r||t.t1>4){for(let o of t.crew)i.scene.remove(o.ch.grp);t.crew=null,t.stage=2,i.setHeat(3),i.audio.play("door",.7),i.audio.say("m3_mid","They're in. Lose the police, then get to the safehouse.");let a=ir(0,1,"e");t.mk=s.mark(a.x,a.z)}}else{let r=i.heat.level;i.hud.objective(r>0?"Lose the police":n.car===t.car?"Get to the safehouse in Old Town":"Get back in the getaway car"),r===0&&n.car===t.car&&i.inMarker(t.mk)&&t.car.speed<7&&s.pass()}},on(s,t,e,i){t.stage>=1&&(e==="wrecked"||e==="sunk")&&i===t.car&&s.fail("The getaway car is finished")},cleanup(s,t){if(t.crew)for(let e of t.crew)s.g.scene.remove(e.ch.grp)}},{title:"Repo",pay:16,brief:["m4_brief","A van full of my property is driving around town without me. Stop it. Firmly. Then bring it home."],passLine:["m4_pass","Everything's still in the boxes. Good."],start(s,t){let e=s.g,i=e.focus,n=tt(mi(i.x)+(i.x>0?-2:2),0,ue-1),r=tt(mi(i.z)+(i.z>0?-2:2),0,ue-1);t.van=s.own(e.spawnCar("van",$t(n),$t(r)+12,0,15263976)),t.van.mode="script",t.van.driver=!0,t.van.keep=!0,t.van.label="WREN'S VAN",t.van.health=150,t.van.locked=!0,t.blip={x:0,z:0,color:"#ff4d5e",r:8},e.blips.push(t.blip),t.left=260},update(s,t,e){let i=s.g,n=i.player,r=t.van;if(t.blip.x=r.x,t.blip.z=r.z,t.left-=e,t.left<=0)return s.fail("The van got away");if(t.stage===0){{let a=ne(r.x,r.z,i.focus.x,i.focus.z);nd(i,r,t,e,r.T.max*(a<3025?.84:a<28900?.68:.45))}i.hud.objective("Ram the van until it stops",nr(t.left),r.health/150)}else t.stage===1?(r.in.throttle=0,r.in.brake=1,i.hud.objective("Take the van",nr(t.left))):(i.hud.objective(n.car===r?"Bring it to Wren's garage":"Get back in the van",nr(t.left)),n.car===r&&i.inMarker(t.mk)&&r.speed<7&&s.pass())},on(s,t,e,i){let n=s.g,r=t.van;if(e==="ram"&&i.other===r&&t.stage===0&&i.imp>3&&(r.damage(i.imp*2.2),n.hud.feed("HIT","up")),e==="disabled"&&i===r&&t.stage===0&&(t.stage=1,r.mode="dyn",r.driver=!1,r.locked=!1,r.health=r.T.hp*.55,r.engineOn=!0,n.peds.eject(r),n.audio.say("m4_mid","That's it stopped. Take the van and bring it to the garage."),t.blip.color="#ffb347"),e==="enter"&&i===r&&t.stage===1){t.stage=2,t.mk=s.mark(n.garage.x,n.garage.z);let a=n.blips.indexOf(t.blip);a>=0&&n.blips.splice(a,1)}(e==="sunk"||e==="wrecked"&&t.stage===2)&&i===r&&s.fail("The van is gone")},cleanup(s,t){let e=s.g.blips.indexOf(t.blip);e>=0&&s.g.blips.splice(e,1),t.van&&(t.van.locked=!1)}},{title:"High Ground",pay:18,brief:["m5_brief","A courier of mine panicked and left eight bags all over the city, some of them in very silly places. You'll want speed, and a ramp or two."],passLine:["m5_pass","All eight. I'm almost impressed."],start(s,t){let e=s.g.world,i=e.exchange,n=ge(0)-16,r=ge(3)+16,a=Math.SQRT1_2,o=[[e.barge.x,1,e.barge.z-20],[ge(5)+16,8.5,ge(6)+14],[n+a*13,4.2,r+a*13],[e.bandstand.x,1.2,e.bandstand.z],[i.x+23,2,i.z+14.5],[Nt+70,0,$t(2)],[Nt-8,.16,-Nt+8],[$t(1),0,$t(1)]];t.bags=o.map(([l,h,u])=>{let f=s.mark(l,u,{r:1.8,h:14,y:h,color:3531007,blipColor:"#35e0ff",blipR:6});return f.by=h,f}),t.left=300,t.n=0},update(s,t,e){let i=s.g,n=i.player,r=n.car?n.car.y:n.y,a=i.focus;if(t.left-=e,t.left<=0)return s.fail("Out of time");for(let o of t.bags)!o.done&&ne(a.x,a.z,o.x,o.z)<4.2*4.2&&r>o.by-2&&r<o.by+6&&(o.done=!0,o.remove(),t.n++,i.audio.play("pickup",.8),i.hud.feed(`BAG ${t.n} OF 8`,"up"),i.fx.confetti(o.x,o.by+1,o.z,30,4),t.left+=6);i.hud.objective(`Collect the bags (${t.n}/8)`,nr(t.left)),t.n>=8&&s.pass()}},{title:"The Big One",pay:40,brief:["m6_brief","Last one. There's an armoured truck leaving the Exchange. Stop it, take it, and put it on the barge off the south pier. There's only one way onto that barge, and it isn't slow."],passLine:["m6_pass","You actually landed it. Take the rest of the day off. Take the truck, too."],start(s,t){let e=s.g,i=e.world.exchange;t.truck=s.own(e.spawnCar("armored",$t(4),i.z,Math.PI));let n=t.truck;n.mode="script",n.driver=!0,n.keep=!0,n.locked=!0,n.label="ARMOURED TRUCK",t.hp0=n.health=300,t.blip={x:0,z:0,color:"#ff4d5e",r:8},e.blips.push(t.blip),e.setHeat(2)},update(s,t,e){let i=s.g,n=i.player,r=t.truck,a=i.world;if(t.blip.x=r.x,t.blip.z=r.z,t.stage===0){{let o=ne(r.x,r.z,i.focus.x,i.focus.z);nd(i,r,t,e,r.T.max*(o<3600?.9:o<32400?.75:.5))}i.hud.objective("Ram the armoured truck until it stops","",r.health/t.hp0)}else if(t.stage===1)r.in.throttle=0,r.in.brake=1,i.hud.objective("Take the truck");else{i.hud.objective(n.car===r?"Jump the truck onto the barge off the south pier":"Get back in the truck");let o=a.barge;n.car===r&&r.grounded&&Math.abs(r.x-o.x)<15&&Math.abs(r.z-o.z)<45&&r.y>.6&&r.y<1.6&&s.pass()}},on(s,t,e,i){let n=s.g,r=t.truck;if(e==="ram"&&i.other===r&&t.stage===0&&i.imp>3&&(r.damage(i.imp*4),n.hud.feed("HIT","up")),e==="disabled"&&i===r&&t.stage===0&&(t.stage=1,r.mode="dyn",r.driver=!1,r.locked=!1,r.health=r.T.hp*.7,r.engineOn=!0,r.invuln=!1,n.peds.eject(r),n.audio.say("m6_mid","It's yours. South pier, the big ramp, and don't lift."),t.blip.color="#ffb347"),e==="enter"&&i===r&&t.stage===1){t.stage=2,n.setHeat(4);let a=n.world;t.mk=s.mark(a.pier.x,a.pier.z1-40,{r:5}),t.mk2=s.mark(a.barge.x,a.barge.z,{r:8,y:1,h:40});let o=n.blips.indexOf(t.blip);o>=0&&n.blips.splice(o,1)}e==="sunk"&&i===r&&s.fail("The truck is at the bottom of the bay"),e==="wrecked"&&i===r&&t.stage===2&&s.fail("The truck is finished")},cleanup(s,t){let e=s.g.blips.indexOf(t.blip);e>=0&&s.g.blips.splice(e,1),t.truck&&(t.truck.locked=!1)}}],Po=class{constructor(t){this.g=t,this.idx=0,this.active=null,this.offer=null,this.promptText=null,this.cool=0,this.done=!1}begin(){this.placeOffer()}placeOffer(){if(this.idx>=zr.length)return;let t=this.g;this.offer=t.addMarker(t.garage.x,t.garage.z-0,{color:16757575,r:3.4}),this.offerHint=12}mark(t,e,i){let n=this.g.addMarker(t,e,i);return this.active.marks.push(n),n}own(t){return this.active.cars.push(t),t}update(t){let e=this.g;if(this.promptText=null,this.active){this.active.t+=t,this.def.update(this,this.active,t);return}if(e.hud.objective(null),this.cool>0){this.cool-=t,this.cool<=0&&this.placeOffer();return}this.offer&&(e.inMarker(this.offer)&&e.focusSpeed<10?this.start():(this.idx===0||this.offerHint>0)&&(this.offerHint-=t,e.hud.objective(`Job ${this.idx+1} of ${zr.length}: see Wren at the garage (amber marker)`)))}start(){let t=this.g,e=this.def=zr[this.idx];this.offer.remove(),this.offer=null,this.active={t:0,stage:0,marks:[],cars:[]},e.start(this,this.active),t.hud.banner(e.title,`JOB ${this.idx+1} OF ${zr.length} \xB7 PAYS ${e.pay} ${t.tape.symbol} SHARES`,"",3.6),t.audio.say(e.brief[0],e.brief[1])}end(){let t=this.active,e=this.g;if(t){this.def.cleanup&&this.def.cleanup(this,t);for(let i of t.marks.slice())i.remove();for(let i of t.cars)i.keep=!1,i.locked=!1,e.player.car!==i&&!i.dead&&(i.mode==="script"&&(i.mode="dyn",i.driver=!1),e.wrecks.push(i));this.active=null,e.hud.objective(null),e.cutscene=!1}}pass(){let t=this.g,e=this.def;this.end(),t.shares+=e.pay,t.stats.jobs++,this.idx++,t.hud.banner("Job done",`+${e.pay} SHARES \xB7 ${Wi(e.pay*t.tape.state.price)} AT THE CURRENT PRICE`,"good",4),t.audio.play("pass",.7),t.audio.play("cash",.5),t.audio.say(e.passLine[0],e.passLine[1]),t.clearHeat(),this.idx>=zr.length?(this.done=!0,t.fireworks=24,setTimeout(()=>this.finale(),6500)):this.cool=7}fail(t,e){if(!this.active)return;let i=this.g;this.end(),e||(i.hud.banner("Job failed",t.toUpperCase(),"bad",3.2),i.audio.play("fail",.6)),this.cool=5}event(t,e){this.active&&this.def.on&&this.def.on(this,this.active,t,e)}finale(){let t=this.g,e=t.tape.state,i=t.shares*e.price,n=t.stats.t;document.getElementById("endline").innerHTML=`Six jobs done in ${t.tape.symbol} City. You hold <b>${t.shares.toFixed(1)} shares</b>, worth <b>${Wi(i)}</b> at ${Wi(e.price)}. What that is worth tomorrow is up to the tape.`,document.getElementById("endstats").innerHTML=[["Time",`${Math.floor(n/60)}m ${Math.floor(n%60)}s`],["Times busted",t.stats.busted],["Highest heat",t.stats.maxHeat+" of 5"],["Street furniture flattened",t.stats.props],["Longest air",t.stats.air.toFixed(1)+"s"],["Cars wrecked",t.stats.wrecks]].map(([r,a])=>`<div><b>${a}</b>${r}</div>`).join(""),document.getElementById("end").classList.add("on"),t.paused=!0}};var Zy={high:{shadow:2048,rain:1800,pr:1.5,peds:68,traffic:34,parked:10,kerb:38,bloom:!0},low:{shadow:1024,rain:700,pr:1,peds:32,traffic:22,parked:6,kerb:20,bloom:!0}},Jy={uniforms:{tDiffuse:{value:null},uVig:{value:.9},uCA:{value:0},uBlur:{value:0},uGrain:{value:.035},uTime:{value:0},uFlash:{value:0},uTint:{value:new ft(1,1,1)}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`uniform sampler2D tDiffuse; uniform float uVig,uCA,uBlur,uGrain,uTime,uFlash; uniform vec3 uTint; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))+uTime)*43758.5453); }
    void main(){ vec2 d = vUv-0.5; float r2 = dot(d,d); vec3 col;
      if(uBlur>0.002){ col=vec3(0.); for(int i=0;i<7;i++){ float t=float(i)/7.; col += texture2D(tDiffuse, vUv - d*uBlur*t*0.16*smoothstep(0.02,0.3,r2)).rgb; } col/=7.; } else col = texture2D(tDiffuse, vUv).rgb;
      if(uCA>0.002){ float ca = uCA*r2*0.03; col.r = texture2D(tDiffuse, vUv + d*ca).r; col.b = texture2D(tDiffuse, vUv - d*ca).b; }
      col *= 1. - r2*uVig; col *= uTint; col += (h(vUv*800.)-0.5)*uGrain*(0.3+col); col += uFlash;
      gl_FragColor = vec4(max(col,0.),1.); }`},Ky={exchange:"EXCHANGE DISTRICT",tower:"EXCHANGE DISTRICT",fin:"EXCHANGE DISTRICT",park:"THE COMMON",docks:"THE DOCKS",old:"OLD TOWN",mid:"MIDTOWN"},$n=[0,12,34,66,108,160],bh=class{constructor(t,e){this.tape=t,this.qname=e;let i=this.q=Zy[e],n=document.getElementById("game"),r=this.renderer=new La({canvas:n,antialias:!1,powerPreference:"high-performance"});r.info.autoReset=!1,r.shadowMap.enabled=!0,r.shadowMap.type=Vc,r.toneMapping=Lr,r.toneMappingExposure=1,this.pr=Math.min(window.devicePixelRatio||1,i.pr),r.setPixelRatio(this.pr),this.scene=new Xs,this.camera=new je(60,1,.3,4200),this.started=!1,this.paused=!1,this.focus={x:0,z:0},this.focusVel={x:0,z:0},this.focusSpeed=0,this.focusYaw=0,this.gripMul=1,this.trafficSpeed=1,this.density=1,this.cars=[],this.wrecks=[],this.blips=[],this.markers=[],this.sky=new yo(this.scene,r,i),this.env=this.sky.env,this.world=new go(this.scene,t,i),this.fx=new To(this),this.player=new So(this),this.input=new Ro,this.audio=new Co,this.hud=new Ao(this),this.audio.onSubtitle=(l,h,u)=>this.hud.subtitle(l,h,u),this.garage={x:ge(0)-16,z:ge(6)+36+4.6},this.station={x:$t(5)+12,z:ge(1)},this.player.place(this.garage.x-3.4,this.garage.z-8,Math.PI/2),this.focus.x=this.player.x,this.focus.z=this.player.z,this.traffic=new vo(this,i.traffic),this.police=new _o(this),this.peds=new bo(this,i.peds);let a=this.world.parking.slice().sort(()=>Math.random()-.5).slice(0,i.parked);for(let l of a){let h=new rn(this,Gt(["sedan","hatch","suv","coupe","coupe","van","sedan"]));h.place(l.x,l.z,l.yaw),h.mode="parked",this.cars.push(h)}{let l=new rn(this,"hatch",3046747);l.place(this.garage.x,this.garage.z-6.9,0),l.mode="parked",this.cars.push(l),this.starterCar=l}this.parking=new Mo(this,i.kerb),this.shares=20,this.boost=.5,this.heat={points:0,level:0,cool:0,cooling:!1,bustT:0,bustTime:2.4,crimeCd:{}},this.stats={busted:0,wrecks:0,props:0,air:0,jobs:0,startValue:0,maxHeat:0,t:0},this.camYaw=Math.PI/2,this.camPitch=0,this.orbitYaw=0,this.shake=0,this.timeScale=1,this.camPos=new L,this.camVel=new L,this.fov=60,this.flash=0,this.attractT=0,this.headlight=new eo(16773328,0,90,.62,.7,1.4),this.headlight.castShadow=!1,this.scene.add(this.headlight,this.headlight.target);let o=new qe(4,4,{type:bi,samples:e==="high"?4:0});this.composer=new co(r,o),this.composer.addPass(new ho(this.scene,this.camera)),this.bloom=new js(new rt(256,256),.5,.7,.92),this.composer.addPass(this.bloom),this.final=new Ks(Jy),this.composer.addPass(this.final),this.composer.addPass(new uo),this.missions=new Po(this),addEventListener("resize",()=>this.resize()),this.resize(),this.clock=new $s,this.frameMs=16,this.screenT=0,this.smokeT=0,this.hornCd=0,this.crashCd=0,this.propCd=0,this.nearCd=0,this.driftT=0,this.rainLine=!1,this.tape.update(0),this.hud.drawScreen(),r.setAnimationLoop(()=>this.frame())}resize(){let t=innerWidth,e=innerHeight;this.renderer.setPixelRatio(this.pr),this.renderer.setSize(t,e,!1),this.composer.setPixelRatio(this.pr),this.composer.setSize(t,e),this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),this.fx.resize(e*this.pr)}start(){this.started=!0,this.hud.show(!0),this.stats.startValue=this.shares*this.tape.state.price,this.audio.say("intro","You must be the new driver. I'm Wren. I find the work, you find the wheels. Come and see me when you've got some."),this.hud.toast("Take any car: walk up and press E. Talk with E, punch with F.","",7),this.missions.begin()}districtName(){let t=this.focus;if(Math.abs(t.x)>ve+8||Math.abs(t.z)>ve+8)return"WATERFRONT";let e=tt(Math.floor((t.x+ve)/He),0,7),i=tt(Math.floor((t.z+ve)/He),0,7),n=Wn(e,i);return n==="campus"?this.tape.symbol+" CAMPUS":Ky[n]}addMarker(t,e,i={}){let n=i.r||3.6,r=new ft(i.color||16757575),a=new ei,o=i.y??this.world.groundAt(t,e,i.yq??1),l=new Bt(new $a(n,.16,8,40).rotateX(Math.PI/2),new he({color:r.clone().multiplyScalar(2.2),toneMapped:!1})),h=i.h||30,u={value:1},f=(x,g)=>new ye({transparent:!0,depthWrite:!1,side:li,blending:ci,uniforms:{uCol:{value:r},uH:{value:x},uK:{value:g},uFade:u},vertexShader:"varying float vy; void main(){ vy = position.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:"uniform vec3 uCol; uniform float uH, uK, uFade; varying float vy; void main(){ float a = pow(1.-vy/uH, 2.0)*uK*uFade; gl_FragColor = vec4(uCol*a, 1.); }"}),c=new Bt(new Ae(n*.96,n*.96,2.4,28,1,!0).translate(0,1.2,0),f(2.4,.3)),p=new Bt(new Ae(.3,.3,h,8,1,!0).translate(0,h/2,0),f(h,.9));a.add(p),a.add(l,c),a.position.set(t,o+.25,e),this.scene.add(a);let m={x:t,z:e,y:o,r:n,g:a,ring:l,fade:u,t:0,blip:i.blip===!1?null:{x:t,z:e,color:i.blipColor||"#ffb347",r:i.blipR||7},remove:()=>{this.scene.remove(a);let x=this.markers.indexOf(m);if(x>=0&&this.markers.splice(x,1),m.blip){let g=this.blips.indexOf(m.blip);g>=0&&this.blips.splice(g,1)}}};return m.blip&&this.blips.push(m.blip),this.markers.push(m),m}inMarker(t,e=0){let i=this.focus,n=this.player.car?this.player.car.y:this.player.y;return ne(i.x,i.z,t.x,t.z)<(t.r+e)*(t.r+e)&&Math.abs(n-t.y)<4}spawnCar(t,e,i,n,r){let a=new rn(this,t,r);return a.place(e,i,n),a.mode="parked",this.cars.push(a),a}removeCar(t){if(!t||t.dead)return;this.player.car===t&&this.player.exit(),t.dispose();let e=this.cars.indexOf(t);e>=0&&this.cars.splice(e,1),this.traffic.release(t)}crime(t,e,i=.6){let n=this.heat,r=this.stats.t;if(e&&n.crimeCd[e]>r)return;e&&(n.crimeCd[e]=r+i);let a=this.focus,o=this.police.units.length>0&&this.police.closeDist<90;if(!o){for(let h of this.traffic.cars)if(h.type==="police"&&ne(h.x,h.z,a.x,a.z)<5625){o=!0;break}}let l=this.tape.state;n.points+=t*(o?1:.4)*(1+.9*l.bear-.3*l.bull),n.cool=0,this.police.report(a.x,a.z)}setHeat(t){this.police.report(this.focus.x,this.focus.z),this.heat.points=Math.max(this.heat.points,$n[t]+(t<5?($n[t+1]-$n[t])*.45:10)),this.heat.cool=0}clearHeat(){this.heat.points=0,this.heat.level=0,this.heat.cool=0,this.heat.bustT=0,this.police.clear()}updateHeat(t){let e=this.heat,i=this.tape.state,n=e.level;e.points=tt(e.points,0,200);let r=0;for(let l=1;l<=5;l++)e.points>=$n[l]&&(r=l);if(r>0){this.police.seen?e.cool=0:e.cool+=t;let l=5.5*(1+1.1*i.bear-.4*i.bull);e.cooling=e.cool>l,e.cooling&&(e.points-=t*10*(1+i.bull)/(1+1.2*i.bear),e.points<$n[r]&&(e.points=r>1?$n[r]-.5:0,e.cool=l*.5))}else e.points=Math.max(0,e.points-t*1.6),e.cooling=!1;r=0;for(let l=1;l<=5;l++)e.points>=$n[l]&&(r=l);e.level=r,r>n&&(this.audio.play("alert",.5),this.stats.maxHeat=Math.max(this.stats.maxHeat,r),n===0&&this.hud.toast("WANTED","red",2)),r===0&&n>0&&(this.hud.toast("You lost them","green",2.5),this.audio.play("pickup",.5),this.police.clear());let a=this.focusSpeed<2.4,o=this.police.closeDist<(this.player.onFoot?5:7.5);r>0&&a&&o?e.bustT+=t*(this.player.onFoot?1.5:1):e.bustT=Math.max(0,e.bustT-t*1.6),e.bustT>=e.bustTime&&this.busted()}busted(){this.respawning||(this.respawning=!0,this.stats.busted++,this.audio.play("bust",.9),this.hud.banner("Busted","BAIL COSTS 12% OF YOUR SHARES","bad",3.4),this.hud.fade(!0),this.missions.fail("busted",!0),setTimeout(()=>{this.player.car&&this.player.exit(),this.shares*=.88,this.clearHeat();for(let t of this.police.units.slice())t.dispose(),this.cars.splice(this.cars.indexOf(t),1);this.police.units.length=0,this.player.place(this.station.x,this.station.z,Math.PI/2),this.snapCamera(),this.hud.fade(!1),this.respawning=!1,this.audio.say("busted","I've posted your bail. It's coming out of your shares.")},1500))}rescue(t){this.respawning||(this.respawning=!0,this.hud.fade(!0),setTimeout(()=>{let e=this.focus,i=tt(e.x,-ve,ve),n=tt(e.z,-ve,ve);Math.abs(e.x)>Math.abs(e.z)?i=Gi(e.x)*(ve+14):n=Gi(e.z)*(ve+14),this.player.place(i,n,Math.atan2(-i,-n)),this.snapCamera(),this.hud.fade(!1),this.respawning=!1,t&&this.hud.toast(t,"",3)},900))}onCarImpact(t,e,i,n){let r=t===this.player.car;e>6&&t.damage((e-5)*(r?.7:1.5)),r&&(this.shake=Math.min(1.2,this.shake+e*.035),this.missions.event("impact",e)),this.crashCd<=0&&ne(i,n,this.focus.x,this.focus.z)<4900&&(this.audio.crash(r?e:e*.5),this.crashCd=.14),e>3&&this.fx.sparks(i,t.y+.3,n,0,0,Math.min(16,3+e),5)}onCarsCollide(t,e,i){t.sleep=0,e.sleep=0;let n=this.player.car,r=t===n||e===n;if(i>3.5){let l=(i-3)*.9;t.damage(l*Math.min(1.6,e.T.mass/1600)*(t===n?.5:1)),e.damage(l*Math.min(1.6,t.T.mass/1600)*(e===n?.5:1))}for(let l of[t,e])l.mode==="ai"&&i>2.4&&this.traffic.knock(l),l.mode==="parked"&&i>1&&(l.mode="dyn");let a=(t.x+e.x)/2,o=(t.z+e.z)/2;if(i>2.5&&this.crashCd<=0&&ne(a,o,this.focus.x,this.focus.z)<6400&&(this.audio.crash(r?i:i*.6),this.crashCd=.14,this.fx.sparks(a,t.y+.6,o,0,0,Math.min(18,4+i),6)),r){let l=t===n?e:t;this.shake=Math.min(1.3,this.shake+i*.04),i>4&&(l.mode==="chase"||l.type==="police"||l.type==="cruiser"?n.fwdSpeed>7&&(l.x-n.x)*Math.sin(n.yaw)+(l.z-n.z)*Math.cos(n.yaw)>.8&&this.crime(8,"ramcop",2.5):(l.driver||l.wasAgent)&&this.crime(4,"ram",1.5)),this.missions.event("ram",{other:l,imp:i})}}onCarLand(t,e,i){t===this.player.car&&(this.shake=Math.min(1.4,this.shake+e*.05),this.audio.play("land",tt(e/16,.2,1)),this.fx.dust(t.x,t.y+.2,t.z,10),i>.85&&(this.stats.air=Math.max(this.stats.air,i),this.hud.feed(`AIR ${i.toFixed(1)}s`,"up"),this.boost=Math.min(1,this.boost+i*.22),this.missions.event("air",i)),e>13&&t.damage((e-13)*2))}onCarSunk(t){t.sunk||(t.sunk=!0,this.fx.splash(t.x,0,t.z,60,12),ne(t.x,t.z,this.focus.x,this.focus.z)<22500&&this.audio.play("splash",.9),t===this.player.car&&(this.missions.event("sunk",t),this.player.exit(),this.player.x=t.x,this.player.z=t.z,this.rescue("Fished out. The car was not.")),t.mode!=="chase"&&t.mode!=="retire"&&!t.wasAgent&&t.mode!=="ai"&&(t.mode="dyn",setTimeout(()=>this.removeCar(t),1500)))}onCarWrecked(t){this.stats.wrecks++,t===this.player.car?(this.hud.toast("Engine dead. Find another car.","red",4),this.missions.event("wrecked",t)):this.missions.event("disabled",t),this.wrecks.includes(t)||this.wrecks.push(t)}onPlayerPunch(){let t=this.player,e=this.peds.punch(t.x,t.z,t.yaw);if(!e){this.audio.play("swing",.5,nt(.9,1.1));return}this.audio.play(Gt(["punch1","punch2"]),.8,nt(.9,1.1)),Math.random()<.6&&this.audio.play(e.hp<=0?"oof":Gt(["oof","hey"]),.6,nt(.9,1.2)),this.shake=Math.min(1,this.shake+.25),this.fx.dust(e.x,e.y+1.3,e.z,4),this.stats.punches=(this.stats.punches||0)+1,this.crime(e.hp<=0?7:4.5,"assault",.5)}onPlayerHurt(t,e,i){let n=this.player;!n.onFoot||this.respawning||(n.hurt(t,e,i),this.audio.play(Gt(["punch1","punch2"]),.9),this.audio.play("oof",.5),this.shake=Math.min(1.2,this.shake+.5),this.flash=.1,n.health<=0&&(n.health=60,this.shares*=.95,this.rescue("Knocked out. The clinic took 5% of your shares.")))}onPedScare(t,e){e===this.player.car&&(this.crime(3.5,"ped",.5),this.hud.feed("CLOSE CALL"))}onPlayerHit(t,e){this.shake=1,this.audio.crash(8)}onPlayerSwim(){this.fx.splash(this.player.x,0,this.player.z,20,6),this.audio.play("splash",.5),this.rescue("You can drive. You cannot swim.")}snapCamera(){let t=this.player;this.focus.x=t.x,this.focus.z=t.z,this.camYaw=t.yaw,this.camPos.set(t.x-Math.sin(t.yaw)*6,t.y+3,t.z-Math.cos(t.yaw)*6)}capture(t,e=2){if(this.capturing=!0,!this.paused)for(let i=0;i<e;i++){let n=new Set(this.input.edges);if(this.update(t/e*this.timeScale,t/e),this.input.endFrame(),i===0&&e>1)for(let r of n)r.startsWith("hold:")&&this.input.edges.add(r)}this.renderer.info.reset(),this.composer.render()}frame(){if(this.capturing)return;let t=tt(this.clock.getDelta(),.001,.05);if(this.frameMs=ce(this.frameMs,t*1e3,.05),(this.input.hit("Escape")||this.input.hit("KeyP"))&&this.togglePause(),!this.paused){let e=t*this.timeScale;this.update(e,t)}this.input.endFrame(),this.renderer.info.reset(),this.composer.render(),this.adapt(t)}sim(t,e,i){if(this.testInp=e||null,i)for(let r of i)this.input.edges.add(r);let n=Math.round(t*60);for(let r=0;r<n;r++)this.update(1/60,1/60),this.input.endFrame()}adapt(t){if(this.adaptT=(this.adaptT||0)+t,this.adaptT<2.5)return;this.adaptT=0;let e=Math.min(window.devicePixelRatio||1,this.q.pr);this.frameMs>26&&this.pr>.6?(this.pr=Math.max(.6,this.pr-.15),this.resize()):this.frameMs<14&&this.pr<e&&(this.pr=Math.min(e,this.pr+.1),this.resize())}togglePause(t){this.started&&(this.paused=t??!this.paused,document.getElementById("pause").classList.toggle("on",this.paused),this.audio.ctx&&(this.paused?this.audio.ctx.suspend():this.audio.ctx.resume()))}update(t,e){let i=this.testInp?Object.assign(this.input.read(),this.testInp):this.input.read(),n=this.player,r=this.world,a=this.tape.state;this.stats.t+=t,this.tape.update(this.started?t:t*.5);for(let d of this.tape.events.splice(0))this.tapeEvent(d);let o=ce(1,.8,this.env.wet)*ce(1,.93,a.storm);if(this.gripMul=o,this.density=tt(.72+.3*a.volRatio,.65,1.3),this.traffic.target=Math.round(this.q.traffic*this.density),this.traffic.cars.length>this.traffic.target+2){let d=this.traffic.cars.find(_=>_.mode==="ai"&&_.type!=="police"&&ne(_.x,_.z,this.focus.x,this.focus.z)>28900);d&&this.removeCar(d)}this.started&&!this.respawning&&((this.input.hit("KeyE")||this.input.hit("Enter"))&&this.useKey(),this.input.hit("KeyR")&&n.car&&this.hud.radio(this.audio.nextStation()),this.input.hit("KeyN")&&this.tape.skipToNextPhase(),this.input.hit("KeyT")&&this.unstick(),i.horn&&this.hornCd<=0&&n.car&&(this.audio.play("horn",.6),this.hornCd=.5)),this.hornCd-=t,this.crashCd-=t,this.propCd-=t,this.nearCd-=t;let l=n.car;if(l){let d=l.in,_=this.started&&!this.respawning&&!this.cutscene;d.steer=_?i.steer:0,d.throttle=_?i.throttle:0,d.brake=_?i.brake:1,d.hand=_?i.hand:!1,d.boost=_&&i.boost&&this.boost>.02&&i.throttle>0,d.boost?this.boost=Math.max(0,this.boost-t*.3):this.boost=Math.min(1,this.boost+t*.035),l.physics(t),l.slip>.32&&l.speed>11&&l.grounded?(this.driftT+=t,this.boost=Math.min(1,this.boost+t*.12),this.driftT>1.2&&(this.hud.feed("DRIFT","up"),this.driftT=-1.5)):this.driftT>0?this.driftT=0:this.driftT=Math.min(0,this.driftT+t),!l.grounded&&l.air>.5?this.timeScale=ie(this.timeScale,.62,6,e):this.timeScale=ie(this.timeScale,1,5,e),this.focus.x=l.x,this.focus.z=l.z,this.focusVel.x=l.vx,this.focusVel.z=l.vz,this.focusSpeed=l.speed,this.focusYaw=l.yaw}else this.timeScale=ie(this.timeScale,1,5,e),this.started&&!this.respawning&&!this.cutscene?n.update(t,i,this.camYaw):n.update(t,{moveX:0,moveY:0},this.camYaw),this.focus.x=n.x,this.focus.z=n.z,this.focusVel.x=n.vx,this.focusVel.z=n.vz,this.focusSpeed=n.moveSpeed,this.focusYaw=n.yaw;this.traffic.update(t);for(let d of this.cars)if(!(d===l||d.mode==="ai"||d.mode==="chase"||d.mode==="retire")){if(d.mode==="script"){d.physics(t);continue}if(d.speed<.15&&d.grounded&&Math.abs(d.yawRate)<.05){if(d.sleep+=t,d.sleep>.6){d.vx=d.vz=0,d.yawRate=0;continue}}else d.sleep=0;d.physics(t)}this.parking.update(t),this.police.update(t,this.started?this.heat.level:0,a);let h=this.cars;for(let d=0;d<h.length;d++){let _=h[d];for(let y=d+1;y<h.length;y++){let v=h[y];_.mode==="ai"&&v.mode==="ai"||Math.abs(_.x-v.x)>8||Math.abs(_.z-v.z)>8||(_.mode==="parked"||_.sleep>.6)&&(v.mode==="parked"||v.sleep>.6)||Xf(_,v,this)}}if(l&&l.speed>16&&this.nearCd<=0)for(let d of h){if(d===l||d.mode!=="ai")continue;let _=ne(d.x,d.z,l.x,l.z);if(_<3.6*3.6&&_>2.2*2.2){this.hud.feed("NEAR MISS","up"),this.boost=Math.min(1,this.boost+.14),this.nearCd=1.2;break}}for(let d of h){if(d.mode==="ai"||d.sleep>.6)continue;let _=d.speed;if(_<2.5||d.y>1)continue;let y=r.cell(d.x,d.z);if(!y)continue;let v=Math.sin(d.yaw),w=Math.cos(d.yaw);for(let S of y.props){if(!S.alive||sn[S.type].solid)continue;let A=!1;for(let b of d.offs){let M=d.r+S.r;if(ne(S.x,S.z,d.x+v*b,d.z+w*b)<M*M){A=!0;break}}if(!A)continue;r.smashProp(S),this.fx.debrisFrom(S,d.vx,d.vz,_);let C=sn[S.type].mass/d.T.mass;d.vx*=1-C*4,d.vz*=1-C*4,S.type==="hydrant"&&this.fx.geyser(S.x,S.z),d===l&&(this.stats.props++,this.shake=Math.min(1,this.shake+.12+C*6),this.crime(S.type==="lamp"?2.2:1.1,null),S.type==="lamp"&&l.damage(4)),this.propCd<=0&&ne(S.x,S.z,this.focus.x,this.focus.z)<3600&&(this.audio.play(S.type==="lamp"||S.type==="bin"||S.type==="mailbox"||S.type==="meter"?"clatter":"smash",d===l?.55:.25,nt(.85,1.2)),this.propCd=.12)}}let u=this.camera.position;this.smokeT-=t;let f=this.smokeT<=0;f&&(this.smokeT=.05);for(let d of h){let _=ne(d.x,d.z,u.x,u.z);if(d.mesh.visible=_<260*260,!d.mesh.visible||(d.sync(t),!f||_>16900))continue;let y=Math.sin(d.yaw),v=Math.cos(d.yaw),w=d.T;if(d.health<w.hp*.45&&this.fx.smoke(d.x+y*w.L*.35,d.y+1,d.z+v*w.L*.35,d.vx*.5,d.vz*.5,1,d.health<=0?.08:.35,d.health<=0?1.5:1),d.mode==="ai"||!d.grounded){d.skL=null;continue}let S=d.slip>.2&&d.speed>7||d.in.hand&&d.speed>4||d.in.throttle>0&&d.speed<7&&d.speed>.5&&w.acc>16,A=w.wheels[0],C=w.W/2-.2,b=d.x+y*A+v*C,M=d.z+v*A-y*C,P=d.x+y*A-v*C,D=d.z+v*A+y*C;S&&d.y<.3?(d.skL&&(this.fx.skid(d.skL[0],d.skL[1],b,M),this.fx.skid(d.skL[2],d.skL[3],P,D)),d.skL=[b,M,P,D],(!this.env.wet||this.env.wet<.5)&&(this.fx.smoke(b,d.y+.2,M,d.vx*.2,d.vz*.2,1,.85,.7),this.fx.smoke(P,d.y+.2,D,d.vx*.2,d.vz*.2,1,.85,.7))):d.skL=null,this.env.wet>.5&&d.speed>12&&d.y<.3&&(this.fx.soft.emit(b,.2,M,d.vx*.3+nt(-1,1),nt(1,2.5),d.vz*.3+nt(-1,1),.6,.6,2.2,.75,.8,.9,.16,2,1),this.fx.soft.emit(P,.2,D,d.vx*.3+nt(-1,1),nt(1,2.5),d.vz*.3+nt(-1,1),.6,.6,2.2,.75,.8,.9,.16,2,1)),d===l&&d.in.boost&&d.grounded&&this.fx.add.emit(d.x-y*w.L*.5,d.y+.35,d.z-v*w.L*.5,-y*4+nt(-1,1),nt(0,1),-v*4+nt(-1,1),.25,.7,.1,1.8,.8,.25,.9,0,2)}for(let d=this.wrecks.length-1;d>=0;d--){let _=this.wrecks[d];if(_.dead){this.wrecks.splice(d,1);continue}_!==l&&!_.keep&&ne(_.x,_.z,this.focus.x,this.focus.z)>14400&&(this.wrecks.splice(d,1),_.wasAgent||_.ai?(_.health=_.T.hp,_.engineOn=!0,this.traffic.spawn(null,_)):this.removeCar(_))}let c=Math.sin(this.stats.t*16)>0,p=this.heat.level>0;Sn.redBar.color.setRGB(1,.1,.1).multiplyScalar(p?c?4:.2:.5),Sn.blueBar.color.setRGB(.15,.35,1).multiplyScalar(p?c?.2:4.5:.5),Sn.headMat.color.setRGB(1,.95,.84).multiplyScalar(.8+this.env.night*2.6),Sn.beamMat.opacity=this.env.night*.2,this.started&&(this.updateHeat(t),this.missions.update(t)),this.peds.update(t),this.fx.update(t);for(let d of this.markers)d.t+=t,d.ring.scale.setScalar(1+Math.sin(d.t*4)*.04),d.g.rotation.y+=t*.6,d.fade&&(d.fade.value=tt((Math.hypot(this.camera.position.x-d.x,this.camera.position.z-d.z)-5)/22,.3,1));if(this.started&&!this.cutscene)if(n.onFoot){let d=this.useTarget(),_=d&&!d.ch?d:null,y=d&&d.ch?d:null;this.hud.prompt(_?`<kbd>E</kbd>${_.driver?"Take this car":"Get in"}`:y?"<kbd>E</kbd>Talk <kbd>F</kbd>Punch":this.missions.promptText||null)}else this.hud.prompt(this.missions.promptText||null);else this.hud.prompt(null);if(this.updateCamera(e,i),this.sky.update(t,a.skyHour,{cloud:a.cloud,rain:a.rain,storm:a.storm},this.camera,this.focus,this.camVel),this.env.thunder&&setTimeout(()=>this.audio.play("thunder",.8),600+Math.random()*1500),r.update(t,this.env),this.screenT-=t,this.screenT<=0){this.screenT=.5,this.hud.drawScreen();let d=a.bars.slice(0,a.bi+1).map((w,S)=>S===a.bi?{o:w.o,c:a.price,h:Math.max(w.o,a.price,(w.c>w.o,w.o)),l:Math.min(w.o,a.price)}:w),_=1e9,y=-1e9;for(let w of a.bars)_=Math.min(_,w.l),y=Math.max(y,w.h);r.setPylons(d,_,y,this.env.night);let v=this.tape.dailySigma*3;r.setThermo(tt(.5+a.dayPct/100/v*.5,.06,1),a.dayPct>=0)}let m=this.env.night;this.renderer.toneMappingExposure=ce(.95,1.2,m)*ce(1,.92,this.env.cloud),this.bloom.strength=ce(.28,.85,m)+this.env.rain*.15,this.bloom.threshold=ce(1,.82,m);let x=this.final.uniforms,g=l?l.speed:0;if(x.uTime.value=this.stats.t%100,x.uBlur.value=ie(x.uBlur.value,l&&l.in.boost?1:tt((g-38)/40,0,.5),5,e),x.uCA.value=ie(x.uCA.value,tt(g/50,0,1)*.6+this.shake*1.2,6,e),this.flash=Math.max(0,this.flash-e*3),x.uFlash.value=this.flash,x.uVig.value=.85+this.heat.level*.06,l&&m>.25&&l.engineOn){let d=Math.sin(l.yaw),_=Math.cos(l.yaw);this.headlight.intensity=900*m,this.headlight.position.set(l.x+d*1.8,l.y+.9,l.z+_*1.8),this.headlight.target.position.set(l.x+d*30,l.y-1.5,l.z+_*30)}else this.headlight.intensity=0;this.audio.update(e,{panic:this.started?this.peds.crowd.panic:0,joy:this.started?this.peds.crowd.joy:0,calm:this.started?this.peds.crowd.calm:0,inCar:!!l,speed:l?l.fwdSpeed:n.moveSpeed,max:l?l.T.max:40,throttle:l?l.in.throttle>0:!1,slip:l?l.in.hand&&l.speed>5?.6:l.slip:0,boost:l?l.in.boost:!1,airborne:l?!l.grounded:!1,rain:this.env.rain,wet:this.env.wet>.5,siren:this.heat.level>0?tt(1-this.police.closeDist/130,.05,.5):0,engineOn:l?l.engineOn:!1}),this.started&&this.hud.update(e)}tapeEvent(t){if(this.peds.event(t.type),t.type==="bar"){this.started&&Math.abs(t.z)>1&&this.stats.t-(this.lastPulse||-9)>5&&(this.lastPulse=this.stats.t,this.hud.pulse(t.z>0),this.hud.feed(`${this.tape.symbol} ${t.pct>=0?"\u25B2":"\u25BC"} ${Math.abs(t.pct).toFixed(2)}%`,t.z>0?"up":"dn"));return}let e=this.tape.symbol,i=this.heat;if(t.type==="selloff")this.hud.toast(`${e} ${t.pct.toFixed(2)}% SELL-OFF \xB7 police on edge, everyone panics`,"red",4.5),this.audio.play(Gt(["scream1","scream2"]),.5),this.flash=.12,i.level>0&&i.level<5?this.setHeat(i.level+1):i.points+=6,!this.saidSell&&this.started&&(this.saidSell=!0,this.audio.say("selloff","The tape just turned red. Dispatch gets jumpy when that happens. Mind yourself."));else if(t.type==="rally")this.hud.toast(`${e} +${t.pct.toFixed(2)}% RALLY \xB7 police ease off, street party`,"green",4.5),this.audio.play("whoop",.5),i.level>0&&(i.points=Math.max(0,$n[i.level]-1),i.cool=99),!this.saidRally&&this.started&&(this.saidRally=!0,this.audio.say("rally","Green on the tape. The whole town relaxes when the number goes up. Use it."));else if(t.type==="close")this.hud.banner("Closing bell",`${e} ${t.pct>=0?"+":""}${t.pct.toFixed(2)}% ON THE DAY`,t.pct>=0?"good":"bad",4),this.audio.play("bell",.6),t.pct>=0&&(this.fireworks=14);else if(t.type==="open"){this.hud.banner("Opening bell",`${e} \xB7 ${this.tape.session.label}`,"",3.5),this.audio.play("bell",.6);let n=this.world.exchange;n&&this.fx.confetti(n.x,22,n.z+14,160,10)}}useTarget(){let t=this.player,e=t.nearestCar(),i=this.peds.nearest(t.x,t.z,3);if(!e)return i;if(!i)return e;let n=Math.hypot(i.x-t.x,i.z-t.z),r=Math.hypot(e.x-t.x,e.z-t.z);return n<1.9&&n<r-.4?i:e}useKey(){let t=this.player;if(t.onFoot){let e=this.useTarget();if(!e)return;if(e.ch){this.peds.talk(e);return}if((e.mode==="ai"||e.mode==="chase")&&e.speed>7)return;if(e.driver&&e.mode!=="parked"){if(e.mode==="ai"&&this.traffic.release(e),e.mode==="chase"||e.mode==="retire"){let i=this.police.units.indexOf(e);i>=0&&this.police.units.splice(i,1)}this.crime(e.type==="police"||e.type==="cruiser"?40:9,"jack",1),this.peds.eject(e)}t.enter(e),this.audio.play("door",.6),this.missions.event("enter",e),this.audio.station<0&&!this.radioInit&&(this.radioInit=!0,setTimeout(()=>{this.player.car&&this.hud.radio((this.audio.setStation(0),"BULL RUN FM"))},900))}else{let e=t.car;if(e.speed>9){this.hud.toast("Slow down to get out","",1.5);return}t.exit(),this.audio.play("door",.5),this.missions.event("exit",e)}}unstick(){let t=this.player.car;if(!t||t.speed>3)return;let e=mi(t.x),i=mi(t.z);t.place($t(e)+2,$t(i)+14,0),t.engineOn=t.health>0,this.hud.toast("Back on the road","",1.5)}updateCamera(t,e){let i=this.player,n=i.car,r=this.world,a=this.camera,o=this.input.orbit;if(this.debugCam){let b=this.debugCam;a.position.set(b[0],b[1],b[2]),a.up.set(0,1,0),a.lookAt(b[3],b[4],b[5]),a.fov=b[6]||55,a.updateProjectionMatrix();return}if(!this.started){this.attractT+=t*.05;let b=Math.sin(this.attractT*1.3)*.42,M=600;a.position.set(Math.sin(b)*M,120+Math.sin(this.attractT*.7)*30,Math.cos(b)*M),a.lookAt(0,50,0),a.fov=48,a.updateProjectionMatrix(),this.camYaw=Math.atan2(-a.position.x,-a.position.z);return}o.t+=t,this.orbitYaw-=o.dx*.005,this.camPitch=tt(this.camPitch+o.dy*.003,-.25,.7),o.dx=o.dy=0;let l,h,u,f,c,p,m;if(n){o.t>1.4&&!this.input.orbit.active&&(this.orbitYaw=ie(this.orbitYaw,0,4,t),this.camPitch=ie(this.camPitch,0,3,t));let b=n.speed,M=b>6&&n.fwdSpeed>0?Math.atan2(n.vx,n.vz):n.yaw;p=n.yaw+bn(n.yaw,M)*.45+(e.lookBack?Math.PI:0)+(n.fwdSpeed<-2&&!e.lookBack,0),this.baseYaw=ui(this.baseYaw??n.yaw,p,e.lookBack?30:5.5,t),this.camYaw=this.baseYaw+this.orbitYaw,f=6.6+n.T.L*.45+b*.05+(n.in.boost?1:0),c=2.3+n.T.cab.roof*.5+b*.012+this.camPitch*6,l=n.x,h=n.y+1.25,u=n.z,m=14}else i.moveSpeed>1&&o.t>2.5&&(this.orbitYaw=this.orbitYaw),o.t>2.5&&i.moveSpeed>1&&(this.baseYaw=ui(this.baseYaw??i.yaw,i.yaw,1.3,t)),this.baseYaw=this.baseYaw??i.yaw,this.camYaw=this.baseYaw+this.orbitYaw,o.t>2.5&&i.moveSpeed>1&&(this.baseYaw+=this.orbitYaw,this.orbitYaw=0,this.camYaw=this.baseYaw),f=5.2,c=2.5+this.camPitch*5,l=i.x,h=i.y+1.5,u=i.z,m=10;let x=Math.sin(this.camYaw),g=Math.cos(this.camYaw),d=l-x*f,_=u-g*f,y=r.rayClear(l,u,d,_,h+1.5);if(y<1){let b=Math.max(.18,y-.06);d=l-x*f*b,_=u-g*f*b,c+=(1-b)*3.2}let v=jy.set(d,h+c-1.2,_),w=Qy.copy(this.camPos);this.camPos.x=ie(this.camPos.x,v.x,m,t),this.camPos.z=ie(this.camPos.z,v.z,m,t),this.camPos.y=ie(this.camPos.y,v.y,7,t),this.camVel.copy(this.camPos).sub(w).divideScalar(Math.max(t,.001)),this.shake=Math.max(0,this.shake-t*2.4);let S=this.shake*this.shake*.5;a.position.set(this.camPos.x+(Math.random()-.5)*S,this.camPos.y+(Math.random()-.5)*S,this.camPos.z+(Math.random()-.5)*S);let A=n?4+n.speed*.08:1.5;a.lookAt(l+x*A,h+.2,u+g*A);let C=n?60+tt(n.speed,0,70)*.36+(n.in.boost?7:0):58;if(this.fov=ie(this.fov,C,4,t),Math.abs(a.fov-this.fov)>.05&&(a.fov=this.fov,a.updateProjectionMatrix()),this.fireworks>0&&Math.random()<t*2.2){this.fireworks--;let b=this.world.exchange;this.fx.firework(b.x+nt(-90,90),nt(90,150),b.z+nt(-90,90)),Math.random()<.5&&this.audio.play("pop",.35,nt(.7,1))}}},jy=new L,Qy=new L,Ve=s=>document.getElementById(s);async function tv(){let s=new URLSearchParams(location.search),t=(s.get("t")||"ANT").toUpperCase().replace(/[^A-Z0-9.\-^=]/g,"").slice(0,10)||"ANT",e=Ve("ticker"),i=Ve("play"),n=Ve("loadmsg"),r=Ve("tapeinfo");e.value=t,Ve("quick").innerHTML=["ANT","NVDA","TSLA","GME","KO","AAPL"].map(m=>`<button class="ghost" data-s="${m}">${m}</button>`).join("");let a=m=>{m=(m||"").toUpperCase().trim(),m&&(m===t&&window.__game||(location.search="?t="+encodeURIComponent(m)))};Ve("quick").addEventListener("click",m=>{let x=m.target.dataset&&m.target.dataset.s;x&&a(x)}),e.addEventListener("keydown",m=>{m.key==="Enter"&&(e.value.toUpperCase().trim()!==t?a(e.value):i.click())}),e.addEventListener("input",()=>{i.textContent=e.value.toUpperCase().trim()===t?"DRIVE":"LOAD "+e.value.toUpperCase().trim()}),n.textContent=`Reading the ${t} tape\u2026`;let o;try{o=await Eo.load(t)}catch{n.textContent="Could not load that ticker.";return}if(document.fonts&&document.fonts.ready)try{await Promise.race([document.fonts.load('900 40px "Archivo Black"'),new Promise(m=>setTimeout(m,1500))])}catch{}n.textContent=`Building ${o.symbol} City\u2026`,await new Promise(m=>setTimeout(m,30));let l=s.get("q")==="low"||s.get("q")!=="high"&&navigator.maxTouchPoints>1&&Math.min(screen.width,screen.height)<820||localStorage.getItem("mo.q")==="low",h;try{h=new bh(o,l?"low":"high")}catch(m){console.error(m),n.textContent="This browser could not start WebGL: "+m.message;return}window.__game=h;let u=o.state,f=u.dayPct>=0,c=o.note==="simulated"?`No market data found for ${o.symbol}, so this city runs on a simulated tape.`:o.note==="snapshot"?"Live data is unreachable, so this is a saved snapshot of the ANT listing day.":o.liveCapable()?"Market is open. The city replays the last few minutes, then runs live.":`Market is closed. The city replays ${o.sessions.length} real session${o.sessions.length>1?"s":""}.`;r.innerHTML=`<b>${o.name}</b> \xB7 <span class="mono">${Wi(u.price)}</span> <span class="mono ${f?"up":"dn"}">${f?"+":""}${u.dayPct.toFixed(2)}%</span><br>Volatility ${(o.annVol*100).toFixed(0)}% a year: a <b>${o.rating}</b> city. ${c}<br>The line of light over the skyline is ${o.profileSource} of ${o.symbol}, left to right.`,n.textContent="",i.disabled=!1,i.textContent="DRIVE",i.addEventListener("click",async()=>{if(e.value.toUpperCase().trim()!==t)return a(e.value);await h.audio.init(),Ve("title").classList.remove("on"),h.hud.brief(),Ve("brief").classList.add("on")});let p=()=>{h.started||!Ve("brief").classList.contains("on")||(Ve("brief").classList.remove("on"),h.input.edges.clear(),h.snapCamera(),h.start())};Ve("go").addEventListener("click",p),addEventListener("keydown",m=>{(m.code==="Enter"||m.code==="Space")&&p()}),Ve("resume").addEventListener("click",()=>h.togglePause(!1)),Ve("mute").addEventListener("click",m=>{h.audio.setMuted(!h.audio.muted),m.target.textContent="Sound: "+(h.audio.muted?"off":"on")}),Ve("gfx").textContent="Graphics: "+h.qname,Ve("gfx").addEventListener("click",()=>{localStorage.setItem("mo.q",h.qname==="high"?"low":"high"),location.reload()}),Ve("change").addEventListener("click",()=>{location.search=""}),Ve("again").addEventListener("click",()=>{location.search=""}),Ve("keep").addEventListener("click",()=>{Ve("end").classList.remove("on"),h.paused=!1})}tv();
/*! Bundled license information:

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2024 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
