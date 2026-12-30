import{A as s0,B as j,Ca as f0,Da as d0,H as T,Ha as B,J as G,L as H,La as m0,M as I,N as D,O as i0,Za as E,ca as l0,f as r0,ha as A,ka as K,na as J,qa as t,s as Y,ta as P,ua as U,w as t0,wa as c0,x as n0,ya as u0}from"./chunk-HC7EAEIZ.js";import{c as M}from"./chunk-OVH7SH3I.js";M();var p0=[[[1,0,0],2,1,!1,1,2,!0],[[-1,0,0],2,1,!0,1,2,!0],[[0,1,0],0,2,!0,2,0,!1],[[0,-1,0],0,2,!0,2,0,!0],[[0,0,1],0,1,!0,1,0,!0],[[0,0,-1],0,1,!1,1,0,!0]],v0=new Map;function k0(e){let a=v0.get(e);if(a)return a;let l=new u0(1,1,1,e,e,e),h=l.toNonIndexed(),p=h.attributes.position.array,u=p.length/3;a={side:new Int8Array(u*3),dir:new Float64Array(u*3),normal:new Float32Array(u*3),arc:new Float64Array(u*2),near:new Uint8Array(u*2),groups:l.groups.map(f=>({...f}))};let s=.5/e,g=Math.PI/4,v=new K,c=new K,m=new K;for(let f=0;f<u;f+=1){v.fromArray(p,f*3);for(let y=0;y<3;y+=1)a.side[f*3+y]=Math.sign(v.getComponent(y));v.x-=Math.sign(v.x)*s,v.y-=Math.sign(v.y)*s,v.z-=Math.sign(v.z)*s,v.normalize(),v.toArray(a.dir,f*3),v.toArray(a.normal,f*3);let[d,L,O,,x,w]=p0[Math.floor(f*6/u)];m.fromArray(d),[[L,O],[x,w]].forEach(([y,R],o)=>{c.copy(v).setComponent(R,0).normalize(),a.arc[f*2+o]=1-c.angleTo(m)/g,a.near[f*2+o]=Math.sign(c.getComponent(y))===1?1:0})}return l.dispose(),h.dispose(),v0.set(e,a),a}function J0(e,a,l,h,p){let u=k0(h*2+1),s=Math.min(e/2,a/2,l/2,p),g=[e,a,l],v=e/2-s,c=a/2-s,m=l/2-s,{side:f,dir:d,arc:L,near:O}=u,x=f.length/3,w=new Float32Array(x*3);for(let i=0;i<w.length;i+=3)w[i]=v*f[i]+d[i]*s,w[i+1]=c*f[i+1]+d[i+1]*s,w[i+2]=m*f[i+2]+d[i+2]*s;let y=new Float32Array(x*2),R=x/6,o=2*Math.PI*s/4;for(let i=0;i<6;i+=1){let[,k,,S,b,,F]=p0[i];for(let _=0;_<2;_+=1){let W=Math.max(g[_?b:k]-2*s,0),z=_?F:S,C=.5*o/(o+W),$=W/(o+W)+C;for(let N=i*R*2+_;N<(i+1)*R*2;N+=2){let a0=O[N]?L[N]*C:$+C*(1-L[N]);y[N]=z?1-a0:a0}}}let n=new c0;n.setAttribute("position",new U(w,3)),n.setAttribute("normal",new U(u.normal.slice(),3)),n.setAttribute("uv",new U(y,2));for(let i of u.groups)n.addGroup(i.start,i.count,i.materialIndex);return n}M();function O0(e,a,l,h){let p=Math.max(0,e.y),u=Math.max(0,e.dot(a)),s=Math.hypot(e.x,e.z)||1,g=Math.max(0,(e.x*a.x+e.z*a.z)/(s*Math.hypot(a.x,a.z))),v=1-Math.exp(-p*3.4),c=Math.pow(g,3)*Math.exp(-p*5);h.copy(l.horizon).lerp(l.zenith,v).lerp(l.warm,c*l.warmK);let m=Math.pow(u,10)*.5+Math.pow(u,90)*2.2;return h.r+=m*l.halo.r,h.g+=m*l.halo.g,h.b+=m*l.halo.b,e.y<0&&h.lerp(l.bounce,Math.min(1,-e.y*6)),h}function Q(e,a,l,h){let p=[0,0,0].map(()=>[0,0,0,0]),u=0,s=256,g=128,v=new Uint16Array(s*g*4),c=new K,m=new t;for(let O=0;O<g;O+=1){let x=((O+.5)/g-.5)*Math.PI;for(let w=0;w<s;w+=1){let y=((w+.5)/s-.5)*Math.PI*2;c.set(Math.cos(x)*Math.cos(y),Math.sin(x),Math.cos(x)*Math.sin(y)),O0(c,a,l,m),h&&m.add(h);let R=Math.cos(x);u+=R,[m.r,m.g,m.b].forEach((i,k)=>{p[k][3]+=i*R,p[k][0]+=i*c.x*2*R,p[k][1]+=i*c.y*2*R,p[k][2]+=i*c.z*2*R});let o=c.dot(a)>.9985?26*Math.min(1,l.halo.r):0,n=(O*s+w)*4;v[n]=P.toHalfFloat(m.r+o),v[n+1]=P.toHalfFloat(m.g+o*.78),v[n+2]=P.toHalfFloat(m.b+o*.52),v[n+3]=P.toHalfFloat(1)}}let f=new E(v,s,g,D,I);f.mapping=s0,f.minFilter=T,f.magFilter=T,f.needsUpdate=!0;let d=new m0(e),L=d.fromEquirectangular(f);return d.dispose(),f.dispose(),{rt:L,amb:p.map(O=>new A(O[0]/u,O[1]/u,O[2]/u,O[3]/u))}}M();var w0=["noise","normal","rough","ao","sky","reflect","sss","beam","spray","blur","grade"];var e0={noise:1,normal:1,rough:1,ao:1,sky:1,reflect:1,sss:1,beam:1,spray:1,blur:1,grade:1},se={...e0,normal:0,rough:0,sss:0,blur:0},ie={...e0,reflect:2,spray:2,blur:2},y0=`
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
}`;function R0(){let e=B.tonemapping_pars_fragment;e.includes("0.98, 1.12")||(B.tonemapping_pars_fragment=e.replace(/vec3 CustomToneMapping\(\s*vec3 color\s*\)\s*\{[^}]*\}/,y0))}function o0(e=256){let a=new Float32Array(e*e),l=(c,m)=>{let f=new Float32Array(c*c),d=m;for(let L=0;L<f.length;L+=1)d=(d*1664525+1013904223)%4294967296,f[L]=d/4294967296;return f},h=1,p=0;for(let c of[4,8,16,32,64,128]){let m=l(c,c*7919+13);for(let f=0;f<e;f+=1)for(let d=0;d<e;d+=1){let L=d/e*c,O=f/e*c,x=Math.floor(L),w=Math.floor(O),y=L-x,R=O-w,o=y*y*(3-2*y),n=R*R*(3-2*R),i=(x+1)%c,k=(w+1)%c,S=m[w*c+x]*(1-o)+m[w*c+i]*o,b=m[k*c+x]*(1-o)+m[k*c+i]*o;a[f*e+d]+=(S*(1-n)+b*n)*h}p+=h,h*=.56}let u=l(e,4242),s=new Uint8Array(e*e*4),g=(c,m)=>a[(m+e)%e*e+(c+e)%e]/p;for(let c=0;c<e;c+=1)for(let m=0;m<e;m+=1){let f=(c*e+m)*4,d=L=>Math.max(0,Math.min(255,Math.round(L)));s[f]=d(128-(g(m+1,c)-g(m-1,c))*1500),s[f+1]=d(128-(g(m,c+1)-g(m,c-1))*1500),s[f+2]=d(((g(m,c)-.5)*2.1+.5)*255),s[f+3]=d(u[c*e+m]*255)}let v=new E(s,e,e,D,H);return v.wrapS=v.wrapT=j,v.minFilter=G,v.magFilter=T,v.generateMipmaps=!0,v.needsUpdate=!0,v}function C0(e=64){let a=(u,s)=>{let g=(u%e+e)%e/e,v=(s%e+e)%e/e,c=Math.abs(g-.5)*2,f=(v*4+c*.9)%1<.56?1:0,d=Math.abs(c-.45)<.07?0:1;return f*d},l=(u,s)=>(a(u,s)*2+a(u+1,s)+a(u-1,s)+a(u,s+1)+a(u,s-1))/6,h=new Uint8Array(e*e*4);for(let u=0;u<e;u+=1)for(let s=0;s<e;s+=1){let g=(u*e+s)*4;h[g]=128+(l(s+1,u)-l(s-1,u))*90,h[g+1]=128+(l(s,u+1)-l(s,u-1))*90,h[g+2]=l(s,u)*255,h[g+3]=255}let p=new E(h,e,e,D,H);return p.wrapS=p.wrapT=j,p.minFilter=G,p.magFilter=T,p.generateMipmaps=!0,p.needsUpdate=!0,p}var r=(e,a,l)=>new t(e,a,l),h0={zenith:r(.13,.26,.56),horizon:r(.7,.7,.84),warm:r(1.75,.92,.5),halo:r(1,.7,.42),bounce:r(.5,.56,.68),warmK:.9},S0={zenith:r(.12,.33,.74),horizon:r(.72,.84,.93),warm:r(1.6,1.18,.7),halo:r(1,.8,.5),bounce:r(.2,.25,.12),warmK:.72},_0={zenith:r(.4,.46,.55),horizon:r(.66,.71,.78),warm:r(.76,.78,.82),halo:r(.1,.1,.1),bounce:r(.48,.53,.6),warmK:.4},M0={zenith:r(.014,.028,.09),horizon:r(.075,.105,.23),warm:r(.17,.21,.4),halo:r(.16,.2,.34),bounce:r(.06,.08,.14),warmK:.7},b0={zenith:r(.24,.29,.36),horizon:r(.52,.58,.64),warm:r(.62,.66,.7),halo:r(.1,.1,.1),bounce:r(.13,.16,.12),warmK:.4},g0={zenith:r(.012,.022,.075),horizon:r(.06,.085,.19),warm:r(.15,.19,.36),halo:r(.16,.2,.34),bounce:r(.02,.028,.045),warmK:.7},le={clear:{mood:S0,sun:new t(1,.78,.5),power:6,clouds:[new t(.66,.74,.88),new t(1.3,1.14,.92)],disc:new t(26,18,10),exposure:.98,wet:0,fog:.0026,voxel:{sunColor:"#ffdcae",sky:"#a9c6ea",ground:"#6b7440",ambient:.86,sunPower:1.15}},rain:{mood:b0,sun:new t(.82,.9,1),power:.7,clouds:[new t(.3,.34,.4),new t(.5,.54,.58)],disc:new t(0,0,0),exposure:.95,wet:1,fog:.0062,voxel:{sunColor:"#d8e0ea",sky:"#a8b4c2",ground:"#4a5248",ambient:.82,sunPower:.7}},night:{mood:g0,sun:new t(.55,.7,1),power:1,clouds:[new t(.03,.045,.1),new t(.16,.2,.34)],disc:new t(6,6.4,7),exposure:1.6,wet:.35,fog:.0034,voxel:{sunColor:"#9fb4ff",sky:"#3a4a8a",ground:"#1a1a30",ambient:.62,sunPower:.55}}},ce={clear:{mood:{zenith:r(.1,.17,.44),horizon:r(.86,.5,.5),warm:r(2.1,.95,.38),halo:r(1,.62,.32),bounce:r(.16,.2,.1),warmK:.95},sun:new t(1,.66,.36),power:7.2,clouds:[new t(.46,.34,.5),new t(1.9,.86,.5)],disc:new t(26,17,8),exposure:.86,wet:.3,fog:.0011,flood:new t(1,.93,.8).multiplyScalar(.62),voxel:{sunColor:"#ffc890",sky:"#a8a4d8",ground:"#5a7048",ambient:.84,sunPower:1.05}},rain:{mood:b0,sun:new t(.82,.9,1),power:.6,clouds:[new t(.3,.34,.4),new t(.5,.54,.58)],disc:new t(0,0,0),exposure:.92,wet:1,fog:.0032,flood:new t(.92,.97,1).multiplyScalar(1.05),voxel:{sunColor:"#d8e0ea",sky:"#a8b4c2",ground:"#4a5248",ambient:.84,sunPower:.7}},night:{mood:g0,sun:new t(.55,.7,1),power:.5,clouds:[new t(.03,.045,.1),new t(.16,.2,.34)],disc:new t(6,6.4,7),exposure:1.2,wet:.45,fog:.0011,flood:new t(.9,.96,1).multiplyScalar(1.7),voxel:{sunColor:"#e4ecff",sky:"#6a78b8",ground:"#2c3a34",ambient:.82,sunPower:.8}}},ue={clear:{mood:{zenith:r(.008,.008,.042),horizon:r(.15,.06,.22),warm:r(.42,.13,.24),halo:r(.34,.16,.14),bounce:r(.06,.05,.12),warmK:.8},sun:new t(1,.6,.46),power:2.6,exposure:1.05,wet:.55,fog:.0013,stars:1,voxel:{sunColor:"#ffc8a8",sky:"#a88cf0",ground:"#4a3a80",ambient:.8,sunPower:.95}},rain:{mood:{zenith:r(.03,.045,.1),horizon:r(.13,.17,.32),warm:r(.3,.32,.5),halo:r(.1,.1,.14),bounce:r(.05,.06,.12),warmK:.4},sun:new t(.7,.8,1),power:.8,exposure:1.15,wet:1,fog:.0042,stars:.35,voxel:{sunColor:"#c8d4f0",sky:"#8a98d0",ground:"#3a4070",ambient:.82,sunPower:.7}},night:{mood:{zenith:r(.006,.008,.03),horizon:r(.028,.03,.1),warm:r(.1,.07,.22),halo:r(.1,.09,.2),bounce:r(.02,.02,.05),warmK:.7},sun:new t(.6,.66,1),power:.9,exposure:1.35,wet:.7,fog:.0022,stars:1.5,voxel:{sunColor:"#a8b0ff",sky:"#5a58b0",ground:"#241f48",ambient:.66,sunPower:.6}}},fe={clear:{mood:{zenith:r(.001,.001,.002),horizon:r(.002,.002,.004),warm:r(.006,.006,.007),halo:r(.1,.095,.09),bounce:r(.1,.1,.105),warmK:.5},sun:new t(1,.965,.9),power:7.6,exposure:.92,wet:0,stars:.9,disc:new t(60,57,52),voxel:{sunColor:"#fff6e6",sky:"#5a6488",ground:"#6a6a70",ambient:.6,sunPower:1.3}},rain:{mood:{zenith:r(.02,.024,.034),horizon:r(.1,.11,.13),warm:r(.16,.16,.17),halo:r(.1,.1,.1),bounce:r(.12,.125,.14),warmK:.4},sun:new t(.86,.92,1),power:2.2,exposure:1.15,wet:.8,stars:.25,disc:new t(0,0,0),voxel:{sunColor:"#d4dcea",sky:"#8a94b0",ground:"#5a5c66",ambient:.8,sunPower:.8}},night:{mood:{zenith:r(.001,.002,.005),horizon:r(.004,.007,.016),warm:r(.01,.016,.034),halo:r(.02,.03,.05),bounce:r(.03,.04,.065),warmK:.5},sun:new t(.42,.62,1),power:1.5,exposure:1.6,wet:0,stars:1.4,disc:new t(0,0,0),voxel:{sunColor:"#8fb0ff",sky:"#33426e",ground:"#22263a",ambient:.56,sunPower:.6}}},de={mars:{mood:{zenith:r(.25,.145,.085),horizon:r(.74,.46,.29),warm:r(1.15,.86,.68),halo:r(.5,.6,.78),bounce:r(.27,.12,.06),warmK:.8},sun:new t(1,.8,.62),power:5.2,exposure:.98,voxel:{sunColor:"#ffd6ae",sky:"#e0a882",ground:"#8a4426",ambient:.84,sunPower:1.05}},europa:{mood:{zenith:r(.002,.004,.01),horizon:r(.016,.034,.075),warm:r(.05,.075,.12),halo:r(.16,.17,.2),bounce:r(.2,.25,.32),warmK:.6},sun:new t(.95,.975,1),power:4.4,exposure:.72,voxel:{sunColor:"#f0f8ff",sky:"#6484aa",ground:"#9db4ca",ambient:.84,sunPower:1.05}},space:{mood:{zenith:r(.006,.006,.036),horizon:r(.09,.04,.2),warm:r(.4,.16,.1),halo:r(.36,.17,.08),bounce:r(.11,.09,.22),warmK:.6},sun:new t(1,.66,.4),power:2.6,exposure:1.05,voxel:{sunColor:"#ffc89a",sky:"#8c84f0",ground:"#3e3480",ambient:.8,sunPower:.95}}},me={clear:{mood:h0,sun:new t(1,.71,.43),power:6,clouds:[new t(.86,.72,.8),new t(1.7,1.06,.72)],disc:new t(26,18,10),exposure:.74,fog:.0021,voxel:{sunColor:"#ffd2a0",sky:"#a9bfe6",ground:"#9aa8c0",ambient:.84,sunPower:1.1}},rain:{mood:_0,sun:new t(.85,.92,1),power:.9,clouds:[new t(.5,.55,.62),new t(.72,.76,.82)],disc:new t(0,0,0),exposure:.74,fog:.0085,voxel:{sunColor:"#e2e9f2",sky:"#c4cedb",ground:"#aeb8c6",ambient:.9,sunPower:.7}},night:{mood:M0,sun:new t(.55,.7,1),power:1.1,clouds:[new t(.03,.045,.1),new t(.16,.2,.34)],disc:new t(6,6.4,7),exposure:1.35,fog:.0028,voxel:{sunColor:"#9fb4ff",sky:"#4a5a9a",ground:"#3a4468",ambient:.66,sunPower:.55}}},ve={lit:"#8fae4c",dim:"#4b6f2c",dry:"#b7a758",dirt:"#8d6b47"},pe={inner:[.03,.072,.02],outer:[.12,.225,.045]},A0=`
uniform vec3 uSkyZ, uSkyH, uSkyW, uSkyO; uniform float uSkyK;
vec3 skyCol( vec3 d, vec3 sun ) {
  float y = max( 0.0, d.y );
  float c = max( 0.0, dot( d, sun ) );
  float az = max( 0.0, dot( normalize( d.xz + 1e-5 ), normalize( sun.xz ) ) );
  float up = 1.0 - exp( -y * 3.4 );
  vec3 col = mix( uSkyH, uSkyZ, up );
  col = mix( col, uSkyW, az * az * az * exp( -y * 5.0 ) * uSkyK );
  return col + uSkyO * ( pow( c, 10.0 ) * 0.5 + pow( c, 90.0 ) * 2.2 );
}`,N0=`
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
}`,X=4,W0=`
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
`,K0=`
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
`,F0=`
varying vec3 vLW;
uniform sampler2D uNoise;
uniform sampler2D uTread;
uniform sampler2D uShade;
uniform vec4 uShadeO;
uniform vec3 uSunW;
uniform vec3 uSunC;
uniform vec2 uMove;
uniform float uFogK;
uniform vec4 uCarP[ ${X} ];
uniform vec4 uCarD[ ${X} ];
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
${A0}
#ifdef LOOK_NEB
${N0}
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
`,T0=`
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
`,z0=`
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
`,D0=`
uniform samplerCube uProbe;
uniform vec4 uProbeC;
uniform sampler2D uReflMap;
uniform mat4 uReflMat;
uniform float uPlanar;
`,E0=`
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
`;function he(e,a){R0();let l=o0(256),h=C0(64);l.anisotropy=h.anisotropy=Math.min(a.aniso,e.capabilities.getMaxAnisotropy());let p=[],u=o=>{let n=new E(o.shade.data,o.shade.size,o.shade.size,o.shade.lamps?D:i0,H);n.minFilter=n.magFilter=T,n.unpackAlignment=1,n.needsUpdate=!0;let{rt:i,amb:k}=Q(e,o.sun,o.mood,o.fill),S={...o,tex:n,env:i,amb:k};return p.push(S),S},s=a.mood??h0,g=u({sun:a.sun,sunColor:a.sunColor,sunPower:a.sunPower,mood:s,shade:a.shade}),v=g,c=g.tex,m=g.amb,f=new d0(a.probeSize,{type:I,generateMipmaps:!0,minFilter:G}),d={...e0},L=[],O=[],x={uNoise:{value:l},uTread:{value:h},uShade:{value:c},uShadeO:{value:new A(a.shade.x0,a.shade.z0,1/a.shade.span,0)},uSunW:{value:a.sun},uSunC:{value:a.sunColor.clone().multiplyScalar(a.sunPower/Math.PI)},uMove:{value:new l0},uFogK:{value:.0021},uCarP:{value:Array.from({length:X},()=>new A)},uCarD:{value:Array.from({length:X},()=>new A(1,0,2,.9))},uLamp:{value:new A(0,0,0,0)},uLampD:{value:new K(0,0,1)},uTime:{value:0},uAmb:{value:m},uSkyZ:{value:s.zenith},uSkyH:{value:s.horizon},uSkyW:{value:s.warm},uSkyO:{value:s.halo},uSkyK:{value:s.warmK},uCap:{value:a.snow??1},uStone:{value:a.airless?new t(.3,.295,.29):new t(.17,.17,.19)},uLeafA:{value:new t(.03,.062,.05)},uLeafB:{value:new t(.075,.125,.085)},uEdge:{value:6},uWetK:{value:0},uDust:{value:1},uDustC:{value:new t(.3,.215,.135)},uFloodC:{value:new t(0,0,0)},uFloodD:{value:new t(0,0,0)},uNebA:{value:a.nebula?.a??new t(0,0,0)},uNebB:{value:a.nebula?.b??new t(0,0,0)},uNebC:{value:a.nebula?.c??new t(0,0,0)},uNeonA:{value:a.neon?.a??new t(0,0,0)},uNeonB:{value:a.neon?.b??new t(0,0,0)},uFlood:{value:Array.from({length:4},()=>new A(0,40,0,0))},uProbe:{value:f.texture},uProbeC:{value:new A(0,0,0,90)},uReflMap:{value:null},uReflMat:{value:new J},uPlanar:{value:0},uLake:{value:new A(0,0,60,60)}},w=o=>({lamps:o.only?.lamps??!!a.shade.lamps,lamps2:o.only?.lamps2??!!a.shade.lamps2,nebula:o.only?.nebula??!!a.nebula,airless:o.only?.airless??!!a.airless}),y=o=>{let n=v;v=o,x.uShade.value=o.tex,x.uShadeO.value.set(o.shade.x0,o.shade.z0,1/o.shade.span,0),x.uSunW.value=o.sun,x.uSunC.value.copy(o.sunColor).multiplyScalar(o.sunPower/Math.PI),x.uAmb.value=o.amb,x.uSkyZ.value=o.mood.zenith,x.uSkyH.value=o.mood.horizon,x.uSkyW.value=o.mood.warm,x.uSkyO.value=o.mood.halo,x.uSkyK.value=o.mood.warmK;for(let i of L)i.envMap===n.env.texture&&(i.envMap=o.env.texture)},R=(o,n)=>{let{role:i}=o,k=w(o),S=[`#define LOOK_CARS ${n}`],b=(F,_="")=>S.push(`#define ${F} ${_}`);return b({ground:"LOOK_GROUND",grass:"LOOK_GROUND",asphalt:"LOOK_ASPHALT",prop:"LOOK_PROP",ice:"LOOK_ICE",tree:"LOOK_TREE",rock:"LOOK_ROCK",far:"LOOK_ROCK",track:"LOOK_TRACK",car:"LOOK_CAR",crowd:"LOOK_CROWD",glass:"LOOK_GLASS",crystal:"LOOK_CRYSTAL"}[i]),i==="crystal"&&b("LOOK_TREEV"),k.lamps2&&b("LOOK_LAMPS2"),k.nebula&&b("LOOK_NEB"),k.airless&&b("LOOK_AIRLESS"),(k.airless||o.pits)&&b("LOOK_PITS"),o.crack&&b("LOOK_CRACK"),o.strata&&b("LOOK_STRATA"),(o.neon||i==="glass")&&b("LOOK_NEON"),k.lamps&&b("LOOK_LAMPS"),i==="far"&&b("LOOK_FAR"),i==="grass"&&b("LOOK_GRASS"),(o.road||i==="crowd")&&b("LOOK_ROAD"),o.mow&&b("LOOK_MOW"),d.noise&&b("FX_NOISE"),d.normal&&b("FX_NORMAL"),d.rough&&b("FX_ROUGH"),d.ao&&b("FX_AO"),d.sky&&b("FX_SKY"),d.reflect&&b("FX_REFLECT",String(d.reflect)),d.sss&&b("FX_SSS"),d.beam&&b("FX_BEAM"),d.blur===1&&b("FX_BLUR"),`${S.join(`
`)}
`};return{addWorld(o){let n=u(o);return()=>y(n)},firstWorld:()=>y(g),fx:()=>d,setFx(o){d={...o},e.toneMapping=d.grade?n0:d.sky?t0:Y,e.toneMappingExposure=d.grade?.74:.7;for(let n of L)n.needsUpdate=!0},createCar:()=>({uVis:{value:1},uCarInv:{value:new J},uSnowOn:{value:1}}),dress(o,n){let i=o.userData;if(i.raceLook)return;i.raceLook=!0;let k=o.onBeforeCompile,S=o.customProgramCacheKey,b=S.bind(o),F=o.envMap;O.push(()=>{o.onBeforeCompile=k,o.customProgramCacheKey=S,p.some(C=>o.envMap===C.env.texture)&&(o.envMap=F),delete i.raceLook,o.needsUpdate=!0});let _=Math.min(X,n.cars??a.cars),W={...n.car??{}};(n.role==="ground"||n.role==="grass")&&Object.assign(W,{uDirt:{value:new t(n.dirt??"#8a6a48")},uDry:{value:new t(n.dry??"#a89a4a")},uLit:{value:new t(n.lit??"#f3f7fd")},uDim:{value:new t(n.dim??"#c3d2e6")},uRut:{value:n.rut??1}}),n.role==="crowd"&&Object.assign(W,{uSeat:{value:new t(n.seat??"#24459a")},uFan:{value:new t(n.fan??"#2f6fe0")}}),n.edge!==void 0&&(W.uEdge={value:n.edge}),(n.role==="car"||n.role==="prop")&&(o.envMap=v.env.texture),o.onBeforeCompile=(C,$)=>{k?.call(o,C,$),Object.assign(C.uniforms,x,W);let N=R(n,_);C.vertexShader=`${N}${C.vertexShader}`.replace("#include <common>",`#include <common>
${W0}`).replace("#include <project_vertex>",`#include <project_vertex>
${K0}`),C.fragmentShader=`${N}${C.fragmentShader}`.replace("#include <lights_physical_pars_fragment>",`#include <lights_physical_pars_fragment>
${F0}
${n.role==="ice"?D0:""}`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
${T0}`).replace("#include <lights_fragment_begin>",B.lights_fragment_begin.replace("getDirectionalLightInfo( directionalLight, directLight );",`getDirectionalLightInfo( directionalLight, directLight );
		directLight.color *= lkSun;`)).replace("#include <aomap_fragment>",z0).replace("#include <opaque_fragment>",`${E0}
outgoingLight = lkAir( outgoingLight );
#include <opaque_fragment>`)};let z=w(n);o.customProgramCacheKey=()=>`${b()}|race-look|${n.role}|${[n.road,n.mow,n.neon,n.crack,n.pits,n.strata,z.lamps,z.lamps2,z.nebula,z.airless].map(C=>C?1:0).join("")}|${_}|${w0.map(C=>d[C]).join("")}`,o.needsUpdate=!0,L.push(o)},env:()=>v.env.texture,refresh(){for(let o of p){let n=o.env;o.env=Q(e,o.sun,o.mood,o.fill).rt;for(let i of L)i.envMap===n.texture&&(i.envMap=o.env.texture);n.dispose()}},sun:a.sun,uniforms:x,shootProbe(o,n,i,k,S){let b=new f0(.5,1200,f);b.position.set(n,i,k),b.updateMatrixWorld();let F=e.toneMapping;e.toneMapping=Y,b.update(e,o),e.toneMapping=F,x.uProbeC.value.set(n,i,k,S)},bytes:()=>({noise:Math.round(256*256*4*1.333),tread:Math.round(4096*4*1.333),shade:p.reduce((o,n)=>o+n.shade.size*n.shade.size*(n.shade.lamps?4:2),0),env:p.reduce((o,n)=>o+n.env.width*n.env.height*8,0),probe:Math.round(a.probeSize*a.probeSize*6*8*1.333)}),dispose(){for(let o of O)o();O.length=0;for(let o of[l,h,...p.flatMap(n=>[n.tex,n.env])])o.dispose();f.dispose(),L.length=0}}}M();var x0={cloth:{roughness:.82,env:.36,grain:1,tiles:1.6,sheen:1},skin:{roughness:.72,env:.16,grain:.1,tiles:.9,sheen:.35},hair:{roughness:.38,env:1.25,grain:.55,tiles:2.6,sheen:2.2},gear:{roughness:.35,env:1.5,grain:.4,tiles:1.2,sheen:2.3},metal:{roughness:.35,env:1.8,grain:.2,tiles:1.1,sheen:2.8}},V=null,P0=0;function X0(){return V||(V=o0(256),V.name="character-look-noise",P0+=1),V}var Z={uCharNoise:{value:null},uCharLook:{value:1}};function G0(e){return e==="low"?.72:e==="pc"?.88:e==="high"?1:.92}function H0(e){let a=G0(e);return Z.uCharLook.value=a,a}function ke(){return H0(r0())}function Oe(){return Z.uCharNoise.value||(Z.uCharNoise.value=X0()),Z}var L0=new Map;function we(e){let a=L0.get(e);if(!a){let l=x0[e]??x0.cloth;a={uCharRough:{value:l.roughness},uCharEnv:{value:l.env},uCharGrain:{value:l.grain},uCharTiles:{value:l.tiles},uCharSheen:{value:l.sheen}},L0.set(e,a)}return a}var ye=`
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
`,I0=new Set(["f0c49b","8d5b4a","f6bd8c","dba883","a8957f","a86f3c","fbf8f0","f7d3b5","f9d7ba","f2c9a4","f3caa6","f9d8ba","f6d1af","ecc094","efc398","e5b890","efc69f","eac29c"]),U0=new Set(["2a231d","231915","1e1714","221a16","2b1c1a","4c423a","2a1f18","3a2e26","2a1d16","2c2018","5a3a26"]),B0=new Set(["d9c27a","e8b84a","a87a22","9aa3ad","8f99a3","b8b8c0","8a8a92","e6c25a","f2c96a","c9c2b4","c9a05a","ffc94a","fff0b0","e0a92a"]),q0=new Set(["24201c","181418","17171b","2d2d33","23232a","3a3a42","1c1c22","9fe8ff","8fd4ff","9e2620","1c4f9c","c79a1e"]);function V0(e){let a=e.trim().replace(/^#/,"").toLowerCase();return a.length===3?a.split("").map(l=>l+l).join(""):a.padStart(6,"0")}function Z0(e){let a=V0(e);return q0.has(a)?"gear":I0.has(a)?"skin":U0.has(a)?"hair":B0.has(a)?"metal":"cloth"}function Re(e){let a=e.toLowerCase();return/face|skin|cheek|head|arm|hand|finger/.test(a)?"skin":/glass|visor|lens|goggle|gogle/.test(a)?"gear":/gold|metal|brass|silver|steel|blade|sword/.test(a)?"metal":/hair|fur|bang|boot|shoe|sole|belt/.test(a)?"hair":"cloth"}function $0(e){return e==="metal"||e==="gold"||e==="tin"||e==="glass"||e==="bobber"?"metal":e==="hair"||e==="leather"?"hair":"cloth"}function Ce(e,a,l){if(a)return"gear";if(l){let h=l.split(":")[0]??"";return $0(h)}return Z0((e&16777215).toString(16).padStart(6,"0"))}M();var Y0={human:["torsoX","torsoZ","headX","headY","armLX","armLZ","armRX","armRZ","legLX","legLZ","legRX","legRZ","bob"],fox:["leg0X","leg0Z","leg1X","leg1Z","leg2X","leg2Z","leg3X","leg3Z","headX","headY","tailY","bob"],bird:["wing0Z","wing1Z","headX","headY","bob"]},Me={torsoX:0,torsoZ:1,headX:2,headY:3,armLX:4,armLZ:5,armRX:6,armRZ:7,legLX:8,legLZ:9,legRX:10,legRZ:11,bob:12},Ae={leg0X:0,leg0Z:1,leg1X:2,leg1Z:3,leg2X:4,leg2Z:5,leg3X:6,leg3Z:7,headX:8,headY:9,tailY:10,bob:11},Ne={wing0Z:0,wing1Z:1,headX:2,headY:3,bob:4},We={cheer:{group:"human",clip:"Cheer_One_arm",source:"static/assets/human/animations/cheer-one-arms.glb",sha256:"9907b43132c15b5728a96f99bfd01808c06393ade80fb3dd955ae8276cb56927",sourceBytes:68852,duration:2.15,fps:20,frames:44,data:[-.221,.072,-.025,.182,-2.375,-.07,.122,-.212,-.054,-.147,.067,.112,0,-.223,.072,-.009,.185,-2.375,-.113,.098,-.216,-.054,-.147,.068,.111,0,-.225,.073,.005,.188,-2.38,-.149,.078,-.22,-.054,-.147,.068,.11,0,-.228,.074,.018,.19,-2.388,-.181,.057,-.224,-.054,-.148,.068,.109,0,-.23,.075,.028,.193,-2.4,-.217,.035,-.228,-.054,-.148,.069,.108,0,-.237,.079,.032,.195,-2.417,-.243,.02,-.233,-.053,-.148,.069,.107,0,-.247,.083,.035,.196,-2.431,-.259,.012,-.238,-.052,-.148,.068,.106,0,-.256,.087,.038,.196,-2.443,-.27,.005,-.244,-.049,-.149,.069,.104,0,-.267,.092,.044,.194,-2.451,-.28,-.002,-.25,-.047,-.149,.069,.103,-.001,-.28,.095,.053,.191,-2.451,-.289,-.012,-.254,-.043,-.15,.07,.102,-.001,-.295,.097,.074,.177,-2.432,-.281,-.035,-.254,-.038,-.149,.073,.101,-.001,-.307,.096,.095,.16,-2.413,-.251,-.058,-.253,-.034,-.148,.076,.102,-.002,-.318,.096,.115,.144,-2.396,-.217,-.08,-.252,-.031,-.146,.078,.103,-.002,-.327,.095,.135,.127,-2.379,-.183,-.101,-.252,-.027,-.144,.082,.105,-.002,-.336,.094,.154,.112,-2.364,-.153,-.122,-.25,-.024,-.142,.084,.107,-.003,-.342,.093,.172,.1,-2.354,-.129,-.138,-.248,-.02,-.14,.087,.109,-.003,-.341,.094,.18,.1,-2.355,-.134,-.142,-.247,-.017,-.138,.089,.11,-.003,-.337,.095,.175,.106,-2.366,-.151,-.144,-.246,-.015,-.138,.09,.111,-.003,-.331,.096,.166,.112,-2.383,-.17,-.146,-.245,-.014,-.138,.091,.111,-.003,-.326,.097,.154,.119,-2.403,-.191,-.148,-.244,-.012,-.137,.091,.112,-.003,-.321,.098,.142,.126,-2.427,-.213,-.149,-.243,-.012,-.138,.091,.112,-.003,-.316,.099,.129,.134,-2.452,-.235,-.15,-.242,-.011,-.138,.091,.112,-.003,-.31,.101,.116,.141,-2.477,-.254,-.15,-.24,-.011,-.138,.091,.112,-.003,-.304,.102,.105,.148,-2.5,-.271,-.15,-.238,-.011,-.137,.091,.113,-.003,-.299,.103,.102,.152,-2.516,-.279,-.147,-.236,-.01,-.136,.092,.115,-.003,-.297,.103,.112,.151,-2.515,-.275,-.134,-.233,-.011,-.134,.092,.117,-.002,-.296,.104,.127,.147,-2.507,-.267,-.119,-.231,-.012,-.131,.092,.12,-.002,-.295,.106,.145,.139,-2.49,-.248,-.107,-.228,-.013,-.128,.092,.123,-.002,-.296,.11,.161,.126,-2.476,-.229,-.103,-.225,-.015,-.127,.091,.125,-.002,-.297,.113,.174,.111,-2.462,-.212,-.101,-.222,-.016,-.126,.09,.126,-.001,-.294,.121,.181,.1,-2.445,-.198,-.103,-.219,-.018,-.126,.087,.127,-.001,-.287,.129,.177,.102,-2.446,-.186,-.104,-.214,-.019,-.128,.085,.126,-.001,-.28,.137,.171,.107,-2.455,-.175,-.105,-.209,-.02,-.129,.082,.125,-.001,-.272,.144,.164,.115,-2.468,-.165,-.105,-.205,-.021,-.132,.079,.124,-.001,-.263,.15,.155,.124,-2.486,-.157,-.104,-.2,-.021,-.134,.077,.123,-.001,-.249,.155,.144,.134,-2.513,-.154,-.099,-.198,-.021,-.135,.073,.122,-.001,-.242,.147,.12,.143,-2.51,-.14,-.072,-.198,-.025,-.137,.071,.12,-.001,-.237,.136,.094,.15,-2.493,-.12,-.04,-.199,-.029,-.138,.07,.119,-.001,-.234,.125,.069,.157,-2.474,-.099,-.005,-.201,-.033,-.14,.069,.118,-.001,-.23,.113,.045,.163,-2.453,-.08,.029,-.202,-.038,-.142,.069,.117,-.001,-.227,.102,.02,.169,-2.433,-.063,.063,-.204,-.042,-.143,.069,.116,-.001,-.223,.09,-.003,.173,-2.413,-.048,.095,-.205,-.047,-.144,.068,.114,-.001,-.221,.079,-.024,.177,-2.394,-.038,.122,-.208,-.051,-.146,.068,.113,0,-.221,.072,-.025,.182,-2.375,-.07,.122,-.212,-.054,-.147,.067,.112,0]},clap:{group:"human",clip:"Clapping",source:"static/assets/human/animations/clapping.glb",sha256:"4d603cf8b90b109950c82f73f11f00232c438670770a57a4ebb901a153319c5a",sourceBytes:61608,duration:1.458,fps:20,frames:30,data:[.014,0,-.053,0,-1.162,-.269,-1.161,.318,.001,-.024,.001,.024,0,.012,0,-.047,-.007,-1.17,-.207,-1.175,.244,.001,-.025,0,.024,.001,.007,-.001,-.036,-.023,-1.186,-.088,-1.2,.101,.001,-.027,0,.022,.004,.004,-.002,-.028,-.043,-1.196,.001,-1.219,-.003,.001,-.03,-.001,.019,.006,.006,-.003,-.032,-.061,-1.187,-.043,-1.213,.054,.002,-.032,-.001,.017,.005,.012,-.002,-.046,-.075,-1.161,-.199,-1.188,.239,.003,-.034,-.002,.014,.001,.015,-.001,-.052,-.083,-1.149,-.264,-1.178,.315,.004,-.036,-.003,.013,0,.013,0,-.049,-.085,-1.153,-.236,-1.185,.28,.005,-.038,-.004,.011,.001,.011,.003,-.044,-.084,-1.161,-.181,-1.197,.208,.005,-.039,-.005,.01,.002,.008,.005,-.038,-.081,-1.17,-.112,-1.211,.118,.006,-.039,-.005,.01,.004,.006,.007,-.032,-.078,-1.18,-.046,-1.225,.031,.007,-.04,-.006,.009,.005,.004,.008,-.028,-.077,-1.186,-.003,-1.233,-.024,.007,-.04,-.007,.009,.006,.007,.009,-.033,-.079,-1.178,-.063,-1.223,.047,.008,-.041,-.007,.008,.004,.014,.008,-.048,-.082,-1.148,-.235,-1.195,.255,.008,-.042,-.007,.007,.001,.015,.008,-.051,-.084,-1.142,-.264,-1.19,.291,.008,-.043,-.007,.007,0,.013,.008,-.047,-.085,-1.15,-.217,-1.198,.237,.008,-.042,-.007,.007,.002,.01,.007,-.041,-.087,-1.162,-.148,-1.209,.156,.007,-.042,-.007,.007,.003,.007,.006,-.034,-.09,-1.174,-.075,-1.221,.071,.007,-.042,-.006,.008,.004,.005,.004,-.029,-.093,-1.183,-.015,-1.231,.002,.006,-.041,-.006,.008,.006,.003,.003,-.027,-.094,-1.187,.012,-1.235,-.031,.006,-.04,-.005,.009,.006,.01,.002,-.041,-.086,-1.165,-.151,-1.203,.172,.005,-.038,-.005,.01,.003,.015,.002,-.052,-.073,-1.148,-.269,-1.179,.31,.005,-.036,-.004,.013,0,.014,.001,-.05,-.066,-1.151,-.25,-1.182,.286,.004,-.035,-.003,.014,.001,.012,0,-.047,-.064,-1.159,-.209,-1.188,.242,.003,-.034,-.002,.015,.002,.01,-.002,-.042,-.065,-1.168,-.154,-1.196,.184,.003,-.033,-.002,.016,.002,.008,-.004,-.037,-.065,-1.178,-.094,-1.205,.118,.002,-.033,-.001,.016,.004,.006,-.006,-.032,-.064,-1.187,-.038,-1.213,.057,.001,-.032,-.001,.016,.005,.004,-.006,-.028,-.059,-1.194,.003,-1.22,.009,.001,-.032,0,.017,.006,.003,-.006,-.027,-.049,-1.197,.021,-1.223,-.017,0,-.03,0,.018,.006,.014,0,-.053,0,-1.162,-.269,-1.161,.318,.001,-.024,.001,.024,0]},dance:{group:"human",clip:"Dance_Simple",source:"static/assets/human/animations/dance-simple.glb",sha256:"aa3e2b18ffac97ada71c2086f410d93fcd7735b6bdd338e5d4a3f63cbf260305",sourceBytes:60148,duration:1.208,fps:20,frames:25,data:[.041,-.136,.037,.008,-.891,.265,-.206,-.205,.008,-.045,-.058,.135,0,.043,-.131,.03,.01,-.879,.27,-.226,-.211,.003,-.034,-.059,.145,-.001,.052,-.115,.02,.008,-.859,.285,-.27,-.225,-.007,-.024,-.06,.151,-.004,.063,-.092,.009,.003,-.827,.304,-.331,-.243,-.02,-.017,-.063,.156,-.011,.072,-.065,-.002,0,-.784,.319,-.405,-.266,-.034,-.013,-.065,.16,-.026,.078,-.036,-.012,-.001,-.732,.33,-.486,-.29,-.048,-.015,-.066,.158,-.043,.081,-.005,-.021,0,-.676,.336,-.568,-.317,-.061,-.023,-.065,.15,-.049,.082,.027,-.029,.002,-.626,.337,-.642,-.341,-.074,-.036,-.064,.137,-.047,.082,.059,-.035,.006,-.587,.334,-.703,-.359,-.086,-.053,-.062,.118,-.029,.08,.089,-.04,.01,-.558,.33,-.748,-.37,-.094,-.073,-.058,.097,-.009,.077,.117,-.044,.014,-.54,.329,-.779,-.376,-.102,-.095,-.053,.077,.003,.074,.141,-.046,.015,-.533,.335,-.793,-.375,-.108,-.117,-.049,.059,.01,.072,.156,-.048,.012,-.534,.345,-.794,-.368,-.113,-.138,-.046,.042,.013,.07,.155,-.047,.01,-.547,.351,-.78,-.365,-.113,-.153,-.046,.027,.013,.069,.142,-.043,.01,-.571,.358,-.746,-.36,-.109,-.162,-.046,.017,.01,.072,.12,-.038,.011,-.609,.367,-.694,-.351,-.101,-.163,-.047,.012,.005,.074,.091,-.033,.011,-.659,.377,-.628,-.336,-.092,-.162,-.051,.01,-.006,.074,.057,-.028,.009,-.716,.383,-.555,-.316,-.082,-.161,-.054,.012,-.028,.072,.022,-.02,.008,-.774,.383,-.474,-.294,-.069,-.154,-.058,.02,-.048,.069,-.013,-.01,.007,-.827,.373,-.396,-.271,-.053,-.141,-.059,.033,-.05,.064,-.046,.001,.007,-.867,.351,-.334,-.25,-.037,-.123,-.06,.05,-.043,.058,-.076,.012,.007,-.891,.326,-.285,-.233,-.022,-.105,-.06,.069,-.032,.052,-.101,.022,.007,-.902,.301,-.247,-.219,-.009,-.087,-.06,.089,-.021,.046,-.12,.03,.008,-.904,.28,-.222,-.21,0,-.07,-.059,.108,-.01,.041,-.136,.037,.008,-.891,.265,-.206,-.205,.008,-.045,-.058,.135,0]}},Ke={idle:{group:"fox",clip:"Idle",source:"static/assets/fox/animations/idle.glb",sha256:"984b1c44b6ab6399e7f602692daf76c095aacfad9c636f11f7bfaaf2b2e21038",sourceBytes:51788,duration:1.625,fps:20,frames:34,data:[-.008,-.004,-.007,.004,.035,-.005,.035,.005,.011,0,-.149,0,-.008,-.004,-.008,.004,.035,-.005,.035,.005,.011,0,-.145,0,-.008,-.004,-.008,.004,.035,-.005,.035,.005,.013,0,-.136,-.001,-.008,-.004,-.008,.005,.036,-.005,.036,.005,.016,0,-.121,-.003,-.009,-.005,-.009,.005,.036,-.005,.036,.005,.02,0,-.102,-.005,-.009,-.005,-.009,.005,.037,-.005,.037,.005,.025,0,-.079,-.008,-.01,-.005,-.01,.005,.038,-.005,.038,.005,.03,0,-.053,-.01,-.011,-.005,-.011,.005,.039,-.006,.039,.006,.036,0,-.026,-.013,-.012,-.005,-.012,.005,.04,-.006,.04,.006,.041,0,.002,-.016,-.013,-.005,-.013,.005,.041,-.006,.041,.006,.047,0,.031,-.019,-.014,-.006,-.014,.006,.042,-.006,.042,.006,.052,0,.058,-.022,-.015,-.006,-.015,.006,.043,-.006,.043,.006,.058,0,.085,-.025,-.016,-.006,-.016,.006,.044,-.007,.044,.007,.062,0,.108,-.028,-.016,-.006,-.016,.006,.045,-.007,.045,.007,.066,0,.128,-.03,-.017,-.006,-.017,.006,.045,-.007,.045,.007,.069,0,.144,-.031,-.017,-.006,-.017,.006,.046,-.007,.046,.007,.071,0,.154,-.032,-.018,-.006,-.018,.006,.046,-.007,.046,.007,.072,0,.158,-.033,-.018,-.006,-.018,.006,.046,-.007,.046,.007,.072,0,.156,-.033,-.017,-.006,-.017,.006,.045,-.007,.045,.007,.07,0,.147,-.032,-.017,-.006,-.017,.006,.045,-.007,.045,.007,.067,0,.133,-.03,-.016,-.006,-.016,.006,.044,-.007,.044,.007,.064,0,.115,-.028,-.016,-.006,-.016,.006,.043,-.007,.043,.007,.059,0,.094,-.026,-.015,-.006,-.015,.006,.043,-.006,.043,.006,.054,0,.071,-.023,-.014,-.005,-.014,.005,.042,-.006,.042,.006,.049,0,.045,-.021,-.013,-.005,-.013,.005,.041,-.006,.041,.006,.044,0,.018,-.018,-.012,-.005,-.012,.005,.04,-.006,.04,.006,.039,0,-.009,-.015,-.011,-.005,-.011,.005,.039,-.006,.039,.006,.034,0,-.036,-.012,-.01,-.005,-.01,.005,.038,-.005,.038,.005,.029,0,-.061,-.009,-.01,-.005,-.01,.005,.037,-.005,.037,.005,.024,0,-.085,-.007,-.009,-.005,-.009,.005,.036,-.005,.036,.005,.019,0,-.106,-.005,-.009,-.005,-.008,.005,.036,-.005,.036,.005,.016,0,-.123,-.003,-.008,-.004,-.008,.004,.035,-.005,.035,.005,.013,0,-.137,-.002,-.008,-.004,-.008,.004,.035,-.005,.035,.005,.011,0,-.146,-.001,-.008,-.004,-.007,.004,.035,-.005,.035,.005,.011,0,-.149,0]},walk:{group:"fox",clip:"Walk",source:"static/assets/fox/animations/walk.glb",sha256:"4ae1ada4c1f5a31168539e6f53de9546121689320c9432121d20154a2542c6e7",sourceBytes:50468,duration:.917,fps:20,frames:19,data:[.247,-.01,-.184,.001,-.056,-.02,.042,.005,-.171,0,0,-.01,.22,-.026,-.133,-.009,-.14,-.043,.124,-.015,-.172,-.014,.024,-.013,.159,-.04,-.085,-.017,-.232,-.063,.183,-.031,-.172,-.027,.046,-.02,.056,-.049,-.039,-.023,-.311,-.072,.234,-.044,-.171,-.039,.063,-.028,-.118,-.047,.007,-.027,-.321,-.078,.276,-.05,-.171,-.044,.072,-.033,-.302,-.04,.055,-.029,-.295,-.079,.293,-.05,-.171,-.041,.074,-.033,-.357,-.031,.111,-.025,-.237,-.069,.245,-.042,-.171,-.035,.065,-.028,-.324,-.021,.185,-.015,-.141,-.05,.158,-.027,-.172,-.027,.047,-.021,-.28,-.009,.224,-.002,-.008,-.027,.046,-.006,-.172,-.016,.024,-.013,-.248,.001,.205,.014,.14,-.002,-.074,.017,-.172,-.002,0,-.01,-.232,.009,.087,.027,.247,.017,-.182,.039,-.172,.012,-.022,-.011,-.214,.016,-.077,.032,.3,.031,-.269,.058,-.171,.027,-.041,-.014,-.193,.022,-.241,.032,.324,.041,-.329,.07,-.171,.039,-.057,-.017,-.167,.026,-.363,.031,.336,.048,-.364,.078,-.171,.046,-.068,-.021,-.131,.03,-.386,.03,.326,.051,-.381,.079,-.171,.045,-.074,-.022,-.083,.03,-.338,.026,.285,.049,-.377,.077,-.171,.041,-.074,-.021,-.022,.024,-.318,.022,.218,.039,-.319,.066,-.171,.034,-.062,-.018,.055,.014,-.28,.016,.128,.022,-.197,.048,-.172,.025,-.043,-.014,.247,-.01,-.184,.001,-.056,-.02,.042,.005,-.171,0,0,-.01]},run:{group:"fox",clip:"Run",source:"static/assets/fox/animations/run.glb",sha256:"01afc506c2a74c5be2573d326b356d97e4d2a46f22bdef25019aab8d5685cf3f",sourceBytes:49428,duration:.542,fps:20,frames:12,data:[-.892,.004,-.58,-.004,.714,.01,.639,-.011,.015,0,0,.341,-.492,.006,-.184,-.005,.725,-.003,.584,.012,.038,0,0,.218,-.262,.005,.195,.003,.656,-.012,.477,.022,.172,0,0,.293,-.02,0,.329,.006,.534,-.029,.341,.033,.174,0,0,.32,.229,-.005,.278,.016,.307,-.072,.087,.065,.053,0,0,.258,-.032,-.024,.065,.044,.105,-.115,-.331,.112,-.097,0,0,.154,-.563,-.028,-.507,.057,-.088,-.046,-.805,.122,-.301,0,0,.051,-.751,-.015,-.826,.023,-.006,-.01,-.703,.064,-.398,0,0,.025,-.84,-.004,-.824,.006,.286,.002,-.208,.012,-.113,0,0,.091,-.86,.002,-.737,0,.524,.01,.111,-.002,.059,0,0,.2,-.875,.004,-.632,-.003,.66,.011,.429,-.005,.041,0,0,.297,-.892,.004,-.58,-.004,.714,.01,.639,-.011,.015,0,0,.341]},jump:{group:"fox",clip:"Jump",source:"static/assets/fox/animations/jump.glb",sha256:"3f236b302020471772d36d6c99bc4271470782cde119368c09a92cda78441109",sourceBytes:54892,duration:2.125,fps:20,frames:44,data:[.176,-.008,-.184,.001,.165,.001,.042,.005,-.171,0,0,-.01,.18,-.01,-.19,.003,.181,0,.057,.007,-.009,0,0,-.031,.182,-.011,-.197,.004,.198,-.002,.073,.009,.153,0,0,-.052,.183,-.013,-.205,.006,.215,-.003,.089,.011,.316,0,0,-.073,.184,-.015,-.214,.008,.233,-.005,.106,.013,.48,0,0,-.094,.185,-.018,-.223,.009,.251,-.006,.123,.016,.643,0,0,-.115,.185,-.02,-.233,.011,.27,-.008,.141,.018,.806,0,0,-.136,.187,-.02,-.236,.012,.282,-.009,.153,.019,.926,0,0,-.146,.141,-.012,-.239,.001,.231,-.001,.106,.006,.635,0,0,-.054,-.091,-.015,-.427,.002,.115,.005,-.011,-.003,.101,0,0,.151,-.218,-.024,-.541,.007,-.072,.006,-.28,.003,-.172,0,0,.372,-.399,-.039,-.568,.017,-.256,.007,-.58,.007,-.362,0,0,.592,-.478,-.031,-.471,.015,-.298,.008,-.612,.008,-.438,0,0,.764,-.554,-.024,-.39,.012,-.344,.008,-.652,.008,-.513,0,0,.936,-.628,-.017,-.343,.012,-.393,.008,-.699,.01,-.587,0,0,1.107,-.699,-.01,-.306,.012,-.446,.008,-.753,.011,-.659,0,0,1.278,-.576,-.012,-.152,.01,-.461,.007,-.755,.012,-.438,0,0,1.391,-.252,-.017,.099,.007,-.448,.004,-.715,.013,.081,0,0,1.446,.042,-.017,.309,.004,-.452,-.001,-.7,.015,.607,0,0,1.499,.274,-.013,.465,.003,-.481,-.007,-.715,.016,1.132,0,0,1.556,.435,-.009,.579,.003,-.545,-.015,-.759,.018,1.653,0,0,1.621,.397,.003,.54,-.004,-.518,-.058,-.672,.046,1.64,0,0,1.522,.285,.019,.436,-.015,-.465,-.118,-.544,.083,1.464,0,0,1.378,.155,.035,.309,-.027,-.426,-.187,-.428,.119,1.289,0,0,1.242,.012,.05,.169,-.039,-.404,-.263,-.326,.151,1.113,0,0,1.115,-.061,.051,.057,-.045,-.411,-.309,-.279,.165,.974,0,0,.989,-.017,.039,.047,-.033,-.457,-.259,-.339,.137,.935,0,0,.84,.06,.019,.055,-.017,-.513,-.183,-.428,.097,.925,0,0,.686,.116,.006,.042,-.005,-.568,-.109,-.515,.057,.827,0,0,.534,.143,.003,-.002,-.004,-.529,-.05,-.529,.025,.557,0,0,.385,.161,-.001,-.059,-.002,-.245,-.027,-.337,.016,.287,0,0,.237,.172,-.005,-.129,0,.031,-.011,-.1,.011,.017,0,0,.091,.175,-.009,-.188,.002,.175,-.001,.043,.006,-.158,0,0,-.016,.171,-.012,-.21,.004,.196,-.003,.062,.009,-.142,0,0,-.049,.167,-.014,-.222,.005,.204,-.004,.071,.011,-.13,0,0,-.066,.172,-.012,-.209,.004,.191,-.002,.061,.009,-.143,0,0,-.048,.175,-.01,-.196,.002,.178,0,.052,.007,-.157,0,0,-.03,.176,-.008,-.185,.001,.166,.001,.043,.005,-.17,0,0,-.012,.176,-.008,-.184,.001,.165,.001,.042,.005,-.171,0,0,-.01,.176,-.008,-.184,.001,.165,.001,.042,.005,-.171,0,0,-.01,.176,-.008,-.184,.001,.165,.001,.042,.005,-.171,0,0,-.01,.176,-.008,-.184,.001,.165,.001,.042,.005,-.171,0,0,-.01,.176,-.008,-.184,.001,.165,.001,.042,.005,-.171,0,0,-.01,.176,-.008,-.184,.001,.165,.001,.042,.005,-.171,0,0,-.01]}},Fe={hop:{group:"bird",clip:"Hop",source:"static/assets/bird/animations/hop.glb",sha256:"f315870bf538f79031f33279098a37f32c3607c5549f775c0931d0c47ca4dc9b",sourceBytes:53280,duration:.833,fps:20,frames:18,data:[-.675,.662,-.001,-.002,0,-.832,.818,.276,.02,-.02,-1.168,1.157,.674,.053,-.05,-1.274,1.268,.636,.034,-.049,-1.326,1.323,.063,-.032,-.004,-1.447,1.445,-.41,-.035,.063,-1.46,1.458,-.449,-.026,.124,-1.445,1.442,-.327,-.012,.16,-1.417,1.415,-.029,-.002,.167,-1.34,1.337,.419,-.002,.146,-1.217,1.214,.796,-.002,.101,-1.098,1.093,.904,-.002,.035,-1.071,1.063,.825,-.002,-.023,-1.216,1.207,.575,-.002,-.046,-1.25,1.241,.364,-.002,-.046,-1.004,.991,.213,-.002,-.031,-.767,.753,.068,-.002,-.011,-.675,.662,-.001,-.002,0]},flap:{group:"bird",clip:"Flap",source:"static/assets/bird/animations/flap.glb",sha256:"9e0eb76dbd17029af3eef85a10d0180da3c0f6faaac0baaf8f9b1a47db200cd8",sourceBytes:50560,duration:.542,fps:20,frames:12,data:[-2.539,2.539,.065,0,0,-2.371,2.371,.067,0,0,-1.929,1.929,.072,0,0,-1.29,1.291,.078,0,0,-.668,.668,.085,0,0,-.257,.257,.089,0,0,-.133,.134,.091,0,0,-.312,.312,.089,0,0,-.757,.757,.084,0,0,-1.396,1.397,.077,0,0,-2.02,2.02,.071,0,0,-2.539,2.539,.065,0,0]}};function Te(e,a,l){let h=Y0[e.group].length,p=e.frames-1,u=a%e.duration;u<0&&(u+=e.duration);let s=u/e.duration*p,g=Math.floor(s)%p,v=(g+1)%p,c=s-Math.floor(s),m=g*h,f=v*h,d=e.data;for(let L=0;L<h;L+=1)l[L]=d[m+L]+(d[f+L]-d[m+L])*c}export{J0 as a,Q as b,e0 as c,se as d,le as e,ce as f,ue as g,fe as h,de as i,me as j,ve as k,pe as l,A0 as m,N0 as n,he as o,ke as p,Oe as q,we as r,ye as s,Z0 as t,Re as u,Ce as v,Y0 as w,Me as x,Ae as y,Ne as z,We as A,Ke as B,Fe as C,Te as D};
