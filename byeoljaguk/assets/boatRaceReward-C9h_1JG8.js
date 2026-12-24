import{D as _,aa as I,ab as z,R as A,L as C,h as F,a1 as N,a as O}from"./three-PUuEgtRP.js";import{a as H}from"./audio-Bkn-7PKN.js";import{cs as P}from"./App-ZHE_i7Gr.js";const i={paint:0,wood:1,sail:2,container:3,buoy:4,glass:5,metal:6,trim:7,grain:8},j=["paint","wood","sail","container","buoy","glass","metal","trim","grain"];function S(o,a,e){let t=Math.imul(o|0,374761393)^Math.imul(a|0,668265263)^Math.imul(e|0,1442695041);return t=Math.imul(t^t>>>13,1274126177),t^=t>>>16,(t>>>0)/4294967295}function b(o,a,e,t,f){const c=o*e,s=a*t,r=Math.floor(c),v=Math.floor(s),p=c-r,n=s-v,u=p*p*(3-2*p),D=n*n*(3-2*n),d=(r%e+e)%e,m=(d+1)%e,l=(v%t+t)%t,B=(l+1)%t,g=S(d,l,f),y=S(m,l,f),x=S(d,B,f),w=S(m,B,f);return(g*(1-u)+y*u)*(1-D)+(x*(1-u)+w*u)*D}const M=o=>o<0?0:o>1?1:o;function L(){const a=new Uint8Array(new ArrayBuffer(262144));for(let e=0;e<256;e+=1){const t=e/256;for(let f=0;f<256;f+=1){const c=f/256,s=M((.58*b(c,t,2,88,11)+.3*b(c,t,5,176,23)+.22*b(c,t,1,22,5)-.34)/.62),r=M(.5+(.55*b(c,t,64,64,31)+.45*b(c,t,128,128,41)-.5)*1.6),v=c*64,p=t*64,n=Math.floor(v),u=Math.floor(p),D=v-n,d=p-u,m=(n+u&1)===0,l=Math.sin(m?Math.PI*D:Math.PI*d),B=m?S(n,4096,7):S(4096,u,7),g=M(.34+.42*l+.16*(B-.5)+(b(c,t,128,128,61)-.5)*.08),y=M((.55*b(c,t,6,6,51)+.3*b(c,t,12,12,53)+.15*b(c,t,24,24,55)-.24)/.52),x=(e*256+f)*4;a[x]=Math.round(s*255),a[x+1]=Math.round(r*255),a[x+2]=Math.round(g*255),a[x+3]=Math.round(y*255)}}return a}function E(){const o=new _(L(),256,256,I,z);return o.name="boat-surface-detail",o.wrapS=A,o.wrapT=A,o.magFilter=C,o.minFilter=F,o.generateMipmaps=!0,o.colorSpace=N,o.needsUpdate=!0,o}function U(o,a){const e=Math.min(7,Math.max(0,Math.floor(o*8)));return{band:a>=.75?"B":a>=.5?"A":"M",col:e}}function $(o,a,e,t){return a==="sail"?e==="B"&&t===5?i.sail:i.metal:/^cargo-[abc]$/.test(a)||o==="cargo-container-a"?e==="B"&&t===4?i.trim:i.container:o==="boat-row-small"||o==="ramp"||o==="ramp-wide"?i.wood:o==="cargo-pile-a"?i.grain:o==="buoy"||o==="buoy-flag"?i.buoy:e==="B"&&t===0?i.glass:e==="B"&&t===6||e==="A"&&t===0?i.wood:i.paint}const Y=`attribute vec4 aBoat;
varying vec4 vBoat;
varying vec3 vBoatN;
`,G=`  vBoat = aBoat;
  vBoatN = normal;
`,V=`uniform sampler2D uBoatTex;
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
`;function q(o){const a=E();o.tex(a);const e={value:a};let t=[];return{extend:(s,r)=>{r&&r(s);const v=s.onBeforeCompile;s.onBeforeCompile=(n,u)=>{v.call(s,n,u),n.uniforms.uBoatTex=e,n.vertexShader=n.vertexShader.replace("void main() {",`${Y}void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
${G}`),n.fragmentShader=n.fragmentShader.replace("void main() {",`${V}
void main() {`).replace("#include <map_fragment>",`#include <map_fragment>
  boatSurfaceDetail(diffuseColor.rgb);`)};const p=r?"harbor-shade-v2+boat-surface-v1":"boat-surface-v1";s.customProgramCacheKey=()=>p,s.needsUpdate=!0},dress:(s,r)=>{const v=(r.url.split("/").pop()??"").replace(/\.glb$/i,""),p=s.scale.y,u=r.kind==="boat"||r.kind==="buoy"?-(r.sink??.2):50,D=s.position.y,d=new Map;s.traverse(m=>{const l=m;if(!l.isMesh)return;const B=l.geometry,g=B?.attributes?.position,y=B?.attributes?.uv;if(!g||!y)return;const x=g.count,w=new Float32Array(x*4);for(let h=0;h<x;h+=1){const{band:k,col:R}=U(y.getX(h),y.getY(h)),T=$(v,l.name,k,R);w[h*4]=g.getX(h)*p,w[h*4+1]=g.getY(h)*p+D+u,w[h*4+2]=g.getZ(h)*p,w[h*4+3]=T,d.set(T,(d.get(T)??0)+1)}B.setAttribute("aBoat",new O(w,4))}),t=[...d.entries()].sort((m,l)=>m[0]-l[0]).map(([m,l])=>({cls:j[m]??String(m),verts:l}))},stats:()=>t.slice()}}const X="boat-race-1";function J(o,a,e=3){const t=P("boat",o,a,void 0,e),f=H(X);return{...t,stamp:f}}export{J as a,q as c};
