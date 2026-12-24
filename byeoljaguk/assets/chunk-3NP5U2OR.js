import{ab as ft}from"./chunk-4KI5N4GQ.js";import{Da as lt,I as at,J as st,Na as ut,V as D,Y as j,ba as Y,c as E,ca as ct,fa as K,ma as it,n as H,t as $,v as ot,x as nt,z as rt}from"./chunk-3F46FP74.js";import{p as et}from"./chunk-6JIV4DHS.js";import{c as S}from"./chunk-OVH7SH3I.js";S();var ht="boat-race-1";function Rt(t,e,o=3){let r=ft("boat",t,e,void 0,o),c=et(ht);return{...r,stamp:c}}S();var I={cream:"#FFF3DC",coral:"#FF8F84",butter:"#FFD966",butterDeep:"#F2B441",navy:"#3D4989",sky:"#CBEFFF",skyDeep:"#9AD3F5"},_=new D(0,1,0);function N(t,e,o,r,c=.45){for(let d=0;d<10;d+=1){let s=-Math.PI/2+d*Math.PI/5,b=d%2===0?r:r*c,v=e+Math.cos(s)*b,i=o+Math.sin(s)*b;d===0?t.moveTo(v,i):t.lineTo(v,i)}t.closePath()}function xt(t,e){let o=e/2;t.clearRect(0,0,e,e),t.beginPath(),t.arc(o,o,e*.485,0,Math.PI*2),t.fillStyle=I.cream,t.fill(),t.lineWidth=e*.018,t.strokeStyle=I.navy,t.stroke(),t.lineCap="butt",t.lineWidth=e*.185,t.strokeStyle=I.coral;for(let r=0;r<4;r+=1){let c=(r*90+14)*Math.PI/180;t.beginPath(),t.arc(o,o,e*.385,c,c+62*Math.PI/180),t.stroke()}t.lineWidth=e*.014,t.strokeStyle=I.butterDeep,t.beginPath(),t.arc(o,o,e*.283,0,Math.PI*2),t.stroke(),t.beginPath(),t.arc(o,o,e*.272,0,Math.PI*2),t.fillStyle=I.navy,t.fill(),t.lineWidth=e*.012,t.strokeStyle=I.cream,t.stroke(),t.beginPath(),t.arc(o-e*.035,o+e*.01,e*.155,0,Math.PI*2),t.fillStyle=I.butter,t.fill(),t.beginPath(),t.arc(o+e*.035,o-e*.022,e*.132,0,Math.PI*2),t.fillStyle=I.navy,t.fill(),t.fillStyle=I.butter,t.beginPath(),N(t,o+e*.115,o-e*.06,e*.058),t.fill(),t.fillStyle=I.cream,t.beginPath(),N(t,o+e*.135,o+e*.105,e*.034),t.fill(),t.fillStyle=I.sky,t.beginPath(),N(t,o-e*.09,o+e*.135,e*.026),t.fill()}function yt(t,e){let o=e/2;t.clearRect(0,0,e,e);let r={x:o+e*.08,y:o+e*.25},c=[[-.13,.02,.075],[-.03,-.03,.1],[.09,0,.08],[.16,.035,.055]];t.fillStyle=I.skyDeep;for(let[d,s,b]of c)t.beginPath(),t.arc(r.x+e*d,r.y+e*s,e*(b+.017),0,Math.PI*2),t.fill();t.fillRect(r.x-e*.148,r.y+e*.03,e*.33,e*.075),t.fillStyle="#FFFFFF";for(let[d,s,b]of c)t.beginPath(),t.arc(r.x+e*d,r.y+e*s,e*b,0,Math.PI*2),t.fill();t.fillRect(r.x-e*.14,r.y+e*.03,e*.314,e*.065),t.beginPath(),t.arc(o-e*.07,o-e*.02,e*.2,0,Math.PI*2),t.fillStyle=I.butterDeep,t.fill(),t.beginPath(),t.arc(o-e*.07,o-e*.02,e*.188,0,Math.PI*2),t.fillStyle=I.butter,t.fill(),t.globalCompositeOperation="destination-out",t.beginPath(),t.arc(o+e*.02,o-e*.07,e*.162,0,Math.PI*2),t.fill(),t.globalCompositeOperation="source-over",t.fillStyle=I.butter,t.beginPath(),N(t,o+e*.16,o-e*.24,e*.085),t.fill(),t.beginPath(),N(t,o+e*.1,o-e*.05,e*.05),t.fill(),t.fillStyle=I.coral,t.beginPath(),N(t,o-e*.25,o-e*.26,e*.045),t.fill(),t.fillStyle=I.skyDeep,t.beginPath(),N(t,o+e*.31,o-e*.02,e*.034),t.fill(),t.beginPath(),N(t,o-e*.32,o+e*.04,e*.028),t.fill()}function pt(t,e){let o=document.createElement("canvas");o.width=e,o.height=e;let r=o.getContext("2d");r&&t(r,e);let c=new ut(o);return c.colorSpace=st,c.magFilter=$,c.needsUpdate=!0,c}function vt(t,e){let[o,r,c]=e,d=(t[0]-r[0])*(o[1]-r[1])-(o[0]-r[0])*(t[1]-r[1]),s=(t[0]-c[0])*(r[1]-c[1])-(r[0]-c[0])*(t[1]-c[1]),b=(t[0]-o[0])*(c[1]-o[1])-(c[0]-o[0])*(t[1]-o[1]),v=d<0||s<0||b<0,i=d>0||s>0||b>0;return!(v&&i)}function Q(t,e=56,o){if(!t.length)return null;let r=1/0,c=-1/0,d=1/0,s=-1/0;for(let a of t)for(let[m,f]of a)r=Math.min(r,m),c=Math.max(c,m),d=Math.min(d,f),s=Math.max(s,f);let b=Math.max(1e-6,c-r),v=Math.max(1e-6,s-d),i=Math.max(b,v)/e,p=Math.max(1,Math.ceil(b/i))+2,h=Math.max(1,Math.ceil(v/i))+2,B=p*h,w=1e9,u=new Float32Array(B),M=new Uint8Array(B);for(let a=1;a<h-1;a+=1)for(let m=1;m<p-1;m+=1){let f=[r+(m-.5)*i,d+(a-.5)*i],y=!1;if(!(o&&o(f[0],f[1]))){for(let z of t)if(vt(f,z)){y=!0;break}}M[a*p+m]=y?1:0,u[a*p+m]=y?w:0}let n=1,l=Math.SQRT2;for(let a=0;a<h;a+=1)for(let m=0;m<p;m+=1){let f=a*p+m;if(!M[f])continue;let y=u[f];m>0&&(y=Math.min(y,u[f-1]+n)),a>0&&(y=Math.min(y,u[f-p]+n),m>0&&(y=Math.min(y,u[f-p-1]+l)),m<p-1&&(y=Math.min(y,u[f-p+1]+l))),u[f]=y}for(let a=h-1;a>=0;a-=1)for(let m=p-1;m>=0;m-=1){let f=a*p+m;if(!M[f])continue;let y=u[f];m<p-1&&(y=Math.min(y,u[f+1]+n)),a<h-1&&(y=Math.min(y,u[f+p]+n),m<p-1&&(y=Math.min(y,u[f+p+1]+l)),m>0&&(y=Math.min(y,u[f+p-1]+l))),u[f]=y}let x=-1,g=0,V=0;for(let a=0;a<h;a+=1)for(let m=0;m<p;m+=1){let f=u[a*p+m];f>x&&(x=f,g=m,V=a)}return x<=0?null:{u:r+(g-.5)*i,v:d+(V-.5)*i,r:Math.max(0,(x-.35)*i)}}function Mt(t){t.updateMatrixWorld(!0);let e=new j().copy(t.matrixWorld).invert(),o=[],r=new D,c=new D,d=new D;return t.traverse(s=>{let b=s;if(!b.isMesh)return;let v=b.geometry,i=v?.attributes?.position;if(!i)return;let p=new j().multiplyMatrices(e,b.matrixWorld),h=v.index,B=h?h.count/3:i.count/3;for(let w=0;w<B;w+=1){let u=h?h.getX(w*3):w*3,M=h?h.getX(w*3+1):w*3+1,n=h?h.getX(w*3+2):w*3+2;o.push([r.fromBufferAttribute(i,u).applyMatrix4(p).clone(),c.fromBufferAttribute(i,M).applyMatrix4(p).clone(),d.fromBufferAttribute(i,n).applyMatrix4(p).clone()])}}),o}function bt(t,e,o,r,c,d,s,b,v){let i=b.x-s.x,p=b.y-s.y,h=b.z-s.z,B=v.x-s.x,w=v.y-s.y,u=v.z-s.z,M=c*u-d*w,n=d*B-r*u,l=r*w-c*B,x=i*M+p*n+h*l;if(x>-1e-9&&x<1e-9)return 1/0;let g=1/x,V=t-s.x,a=e-s.y,m=o-s.z,f=(V*M+a*n+m*l)*g;if(f<0||f>1)return 1/0;let y=a*h-m*p,z=m*i-V*h,P=V*p-a*i,T=(r*y+c*z+d*P)*g;if(T<0||f+T>1)return 1/0;let A=(B*y+w*z+u*P)*g;return A>1e-6?A:1/0}function gt(t,e,o,r){let c=_.clone().addScaledVector(e,-_.dot(e));c.lengthSq()<1e-6&&c.set(0,0,1),c.normalize();let d=new D().crossVectors(c,e).normalize(),s=3,b=[[0,0]];for(let i=0;i<8;i+=1){let p=i/8*Math.PI*2;b.push([Math.cos(p)*.9,Math.sin(p)*.9])}let v=0;for(let[i,p]of b){let h=new D().copy(t).addScaledVector(d,i*o).addScaledVector(c,p*o),B=h.x+e.x*s,w=h.y+e.y*s,u=h.z+e.z*s,M=-e.x,n=-e.y,l=-e.z,x=1/0;for(let[g,V,a]of r){let m=bt(B,w,u,M,n,l,g,V,a);if(m<x&&(x=m,x<s-.03))break}x>s-.03&&(v+=1)}return v/b.length}function wt(t,e,o,r,c){t.updateMatrixWorld(!0);let d=new j().copy(t.matrixWorld).invert(),s=[],b=new D,v=new D,i=new D,p=new D,h=new D,B=new D;t.traverse(n=>{let l=n;if(!l.isMesh)return;for(let f=n;f;f=f.parent)if(o.has(f))return;let x=l.geometry,g=x?.attributes?.position;if(!g)return;let V=new j().multiplyMatrices(d,l.matrixWorld),a=x.index,m=a?a.count/3:g.count/3;for(let f=0;f<m;f+=1){let y=a?a.getX(f*3):f*3,z=a?a.getX(f*3+1):f*3+1,P=a?a.getX(f*3+2):f*3+2;b.fromBufferAttribute(g,y).applyMatrix4(V),v.fromBufferAttribute(g,z).applyMatrix4(V),i.fromBufferAttribute(g,P).applyMatrix4(V),p.subVectors(v,b),h.subVectors(i,b),B.crossVectors(p,h);let T=B.length();if(!(T>1e-6)||(B.multiplyScalar(1/T),B.x*e<.7))continue;let A=T/2,C=B.dot(b),F=null;for(let O of s)if(O.n.dot(B)>.999&&Math.abs(O.d-C)<.02){F=O;break}F||(F={n:B.clone(),d:C,origin:new D,area:0,pts:[]},s.push(F)),F.area+=A,F.pts.push([b.clone(),v.clone(),i.clone()])}});let w=[];for(let n of s){if(n.area<=.035)continue;let l=_.clone().addScaledVector(n.n,-_.dot(n.n));l.lengthSq()<1e-6&&l.set(0,0,1),l.normalize();let x=new D().crossVectors(l,n.n).normalize(),g=0;for(let[f,y,z]of n.pts)n.origin.add(f).add(y).add(z),g+=3;n.origin.multiplyScalar(1/Math.max(1,g));let V=f=>{let y=f.x-n.origin.x,z=f.y-n.origin.y,P=f.z-n.origin.z;return[y*x.x+z*x.y+P*x.z,y*l.x+z*l.y+P*l.z]},a=n.pts.map(([f,y,z])=>[V(f),V(y),V(z)]),m=Q(a);!m||m.r<.07||w.push({n:n.n,origin:n.origin,right:x,up:l,tris:a,r0:m.r,u0:m.u,v0:m.v,area:n.area})}w.sort((n,l)=>l.r0-n.r0);let u=3,M=null;for(let n of w.slice(0,5)){let l=new D,x=[],g=n.r0*1.05;for(let[z,P,T]of r){let A=!1,C=1/0,F=-1/0,O=1/0,U=-1/0;for(let W of[z,P,T]){(W.x-n.origin.x)*n.n.x+(W.y-n.origin.y)*n.n.y+(W.z-n.origin.z)*n.n.z>.03&&(A=!0);let Z=W.x-n.origin.x,J=W.y-n.origin.y,tt=W.z-n.origin.z,X=Z*n.right.x+J*n.right.y+tt*n.right.z,G=Z*n.up.x+J*n.up.y+tt*n.up.z;X<C&&(C=X),X>F&&(F=X),G<O&&(O=G),G>U&&(U=G)}A&&(F<n.u0-g||C>n.u0+g||U<n.v0-g||O>n.v0+g||x.push([z,P,T]))}let V=x.length?(z,P)=>{l.copy(n.origin).addScaledVector(n.right,z).addScaledVector(n.up,P);let T=l.x+n.n.x*u,A=l.y+n.n.y*u,C=l.z+n.n.z*u;for(let[F,O,U]of x)if(bt(T,A,C,-n.n.x,-n.n.y,-n.n.z,F,O,U)<u-.035)return!0;return!1}:void 0,a=V?Q(n.tris,56,V):{u:n.u0,v:n.v0,r:n.r0};if(!a||a.r<.07)continue;let m=n.origin.clone().addScaledVector(n.right,a.u).addScaledVector(n.up,a.v);if(m.y-a.r*.82<c)continue;let f=Math.abs(n.n.y)<.05&&Math.abs(n.n.z)<.05?1.06:1,y=a.r*f;(!M||y>M.score)&&(M={center:m,n:n.n.clone(),r:a.r,score:y})}return M?{center:M.center,n:M.n,r:M.r}:null}function Bt(t,e,o,r){let c=e,d=c?.geometry,s=d?.attributes?.position;if(!d||!s)return null;t.updateMatrixWorld(!0);let b=new j().copy(t.matrixWorld).invert(),v=new j().multiplyMatrices(b,c.matrixWorld),i=d.index,p=i?i.count/3:s.count/3,h=new D,B=new D,w=new D,u=new D,M=new D,n=new D,l=[],x=o>0?-1/0:1/0;for(let m=0;m<p;m+=1){let f=i?i.getX(m*3):m*3,y=i?i.getX(m*3+1):m*3+1,z=i?i.getX(m*3+2):m*3+2;h.fromBufferAttribute(s,f).applyMatrix4(v),B.fromBufferAttribute(s,y).applyMatrix4(v),w.fromBufferAttribute(s,z).applyMatrix4(v),u.subVectors(B,h),M.subVectors(w,h),n.crossVectors(u,M);let P=n.length();if(P>1e-7&&(n.multiplyScalar(1/P),!(n.x*o<.7))){for(let T of[h,B,w])T.x*o>x*o&&(x=T.x);l.push([[h.z,h.y],[B.z,B.y],[w.z,w.y]])}}if(l.length<1||!Number.isFinite(x))return null;let g=Q(l);if(!g)return null;let V=new D(x,g.v,g.u),a=new D(o,0,0);return gt(V,a,g.r,r)<.6?null:{center:V,n:a,r:g.r}}function dt(t,e,o){let r=_.clone().addScaledVector(o,-_.dot(o));r.lengthSq()<1e-6&&r.set(0,0,1),r.normalize();let c=new D().crossVectors(r,o).normalize(),d=new j().makeBasis(c,r,o);t.position.copy(e),t.quaternion.setFromRotationMatrix(d)}function St(t,e){let o=pt(xt,256);e.tex(o);let r=pt(yt,512);e.tex(r);let c=new Y({map:o,transparent:!0,depthWrite:!1,side:E,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});c.forceSinglePass=!0,t(c),e.mat(c);let d=new Y({map:r,transparent:!0,depthWrite:!1,side:E,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});d.forceSinglePass=!0,t(d),e.mat(d);let s=new it(1,1);e.geo(s);let b=[];return{dress:(v,i,p=0)=>{v.updateMatrixWorld(!0);let h=new Set,B=null;v.traverse(u=>{u.name==="paddles"&&h.add(u),u.name==="sail"&&(h.add(u),B=u)});let w=Mt(v);for(let u of[1,-1]){let M=wt(v,u,h,w,p);if(M&&M.r>.07){let n=Math.min(M.r*1.86,1.5),l=new K(s,c);dt(l,M.center,M.n),l.position.addScaledVector(M.n,.022),l.scale.set(n,n,1),l.name=`boat-livery-badge:${i}:${u>0?"p":"s"}`,l.userData.livery={kind:"badge",diameter:n,side:u},l.renderOrder=2,v.add(l),b.push({kind:"badge",side:u,diameter:Number(n.toFixed(3)),id:i,at:[l.position.x,l.position.y,l.position.z].map(x=>Number(x.toFixed(2)))})}if(B){let n=Bt(v,B,u,w);if(n&&n.r>.06){let l=n.r*1.8,x=new K(s,d);dt(x,n.center.clone().addScaledVector(n.n,.018),n.n),x.scale.set(l,l,1),x.name=`boat-livery-sail:${i}:${u>0?"p":"s"}`,x.userData.livery={kind:"sail",diameter:l,side:u},x.renderOrder=2,v.add(x),b.push({kind:"sail",side:u,diameter:Number(l.toFixed(3)),id:i,at:[x.position.x,x.position.y,x.position.z].map(g=>Number(g.toFixed(2)))})}}}},placed:()=>b.slice()}}S();var k={paint:0,wood:1,sail:2,container:3,buoy:4,glass:5,metal:6,trim:7,grain:8},Vt=["paint","wood","sail","container","buoy","glass","metal","trim","grain"];function L(t,e,o){let r=Math.imul(t|0,374761393)^Math.imul(e|0,668265263)^Math.imul(o|0,1442695041);return r=Math.imul(r^r>>>13,1274126177),r^=r>>>16,(r>>>0)/4294967295}function R(t,e,o,r,c){let d=t*o,s=e*r,b=Math.floor(d),v=Math.floor(s),i=d-b,p=s-v,h=i*i*(3-2*i),B=p*p*(3-2*p),w=(b%o+o)%o,u=(w+1)%o,M=(v%r+r)%r,n=(M+1)%r,l=L(w,M,c),x=L(u,M,c),g=L(w,n,c),V=L(u,n,c);return(l*(1-h)+x*h)*(1-B)+(g*(1-h)+V*h)*B}var q=t=>t<0?0:t>1?1:t;function Dt(){let e=new Uint8Array(new ArrayBuffer(262144));for(let o=0;o<256;o+=1){let r=o/256;for(let c=0;c<256;c+=1){let d=c/256,s=q((.58*R(d,r,2,88,11)+.3*R(d,r,5,176,23)+.22*R(d,r,1,22,5)-.34)/.62),b=q(.5+(.55*R(d,r,64,64,31)+.45*R(d,r,128,128,41)-.5)*1.6),v=d*64,i=r*64,p=Math.floor(v),h=Math.floor(i),B=v-p,w=i-h,u=(p+h&1)===0,M=Math.sin(u?Math.PI*B:Math.PI*w),n=u?L(p,4096,7):L(4096,h,7),l=q(.34+.42*M+.16*(n-.5)+(R(d,r,128,128,61)-.5)*.08),x=q((.55*R(d,r,6,6,51)+.3*R(d,r,12,12,53)+.15*R(d,r,24,24,55)-.24)/.52),g=(o*256+c)*4;e[g]=Math.round(s*255),e[g+1]=Math.round(b*255),e[g+2]=Math.round(l*255),e[g+3]=Math.round(x*255)}}return e}function zt(){let t=new lt(Dt(),256,256,rt,nt);return t.name="boat-surface-detail",t.wrapS=H,t.wrapT=H,t.magFilter=$,t.minFilter=ot,t.generateMipmaps=!0,t.colorSpace=at,t.needsUpdate=!0,t}function It(t,e){let o=Math.min(7,Math.max(0,Math.floor(t*8)));return{band:e>=.75?"B":e>=.5?"A":"M",col:o}}function Pt(t,e,o,r){return e==="sail"?o==="B"&&r===5?k.sail:k.metal:/^cargo-[abc]$/.test(e)||t==="cargo-container-a"?o==="B"&&r===4?k.trim:k.container:t==="boat-row-small"||t==="ramp"||t==="ramp-wide"?k.wood:t==="cargo-pile-a"?k.grain:t==="buoy"||t==="buoy-flag"?k.buoy:o==="B"&&r===0?k.glass:o==="B"&&r===6||o==="A"&&r===0?k.wood:k.paint}var Tt=`attribute vec4 aBoat;
varying vec4 vBoat;
varying vec3 vBoatN;
`,kt=`  vBoat = aBoat;
  vBoatN = normal;
`,Ft=`uniform sampler2D uBoatTex;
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
`;function Xt(t){let e=zt();t.tex(e);let o={value:e},r=[];return{extend:(s,b)=>{b&&b(s);let v=s.onBeforeCompile;s.onBeforeCompile=(p,h)=>{v.call(s,p,h),p.uniforms.uBoatTex=o,p.vertexShader=p.vertexShader.replace("void main() {",`${Tt}void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
${kt}`),p.fragmentShader=p.fragmentShader.replace("void main() {",`${Ft}
void main() {`).replace("#include <map_fragment>",`#include <map_fragment>
  boatSurfaceDetail(diffuseColor.rgb);`)};let i=b?"harbor-shade-v2+boat-surface-v1":"boat-surface-v1";s.customProgramCacheKey=()=>i,s.needsUpdate=!0},dress:(s,b)=>{let v=(b.url.split("/").pop()??"").replace(/\.glb$/i,""),i=s.scale.y,h=b.kind==="boat"||b.kind==="buoy"?-(b.sink??.2):50,B=s.position.y,w=new Map;s.traverse(u=>{let M=u;if(!M.isMesh)return;let n=M.geometry,l=n?.attributes?.position,x=n?.attributes?.uv;if(!l||!x)return;let g=l.count,V=new Float32Array(g*4);for(let a=0;a<g;a+=1){let{band:m,col:f}=It(x.getX(a),x.getY(a)),y=Pt(v,M.name,m,f);V[a*4]=l.getX(a)*i,V[a*4+1]=l.getY(a)*i+B+h,V[a*4+2]=l.getZ(a)*i,V[a*4+3]=y,w.set(y,(w.get(y)??0)+1)}n.setAttribute("aBoat",new ct(V,4))}),r=[...w.entries()].sort((u,M)=>u[0]-M[0]).map(([u,M])=>({cls:Vt[u]??String(u),verts:M}))},stats:()=>r.slice()}}export{St as a,Xt as b,Rt as c};
