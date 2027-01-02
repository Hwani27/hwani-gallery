import{Da as K,Xa as a,_o as H,na as _,nb as V,ta as G,wa as q,xb as O,ya as j}from"./chunk-SBGVXPGT.js";function ue(n){return n==="low"?{envSize:64,env:.74,rim:.44}:n==="pc"?{envSize:64,env:.84,rim:.56}:n==="high"?{envSize:128,env:1.04,rim:.72}:{envSize:128,env:.92,rim:.62}}var Y={uCozyRim:{value:.62}};function Re(n){let e=ue(n);return Y.uCozyRim.value=e.rim,e}var le=Math.PI/180;function d(n){return n<0?0:n>1?1:n}function me(n,e,r){let t=d((r-n)/(e-n||1e-6));return t*t*(3-2*t)}function N(n){let e=n<=0?0:n>=1?1:n,r=e<=.0031308?e*12.92:1.055*Math.pow(e,1/2.4)-.055,t=Math.round(r*255);return t<0?0:t>255?255:t}function pe(n,e){let r=Math.sin(n*12.9898+e*78.233+3.17)*43758.5453,t=r-Math.floor(r);return t>.992?(t-.992)/.008:0}function ye(n,e,r=0,t=0,m=128){if(!n)return null;let o=d(r),s=d(t),i=Math.max(32,Math.round(m/2)*2),u=i/2,b=new a(e.skyTop).lerp(new a("#3b2f63"),o*.9).lerp(new a("#04081c"),s*.94),M=new a(e.skyBottom).lerp(new a("#ff9a5e"),o*.9).lerp(new a("#182348"),s*.94),J=new a(e.glow).lerp(new a("#ffb072"),o*.7).lerp(new a("#3a4a7a"),s*.8),w=new a(e.sunColor).lerp(new a("#ffb072"),o*.8).lerp(new a("#c8d6ff"),s*.85),W=new a("#8d8a84"),Q=new a(e.ground2??e.ground).lerp(W,.38).lerp(new a("#ff9a5e"),o*.16).multiplyScalar(1-.5*s),X=new a(e.ground).lerp(W,.38).multiplyScalar(1-.56*s).lerp(new a("#3b2f63"),o*.18),ee=(e.sunAz/360%1+1)%1,ne=.5+Math.max(-90,Math.min(90,e.sunElev))/180,B=(ee-.5)*Math.PI*2,k=(ne-.5)*Math.PI,te=Math.cos(k)*Math.cos(B),oe=Math.sin(k),re=Math.cos(k)*Math.sin(B),ae=(e.sunScale>0?5.2+Math.min(3.4,Math.cbrt(Math.max(.1,e.sunScale))*1.8):4.4)*le,I=Math.cos(ae),A=Math.max(s>.25?(s-.25)/.75*.95:0,e.stars?.75:0),P=(1-.42*s)*(.72+.4*o),T=1-.28*s,h=new Uint8Array(i*u*4),c=new a,S=new a;for(let z=0;z<u;z+=1){let L=((z+.5)/u-.5)*Math.PI,p=Math.sin(L),D=Math.cos(L);for(let v=0;v<i;v+=1){let U=((v+.5)/i-.5)*Math.PI*2,ce=D*Math.cos(U),ie=D*Math.sin(U),R=ce*te+p*oe+ie*re;if(p>=0){let C=Math.pow(d(p),.55);c.copy(M).lerp(b,C);let E=Math.exp(-p*13);if(c.lerp(J,E*(.34+.24*o)*(1-.55*s)),R>0){let f=Math.pow(R,21)*.55+Math.pow(R,6)*.12,y=me(I*.955,I,R);c.r+=w.r*(f*P+y*1.12*T),c.g+=w.g*(f*P+y*1.12*T),c.b+=w.b*(f*P+y*1.12*T)}if(A>.01&&p>.02){let f=pe(v,z);if(f>0){let y=f*A*(.5+.5*d(p*2));S.setRGB(.82*y,.89*y,1*y),c.r+=S.r,c.g+=S.g,c.b+=S.b}}}else{let C=d(-p);c.copy(Q).lerp(X,Math.pow(C,.55));let E=Math.exp(-C*8)*.58;c.lerp(M,E)}let x=(z*i+v)*4;h[x]=N(c.r),h[x+1]=N(c.g),h[x+2]=N(c.b),h[x+3]=255}}let l=new O(h,i,u,j,q);l.mapping=_,l.colorSpace=K,l.minFilter=G,l.magFilter=G,l.generateMipmaps=!1,l.needsUpdate=!0;let F=new V(n),se=F.fromEquirectangular(l);return F.dispose(),l.dispose(),se}var g=new Map,Z=0;function xe(){Z+=1;for(let n of g.values())n.target.dispose();g.clear()}function Ce(n,e,r=0,t=0,m=128){if(!n)return null;let o=e,s=[Z,r,t,m,o.skyTop,o.skyBottom,o.glow,o.sunColor,o.ground,o.ground2,o.sunAz,o.sunElev,o.sunScale,o.stars,de(n)].join("|"),i=g.get(s);if(!i){let M=ye(n,e,r,t,m);if(!M)return null;i={target:M,uses:0},g.set(s,i)}let u=i;u.uses+=1;let b=!0;return{texture:u.target.texture,dispose:()=>{b&&(b=!1,u.uses-=1,!(u.uses>0)&&(g.delete(s),u.target.dispose()))}}}var $=new WeakMap,fe=0;function de(n){let e=$.get(n);return e===void 0&&(e=fe+=1,$.set(n,e)),e}var Me=new a("#343943");function we(n){let e=n;if(!e||!e.isMeshStandardMaterial||e.userData.cozyTone)return;e.userData.cozyTone=!0;let r=!!e.transparent||typeof e.transmission=="number"&&e.transmission>.01||/glass|window|lens/i.test(e.name??"");if(typeof e.metalness=="number"){let t=Math.max(0,Math.min(1,e.metalness));e.metalness=t<=.5?t:.5+(t-.5)*.62}if(typeof e.roughness=="number"){let t=r?.12:.27;e.roughness=Math.max(t,Math.min(.95,e.roughness))}if(!r&&e.color){let t=e.color.r*.2126+e.color.g*.7152+e.color.b*.0722;t<.028&&e.color.lerp(Me,t<.012?.38:.24)}typeof e.clearcoat=="number"&&e.clearcoat>0&&(e.clearcoat=Math.min(.85,e.clearcoat),typeof e.clearcoatRoughness=="number"&&(e.clearcoatRoughness=Math.max(.1,e.clearcoatRoughness))),typeof e.envMapIntensity=="number"&&(e.envMapIntensity=Math.min(1.35,Math.max(.4,e.envMapIntensity))),e.needsUpdate=!0}var he=`
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyColor;
uniform float uRim;
uniform float uCozyRim;
uniform float uRimMat;
varying vec3 vCozyRimN;
varying vec3 vCozyRimW;
`,ze=`
{
  vec3 cozyN = normalize(vCozyRimN);
  float cozyNdl = dot(cozyN, uSunDir);
  vec3 cozyV = normalize(cameraPosition - vCozyRimW);
  float cozyFacing = clamp(dot(cozyN, cozyV), 0.0, 1.0);
  float cozyFres = pow(1.0 - cozyFacing, 3.0);
  float cozySunSide = clamp(cozyNdl * 0.5 + 0.5, 0.0, 1.0);
  vec3 cozyRimCol = mix(uSkyColor, uSunColor, 0.3 + 0.25 * cozySunSide);
  vec3 cozyRim = cozyRimCol * (uRim * cozyFres * (0.5 + 0.8 * cozySunSide) * 2.1);
  cozyRim += uSkyColor * (uRim * 0.5 * pow(1.0 - abs(cozyN.y), 3.0));
  cozyRim += uSunColor * (0.05 * pow(max(dot(reflect(-uSunDir, cozyN), cozyV), 0.0), 10.0));
  outgoingLight += cozyRim * uCozyRim * uRimMat;
}
`;function ke(n,e=1){let r=n;if(!r||!r.isMeshStandardMaterial)return;let t=r.userData;if(t.cozyRim)return;t.cozyRim=!0;let m=r.onBeforeCompile;r.onBeforeCompile=(o,s)=>{typeof m=="function"&&m.call(r,o,s),Object.assign(o.uniforms,H(),Y,{uRimMat:{value:e}}),o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vCozyRimN;
varying vec3 vCozyRimW;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vCozyRimN = normalize(mat3(modelMatrix) * normal);
vCozyRimW = (modelMatrix * vec4(position, 1.0)).xyz;`),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
${he}`).replace("#include <opaque_fragment>",`${ze}
#include <opaque_fragment>`)},r.customProgramCacheKey=()=>"cozy-rim-v2",r.needsUpdate=!0}function Pe(n){let e=n;return typeof e.envMapIntensity=="number"?e.envMapIntensity:1}export{Re as a,ye as b,xe as c,Ce as d,we as e,ke as f,Pe as g};
