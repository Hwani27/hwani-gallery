import{a as se,f as cr,g as Lt,h as be}from"./chunk-VNB77KAG.js";import{h as wn}from"./chunk-X3BMX4U2.js";import{$ as Dn,A as ze,B as he,Bb as nr,C as _n,Ca as Ve,Cb as Tt,Eb as rr,F as En,G as mt,Gb as or,H as Nn,Ha as xt,Hb as sr,I as Ge,Ia as vt,Ib as ar,J as we,Ja as Wn,Ka as Hn,Kb as ge,La as Un,Lb as ir,M as j,Ma as Vn,N as Z,Na as oe,Nb as lr,Oa as Xn,P as Ae,Pa as yt,Qa as jn,R as Pn,Ra as $n,S as Se,Sa as qn,Ta as Yn,U as ht,Ua as Zn,Va as Qn,W as pt,Wa as Jn,X as Q,Z as gt,_ as N,a as Ie,aa as In,ba as V,c as Fe,da as bt,ea as w,f as An,fa as Ke,g as dt,ga as K,ha as Re,ia as F,k as Sn,ka as pe,l as Rn,la as We,ma as He,o as Tn,p as H,pa as Fn,pb as wt,q as Ln,qa as Bn,qb as Y,r as Mn,ra as zn,s as me,t as kn,u as Cn,v as U,va as Ue,vb as er,w as On,wb as At,x as te,xb as St,ya as Gn,yb as Rt,z as Be,za as Kn,zb as tr}from"./chunk-NK4WXALF.js";import{c as P}from"./chunk-SLTCTKXV.js";P();P();function Xe(n,e=!1){let t=n[0].index!==null,r=new Set(Object.keys(n[0].attributes)),o=new Set(Object.keys(n[0].morphAttributes)),a={},s={},l=n[0].morphTargetsRelative,c=new pe,i=0;for(let u=0;u<n.length;++u){let f=n[u],d=0;if(t!==(f.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let m in f.attributes){if(!r.has(m))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+m+'" attribute exists among all geometries, or in none of them.'),null;a[m]===void 0&&(a[m]=[]),a[m].push(f.attributes[m]),d++}if(d!==r.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(l!==f.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let m in f.morphAttributes){if(!o.has(m))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;s[m]===void 0&&(s[m]=[]),s[m].push(f.morphAttributes[m])}if(e){let m;if(t)m=f.index.count;else if(f.attributes.position!==void 0)m=f.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;c.addGroup(i,m,u),i+=m}}if(t){let u=0,f=[];for(let d=0;d<n.length;++d){let m=n[d].index;for(let b=0;b<m.count;++b)f.push(m.getX(b)+u);u+=n[d].attributes.position.count}c.setIndex(f)}for(let u in a){let f=ur(a[u]);if(!f)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;c.setAttribute(u,f)}for(let u in s){let f=s[u][0].length;if(f===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[u]=[];for(let d=0;d<f;++d){let m=[];for(let x=0;x<s[u].length;++x)m.push(s[u][x][d]);let b=ur(m);if(!b)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;c.morphAttributes[u].push(b)}}return c}function ur(n){let e,t,r,o=-1,a=0;for(let i=0;i<n.length;++i){let u=n[i];if(e===void 0&&(e=u.array.constructor),e!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=u.itemSize),t!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(r===void 0&&(r=u.normalized),r!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(o===-1&&(o=u.gpuType),o!==u.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;a+=u.count*t}let s=new e(a),l=new F(s,t,r),c=0;for(let i=0;i<n.length;++i){let u=n[i];if(u.isInterleavedBufferAttribute){let f=c/t;for(let d=0,m=u.count;d<m;d++)for(let b=0;b<t;b++){let x=u.getComponent(d,b);l.setComponent(d+f,b,x)}}else s.set(u.array,c);c+=u.count*t}return o!==void 0&&(l.gpuType=o),l}function Ts(n,e=1e-4){e=Math.max(e,Number.EPSILON);let t={},r=n.getIndex(),o=n.getAttribute("position"),a=r?r.count:o.count,s=0,l=Object.keys(n.attributes),c={},i={},u=[],f=["getX","getY","getZ","getW"],d=["setX","setY","setZ","setW"];for(let A=0,p=l.length;A<p;A++){let h=l[A],v=n.attributes[h];c[h]=new v.constructor(new v.array.constructor(v.count*v.itemSize),v.itemSize,v.normalized);let M=n.morphAttributes[h];M&&(i[h]||(i[h]=[]),M.forEach((R,T)=>{let L=new R.array.constructor(R.count*R.itemSize);i[h][T]=new R.constructor(L,R.itemSize,R.normalized)}))}let m=e*.5,b=Math.log10(1/e),x=Math.pow(10,b),g=m*x;for(let A=0;A<a;A++){let p=r?r.getX(A):A,h="";for(let v=0,M=l.length;v<M;v++){let R=l[v],T=n.getAttribute(R),L=T.itemSize;for(let k=0;k<L;k++)h+=`${~~(T[f[k]](p)*x+g)},`}if(h in t)u.push(t[h]);else{for(let v=0,M=l.length;v<M;v++){let R=l[v],T=n.getAttribute(R),L=n.morphAttributes[R],k=T.itemSize,C=c[R],E=i[R];for(let _=0;_<k;_++){let G=f[_],I=d[_];if(C[I](s,T[G](p)),L)for(let B=0,ee=L.length;B<ee;B++)E[B][I](s,L[B][G](p))}}t[h]=s,u.push(s),s++}}let y=n.clone();for(let A in n.attributes){let p=c[A];if(y.setAttribute(A,new p.constructor(p.array.slice(0,s*p.itemSize),p.itemSize,p.normalized)),A in i)for(let h=0;h<i[A].length;h++){let v=i[A][h];y.morphAttributes[A][h]=new v.constructor(v.array.slice(0,s*v.itemSize),v.itemSize,v.normalized)}}return y.setIndex(u),y}function Mt(n,e){if(e===Nn)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),n;if(e===we||e===Ge){let t=n.getIndex();if(t===null){let s=[],l=n.getAttribute("position");if(l!==void 0){for(let c=0;c<l.count;c++)s.push(c);n.setIndex(s),t=n.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),n}let r=t.count-2,o=[];if(e===we)for(let s=1;s<=r;s++)o.push(t.getX(0)),o.push(t.getX(s)),o.push(t.getX(s+1));else for(let s=0;s<r;s++)s%2===0?(o.push(t.getX(s)),o.push(t.getX(s+1)),o.push(t.getX(s+2))):(o.push(t.getX(s+2)),o.push(t.getX(s+1)),o.push(t.getX(s)));o.length/3!==r&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let a=n.clone();return a.setIndex(o),a.clearGroups(),a}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),n}var Qr=256,je=new WeakMap,xe=new WeakSet,Te=new WeakSet,qe=new WeakSet,$e={geometries:0,savedBytes:0};function Jr(n,e){let t=n;return!t||!t.isBufferAttribute||t.itemSize!==e||t.normalized||t.usage!==Ae||!(t.array instanceof Float32Array)||t.isInstancedBufferAttribute?null:t}function eo(n,e){let t=n.array,r=n.count,o=e?32767:127,a=e?new Int16Array(r*4):new Int8Array(r*4);for(let l=0,c=0,i=0;l<r;l+=1,c+=3,i+=4){let u=t[c],f=t[c+1],d=t[c+2];if(!(Math.abs(u)<=1.001&&Math.abs(f)<=1.001&&Math.abs(d)<=1.001))return null;a[i]=Math.round(Math.max(-1,Math.min(1,u))*o),a[i+1]=Math.round(Math.max(-1,Math.min(1,f))*o),a[i+2]=Math.round(Math.max(-1,Math.min(1,d))*o)}let s=new F(a,4,!0);return s.name=n.name,s}function to(n){let e=n.array;for(let o=0;o<e.length;o+=1)if(!(e[o]>=0&&e[o]<=1))return null;let t=new Uint16Array(e.length);for(let o=0;o<e.length;o+=1)t[o]=Math.round(e[o]*65535);let r=new F(t,2,!0);return r.name=n.name,r}function no(n){let e=n;if(!e.isBufferAttribute||e.usage!==Ae||e.version>1)return null;let t=e.array.byteLength/Math.max(1,e.count)|0;return t%4||e.array.byteOffset%4||t*e.count!==e.array.byteLength?null:{data:new Uint32Array(e.array.buffer,e.array.byteOffset,e.array.byteLength/4),per:t/4}}function ro(n){let e=n.index;if(e&&(e.count>n.getAttribute("position").count*1.3||e.usage!==Ae||e.version>1))return null;let t=Object.keys(n.attributes),r=n.getAttribute("position").count,o=[];for(let d of t){let m=n.attributes[d],b=m.count===r?no(m):null;if(!b)return null;o.push(b)}let a=1024;for(;a<r*1.5;)a*=2;let s=new Int32Array(a).fill(-1),l=new Uint32Array(r),c=new Uint32Array(r),i=0;for(let d=0;d<r;d+=1){let m=0;for(let b of o)for(let x=d*b.per,g=x+b.per;x<g;x+=1)m=Math.imul(m^b.data[x],2654435761)^m>>>15;for(m=(m^m>>>13)&a-1;;){let b=s[m];if(b<0){s[m]=i,l[i]=d,c[d]=i,i+=1;break}let x=l[b],g=!0;for(let y of o){for(let A=0;g&&A<y.per;A+=1)g=y.data[d*y.per+A]===y.data[x*y.per+A];if(!g)break}if(g){c[d]=b;break}m=m+1&a-1}}if(i>r*.75)return null;let u=t.map((d,m)=>{let b=n.attributes[d],{data:x,per:g}=o[m],y=new Uint32Array(i*g);for(let h=0;h<i;h+=1)for(let v=0;v<g;v+=1)y[h*g+v]=x[l[h]*g+v];let A=b.array.constructor,p=new F(new A(y.buffer),b.itemSize,b.normalized);return p.name=b.name,[d,p]}),f=e?Uint32Array.from(e.array,d=>c[d]):c;return{attrs:u,index:new F(i<65536?Uint16Array.from(f):f,1)}}function mr(n){for(let e of Array.isArray(n)?n:[n]){let t=e;if(t&&(t.envMap||(t.clearcoat??0)>0||t.roughness!==void 0&&t.roughness<.45||(t.shininess??0)>60))return!0}return!1}function hr(n,e=!1){if(Te.has(n))return 0;let t=n.getAttribute("position");if(!t||(Te.add(n),t.count<Qr||Object.keys(n.morphAttributes).length))return 0;let r=0,o=[],a=(u,f,d)=>{let m=Jr(n.getAttribute(u),f);if(!m||m.version>1)return;let b=je.get(m);b===void 0&&(b=d(m),je.set(m,b),b&&(xe.add(b),r+=m.array.byteLength-b.array.byteLength)),b&&o.push([u,b])};a("normal",3,u=>eo(u,e)),a("uv",2,to);let s=!1,l=(u,f)=>{s||n.dispose(),s=!0,u==="index"?n.setIndex(f):n.setAttribute(u,f)};for(let[u,f]of o)l(u,f);let c=n.index,i=ro(n);if(i){for(let[u,f]of i.attrs){let d=n.attributes[u];r+=d.array.byteLength-f.array.byteLength,xe.has(d)&&xe.add(f),l(u,f)}r+=(c?.array.byteLength??0)-i.index.array.byteLength,l("index",i.index),c||qe.add(n)}else if(c&&c.array instanceof Uint32Array&&t.count<65536&&c.version<=1&&c.usage===Ae){let u=je.get(c);u||(u=new F(Uint16Array.from(c.array),1),je.set(c,u),r+=u.array.byteLength),l("index",u)}return s?($e.geometries+=1,$e.savedBytes+=r,r):0}function kt(n,e){return xe.has(e)?!0:e.normalized?n==="normal"?e.itemSize===4:n==="uv"&&e.array instanceof Uint16Array:!1}function fr(n){let e=!1;for(let[t,r]of[["normal",3],["uv",2]]){let o=n.getAttribute(t);if(!o?.isBufferAttribute||!kt(t,o))continue;let a=new Float32Array(o.count*r);for(let s=0;s<o.count;s+=1)for(let l=0;l<r;l+=1)a[s*r+l]=o.getComponent(s,l);e||n.dispose(),e=!0,n.setAttribute(t,new F(a,r))}return Te.add(n),n}function Os(n){let e=[];for(let t of Object.keys(n.attributes).sort()){let r=n.attributes[t];kt(t,r)?e.push(`${t}:${t==="normal"?3:2}:0:Float32Array`):e.push(`${t}:${r.itemSize}:${r.normalized?1:0}:${r.array.constructor.name}`)}return`${e.join(",")}|${n.index&&!qe.has(n)?1:0}`}function oo(n){if(!qe.has(n))return fr(n.clone());let e=n.toNonIndexed();for(let t of Object.keys(e.attributes))xe.has(n.attributes[t])&&xe.add(e.attributes[t]);return fr(e)}var dr=n=>Object.keys(n.attributes).sort().map(e=>`${e}:${n.attributes[e].itemSize}:${n.attributes[e].array.constructor.name}`).join()+(n.index?"|i":"|");function _s(n,e=!1){if(n.length<2)return Xe(n,e);let t=dr(n[0]);if(n.every(a=>dr(a)===t))return Xe(n,e);let r=n.map(a=>so(a)?oo(a):null);new Set(n.map((a,s)=>(r[s]??a).index!==null)).size>1&&n.forEach((a,s)=>{(r[s]??a).index&&(r[s]=(r[s]??a).toNonIndexed())});let o=Xe(n.map((a,s)=>r[s]??a),e);for(let a of r)a?.dispose();return o}var so=n=>qe.has(n)||Object.entries(n.attributes).some(([e,t])=>kt(e,t));function Es(n,e=1/0){let t=performance.now(),r=!0,o=a=>{if(!r||a.userData.noPack)return;let s=a;s.isMesh&&s.geometry?.isBufferGeometry&&!Te.has(s.geometry)&&(hr(s.geometry,mr(s.material)),performance.now()-t>e&&(r=!1));for(let l of a.children)o(l)};return o(n),r}async function Ns(n,e,t=10){let r=new Map,o=c=>{if(c.userData.noPack)return;let i=c;i.isMesh&&i.geometry?.isBufferGeometry&&!Te.has(i.geometry)&&r.set(i.geometry,i);for(let u of c.children)o(u)};o(n);let a=c=>c.getAttribute("position")?.count??0,s=performance.now(),l=s;for(let[c,i]of[...r].sort((u,f)=>a(f[0])-a(u[0])))if(hr(c,mr(i.material)),!(performance.now()-l<t)){if(performance.now()-s>e)return;await new Promise(u=>window.setTimeout(u,0)),l=performance.now()}}function Ps(n,e){let t=new Set;e.traverse(r=>{let o=r.geometry;o&&t.add(o)});for(let r of n)t.has(r)||(r.dispose(),n.delete(r))}function Ds(){return{geometries:$e.geometries,savedMB:Number(($e.savedBytes/1048576).toFixed(1))}}P();P();function pr(){let n=typeof WeakRef<"u",e=new Map,t=r=>n?r?.deref():r;return{get:r=>t(e.get(r)),set:(r,o)=>{e.set(r,n?new WeakRef(o):o)},values:()=>[...e.values()].map(t).filter(r=>r!==void 0),clear:()=>e.clear()}}P();var Ye=new Map,gr=new Map,Ze=new Map;function xr(n,e){return n.userData.sharedCanvas=!0,n.userData.sharedCanvasKind=e,n.dispose=()=>{gr.set(e,(gr.get(e)??0)+1)},n}function ao(n,e){let t;if(typeof document>"u")t={width:n.w,height:n.h,getContext:()=>null};else{t=document.createElement("canvas"),t.width=n.w,t.height=n.h;try{let o=se(t,n.tint);o&&n.draw(o,n.w,n.h)}catch{}}Ze.set(e,(Ze.get(e)??0)+1);let r=be(t);return r.name=`shared-canvas-${e}`,n.srgb!==!1&&(r.colorSpace=j),n.setup?.(r),r.needsUpdate=!0,xr(r,e)}function ie(n,e){let t=Ye.get(n);if(t)return t;let r=ao(e,n);return Ye.set(n,r),r}var io={road:[[0,"rgba(255,255,255,1)"],[.2,"rgba(255,255,255,0.66)"],[.55,"rgba(255,255,255,0.18)"],[1,"rgba(255,255,255,0)"]],tram:[[0,"rgba(255,255,255,1)"],[.22,"rgba(255,255,255,0.62)"],[.55,"rgba(255,255,255,0.16)"],[1,"rgba(255,255,255,0)"]],shuttle:[[0,"rgba(255,255,255,1)"],[.25,"rgba(255,255,255,0.6)"],[.58,"rgba(255,255,255,0.15)"],[1,"rgba(255,255,255,0)"]]};function vr(n="road"){let e=io[n];return ie(`glow-${n}`,{w:64,h:64,tint:"#ffffff",draw:(t,r,o)=>{let a=t.createRadialGradient(r/2,o/2,0,r/2,o/2,r/2);for(let[s,l]of e)a.addColorStop(s,l);t.fillStyle=a,t.fillRect(0,0,r,o)},setup:t=>{n!=="road"&&(t.anisotropy=4)}})}function lo(n){let e=n>>>0;return()=>(e=e*1664525+1013904223>>>0,e/4294967296)}function Us(){return ie("railGravel",{w:128,h:128,tint:"#b9b3a8",draw:(n,e,t)=>{let r=lo(77);n.fillStyle="#b9b3a8",n.fillRect(0,0,e,t);for(let o=0;o<90;o+=1){let a=r()*e,s=r()*t,l=1.4+r()*2.6;n.fillStyle=r()>.5?"rgba(60,55,48,0.14)":"rgba(240,236,226,0.16)",n.beginPath(),n.arc(a,s,l,0,Math.PI*2),n.fill()}}})}var br="railStripe",Le=null;function co(){if(Le)return Le;if(typeof document>"u")return Le={width:64,height:8,getContext:()=>null},Le;let n=document.createElement("canvas");n.width=64,n.height=8;try{let e=se(n,"#d7372c");if(e)for(let t=0;t<8;t+=1)e.fillStyle=t%2?"#f4f1e6":"#d7372c",e.fillRect(t*64/8,0,64/8,8)}catch{}return Ze.set(br,(Ze.get(br)??0)+1),Le=n,n}function Vs(n){let e=n?n[0]:1,t=n?n[1]:1,r=`railStripe:${e}x${t}`,o=Ye.get(r);if(o)return o;let a=be(co());a.name=`shared-canvas-${r}`,a.colorSpace=j,n&&(a.wrapS=H,a.wrapT=H,a.repeat.set(e,t),a.anisotropy=4),a.needsUpdate=!0;let s=xr(a,r);return Ye.set(r,s),s}function Xs(){return ie("mobShadow",{w:64,h:64,draw:(n,e,t)=>{let r=n.createRadialGradient(e/2,t/2,0,e/2,t/2,e/2);r.addColorStop(0,"rgba(0,0,0,0.45)"),r.addColorStop(.62,"rgba(0,0,0,0.2)"),r.addColorStop(1,"rgba(0,0,0,0)"),n.fillStyle=r,n.fillRect(0,0,e,t)}})}function js(){return ie("windowGlass",{w:32,h:32,tint:"#ffe3a4",draw:n=>{let e=n.createLinearGradient(0,0,0,32);e.addColorStop(0,"#fff6dc"),e.addColorStop(.45,"#ffe3a4"),e.addColorStop(1,"#ffc36a"),n.fillStyle=e,n.fillRect(0,0,32,32),n.fillStyle="rgba(255,255,255,0.24)",n.fillRect(15,0,2,32)}})}function $s(){return ie("windowSpill",{w:64,h:64,draw:n=>{let e=n.createRadialGradient(32,32,2,32,32,31);e.addColorStop(0,"rgba(255,214,150,0.95)"),e.addColorStop(.45,"rgba(255,190,110,0.42)"),e.addColorStop(1,"rgba(255,170,80,0)"),n.fillStyle=e,n.fillRect(0,0,64,64)}})}function qs(){return ie("sleepZ",{w:64,h:64,srgb:!1,draw:n=>{n.fillStyle="#ffffff",n.font="bold 46px sans-serif",n.textAlign="center",n.textBaseline="middle",n.fillText("Z",32,34)}})}function Ys(){return ie("plazaPool",{w:64,h:64,srgb:!1,draw:n=>{let e=n.createRadialGradient(32,32,0,32,32,32);for(let[t,r]of[[0,255],[.25,176],[.5,82],[.75,22],[1,0]])e.addColorStop(t,`rgb(${r},${r},${r})`);n.fillStyle=e,n.fillRect(0,0,64,64)}})}P();var wr=[[[1,0,0],2,1,!1,1,2,!0],[[-1,0,0],2,1,!0,1,2,!0],[[0,1,0],0,2,!0,2,0,!1],[[0,-1,0],0,2,!0,2,0,!0],[[0,0,1],0,1,!0,1,0,!0],[[0,0,-1],0,1,!1,1,0,!0]],yr=new Map;function uo(n){let e=yr.get(n);if(e)return e;let t=new He(1,1,1,n,n,n),r=t.toNonIndexed(),o=r.attributes.position.array,a=o.length/3;e={side:new Int8Array(a*3),dir:new Float64Array(a*3),normal:new Float32Array(a*3),arc:new Float64Array(a*2),near:new Uint8Array(a*2),groups:t.groups.map(f=>({...f}))};let s=.5/n,l=Math.PI/4,c=new N,i=new N,u=new N;for(let f=0;f<a;f+=1){c.fromArray(o,f*3);for(let y=0;y<3;y+=1)e.side[f*3+y]=Math.sign(c.getComponent(y));c.x-=Math.sign(c.x)*s,c.y-=Math.sign(c.y)*s,c.z-=Math.sign(c.z)*s,c.normalize(),c.toArray(e.dir,f*3),c.toArray(e.normal,f*3);let[d,m,b,,x,g]=wr[Math.floor(f*6/a)];u.fromArray(d),[[m,b],[x,g]].forEach(([y,A],p)=>{i.copy(c).setComponent(A,0).normalize(),e.arc[f*2+p]=1-i.angleTo(u)/l,e.near[f*2+p]=Math.sign(i.getComponent(y))===1?1:0})}return t.dispose(),r.dispose(),yr.set(n,e),e}function Ar(n,e,t,r,o){let a=uo(r*2+1),s=Math.min(n/2,e/2,t/2,o),l=[n,e,t],c=n/2-s,i=e/2-s,u=t/2-s,{side:f,dir:d,arc:m,near:b}=a,x=f.length/3,g=new Float32Array(x*3);for(let v=0;v<g.length;v+=3)g[v]=c*f[v]+d[v]*s,g[v+1]=i*f[v+1]+d[v+1]*s,g[v+2]=u*f[v+2]+d[v+2]*s;let y=new Float32Array(x*2),A=x/6,p=2*Math.PI*s/4;for(let v=0;v<6;v+=1){let[,M,,R,T,,L]=wr[v];for(let k=0;k<2;k+=1){let C=Math.max(l[k?T:M]-2*s,0),E=k?L:R,_=.5*p/(p+C),G=C/(p+C)+_;for(let I=v*A*2+k;I<(v+1)*A*2;I+=2){let B=b[I]?m[I]*_:G+_*(1-m[I]);y[I]=E?1-B:B}}}let h=new pe;h.setAttribute("position",new F(g,3)),h.setAttribute("normal",new F(a.normal.slice(),3)),h.setAttribute("uv",new F(y,2));for(let v of a.groups)h.addGroup(v.start,v.count,v.materialIndex);return h}P();P();P();function fo(n,e,t,r){let o=Math.max(0,n.y),a=Math.max(0,n.dot(e)),s=Math.hypot(n.x,n.z)||1,l=Math.max(0,(n.x*e.x+n.z*e.z)/(s*Math.hypot(e.x,e.z))),c=1-Math.exp(-o*3.4),i=Math.pow(l,3)*Math.exp(-o*5);r.copy(t.horizon).lerp(t.zenith,c).lerp(t.warm,i*t.warmK);let u=Math.pow(a,10)*.5+Math.pow(a,90)*2.2;return r.r+=u*t.halo.r,r.g+=u*t.halo.g,r.b+=u*t.halo.b,n.y<0&&r.lerp(t.bounce,Math.min(1,-n.y*6)),r}function Ct(n,e,t,r){let o=[0,0,0].map(()=>[0,0,0,0]),a=0,s=256,l=128,c=new Uint16Array(s*l*4),i=new N,u=new w;for(let b=0;b<l;b+=1){let x=((b+.5)/l-.5)*Math.PI;for(let g=0;g<s;g+=1){let y=((g+.5)/s-.5)*Math.PI*2;i.set(Math.cos(x)*Math.cos(y),Math.sin(x),Math.cos(x)*Math.sin(y)),fo(i,e,t,u),r&&u.add(r);let A=Math.cos(x);a+=A,[u.r,u.g,u.b].forEach((v,M)=>{o[M][3]+=v*A,o[M][0]+=v*i.x*2*A,o[M][1]+=v*i.y*2*A,o[M][2]+=v*i.z*2*A});let p=i.dot(e)>.9985?26*Math.min(1,t.halo.r):0,h=(b*s+g)*4;c[h]=Re.toHalfFloat(u.r+p),c[h+1]=Re.toHalfFloat(u.g+p*.78),c[h+2]=Re.toHalfFloat(u.b+p*.52),c[h+3]=Re.toHalfFloat(1)}}let f=new oe(c,s,l,he,ze);f.mapping=Tn,f.minFilter=U,f.magFilter=U,f.needsUpdate=!0;let d=new Kn(n),m=d.fromEquirectangular(f);return d.dispose(),f.dispose(),{rt:m,amb:o.map(b=>new Q(b[0]/a,b[1]/a,b[2]/a,b[3]/a))}}var mo=["noise","normal","rough","ao","sky","reflect","sss","beam","spray","blur","grade"];var Ot={noise:1,normal:1,rough:1,ao:1,sky:1,reflect:1,sss:1,beam:1,spray:1,blur:1,grade:1},ia={...Ot,normal:0,rough:0,sss:0,blur:0},la={...Ot,reflect:2,spray:2,blur:2},ho=`
vec3 CustomToneMapping( vec3 color ) {
  color *= toneMappingExposure;
  float l = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) );
  // 어두운 곳은 푸르게, 밝은 곳은 따뜻하게(스플릿 토닝)
  float hi = smoothstep( 0.05, 0.85, l );
  color *= mix( vec3( 0.90, 0.98, 1.12 ), vec3( 1.07, 1.0, 0.90 ), hi );
  color = mix( vec3( l ), color, 1.10 );
  // 필름 곡선: 밝은 눈이 하얗게 타지 않고, 그늘은 살짝 눌려요
  color = max( color, 0.0 );
  color = ( color * ( 2.35 * color + 0.02 ) ) / ( color * ( 2.18 * color + 0.62 ) + 0.13 );
  return clamp( color, 0.0, 1.0 );
}`;function po(){let n=Ue.tonemapping_pars_fragment;n.includes("0.98, 1.12")||(Ue.tonemapping_pars_fragment=n.replace(/vec3 CustomToneMapping\(\s*vec3 color\s*\)\s*\{[^}]*\}/,ho))}function _t(n=256){let e=new Float32Array(n*n),t=(i,u)=>{let f=new Float32Array(i*i),d=u;for(let m=0;m<f.length;m+=1)d=(d*1664525+1013904223)%4294967296,f[m]=d/4294967296;return f},r=1,o=0;for(let i of[4,8,16,32,64,128]){let u=t(i,i*7919+13);for(let f=0;f<n;f+=1)for(let d=0;d<n;d+=1){let m=d/n*i,b=f/n*i,x=Math.floor(m),g=Math.floor(b),y=m-x,A=b-g,p=y*y*(3-2*y),h=A*A*(3-2*A),v=(x+1)%i,M=(g+1)%i,R=u[g*i+x]*(1-p)+u[g*i+v]*p,T=u[M*i+x]*(1-p)+u[M*i+v]*p;e[f*n+d]+=(R*(1-h)+T*h)*r}o+=r,r*=.56}let a=t(n,4242),s=new Uint8Array(n*n*4),l=(i,u)=>e[(u+n)%n*n+(i+n)%n]/o;for(let i=0;i<n;i+=1)for(let u=0;u<n;u+=1){let f=(i*n+u)*4,d=m=>Math.max(0,Math.min(255,Math.round(m)));s[f]=d(128-(l(u+1,i)-l(u-1,i))*1500),s[f+1]=d(128-(l(u,i+1)-l(u,i-1))*1500),s[f+2]=d(((l(u,i)-.5)*2.1+.5)*255),s[f+3]=d(a[i*n+u]*255)}let c=new oe(s,n,n,he,Be);return c.wrapS=c.wrapT=H,c.minFilter=te,c.magFilter=U,c.generateMipmaps=!0,c.needsUpdate=!0,c}function go(n=64){let e=(a,s)=>{let l=(a%n+n)%n/n,c=(s%n+n)%n/n,i=Math.abs(l-.5)*2,f=(c*4+i*.9)%1<.56?1:0,d=Math.abs(i-.45)<.07?0:1;return f*d},t=(a,s)=>(e(a,s)*2+e(a+1,s)+e(a-1,s)+e(a,s+1)+e(a,s-1))/6,r=new Uint8Array(n*n*4);for(let a=0;a<n;a+=1)for(let s=0;s<n;s+=1){let l=(a*n+s)*4;r[l]=128+(t(s+1,a)-t(s-1,a))*90,r[l+1]=128+(t(s,a+1)-t(s,a-1))*90,r[l+2]=t(s,a)*255,r[l+3]=255}let o=new oe(r,n,n,he,Be);return o.wrapS=o.wrapT=H,o.minFilter=te,o.magFilter=U,o.generateMipmaps=!0,o.needsUpdate=!0,o}var S=(n,e,t)=>new w(n,e,t),Sr={zenith:S(.13,.26,.56),horizon:S(.7,.7,.84),warm:S(1.75,.92,.5),halo:S(1,.7,.42),bounce:S(.5,.56,.68),warmK:.9},bo={zenith:S(.12,.33,.74),horizon:S(.72,.84,.93),warm:S(1.6,1.18,.7),halo:S(1,.8,.5),bounce:S(.2,.25,.12),warmK:.72},xo={zenith:S(.4,.46,.55),horizon:S(.66,.71,.78),warm:S(.76,.78,.82),halo:S(.1,.1,.1),bounce:S(.48,.53,.6),warmK:.4},vo={zenith:S(.014,.028,.09),horizon:S(.075,.105,.23),warm:S(.17,.21,.4),halo:S(.16,.2,.34),bounce:S(.06,.08,.14),warmK:.7},Rr={zenith:S(.24,.29,.36),horizon:S(.52,.58,.64),warm:S(.62,.66,.7),halo:S(.1,.1,.1),bounce:S(.13,.16,.12),warmK:.4},Tr={zenith:S(.012,.022,.075),horizon:S(.06,.085,.19),warm:S(.15,.19,.36),halo:S(.16,.2,.34),bounce:S(.02,.028,.045),warmK:.7},ca={clear:{mood:bo,sun:new w(1,.78,.5),power:6,clouds:[new w(.66,.74,.88),new w(1.3,1.14,.92)],disc:new w(26,18,10),exposure:.98,wet:0,fog:.0026,voxel:{sunColor:"#ffdcae",sky:"#a9c6ea",ground:"#6b7440",ambient:.86,sunPower:1.15}},rain:{mood:Rr,sun:new w(.82,.9,1),power:.7,clouds:[new w(.3,.34,.4),new w(.5,.54,.58)],disc:new w(0,0,0),exposure:.95,wet:1,fog:.0062,voxel:{sunColor:"#d8e0ea",sky:"#a8b4c2",ground:"#4a5248",ambient:.82,sunPower:.7}},night:{mood:Tr,sun:new w(.55,.7,1),power:1,clouds:[new w(.03,.045,.1),new w(.16,.2,.34)],disc:new w(6,6.4,7),exposure:1.6,wet:.35,fog:.0034,voxel:{sunColor:"#9fb4ff",sky:"#3a4a8a",ground:"#1a1a30",ambient:.62,sunPower:.55}}},ua={clear:{mood:{zenith:S(.1,.17,.44),horizon:S(.86,.5,.5),warm:S(2.1,.95,.38),halo:S(1,.62,.32),bounce:S(.16,.2,.1),warmK:.95},sun:new w(1,.66,.36),power:7.2,clouds:[new w(.46,.34,.5),new w(1.9,.86,.5)],disc:new w(26,17,8),exposure:.86,wet:.3,fog:.0011,flood:new w(1,.93,.8).multiplyScalar(.62),voxel:{sunColor:"#ffc890",sky:"#a8a4d8",ground:"#5a7048",ambient:.84,sunPower:1.05}},rain:{mood:Rr,sun:new w(.82,.9,1),power:.6,clouds:[new w(.3,.34,.4),new w(.5,.54,.58)],disc:new w(0,0,0),exposure:.92,wet:1,fog:.0032,flood:new w(.92,.97,1).multiplyScalar(1.05),voxel:{sunColor:"#d8e0ea",sky:"#a8b4c2",ground:"#4a5248",ambient:.84,sunPower:.7}},night:{mood:Tr,sun:new w(.55,.7,1),power:.5,clouds:[new w(.03,.045,.1),new w(.16,.2,.34)],disc:new w(6,6.4,7),exposure:1.2,wet:.45,fog:.0011,flood:new w(.9,.96,1).multiplyScalar(1.7),voxel:{sunColor:"#e4ecff",sky:"#6a78b8",ground:"#2c3a34",ambient:.82,sunPower:.8}}},fa={clear:{mood:{zenith:S(.008,.008,.042),horizon:S(.15,.06,.22),warm:S(.42,.13,.24),halo:S(.34,.16,.14),bounce:S(.06,.05,.12),warmK:.8},sun:new w(1,.6,.46),power:2.6,exposure:1.05,wet:.55,fog:.0013,stars:1,voxel:{sunColor:"#ffc8a8",sky:"#a88cf0",ground:"#4a3a80",ambient:.8,sunPower:.95}},rain:{mood:{zenith:S(.03,.045,.1),horizon:S(.13,.17,.32),warm:S(.3,.32,.5),halo:S(.1,.1,.14),bounce:S(.05,.06,.12),warmK:.4},sun:new w(.7,.8,1),power:.8,exposure:1.15,wet:1,fog:.0042,stars:.35,voxel:{sunColor:"#c8d4f0",sky:"#8a98d0",ground:"#3a4070",ambient:.82,sunPower:.7}},night:{mood:{zenith:S(.006,.008,.03),horizon:S(.028,.03,.1),warm:S(.1,.07,.22),halo:S(.1,.09,.2),bounce:S(.02,.02,.05),warmK:.7},sun:new w(.6,.66,1),power:.9,exposure:1.35,wet:.7,fog:.0022,stars:1.5,voxel:{sunColor:"#a8b0ff",sky:"#5a58b0",ground:"#241f48",ambient:.66,sunPower:.6}}},da={clear:{mood:{zenith:S(.001,.001,.002),horizon:S(.002,.002,.004),warm:S(.006,.006,.007),halo:S(.1,.095,.09),bounce:S(.1,.1,.105),warmK:.5},sun:new w(1,.965,.9),power:7.6,exposure:.92,wet:0,stars:.9,disc:new w(60,57,52),voxel:{sunColor:"#fff6e6",sky:"#5a6488",ground:"#6a6a70",ambient:.6,sunPower:1.3}},rain:{mood:{zenith:S(.02,.024,.034),horizon:S(.1,.11,.13),warm:S(.16,.16,.17),halo:S(.1,.1,.1),bounce:S(.12,.125,.14),warmK:.4},sun:new w(.86,.92,1),power:2.2,exposure:1.15,wet:.8,stars:.25,disc:new w(0,0,0),voxel:{sunColor:"#d4dcea",sky:"#8a94b0",ground:"#5a5c66",ambient:.8,sunPower:.8}},night:{mood:{zenith:S(.001,.002,.005),horizon:S(.004,.007,.016),warm:S(.01,.016,.034),halo:S(.02,.03,.05),bounce:S(.03,.04,.065),warmK:.5},sun:new w(.42,.62,1),power:1.5,exposure:1.6,wet:0,stars:1.4,disc:new w(0,0,0),voxel:{sunColor:"#8fb0ff",sky:"#33426e",ground:"#22263a",ambient:.56,sunPower:.6}}},ma={mars:{mood:{zenith:S(.25,.145,.085),horizon:S(.74,.46,.29),warm:S(1.15,.86,.68),halo:S(.5,.6,.78),bounce:S(.27,.12,.06),warmK:.8},sun:new w(1,.8,.62),power:5.2,exposure:.98,voxel:{sunColor:"#ffd6ae",sky:"#e0a882",ground:"#8a4426",ambient:.84,sunPower:1.05}},europa:{mood:{zenith:S(.002,.004,.01),horizon:S(.016,.034,.075),warm:S(.05,.075,.12),halo:S(.16,.17,.2),bounce:S(.2,.25,.32),warmK:.6},sun:new w(.95,.975,1),power:4.4,exposure:.72,voxel:{sunColor:"#f0f8ff",sky:"#6484aa",ground:"#9db4ca",ambient:.84,sunPower:1.05}},space:{mood:{zenith:S(.006,.006,.036),horizon:S(.09,.04,.2),warm:S(.4,.16,.1),halo:S(.36,.17,.08),bounce:S(.11,.09,.22),warmK:.6},sun:new w(1,.66,.4),power:2.6,exposure:1.05,voxel:{sunColor:"#ffc89a",sky:"#8c84f0",ground:"#3e3480",ambient:.8,sunPower:.95}}},ha={clear:{mood:Sr,sun:new w(1,.71,.43),power:6,clouds:[new w(.86,.72,.8),new w(1.7,1.06,.72)],disc:new w(26,18,10),exposure:.74,fog:.0021,voxel:{sunColor:"#ffd2a0",sky:"#a9bfe6",ground:"#9aa8c0",ambient:.84,sunPower:1.1}},rain:{mood:xo,sun:new w(.85,.92,1),power:.9,clouds:[new w(.5,.55,.62),new w(.72,.76,.82)],disc:new w(0,0,0),exposure:.74,fog:.0085,voxel:{sunColor:"#e2e9f2",sky:"#c4cedb",ground:"#aeb8c6",ambient:.9,sunPower:.7}},night:{mood:vo,sun:new w(.55,.7,1),power:1.1,clouds:[new w(.03,.045,.1),new w(.16,.2,.34)],disc:new w(6,6.4,7),exposure:1.35,fog:.0028,voxel:{sunColor:"#9fb4ff",sky:"#4a5a9a",ground:"#3a4468",ambient:.66,sunPower:.55}}},pa={lit:"#8fae4c",dim:"#4b6f2c",dry:"#b7a758",dirt:"#8d6b47"},ga={inner:[.03,.072,.02],outer:[.12,.225,.045]},yo=`
uniform vec3 uSkyZ, uSkyH, uSkyW, uSkyO; uniform float uSkyK;
vec3 skyCol( vec3 d, vec3 sun ) {
  float y = max( 0.0, d.y );
  float c = max( 0.0, dot( d, sun ) );
  float az = max( 0.0, dot( normalize( d.xz + 1e-5 ), normalize( sun.xz ) ) );
  float up = 1.0 - exp( -y * 3.4 );
  vec3 col = mix( uSkyH, uSkyZ, up );
  col = mix( col, uSkyW, az * az * az * exp( -y * 5.0 ) * uSkyK );
  return col + uSkyO * ( pow( c, 10.0 ) * 0.5 + pow( c, 90.0 ) * 2.2 );
}`,wo=`
uniform vec3 uNebA, uNebB, uNebC;
vec3 nebula( vec3 d, float fine ) {
  // 은하수 띠의 축에 맞춰 돌려 읽어요
  vec3 q = vec3( d.x * 0.80 + d.y * 0.60, -d.x * 0.60 + d.y * 0.80, d.z );
  float band = exp( -q.y * q.y * 9.0 );
  vec2 uv = vec2( atan( q.z, q.x ) * 0.477, q.y );
  vec4 w = texture2D( uNoise, uv * vec2( 1.0, 0.8 ) );
  float a = texture2D( uNoise, uv * vec2( 2.0, 1.5 ) + ( w.rg - 0.5 ) * 0.55 ).b;
  float b = texture2D( uNoise, uv * vec2( 5.0, 3.6 ) + ( w.gb - 0.5 ) * 0.40 + 0.37 ).b;
  float body = smoothstep( 0.44, 0.92, a * 0.62 + b * 0.38 + band * 0.17 );
  body *= body;
  float lane = smoothstep( 0.46, 0.62, b * 0.6 + w.b * 0.4 ) * band;
  vec3 col = mix( uNebA, uNebB, smoothstep( 0.35, 0.65, w.b ) ) * body * ( 0.30 + 1.1 * band );
  col += uNebC * pow( band, 3.0 ) * smoothstep( 0.5, 0.85, a ) * 0.55;
  col *= 1.0 - 0.72 * lane;
  // 별: 정육면체 면마다 잔알갱이를 점으로(크기가 어디서나 비슷해요)
  vec3 m = abs( d );
  vec2 st = m.x > max( m.y, m.z ) ? d.yz / m.x : ( m.y > m.z ? d.xz / m.y : d.xy / m.z );
  float s1 = texture2D( uNoise, st * 0.9 + 0.13 ).a;
  float s2 = texture2D( uNoise, st * 1.9 + 0.57 ).a;
  float tw = 0.75 + 0.25 * sin( uTime * 2.0 + s2 * 60.0 );
  col += vec3( 0.92, 0.95, 1.0 ) * ( smoothstep( 0.955, 1.0, s1 ) * 2.6 * tw + smoothstep( 0.93, 1.0, s2 ) * ( 0.25 + band ) * 0.8 ) * fine;
  return col;
}`,Me=4,Ao=`
varying vec3 vLW;
#ifdef LOOK_ROAD
attribute vec4 aRoad; varying vec4 vRoad;
#endif
#if defined( LOOK_TREE ) || defined( LOOK_TREEV )
attribute vec2 aTree; varying vec2 vTree;
#endif
#ifdef LOOK_TRACK
attribute vec4 aTrack; varying vec4 vTrack;
#endif
`,So=`
{
  vec4 lw = vec4( transformed, 1.0 );
  #ifdef USE_INSTANCING
  lw = instanceMatrix * lw;
  #endif
  vLW = ( modelMatrix * lw ).xyz;
  #ifdef LOOK_ROAD
  vRoad = aRoad;
  #endif
  #if defined( LOOK_TREE ) || defined( LOOK_TREEV )
  vTree = aTree;
  #endif
  #ifdef LOOK_TRACK
  vTrack = aTrack;
  #endif
}
`,Ro=`
varying vec3 vLW;
uniform sampler2D uNoise;
uniform sampler2D uTread;
uniform sampler2D uShade;
uniform vec4 uShadeO;
uniform vec3 uSunW;
uniform vec3 uSunC;
uniform vec2 uMove;
uniform float uFogK;
uniform vec4 uCarP[ ${Me} ];
uniform vec4 uCarD[ ${Me} ];
uniform vec4 uLamp;
uniform vec3 uLampD;
uniform float uTime;
uniform vec4 uAmb[ 3 ];
uniform vec4 uLake;
uniform float uCap;
#ifdef LOOK_ROAD
varying vec4 vRoad;
#endif
#if defined( LOOK_TREE ) || defined( LOOK_TREEV )
varying vec2 vTree;
#endif
#if defined( LOOK_TREE ) || defined( LOOK_ROCK )
uniform vec3 uLeafA, uLeafB;
#endif
#ifdef LOOK_ROCK
uniform vec3 uStone;
#endif
#ifdef LOOK_TRACK
varying vec4 vTrack;
#endif
#ifdef LOOK_ASPHALT
uniform float uEdge, uWetK, uDust;
uniform vec3 uDustC;
#endif
#ifdef LOOK_LAMPS
uniform vec3 uFloodC;
uniform vec4 uFlood[ 4 ];
float lkLamp = 0.0;
#endif
#ifdef LOOK_LAMPS2
uniform vec3 uFloodD;
float lkLamp2 = 0.0;
#endif
#ifdef LOOK_NEON
uniform vec3 uNeonA, uNeonB;
#endif
#ifdef LOOK_GLASS
uniform float uEdge;
#endif
#ifdef LOOK_CROWD
uniform vec3 uSeat, uFan;
float lkHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
#endif
#ifdef LOOK_CAR
uniform float uVis;
uniform mat4 uCarInv;
uniform float uSnowOn;
#endif
#ifdef LOOK_GROUND
uniform vec3 uLit;
uniform vec3 uDim;
uniform float uRut;
#endif
#ifdef LOOK_GRASS
uniform vec3 uDirt, uDry;
uniform float uEdge;
#endif
float lkSun = 1.0;
float lkAO = 1.0;
float lkThick = 0.0;
float lkIce = 0.0;
vec3 lkWN = vec3( 0.0, 1.0, 0.0 );
${yo}
#ifdef LOOK_NEB
${wo}
#endif
/* 움직이는 방향으로 길게 읽어요: 땅의 결만 진행 방향으로 번져서, 화면을 다시 그리지 않고도 속도감이 나요. */
vec4 lkTex( sampler2D t, float k ) {
  vec2 uv = vLW.xz * k;
  #ifdef FX_BLUR
  vec2 dx = dFdx( uv ), dy = dFdy( uv ), mv = uMove * k;
  dy += dot( dy, mv ) < 0.0 ? -mv : mv;
  return textureGrad( t, uv, dx, dy );
  #else
  return texture2D( t, uv );
  #endif
}
vec3 lkAir( vec3 col ) {
  #ifdef LOOK_AIRLESS
  return col;
  #endif
  vec3 d = vLW - cameraPosition;
  float L = length( d );
  d /= L;
  #ifdef FX_SKY
  float f = 1.0 - exp( -pow( L * uFogK, 1.35 ) );
  f *= mix( 1.0, 0.62, clamp( vLW.y * 0.008, 0.0, 1.0 ) );
  vec3 far = skyCol( normalize( vec3( d.x, max( d.y, 0.015 ), d.z ) ), uSunW );
  return mix( col, far, f );
  #else
  return mix( col, vec3( 0.62, 0.72, 0.84 ), 1.0 - exp( -pow( L * uFogK * 0.8, 1.35 ) ) );
  #endif
}
#ifdef LOOK_PITS
float lkH1( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
/* 달 구덩이 한 겹: 칸마다 하나씩, 움푹한 바닥과 솟은 테. 돌려주는 값 = 기울기(xz)와 바닥의 어두움 */
vec3 lkPit( vec2 p, float size, float keep ) {
  vec2 c = floor( p / size );
  float h = lkH1( c );
  if ( h > keep ) return vec3( 0.0 );
  vec2 o = ( vec2( lkH1( c + 3.1 ), lkH1( c + 7.7 ) ) - 0.5 ) * 0.4;
  vec2 q = ( p / size - c - 0.5 - o );
  float r = 0.07 + 0.22 * pow( lkH1( c + 11.3 ), 1.6 );
  float d = length( q ) / r;
  float slope = d < 1.0 ? d * d * smoothstep( 1.0, 0.86, d ) * 1.5 : -0.9 * smoothstep( 1.0, 1.12, d ) * exp( -( d - 1.0 ) * 4.0 );
  return vec3( -q / max( length( q ), 1e-4 ) * slope, smoothstep( 1.05, 0.5, d ) );
}
#endif
/* 차 네 대의 닿은 그늘과 긴 해 그림자: 그림자 그림 없이 상자를 해 반대쪽으로 끌어 본 거리로 계산해요. */
void lkCars() {
  float hs = length( uSunW.xz );
  vec2 away = -uSunW.xz / hs;
  float reach = 1.35 * hs / uSunW.y;
  for ( int i = 0; i < LOOK_CARS; i ++ ) {
    vec2 p = vLW.xz - uCarP[ i ].xy;
    if ( dot( p, p ) > 90.0 ) continue;
    vec2 f = uCarD[ i ].xy;
    vec2 hb = uCarD[ i ].zw;
    vec2 q = abs( vec2( dot( p, f ), dot( p, vec2( -f.y, f.x ) ) ) ) - hb;
    float d0 = length( max( q, 0.0 ) ) + min( max( q.x, q.y ), 0.0 );
    #ifdef FX_AO
    lkAO *= mix( 1.0, 0.30 + 0.70 * smoothstep( -0.5, 0.7, d0 ), uCarP[ i ].w );
    #endif
    #ifdef FX_SKY
    float t = clamp( dot( p, away ), 0.0, reach );
    vec2 r = p - away * t;
    q = abs( vec2( dot( r, f ), dot( r, vec2( -f.y, f.x ) ) ) ) - hb * ( 1.0 - 0.32 * t / reach ) + 0.22;
    float d1 = length( max( q, 0.0 ) ) + min( max( q.x, q.y ), 0.0 ) - 0.2;
    float s = 0.10 + t * 0.10;
    lkSun *= mix( 1.0, smoothstep( -s, s, d1 ), uCarP[ i ].w );
    #endif
  }
}
void lkShadeMap() {
  vec2 uv = ( vLW.xz - uShadeO.xy ) * uShadeO.z;
  vec2 e = smoothstep( vec2( 0.5 ), vec2( 0.47 ), abs( uv - 0.5 ) );
  vec4 st = texture2D( uShade, uv );
  vec2 s = mix( vec2( 1.0 ), st.rg, e.x * e.y );
  #ifdef LOOK_LAMPS
  lkLamp = st.b * e.x * e.y;
  #endif
  #ifdef LOOK_LAMPS2
  lkLamp2 = st.a * e.x * e.y;
  #endif
  #ifdef FX_SKY
  lkSun = s.x;
  #endif
  #ifdef FX_AO
  lkAO = s.y;
  #endif
}
#if defined( LOOK_ROAD )
/* 지나간 차들이 눌러 놓은 골 두 줄. 돌려주는 값: 깊이, x 는 골 안의 자리(타이어 무늬용) */
vec2 lkRut( float lat, float s ) {
  float a = lat - 0.5 * sin( s * 0.021 ) - 0.32 * sin( s * 0.047 + 1.0 );
  float b = lat + 1.75 * sin( s * 0.0127 + 2.0 ) + 0.4 * sin( s * 0.06 );
  float ga = ( abs( a ) - 0.86 ) / 0.20, gb = ( abs( b ) - 0.86 ) / 0.17;
  float ha = exp( -ga * ga * ga * ga ) , hb = exp( -gb * gb * gb * gb ) * 0.62;
  return ha > hb ? vec2( ha, ga ) : vec2( hb, gb );
}
#endif
`,To=`
lkWN = inverseTransformDirection( normal, viewMatrix );
#ifdef LOOK_GROUND
{
  lkShadeMap();
  lkCars();
  float cd = length( vLW - cameraPosition );
  vec3 snow = uLit;
  float rough = 0.88;
  vec2 bump = vec2( 0.0 );
  float hgt = 0.5;
  #ifdef FX_NOISE
  vec4 n1 = texture2D( uNoise, vLW.xz * 0.021 );
  vec4 n2 = lkTex( uNoise, 0.16 );
  vec4 n3 = lkTex( uNoise, 1.05 );
  hgt = n1.b * 0.35 + n2.b * 0.4 + n3.b * 0.25;
  snow = mix( uDim, uLit, smoothstep( 0.18, 0.62, hgt ) );
  bump = ( n1.rg - 0.5 ) * 0.5 + ( n2.rg - 0.5 ) * 1.25 + ( n3.rg - 0.5 ) * 1.1;
  #endif
  #ifdef LOOK_ROAD
  float pressed = smoothstep( 5.6, 4.0, abs( vRoad.x ) ) * uRut;
  // 얼음으로 내려서는 물가에서는 골이 옅어져요
  pressed *= smoothstep( 1.0, 1.16, length( ( vLW.xz - uLake.xy ) / uLake.zw ) );
  snow *= mix( vec3( 1.0 ), vec3( 0.86, 0.90, 0.95 ), pressed );
  #ifdef FX_NORMAL
  {
    float br = 0.55 + 0.45 * smoothstep( 0.25, 0.6, hgt );
    vec2 r0 = lkRut( vRoad.x, vRoad.y );
    float dh = ( lkRut( vRoad.x + 0.05, vRoad.y ).x - lkRut( vRoad.x - 0.05, vRoad.y ).x ) * br * pressed;
    float in0 = r0.x * br * pressed;
    bump *= 1.0 - 0.72 * in0;
    bump += vRoad.zw * dh * 0.95;
    vec2 tuv = vec2( r0.y * 0.5 + 0.5, vRoad.y * 1.15 );
    vec4 td = texture2D( uTread, tuv );
    float near = smoothstep( 46.0, 10.0, cd );
    vec2 tn = ( td.rg - 0.5 ) * 1.5 * in0 * near;
    bump += vRoad.zw * tn.x + vec2( vRoad.w, -vRoad.z ) * tn.y;
    snow *= mix( vec3( 1.0 ), vec3( 0.50, 0.57, 0.69 ) * ( 0.82 + 0.24 * td.b ), in0 * 0.9 );
    #ifdef FX_AO
    lkAO *= 1.0 - 0.42 * in0;
    #endif
    #ifdef FX_ROUGH
    // 눌리고 녹았다 언 자리는 반질반질해요
    rough = mix( rough, 0.30, in0 * ( 0.35 + 0.65 * smoothstep( 0.35, 0.6, hgt ) ) );
    #endif
  }
  #endif
  #ifdef FX_ROUGH
  float glaze = smoothstep( 0.56, 0.72, hgt ) * pressed;
  rough = mix( rough, 0.24, glaze * 0.75 );
  snow *= mix( vec3( 1.0 ), vec3( 0.80, 0.87, 0.95 ), glaze * 0.6 );
  #endif
  lkThick = 1.0 - 0.75 * pressed;
  #else
  lkThick = 1.0;
  #endif
  #ifdef LOOK_GRASS
  // 풀밭: 큰 얼룩으로 색을 나누고, 길가는 흙이 드러나요
  {
    float big = texture2D( uNoise, vLW.xz * 0.0065 + 0.31 ).b;
    snow = mix( uDim, uLit, smoothstep( 0.30, 0.70, hgt * 0.55 + big * 0.45 ) );
    snow = mix( snow, uDry, smoothstep( 0.52, 0.74, big * 0.6 + hgt * 0.4 ) * 0.55 );
    #ifdef LOOK_MOW
    // 경기장 잔디: 깎은 방향대로 밝고 어두운 띠, 트랙 옆은 칠한 바닥
    float mw = sin( dot( vLW.xz, vec2( 0.30, 0.46 ) ) );
    snow *= 1.0 + 0.24 * clamp( mw * 7.0, -1.0, 1.0 ) * smoothstep( 260.0, 60.0, cd );
    #ifdef LOOK_ROAD
    float ax = abs( vRoad.x );
    float band = smoothstep( uEdge + 0.05, uEdge - 0.05, ax );
    float line = band * smoothstep( uEdge - 0.32, uEdge - 0.26, ax );
    float seg = step( 0.5, fract( vRoad.y / 12.0 ) );
    snow = mix( snow, mix( uDirt, uDirt * 1.3 + 0.012, seg ) * ( 0.75 + 0.5 * hgt ), band );
    snow = mix( snow, vec3( 0.78 ), line );
    bump *= 1.0 - 0.8 * band;
    lkThick = 1.0 - band;
    #endif
    #elif defined( LOOK_ROAD )
    float dirt = smoothstep( 2.4, 0.1, abs( vRoad.x ) - uEdge + ( hgt - 0.5 ) * 3.4 );
    snow = mix( snow, uDirt * ( 0.62 + 0.8 * hgt ), dirt );
    bump *= 1.0 - 0.3 * dirt;
    lkThick = 1.0 - dirt;
    #endif
    rough = 0.95;
  }
  #endif
  #ifdef LOOK_PITS
  {
    lkThick = 0.0;
    float fade = smoothstep( 140.0, 25.0, cd );
    vec3 p1 = lkPit( vLW.xz, 9.0, 0.42 ), p2 = lkPit( vLW.xz + 41.0, 2.3, 0.5 );
    vec3 p3 = lkPit( vLW.xz * mat2( 0.8, 0.6, -0.6, 0.8 ), 27.0, 0.5 );
    bump = bump * 0.62 + ( p1.xy * 0.5 + p3.xy * 0.5 ) + p2.xy * 0.42 * fade;
    snow *= 1.0 - 0.16 * p1.z - 0.12 * p3.z;
  }
  #endif
  #ifdef LOOK_CRACK
  {
    // 얼음 위성: 얼음판을 가르는 붉은 갈색 금과, 눈이 쓸려 드러난 푸른 얼음
    float q1 = texture2D( uNoise, vLW.xz * 0.0052 + 0.21 ).b, q2 = texture2D( uNoise, vLW.zx * 0.0125 + 0.67 ).b;
    float glz = smoothstep( 0.50, 0.63, hgt * 0.6 + q2 * 0.4 );
    snow = mix( snow, vec3( 0.20, 0.40, 0.56 ), glz * 0.62 );
    rough = mix( rough, 0.20, glz );
    bump *= 1.0 - 0.75 * glz;
    float ln = max( smoothstep( 0.022, 0.004, abs( q1 - 0.50 ) ), smoothstep( 0.020, 0.004, abs( q2 - 0.47 ) ) * 0.7 );
    snow = mix( snow, vec3( 0.33, 0.13, 0.07 ), ln * 0.72 * ( 0.6 + 0.7 * hgt ) );
  }
  #endif
  diffuseColor.rgb = snow;
  roughnessFactor = rough;
  lkWN = normalize( lkWN + vec3( bump.x, 0.0, bump.y ) * 0.85 );
  lkIce = 1.0 - rough;
}
#endif
#ifdef LOOK_ICE
{
  lkShadeMap();
  lkCars();
  vec4 n1 = texture2D( uNoise, vLW.xz * 0.013 );
  vec4 n2 = lkTex( uNoise, 0.085 );
  vec4 n3 = lkTex( uNoise, 0.5 );
  // 물가 쪽은 눈이 쌓여 들쭉날쭉하고, 가운데는 바람에 쓸려 얼음이 드러나요
  float shore = smoothstep( 0.80, 1.0, length( ( vLW.xz - uLake.xy ) / uLake.zw ) );
  float drift = smoothstep( 0.55, 0.68, n1.b * 0.45 + n2.b * 0.42 + n3.b * 0.13 + shore * 0.42 );
  #ifndef FX_NOISE
  drift = 0.0;
  #endif
  vec3 ice = vec3( 0.13, 0.22, 0.30 );
  #ifdef FX_NOISE
  float crack = smoothstep( 0.035, 0.0, abs( n1.b - 0.47 ) ) * 0.5 + smoothstep( 0.03, 0.0, abs( n2.b - 0.52 ) ) * 0.35;
  ice = mix( ice, vec3( 0.50, 0.62, 0.72 ), crack + n3.b * 0.10 );
  lkWN = normalize( lkWN + vec3( n3.r - 0.5, 0.0, n3.g - 0.5 ) * mix( 0.035, 0.7, drift ) );
  #endif
  diffuseColor.rgb = mix( ice, vec3( 0.86, 0.90, 0.95 ), drift );
  roughnessFactor = mix( 0.42, 0.9, drift );
  #ifdef FX_ROUGH
  roughnessFactor = mix( 0.10, 0.9, drift );
  #endif
  lkIce = 1.0 - drift;
  lkThick = drift * 0.6;
}
#endif
#ifdef LOOK_TREE
{
  vec3 la = uLeafA, lb = uLeafB;
  #ifdef USE_COLOR
  la *= vColor; lb *= vColor;
  #endif
  vec3 leaf = mix( la, lb, vTree.x );
  float cap = smoothstep( 0.30, 0.62, lkWN.y );
  #ifdef FX_NOISE
  vec4 n1 = texture2D( uNoise, vec2( vLW.x + vLW.z * 0.7, vLW.y * 1.3 + vLW.z * 0.4 ) * 0.42 );
  cap = smoothstep( 0.44, 0.62, lkWN.y * 0.62 + ( n1.b - 0.5 ) * 1.1 + 0.16 * vTree.x );
  leaf *= 0.65 + 0.8 * n1.b;
  // 눈이 없는 숲: 잎 뭉치가 보이게 잔무늬를 한 겹 더(멀면 옅게)
  if ( uCap < 0.5 ) {
    vec3 an = abs( lkWN );
    vec2 at4 = an.y > max( an.x, an.z ) ? vLW.xz : ( an.x > an.z ? vLW.zy : vLW.xy );
    vec4 n4 = texture2D( uNoise, at4 * 1.15 );
    float k4 = smoothstep( 55.0, 12.0, length( cameraPosition - vLW ) );
    leaf *= mix( 1.0, 0.55 + 0.9 * smoothstep( 0.25, 0.75, n4.b ), k4 );
    lkWN = normalize( lkWN + vec3( n4.r - 0.5, n4.g - 0.5, n4.a - 0.5 ) * 1.1 * k4 );
  }
  lkWN = normalize( lkWN + vec3( n1.r - 0.5, ( n1.g - 0.5 ) * 0.5, n1.g - 0.5 ) * 0.9 );
  #endif
  cap *= uCap;
  diffuseColor.rgb = mix( leaf, vec3( 0.86, 0.90, 0.96 ), cap );
  // 줄기(aTree.x < 0)
  if ( vTree.x < 0.0 ) diffuseColor.rgb = vec3( 0.115, 0.072, 0.045 );
  roughnessFactor = 0.92;
  #ifdef FX_AO
  lkAO = mix( 0.30, 1.0, max( vTree.x, 0.35 * step( vTree.x, 0.0 ) ) ) * mix( 0.45, 1.0, smoothstep( 0.0, 0.55, vTree.y ) );
  #endif
  #ifdef FX_SKY
  lkSun = smoothstep( 0.10, 0.62, vTree.y ) * mix( 0.45, 1.0, vTree.x );
  #endif
  // 잎도 해를 등지면 얇게 비쳐요
  lkThick = mix( cap, 1.0, 1.0 - uCap );
}
#endif
#ifdef LOOK_ROCK
{
  float cap = smoothstep( 0.35, 0.7, lkWN.y );
  vec3 stone = uStone;
  #ifdef FX_NOISE
  #ifdef LOOK_STRATA
  // 큰 바위: 넓은 결로 읽어야 같은 무늬가 되풀이되지 않아요
  vec4 n1 = texture2D( uNoise, ( vLW.xz + vLW.y * vec2( 0.6, 0.23 ) ) * 0.055 );
  #else
  vec4 n1 = texture2D( uNoise, ( vLW.xz + vLW.y * 0.6 ) * 0.45 );
  #endif
  cap = smoothstep( 0.42, 0.55, lkWN.y * 0.75 + ( n1.b - 0.5 ) * 0.6 );
  stone *= 0.55 + n1.b;
  #ifdef LOOK_STRATA
  // 켜켜이 쌓인 지층
  float bed = texture2D( uNoise, vec2( 0.37 + vLW.x * 0.0006, vLW.y * 0.045 + n1.b * 0.03 ) ).b;
  stone *= mix( vec3( 0.62, 0.52, 0.50 ), vec3( 1.42, 1.34, 1.22 ), smoothstep( 0.34, 0.66, bed ) );
  #endif
  lkWN = normalize( lkWN + vec3( n1.r - 0.5, 0.0, n1.g - 0.5 ) * 0.7 );
  #endif
  #ifdef LOOK_FAR
  cap = smoothstep( 0.30, 0.58, lkWN.y + 0.0011 * vLW.y );
  #ifdef FX_NOISE
  vec4 m1 = texture2D( uNoise, vec2( atan( vLW.z, vLW.x ) * 3.2, vLW.y * 0.010 ) );
  cap = smoothstep( 0.46, 0.66, lkWN.y * 0.72 + ( m1.b - 0.5 ) * 1.25 + 0.0012 * vLW.y );
  lkWN = normalize( lkWN + vec3( m1.r - 0.5, 0.0, m1.g - 0.5 ) * 1.5 );
  #endif
  stone = vec3( 0.20, 0.21, 0.25 );
  #endif
  cap *= uCap;
  #ifdef LOOK_FAR
  // 눈이 없는 곳의 먼 산은 숲으로 덮여요
  stone = mix( mix( uLeafB, uLeafA, 0.35 ) * 1.1, stone, uCap );
  #endif
  diffuseColor.rgb = mix( stone, vec3( 0.88, 0.91, 0.96 ), cap );
  roughnessFactor = 0.9;
  #ifndef LOOK_FAR
  lkShadeMap();
  #endif
  lkThick = cap * 0.5;
}
#endif
#ifdef LOOK_TRACK
{
  lkShadeMap();
  lkCars();
  vec4 td = texture2D( uTread, vec2( vTrack.x * 0.5 + 0.5, vTrack.y * 1.15 ) );
  float edge = smoothstep( 1.0, 0.72, abs( vTrack.x ) );
  vec3 c = vec3( 0.56, 0.62, 0.74 ) * ( 0.80 + 0.26 * td.b );
  diffuseColor = vec4( c, edge * vTrack.z );
  roughnessFactor = 0.5;
  #ifdef FX_NORMAL
  vec2 fw = vec2( cos( vTrack.w ), sin( vTrack.w ) );
  vec2 sd = vec2( -fw.y, fw.x );
  vec2 tn = ( td.rg - 0.5 ) * 1.7;
  lkWN = normalize( lkWN + vec3( sd.x * ( tn.x + vTrack.x * 0.55 ) + fw.x * tn.y, 0.0, sd.y * ( tn.x + vTrack.x * 0.55 ) + fw.y * tn.y ) );
  #endif
  #ifdef FX_ROUGH
  roughnessFactor = 0.32;
  #endif
  #ifdef FX_AO
  lkAO *= 0.74;
  #endif
}
#endif
#ifdef LOOK_ASPHALT
{
  // 있던 노면 그림(금·이음매)은 그대로 두고, 그늘·물기·흙먼지·타이어가 지나간 자리만 얹어요
  lkShadeMap();
  lkCars();
  vec3 base = diffuseColor.rgb;
  float hgt = 0.5;
  roughnessFactor = 0.86;
  #ifdef FX_NOISE
  vec4 n1 = texture2D( uNoise, vLW.xz * 0.027 );
  vec4 n2 = lkTex( uNoise, 0.21 );
  vec4 n3 = lkTex( uNoise, 1.6 );
  hgt = n1.b * 0.55 + n2.b * 0.45;
  base *= 0.80 + 0.45 * n2.b;
  lkWN = normalize( lkWN + vec3( n3.r - 0.5, 0.0, n3.g - 0.5 ) * 0.42 + vec3( n2.r - 0.5, 0.0, n2.g - 0.5 ) * 0.12 );
  #endif
  #ifdef LOOK_ROAD
  float a = abs( vRoad.x );
  #ifdef FX_NORMAL
  float lane = exp( -pow( ( abs( vRoad.x - 1.9 * sign( vRoad.x ) ) - 0.8 ) / 0.34, 2.0 ) );
  base *= 1.0 - 0.34 * lane * smoothstep( 0.25, 0.6, hgt + 0.1 );
  #endif
  #ifdef FX_NOISE
  float dust = smoothstep( uEdge - 1.6, uEdge + 0.2, a + ( hgt - 0.5 ) * 2.6 );
  base = mix( base, uDustC, dust * 0.72 * uDust );
  #endif
  #endif
  #ifdef FX_ROUGH
  float wet = smoothstep( 0.52 - 0.34 * uWetK, 0.80 - 0.22 * uWetK, hgt );
  roughnessFactor = mix( 0.66, 0.40 - 0.16 * uWetK, wet );
  base *= 1.0 - 0.34 * wet;
  lkWN = normalize( mix( lkWN, vec3( 0.0, 1.0, 0.0 ), wet * 0.7 ) );
  #endif
  #if defined( LOOK_NEON ) && defined( LOOK_ROAD )
  {
    // 빛나는 고속도로: 양옆 네온 줄과 앞으로 흘러가는 빛, 바닥에 깔린 옅은 칸
    float s = vRoad.y;
    vec3 nc = vRoad.x > 0.0 ? uNeonB : uNeonA;
    float e0 = abs( a - ( uEdge - 1.35 ) );
    float aa = fwidth( a ) + 0.012;
    float wire = smoothstep( 0.075 + aa, 0.075 - aa * 0.4, e0 );
    float run = 0.45 + 1.9 * pow( fract( s / 26.0 - uTime * 0.85 ), 5.0 );
    totalEmissiveRadiance += nc * ( wire * ( 1.3 + run ) + exp( -e0 * 2.6 ) * 0.20 * ( 0.6 + run * 0.5 ) );
    float cd = length( vLW - cameraPosition );
    vec2 gd = abs( fract( vec2( vRoad.x / 2.25, s / 6.0 ) ) - 0.5 );
    vec2 gw = fwidth( vec2( vRoad.x / 2.25, s / 6.0 ) ) + vec2( 0.012, 0.005 );
    vec2 gl = smoothstep( gw * 1.5, gw * 0.4, gd );
    totalEmissiveRadiance += mix( uNeonA, uNeonB, vRoad.x / ( 2.0 * uEdge ) + 0.5 ) * max( gl.x, gl.y ) * 0.055 * smoothstep( 70.0, 12.0, cd ) * step( a, uEdge - 1.4 );
  }
  #endif
  diffuseColor.rgb = base;
}
#endif
#ifdef LOOK_GLASS
{
  // 별빛이 비치는 잔잔한 바닥: 하늘(성운)을 같은 식으로 되비춰요
  lkShadeMap();
  lkCars();
  vec4 n1 = texture2D( uNoise, vLW.xz * 0.018 + uTime * 0.0012 );
  vec4 n2 = lkTex( uNoise, 0.11 );
  float cd = length( vLW - cameraPosition );
  lkWN = normalize( vec3( ( n1.r - 0.5 ) * 0.10 + ( n2.r - 0.5 ) * 0.075, 1.0, ( n1.g - 0.5 ) * 0.10 + ( n2.g - 0.5 ) * 0.075 ) );
  diffuseColor.rgb = vec3( 0.020, 0.016, 0.045 ) * ( 0.6 + 0.8 * n2.b );
  roughnessFactor = 0.6;
  #ifdef LOOK_ROAD
  float ed = max( 0.0, abs( vRoad.x ) - uEdge );
  vec3 nc = vRoad.x > 0.0 ? uNeonB : uNeonA;
  totalEmissiveRadiance += nc * ( exp( -ed * 1.1 ) * 0.22 + exp( -ed * 0.28 ) * 0.028 ) * ( 0.7 + 0.6 * n2.b );
  #endif
  lkIce = 1.0;
}
#endif
#ifdef LOOK_CRYSTAL
{
  // 빛나는 수정: aTree.x = 밑 0 → 끝 1, 색은 그루마다(vColor)
  vec3 V = normalize( cameraPosition - vLW );
  float rim = pow( 1.0 - abs( dot( lkWN, V ) ), 2.2 );
  vec3 c = vec3( 0.4, 0.7, 1.0 );
  #ifdef USE_COLOR
  c = vColor;
  #endif
  vec4 nc4 = texture2D( uNoise, vec2( vLW.x + vLW.z, vLW.y * 0.6 ) * 0.35 );
  diffuseColor.rgb = c * c * 0.35 + 0.02;
  roughnessFactor = 0.2;
  // 속에서 빛나요: 밑동은 어둡고 끝으로 갈수록 밝게, 면마다 결이 달라요
  float core = 0.02 + 0.42 * pow( vTree.x, 2.6 ) + 0.05 * smoothstep( 0.45, 0.75, nc4.b );
  totalEmissiveRadiance += c * ( core * ( 0.55 + 0.9 * abs( lkWN.x * 0.7 + lkWN.z * 0.5 ) ) + rim * 0.38 ) * vTree.y;
  lkAO = 0.35 + 0.65 * vTree.x;
}
#endif
#ifdef LOOK_CROWD
{
  // 경기장 관중석: vRoad = 둘레를 따라간 거리 · 비탈을 따라간 거리 · 종류(0 전광판 1 좌석 2 벽 3 지붕 4 불빛 띠) · 칸 밝기
  float kind = vRoad.z;
  vec2 g = vRoad.xy;
  #ifdef LOOK_LAMPS
  lkLamp = 0.30;
  #endif
  roughnessFactor = 0.9;
  lkSun = 1.55;
  if ( kind < 0.5 ) {
    // 둘레 전광판: 천천히 흐르는 색 칸
    float u = g.x + uTime * 2.2;
    float id = floor( u / 9.0 );
    float f = fract( u / 9.0 );
    float h = lkHash( vec2( id, 3.0 ) );
    vec3 c = h < 0.34 ? vec3( 0.03, 0.16, 0.85 ) : ( h < 0.67 ? vec3( 0.95, 0.42, 0.03 ) : vec3( 0.02, 0.5, 0.42 ) );
    float bar = step( 0.16, f ) * step( f, 0.84 ) * step( 0.32, g.y ) * step( g.y, 0.74 ) * step( 0.34, lkHash( vec2( floor( f * 26.0 ), id ) ) );
    totalEmissiveRadiance += mix( c, vec3( 1.5, 1.4, 1.2 ), bar * 0.85 ) * 0.9;
    diffuseColor.rgb = vec3( 0.02 );
  } else if ( kind < 1.5 ) {
    vec2 cell = vec2( g.x / 0.68, g.y / 0.92 );
    float fw = max( fwidth( cell.x ), fwidth( cell.y ) );
    vec2 id = floor( cell );
    vec2 f = fract( cell ) - 0.5;
    float h = lkHash( id );
    float block = floor( g.x / 17.0 );
    float side = lkHash( vec2( block, floor( g.y / 40.0 ) ) );
    // 응원석마다 옷 색이 모여 있어요
    vec3 team = side < 0.4 ? uFan : ( side < 0.7 ? vec3( 0.42, 0.40, 0.44 ) : vec3( 0.55, 0.24, 0.05 ) );
    vec3 wear = mix( team, vec3( lkHash( id + 7.0 ), lkHash( id + 13.0 ), lkHash( id + 29.0 ) ) * 0.5, 0.38 );
    float bounce = 0.07 * sin( uTime * 6.0 + h * 6.28 + g.x * 0.12 );
    float body = smoothstep( 0.44, 0.30, length( ( f - vec2( 0.0, -0.2 + bounce ) ) * vec2( 1.0, 0.8 ) ) );
    float head = smoothstep( 0.21, 0.14, length( f - vec2( 0.0, 0.24 + bounce ) ) );
    float in0 = step( h, 0.88 );
    vec3 fine = mix( uSeat * 0.5, wear, body * in0 );
    fine = mix( fine, vec3( 0.42, 0.26, 0.17 ) * ( 0.35 + 0.8 * lkHash( id + 3.0 ) ), head * in0 );
    vec2 id3 = floor( cell / 3.0 );
    vec3 mid = mix( uSeat * 0.5, mix( team, vec3( lkHash( id3 + 7.0 ), lkHash( id3 + 13.0 ), lkHash( id3 + 29.0 ) ) * 0.4, 0.22 ), 0.60 );
    diffuseColor.rgb = mix( fine, mid, smoothstep( 0.45, 1.3, fw ) );
    // 계단 통로
    float st = abs( fract( g.x / 17.0 ) - 0.5 ) * 17.0;
    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.20, 0.21, 0.24 ), smoothstep( 7.75, 7.9, st ) );
    // 사진기 불빛
    float fl = step( 0.9982, lkHash( id3 + floor( uTime * 7.0 + lkHash( id3 ) * 40.0 ) * 0.137 ) );
    totalEmissiveRadiance += vec3( 2.6, 2.7, 3.0 ) * fl;
    lkAO = 0.55 + 0.45 * vRoad.w;
  } else if ( kind < 2.5 ) {
    float p = abs( fract( g.x / 8.5 ) - 0.5 ) * 8.5;
    diffuseColor.rgb = mix( vec3( 0.13, 0.15, 0.21 ), vec3( 0.30, 0.32, 0.38 ), smoothstep( 3.9, 3.95, p ) );
    lkAO = 0.6 + 0.4 * vRoad.w;
  } else if ( kind < 3.5 ) {
    float rb = smoothstep( 0.06, 0.02, abs( fract( g.x / 8.5 ) - 0.5 ) );
    diffuseColor.rgb = mix( vec3( 0.50, 0.53, 0.60 ), vec3( 0.16, 0.18, 0.24 ), rb );
    lkAO = 0.55 + 0.45 * vRoad.w;
  } else {
    float dot0 = smoothstep( 0.46, 0.38, abs( fract( g.x / 3.4 ) - 0.5 ) );
    diffuseColor.rgb = vec3( 0.03 );
    totalEmissiveRadiance += vec3( 1.0, 0.92, 0.76 ) * ( 0.12 + dot0 * vRoad.w );
  }
}
#endif
#ifdef LOOK_PROP
{
  lkShadeMap();
  // 높은 자리는 해 쪽으로 옮겨 읽어요: 땅의 그늘 지도로 물건 옆면의 그늘까지 어림해요
  #ifdef FX_SKY
  vec2 at = vLW.xz - uSunW.xz * ( vLW.y / max( 0.15, uSunW.y ) );
  lkSun = mix( lkSun, texture2D( uShade, ( at - uShadeO.xy ) * uShadeO.z ).r, 0.5 );
  #endif
  #ifdef FX_AO
  lkAO = mix( 0.5, 1.0, smoothstep( 0.0, 0.8, vLW.y ) );
  #endif
  #ifdef LOOK_LAMPS2
  lkLamp *= 0.16 * smoothstep( 7.0, 1.0, vLW.y );
  lkLamp2 *= 0.16 * smoothstep( 7.0, 1.0, vLW.y );
  #endif
}
#endif
#ifdef LOOK_CAR
{
  lkSun = uVis;
  vec3 q = ( uCarInv * vec4( vLW, 1.0 ) ).xyz;
  #ifdef FX_NOISE
  // 차에 튀어 붙은 눈: 아래쪽과 꽁무니에 많이, 윗면에는 얇게
  vec4 n1 = texture2D( uNoise, vec2( q.x + q.y * 0.7, q.z + q.y * 0.9 ) * 0.55 );
  vec4 n2 = texture2D( uNoise, vec2( q.x - q.y, q.z * 1.2 + q.y ) * 2.1 );
  float n = n1.b * 0.52 + n2.b * 0.48;
  float low = smoothstep( 1.0, 0.25, q.y ) * 0.36 + smoothstep( -1.2, -2.2, q.x ) * smoothstep( 1.45, 0.5, q.y ) * 0.30 + smoothstep( 0.8, 0.97, lkWN.y ) * 0.10;
  float cake = smoothstep( 0.62, 0.80, n + low - 0.13 ) * uSnowOn * ( 0.72 + 0.28 * n2.b );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.84, 0.88, 0.94 ), cake );
  roughnessFactor = mix( roughnessFactor, 0.95, cake );
  metalnessFactor *= 1.0 - cake;
  lkWN = normalize( lkWN + vec3( n2.r - 0.5, n2.g - 0.5, n2.r - 0.5 ) * 0.8 * cake );
  #endif
  #ifdef FX_AO
  lkAO = mix( 0.35, 1.0, smoothstep( 0.05, 0.75, q.y ) );
  #endif
}
#endif
normal = normalize( ( viewMatrix * vec4( lkWN, 0.0 ) ).xyz );
`,Lo=`
{
  vec3 V = normalize( cameraPosition - vLW );
  #if defined( FX_SKY ) && ! defined( LOOK_CAR ) && ! defined( LOOK_PROP )
  vec4 nn = vec4( lkWN, 1.0 );
  reflectedLight.indirectDiffuse += diffuseColor.rgb * max( vec3( 0.0 ), vec3( dot( uAmb[ 0 ], nn ), dot( uAmb[ 1 ], nn ), dot( uAmb[ 2 ], nn ) ) ) * 0.86;
  #if defined( LOOK_GROUND ) || defined( LOOK_TRACK ) || defined( LOOK_ASPHALT ) || defined( LOOK_CRYSTAL )
  float shine = ( 1.0 - roughnessFactor ) * ( 1.0 - roughnessFactor );
  float fz = 0.04 + 0.96 * pow( 1.0 - clamp( dot( lkWN, V ), 0.0, 1.0 ), 5.0 );
  vec3 rr = reflect( -V, lkWN );
  rr.y = max( rr.y, 0.02 );
  vec3 rs = skyCol( normalize( rr ), uSunW );
  #if defined( LOOK_NEB ) && defined( FX_ROUGH )
  rs += nebula( normalize( rr ), 0.0 ) * 2.2;
  #endif
  reflectedLight.indirectSpecular += rs * fz * shine;
  #endif
  #endif
  reflectedLight.indirectDiffuse *= lkAO;
  #ifdef LOOK_LAMPS
  // 조명탑: 구워 둔 불빛 웅덩이 + (반들거리는 노면에는) 길게 늘어진 불빛
  reflectedLight.directDiffuse += diffuseColor.rgb * uFloodC * lkLamp * ( 0.45 + 0.55 * max( 0.0, lkWN.y ) ) * lkAO;
  #ifdef LOOK_GLASS
  reflectedLight.directSpecular *= 0.12;
  #endif
  #ifdef LOOK_LAMPS2
  reflectedLight.directDiffuse += ( diffuseColor.rgb + 0.02 ) * uFloodD * lkLamp2 * lkAO;
  #endif
  #if defined( LOOK_ASPHALT ) && defined( FX_ROUGH ) && ! defined( LOOK_NEB )
  {
    // 잔무늬를 눌러 둔 면으로 비춰야 불빛이 연기처럼 흩어지지 않고 길게 늘어져요
    vec3 fR = reflect( -V, normalize( lkWN * vec3( 0.32, 1.0, 0.32 ) ) );
    vec3 fS = normalize( vec3( -V.z, 0.0, V.x ) );
    float fk = 0.0;
    for ( int i = 0; i < 4; i ++ ) {
      vec3 fl = normalize( uFlood[ i ].xyz - vLW );
      vec3 df = fR - fl;
      float la = dot( df, fS );
      float ve = dot( df, df ) - la * la;
      fk += exp( -la * la * 300.0 - ve * 9.0 ) * uFlood[ i ].w;
    }
    float fg = mix( 0.42, 1.0 - roughnessFactor, 0.55 );
    reflectedLight.directSpecular += uFloodC * fk * 0.75 * fg * fg * ( 0.35 + 0.65 * lkAO );
  }
  #endif
  #endif
  reflectedLight.indirectSpecular *= lkAO * mix( 1.0, 0.35 + 0.65 * lkSun, 0.6 );
  reflectedLight.directDiffuse *= mix( 1.0, lkAO, 0.35 );
  #ifdef FX_SKY
  #if defined( FX_SSS ) && ( defined( LOOK_GROUND ) || defined( LOOK_ICE ) || defined( LOOK_TREE ) || defined( LOOK_ROCK ) )
  // 눈 속 빛 번짐: 빛이 비스듬한 면도 은은히 밝고, 해를 등진 눈 둑 가장자리가 속에서부터 따뜻하게 빛나요
  float ndl = dot( lkWN, uSunW );
  float wrap = clamp( ( ndl + 0.55 ) / 1.55, 0.0, 1.0 ) - clamp( ndl, 0.0, 1.0 );
  float back = pow( clamp( dot( V, -normalize( uSunW + lkWN * 0.35 ) ), 0.0, 1.0 ), 3.0 );
  float rim = pow( 1.0 - clamp( dot( lkWN, V ), 0.0, 1.0 ), 2.0 );
  vec3 glow = uSunC * vec3( 1.0, 0.66, 0.50 ) * ( back * ( 0.25 + 0.9 * rim ) ) * lkSun;
  glow += uSunC * vec3( 0.72, 0.80, 1.0 ) * wrap * 0.16 * mix( 0.35, 1.0, lkSun );
  reflectedLight.directDiffuse += diffuseColor.rgb * glow * lkThick;
  #endif
  #if defined( LOOK_GROUND ) && ! defined( LOOK_GRASS ) && ! defined( LOOK_PITS ) && defined( FX_NOISE ) && defined( FX_ROUGH )
  // 눈 알갱이 반짝임(가까운 곳만)
  float gd = length( cameraPosition - vLW );
  float gl = texture2D( uNoise, vLW.xz * 2.9 + cameraPosition.xz * 0.012 ).a;
  float g2 = texture2D( uNoise, vLW.zx * 2.3 - cameraPosition.xz * 0.017 ).a;
  reflectedLight.directSpecular += uSunC * smoothstep( 0.93, 1.0, gl ) * smoothstep( 0.6, 1.0, g2 ) * lkSun * smoothstep( 26.0, 5.0, gd ) * 2.2;
  #endif
  #endif
  #ifdef FX_BEAM
  vec3 lq = vLW - uLamp.xyz;
  float lL = length( lq );
  float lc = dot( lq / lL, uLampD );
  float pool = smoothstep( 0.80, 0.97, lc ) * exp( -lL * 0.055 ) * smoothstep( 1.0, 5.0, lL ) * uLamp.w;
  reflectedLight.directDiffuse += diffuseColor.rgb * vec3( 1.0, 0.86, 0.62 ) * pool * ( 0.35 + 0.65 * max( 0.0, dot( lkWN, -lq / lL ) ) );
  #endif
}
`,Mo=`
uniform samplerCube uProbe;
uniform vec4 uProbeC;
uniform sampler2D uReflMap;
uniform mat4 uReflMat;
uniform float uPlanar;
`,ko=`
#ifdef LOOK_GLASS
{
  vec3 V = normalize( cameraPosition - vLW );
  vec3 R = reflect( -V, lkWN );
  R.y = max( R.y, 0.012 );
  R = normalize( R );
  float fr = 0.30 + 0.70 * pow( 1.0 - clamp( dot( lkWN, V ), 0.0, 1.0 ), 3.0 );
  vec3 rc = skyCol( R, uSunW );
  #ifdef LOOK_NEB
  rc += nebula( R, smoothstep( 90.0, 20.0, length( vLW - cameraPosition ) ) );
  #endif
  // 해 쪽 바닥이 하얗게 타지 않게 밝은 곳만 눌러요
  rc = rc / ( 1.0 + 1.5 * max( rc.r, max( rc.g, rc.b ) ) ) * 1.25;
  outgoingLight += rc * fr * ( 0.35 + 0.65 * lkAO );
}
#endif
#if defined( LOOK_ICE ) && defined( FX_REFLECT )
{
  vec3 V = normalize( cameraPosition - vLW );
  vec3 N = lkWN;
  vec3 R = reflect( -V, N );
  R.y = max( R.y, 0.01 );
  float fr = 0.20 + 0.80 * pow( 1.0 - clamp( dot( N, V ), 0.0, 1.0 ), 2.6 );
  vec3 rc;
  #if FX_REFLECT == 2
  if ( uPlanar > 0.5 ) {
    vec4 p = uReflMat * vec4( vLW, 1.0 );
    vec2 uv = p.xy / max( p.w, 1e-4 ) + N.xz * 0.35;
    rc = texture2D( uReflMap, clamp( uv, 0.002, 0.998 ) ).rgb;
  } else
  #endif
  {
    // 큐브 그림은 호수 한가운데에서 찍었으니, 둘레 숲까지의 거리만큼 시선을 바로잡아 읽어요
    vec3 o = vLW - uProbeC.xyz;
    float b = dot( o, R ), c = dot( o, o ) - uProbeC.w * uProbeC.w;
    vec3 h = o + R * ( -b + sqrt( max( 0.0, b * b - c ) ) );
    rc = textureCube( uProbe, vec3( h.x, h.y, h.z ) ).rgb;
    if ( uPlanar > 0.5 ) {
      // 차만 비춘 판(carMirror): 얼음 결만큼 흔들고, 세로로 살짝 번지게 네 번 읽어요
      vec4 p = uReflMat * vec4( vLW, 1.0 );
      vec2 uv = p.xy / max( p.w, 1e-4 ) + N.xz * 0.30;
      float j = fract( sin( dot( gl_FragCoord.xy, vec2( 12.99, 78.23 ) ) ) * 43758.5 );
      vec4 cs = vec4( 0.0 );
      for ( int i = 0; i < 4; i ++ ) {
        float k = ( float( i ) + j ) / 4.0 - 0.5;
        vec4 t = texture2D( uReflMap, clamp( uv + vec2( k * 0.004, k * 0.022 ), 0.002, 0.998 ) );
        cs += vec4( t.rgb * t.a, t.a );
      }
      rc = rc * ( 1.0 - cs.a * 0.2375 ) + cs.rgb * 0.2375;
    }
  }
  outgoingLight = mix( outgoingLight, rc, clamp( fr * lkIce, 0.0, 1.0 ) );
}
#endif
`;function ba(n,e){po();let t=_t(256),r=go(64);t.anisotropy=r.anisotropy=Math.min(e.aniso,n.capabilities.getMaxAnisotropy());let o=[],a=p=>{let h=new oe(p.shade.data,p.shade.size,p.shade.size,p.shade.lamps?he:_n,Be);h.minFilter=h.magFilter=U,h.unpackAlignment=1,h.needsUpdate=!0;let{rt:v,amb:M}=Ct(n,p.sun,p.mood,p.fill),R={...p,tex:h,env:v,amb:M};return o.push(R),R},s=e.mood??Sr,l=a({sun:e.sun,sunColor:e.sunColor,sunPower:e.sunPower,mood:s,shade:e.shade}),c=l,i=l.tex,u=l.amb,f=new zn(e.probeSize,{type:ze,generateMipmaps:!0,minFilter:te}),d={...Ot},m=[],b=[],x={uNoise:{value:t},uTread:{value:r},uShade:{value:i},uShadeO:{value:new Q(e.shade.x0,e.shade.z0,1/e.shade.span,0)},uSunW:{value:e.sun},uSunC:{value:e.sunColor.clone().multiplyScalar(e.sunPower/Math.PI)},uMove:{value:new Se},uFogK:{value:.0021},uCarP:{value:Array.from({length:Me},()=>new Q)},uCarD:{value:Array.from({length:Me},()=>new Q(1,0,2,.9))},uLamp:{value:new Q(0,0,0,0)},uLampD:{value:new N(0,0,1)},uTime:{value:0},uAmb:{value:u},uSkyZ:{value:s.zenith},uSkyH:{value:s.horizon},uSkyW:{value:s.warm},uSkyO:{value:s.halo},uSkyK:{value:s.warmK},uCap:{value:e.snow??1},uStone:{value:e.airless?new w(.3,.295,.29):new w(.17,.17,.19)},uLeafA:{value:new w(.03,.062,.05)},uLeafB:{value:new w(.075,.125,.085)},uEdge:{value:6},uWetK:{value:0},uDust:{value:1},uDustC:{value:new w(.3,.215,.135)},uFloodC:{value:new w(0,0,0)},uFloodD:{value:new w(0,0,0)},uNebA:{value:e.nebula?.a??new w(0,0,0)},uNebB:{value:e.nebula?.b??new w(0,0,0)},uNebC:{value:e.nebula?.c??new w(0,0,0)},uNeonA:{value:e.neon?.a??new w(0,0,0)},uNeonB:{value:e.neon?.b??new w(0,0,0)},uFlood:{value:Array.from({length:4},()=>new Q(0,40,0,0))},uProbe:{value:f.texture},uProbeC:{value:new Q(0,0,0,90)},uReflMap:{value:null},uReflMat:{value:new V},uPlanar:{value:0},uLake:{value:new Q(0,0,60,60)}},g=p=>({lamps:p.only?.lamps??!!e.shade.lamps,lamps2:p.only?.lamps2??!!e.shade.lamps2,nebula:p.only?.nebula??!!e.nebula,airless:p.only?.airless??!!e.airless}),y=p=>{let h=c;c=p,x.uShade.value=p.tex,x.uShadeO.value.set(p.shade.x0,p.shade.z0,1/p.shade.span,0),x.uSunW.value=p.sun,x.uSunC.value.copy(p.sunColor).multiplyScalar(p.sunPower/Math.PI),x.uAmb.value=p.amb,x.uSkyZ.value=p.mood.zenith,x.uSkyH.value=p.mood.horizon,x.uSkyW.value=p.mood.warm,x.uSkyO.value=p.mood.halo,x.uSkyK.value=p.mood.warmK;for(let v of m)v.envMap===h.env.texture&&(v.envMap=p.env.texture)},A=(p,h)=>{let{role:v}=p,M=g(p),R=[`#define LOOK_CARS ${h}`],T=(L,k="")=>R.push(`#define ${L} ${k}`);return T({ground:"LOOK_GROUND",grass:"LOOK_GROUND",asphalt:"LOOK_ASPHALT",prop:"LOOK_PROP",ice:"LOOK_ICE",tree:"LOOK_TREE",rock:"LOOK_ROCK",far:"LOOK_ROCK",track:"LOOK_TRACK",car:"LOOK_CAR",crowd:"LOOK_CROWD",glass:"LOOK_GLASS",crystal:"LOOK_CRYSTAL"}[v]),v==="crystal"&&T("LOOK_TREEV"),M.lamps2&&T("LOOK_LAMPS2"),M.nebula&&T("LOOK_NEB"),M.airless&&T("LOOK_AIRLESS"),(M.airless||p.pits)&&T("LOOK_PITS"),p.crack&&T("LOOK_CRACK"),p.strata&&T("LOOK_STRATA"),(p.neon||v==="glass")&&T("LOOK_NEON"),M.lamps&&T("LOOK_LAMPS"),v==="far"&&T("LOOK_FAR"),v==="grass"&&T("LOOK_GRASS"),(p.road||v==="crowd")&&T("LOOK_ROAD"),p.mow&&T("LOOK_MOW"),d.noise&&T("FX_NOISE"),d.normal&&T("FX_NORMAL"),d.rough&&T("FX_ROUGH"),d.ao&&T("FX_AO"),d.sky&&T("FX_SKY"),d.reflect&&T("FX_REFLECT",String(d.reflect)),d.sss&&T("FX_SSS"),d.beam&&T("FX_BEAM"),d.blur===1&&T("FX_BLUR"),`${R.join(`
`)}
`};return{addWorld(p){let h=a(p);return()=>y(h)},firstWorld:()=>y(l),fx:()=>d,setFx(p){d={...p},n.toneMapping=d.grade?Rn:d.sky?Sn:dt,n.toneMappingExposure=d.grade?.74:.7;for(let h of m)h.needsUpdate=!0},createCar:()=>({uVis:{value:1},uCarInv:{value:new V},uSnowOn:{value:1}}),dress(p,h){let v=p.userData;if(v.raceLook)return;v.raceLook=!0;let M=p.onBeforeCompile,R=p.customProgramCacheKey,T=R.bind(p),L=p.envMap;b.push(()=>{p.onBeforeCompile=M,p.customProgramCacheKey=R,o.some(_=>p.envMap===_.env.texture)&&(p.envMap=L),delete v.raceLook,p.needsUpdate=!0});let k=Math.min(Me,h.cars??e.cars),C={...h.car??{}};(h.role==="ground"||h.role==="grass")&&Object.assign(C,{uDirt:{value:new w(h.dirt??"#8a6a48")},uDry:{value:new w(h.dry??"#a89a4a")},uLit:{value:new w(h.lit??"#f3f7fd")},uDim:{value:new w(h.dim??"#c3d2e6")},uRut:{value:h.rut??1}}),h.role==="crowd"&&Object.assign(C,{uSeat:{value:new w(h.seat??"#24459a")},uFan:{value:new w(h.fan??"#2f6fe0")}}),h.edge!==void 0&&(C.uEdge={value:h.edge}),(h.role==="car"||h.role==="prop")&&(p.envMap=c.env.texture),p.onBeforeCompile=(_,G)=>{M?.call(p,_,G),Object.assign(_.uniforms,x,C);let I=A(h,k);_.vertexShader=`${I}${_.vertexShader}`.replace("#include <common>",`#include <common>
${Ao}`).replace("#include <project_vertex>",`#include <project_vertex>
${So}`),_.fragmentShader=`${I}${_.fragmentShader}`.replace("#include <lights_physical_pars_fragment>",`#include <lights_physical_pars_fragment>
${Ro}
${h.role==="ice"?Mo:""}`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
${To}`).replace("#include <lights_fragment_begin>",Ue.lights_fragment_begin.replace("getDirectionalLightInfo( directionalLight, directLight );",`getDirectionalLightInfo( directionalLight, directLight );
		directLight.color *= lkSun;`)).replace("#include <aomap_fragment>",Lo).replace("#include <opaque_fragment>",`${ko}
outgoingLight = lkAir( outgoingLight );
#include <opaque_fragment>`)};let E=g(h);p.customProgramCacheKey=()=>`${T()}|race-look|${h.role}|${[h.road,h.mow,h.neon,h.crack,h.pits,h.strata,E.lamps,E.lamps2,E.nebula,E.airless].map(_=>_?1:0).join("")}|${k}|${mo.map(_=>d[_]).join("")}`,p.needsUpdate=!0,m.push(p)},env:()=>c.env.texture,refresh(){for(let p of o){let h=p.env;p.env=Ct(n,p.sun,p.mood,p.fill).rt;for(let v of m)v.envMap===h.texture&&(v.envMap=p.env.texture);h.dispose()}},sun:e.sun,uniforms:x,shootProbe(p,h,v,M,R){let T=new Bn(.5,1200,f);T.position.set(h,v,M),T.updateMatrixWorld();let L=n.toneMapping;n.toneMapping=dt,T.update(n,p),n.toneMapping=L,x.uProbeC.value.set(h,v,M,R)},bytes:()=>({noise:Math.round(256*256*4*1.333),tread:Math.round(4096*4*1.333),shade:o.reduce((p,h)=>p+h.shade.size*h.shade.size*(h.shade.lamps?4:2),0),env:o.reduce((p,h)=>p+h.env.width*h.env.height*8,0),probe:Math.round(e.probeSize*e.probeSize*6*8*1.333)}),dispose(){for(let p of b)p();b.length=0;for(let p of[t,r,...o.flatMap(h=>[h.tex,h.env])])p.dispose();f.dispose(),m.length=0}}}var Lr={cloth:{roughness:.82,env:.36,grain:1,tiles:1.6,sheen:1},skin:{roughness:.72,env:.16,grain:.1,tiles:.9,sheen:.35},hair:{roughness:.38,env:1.25,grain:.55,tiles:2.6,sheen:2.2},gear:{roughness:.35,env:1.5,grain:.4,tiles:1.2,sheen:2.3},metal:{roughness:.35,env:1.8,grain:.2,tiles:1.1,sheen:2.8}},Qe=null,Co=0;function Oo(){return Qe||(Qe=_t(256),Qe.name="character-look-noise",Co+=1),Qe}var Je={uCharNoise:{value:null},uCharLook:{value:1}};function _o(n){return n==="low"?.72:n==="pc"?.88:n==="high"?1:.92}function Eo(n){let e=_o(n);return Je.uCharLook.value=e,e}function kr(){return Eo(wn())}function Cr(){return Je.uCharNoise.value||(Je.uCharNoise.value=Oo()),Je}var Mr=new Map;function Or(n){let e=Mr.get(n);if(!e){let t=Lr[n]??Lr.cloth;e={uCharRough:{value:t.roughness},uCharEnv:{value:t.env},uCharGrain:{value:t.grain},uCharTiles:{value:t.tiles},uCharSheen:{value:t.sheen}},Mr.set(n,e)}return e}var _r=`
uniform sampler2D uCharNoise;
uniform float uCharLook;
uniform float uCharRough;
uniform float uCharEnv;
uniform float uCharGrain;
uniform float uCharTiles;
uniform float uCharSheen;

// 공유 256² 노이즈(raceLook.bakeNoise): R,G = 표면 기울기, B = 높이 결, A = 잔알갱이
vec4 charLookSample(vec3 localPos, vec3 localN, float tiles) {
  vec2 uv = abs(localN.x) > 0.5 ? localPos.zy : abs(localN.y) > 0.5 ? localPos.xz : localPos.xy;
  return texture2D(uCharNoise, uv * tiles);
}

// 천(cloth) 판별 — 거친 역할(옷·천)일수록 1, 매끈한 머리·금속은 0
float charLookCloth() {
  return smoothstep(0.74, 0.79, uCharRough);
}

// 미세 직조 결(천 전용 · 새 텍스처 없이 절차적): 가로·세로 실 격자 + 능직 사선.
// 가까울 때만 보이고(멀면 사라져 반짝임·모아레 없음) — 천 결의 1차 체감을 맡아요.
float charLookWeave(vec3 p, vec3 n, float camD) {
  vec2 w = abs(n.x) > 0.5 ? p.zy : abs(n.y) > 0.5 ? p.xz : p.xy;
  // 사선 능직(굵직한 대각선) + 가로·세로 실 격자(가는 격자) — 천 특유의 '짜인' 느낌
  float twill = sin((w.x + w.y) * 300.0) * (1.0 - smoothstep(3.5, 9.0, camD));
  float cross = sin(w.x * 640.0) * sin(w.y * 640.0) * (1.0 - smoothstep(2.4, 5.5, camD));
  return twill * 0.62 + cross * 0.55;
}

// 알베도 결 배수: 공유 노이즈 결(옷 ±12% · 피부는 grain 작아 ±1% 남짓) + 천 직조 ±10.5%
float charLookAlbedo(vec4 nz, vec3 p, vec3 n, float camD) {
  float k = 1.0 + (nz.b - 0.5) * 0.24 * uCharGrain;
  k += charLookWeave(p, n, camD) * 0.17 * charLookCloth() * uCharGrain;
  return k;
}

// 피규어·바이닐 토이 같은 뚜렷한 반사 + 결 (선형 공간).
// tint = 표면 알베도(선형). 천은 반사광을 알베도 쪽으로 물들여 색이 하얗게 날아가지 않고 진해져요.
vec3 charLookSheen(vec3 n, vec3 v, vec4 nz, vec3 sunDir, vec3 sunW, vec3 skyW, vec3 groundW, vec3 tint) {
  float grain = nz.b - 0.5;
  vec2 slope = (nz.rg - 0.5) * 2.0;
  // 결을 따라 표면 법선을 흔들어 하이라이트를 천·피규어 표면처럼 부서뜨려요
  vec3 up = abs(n.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 t = normalize(cross(up, n));
  vec3 b = cross(n, t);
  vec3 nn = normalize(n + (t * slope.x + b * slope.y) * (0.26 * uCharGrain));
  // 결에 따라 거칠기가 미세하게 달라져요
  float rgh = clamp(uCharRough + grain * 0.2, 0.08, 1.0);
  vec3 R = reflect(-v, nn);
  // 거칠수록 반사 방향이 법선 쪽으로 접혀요 — 미리 흐려 둔 환경맵(PMREM)을 읽는 것과 같은 흐림
  vec3 Rb = normalize(mix(R, n, rgh * rgh * 0.85));
  // 하늘(위) ↔ 땅(아래) 환경. 거칠수록 지평선 띠가 부드러워져요
  vec3 env = mix(groundW, skyW, smoothstep(-0.35, 0.65, Rb.y));
  env += skyW * (exp(-abs(Rb.y) * (5.0 - 3.0 * rgh)) * 0.35);
  float ndv = clamp(dot(n, v), 0.0, 1.0);
  float cloth = charLookCloth();
  // 프레넬(비금속 F0 0.04): 정면은 옅고 비스듬한 가장자리가 하늘을 머금어요.
  // 천은 벨벳 sheen 처럼 가장자리에서 더 넓게(dot^3.6 + velvet) 퍼지고, 매끈한 역할은 dot^5 로 뾰족해요.
  float fres = 0.04 + 0.96 * pow(1.0 - ndv, mix(5.0, 3.6, cloth));
  // 위를 향한 면은 이미 하늘빛을 많이 받으니 벨벳 rim 은 가장자리(옆면)에 덜 쏠리게 살짝 줄여요
  float velvet = cloth * pow(1.0 - ndv, 1.7) * 0.4 * (1.0 - 0.45 * clamp(n.y, 0.0, 1.0));
  // 해 하이라이트: 매끈할수록 뾰족하고, 천처럼 거칠면 넓게 번져요
  float shin = mix(8.0, 140.0, (1.0 - rgh) * (1.0 - rgh));
  float lobe = pow(max(dot(Rb, sunDir), 0.0), shin) * (0.3 + 0.7 * (1.0 - rgh));
  // 천의 넓은 광택: 해 쪽을 향한 천 결이 은은하게 복사광을 띠어요(색이 날아가지 않도록 옅게)
  float broad = cloth * pow(max(dot(nn, sunDir) * 0.5 + 0.5, 0.0), 2.5) * 0.12;
  // 천 광택은 옷 색을 머금어요(사틴·벨벳처럼) — 매끈한 머리·금속·장비는 흰 반사 그대로
  vec3 clothTint = mix(vec3(1.0), clamp(tint, 0.0, 1.0), cloth * 0.8);
  return (env * (clothTint * (fres + velvet) * uCharEnv) + sunW * (lobe * uCharSheen + broad * dot(clothTint, vec3(0.5, 0.35, 0.15)) * 1.6) * (0.55 + 0.45 * fres)) * uCharLook;
}
`,No=new Set(["f0c49b","8d5b4a","f6bd8c","dba883","a8957f","a86f3c","fbf8f0","f7d3b5","f9d7ba","f2c9a4","f3caa6","f9d8ba","f6d1af","ecc094","efc398","e5b890","efc69f","eac29c"]),Po=new Set(["2a231d","231915","1e1714","221a16","2b1c1a","4c423a","2a1f18","3a2e26","2a1d16","2c2018","5a3a26"]),Do=new Set(["d9c27a","e8b84a","a87a22","9aa3ad","8f99a3","b8b8c0","8a8a92","e6c25a","f2c96a","c9c2b4","c9a05a","ffc94a","fff0b0","e0a92a"]),Io=new Set(["24201c","181418","17171b","2d2d33","23232a","3a3a42","1c1c22","9fe8ff","8fd4ff","9e2620","1c4f9c","c79a1e"]);function Fo(n){let e=n.trim().replace(/^#/,"").toLowerCase();return e.length===3?e.split("").map(t=>t+t).join(""):e.padStart(6,"0")}function et(n){let e=Fo(n);return Io.has(e)?"gear":No.has(e)?"skin":Po.has(e)?"hair":Do.has(e)?"metal":"cloth"}function Et(n){let e=n.toLowerCase();return/face|skin|cheek|head|arm|hand|finger/.test(e)?"skin":/glass|visor|lens|goggle|gogle/.test(e)?"gear":/gold|metal|brass|silver|steel|blade|sword/.test(e)?"metal":/hair|fur|bang|boot|shoe|sole|belt/.test(e)?"hair":"cloth"}function Bo(n){return n==="metal"||n==="gold"||n==="tin"||n==="glass"||n==="bobber"?"metal":n==="hair"||n==="leather"?"hair":"cloth"}function Aa(n,e,t){if(e)return"gear";if(t){let r=t.split(":")[0]??"";return Bo(r)}return et((n&16777215).toString(16).padStart(6,"0"))}var z={sunDir:new N(.4,.8,.3).normalize(),sunColor:new w("#fff2df"),skyColor:new w("#a8c6ee"),groundColor:new w("#6d5c4c"),ambient:.62,sunPower:.78,rim:.06},zt=new oe(new Uint8Array([255,255,255,255]),1,1);zt.needsUpdate=!0;var D={uSunDir:{value:z.sunDir},uSunColor:{value:z.sunColor},uSkyColor:{value:z.skyColor},uGroundColor:{value:z.groundColor},uAmbient:{value:z.ambient},uSunPower:{value:z.sunPower},uRim:{value:z.rim},uAoBoost:{value:1},uVShadowOn:{value:0},uVShadowMap:{value:zt},uVShadowMatrix:{value:new V}};function Nt(n,e){typeof e=="string"?n.set(e):n.copy(e)}var le={sunColor:new w("#fff2df"),skyColor:new w("#a8c6ee"),groundColor:new w("#6d5c4c"),ambient:.62,sunPower:.78,rim:.06},_e={dusk:0,night:0},rt={ambient:1,sunPower:1},Gt={sun:"#ffe4bd",sky:"#efe0cc",ground:"#8a6f54"},zo=new w(Gt.sun),Go=new w(Gt.sky),Ko=new w(Gt.ground),ve=0,Wo=new w("#ffb072"),Ho=new w("#b9ccff"),Uo=new w("#2e3c68"),J=[],tt=null;function Er(n){return Math.max(0,Math.min(1,Number.isFinite(n)?n:0))}function Ee(){let n=J[J.length-1];if(n){D.uSunColor.value.copy(n.base.sunColor),D.uSkyColor.value.copy(n.base.skyColor),D.uGroundColor.value.copy(n.base.groundColor),z.ambient=D.uAmbient.value=n.base.ambient,z.sunPower=D.uSunPower.value=n.base.sunPower,z.rim=D.uRim.value=n.base.rim;return}let e=_e.dusk,t=_e.night;D.uAmbient.value=Math.max(0,Math.min(1.5,le.ambient*rt.ambient*(1-.06*e)*(1-.2*t))),D.uSunPower.value=Math.max(0,Math.min(1.6,le.sunPower*rt.sunPower*(1-.08*e)*(1-.24*t))),D.uSunColor.value.copy(le.sunColor).lerp(Wo,e*.5).lerp(Ho,t*.72),D.uSkyColor.value.copy(le.skyColor).lerp(Uo,t*.6),D.uGroundColor.value.copy(le.groundColor).multiplyScalar(1-.18*t),ve>0&&(D.uSunColor.value.lerp(zo,ve),D.uSkyColor.value.lerp(Go,ve),D.uGroundColor.value.lerp(Ko,ve)),D.uRim.value=Math.max(0,Math.min(.2,le.rim)),z.ambient=D.uAmbient.value,z.sunPower=D.uSunPower.value,z.rim=D.uRim.value}function Vo(n){let e=J[J.length-1]?.base??le;n.sun!==void 0&&qo(n.sun),n.sunColor!==void 0&&Nt(e.sunColor,n.sunColor),n.sky!==void 0&&Nt(e.skyColor,n.sky),n.ground!==void 0&&Nt(e.groundColor,n.ground),n.ambient!==void 0&&(e.ambient=Math.max(0,Math.min(1.5,n.ambient))),n.sunPower!==void 0&&(e.sunPower=Math.max(0,Math.min(1.6,n.sunPower))),n.rim!==void 0&&(e.rim=Math.max(0,Math.min(.2,n.rim))),Ee()}function Pa(n){let e={base:{sunColor:new w("#fff2df"),skyColor:new w("#a8c6ee"),groundColor:new w("#6d5c4c"),ambient:.62,sunPower:.78,rim:.06},prevSun:z.sunDir.clone()};J.push(e),Vo(n),Bt();let t=!1;return()=>{if(t)return;t=!0;let r=J.indexOf(e);if(r<0)return;let o=J[r+1];o?o.prevSun.copy(e.prevSun):z.sunDir.copy(e.prevSun),J.splice(r,1),Ee(),Bt()}}function Bt(){if(!tt||J.length>0){D.uVShadowOn.value=0,J.length>0&&(D.uVShadowMap.value=zt);return}D.uVShadowMap.value=tt.map,D.uVShadowMatrix.value.copy(tt.matrix),D.uVShadowOn.value=1}function Da(n,e){_e.dusk=Er(n),_e.night=Er(e),Ee()}function Ia(){return _e.night}function Fa(n){let e=n?.75:0;e!==ve&&(ve=e,Ee())}function Ba(n,e){rt.ambient=Math.max(0,Math.min(1.5,Number.isFinite(n)?n:1)),rt.sunPower=Math.max(0,Math.min(1.5,Number.isFinite(e)?e:1)),Ee()}function za(n){tt=n&&n.on>=.5?{map:n.map,matrix:n.matrix}:null,Bt()}var Xo=`{
            float warmK = 0.8 * smoothstep(0.2, 0.6, max(uSkyColor.r, uSkyColor.g));
            lit = mix(lit, dot(lit, vec3(0.3, 0.59, 0.11)) * vec3(1.09, 1.0, 0.9), warmK);
          }
          outgoingLight *= clamp(lit, vec3(0.14), vec3(1.55));`;function jo(n){return n==="golden"?`
        {
          float gLum = dot(outgoingLight, vec3(0.299, 0.587, 0.114));
          vec3 gGold = vec3(gLum * 1.95 + 0.06, gLum * 1.45 + 0.04, gLum * 0.5);
          outgoingLight = mix(outgoingLight, gGold, 0.9);
        }`:`
        {
          float bLum = dot(outgoingLight, vec3(0.299, 0.587, 0.114));
          vec3 bBlue = vec3(bLum * 0.6 + 0.03, bLum * 1.04 + 0.07, bLum * 1.58 + 0.15);
          outgoingLight = mix(outgoingLight, bBlue, 0.84);
        }`}function ce(n,e,t){n.onBeforeCompile=r=>{Object.assign(r.uniforms,D),t&&Object.assign(r.uniforms,Cr(),Or(t)),r.vertexShader=r.vertexShader.replace("void main() {",`attribute float aAoDark;
varying float vAoDark;
varying vec3 vShadeN;
varying vec3 vShadeW;
varying vec3 vGrainP;${t?`
varying vec3 vCharLN;`:""}
void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
        vec4 shadeP = vec4(position, 1.0);
        vec3 shadeN = normal;
        #ifdef USE_INSTANCING
          shadeP = instanceMatrix * shadeP;
          shadeN = mat3(instanceMatrix) * shadeN;
        #endif
        {
          vec3 shadeDir = mat3(modelMatrix) * shadeN;
          float shadeLen = length(shadeDir);
          vShadeN = shadeLen > 1e-6 ? shadeDir / shadeLen : vec3(0.0, 1.0, 0.0);
        }
        vShadeW = (modelMatrix * shadeP).xyz;
        vGrainP = position - normal * 0.004;${t?`
        vCharLN = normal;`:""}
        vAoDark = aAoDark;`),r.fragmentShader=r.fragmentShader.replace("void main() {",`uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform float uAmbient;
uniform float uSunPower;
uniform float uRim;
uniform float uAoBoost;
uniform float uVShadowOn;
uniform sampler2D uVShadowMap;
uniform mat4 uVShadowMatrix;
varying vec3 vShadeN;
varying vec3 vShadeW;
varying float vAoDark;
varying vec3 vGrainP;${t?`
varying vec3 vCharLN;
${_r}`:""}
float voxelShadowDepth(vec4 v) { return dot(v, vec4(255.0 / 256.0, 255.0 / 65536.0, 255.0 / 16777216.0, 1.0 / 16777216.0)); }
void main() {`).replace("#include <opaque_fragment>",`{
          float shadeNLen = length(vShadeN);
          vec3 sn = shadeNLen > 1e-6 ? vShadeN / shadeNLen : vec3(0.0, 1.0, 0.0);
          float ndlRaw = dot(sn, uSunDir);
          float ndl = max(ndlRaw, 0.0);
          // cozy half-lambert: soften the sun terminator into a gentle wrap for a toy-like miniature shade.
          // blended halfway so night moonlight still keeps its direction.
          float halfL = clamp(ndlRaw * 0.5 + 0.5, 0.0, 1.0);
          float ndlSoft = mix(ndl, halfL * halfL, 0.42);
          float up = sn.y * 0.5 + 0.5;
          float down = max(-sn.y, 0.0);
          float side = 1.0 - abs(sn.y);
          // one-tap sun shadow (normal / high / PC preset): reads the same depth map as the ground shader.
          // Up-facing faces test it as before; underside faces (eaves, soffits, wall openings) test it too
          // so a covered face knows it is shaded from the sky. Still one tap, no extra pass.
          float direct = 1.0;
          float occl = 0.0;
          if (uVShadowOn > 0.5 && (ndl > 0.01 || sn.y < -0.05)) {
            vec4 sc = uVShadowMatrix * vec4(vShadeW, 1.0);
            if (sc.x > 0.01 && sc.x < 0.99 && sc.y > 0.01 && sc.y < 0.99 && sc.z < 1.0) {
              float d = voxelShadowDepth(texture2D(uVShadowMap, sc.xy));
              float bias = 0.0018 + 0.0045 * (1.0 - clamp(ndl, 0.0, 1.0));
              float lit = step(sc.z - bias, d);
              vec2 edge = min(sc.xy, 1.0 - sc.xy);
              float fade = smoothstep(0.0, 0.055, min(edge.x, edge.y));
              direct = mix(1.0, mix(0.18, 1.0, lit), fade);
              occl = (1.0 - direct) * 1.22;
            }
          }
          // hemisphere ambient: sky from above, ground bounce from below.
          // airless worlds have a black sky, but sunlight still bounces off the ground.
          vec3 groundAmb = max(uGroundColor, vec3(0.10));
          vec3 skyAmb = max(uSkyColor, vec3(0.28));
          // Cozy shade fill: faces turned away from the sun (backlit walls, tree backs, shop posts)
          // must never drop to black silhouettes, so lay a soft sky-tinted bounce under them.
          // Weighted by (1 - ndlSoft) so sunlit faces keep the warm key light exactly as before.
          // (Earth's dark ground colour #4a7f42 took half of the hemisphere term before.)
          vec3 shadeFill = mix(skyAmb, groundAmb, 0.35);
          // under an eave / inside a covered corner (in the sun shadow) the sky above is blocked:
          // upward faces lose most of their sky light, walls lose a little, while the warm ground
          // bounce survives in the shade -> cool dark eaves, warm belly.
          float skyVis = clamp(1.0 - occl * (0.30 + 0.28 * smoothstep(-0.2, 0.9, sn.y)), 0.0, 1.0);
          vec3 hemi = mix(groundAmb, skyAmb, up) * skyVis;
          // subtle ground bounce: sun-lit ground throws a little warm light up onto walls and undersides
          float bounceDir = 0.55 + 0.45 * max(dot(normalize(sn.xz + vec2(1e-4)), normalize(uSunDir.xz + vec2(1e-4))), 0.0);
          vec3 bounce = groundAmb * (uAmbient * (0.26 * down + 0.12 * side) * bounceDir);
          // a faint cool sky fill keeps shadowed plaster / wood from going muddy
          bounce += skyAmb * (occl * 0.09 * (0.35 + 0.65 * side));
          vec3 lit = (hemi + bounce + shadeFill * skyVis * 0.8 * (1.0 - ndlSoft)) * (uAmbient * 1.7) + uSunColor * (uSunPower * ndlSoft * direct);
          vec3 V = normalize(cameraPosition - vShadeW);
          // subtle fresnel rim: silhouette edges catch a faint sky/sun glow (miniature depth).
          // sun-facing edges are a touch warmer, opposite edges lean toward sky blue.
          float facing = clamp(dot(sn, V), 0.0, 1.0);
          float fres = pow(1.0 - facing, 3.0);
          float sunSide = clamp(ndlRaw * 0.5 + 0.5, 0.0, 1.0);
          vec3 rimCol = mix(uSkyColor, uSunColor, 0.3 + 0.25 * sunSide);
          lit += rimCol * (uRim * fres * (0.5 + 0.8 * sunSide) * 2.1);
          // faint top-edge sky sheen (the old subtle top rim), reduced to a whisper
          lit += uSkyColor * (uRim * 0.5 * pow(1.0 - abs(sn.y), 3.0));
          lit += uSunColor * (0.05 * pow(max(dot(reflect(-uSunDir, sn), V), 0.0), 10.0));
          float camD = length(cameraPosition - vShadeW);
          if (camD < 16.0) {
            vec3 cell = floor(vGrainP * 26.0);
            float gr = fract(sin(dot(cell, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
            outgoingLight *= 1.0 + (gr - 0.5) * 0.075 * smoothstep(16.0, 6.0, camD);
          }
          outgoingLight *= clamp(lit, vec3(0.14), vec3(1.55));
          outgoingLight *= 1.0 - min(vAoDark * uAoBoost, 0.55);${t?`
          {
            vec4 charNz = charLookSample(vGrainP, vCharLN, uCharTiles);
            outgoingLight *= charLookAlbedo(charNz, vGrainP, vCharLN, camD);
            vec3 charV = normalize(cameraPosition - vShadeW);
            vec3 charGroundW = max(uGroundColor, vec3(0.08)) * 0.9 + uSkyColor * 0.12;
            outgoingLight += charLookSheen(sn, charV, charNz, uSunDir, uSunColor * max(uSunPower, 0.0), max(uSkyColor, vec3(0.2)), charGroundW, diffuseColor.rgb);
          }`:""}
        }
        #include <opaque_fragment>`),e==="folk"?r.fragmentShader=r.fragmentShader.replace("outgoingLight *= clamp(lit, vec3(0.14), vec3(1.55));",Xo):e&&(r.fragmentShader=r.fragmentShader.replace("#include <opaque_fragment>",`${jo(e)}
        #include <opaque_fragment>`))},n.customProgramCacheKey=()=>(e?`voxel-lit-v8-${e}`:"voxel-lit-v8")+(t?"-char":""),n.userData.charRole=t,n.needsUpdate=!0}function Ga(n,e){let r=n.clone();return r.isMeshBasicMaterial&&(ce(r,e),r.needsUpdate=!0),r}function Ka(n){let e=new K({map:n.map,side:n.side??Ie,color:n.color??16777215});return ce(e),e}function Wa(n){return ce(n),n}function $o(n,e){let t=n.getAttribute("position").array,r=n.getAttribute("normal").array,o=new Float32Array(t.length/3),a=Math.max(e,1e-4);for(let s=0,l=0;s<o.length;s+=1,l+=3){let c=Math.min(1,Math.max(0,t[l+1]/a+.5)),i=1-Math.max(Math.abs(r[l]),Math.abs(r[l+1]),Math.abs(r[l+2])),u=r[l+1]<-.5?.12:0,f=.22*Math.pow(1-c,2.2);o[s]=Math.min(.4,f+i*.3+u)}n.setAttribute("aAoDark",new F(o,1))}function Ha(n){D.uAoBoost.value=Math.max(1,Math.min(2.2,n))}function Ua(){return D}function qo(n){n&&n.lengthSq()>1e-6?z.sunDir.copy(n).normalize():z.sunDir.set(.4,.8,.3).normalize()}function Yo(n,e){let t=n.length,r=Math.max(...n.map(s=>s.length),1),o=document.createElement("canvas");o.width=r,o.height=t;let a=se(o);if(a)for(let s=0;s<t;s+=1){let l=n[s];for(let c=0;c<l.length;c+=1){let i=e[l[c]];i&&(a.fillStyle=i,a.fillRect(c,s,1,1))}}return o}function zr(n){let e=n%2147483647||1;return()=>(e=e*16807%2147483647,e/2147483647)}function Oe(n){let e=2166136261;for(let t=0;t<n.length;t+=1)e=Math.imul(e^n.charCodeAt(t),16777619);return Math.abs(e)||7}function ot(n,e,t,r,o=.07,a=.26,s=!0){if(s){let m=n.createLinearGradient(0,0,0,t);m.addColorStop(0,"rgba(255,255,255,0.10)"),m.addColorStop(.5,"rgba(255,255,255,0)"),m.addColorStop(1,"rgba(0,0,0,0.14)"),n.fillStyle=m,n.fillRect(0,0,e,t)}let l=zr(r),c=Math.floor(e*t*.35),i=[],u=[],f=(m,b,x)=>{let g=x*1e3,y=Math.round(g);return Math.abs(g-y)>.4999?`rgba(${b},${x.toFixed(3)})`:m[y]??=`rgba(${b},${x.toFixed(3)})`};for(let m=0;m<c;m+=1){let b=Math.floor(l()*e),x=Math.floor(l()*t),g=l();n.fillStyle=g<.5?f(i,"0,0,0",o*(.5+g)):f(u,"255,255,255",o*.7*g),n.fillRect(b,x,1,1)}if(a<=0)return;let d=Math.max(2,Math.round(Math.min(e,t)*.09));for(let m=0;m<d;m+=1){let b=a*Math.pow(1-m/d,2);n.strokeStyle=`rgba(0,0,0,${b.toFixed(3)})`,n.lineWidth=1,n.strokeRect(m+.5,m+.5,e-m*2-1,t-m*2-1)}}function Zo(){let e=document.createElement("canvas");e.width=64,e.height=64;let t=se(e,"#ffffff");return t&&(t.fillStyle="#ffffff",t.fillRect(0,0,64,64),ot(t,64,64,Oe("#ffffff"),.02)),e}function Qo(n,e){let t=new Map;for(let r of n)for(let o of r)/^#[0-9a-f]{6}$/i.test(e[o]??"")&&t.set(e[o],(t.get(e[o])??0)+1);return[...t].sort((r,o)=>o[1]-r[1])[0]?.[0]}function Jo(n,e,t,r,o=!1){let a=n.length,s=Math.max(...n.map(f=>f.length),1),l=Math.max(8,Math.min(16,Math.floor(160/Math.max(s,a)))),c=document.createElement("canvas");c.width=s*l,c.height=a*l;let i=se(c,Qo(n,e));if(!i)return c;let u=zr(t);for(let f=0;f<a;f+=1){let d=n[f];for(let m=0;m<d.length;m+=1){let b=e[d[m]];if(!b)continue;i.fillStyle=b,i.fillRect(m*l,f*l,l,l);let x=(u()-.5)*.08;i.fillStyle=x>0?`rgba(255,255,255,${x.toFixed(3)})`:`rgba(0,0,0,${(-x).toFixed(3)})`,i.fillRect(m*l,f*l,l,l),i.fillStyle="rgba(255,255,255,0.07)",i.fillRect(m*l,f*l,l,1),i.fillRect(m*l,f*l,1,l),i.fillStyle="rgba(0,0,0,0.08)",i.fillRect(m*l,f*l+l-1,l,1),i.fillRect(m*l+l-1,f*l,1,l)}}return r||(o?ot(i,c.width,c.height,t,.05,0,!1):ot(i,c.width,c.height,t,.05,.22)),c}function st(n){let e=be(n);return e.colorSpace=j,e.magFilter=U,e.minFilter=te,e.generateMipmaps=!0,e.anisotropy=8,e}var Nr=new WeakMap;function Pt(n,e){let t=Nr.get(n);if(t||Nr.set(n,t={}),!e)return t.plain||(t.plain=st(n)),t.plain;if(!t.tiled){let o=st(n);o.wrapS=H,o.wrapT=H,t.tiled=o}let r=t.tiled.clone();return r.repeat.set(e[0],e[1]),r.needsUpdate=!0,r}var Dt=null;function Pr(){return Dt||(Dt=st(Zo())),Dt}var nt=1,Gr=[];function Va(n){let e=Math.max(1,Math.min(3.5,Number.isFinite(n)?n:1));if(!(Math.abs(e-nt)<.01)){nt=e;for(let t of Gr)t.mat.color.copy(t.base).multiplyScalar(nt)}}function es(n){let e=new w(n),t=new Wn({color:e.clone().multiplyScalar(nt),transparent:!0,depthWrite:!1,blending:An,toneMapped:!1});return Gr.push({mat:t,base:e}),t}function ts(){return vr("tram")}var at=new Map,Dr=new Map,Ir=pr(),Fr=new Map,It=null;function ke(n,e,t,r,o){let a=at.get(n);if(a)return a;let s;return t&&r&&(s=Dr.get(t),s||(s=r(),Dr.set(t,s))),a=e(),s&&(a.map=s),ce(a,o),a.userData.voxelGrade=o??"",at.set(n,a),a}function Xa(){let n=[],e=[];return{solid:r=>{let o=`s:${r}`,a=at.get(o);return a||(a=new K({color:r}),a.map=Pr(),ce(a),at.set(o,a)),a.userData.solidHex=r,a},fur:r=>{let o=`f:${r}`;return ke(o,()=>new K({color:r,map:Pr()}),void 0,void 0,"folk")},face:(r,o)=>ke(`t:${r}`,()=>new K,`t:${r}`,()=>Pt(o()),"folk"),pixel:(r,o,a,s,l)=>{let c=`p:${r}:${Oe(o.join("|")+JSON.stringify(a))}${l?":s":""}`,i=`${c}${s?`:${s[0]}x${s[1]}`:""}`;return ke(i,()=>new K,i,()=>{let u=Fr.get(c);return u||(u=Jo(o,a,Oe(r),!1,l),Fr.set(c,u)),Pt(u,s)})},textured:(r,o,a)=>{let s=`t:${r}${a?`:${a[0]}x${a[1]}`:""}`;return ke(s,()=>new K,s,()=>Pt(o(),a))},sheet:(r,o,a,s=1)=>{let l=`w:${r}:${s}:${Oe(o.join("|")+JSON.stringify(a))}`;return ke(l,()=>new K({transparent:!0,opacity:s,side:Fe,depthWrite:!1}),l,()=>{let c=be(Yo(o,a));return c.magFilter=me,c.minFilter=me,c.colorSpace=j,c.generateMipmaps=!1,c})},glow:(r,o,a=.8)=>{let s=es(r);It||(It=ts()),s.map=It,s.opacity=a;let l=new Hn(s);return l.scale.set(o,o,1),e.push(l),n.push(s),l},box:(r,o,a,s,l,c=0,i=0,u=0,f=.32)=>{let d=`${o.toFixed(3)},${a.toFixed(3)},${s.toFixed(3)},${f.toFixed(2)}`,m=Ir.get(d);if(!m){let x=Math.min(Math.min(o,a,s)*f,Math.min(o,a,s)*.49);m=x>.012?Ar(o,a,s,3,x):new He(o,a,s),$o(m,a),Ir.set(d,m)}let b=new We(m,l);return b.position.set(c,i,u),r.add(b),b},dispose:()=>{for(let r of n)r.dispose();for(let r of e)r.parent?.remove(r);n.length=0}}}function ja(n){let e=n.userData?.solidHex;return typeof e=="string"?e:null}var Ft=null;function $a(){if(Ft)return Ft;let n=64,e=document.createElement("canvas");e.width=n,e.height=n;let t=se(e);t&&(t.fillStyle="#ffffff",t.fillRect(0,0,n,n),ot(t,n,n,Oe("#ffffff"),.07,.26));let r=new K({vertexColors:!0,map:st(e)});return ce(r),r.customProgramCacheKey=()=>"voxel-lit-v8-vc",r.needsUpdate=!0,r.userData.voxelSolidVC=!0,Ft=r,r}var Br=new Map,ns=0;function Ce(n,e){let t=`${n.uuid}|${e}`,r=Br.get(t);if(r)return r;let o=n.userData.voxelGrade,a=n.clone();return ce(a,o==="folk"?"folk":o==="golden"?"golden":o==="blue"?"blue":void 0,e),Br.set(t,a),ns+=1,a}function qa(n){if(n.__characterLook)return n;kr();let e={...n,solid:t=>Ce(n.solid(t),et(t)),fur:t=>{let r=et(t);return Ce(n.fur(t),r==="cloth"?"skin":r)},face:(t,r)=>Ce(n.face(t,r),"skin"),pixel:(t,r,o,a,s)=>Ce(n.pixel(t,r,o,a,s),Et(t)),textured:(t,r,o)=>Ce(n.textured(t,r,o),Et(t))};return e.__characterLook=!0,e}P();var Kt={normal:{bandStepM:90,everyMs:180,maxItems:2,maxFrameMs:34,overdueMs:720},lite:{bandStepM:70,everyMs:500,maxItems:1,maxFrameMs:40,overdueMs:2e3}},Wt=520,rs=()=>typeof performance<"u"&&typeof performance.now=="function"?performance.now():Date.now();function os(n={}){let e=n.clock??rs,t="off",r=null,o=null,a=null,s=0,l=0,c=[],i=[],u=[],f={regions:0,heldRegions:0,regionLoads:0,releasedLoads:0,blockedGateCalls:0,idleSteps:0,forcedReleases:0,errors:0,zoneGateCalls:0,zoneGateOpened:0};function d(L){if(t==="holding")return 150;if(t!=="releasing"||r===null)return Wt;let k=Kt[r],C=Math.max(0,Math.floor((L-s)/k.everyMs));return Math.min(Wt,150+C*k.bandStepM)}function m(){let L=i;i=[];for(let k of L)try{k.resolve(!1)}catch{f.errors+=1}}function b(){t==="off"&&i.length===0&&u.length===0&&c.length===0||(m(),t="off",r=null,o=null,a=null,s=0,l=0,c=[],u=[],f={regions:0,heldRegions:0,regionLoads:0,releasedLoads:0,blockedGateCalls:0,idleSteps:0,forcedReleases:0,errors:0,zoneGateCalls:0,zoneGateOpened:0})}function x(L,k,C){b(),t="holding",r=null,o={x:Number.isFinite(L)?L:0,z:Number.isFinite(k)?k:0},a=typeof C=="function"?C:null,s=0,l=0}function g(L,k,C,E){if(t!=="holding"||!o||!Number.isFinite(L)||!Number.isFinite(k))return E();let _=Math.hypot(L-o.x,k-o.z);if(f.regions+=1,_<=150)return E();f.heldRegions+=1,c.push({dist:_,label:C,x:L,z:k});try{return E()}finally{c.pop()}}function y(L){if(t!=="holding")return null;let k=c[c.length-1];if(!k)return null;f.regionLoads+=1;let C,E=new Promise(_=>{C=_});return i.push({url:String(L),dist:k.dist,label:k.label,x:k.x,z:k.z,resolve:C}),E}function A(L){return f.zoneGateCalls+=1,t==="off"||!Number.isFinite(L)?!0:t==="holding"?L<=150?!0:(u.includes(L)||(u.push(L),f.blockedGateCalls+=1),!1):L<=d(e())}function p(L){if(!Number.isFinite(L))return;let k=u.findIndex(C=>Math.abs(C-L)<.5);k>=0&&(u.splice(k,1),f.zoneGateOpened+=1)}function h(L=!1){t==="holding"&&(t="releasing",r=L?"lite":"normal",s=e(),l=s-Kt[r].everyMs)}function v(L,k=!1,C){if(t!=="releasing"||r===null)return i.length;let E=typeof C=="number"&&Number.isFinite(C)?C:e(),_=Kt[r],G=E-l,I=!(Number.isFinite(L)&&L<=_.maxFrameMs);if(I&&G<_.overdueMs||G<_.everyMs)return i.length;let B=i.map((X,W)=>{let ft=!1;if(a)try{ft=!!a(X.x,X.z)}catch{ft=!1,f.errors+=1}return{h:X,i:W,inView:ft}});B.sort((X,W)=>Number(W.inView)-Number(X.inView)||X.h.dist-W.h.dist||X.i-W.i);let ee=I?1:_.maxItems,de=B.slice(0,ee);if(de.length){let X=new Set(de.map(W=>W.h));i=i.filter(W=>!X.has(W));for(let W of de)try{W.h.resolve(!0),f.releasedLoads+=1}catch{f.errors+=1}f.idleSteps+=1,I&&(f.forcedReleases+=1)}return l=E,i.length}function M(){return t==="holding"?u.length>0:t!=="releasing"?!1:d(e())>=Wt?(u=[],!1):u.length>0}function R(){let L=e();return{phase:t,mode:r,radiusM:150,landing:o?{x:o.x,z:o.z}:null,releaseDistM:Math.round(d(L)*10)/10,regions:f.regions,heldRegions:f.heldRegions,regionLoads:f.regionLoads,heldLoads:i.length,held:i.map(k=>({url:k.url,dist:Math.round(k.dist),label:k.label,inView:a?T(k.x,k.z):!1})),releasedLoads:f.releasedLoads,blockedGateCalls:f.blockedGateCalls,blockedGates:u.length,blockedDistM:u.map(k=>Math.round(k*10)/10),zoneGateCalls:f.zoneGateCalls,zoneGateOpened:f.zoneGateOpened,idleSteps:f.idleSteps,forcedReleases:f.forcedReleases,errors:f.errors}}function T(L,k){if(!a)return!1;try{return!!a(L,k)}catch{return!1}}return{beginLanding:x,region:g,holdLoad:y,zoneGateOpen:A,noteGateOpened:p,open:h,step:v,reset:b,blockedGatePending:M,stats:R}}var Kr=os();P();P();var it=class extends nr{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new qt(t)}),this.register(function(t){return new Yt(t)}),this.register(function(t){return new sn(t)}),this.register(function(t){return new an(t)}),this.register(function(t){return new ln(t)}),this.register(function(t){return new Qt(t)}),this.register(function(t){return new Jt(t)}),this.register(function(t){return new en(t)}),this.register(function(t){return new tn(t)}),this.register(function(t){return new $t(t)}),this.register(function(t){return new nn(t)}),this.register(function(t){return new Zt(t)}),this.register(function(t){return new on(t)}),this.register(function(t){return new rn(t)}),this.register(function(t){return new Xt(t)}),this.register(function(t){return new cn(t)}),this.register(function(t){return new un(t)})}load(e,t,r,o){let a=this,s;if(this.resourcePath!=="")s=this.resourcePath;else if(this.path!==""){let i=ge.extractUrlBase(e);s=ge.resolveURL(i,this.path)}else s=ge.extractUrlBase(e);this.manager.itemStart(e);let l=function(i){o?o(i):console.error(i),a.manager.itemError(e),a.manager.itemEnd(e)},c=new Tt(this.manager);c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(i){try{a.parse(i,s,function(u){t(u),a.manager.itemEnd(e)},l)}catch(u){l(u)}},r,l)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,r,o){let a,s={},l={},c=new TextDecoder;if(typeof e=="string")a=JSON.parse(e);else if(e instanceof ArrayBuffer)if(c.decode(new Uint8Array(e,0,4))===Xr){try{s[O.KHR_BINARY_GLTF]=new fn(e)}catch(f){o&&o(f);return}a=JSON.parse(s[O.KHR_BINARY_GLTF].content)}else a=JSON.parse(c.decode(e));else a=e;if(a.asset===void 0||a.asset.version[0]<2){o&&o(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let i=new xn(a,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});i.fileLoader.setRequestHeader(this.requestHeader);for(let u=0;u<this.pluginCallbacks.length;u++){let f=this.pluginCallbacks[u](i);f.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),l[f.name]=f,s[f.name]=!0}if(a.extensionsUsed)for(let u=0;u<a.extensionsUsed.length;++u){let f=a.extensionsUsed[u],d=a.extensionsRequired||[];switch(f){case O.KHR_MATERIALS_UNLIT:s[f]=new jt;break;case O.KHR_DRACO_MESH_COMPRESSION:s[f]=new dn(a,this.dracoLoader);break;case O.KHR_TEXTURE_TRANSFORM:s[f]=new mn;break;case O.KHR_MESH_QUANTIZATION:s[f]=new hn;break;default:d.indexOf(f)>=0&&l[f]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+f+'".')}}i.setExtensions(s),i.setPlugins(l),i.parse(r,o)}parseAsync(e,t){let r=this;return new Promise(function(o,a){r.parse(e,t,o,a)})}};function ss(){let n={};return{get:function(e){return n[e]},add:function(e,t){n[e]=t},remove:function(e){delete n[e]},removeAll:function(){n={}}}}var O={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Xt=class{constructor(e){this.parser=e,this.name=O.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let r=0,o=t.length;r<o;r++){let a=t[r];a.extensions&&a.extensions[this.name]&&a.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,a.extensions[this.name].light)}}_loadLight(e){let t=this.parser,r="light:"+e,o=t.cache.get(r);if(o)return o;let a=t.json,c=((a.extensions&&a.extensions[this.name]||{}).lights||[])[e],i,u=new w(16777215);c.color!==void 0&&u.setRGB(c.color[0],c.color[1],c.color[2],Z);let f=c.range!==void 0?c.range:0;switch(c.type){case"directional":i=new ar(u),i.target.position.set(0,0,-1),i.add(i.target);break;case"point":i=new sr(u),i.distance=f;break;case"spot":i=new or(u),i.distance=f,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,i.angle=c.spot.outerConeAngle,i.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,i.target.position.set(0,0,-1),i.add(i.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return i.position.set(0,0,0),i.decay=2,ne(i,c),c.intensity!==void 0&&(i.intensity=c.intensity),i.name=t.createUniqueName(c.name||"light_"+e),o=Promise.resolve(i),t.cache.add(r,o),o}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,r=this.parser,a=r.json.nodes[e],l=(a.extensions&&a.extensions[this.name]||{}).light;return l===void 0?null:this._loadLight(l).then(function(c){return r._getNodeRef(t.cache,l,c)})}},jt=class{constructor(){this.name=O.KHR_MATERIALS_UNLIT}getMaterialType(){return K}extendParams(e,t,r){let o=[];e.color=new w(1,1,1),e.opacity=1;let a=t.pbrMetallicRoughness;if(a){if(Array.isArray(a.baseColorFactor)){let s=a.baseColorFactor;e.color.setRGB(s[0],s[1],s[2],Z),e.opacity=s[3]}a.baseColorTexture!==void 0&&o.push(r.assignTexture(e,"map",a.baseColorTexture,j))}return Promise.all(o)}},$t=class{constructor(e){this.parser=e,this.name=O.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let o=this.parser.json.materials[e];if(!o.extensions||!o.extensions[this.name])return Promise.resolve();let a=o.extensions[this.name].emissiveStrength;return a!==void 0&&(t.emissiveIntensity=a),Promise.resolve()}},qt=class{constructor(e){this.parser=e,this.name=O.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let r=this.parser.json.materials[e];return!r.extensions||!r.extensions[this.name]?null:Y}extendMaterialParams(e,t){let r=this.parser,o=r.json.materials[e];if(!o.extensions||!o.extensions[this.name])return Promise.resolve();let a=[],s=o.extensions[this.name];if(s.clearcoatFactor!==void 0&&(t.clearcoat=s.clearcoatFactor),s.clearcoatTexture!==void 0&&a.push(r.assignTexture(t,"clearcoatMap",s.clearcoatTexture)),s.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=s.clearcoatRoughnessFactor),s.clearcoatRoughnessTexture!==void 0&&a.push(r.assignTexture(t,"clearcoatRoughnessMap",s.clearcoatRoughnessTexture)),s.clearcoatNormalTexture!==void 0&&(a.push(r.assignTexture(t,"clearcoatNormalMap",s.clearcoatNormalTexture)),s.clearcoatNormalTexture.scale!==void 0)){let l=s.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Se(l,l)}return Promise.all(a)}},Yt=class{constructor(e){this.parser=e,this.name=O.KHR_MATERIALS_DISPERSION}getMaterialType(e){let r=this.parser.json.materials[e];return!r.extensions||!r.extensions[this.name]?null:Y}extendMaterialParams(e,t){let o=this.parser.json.materials[e];if(!o.extensions||!o.extensions[this.name])return Promise.resolve();let a=o.extensions[this.name];return t.dispersion=a.dispersion!==void 0?a.dispersion:0,Promise.resolve()}},Zt=class{constructor(e){this.parser=e,this.name=O.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let r=this.parser.json.materials[e];return!r.extensions||!r.extensions[this.name]?null:Y}extendMaterialParams(e,t){let r=this.parser,o=r.json.materials[e];if(!o.extensions||!o.extensions[this.name])return Promise.resolve();let a=[],s=o.extensions[this.name];return s.iridescenceFactor!==void 0&&(t.iridescence=s.iridescenceFactor),s.iridescenceTexture!==void 0&&a.push(r.assignTexture(t,"iridescenceMap",s.iridescenceTexture)),s.iridescenceIor!==void 0&&(t.iridescenceIOR=s.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),s.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=s.iridescenceThicknessMinimum),s.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=s.iridescenceThicknessMaximum),s.iridescenceThicknessTexture!==void 0&&a.push(r.assignTexture(t,"iridescenceThicknessMap",s.iridescenceThicknessTexture)),Promise.all(a)}},Qt=class{constructor(e){this.parser=e,this.name=O.KHR_MATERIALS_SHEEN}getMaterialType(e){let r=this.parser.json.materials[e];return!r.extensions||!r.extensions[this.name]?null:Y}extendMaterialParams(e,t){let r=this.parser,o=r.json.materials[e];if(!o.extensions||!o.extensions[this.name])return Promise.resolve();let a=[];t.sheenColor=new w(0,0,0),t.sheenRoughness=0,t.sheen=1;let s=o.extensions[this.name];if(s.sheenColorFactor!==void 0){let l=s.sheenColorFactor;t.sheenColor.setRGB(l[0],l[1],l[2],Z)}return s.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=s.sheenRoughnessFactor),s.sheenColorTexture!==void 0&&a.push(r.assignTexture(t,"sheenColorMap",s.sheenColorTexture,j)),s.sheenRoughnessTexture!==void 0&&a.push(r.assignTexture(t,"sheenRoughnessMap",s.sheenRoughnessTexture)),Promise.all(a)}},Jt=class{constructor(e){this.parser=e,this.name=O.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let r=this.parser.json.materials[e];return!r.extensions||!r.extensions[this.name]?null:Y}extendMaterialParams(e,t){let r=this.parser,o=r.json.materials[e];if(!o.extensions||!o.extensions[this.name])return Promise.resolve();let a=[],s=o.extensions[this.name];return s.transmissionFactor!==void 0&&(t.transmission=s.transmissionFactor),s.transmissionTexture!==void 0&&a.push(r.assignTexture(t,"transmissionMap",s.transmissionTexture)),Promise.all(a)}},en=class{constructor(e){this.parser=e,this.name=O.KHR_MATERIALS_VOLUME}getMaterialType(e){let r=this.parser.json.materials[e];return!r.extensions||!r.extensions[this.name]?null:Y}extendMaterialParams(e,t){let r=this.parser,o=r.json.materials[e];if(!o.extensions||!o.extensions[this.name])return Promise.resolve();let a=[],s=o.extensions[this.name];t.thickness=s.thicknessFactor!==void 0?s.thicknessFactor:0,s.thicknessTexture!==void 0&&a.push(r.assignTexture(t,"thicknessMap",s.thicknessTexture)),t.attenuationDistance=s.attenuationDistance||1/0;let l=s.attenuationColor||[1,1,1];return t.attenuationColor=new w().setRGB(l[0],l[1],l[2],Z),Promise.all(a)}},tn=class{constructor(e){this.parser=e,this.name=O.KHR_MATERIALS_IOR}getMaterialType(e){let r=this.parser.json.materials[e];return!r.extensions||!r.extensions[this.name]?null:Y}extendMaterialParams(e,t){let o=this.parser.json.materials[e];if(!o.extensions||!o.extensions[this.name])return Promise.resolve();let a=o.extensions[this.name];return t.ior=a.ior!==void 0?a.ior:1.5,Promise.resolve()}},nn=class{constructor(e){this.parser=e,this.name=O.KHR_MATERIALS_SPECULAR}getMaterialType(e){let r=this.parser.json.materials[e];return!r.extensions||!r.extensions[this.name]?null:Y}extendMaterialParams(e,t){let r=this.parser,o=r.json.materials[e];if(!o.extensions||!o.extensions[this.name])return Promise.resolve();let a=[],s=o.extensions[this.name];t.specularIntensity=s.specularFactor!==void 0?s.specularFactor:1,s.specularTexture!==void 0&&a.push(r.assignTexture(t,"specularIntensityMap",s.specularTexture));let l=s.specularColorFactor||[1,1,1];return t.specularColor=new w().setRGB(l[0],l[1],l[2],Z),s.specularColorTexture!==void 0&&a.push(r.assignTexture(t,"specularColorMap",s.specularColorTexture,j)),Promise.all(a)}},rn=class{constructor(e){this.parser=e,this.name=O.EXT_MATERIALS_BUMP}getMaterialType(e){let r=this.parser.json.materials[e];return!r.extensions||!r.extensions[this.name]?null:Y}extendMaterialParams(e,t){let r=this.parser,o=r.json.materials[e];if(!o.extensions||!o.extensions[this.name])return Promise.resolve();let a=[],s=o.extensions[this.name];return t.bumpScale=s.bumpFactor!==void 0?s.bumpFactor:1,s.bumpTexture!==void 0&&a.push(r.assignTexture(t,"bumpMap",s.bumpTexture)),Promise.all(a)}},on=class{constructor(e){this.parser=e,this.name=O.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let r=this.parser.json.materials[e];return!r.extensions||!r.extensions[this.name]?null:Y}extendMaterialParams(e,t){let r=this.parser,o=r.json.materials[e];if(!o.extensions||!o.extensions[this.name])return Promise.resolve();let a=[],s=o.extensions[this.name];return s.anisotropyStrength!==void 0&&(t.anisotropy=s.anisotropyStrength),s.anisotropyRotation!==void 0&&(t.anisotropyRotation=s.anisotropyRotation),s.anisotropyTexture!==void 0&&a.push(r.assignTexture(t,"anisotropyMap",s.anisotropyTexture)),Promise.all(a)}},sn=class{constructor(e){this.parser=e,this.name=O.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,r=t.json,o=r.textures[e];if(!o.extensions||!o.extensions[this.name])return null;let a=o.extensions[this.name],s=t.options.ktx2Loader;if(!s){if(r.extensionsRequired&&r.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,a.source,s)}},an=class{constructor(e){this.parser=e,this.name=O.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(e){let t=this.name,r=this.parser,o=r.json,a=o.textures[e];if(!a.extensions||!a.extensions[t])return null;let s=a.extensions[t],l=o.images[s.source],c=r.textureLoader;if(l.uri){let i=r.options.manager.getHandler(l.uri);i!==null&&(c=i)}return this.detectSupport().then(function(i){if(i)return r.loadTextureImage(e,s.source,c);if(o.extensionsRequired&&o.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return r.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},ln=class{constructor(e){this.parser=e,this.name=O.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(e){let t=this.name,r=this.parser,o=r.json,a=o.textures[e];if(!a.extensions||!a.extensions[t])return null;let s=a.extensions[t],l=o.images[s.source],c=r.textureLoader;if(l.uri){let i=r.options.manager.getHandler(l.uri);i!==null&&(c=i)}return this.detectSupport().then(function(i){if(i)return r.loadTextureImage(e,s.source,c);if(o.extensionsRequired&&o.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return r.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},cn=class{constructor(e){this.name=O.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,r=t.bufferViews[e];if(r.extensions&&r.extensions[this.name]){let o=r.extensions[this.name],a=this.parser.getDependency("buffer",o.buffer),s=this.parser.options.meshoptDecoder;if(!s||!s.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return a.then(function(l){let c=o.byteOffset||0,i=o.byteLength||0,u=o.count,f=o.byteStride,d=new Uint8Array(l,c,i);return s.decodeGltfBufferAsync?s.decodeGltfBufferAsync(u,f,d,o.mode,o.filter).then(function(m){return m.buffer}):s.ready.then(function(){let m=new ArrayBuffer(u*f);return s.decodeGltfBuffer(new Uint8Array(m),u,f,d,o.mode,o.filter),m})})}else return null}},un=class{constructor(e){this.name=O.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,r=t.nodes[e];if(!r.extensions||!r.extensions[this.name]||r.mesh===void 0)return null;let o=t.meshes[r.mesh];for(let i of o.primitives)if(i.mode!==q.TRIANGLES&&i.mode!==q.TRIANGLE_STRIP&&i.mode!==q.TRIANGLE_FAN&&i.mode!==void 0)return null;let s=r.extensions[this.name].attributes,l=[],c={};for(let i in s)l.push(this.parser.getDependency("accessor",s[i]).then(u=>(c[i]=u,c[i])));return l.length<1?null:(l.push(this.parser.createNodeMesh(e)),Promise.all(l).then(i=>{let u=i.pop(),f=u.isGroup?u.children:[u],d=i[0].count,m=[];for(let b of f){let x=new V,g=new N,y=new gt,A=new N(1,1,1),p=new jn(b.geometry,b.material,d);for(let h=0;h<d;h++)c.TRANSLATION&&g.fromBufferAttribute(c.TRANSLATION,h),c.ROTATION&&y.fromBufferAttribute(c.ROTATION,h),c.SCALE&&A.fromBufferAttribute(c.SCALE,h),p.setMatrixAt(h,x.compose(g,y,A));for(let h in c)if(h==="_COLOR_0"){let v=c[h];p.instanceColor=new yt(v.array,v.itemSize,v.normalized)}else h!=="TRANSLATION"&&h!=="ROTATION"&&h!=="SCALE"&&b.geometry.setAttribute(h,c[h]);bt.prototype.copy.call(p,b),this.parser.assignFinalMaterial(p),m.push(p)}return u.isGroup?(u.clear(),u.add(...m),u):m[0]}))}},Xr="glTF",Ne=12,Wr={JSON:1313821514,BIN:5130562},fn=class{constructor(e){this.name=O.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Ne),r=new TextDecoder;if(this.header={magic:r.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Xr)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let o=this.header.length-Ne,a=new DataView(e,Ne),s=0;for(;s<o;){let l=a.getUint32(s,!0);s+=4;let c=a.getUint32(s,!0);if(s+=4,c===Wr.JSON){let i=new Uint8Array(e,Ne+s,l);this.content=r.decode(i)}else if(c===Wr.BIN){let i=Ne+s;this.body=e.slice(i,i+l)}s+=l}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},dn=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=O.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let r=this.json,o=this.dracoLoader,a=e.extensions[this.name].bufferView,s=e.extensions[this.name].attributes,l={},c={},i={};for(let u in s){let f=gn[u]||u.toLowerCase();l[f]=s[u]}for(let u in e.attributes){let f=gn[u]||u.toLowerCase();if(s[u]!==void 0){let d=r.accessors[e.attributes[u]],m=ye[d.componentType];i[f]=m.name,c[f]=d.normalized===!0}}return t.getDependency("bufferView",a).then(function(u){return new Promise(function(f,d){o.decodeDracoFile(u,function(m){for(let b in m.attributes){let x=m.attributes[b],g=c[b];g!==void 0&&(x.normalized=g)}f(m)},l,i,Z,d)})})}},mn=class{constructor(){this.name=O.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},hn=class{constructor(){this.name=O.KHR_MESH_QUANTIZATION}},lt=class extends er{constructor(e,t,r,o){super(e,t,r,o)}copySampleValue_(e){let t=this.resultBuffer,r=this.sampleValues,o=this.valueSize,a=e*o*3+o;for(let s=0;s!==o;s++)t[s]=r[a+s];return t}interpolate_(e,t,r,o){let a=this.resultBuffer,s=this.sampleValues,l=this.valueSize,c=l*2,i=l*3,u=o-t,f=(r-t)/u,d=f*f,m=d*f,b=e*i,x=b-i,g=-2*m+3*d,y=m-d,A=1-g,p=y-d+f;for(let h=0;h!==l;h++){let v=s[x+h+l],M=s[x+h+c]*u,R=s[b+h+l],T=s[b+h]*u;a[h]=A*v+p*M+g*R+y*T}return a}},as=new gt,pn=class extends lt{interpolate_(e,t,r,o){let a=super.interpolate_(e,t,r,o);return as.fromArray(a).normalize().toArray(a),a}},q={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},ye={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Hr={9728:me,9729:U,9984:kn,9985:On,9986:Cn,9987:te},Ur={33071:Ln,33648:Mn,10497:H},Ht={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},gn={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},ae={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},is={CUBICSPLINE:void 0,LINEAR:mt,STEP:En},Ut={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function ls(n){return n.DefaultMaterial===void 0&&(n.DefaultMaterial=new wt({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Ie})),n.DefaultMaterial}function ue(n,e,t){for(let r in t.extensions)n[r]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[r]=t.extensions[r])}function ne(n,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(n.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function cs(n,e,t){let r=!1,o=!1,a=!1;for(let i=0,u=e.length;i<u;i++){let f=e[i];if(f.POSITION!==void 0&&(r=!0),f.NORMAL!==void 0&&(o=!0),f.COLOR_0!==void 0&&(a=!0),r&&o&&a)break}if(!r&&!o&&!a)return Promise.resolve(n);let s=[],l=[],c=[];for(let i=0,u=e.length;i<u;i++){let f=e[i];if(r){let d=f.POSITION!==void 0?t.getDependency("accessor",f.POSITION):n.attributes.position;s.push(d)}if(o){let d=f.NORMAL!==void 0?t.getDependency("accessor",f.NORMAL):n.attributes.normal;l.push(d)}if(a){let d=f.COLOR_0!==void 0?t.getDependency("accessor",f.COLOR_0):n.attributes.color;c.push(d)}}return Promise.all([Promise.all(s),Promise.all(l),Promise.all(c)]).then(function(i){let u=i[0],f=i[1],d=i[2];return r&&(n.morphAttributes.position=u),o&&(n.morphAttributes.normal=f),a&&(n.morphAttributes.color=d),n.morphTargetsRelative=!0,n})}function us(n,e){if(n.updateMorphTargets(),e.weights!==void 0)for(let t=0,r=e.weights.length;t<r;t++)n.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(n.morphTargetInfluences.length===t.length){n.morphTargetDictionary={};for(let r=0,o=t.length;r<o;r++)n.morphTargetDictionary[t[r]]=r}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function fs(n){let e,t=n.extensions&&n.extensions[O.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Vt(t.attributes):e=n.indices+":"+Vt(n.attributes)+":"+n.mode,n.targets!==void 0)for(let r=0,o=n.targets.length;r<o;r++)e+=":"+Vt(n.targets[r]);return e}function Vt(n){let e="",t=Object.keys(n).sort();for(let r=0,o=t.length;r<o;r++)e+=t[r]+":"+n[t[r]]+";";return e}function bn(n){switch(n){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function ds(n){return n.search(/\.jpe?g($|\?)/i)>0||n.search(/^data\:image\/jpeg/)===0?"image/jpeg":n.search(/\.webp($|\?)/i)>0||n.search(/^data\:image\/webp/)===0?"image/webp":n.search(/\.ktx2($|\?)/i)>0||n.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var ms=new V,xn=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new ss,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let r=!1,o=-1,a=!1,s=-1;if(typeof navigator<"u"){let l=navigator.userAgent;r=/^((?!chrome|android).)*safari/i.test(l)===!0;let c=l.match(/Version\/(\d+)/);o=r&&c?parseInt(c[1],10):-1,a=l.indexOf("Firefox")>-1,s=a?l.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||r&&o<17||a&&s<98?this.textureLoader=new rr(this.options.manager):this.textureLoader=new ir(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Tt(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let r=this,o=this.json,a=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(s){return s._markDefs&&s._markDefs()}),Promise.all(this._invokeAll(function(s){return s.beforeRoot&&s.beforeRoot()})).then(function(){return Promise.all([r.getDependencies("scene"),r.getDependencies("animation"),r.getDependencies("camera")])}).then(function(s){let l={scene:s[0][o.scene||0],scenes:s[0],animations:s[1],cameras:s[2],asset:o.asset,parser:r,userData:{}};return ue(a,l,o),ne(l,o),Promise.all(r._invokeAll(function(c){return c.afterRoot&&c.afterRoot(l)})).then(function(){for(let c of l.scenes)c.updateMatrixWorld();e(l)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],r=this.json.meshes||[];for(let o=0,a=t.length;o<a;o++){let s=t[o].joints;for(let l=0,c=s.length;l<c;l++)e[s[l]].isBone=!0}for(let o=0,a=e.length;o<a;o++){let s=e[o];s.mesh!==void 0&&(this._addNodeRef(this.meshCache,s.mesh),s.skin!==void 0&&(r[s.mesh].isSkinnedMesh=!0)),s.camera!==void 0&&this._addNodeRef(this.cameraCache,s.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,r){if(e.refs[t]<=1)return r;let o=r.clone(),a=(s,l)=>{let c=this.associations.get(s);c!=null&&this.associations.set(l,c);for(let[i,u]of s.children.entries())a(u,l.children[i])};return a(r,o),o.name+="_instance_"+e.uses[t]++,o}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let r=0;r<t.length;r++){let o=e(t[r]);if(o)return o}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let r=[];for(let o=0;o<t.length;o++){let a=e(t[o]);a&&r.push(a)}return r}getDependency(e,t){let r=e+":"+t,o=this.cache.get(r);if(!o){switch(e){case"scene":o=this.loadScene(t);break;case"node":o=this._invokeOne(function(a){return a.loadNode&&a.loadNode(t)});break;case"mesh":o=this._invokeOne(function(a){return a.loadMesh&&a.loadMesh(t)});break;case"accessor":o=this.loadAccessor(t);break;case"bufferView":o=this._invokeOne(function(a){return a.loadBufferView&&a.loadBufferView(t)});break;case"buffer":o=this.loadBuffer(t);break;case"material":o=this._invokeOne(function(a){return a.loadMaterial&&a.loadMaterial(t)});break;case"texture":o=this._invokeOne(function(a){return a.loadTexture&&a.loadTexture(t)});break;case"skin":o=this.loadSkin(t);break;case"animation":o=this._invokeOne(function(a){return a.loadAnimation&&a.loadAnimation(t)});break;case"camera":o=this.loadCamera(t);break;default:if(o=this._invokeOne(function(a){return a!=this&&a.getDependency&&a.getDependency(e,t)}),!o)throw new Error("Unknown type: "+e);break}this.cache.add(r,o)}return o}getDependencies(e){let t=this.cache.get(e);if(!t){let r=this,o=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(o.map(function(a,s){return r.getDependency(e,s)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],r=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[O.KHR_BINARY_GLTF].body);let o=this.options;return new Promise(function(a,s){r.load(ge.resolveURL(t.uri,o.path),a,void 0,function(){s(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(r){let o=t.byteLength||0,a=t.byteOffset||0;return r.slice(a,a+o)})}loadAccessor(e){let t=this,r=this.json,o=this.json.accessors[e];if(o.bufferView===void 0&&o.sparse===void 0){let s=Ht[o.type],l=ye[o.componentType],c=o.normalized===!0,i=new l(o.count*s);return Promise.resolve(new F(i,s,c))}let a=[];return o.bufferView!==void 0?a.push(this.getDependency("bufferView",o.bufferView)):a.push(null),o.sparse!==void 0&&(a.push(this.getDependency("bufferView",o.sparse.indices.bufferView)),a.push(this.getDependency("bufferView",o.sparse.values.bufferView))),Promise.all(a).then(function(s){let l=s[0],c=Ht[o.type],i=ye[o.componentType],u=i.BYTES_PER_ELEMENT,f=u*c,d=o.byteOffset||0,m=o.bufferView!==void 0?r.bufferViews[o.bufferView].byteStride:void 0,b=o.normalized===!0,x,g;if(m&&m!==f){let y=Math.floor(d/m),A="InterleavedBuffer:"+o.bufferView+":"+o.componentType+":"+y+":"+o.count,p=t.cache.get(A);p||(x=new i(l,y*m,o.count*m/u),p=new xt(x,m/u),t.cache.add(A,p)),g=new vt(p,c,d%m/u,b)}else l===null?x=new i(o.count*c):x=new i(l,d,o.count*c),g=new F(x,c,b);if(o.sparse!==void 0){let y=Ht.SCALAR,A=ye[o.sparse.indices.componentType],p=o.sparse.indices.byteOffset||0,h=o.sparse.values.byteOffset||0,v=new A(s[1],p,o.sparse.count*y),M=new i(s[2],h,o.sparse.count*c);l!==null&&(g=new F(g.array.slice(),g.itemSize,g.normalized)),g.normalized=!1;for(let R=0,T=v.length;R<T;R++){let L=v[R];if(g.setX(L,M[R*c]),c>=2&&g.setY(L,M[R*c+1]),c>=3&&g.setZ(L,M[R*c+2]),c>=4&&g.setW(L,M[R*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}g.normalized=b}return g})}loadTexture(e){let t=this.json,r=this.options,a=t.textures[e].source,s=t.images[a],l=this.textureLoader;if(s.uri){let c=r.manager.getHandler(s.uri);c!==null&&(l=c)}return this.loadTextureImage(e,a,l)}loadTextureImage(e,t,r){let o=this,a=this.json,s=a.textures[e],l=a.images[t],c=(l.uri||l.bufferView)+":"+s.sampler;if(this.textureCache[c])return this.textureCache[c];let i=this.loadImageSource(t,r).then(function(u){u.flipY=!1,u.name=s.name||l.name||"",u.name===""&&typeof l.uri=="string"&&l.uri.startsWith("data:image/")===!1&&(u.name=l.uri);let d=(a.samplers||{})[s.sampler]||{};return u.magFilter=Hr[d.magFilter]||U,u.minFilter=Hr[d.minFilter]||te,u.wrapS=Ur[d.wrapS]||H,u.wrapT=Ur[d.wrapT]||H,u.generateMipmaps=!u.isCompressedTexture&&u.minFilter!==me&&u.minFilter!==U,o.associations.set(u,{textures:e}),u}).catch(function(){return null});return this.textureCache[c]=i,i}loadImageSource(e,t){let r=this,o=this.json,a=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(f=>f.clone());let s=o.images[e],l=self.URL||self.webkitURL,c=s.uri||"",i=!1;if(s.bufferView!==void 0)c=r.getDependency("bufferView",s.bufferView).then(function(f){i=!0;let d=new Blob([f],{type:s.mimeType});return c=l.createObjectURL(d),c});else if(s.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let u=Promise.resolve(c).then(function(f){return new Promise(function(d,m){let b=d;t.isImageBitmapLoader===!0&&(b=function(x){let g=new pt(x);g.needsUpdate=!0,d(g)}),t.load(ge.resolveURL(f,a.path),b,void 0,m)})}).then(function(f){return i===!0&&l.revokeObjectURL(c),ne(f,s),f.userData.mimeType=s.mimeType||ds(s.uri),f}).catch(function(f){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),f});return this.sourceCache[e]=u,u}assignTexture(e,t,r,o){let a=this;return this.getDependency("texture",r.index).then(function(s){if(!s)return null;if(r.texCoord!==void 0&&r.texCoord>0&&(s=s.clone(),s.channel=r.texCoord),a.extensions[O.KHR_TEXTURE_TRANSFORM]){let l=r.extensions!==void 0?r.extensions[O.KHR_TEXTURE_TRANSFORM]:void 0;if(l){let c=a.associations.get(s);s=a.extensions[O.KHR_TEXTURE_TRANSFORM].extendTexture(s,l),a.associations.set(s,c)}}return o!==void 0&&(s.colorSpace=o),e[t]=s,s})}assignFinalMaterial(e){let t=e.geometry,r=e.material,o=t.attributes.tangent===void 0,a=t.attributes.color!==void 0,s=t.attributes.normal===void 0;if(e.isPoints){let l="PointsMaterial:"+r.uuid,c=this.cache.get(l);c||(c=new Qn,Ke.prototype.copy.call(c,r),c.color.copy(r.color),c.map=r.map,c.sizeAttenuation=!1,this.cache.add(l,c)),r=c}else if(e.isLine){let l="LineBasicMaterial:"+r.uuid,c=this.cache.get(l);c||(c=new $n,Ke.prototype.copy.call(c,r),c.color.copy(r.color),c.map=r.map,this.cache.add(l,c)),r=c}if(o||a||s){let l="ClonedMaterial:"+r.uuid+":";o&&(l+="derivative-tangents:"),a&&(l+="vertex-colors:"),s&&(l+="flat-shading:");let c=this.cache.get(l);c||(c=r.clone(),a&&(c.vertexColors=!0),s&&(c.flatShading=!0),o&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(l,c),this.associations.set(c,this.associations.get(r))),r=c}e.material=r}getMaterialType(){return wt}loadMaterial(e){let t=this,r=this.json,o=this.extensions,a=r.materials[e],s,l={},c=a.extensions||{},i=[];if(c[O.KHR_MATERIALS_UNLIT]){let f=o[O.KHR_MATERIALS_UNLIT];s=f.getMaterialType(),i.push(f.extendParams(l,a,t))}else{let f=a.pbrMetallicRoughness||{};if(l.color=new w(1,1,1),l.opacity=1,Array.isArray(f.baseColorFactor)){let d=f.baseColorFactor;l.color.setRGB(d[0],d[1],d[2],Z),l.opacity=d[3]}f.baseColorTexture!==void 0&&i.push(t.assignTexture(l,"map",f.baseColorTexture,j)),l.metalness=f.metallicFactor!==void 0?f.metallicFactor:1,l.roughness=f.roughnessFactor!==void 0?f.roughnessFactor:1,f.metallicRoughnessTexture!==void 0&&(i.push(t.assignTexture(l,"metalnessMap",f.metallicRoughnessTexture)),i.push(t.assignTexture(l,"roughnessMap",f.metallicRoughnessTexture))),s=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),i.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,l)})))}a.doubleSided===!0&&(l.side=Fe);let u=a.alphaMode||Ut.OPAQUE;if(u===Ut.BLEND?(l.transparent=!0,l.depthWrite=!1):(l.transparent=!1,u===Ut.MASK&&(l.alphaTest=a.alphaCutoff!==void 0?a.alphaCutoff:.5)),a.normalTexture!==void 0&&s!==K&&(i.push(t.assignTexture(l,"normalMap",a.normalTexture)),l.normalScale=new Se(1,1),a.normalTexture.scale!==void 0)){let f=a.normalTexture.scale;l.normalScale.set(f,f)}if(a.occlusionTexture!==void 0&&s!==K&&(i.push(t.assignTexture(l,"aoMap",a.occlusionTexture)),a.occlusionTexture.strength!==void 0&&(l.aoMapIntensity=a.occlusionTexture.strength)),a.emissiveFactor!==void 0&&s!==K){let f=a.emissiveFactor;l.emissive=new w().setRGB(f[0],f[1],f[2],Z)}return a.emissiveTexture!==void 0&&s!==K&&i.push(t.assignTexture(l,"emissiveMap",a.emissiveTexture,j)),Promise.all(i).then(function(){let f=new s(l);return a.name&&(f.name=a.name),ne(f,a),t.associations.set(f,{materials:e}),a.extensions&&ue(o,f,a),f})}createUniqueName(e){let t=lr.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,r=this.extensions,o=this.primitiveCache;function a(l){return r[O.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(l,t).then(function(c){return Vr(c,l,t)})}let s=[];for(let l=0,c=e.length;l<c;l++){let i=e[l],u=fs(i),f=o[u];if(f)s.push(f.promise);else{let d;i.extensions&&i.extensions[O.KHR_DRACO_MESH_COMPRESSION]?d=a(i):d=Vr(new pe,i,t),o[u]={primitive:i,promise:d},s.push(d)}}return Promise.all(s)}loadMesh(e){let t=this,r=this.json,o=this.extensions,a=r.meshes[e],s=a.primitives,l=[];for(let c=0,i=s.length;c<i;c++){let u=s[c].material===void 0?ls(this.cache):this.getDependency("material",s[c].material);l.push(u)}return l.push(t.loadGeometries(s)),Promise.all(l).then(function(c){let i=c.slice(0,c.length-1),u=c[c.length-1],f=[];for(let m=0,b=u.length;m<b;m++){let x=u[m],g=s[m],y,A=i[m];if(g.mode===q.TRIANGLES||g.mode===q.TRIANGLE_STRIP||g.mode===q.TRIANGLE_FAN||g.mode===void 0)y=a.isSkinnedMesh===!0?new Un(x,A):new We(x,A),y.isSkinnedMesh===!0&&y.normalizeSkinWeights(),g.mode===q.TRIANGLE_STRIP?y.geometry=Mt(y.geometry,Ge):g.mode===q.TRIANGLE_FAN&&(y.geometry=Mt(y.geometry,we));else if(g.mode===q.LINES)y=new Yn(x,A);else if(g.mode===q.LINE_STRIP)y=new qn(x,A);else if(g.mode===q.LINE_LOOP)y=new Zn(x,A);else if(g.mode===q.POINTS)y=new Jn(x,A);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+g.mode);Object.keys(y.geometry.morphAttributes).length>0&&us(y,a),y.name=t.createUniqueName(a.name||"mesh_"+e),ne(y,a),g.extensions&&ue(o,y,g),t.assignFinalMaterial(y),f.push(y)}for(let m=0,b=f.length;m<b;m++)t.associations.set(f[m],{meshes:e,primitives:m});if(f.length===1)return a.extensions&&ue(o,f[0],a),f[0];let d=new Ve;a.extensions&&ue(o,d,a),t.associations.set(d,{meshes:e});for(let m=0,b=f.length;m<b;m++)d.add(f[m]);return d})}loadCamera(e){let t,r=this.json.cameras[e],o=r[r.type];if(!o){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return r.type==="perspective"?t=new Fn(Pn.radToDeg(o.yfov),o.aspectRatio||1,o.znear||1,o.zfar||2e6):r.type==="orthographic"&&(t=new Gn(-o.xmag,o.xmag,o.ymag,-o.ymag,o.znear,o.zfar)),r.name&&(t.name=this.createUniqueName(r.name)),ne(t,r),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],r=[];for(let o=0,a=t.joints.length;o<a;o++)r.push(this._loadNodeShallow(t.joints[o]));return t.inverseBindMatrices!==void 0?r.push(this.getDependency("accessor",t.inverseBindMatrices)):r.push(null),Promise.all(r).then(function(o){let a=o.pop(),s=o,l=[],c=[];for(let i=0,u=s.length;i<u;i++){let f=s[i];if(f){l.push(f);let d=new V;a!==null&&d.fromArray(a.array,i*16),c.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[i])}return new Xn(l,c)})}loadAnimation(e){let t=this.json,r=this,o=t.animations[e],a=o.name?o.name:"animation_"+e,s=[],l=[],c=[],i=[],u=[];for(let f=0,d=o.channels.length;f<d;f++){let m=o.channels[f],b=o.samplers[m.sampler],x=m.target,g=x.node,y=o.parameters!==void 0?o.parameters[b.input]:b.input,A=o.parameters!==void 0?o.parameters[b.output]:b.output;x.node!==void 0&&(s.push(this.getDependency("node",g)),l.push(this.getDependency("accessor",y)),c.push(this.getDependency("accessor",A)),i.push(b),u.push(x))}return Promise.all([Promise.all(s),Promise.all(l),Promise.all(c),Promise.all(i),Promise.all(u)]).then(function(f){let d=f[0],m=f[1],b=f[2],x=f[3],g=f[4],y=[];for(let A=0,p=d.length;A<p;A++){let h=d[A],v=m[A],M=b[A],R=x[A],T=g[A];if(h===void 0)continue;h.updateMatrix&&h.updateMatrix();let L=r._createAnimationTracks(h,v,M,R,T);if(L)for(let k=0;k<L.length;k++)y.push(L[k])}return new tr(a,void 0,y)})}createNodeMesh(e){let t=this.json,r=this,o=t.nodes[e];return o.mesh===void 0?null:r.getDependency("mesh",o.mesh).then(function(a){let s=r._getNodeRef(r.meshCache,o.mesh,a);return o.weights!==void 0&&s.traverse(function(l){if(l.isMesh)for(let c=0,i=o.weights.length;c<i;c++)l.morphTargetInfluences[c]=o.weights[c]}),s})}loadNode(e){let t=this.json,r=this,o=t.nodes[e],a=r._loadNodeShallow(e),s=[],l=o.children||[];for(let i=0,u=l.length;i<u;i++)s.push(r.getDependency("node",l[i]));let c=o.skin===void 0?Promise.resolve(null):r.getDependency("skin",o.skin);return Promise.all([a,Promise.all(s),c]).then(function(i){let u=i[0],f=i[1],d=i[2];d!==null&&u.traverse(function(m){m.isSkinnedMesh&&m.bind(d,ms)});for(let m=0,b=f.length;m<b;m++)u.add(f[m]);return u})}_loadNodeShallow(e){let t=this.json,r=this.extensions,o=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let a=t.nodes[e],s=a.name?o.createUniqueName(a.name):"",l=[],c=o._invokeOne(function(i){return i.createNodeMesh&&i.createNodeMesh(e)});return c&&l.push(c),a.camera!==void 0&&l.push(o.getDependency("camera",a.camera).then(function(i){return o._getNodeRef(o.cameraCache,a.camera,i)})),o._invokeAll(function(i){return i.createNodeAttachment&&i.createNodeAttachment(e)}).forEach(function(i){l.push(i)}),this.nodeCache[e]=Promise.all(l).then(function(i){let u;if(a.isBone===!0?u=new Vn:i.length>1?u=new Ve:i.length===1?u=i[0]:u=new bt,u!==i[0])for(let f=0,d=i.length;f<d;f++)u.add(i[f]);if(a.name&&(u.userData.name=a.name,u.name=s),ne(u,a),a.extensions&&ue(r,u,a),a.matrix!==void 0){let f=new V;f.fromArray(a.matrix),u.applyMatrix4(f)}else a.translation!==void 0&&u.position.fromArray(a.translation),a.rotation!==void 0&&u.quaternion.fromArray(a.rotation),a.scale!==void 0&&u.scale.fromArray(a.scale);return o.associations.has(u)||o.associations.set(u,{}),o.associations.get(u).nodes=e,u}),this.nodeCache[e]}loadScene(e){let t=this.extensions,r=this.json.scenes[e],o=this,a=new Ve;r.name&&(a.name=o.createUniqueName(r.name)),ne(a,r),r.extensions&&ue(t,a,r);let s=r.nodes||[],l=[];for(let c=0,i=s.length;c<i;c++)l.push(o.getDependency("node",s[c]));return Promise.all(l).then(function(c){for(let u=0,f=c.length;u<f;u++)a.add(c[u]);let i=u=>{let f=new Map;for(let[d,m]of o.associations)(d instanceof Ke||d instanceof pt)&&f.set(d,m);return u.traverse(d=>{let m=o.associations.get(d);m!=null&&f.set(d,m)}),f};return o.associations=i(a),a})}_createAnimationTracks(e,t,r,o,a){let s=[],l=e.name?e.name:e.uuid,c=[];ae[a.path]===ae.weights?e.traverse(function(d){d.morphTargetInfluences&&c.push(d.name?d.name:d.uuid)}):c.push(l);let i;switch(ae[a.path]){case ae.weights:i=At;break;case ae.rotation:i=St;break;case ae.position:case ae.scale:i=Rt;break;default:r.itemSize===1?i=At:i=Rt;break}let u=o.interpolation!==void 0?is[o.interpolation]:mt,f=this._getArrayFromAccessor(r);for(let d=0,m=c.length;d<m;d++){let b=new i(c[d]+"."+ae[a.path],t.array,f,u);o.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(b),s.push(b)}return s}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let r=bn(t.constructor),o=new Float32Array(t.length);for(let a=0,s=t.length;a<s;a++)o[a]=t[a]*r;t=o}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(r){let o=this instanceof St?pn:lt;return new o(this.times,this.values,this.getValueSize()/3,r)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function hs(n,e,t){let r=e.attributes,o=new Dn;if(r.POSITION!==void 0){let l=t.json.accessors[r.POSITION],c=l.min,i=l.max;if(c!==void 0&&i!==void 0){if(o.set(new N(c[0],c[1],c[2]),new N(i[0],i[1],i[2])),l.normalized){let u=bn(ye[l.componentType]);o.min.multiplyScalar(u),o.max.multiplyScalar(u)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let a=e.targets;if(a!==void 0){let l=new N,c=new N;for(let i=0,u=a.length;i<u;i++){let f=a[i];if(f.POSITION!==void 0){let d=t.json.accessors[f.POSITION],m=d.min,b=d.max;if(m!==void 0&&b!==void 0){if(c.setX(Math.max(Math.abs(m[0]),Math.abs(b[0]))),c.setY(Math.max(Math.abs(m[1]),Math.abs(b[1]))),c.setZ(Math.max(Math.abs(m[2]),Math.abs(b[2]))),d.normalized){let x=bn(ye[d.componentType]);c.multiplyScalar(x)}l.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}o.expandByVector(l)}n.boundingBox=o;let s=new In;o.getCenter(s.center),s.radius=o.min.distanceTo(o.max)/2,n.boundingSphere=s}function Vr(n,e,t){let r=e.attributes,o=[];function a(s,l){return t.getDependency("accessor",s).then(function(c){n.setAttribute(l,c)})}for(let s in r){let l=gn[s]||s.toLowerCase();l in n.attributes||o.push(a(r[s],l))}if(e.indices!==void 0&&!n.index){let s=t.getDependency("accessor",e.indices).then(function(l){n.setIndex(l)});o.push(s)}return ht.workingColorSpace!==Z&&"COLOR_0"in r&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ht.workingColorSpace}" not supported.`),ne(n,e),hs(n,e,t),Promise.all(o).then(function(){return e.targets!==void 0?cs(n,e.targets,t):n})}var vn=new Map,Pe={shared:0,decoded:0,shrunk:0};function ps(n){let e=2166136261,t=461845907;for(let r=0;r<n.length;r+=1)e=Math.imul(e^n[r],16777619),t=Math.imul(t+n[r],2246822507)^t>>>13;return`${n.length}:${(e>>>0).toString(36)}:${(t>>>0).toString(36)}`}function ct(n){let e=n.source,t=e.version,r=n.clone();return e.version=t,r}function jr(n){let e=Lt(),t=n.image;if(!e||!t||Math.max(t.width||0,t.height||0)<=e)return n;let r=cr(t,e);return r===t||(n.image=r,n.needsUpdate=!0,t.close?.(),Pe.shrunk+=1),n}function gs(n){let e=n,t=e.loadImageSource.bind(n);return e.loadImageSource=(r,o)=>{let a=e.json.images?.[r];if(a?.bufferView===void 0||typeof WeakRef>"u")return t(r,o).then(jr);let s=e.sourceCache[r];if(s)return s.then(ct);let l=e.getDependency("bufferView",a.bufferView).then(async c=>{let i=`${a.mimeType??""}:${Lt()}:${ps(new Uint8Array(c))}`,u=vn.get(i);u||vn.set(i,u={texture:null,loading:null});let f=u.texture?.deref();if(f)return Pe.shared+=1,ct(f);if(u.loading)return Pe.shared+=1,ct(await u.loading);let d=u;delete e.sourceCache[r],d.loading=t(r,o).then(jr),e.sourceCache[r]=l;try{let m=await d.loading;return Pe.decoded+=1,d.texture=new WeakRef(m),bs.set(m.source,m),ct(m)}catch(m){throw vn.delete(i),m}finally{d.loading=null}});return e.sourceCache[r]=l,l},{name:"BYEOL_shared_images"}}var bs=new WeakMap,$r=class extends it{constructor(...e){super(...e),this.register(gs)}loadAsync(e,t){let r=Kr.holdLoad(String(e));return r?r.then(o=>o?super.loadAsync(e,t):new Promise(()=>{})):super.loadAsync(e,t)}};function li(){return{...Pe}}P();var xs=.0016,Yr=900,yn=9e-4,ut=new WeakMap,re=new N,fe=new N,De=new N,Zr=new N;function vs(n,e){let t=ut.get(n);if(t)return t;let r=[],o=n.getAttribute("position"),a=n.index,s=a?a.count:o?.count??0;if(o&&s>=3&&s/3<=e){let l=[],c=new Map;for(let i=0;i+2<s;i+=3){let u=a?a.getX(i):i,f=a?a.getX(i+1):i+1,d=a?a.getX(i+2):i+2,m=o.getX(u),b=o.getY(u),x=o.getZ(u),g=o.getX(f)-m,y=o.getY(f)-b,A=o.getZ(f)-x,p=o.getX(d)-m,h=o.getY(d)-b,v=o.getZ(d)-x,M=y*v-A*h,R=A*p-g*v,T=g*h-y*p,L=Math.sqrt(M*M+R*R+T*T);if(L<1e-7)continue;M/=L,R/=L,T/=L;let k=M*m+R*b+T*x,C=(Math.round(M*100)+128)*65536+(Math.round(R*100)+128)*256+Math.round(T*100)+128+(Math.round(k*1e3)+4e6)*16777216,E=c.get(C);E||(E={nx:M,ny:R,nz:T,d:k,area:0,tris:[]},l.push(E),c.set(C,E)),E.area+=L/2,E.tris.push(u,f,d)}l.sort((i,u)=>u.area-i.area);for(let i of l.slice(0,24)){if(i.area<1e-5)break;let u=new N(i.nx,i.ny,i.nz);re.fromBufferAttribute(o,i.tris[0]),fe.fromBufferAttribute(o,i.tris[1]).sub(re),De.fromBufferAttribute(o,i.tris[2]).sub(re);let f=fe.length(),d=De.length(),m=re.copy(De).sub(fe),x=(Math.abs(fe.dot(De))<.001*f*d||Math.abs(fe.dot(m))<.001*f*m.length()?fe:De).clone().normalize(),g=u.clone().cross(x),y=1/0,A=-1/0,p=1/0,h=-1/0;for(let R of i.tris){let T=o.getX(R),L=o.getY(R),k=o.getZ(R),C=T*x.x+L*x.y+k*x.z,E=T*g.x+L*g.y+k*g.z;C<y&&(y=C),C>A&&(A=C),E<p&&(p=E),E>h&&(h=E)}let v=(R,T)=>new N().addScaledVector(x,R).addScaledVector(g,T).addScaledVector(u,i.d),M=i.area<(A-y)*(h-p)*.7;r.push({n:u,d:i.d,c:[v(y,p),v(A,p),v(A,h),v(y,h)],area:i.area,tris:M?i.tris.map(R=>new N().fromBufferAttribute(o,R)):null})}}return ut.set(n,r),r}function ys(n,e){let t=n.getAttribute("position"),r=1/0;for(let o=0;o<t.count;o+=1)r=Math.min(r,t.getX(o)*e.x+t.getY(o)*e.y+t.getZ(o)*e.z);return r}function qr(n,e){let t=(s,l,c)=>(l[0]-s[0])*(c[1]-s[1])-(l[1]-s[1])*(c[0]-s[0]),r=Math.sign(t(e[0],e[1],e[2]))||1,o=n;for(let s=0;s<e.length&&o.length;s+=1){let l=e[s],c=e[(s+1)%e.length],i=[];for(let u=0;u<o.length;u+=1){let f=o[u],d=o[(u+1)%o.length],m=r*t(l,c,f),b=r*t(l,c,d);m>=0&&i.push(f),m*b<0&&i.push([f[0]+(d[0]-f[0])*m/(m-b),f[1]+(d[1]-f[1])*m/(m-b)])}o=i}let a=0;for(let s=0;s<o.length;s+=1)a+=o[s][0]*o[(s+1)%o.length][1]-o[(s+1)%o.length][0]*o[s][1];return Math.abs(a)/2}function ws(n,e=Yr){let t=As(n,e);for(;;){let r=t.next();if(r.done)return r.value}}function*As(n,e=Yr){let t=new Map,r=0;for(let[l,c]of n.entries()){ut.has(c.geo)||(r+=40),r+=1,r>400&&(r=0,yield);let i=c.at?.elements,u=c.at&&c.at.determinant()<0?-1:1;for(let f of vs(c.geo,e)){let[d,m,,b]=f.c,x=m.x-d.x,g=m.y-d.y,y=m.z-d.z,A=b.x-d.x,p=b.y-d.y,h=b.z-d.z,[v,M,R,T,L,k,C,E,_]=[x,g,y,A,p,h,d.x,d.y,d.z];i&&(v=i[0]*x+i[4]*g+i[8]*y,M=i[1]*x+i[5]*g+i[9]*y,R=i[2]*x+i[6]*g+i[10]*y,T=i[0]*A+i[4]*p+i[8]*h,L=i[1]*A+i[5]*p+i[9]*h,k=i[2]*A+i[6]*p+i[10]*h,C=i[0]*d.x+i[4]*d.y+i[8]*d.z+i[12],E=i[1]*d.x+i[5]*d.y+i[9]*d.z+i[13],_=i[2]*d.x+i[6]*d.y+i[10]*d.z+i[14]);let G=M*k-R*L,I=R*T-v*k,B=v*L-M*T,ee=Math.sqrt(G*G+I*I+B*B);if(ee<yn)continue;G*=u/ee,I*=u/ee,B*=u/ee;let de={part:l,side:f,nx:G,ny:I,nz:B,d:G*C+I*E+B*_,area:ee},X=(Math.round(G*40)+64)*16384+(Math.round(I*40)+64)*128+Math.round(B*40)+64,W=t.get(X);W?W.push(de):t.set(X,[de])}}let o=l=>{let c=n[l.part].at,i=c?l.side.c.map(g=>g.clone().applyMatrix4(c)):l.side.c,u=new N(l.nx,l.ny,l.nz),f=Math.abs(u.y)>.9?new N(1,0,0):new N(0,1,0);f.addScaledVector(u,-f.dot(u)).normalize();let d=u.clone().cross(f),m=i.map(g=>[g.dot(f),g.dot(d)]),b=m.map(g=>g[0]),x=m.map(g=>g[1]);return{part:l.part,side:l.side,n:u,d:l.d,q:m,u:f,v:d,tris:null,x0:Math.min(...b),x1:Math.max(...b),y0:Math.min(...x),y1:Math.max(...x),area:l.area,off:0}},a=l=>{if(l.tris)return l.tris;let c=l.side.tris;if(!c)return l.tris=[l.q];let i=n[l.part].at,u=c.map(d=>(re.copy(d),i&&re.applyMatrix4(i),[re.dot(l.u),re.dot(l.v)])),f=[];for(let d=0;d+2<u.length;d+=3)f.push([u[d],u[d+1],u[d+2]]);return l.tris=f},s=new Map;for(let l of t.values())if(!(l.length<2)){r+=l.length,r>1500&&(r=0,yield),l.sort((c,i)=>c.d-i.d);for(let c=0;c<l.length;){let i=c+1;for(;i<l.length&&l[i].d-l[i-1].d<xs;)i+=1;if(i-c>1){let u=l.slice(c,i).map(o).sort((x,g)=>+(n[x.part].move!==!1)-+(n[g.part].move!==!1)||g.area-x.area||x.part-g.part),f=u.length>1200?6:0,d=new Map,m=x=>{let g=new Set;for(let y=Math.floor(x.x0/f);y<=Math.floor(x.x1/f);y+=1)for(let A=Math.floor(x.y0/f);A<=Math.floor(x.y1/f);A+=1)for(let p of d.get(`${y},${A}`)??[])g.add(p);return[...g]},b=x=>{for(let g=Math.floor(x.x0/f);g<=Math.floor(x.x1/f);g+=1)for(let y=Math.floor(x.y0/f);y<=Math.floor(x.y1/f);y+=1){let A=`${g},${y}`,p=d.get(A);p?p.push(x):d.set(A,[x])}};f&&b(u[0]);for(let x=1;x<u.length;x+=1){let g=u[x],y=f?m(g):u,A=f?y.length:x;if(f&&b(g),n[g.part].move===!1)continue;let p=[];for(let M=0;M<A;M+=1){let R=y[M];if(R.part===g.part||R.x0>=g.x1||g.x0>=R.x1||R.y0>=g.y1||g.y0>=R.y1)continue;let T=qr(g.q,R.q);if(!(T<yn)){if(g.side.tris||R.side.tris){T=0;for(let L of a(g))for(let k of a(R))T<5&&(T+=qr(L,k));if(T<yn)continue}p.push({d:R.d+R.off,step:T>4?.01:T>.5?.006:.003})}}if(!p.length)continue;p.sort((M,R)=>M.d-R.d);let h=g.d;for(let M of p)h>M.d-M.step*.99&&h<M.d+M.step*.99&&(h=M.d+M.step);if(g.off=h-g.d,g.off<=0)continue;let v=s.get(g.part);v?v.push({side:g.side,off:g.off}):s.set(g.part,[{side:g.side,off:g.off}])}}c=i}}return n.map((l,c)=>{let i=s.get(c);if(!i)return null;let u=new V;for(let{side:f,off:d}of i){let{n:m,d:b}=f,x=ys(l.geo,m),g=l.at&&Zr.copy(m).transformDirection(l.at).dot(re.copy(m).applyMatrix4(l.at).sub(fe.setFromMatrixPosition(l.at)))||1,y=d/Math.abs(g),A=b-x,p=new V;if(A<1e-5)p.makeTranslation(m.x*y,m.y*y,m.z*y);else{let h=y/A;p.set(1+h*m.x*m.x,h*m.x*m.y,h*m.x*m.z,-h*x*m.x,h*m.y*m.x,1+h*m.y*m.y,h*m.y*m.z,-h*x*m.y,h*m.z*m.x,h*m.z*m.y,1+h*m.z*m.z,-h*x*m.z,0,0,0,1)}u.premultiply(p)}return u})}function di(n){return ws(n.map(e=>({geo:e}))).forEach((e,t)=>{e&&(ut.delete(n[t]),n[t].getAttribute("position").applyMatrix4(e),n[t].boundingBox=null,n[t].boundingSphere=null)}),n}function mi(n,e){let t=1+e%3*.0035;return n.scale(Zr.set(t,t,t))}function hi(n,e){return n.elements[12]+=e%5*.002,n.elements[13]+=e%7*.0017,n.elements[14]+=e%6*.0018,n}export{vr as a,Us as b,Vs as c,Xs as d,js as e,$s as f,qs as g,Ys as h,Ts as i,fr as j,Os as k,oo as l,_s as m,Es as n,Ns as o,Ps as p,Ds as q,pr as r,Ar as s,Ct as t,Ot as u,ia as v,_t as w,Sr as x,bo as y,ca as z,ua as A,fa as B,da as C,ma as D,ha as E,pa as F,ga as G,yo as H,wo as I,ba as J,kr as K,Cr as L,Or as M,_r as N,Aa as O,Gt as P,Vo as Q,Pa as R,Da as S,Ia as T,Fa as U,Ba as V,za as W,Ga as X,Ka as Y,Wa as Z,$o as _,Ha as $,Ua as aa,qo as ba,Va as ca,Xa as da,ja as ea,$a as fa,qa as ga,ws as ha,As as ia,di as ja,mi as ka,hi as la,Kr as ma,$r as na,li as oa};
