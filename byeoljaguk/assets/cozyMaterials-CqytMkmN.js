import{C as a,D as X,an as nn,ao as on,ap as en,g as tn,L as _,aq as an}from"./three-YpQ21whw.js";import{fp as cn}from"./App-HrLByELQ.js";function sn(o){return o==="low"?{envSize:64,env:.74,rim:.44}:o==="pc"?{envSize:64,env:.84,rim:.56}:o==="high"?{envSize:128,env:1.04,rim:.72}:{envSize:128,env:.92,rim:.62}}const G={uCozyRim:{value:.62}};function gn(o){const n=sn(o);return G.uCozyRim.value=n.rim,n}const rn=Math.PI/180;function p(o){return o<0?0:o>1?1:o}function un(o,n,t){const e=p((t-o)/(n-o||1e-6));return e*e*(3-2*e)}function B(o){const n=o<=0?0:o>=1?1:o,t=n<=.0031308?n*12.92:1.055*Math.pow(n,1/2.4)-.055,e=Math.round(t*255);return e<0?0:e>255?255:e}function mn(o,n){const t=Math.sin(o*12.9898+n*78.233+3.17)*43758.5453,e=t-Math.floor(t);return e>.992?(e-.992)/.008:0}function vn(o,n,t=0,e=0,h=128){if(!o)return null;const c=p(t),s=p(e),l=Math.max(32,Math.round(h/2)*2),g=l/2,q=new a(n.skyTop).lerp(new a("#3b2f63"),c*.9).lerp(new a("#04081c"),s*.94),I=new a(n.skyBottom).lerp(new a("#ff9a5e"),c*.9).lerp(new a("#182348"),s*.94),L=new a(n.glow).lerp(new a("#ffb072"),c*.7).lerp(new a("#3a4a7a"),s*.8),C=new a(n.sunColor).lerp(new a("#ffb072"),c*.8).lerp(new a("#c8d6ff"),s*.85),P=new a("#8d8a84"),W=new a(n.ground2??n.ground).lerp(P,.38).lerp(new a("#ff9a5e"),c*.16).multiplyScalar(1-.5*s),K=new a(n.ground).lerp(P,.38).multiplyScalar(1-.56*s).lerp(new a("#3b2f63"),c*.18),V=(n.sunAz/360%1+1)%1,O=.5+Math.max(-90,Math.min(90,n.sunElev))/180,F=(V-.5)*Math.PI*2,w=(O-.5)*Math.PI,H=Math.cos(w)*Math.cos(F),$=Math.sin(w),j=Math.cos(w)*Math.sin(F),Y=(n.sunScale>0?5.2+Math.min(3.4,Math.cbrt(Math.max(.1,n.sunScale))*1.8):4.4)*rn,k=Math.cos(Y),A=Math.max(s>.25?(s-.25)/.75*.95:0,n.stars?.75:0),x=(1-.42*s)*(.72+.4*c),b=1-.28*s,f=new Uint8Array(l*g*4),r=new a,v=new a;for(let M=0;M<g;M+=1){const E=((M+.5)/g-.5)*Math.PI,u=Math.sin(E),T=Math.cos(E);for(let z=0;z<l;z+=1){const U=((z+.5)/l-.5)*Math.PI*2,J=T*Math.cos(U),Q=T*Math.sin(U),R=J*H+u*$+Q*j;if(u>=0){const S=Math.pow(p(u),.55);r.copy(I).lerp(q,S);const N=Math.exp(-u*13);if(r.lerp(L,N*(.34+.24*c)*(1-.55*s)),R>0){const y=Math.pow(R,21)*.55+Math.pow(R,6)*.12,m=un(k*.955,k,R);r.r+=C.r*(y*x+m*1.12*b),r.g+=C.g*(y*x+m*1.12*b),r.b+=C.b*(y*x+m*1.12*b)}if(A>.01&&u>.02){const y=mn(z,M);if(y>0){const m=y*A*(.5+.5*p(u*2));v.setRGB(.82*m,.89*m,1*m),r.r+=v.r,r.g+=v.g,r.b+=v.b}}}else{const S=p(-u);r.copy(W).lerp(K,Math.pow(S,.55));const N=Math.exp(-S*8)*.58;r.lerp(I,N)}const d=(M*l+z)*4;f[d]=B(r.r),f[d+1]=B(r.g),f[d+2]=B(r.b),f[d+3]=255}}const i=new X(f,l,g,nn,on);i.mapping=en,i.colorSpace=tn,i.minFilter=_,i.magFilter=_,i.generateMipmaps=!1,i.needsUpdate=!0;const D=new an(o),Z=D.fromEquirectangular(i);return D.dispose(),i.dispose(),Z}const ln=new a("#343943");function Rn(o){const n=o;if(!n||!n.isMeshStandardMaterial||n.userData.cozyTone)return;n.userData.cozyTone=!0;const t=!!n.transparent||typeof n.transmission=="number"&&n.transmission>.01||/glass|window|lens/i.test(n.name??"");if(typeof n.metalness=="number"){const e=Math.max(0,Math.min(1,n.metalness));n.metalness=e<=.5?e:.5+(e-.5)*.62}if(typeof n.roughness=="number"){const e=t?.12:.27;n.roughness=Math.max(e,Math.min(.95,n.roughness))}if(!t&&n.color){const e=n.color.r*.2126+n.color.g*.7152+n.color.b*.0722;e<.028&&n.color.lerp(ln,e<.012?.38:.24)}typeof n.clearcoat=="number"&&n.clearcoat>0&&(n.clearcoat=Math.min(.85,n.clearcoat),typeof n.clearcoatRoughness=="number"&&(n.clearcoatRoughness=Math.max(.1,n.clearcoatRoughness))),typeof n.envMapIntensity=="number"&&(n.envMapIntensity=Math.min(1.35,Math.max(.4,n.envMapIntensity))),n.needsUpdate=!0}const yn=`
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyColor;
uniform float uRim;
uniform float uCozyRim;
uniform float uRimMat;
varying vec3 vCozyRimN;
varying vec3 vCozyRimW;
`,pn=`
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
`;function dn(o,n=1){const t=o;if(!t||!t.isMeshStandardMaterial)return;const e=t.userData;if(e.cozyRim)return;e.cozyRim=!0;const h=t.onBeforeCompile;t.onBeforeCompile=(c,s)=>{typeof h=="function"&&h.call(t,c,s),Object.assign(c.uniforms,cn(),G,{uRimMat:{value:n}}),c.vertexShader=c.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vCozyRimN;
varying vec3 vCozyRimW;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vCozyRimN = normalize(mat3(modelMatrix) * normal);
vCozyRimW = (modelMatrix * vec4(position, 1.0)).xyz;`),c.fragmentShader=c.fragmentShader.replace("#include <common>",`#include <common>
${yn}`).replace("#include <opaque_fragment>",`${pn}
#include <opaque_fragment>`)},t.customProgramCacheKey=()=>"cozy-rim-v2",t.needsUpdate=!0}function Sn(o){const n=o;return typeof n.envMapIntensity=="number"?n.envMapIntensity:1}export{Sn as a,dn as b,vn as c,Rn as d,gn as s};
