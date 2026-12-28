import{C as a,D as on,ao as tn,ap as sn,ar as an,h as rn,L as W,as as cn}from"./three-kn_3R6B_.js";import{fz as un}from"./App-Dj3tWMig.js";function ln(e){return e==="low"?{envSize:64,env:.74,rim:.44}:e==="pc"?{envSize:64,env:.84,rim:.56}:e==="high"?{envSize:128,env:1.04,rim:.72}:{envSize:128,env:.92,rim:.62}}const q={uCozyRim:{value:.62}};function wn(e){const n=ln(e);return q.uCozyRim.value=n.rim,n}const mn=Math.PI/180;function M(e){return e<0?0:e>1?1:e}function yn(e,n,s){const o=M((s-e)/(n-e||1e-6));return o*o*(3-2*o)}function B(e){const n=e<=0?0:e>=1?1:e,s=n<=.0031308?n*12.92:1.055*Math.pow(n,1/2.4)-.055,o=Math.round(s*255);return o<0?0:o>255?255:o}function fn(e,n){const s=Math.sin(e*12.9898+n*78.233+3.17)*43758.5453,o=s-Math.floor(s);return o>.992?(o-.992)/.008:0}function pn(e,n,s=0,o=0,m=128){if(!e)return null;const t=M(s),r=M(o),i=Math.max(32,Math.round(m/2)*2),u=i/2,d=new a(n.skyTop).lerp(new a("#3b2f63"),t*.9).lerp(new a("#04081c"),r*.94),z=new a(n.skyBottom).lerp(new a("#ff9a5e"),t*.9).lerp(new a("#182348"),r*.94),V=new a(n.glow).lerp(new a("#ffb072"),t*.7).lerp(new a("#3a4a7a"),r*.8),x=new a(n.sunColor).lerp(new a("#ffb072"),t*.8).lerp(new a("#c8d6ff"),r*.85),P=new a("#8d8a84"),O=new a(n.ground2??n.ground).lerp(P,.38).lerp(new a("#ff9a5e"),t*.16).multiplyScalar(1-.5*r),j=new a(n.ground).lerp(P,.38).multiplyScalar(1-.56*r).lerp(new a("#3b2f63"),t*.18),H=(n.sunAz/360%1+1)%1,$=.5+Math.max(-90,Math.min(90,n.sunElev))/180,A=(H-.5)*Math.PI*2,b=($-.5)*Math.PI,Y=Math.cos(b)*Math.cos(A),Z=Math.sin(b),J=Math.cos(b)*Math.sin(A),Q=(n.sunScale>0?5.2+Math.min(3.4,Math.cbrt(Math.max(.1,n.sunScale))*1.8):4.4)*mn,F=Math.cos(Q),T=Math.max(r>.25?(r-.25)/.75*.95:0,n.stars?.75:0),k=(1-.42*r)*(.72+.4*t),N=1-.28*r,h=new Uint8Array(i*u*4),c=new a,R=new a;for(let g=0;g<u;g+=1){const U=((g+.5)/u-.5)*Math.PI,y=Math.sin(U),_=Math.cos(U);for(let v=0;v<i;v+=1){const G=((v+.5)/i-.5)*Math.PI*2,nn=_*Math.cos(G),en=_*Math.sin(G),S=nn*Y+y*Z+en*J;if(y>=0){const w=Math.pow(M(y),.55);c.copy(z).lerp(d,w);const E=Math.exp(-y*13);if(c.lerp(V,E*(.34+.24*t)*(1-.55*r)),S>0){const p=Math.pow(S,21)*.55+Math.pow(S,6)*.12,f=yn(F*.955,F,S);c.r+=x.r*(p*k+f*1.12*N),c.g+=x.g*(p*k+f*1.12*N),c.b+=x.b*(p*k+f*1.12*N)}if(T>.01&&y>.02){const p=fn(v,g);if(p>0){const f=p*T*(.5+.5*M(y*2));R.setRGB(.82*f,.89*f,1*f),c.r+=R.r,c.g+=R.g,c.b+=R.b}}}else{const w=M(-y);c.copy(O).lerp(j,Math.pow(w,.55));const E=Math.exp(-w*8)*.58;c.lerp(z,E)}const C=(g*i+v)*4;h[C]=B(c.r),h[C+1]=B(c.g),h[C+2]=B(c.b),h[C+3]=255}}const l=new on(h,i,u,tn,sn);l.mapping=an,l.colorSpace=rn,l.minFilter=W,l.magFilter=W,l.generateMipmaps=!1,l.needsUpdate=!0;const D=new cn(e),X=D.fromEquirectangular(l);return D.dispose(),l.dispose(),X}const I=new Map;let K=0;function xn(){K+=1}function bn(e,n,s=0,o=0,m=128){if(!e)return null;const t=n,r=[K,s,o,m,t.skyTop,t.skyBottom,t.glow,t.sunColor,t.ground,t.ground2,t.sunAz,t.sunElev,t.sunScale,t.stars,zn(e)].join("|");let i=I.get(r);if(!i){const z=pn(e,n,s,o,m);if(!z)return null;i={target:z,uses:0},I.set(r,i)}const u=i;u.uses+=1;let d=!0;return{texture:u.target.texture,dispose:()=>{d&&(d=!1,u.uses-=1,!(u.uses>0)&&(I.delete(r),u.target.dispose()))}}}const L=new WeakMap;let Mn=0;function zn(e){let n=L.get(e);return n===void 0&&(n=Mn+=1,L.set(e,n)),n}const hn=new a("#343943");function kn(e){const n=e;if(!n||!n.isMeshStandardMaterial||n.userData.cozyTone)return;n.userData.cozyTone=!0;const s=!!n.transparent||typeof n.transmission=="number"&&n.transmission>.01||/glass|window|lens/i.test(n.name??"");if(typeof n.metalness=="number"){const o=Math.max(0,Math.min(1,n.metalness));n.metalness=o<=.5?o:.5+(o-.5)*.62}if(typeof n.roughness=="number"){const o=s?.12:.27;n.roughness=Math.max(o,Math.min(.95,n.roughness))}if(!s&&n.color){const o=n.color.r*.2126+n.color.g*.7152+n.color.b*.0722;o<.028&&n.color.lerp(hn,o<.012?.38:.24)}typeof n.clearcoat=="number"&&n.clearcoat>0&&(n.clearcoat=Math.min(.85,n.clearcoat),typeof n.clearcoatRoughness=="number"&&(n.clearcoatRoughness=Math.max(.1,n.clearcoatRoughness))),typeof n.envMapIntensity=="number"&&(n.envMapIntensity=Math.min(1.35,Math.max(.4,n.envMapIntensity))),n.needsUpdate=!0}const gn=`
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyColor;
uniform float uRim;
uniform float uCozyRim;
uniform float uRimMat;
varying vec3 vCozyRimN;
varying vec3 vCozyRimW;
`,vn=`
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
`;function Nn(e,n=1){const s=e;if(!s||!s.isMeshStandardMaterial)return;const o=s.userData;if(o.cozyRim)return;o.cozyRim=!0;const m=s.onBeforeCompile;s.onBeforeCompile=(t,r)=>{typeof m=="function"&&m.call(s,t,r),Object.assign(t.uniforms,un(),q,{uRimMat:{value:n}}),t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vCozyRimN;
varying vec3 vCozyRimW;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vCozyRimN = normalize(mat3(modelMatrix) * normal);
vCozyRimW = (modelMatrix * vec4(position, 1.0)).xyz;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
${gn}`).replace("#include <opaque_fragment>",`${vn}
#include <opaque_fragment>`)},s.customProgramCacheKey=()=>"cozy-rim-v2",s.needsUpdate=!0}function En(e){const n=e;return typeof n.envMapIntensity=="number"?n.envMapIntensity:1}export{bn as a,Nn as b,En as c,kn as d,pn as e,xn as r,wn as s};
