import{d as Y,i as K,P as nt,c as Q,f as at,g as st,L as et,M as _,V as P,D as ct,aa as rt,ab as it,R as Z,h as lt,a1 as ft,a as ut}from"./three-BX-KpyCS.js";import{a as pt}from"./audio-8d5FJRgO.js";import{cp as dt}from"./App-_Uw9N0v7.js";const I={cream:"#FFF3DC",coral:"#FF8F84",butter:"#FFD966",butterDeep:"#F2B441",navy:"#3D4989",sky:"#CBEFFF",skyDeep:"#9AD3F5"},X=new P(0,1,0);function C(t,e,o,a,r=.45){for(let h=0;h<10;h+=1){const c=-Math.PI/2+h*Math.PI/5,m=h%2===0?a:a*r,b=e+Math.cos(c)*m,i=o+Math.sin(c)*m;h===0?t.moveTo(b,i):t.lineTo(b,i)}t.closePath()}function ht(t,e){const o=e/2;t.clearRect(0,0,e,e),t.beginPath(),t.arc(o,o,e*.485,0,Math.PI*2),t.fillStyle=I.cream,t.fill(),t.lineWidth=e*.018,t.strokeStyle=I.navy,t.stroke(),t.lineCap="butt",t.lineWidth=e*.185,t.strokeStyle=I.coral;for(let a=0;a<4;a+=1){const r=(a*90+14)*Math.PI/180;t.beginPath(),t.arc(o,o,e*.385,r,r+62*Math.PI/180),t.stroke()}t.lineWidth=e*.014,t.strokeStyle=I.butterDeep,t.beginPath(),t.arc(o,o,e*.283,0,Math.PI*2),t.stroke(),t.beginPath(),t.arc(o,o,e*.272,0,Math.PI*2),t.fillStyle=I.navy,t.fill(),t.lineWidth=e*.012,t.strokeStyle=I.cream,t.stroke(),t.beginPath(),t.arc(o-e*.035,o+e*.01,e*.155,0,Math.PI*2),t.fillStyle=I.butter,t.fill(),t.beginPath(),t.arc(o+e*.035,o-e*.022,e*.132,0,Math.PI*2),t.fillStyle=I.navy,t.fill(),t.fillStyle=I.butter,t.beginPath(),C(t,o+e*.115,o-e*.06,e*.058),t.fill(),t.fillStyle=I.cream,t.beginPath(),C(t,o+e*.135,o+e*.105,e*.034),t.fill(),t.fillStyle=I.sky,t.beginPath(),C(t,o-e*.09,o+e*.135,e*.026),t.fill()}function mt(t,e){const o=e/2;t.clearRect(0,0,e,e);const a={x:o+e*.08,y:o+e*.25},r=[[-.13,.02,.075],[-.03,-.03,.1],[.09,0,.08],[.16,.035,.055]];t.fillStyle=I.skyDeep;for(const[h,c,m]of r)t.beginPath(),t.arc(a.x+e*h,a.y+e*c,e*(m+.017),0,Math.PI*2),t.fill();t.fillRect(a.x-e*.148,a.y+e*.03,e*.33,e*.075),t.fillStyle="#FFFFFF";for(const[h,c,m]of r)t.beginPath(),t.arc(a.x+e*h,a.y+e*c,e*m,0,Math.PI*2),t.fill();t.fillRect(a.x-e*.14,a.y+e*.03,e*.314,e*.065),t.beginPath(),t.arc(o-e*.07,o-e*.02,e*.2,0,Math.PI*2),t.fillStyle=I.butterDeep,t.fill(),t.beginPath(),t.arc(o-e*.07,o-e*.02,e*.188,0,Math.PI*2),t.fillStyle=I.butter,t.fill(),t.globalCompositeOperation="destination-out",t.beginPath(),t.arc(o+e*.02,o-e*.07,e*.162,0,Math.PI*2),t.fill(),t.globalCompositeOperation="source-over",t.fillStyle=I.butter,t.beginPath(),C(t,o+e*.16,o-e*.24,e*.085),t.fill(),t.beginPath(),C(t,o+e*.1,o-e*.05,e*.05),t.fill(),t.fillStyle=I.coral,t.beginPath(),C(t,o-e*.25,o-e*.26,e*.045),t.fill(),t.fillStyle=I.skyDeep,t.beginPath(),C(t,o+e*.31,o-e*.02,e*.034),t.fill(),t.beginPath(),C(t,o-e*.32,o+e*.04,e*.028),t.fill()}function J(t,e){const o=document.createElement("canvas");o.width=e,o.height=e;const a=o.getContext("2d");a&&t(a,e);const r=new at(o);return r.colorSpace=st,r.magFilter=et,r.needsUpdate=!0,r}function xt(t,e){const[o,a,r]=e,h=(t[0]-a[0])*(o[1]-a[1])-(o[0]-a[0])*(t[1]-a[1]),c=(t[0]-r[0])*(a[1]-r[1])-(a[0]-r[0])*(t[1]-r[1]),m=(t[0]-o[0])*(r[1]-o[1])-(r[0]-o[0])*(t[1]-o[1]),b=h<0||c<0||m<0,i=h>0||c>0||m>0;return!(b&&i)}function L(t,e=56,o){if(!t.length)return null;let a=1/0,r=-1/0,h=1/0,c=-1/0;for(const s of t)for(const[p,u]of s)a=Math.min(a,p),r=Math.max(r,p),h=Math.min(h,u),c=Math.max(c,u);const m=Math.max(1e-6,r-a),b=Math.max(1e-6,c-h),i=Math.max(m,b)/e,d=Math.max(1,Math.ceil(m/i))+2,x=Math.max(1,Math.ceil(b/i))+2,B=d*x,w=1e9,f=new Float32Array(B),M=new Uint8Array(B);for(let s=1;s<x-1;s+=1)for(let p=1;p<d-1;p+=1){const u=[a+(p-.5)*i,h+(s-.5)*i];let v=!1;if(!(o&&o(u[0],u[1]))){for(const D of t)if(xt(u,D)){v=!0;break}}M[s*d+p]=v?1:0,f[s*d+p]=v?w:0}const n=1,l=Math.SQRT2;for(let s=0;s<x;s+=1)for(let p=0;p<d;p+=1){const u=s*d+p;if(!M[u])continue;let v=f[u];p>0&&(v=Math.min(v,f[u-1]+n)),s>0&&(v=Math.min(v,f[u-d]+n),p>0&&(v=Math.min(v,f[u-d-1]+l)),p<d-1&&(v=Math.min(v,f[u-d+1]+l))),f[u]=v}for(let s=x-1;s>=0;s-=1)for(let p=d-1;p>=0;p-=1){const u=s*d+p;if(!M[u])continue;let v=f[u];p<d-1&&(v=Math.min(v,f[u+1]+n)),s<x-1&&(v=Math.min(v,f[u+d]+n),p<d-1&&(v=Math.min(v,f[u+d+1]+l)),p>0&&(v=Math.min(v,f[u+d-1]+l))),f[u]=v}let y=-1,g=0,z=0;for(let s=0;s<x;s+=1)for(let p=0;p<d;p+=1){const u=f[s*d+p];u>y&&(y=u,g=p,z=s)}return y<=0?null:{u:a+(g-.5)*i,v:h+(z-.5)*i,r:Math.max(0,(y-.35)*i)}}function yt(t){t.updateMatrixWorld(!0);const e=new _().copy(t.matrixWorld).invert(),o=[],a=new P,r=new P,h=new P;return t.traverse(c=>{const m=c;if(!m.isMesh)return;const b=m.geometry,i=b?.attributes?.position;if(!i)return;const d=new _().multiplyMatrices(e,m.matrixWorld),x=b.index,B=x?x.count/3:i.count/3;for(let w=0;w<B;w+=1){const f=x?x.getX(w*3):w*3,M=x?x.getX(w*3+1):w*3+1,n=x?x.getX(w*3+2):w*3+2;o.push([a.fromBufferAttribute(i,f).applyMatrix4(d).clone(),r.fromBufferAttribute(i,M).applyMatrix4(d).clone(),h.fromBufferAttribute(i,n).applyMatrix4(d).clone()])}}),o}function ot(t,e,o,a,r,h,c,m,b){const i=m.x-c.x,d=m.y-c.y,x=m.z-c.z,B=b.x-c.x,w=b.y-c.y,f=b.z-c.z,M=r*f-h*w,n=h*B-a*f,l=a*w-r*B,y=i*M+d*n+x*l;if(y>-1e-9&&y<1e-9)return 1/0;const g=1/y,z=t-c.x,s=e-c.y,p=o-c.z,u=(z*M+s*n+p*l)*g;if(u<0||u>1)return 1/0;const v=s*x-p*d,D=p*i-z*x,k=z*d-s*i,F=(a*v+r*D+h*k)*g;if(F<0||u+F>1)return 1/0;const V=(B*v+w*D+f*k)*g;return V>1e-6?V:1/0}function vt(t,e,o,a){const r=X.clone().addScaledVector(e,-X.dot(e));r.lengthSq()<1e-6&&r.set(0,0,1),r.normalize();const h=new P().crossVectors(r,e).normalize(),c=3,m=[[0,0]];for(let i=0;i<8;i+=1){const d=i/8*Math.PI*2;m.push([Math.cos(d)*.9,Math.sin(d)*.9])}let b=0;for(const[i,d]of m){const x=new P().copy(t).addScaledVector(h,i*o).addScaledVector(r,d*o),B=x.x+e.x*c,w=x.y+e.y*c,f=x.z+e.z*c,M=-e.x,n=-e.y,l=-e.z;let y=1/0;for(const[g,z,s]of a){const p=ot(B,w,f,M,n,l,g,z,s);if(p<y&&(y=p,y<c-.03))break}y>c-.03&&(b+=1)}return b/m.length}function bt(t,e,o,a,r){t.updateMatrixWorld(!0);const h=new _().copy(t.matrixWorld).invert(),c=[],m=new P,b=new P,i=new P,d=new P,x=new P,B=new P;t.traverse(n=>{const l=n;if(!l.isMesh)return;for(let u=n;u;u=u.parent)if(o.has(u))return;const y=l.geometry,g=y?.attributes?.position;if(!g)return;const z=new _().multiplyMatrices(h,l.matrixWorld),s=y.index,p=s?s.count/3:g.count/3;for(let u=0;u<p;u+=1){const v=s?s.getX(u*3):u*3,D=s?s.getX(u*3+1):u*3+1,k=s?s.getX(u*3+2):u*3+2;m.fromBufferAttribute(g,v).applyMatrix4(z),b.fromBufferAttribute(g,D).applyMatrix4(z),i.fromBufferAttribute(g,k).applyMatrix4(z),d.subVectors(b,m),x.subVectors(i,m),B.crossVectors(d,x);const F=B.length();if(!(F>1e-6)||(B.multiplyScalar(1/F),B.x*e<.7))continue;const V=F/2,O=B.dot(m);let A=null;for(const N of c)if(N.n.dot(B)>.999&&Math.abs(N.d-O)<.02){A=N;break}A||(A={n:B.clone(),d:O,origin:new P,area:0,pts:[]},c.push(A)),A.area+=V,A.pts.push([m.clone(),b.clone(),i.clone()])}});const w=[];for(const n of c){if(n.area<=.035)continue;const l=X.clone().addScaledVector(n.n,-X.dot(n.n));l.lengthSq()<1e-6&&l.set(0,0,1),l.normalize();const y=new P().crossVectors(l,n.n).normalize();let g=0;for(const[u,v,D]of n.pts)n.origin.add(u).add(v).add(D),g+=3;n.origin.multiplyScalar(1/Math.max(1,g));const z=u=>{const v=u.x-n.origin.x,D=u.y-n.origin.y,k=u.z-n.origin.z;return[v*y.x+D*y.y+k*y.z,v*l.x+D*l.y+k*l.z]},s=n.pts.map(([u,v,D])=>[z(u),z(v),z(D)]),p=L(s);!p||p.r<.07||w.push({n:n.n,origin:n.origin,right:y,up:l,tris:s,r0:p.r,u0:p.u,v0:p.v,area:n.area})}w.sort((n,l)=>l.r0-n.r0);const f=3;let M=null;for(const n of w.slice(0,5)){const l=new P,y=[],g=n.r0*1.05;for(const[D,k,F]of a){let V=!1,O=1/0,A=-1/0,N=1/0,U=-1/0;for(const W of[D,k,F]){(W.x-n.origin.x)*n.n.x+(W.y-n.origin.y)*n.n.y+(W.z-n.origin.z)*n.n.z>.03&&(V=!0);const H=W.x-n.origin.x,S=W.y-n.origin.y,G=W.z-n.origin.z,$=H*n.right.x+S*n.right.y+G*n.right.z,q=H*n.up.x+S*n.up.y+G*n.up.z;$<O&&(O=$),$>A&&(A=$),q<N&&(N=q),q>U&&(U=q)}V&&(A<n.u0-g||O>n.u0+g||U<n.v0-g||N>n.v0+g||y.push([D,k,F]))}const z=y.length?(D,k)=>{l.copy(n.origin).addScaledVector(n.right,D).addScaledVector(n.up,k);const F=l.x+n.n.x*f,V=l.y+n.n.y*f,O=l.z+n.n.z*f;for(const[A,N,U]of y)if(ot(F,V,O,-n.n.x,-n.n.y,-n.n.z,A,N,U)<f-.035)return!0;return!1}:void 0,s=z?L(n.tris,56,z):{u:n.u0,v:n.v0,r:n.r0};if(!s||s.r<.07)continue;const p=n.origin.clone().addScaledVector(n.right,s.u).addScaledVector(n.up,s.v);if(p.y-s.r*.82<r)continue;const u=Math.abs(n.n.y)<.05&&Math.abs(n.n.z)<.05?1.06:1,v=s.r*u;(!M||v>M.score)&&(M={center:p,n:n.n.clone(),r:s.r,score:v})}return M?{center:M.center,n:M.n,r:M.r}:null}function Mt(t,e,o,a){const r=e,h=r?.geometry,c=h?.attributes?.position;if(!h||!c)return null;t.updateMatrixWorld(!0);const m=new _().copy(t.matrixWorld).invert(),b=new _().multiplyMatrices(m,r.matrixWorld),i=h.index,d=i?i.count/3:c.count/3,x=new P,B=new P,w=new P,f=new P,M=new P,n=new P,l=[];let y=o>0?-1/0:1/0;for(let p=0;p<d;p+=1){const u=i?i.getX(p*3):p*3,v=i?i.getX(p*3+1):p*3+1,D=i?i.getX(p*3+2):p*3+2;x.fromBufferAttribute(c,u).applyMatrix4(b),B.fromBufferAttribute(c,v).applyMatrix4(b),w.fromBufferAttribute(c,D).applyMatrix4(b),f.subVectors(B,x),M.subVectors(w,x),n.crossVectors(f,M);const k=n.length();if(k>1e-7&&(n.multiplyScalar(1/k),!(n.x*o<.7))){for(const F of[x,B,w])F.x*o>y*o&&(y=F.x);l.push([[x.z,x.y],[B.z,B.y],[w.z,w.y]])}}if(l.length<1||!Number.isFinite(y))return null;const g=L(l);if(!g)return null;const z=new P(y,g.v,g.u),s=new P(o,0,0);return vt(z,s,g.r,a)<.6?null:{center:z,n:s,r:g.r}}function tt(t,e,o){const a=X.clone().addScaledVector(o,-X.dot(o));a.lengthSq()<1e-6&&a.set(0,0,1),a.normalize();const r=new P().crossVectors(a,o).normalize(),h=new _().makeBasis(r,a,o);t.position.copy(e),t.quaternion.setFromRotationMatrix(h)}function Nt(t,e){const o=J(ht,256);e.tex(o);const a=J(mt,512);e.tex(a);const r=new Y({map:o,transparent:!0,depthWrite:!1,side:K,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});r.forceSinglePass=!0,t(r),e.mat(r);const h=new Y({map:a,transparent:!0,depthWrite:!1,side:K,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});h.forceSinglePass=!0,t(h),e.mat(h);const c=new nt(1,1);e.geo(c);const m=[];return{dress:(b,i,d=0)=>{b.updateMatrixWorld(!0);const x=new Set;let B=null;b.traverse(f=>{f.name==="paddles"&&x.add(f),f.name==="sail"&&(x.add(f),B=f)});const w=yt(b);for(const f of[1,-1]){const M=bt(b,f,x,w,d);if(M&&M.r>.07){const n=Math.min(M.r*1.86,1.5),l=new Q(c,r);tt(l,M.center,M.n),l.position.addScaledVector(M.n,.022),l.scale.set(n,n,1),l.name=`boat-livery-badge:${i}:${f>0?"p":"s"}`,l.userData.livery={kind:"badge",diameter:n,side:f},l.renderOrder=2,b.add(l),m.push({kind:"badge",side:f,diameter:Number(n.toFixed(3)),id:i,at:[l.position.x,l.position.y,l.position.z].map(y=>Number(y.toFixed(2)))})}if(B){const n=Mt(b,B,f,w);if(n&&n.r>.06){const l=n.r*1.8,y=new Q(c,h);tt(y,n.center.clone().addScaledVector(n.n,.018),n.n),y.scale.set(l,l,1),y.name=`boat-livery-sail:${i}:${f>0?"p":"s"}`,y.userData.livery={kind:"sail",diameter:l,side:f},y.renderOrder=2,b.add(y),m.push({kind:"sail",side:f,diameter:Number(l.toFixed(3)),id:i,at:[y.position.x,y.position.y,y.position.z].map(g=>Number(g.toFixed(2)))})}}}},placed:()=>m.slice()}}const T={paint:0,wood:1,sail:2,container:3,buoy:4,glass:5,metal:6,trim:7,grain:8},gt=["paint","wood","sail","container","buoy","glass","metal","trim","grain"];function j(t,e,o){let a=Math.imul(t|0,374761393)^Math.imul(e|0,668265263)^Math.imul(o|0,1442695041);return a=Math.imul(a^a>>>13,1274126177),a^=a>>>16,(a>>>0)/4294967295}function R(t,e,o,a,r){const h=t*o,c=e*a,m=Math.floor(h),b=Math.floor(c),i=h-m,d=c-b,x=i*i*(3-2*i),B=d*d*(3-2*d),w=(m%o+o)%o,f=(w+1)%o,M=(b%a+a)%a,n=(M+1)%a,l=j(w,M,r),y=j(f,M,r),g=j(w,n,r),z=j(f,n,r);return(l*(1-x)+y*x)*(1-B)+(g*(1-x)+z*x)*B}const E=t=>t<0?0:t>1?1:t;function wt(){const e=new Uint8Array(new ArrayBuffer(262144));for(let o=0;o<256;o+=1){const a=o/256;for(let r=0;r<256;r+=1){const h=r/256,c=E((.58*R(h,a,2,88,11)+.3*R(h,a,5,176,23)+.22*R(h,a,1,22,5)-.34)/.62),m=E(.5+(.55*R(h,a,64,64,31)+.45*R(h,a,128,128,41)-.5)*1.6),b=h*64,i=a*64,d=Math.floor(b),x=Math.floor(i),B=b-d,w=i-x,f=(d+x&1)===0,M=Math.sin(f?Math.PI*B:Math.PI*w),n=f?j(d,4096,7):j(4096,x,7),l=E(.34+.42*M+.16*(n-.5)+(R(h,a,128,128,61)-.5)*.08),y=E((.55*R(h,a,6,6,51)+.3*R(h,a,12,12,53)+.15*R(h,a,24,24,55)-.24)/.52),g=(o*256+r)*4;e[g]=Math.round(c*255),e[g+1]=Math.round(m*255),e[g+2]=Math.round(l*255),e[g+3]=Math.round(y*255)}}return e}function Bt(){const t=new ct(wt(),256,256,rt,it);return t.name="boat-surface-detail",t.wrapS=Z,t.wrapT=Z,t.magFilter=et,t.minFilter=lt,t.generateMipmaps=!0,t.colorSpace=ft,t.needsUpdate=!0,t}function zt(t,e){const o=Math.min(7,Math.max(0,Math.floor(t*8)));return{band:e>=.75?"B":e>=.5?"A":"M",col:o}}function Pt(t,e,o,a){return e==="sail"?o==="B"&&a===5?T.sail:T.metal:/^cargo-[abc]$/.test(e)||t==="cargo-container-a"?o==="B"&&a===4?T.trim:T.container:t==="boat-row-small"||t==="ramp"||t==="ramp-wide"?T.wood:t==="cargo-pile-a"?T.grain:t==="buoy"||t==="buoy-flag"?T.buoy:o==="B"&&a===0?T.glass:o==="B"&&a===6||o==="A"&&a===0?T.wood:T.paint}const Dt=`attribute vec4 aBoat;
varying vec4 vBoat;
varying vec3 vBoatN;
`,It=`  vBoat = aBoat;
  vBoatN = normal;
`,kt=`uniform sampler2D uBoatTex;
varying vec4 vBoat;
varying vec3 vBoatN;

float boatHash(float n) {
  return fract(sin(n * 127.1 + 311.7) * 43758.5453123);
}

void boatSurfaceDetail(inout vec3 c) {
  vec3 bp = vBoat.xyz;                        // 모델 안쪽 좌표(m) · y 는 물높이 기준 높이
  float cls = floor(vBoat.w + 0.5);           // 재질 번호
  vec3 bn = normalize(vBoatN);
  vec3 an = abs(bn);
  // 면의 주축(가장 넓게 보이는 쪽)에 맞춰 두 축을 골라요: along = 판자·골판이 뻗는 방향, across = 결을 가로지르는 방향
  float along;
  float across;
  if (an.y >= an.x && an.y >= an.z) { along = bp.z; across = bp.x; }
  else if (an.x >= an.z) { along = bp.z; across = bp.y; }
  else { along = bp.x; across = bp.y; }
  float h = bp.y;                             // 물높이 기준 높이(m): 뜨는 배·부표는 0 = 수면, 항구 화물·부두는 +50
  float side = step(an.y, 0.72);              // 옆면(선체·벽) 판정

  if (cls < 0.5) {
    // 0 도장면: 페인트 알갱이 + 판넬 이음선·리벳 + 물자국·흘수선 물때
    vec4 d = texture2D(uBoatTex, vec2(along, across) / 0.72);
    float tone = (1.0 + (d.g - 0.5) * 0.13) * (0.95 + d.a * 0.10);
    float rowI = floor((h - 0.26) / 0.52 + 0.5);
    float dy = abs(h - (0.26 + rowI * 0.52));
    float seam = (1.0 - smoothstep(0.006, 0.020, dy)) * side;
    float vcell = 1.18;
    float vshift = boatHash(rowI * 3.7 + 1.3) * vcell;
    float vx = abs(fract((along + vshift) / vcell) - 0.5) * vcell;
    float vseam = (1.0 - smoothstep(0.005, 0.016, vx)) * side * 0.85;
    float rx = (fract(along / 0.15) - 0.5) * 0.15;
    float rivet = (1.0 - smoothstep(0.006, 0.014, length(vec2(rx, dy)))) * side;
    tone *= 1.0 - max(seam, vseam) * 0.22;
    tone *= 1.0 + rivet * 0.18;
    tone *= 1.0 + (1.0 - smoothstep(0.020, 0.045, dy)) * side * 0.04;
    vec4 ds = texture2D(uBoatTex, vec2(across / 0.85, along / 2.4) + vec2(0.37, 0.11));
    float wl = (1.0 - smoothstep(0.0, 0.30, h + (d.a - 0.5) * 0.14)) * step(-0.4, h);
    float scum = 1.0 - smoothstep(0.0, 0.035, abs(h - 0.012));
    float drip = smoothstep(0.60, 0.92, ds.r) * smoothstep(0.02, 0.16, h) * (1.0 - smoothstep(0.45, 1.5, h));
    c *= tone;
    c = mix(c, c * vec3(0.58, 0.72, 0.64), wl * 0.50);
    c = mix(c, c * vec3(0.55, 0.70, 0.62), drip * 0.30);
    c *= 1.0 - scum * 0.20;
    c *= 1.0 - step(h, 0.0) * 0.12;
  } else if (cls < 1.5) {
    // 1 목재: 나뭇결 + 판자 이음선·맞댄 자리·옹이 + 흘수선 물때
    float pw = 0.135;
    float px = across / pw;
    float pIdx = floor(px);
    float pf = fract(px);
    float seamD = min(pf, 1.0 - pf) * pw;
    float seam = 1.0 - smoothstep(0.004, 0.014, seamD);
    float plen = 1.15;
    float shift = boatHash(pIdx * 7.31 + 2.9) * plen;
    float bz = fract((along + shift) / plen);
    float jointD = min(bz, 1.0 - bz) * plen;
    float joint = 1.0 - smoothstep(0.004, 0.012, jointD);
    float ptone = 0.93 + 0.14 * boatHash(pIdx * 3.17 + 5.1);
    vec2 wuv = vec2((along + shift + boatHash(pIdx * 1.77) * 0.53) / 1.45, across / 1.45 + boatHash(pIdx * 2.3) * 0.31);
    vec4 d = texture2D(uBoatTex, wuv);
    float g = d.r * 2.0 - 1.0;
    vec3 tone = vec3(ptone) * (1.0 + g * vec3(0.090, 0.125, 0.180));
    tone *= 0.95 + d.g * 0.08;
    float knotOn = step(0.58, boatHash(pIdx * 5.3 + 1.9));
    float kdist = length(vec2((bz - 0.5) * plen, (pf - 0.5) * pw * 1.7));
    float knot = knotOn * (1.0 - smoothstep(0.012, 0.030, kdist));
    tone *= 1.0 - knot * (0.30 + 0.12 * sin(kdist * 520.0));
    tone *= 1.0 - max(seam, joint * 0.85) * 0.34;
    tone *= 1.0 + (1.0 - smoothstep(0.014, 0.032, seamD)) * 0.06;
    c *= tone;
    float wl = (1.0 - smoothstep(0.0, 0.34, h + (d.a - 0.5) * 0.12)) * step(-0.4, h);
    float scum = 1.0 - smoothstep(0.0, 0.030, abs(h - 0.012));
    c = mix(c, c * vec3(0.56, 0.68, 0.60), wl * 0.50);
    c *= 1.0 - scum * 0.18;
    c *= 1.0 - step(h, 0.0) * 0.12;
  } else if (cls < 2.5) {
    // 2 돛(캔버스): 직조 + 가로 패널 절개선·스티치 + 은은한 주름
    vec4 d = texture2D(uBoatTex, vec2(along, across) / 0.72);
    float tone = (0.90 + d.b * 0.20) * (0.96 + d.g * 0.08);
    float panD = abs(fract((h - 0.23) / 0.46 + 0.5) - 0.5) * 0.46;
    float pseam = 1.0 - smoothstep(0.004, 0.011, panD);
    float st = 1.0 - smoothstep(0.0025, 0.006, abs(panD - 0.020));
    float stitch = st * step(0.42, fract(along / 0.040));
    tone *= 1.0 - pseam * 0.20;
    tone *= 1.0 - stitch * 0.16;
    tone *= 1.0 + (1.0 - smoothstep(0.012, 0.030, panD)) * 0.04;
    float fold = sin(along * 5.2 + h * 1.15 + 0.7) * 0.5 + 0.5;
    float fold2 = sin(along * 11.0 - h * 2.1) * 0.5 + 0.5;
    tone *= 0.955 + 0.060 * fold + 0.025 * fold2;
    c *= tone;
    float low = (1.0 - smoothstep(1.3, 3.2, h)) * (0.45 + 0.55 * d.a);
    c = mix(c, c * vec3(0.90, 0.87, 0.81), low * 0.35);
  } else if (cls < 3.5) {
    // 3 화물 컨테이너: 수직 골판 리브 + 긁힘 + 때
    float rib = sin(along / 0.145 * 6.2831853);
    float groove = smoothstep(0.35, 1.0, -rib);
    vec4 d = texture2D(uBoatTex, vec2(along, across) / 1.1);
    vec4 ds = texture2D(uBoatTex, vec2(across / 0.5, along / 2.2) + vec2(0.13, 0.41));
    float tone = (1.0 + rib * 0.105 * side) * (1.0 - groove * 0.12 * side);
    tone *= 0.95 + d.g * 0.07 + d.a * 0.05;
    tone *= 1.0 + smoothstep(0.72, 0.95, ds.r) * 0.10;
    c *= tone;
  } else if (cls < 4.5) {
    // 4 부표: 칠 벗겨짐(속 금속) + 녹물 자국 + 물때
    vec4 d = texture2D(uBoatTex, vec2(along, across) / 0.55);
    float tone = (1.0 + (d.g - 0.5) * 0.12) * (0.95 + d.a * 0.10);
    float chipN = d.a * 0.72 + d.g * 0.28;
    float wl = (1.0 - smoothstep(0.0, 0.34, h + (d.a - 0.5) * 0.15)) * step(-0.4, h);
    float chip = smoothstep(0.70, 0.72, chipN);
    float chip2 = smoothstep(0.64, 0.66, chipN + wl * 0.10);
    float chipAll = max(chip, chip2 * step(0.001, wl));
    c = mix(c, vec3(0.40, 0.36, 0.32) * (0.8 + 0.4 * d.g), chipAll * 0.66);
    c *= tone;
    vec4 ds = texture2D(uBoatTex, vec2(across / 0.8, along / 2.0) + vec2(0.3, 0.07));
    float rust = smoothstep(0.78, 0.95, ds.r) * smoothstep(0.0, 0.15, h);
    c = mix(c, c * vec3(0.72, 0.48, 0.30), rust * 0.35);
    c = mix(c, c * vec3(0.58, 0.72, 0.64), wl * 0.50);
    float scum = 1.0 - smoothstep(0.0, 0.035, abs(h - 0.012));
    c *= 1.0 - scum * 0.20;
    c *= 1.0 - step(h, 0.0) * 0.12;
  } else if (cls < 5.5) {
    // 5 창유리: 매끈 + 은은한 대각선 반사 띠
    float sheen = smoothstep(0.55, 1.0, sin((along * 0.9 + across * 1.4) * 5.5 + 0.8) * 0.5 + 0.5);
    c = mix(c, vec3(0.86, 0.90, 0.96), 0.05 + sheen * 0.10);
    c *= 0.98 + 0.04 * smoothstep(0.4, 1.0, an.y);
  } else if (cls < 6.5) {
    // 6 돛대·활대(브러시드 금속): 세로로 누운 결 + 약한 하늘빛 반사
    vec4 d = texture2D(uBoatTex, vec2(across, along) / 0.5);
    float tone = (1.0 + (d.r * 2.0 - 1.0) * 0.045) * (0.97 + d.g * 0.06);
    c *= tone;
    c = mix(c, vec3(0.62, 0.72, 0.84), 0.035 + 0.045 * smoothstep(-0.2, 1.0, bn.y));
  } else if (cls < 7.5) {
    // 7 컨테이너 프레임(매끈한 도장 금속): 알갱이 + 얼룩 + 긁힘
    vec4 d = texture2D(uBoatTex, vec2(along, across) / 0.6);
    vec4 ds = texture2D(uBoatTex, vec2(across / 0.5, along / 2.4) + vec2(0.21, 0.03));
    float tone = (1.0 + (d.g - 0.5) * 0.10) * (0.95 + d.a * 0.10);
    tone *= 1.0 + smoothstep(0.75, 0.96, ds.r) * 0.10;
    c *= tone;
  } else {
    // 8 알갱이 더미(화물): 고운 입자 + 덩어리 음영
    vec4 d = texture2D(uBoatTex, vec2(along, across) / 0.36);
    vec4 d2 = texture2D(uBoatTex, vec2(along, across) / 1.3 + 0.19);
    float tone = 0.84 + (d.g * 0.55 + d.r * 0.45) * 0.30;
    tone *= 0.90 + d2.a * 0.18;
    c *= tone;
  }
}
`;function Rt(t){const e=Bt();t.tex(e);const o={value:e};let a=[];return{extend:(c,m)=>{m&&m(c);const b=c.onBeforeCompile;c.onBeforeCompile=(d,x)=>{b.call(c,d,x),d.uniforms.uBoatTex=o,d.vertexShader=d.vertexShader.replace("void main() {",`${Dt}void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
${It}`),d.fragmentShader=d.fragmentShader.replace("void main() {",`${kt}
void main() {`).replace("#include <map_fragment>",`#include <map_fragment>
  boatSurfaceDetail(diffuseColor.rgb);`)};const i=m?"harbor-shade-v2+boat-surface-v1":"boat-surface-v1";c.customProgramCacheKey=()=>i,c.needsUpdate=!0},dress:(c,m)=>{const b=(m.url.split("/").pop()??"").replace(/\.glb$/i,""),i=c.scale.y,x=m.kind==="boat"||m.kind==="buoy"?-(m.sink??.2):50,B=c.position.y,w=new Map;c.traverse(f=>{const M=f;if(!M.isMesh)return;const n=M.geometry,l=n?.attributes?.position,y=n?.attributes?.uv;if(!l||!y)return;const g=l.count,z=new Float32Array(g*4);for(let s=0;s<g;s+=1){const{band:p,col:u}=zt(y.getX(s),y.getY(s)),v=Pt(b,M.name,p,u);z[s*4]=l.getX(s)*i,z[s*4+1]=l.getY(s)*i+B+x,z[s*4+2]=l.getZ(s)*i,z[s*4+3]=v,w.set(v,(w.get(v)??0)+1)}n.setAttribute("aBoat",new ut(z,4))}),a=[...w.entries()].sort((f,M)=>f[0]-M[0]).map(([f,M])=>({cls:gt[f]??String(f),verts:M}))},stats:()=>a.slice()}}const Ft="boat-race-1";function Ot(t,e,o=3){const a=dt("boat",t,e,void 0,o),r=pt(Ft);return{...a,stamp:r}}export{Rt as a,Ot as b,Nt as c};
