import{Ic as t,Jd as b,Ld as P,Pc as x,Tc as i,Wc as m,Xb as g,_b as l,_c as w,fd as y}from"./chunk-YCMARKHQ.js";import{j as a}from"./chunk-6QGVJXV6.js";import{c as h}from"./chunk-OVH7SH3I.js";h();var T=`
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  vec2 rot(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
  vec3 diskColor(float t) {
    vec3 hot = vec3(1.0, 0.96, 0.88);
    vec3 mid = vec3(1.0, 0.62, 0.26);
    vec3 cool = vec3(0.78, 0.2, 0.08);
    vec3 c = mix(hot, mid, smoothstep(0.0, 0.3, t));
    return mix(c, cool, smoothstep(0.3, 1.0, t));
  }
`,r=3,d=9;function _(e){let o=new y;o.visible=!1,o.rotation.z=.1;let p=new i(e(new P(1,48,32)),e(new x({color:"#000000"})));p.renderOrder=0,o.add(p);let n=e(new m({uniforms:{uTime:{value:0},uCam:{value:new t}},transparent:!0,depthWrite:!1,side:g,blending:l,vertexShader:`
        varying vec2 vP;
        varying vec3 vW;
        varying vec3 vTan;
        void main() {
          vP = position.xy;
          vec4 w = modelMatrix * vec4(position, 1.0);
          vW = w.xyz;
          vTan = normalize((modelMatrix * vec4(-position.y, position.x, 0.0, 0.0)).xyz);
          gl_Position = projectionMatrix * viewMatrix * w;
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform vec3 uCam;
        varying vec2 vP;
        varying vec3 vW;
        varying vec3 vTan;
        ${T}
        void main() {
          float r = length(vP);
          float t = clamp((r - ${r.toFixed(1)}) / ${(d-r).toFixed(1)}, 0.0, 1.0);
          // Keplerian: inner gas orbits faster.
          vec2 p = rot(vP, -uTime * 2.2 / pow(r / ${r.toFixed(1)}, 1.5));
          float n = noise(p * 1.6) * 0.55 + noise(p * 4.5 + 7.0) * 0.3 + noise(vec2(r * 6.0, 0.0) + p * 0.3) * 0.15;
          // Doppler beaming: approaching side is brighter.
          vec3 viewDir = normalize(uCam - vW);
          float beam = pow(clamp(1.0 + 0.5 * dot(vTan, viewDir), 0.25, 1.5), 2.0);
          float edge = smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.7, 1.0, t));
          float bright = (0.35 + 0.8 * n) * beam * (1.3 - t);
          gl_FragColor = vec4(diskColor(t) * bright * edge, 1.0);
        }
      `})),s=new i(e(new b(r,d,256,8)),n);s.rotation.x=-Math.PI/2,s.renderOrder=1,o.add(s);let u=e(new m({uniforms:{uTime:{value:0}},transparent:!0,depthWrite:!1,blending:l,vertexShader:`
        varying vec2 vP;
        void main() {
          vP = position.xy;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform float uTime;
        varying vec2 vP;
        ${T}
        void main() {
          float r = length(vP);
          float a = atan(vP.y, vP.x);
          // Photon ring near 1.5 Rs.
          float ring = exp(-pow((r - 1.52) / 0.035, 2.0)) * 0.85;
          // Lensed far side of the disk: arcs above and below the shadow.
          float band = smoothstep(1.55, 1.75, r) * (1.0 - smoothstep(2.3, 3.4, r));
          float arc = pow(abs(sin(a)), 1.6);
          vec2 p = rot(vP, uTime * 0.6) * 2.2;
          float n = 0.55 + 0.6 * noise(p + vec2(r * 3.0));
          float t = clamp((r - 1.6) / 1.8, 0.0, 1.0);
          vec3 col = diskColor(t) * band * arc * n * 0.7 + vec3(1.0, 0.85, 0.65) * ring;
          gl_FragColor = vec4(col, 1.0);
        }
      `})),v=new i(e(new w(8,8)),u);v.renderOrder=2,o.add(v);let M=[{name:a("궁수자리 A*"),at:new t(0,3.6,0)},{name:a("사건의 지평선"),at:new t(0,-2.9,0)},{name:a("강착 원반"),at:new t(d-1.2,0,0)}],c=new t;return{group:o,labels:M,update(f,C){n.uniforms.uTime.value=f,u.uniforms.uTime.value=f,C.getWorldPosition(c),n.uniforms.uCam.value.copy(c),v.lookAt(c)}}}export{_ as a};
