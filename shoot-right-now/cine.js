/* 지금 바로 쏴! — acted story scenes (v170).
   A scene is a list of shots played in the mission's own street before it
   starts, with the game's soldiers and vehicles as the cast. rail.js owns the
   stage crew (cineOpen, cineStep and the kit `C`); this file is the script.
   build(C) places the cast and returns the shots, in order:
     { t: seconds, say: [[at, who, ko, en, until], …], cam: [from, to] or
       (k, t) => [x, y, z, lookX, lookY, lookZ, fov], on(): cut to it,
       step(k, t, dt), ev: [[at, fn], …], fade: "in" | "out" | "both" }
   who is a key of MGStory.cast. The full dialogue stays in story.js: the
   replay menu reads it from there. +z is north, up the boulevard; +x is left
   on screen when the camera looks north. */
(function () {
  const S = {};

  /* 1-1 서울 함락 */
  S[6] = {
    build(C) {
      const PI = Math.PI;
      /* ---- the last wall: sandbags and concrete across the boulevard ---- */
      const Z = -11;
      const wall = [[-4.6, 2.6], [-1.75, 2.6], [1.45, 3.1], [4.9, 2.6]].map((b) => C.bags(b[0], Z, b[1], 3)).concat([C.jersey(-7.2, Z + 0.3, 2.2), C.jersey(7.4, Z + 0.3, 2.2), C.crate(3.4, Z - 2.1, 0.4), C.crate(-3.2, Z - 2.1, -0.3), C.crate(-3.0, Z - 2.1, 0.1, 0.62)]);
      const up = (v) => wall.forEach((g) => { g.visible = v; });   /* it goes up once the people are through */
      const kang = C.man("kang", 7, -26, 0), park = C.man("park", -1.7, Z - 0.95, 0), kim = C.man("kim", 1.35, Z - 0.95, 0), me = C.man("me", -0.1, Z - 3.6, 0);
      const line = [C.man("rok", -4.9, Z - 1, 0), C.man("rok", -3.9, Z - 1, 0.1), C.man("rok", 4.4, Z - 1, 0), C.man("rok", 5.5, Z - 1, -0.1)];
      const mp = C.man("rok", -5.6, -16, 0);
      /* ---- people running for the river ---- */
      const run = []; for (let i = 0; i < 9; i++) run.push(C.man("civ", -4.4 + (i * 2.3) % 8.8, 2 + i * 1.7, PI));
      /* ---- the armoured column ---- */
      const tk = [C.tank(1.2, 15, PI), C.tank(-4.6, 21, PI)], cha = C.man("cha", 0, 0, PI);
      const inf = []; for (let i = 0; i < 10; i++) inf.push(C.man(i % 4 === 3 ? "nkt" : "nk", i % 2 ? 4.5 : -1.7, 12 + i * 1.35, PI));
      const jets = [C.jet(), C.jet(), C.jet()];
      const all = (l, f) => l.forEach(f);
      const only = (...g) => { C.showOnly([].concat(...g)); };
      const ours = [kang, park, kim, me].concat(line);

      return [
        /* 1. dawn over the boulevard: jets come in over the gate, the city burns */
        { t: 6.4, fade: "in", card: 3.3,
          on() {
            up(false); only(run, jets, ours); kang.at(2.6, Z - 1.6, 0); all(ours, (a) => a.pose("hold"));
            run.forEach((a, i) => { a.at(-4.2 + (i * 2.3) % 8.4, 4 + i * 2.2, PI); a.go(a.x + (i % 3 - 1), -40, 4.2 + (i % 4) * 0.35); });
            jets.forEach((j, i) => { j.position.set(-10 + i * 10, 27 - i * 1.5, 190 + i * 9); j.rotation.set(0.05, PI, 0); }); C.sfx("wail");
          },
          cam: [[2, 25, -50, 0, 12, 40, 46], [-0.6, 12.5, -23, 0, 7, 26, 46]], ease: "out",
          step(k, t, dt) { jets.forEach((j) => { j.position.z -= dt * 50; j.position.y += dt * 0.8; }); },
          ev: [[0.7, () => C.boom(-26, 5, 60, 2.6)], [1.5, () => C.boom(22, 4, 74, 3)], [2.4, () => C.sfx("whoosh")], [3.0, () => C.boom(-19, 7, 38, 2.4)], [4.1, () => C.boom(27, 6, 44, 2.6)], [5.4, () => C.boom(8, 3, 62, 2.2)]],
          say: [[3.2, "hq", "전 부대에 알린다. 적이 휴전선 전역에서 기습 남침했다!", "All units. The enemy has crossed the border along the whole front!", 6.4]] },

        /* 2. street level: people run past the lens as a shell lands behind them */
        { t: 4.2,
          on() {
            up(false); only(run, mp); mp.at(3.3, -14.8, 0.25); mp.pose("wave");
            run.forEach((a, i) => { const x = [-3.4, -1.9, -0.6, 2.2, -2.7, -0.7, 2.0, -3.5, -1.5][i];   /* past the lens, never through it */ a.at(x, -3.5 + i * 1.35, PI); a.go(x + (x < 0.7 ? -0.5 : 0.5), -46, 4.4 + (i % 3) * 0.5); });
          },
          cam: [[0.9, 0.85, -19.2, 0.2, 1.75, -2, 48], [0.5, 1.05, -20.9, 0.1, 1.7, -2, 48]], hand: 0.05,
          ev: [[1.0, () => { C.boom(-5.4, 1, 3.5, 2.4); C.shake(0.32); }], [1.15, () => run.forEach((a) => a.flinch())], [2.6, () => { C.boom(6, 1.4, 11, 2); C.shake(0.14); }]] },

        /* 3. Private Kim behind the bags, looking up at a red sky */
        { t: 4.6,
          on() { up(true); only(ours); kang.at(6.8, Z - 1.9, -PI / 2); kim.at(1.35, Z - 0.95, 0.12); kim.pose("kneel"); kim.tremble = 1; park.pose("kneel"); me.at(-0.2, Z - 2.6, 0.3); me.pose("hold"); all(line, (a) => a.pose("kneel")); kang.go(2.75, Z - 1.35, 2.2); },
          cam: [[0.3, 1.75, Z + 2.5, 1.3, 1.42, Z - 1, 34], [0.62, 1.62, Z + 1.7, 1.33, 1.46, Z - 1, 32]], hand: 0.012,
          step(k, t) { kim.head(t < 1.5 ? 0.1 : -0.42 * Math.min(1, (t - 1.5) / 0.6) * (t > 3.6 ? Math.max(0, 1 - (t - 3.6) / 0.5) : 1), t < 3.6 ? 0.12 * Math.sin(t * 1.3) : 0.75 * Math.min(1, (t - 3.6) / 0.5)); },
          ev: [[0.5, () => C.boom(-14, 5, 34, 1.6)], [1.5, () => C.sfx("whoosh")], [2.6, () => C.shake(0.08)]],
          say: [[0.35, "kim", "소, 소대장님… 이거 훈련 아닙니까? 하늘이 온통 빨갛습니다.", "L-Lieutenant… this isn't a drill, is it? The whole sky is red.", 4.5]] },

        /* 4. Lieutenant Kang drops down beside him, a hand on his shoulder */
        { t: 4.6,
          on() { only(ours); kim.at(1.35, Z - 0.95, 0.35); kim.pose("kneel"); kim.head(0, 0.7); me.at(-3.2, Z - 2.4, 0); kang.at(2.45, Z - 1.15, -1.45); kang.pose("kneel"); kang.arm("R", [-1.25, 0.25, 0.3]); },
          cam: [[-0.1, 1.72, Z + 0.95, 2.0, 1.48, Z - 1.05, 38], [0.15, 1.68, Z + 0.7, 2.05, 1.5, Z - 1.05, 36]], hand: 0.01,
          step(k, t) { kim.tremble = Math.max(0, 1 - t / 2.4); kim.head(t > 2.8 ? 0.22 * Math.sin((t - 2.8) * 7) * Math.max(0, 1 - (t - 2.8) / 1.2) : 0, 0.7); },
          say: [[0.3, "kang", "훈련 아니다. 김 일병, 숨 크게 쉬고 총 꽉 잡아.", "It's not. Breathe, Kim. Hold that rifle tight.", 4.5]] },

        /* 5. the column: a track rolls through the frame, boots behind it */
        { t: 3.0,
          on() {
            only(tk, inf, cha); tk[0].position.set(1.2, 0.3, 9.5); tk[1].position.set(-4.6, 0.3, 17); all(tk, (g) => { g.userData.v = 2.1; }); C.sfx("motor");
            cha.ride(tk[0], -0.5, 1.72, -0.42); cha.pose("proud"); inf.forEach((a, i) => { a.at(i % 2 ? 4.3 : -1.7, 6.5 + i * 1.3, PI); a.pose("hold"); a.go(a.x, -40, 2.1); });
          },
          cam: [[4.6, 0.62, -0.6, 1.9, 1.15, 7.6, 44], [4.2, 0.78, -1.5, 1.6, 1.5, 4.4, 44]], hand: 0.03,
          step(k, t, dt) { all(tk, (g) => { g.position.z -= g.userData.v * dt; }); C.shake(0.05); if (Math.random() < dt * 14) C.dust(1.2 + (Math.random() - 0.5) * 3.4, tk[0].position.z + 2.6); } },

        /* 6. Colonel Cha stands in the hatch and speaks to the city */
        { t: 5.6,
          on() { cha.arm("R", [-0.5, 0, 0.2]); },
          cam: (k) => { const z = tk[0].position.z; return [2.0 - k * 0.5, 2.05 + k * 0.1, z - 4.9 + k * 0.7, 1.55, 2.95, z + 0.2, 36]; }, hand: 0.02,
          step(k, t, dt) {
            all(tk, (g) => { g.position.z -= 1.5 * dt; }); if (Math.random() < dt * 8) C.dust(1.2 + (Math.random() - 0.5) * 3.4, tk[0].position.z + 2.8);
            const q = Math.max(0, Math.min(1, (t - 2.3) / 0.7)), e = q * q * (3 - 2 * q); cha.arm("R", [-0.5 - e * 1.35, 0, 0.2 + e * 0.5]); cha.head(-0.06, 0.3 * Math.sin(t * 0.9));
          },
          ev: [[1.4, () => C.boom(-15, 6, 26, 2)], [3.6, () => C.boom(16, 7, 30, 2.2)]],
          say: [[0.3, "cha", "서울 시민 여러분, 저항은 무의미하다. 해가 지기 전에 이 도시는 우리 것이 된다.", "People of Seoul, resistance is pointless. By sunset this city is ours.", 5.5]] },

        /* 7. Sergeant Park has heard enough */
        { t: 3.6,
          on() { only(ours); park.at(-1.7, Z - 0.95, 0.1); park.pose("aim"); kim.at(1.35, Z - 0.95, 0); kim.pose("aim"); kim.head(0, 0); kang.at(2.9, Z - 2.0, 0); kang.pose("hold"); me.at(-0.2, Z - 2.6, 0); },
          cam: [[-0.5, 1.5, Z + 1.75, -1.68, 1.72, Z - 1, 36], [-0.85, 1.56, Z + 1.5, -1.68, 1.76, Z - 1, 35]], hand: 0.012,
          step(k, t) { const q = t < 0.9 ? 0 : Math.min(1, (t - 0.9) / 0.35); park.aim = 1 - q * 0.9; park.head(-0.04 * q, 0.55 * q); if (t > 2.7) { park.aim = Math.min(1, (t - 2.7) / 0.3); park.head(0, 0.55 * Math.max(0, 1 - (t - 2.7) / 0.3)); } },
          say: [[0.5, "park", "말 많은 놈이네. 소대장님, 명령만 주십쇼.", "Chatty one, isn't he. Your orders, sir.", 3.5]] },

        /* 8. the whole wall from behind, the column at the far end of the street */
        { t: 5.6,
          on() {
            only(ours, tk, inf); tk[0].position.set(1.6, 0.3, 12); tk[1].position.set(-3.4, 0.3, 18); inf.forEach((a, i) => { a.at(i % 2 ? 5.6 : -0.9 - (i % 3), 9 + i * 1.5, PI); a.pose("hold"); a.go(a.x, -4, 1.5); });
            kang.at(0.2, Z - 2.1, 0); kang.pose("hold"); kang.arm("R", null); me.at(-3.4, Z - 4.6, 0); me.pose("hold"); me.go(-0.75, Z - 1.35, 2.0);
            line[0].at(-7.5, Z - 6.5, 0); line[0].go(-4.9, Z - 1, 3.6); line[1].at(-6.4, Z - 7.6, 0); line[1].go(-3.9, Z - 1, 3.6); line[2].at(7, Z - 6.5, 0); line[2].go(4.4, Z - 1, 3.6); line[3].at(8, Z - 7.6, 0); line[3].go(5.5, Z - 1, 3.6); all(line, (a) => a.pose("hold"));
          },
          cam: [[-1.9, 1.5, Z - 7.2, 0.2, 1.9, Z + 4, 44], [-0.6, 3.5, Z - 8.4, 0.2, 1.5, Z + 9, 44]], hand: 0.01,
          step(k, t, dt) { all(tk, (g) => { g.position.z -= 1.0 * dt; }); const q = Math.max(0, Math.min(1, (t - 0.5) / 0.4)) * Math.max(0, Math.min(1, (3.4 - t) / 0.4)); kang.arm("R", q > 0.02 ? [-0.3 - q * 1.25, 0, 0.1] : null); },
          ev: [[0.6, () => C.boom(-13, 6, 20, 2)], [2.8, () => C.boom(14, 5, 26, 2.2)], [4.4, () => { C.boom(-7.5, 1, 1, 2); C.shake(0.14); }]],
          say: [[0.35, "kang", "시민들이 한강을 건널 시간을 번다. 우리가 마지막 벽이다.", "We buy the people time to cross the Han. We are the last wall.", 5.5]] },

        /* 9. you step up to the wall */
        { t: 3.4,
          on() { only(ours, tk, inf); me.at(-0.1, Z - 1.0, 0.0); me.pose("hold"); kang.at(1.0, Z - 1.5, -0.15); all(line, (a) => { a.stop(); a.pose("aim"); }); line[0].at(-4.9, Z - 1, 0); line[1].at(-3.9, Z - 1, 0); line[2].at(4.4, Z - 1, 0); line[3].at(5.5, Z - 1, 0); },
          cam: [[-1.35, 1.8, Z + 1.9, -0.05, 1.66, Z - 1, 34], [-0.95, 1.72, Z + 1.45, -0.05, 1.7, Z - 1, 33]], hand: 0.01,
          step(k, t) { me.head(t < 0.8 ? 0.2 * (1 - t / 0.8) : 0, 0); me.aim = Math.max(0, Math.min(1, (t - 2.3) / 0.4)); },
          say: [[0.3, "me", "…알겠습니다. 끝까지 버티겠습니다.", "…Understood. We'll hold as long as it takes.", 3.3]] },

        /* 10. "weapons ready": every rifle comes up, then the first shots */
        { t: 3.4, fade: "out",
          on() { only(ours, tk, inf); all(ours, (a) => { a.pose("hold"); a.aim = 0; }); kang.at(2.7, Z - 1.0, 0); all(tk, (g, i) => { g.position.z -= 2; }); },
          cam: [[-7.0, 1.95, Z + 1.7, 3, 1.35, Z - 1.4, 38], [-6.3, 1.8, Z + 1.35, 3, 1.4, Z - 1.3, 38]], hand: 0.012,
          step(k, t, dt) { ours.forEach((a, i) => { a.aim = Math.max(0, Math.min(1, (t - 0.9 - i * 0.07) / 0.22)); }); if (t > 2.1) ours.forEach((a) => { if (Math.random() < dt * 5) a.fire(); }); all(tk, (g) => { g.position.z -= 0.8 * dt; }); },
          ev: [[0.95, () => C.sfx("reload")], [2.4, () => { C.boom(-3, 1, Z + 6, 1.8); C.shake(0.3); }]],
          say: [[0.15, "kang", "좋아. 전원, 사격 준비!", "Good. Everyone — weapons ready!", 2.4]] }
      ];
    }
  };

  /* ---- shared by the scenes below ---- */
  const PI = Math.PI, sm = (t, a, b) => { const q = Math.max(0, Math.min(1, (t - a) / (b - a))); return q * q * (3 - 2 * q); };
  const all = (l, f) => l.forEach(f);
  const crew = (C) => { C.even = true; return { kang: C.man("kang", 0, 0, 0), park: C.man("park", 0, 0, 0), kim: C.man("kim", 0, 0, 0), me: C.man("me", 0, 0, 0) }; };
  const many = (C, n, who, o) => { const l = []; for (let i = 0; i < n; i++) l.push(C.man(typeof who === "function" ? who(i) : who, 0, 0, 0, Object.assign({ mute: 1 }, o))); return l; };
  const only = (C) => (...g) => C.showOnly([].concat(...g));
  const aimAll = (l, t, a) => l.forEach((m, i) => { m.aim = sm(t, a + i * 0.08, a + 0.25 + i * 0.08); });

  /* ---- (v190) shared camera framing helpers: for every acted ending ----
     Each takes the kit's actors (C.man(...)) and returns a shot's `cam`:
     (k, t) => [x, y, z, lookX, lookY, lookZ, fov]. Call camKit(C) at the top of
     build(C) so they know the kit in use. */
  let CK = null;
  const camKit = (C) => { CK = C; return C; };
  /* 1. otsBrief(speaker, listener, o) — over-the-shoulder briefing / radio:
     past the speaker's shoulder to the listener's face. o: side 1|-1 flips the
     shoulder, d distance behind the speaker (1.85), off off-shoulder offset
     (1.42: the speaker sits at the frame edge), push (0.28), f fov (38),
     dy camera height over his eyes (0.16) */
  function otsBrief(speaker, listener, o) {
    const q = o || {}, side = q.side == null ? 1 : q.side, d0 = q.d == null ? 1.85 : q.d, off = q.off == null ? 1.42 : q.off, push = q.push == null ? 0.28 : q.push, f = q.f || 38, dy = q.dy == null ? 0.16 : q.dy;
    return (k) => {
      const ax = speaker.m.position.x, az = speaker.m.position.z, bx = listener.m.position.x, bz = listener.m.position.z, L = Math.hypot(bx - ax, bz - az) || 1, dx = (bx - ax) / L, dz = (bz - az) / L, s2 = side * off, D = d0 - push * k;
      return [ax - dx * D + dz * s2, CK.eye(speaker) + dy, az - dz * D - dx * s2, bx + dz * s2 * 0.1, CK.eye(listener) - 0.1, bz - dx * s2 * 0.1, f];
    };
  }
  /* 2. closeUp(actor, o) — close on a face and what he carries. o: side angle
     off straight-on in rad (0.3), dist (1.45), yOff camera height about the
     eyes (0), up lifts the look point to take in the sky (0), push (0.22), f (32) */
  function closeUp(actor, o) {
    const q = o || {}, side = q.side == null ? 0.3 : q.side, dist = q.dist == null ? 1.45 : q.dist, push = q.push == null ? 0.22 : q.push, f = q.f || 32, yOff = q.yOff || 0, up = q.up || 0;
    const face = CK.face(actor, side, dist, { f: f, push: push, dy: yOff, ly: yOff * 0.5 + up });
    return (k) => face(k);
  }
  /* 3. heroLow(actor, o) — low-angle victory shot: down on the heels in front
     of him, looking up at his face and the sky. o: side angle off his facing
     (0), dist (2.2), low camera height (0.62), f (46), push (0.16), lift slow
     tilt up (0.3) */
  function heroLow(actor, o) {
    const q = o || {}, side = q.side || 0, d = q.dist || 2.2, low = q.low == null ? 0.62 : q.low, f = q.f || 46, push = q.push == null ? 0.16 : q.push, lift = q.lift == null ? 0.3 : q.lift;
    return (k) => {
      const px = actor.m.position.x, pz = actor.m.position.z, w = actor.m.rotation.y + side, D = d - push * k, ey = CK.eye(actor);
      return [px + Math.sin(w) * D, low + 0.1 * k, pz + Math.cos(w) * D, px, ey + 0.1 + lift * k * 0.5, pz, f];
    };
  }
  /* 4. panWide(from, to, o) — a wide, slow sweep between two marks, each
     [x, y, z, lookX, lookY, lookZ, fov]. o: ease "smooth" | "out" | "linear",
     push (0: narrows the fov over the move) */
  function panWide(from, to, o) {
    const q = o || {}, ease = q.ease || "smooth", push = q.push || 0, f0 = from[6] || 46, f1 = (to[6] || f0) - push;
    return (k) => {
      const e = ease === "out" ? 1 - (1 - k) * (1 - k) : ease === "linear" ? k : k * k * (3 - 2 * k);
      return [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e, from[2] + (to[2] - from[2]) * e, from[3] + (to[3] - from[3]) * e, from[4] + (to[4] - from[4]) * e, from[5] + (to[5] - from[5]) * e, f0 + (f1 - f0) * e];
    };
  }
  /* 5. snapShake(target, o) — a snap cut with a short punch-in and shake that
     calms down: an ambush, a blast, a shell landing. target: an actor or a
     base mark [x, y, z, lookX, lookY, lookZ, fov]. o: amp shake (0.18), zoom
     punch-in (1.22), hitT seconds to calm (0.5); for an actor also side
     (0.24), dist (2.8), f (44), push (0.12, ratio); for a mark push is metres
     drifted toward the look point over the shot (0.5) */
  function snapShake(target, o) {
    const q = o || {}, amp = q.amp == null ? 0.18 : q.amp, zoom = q.zoom == null ? 1.22 : q.zoom, hitT = q.hitT == null ? 0.5 : q.hitT, f = q.f || 44;
    const act = target && target.m ? target : null, mark = act ? null : target, base = act ? CK.face(act, q.side == null ? 0.24 : q.side, q.dist || 2.8, { f: f, push: q.push == null ? 0.12 : q.push }) : null, push = act ? 0 : (q.push == null ? 0.5 : q.push);
    return (k, t) => {
      const tt = t || 0, e = Math.max(0, 1 - tt / hitT), s = amp * e * e, v = (base ? base(k) : mark.slice(0, 7)).slice();
      if (push) { const dx = v[3] - v[0], dy = v[4] - v[1], dz = v[5] - v[2], L = Math.hypot(dx, dy, dz) || 1, p = push * k; v[0] += dx / L * p; v[1] += dy / L * p; v[2] += dz / L * p; }
      v[0] += Math.sin(tt * 71) * s; v[1] += Math.cos(tt * 83) * s * 0.8; v[2] += Math.sin(tt * 59 + 1) * s * 0.5;
      v[3] += Math.sin(tt * 67 + 2) * s * 0.7; v[4] += Math.cos(tt * 77) * s; v[5] += Math.sin(tt * 61) * s * 0.5;
      v[6] = (v[6] || f) * (1 + (zoom - 1) * e);
      return v;
    };
  }

  /* 1-2 대전: the refugee train */
  S[7] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C), Z = -66;
      const mom = C.man("civ", 0, 0, 0, { skin: "civ2" }), kid = C.man("civ", 0, 0, 0, { skin: "civ4", s: 0.66, mute: 1 });
      const folk = many(C, 9, "civ"); folk[2].m.scale.multiplyScalar(0.68); folk[6].m.scale.multiplyScalar(0.7);
      const train = C.train(["loco", "box", "box", "box"], "rok", 14, Z, PI / 2), rail = C.track(0, Z, 44, PI / 2), st = C.board("대전역", "DAEJEON STN", "DAEJEON STATION · 피난 열차", "#2a5a8a", 4.4, 1.3, -6.2, 3.0, Z + 2.6, 0);
      const box = C.own(C.crate(-3.4, -57, 0.2)), box2 = C.own(C.crate(-4.5, -57.4, -0.4)), box3 = C.own(C.crate(-4.4, -57.4, 0.1, 0.56)), set = [train, rail, st, box, box2, box3];
      const bikes = [0, 1, 2].map(() => C.prop("moto", 0, 0, PI)), rid = bikes.map(() => C.man("nk", 0, 0, 0, { mute: 1 })), apc = C.prop("apc", 0, 0, PI), inf = many(C, 6, "nk");
      const board = (v) => folk.forEach((a, i) => { a.at(-9 + (i * 2.9) % 13, -52 - (i % 3) * 1.6, PI); a.go(1.2 + (i % 3) * 0.9, Z + 1.7, v + (i % 3) * 0.25); });
      /* once the talk begins the crowd keeps to the platform, clear of the lens */
      const back = (v) => folk.forEach((a, i) => { a.at(-11 + (i * 2.9) % 10, -60.6 - (i % 3) * 1.1, 1.4); a.go(4 + (i % 3) * 0.9, Z + 1.9, v + (i % 3) * 0.2); });
      let puff = 0; const steam = (dt) => { puff -= dt; if (puff < 0) { puff = 0.12; C.smoke(6 - Math.random() * 14, 0.7, Z + 1.7, 0.6, 0xe8ecee, 0.7); } };
      return Object.assign([
        { t: 5.4, fade: "in", card: 3.4,
          on() { show(set, folk, us, mom); board(1.7); kang.at(3.4, -61.6, PI); kang.pose("wave"); park.at(-1.6, -60.6, 2.6); me.at(5.6, -59, PI); kim.at(-3.4, -56.6, 0.1); kim.pose("sit"); mom.at(-7, -58, 1.4); C.sfx("whoosh"); },
          cam: [[7.4, 9.5, -46, 0, 1.4, -66, 46], [3.2, 4.2, -51.5, -1.2, 2.0, -66, 46]], ease: "out", step: (k, t, dt) => steam(dt), ev: [[1.2, () => C.sfx("bell")]] },
        { t: 4.4,
          on() { show(set, folk, kim, me); back(1.5); kim.at(-3.4, -56.6, 0.15); kim.pose("sit"); kim.gun(false); kim.head(0.34, 0); me.at(3.0, -60, PI); },
          cam: C.face(kim, 0.32, 2.3, { f: 36 }), hand: 0.01, step(k, t, dt) { steam(dt); kim.head(t < 0.9 ? 0.36 : 0.36 - 0.4 * sm(t, 0.9, 1.6), 0); },
          say: [[0.7, "kim", "서울을… 정말 내준 겁니까?", "Did we really… give up Seoul?", 4.3]] },
        { t: 5.8,
          on() { show(set, folk, kim, park); back(1.4); kim.head(-0.1, 0.55); park.at(-0.6, -58.4, -1.2); park.pose("hold"); park.go(-2.5, -57.0, 1.7); },
          cam: [[-3.7, 1.75, -53.6, -2.9, 1.42, -57, 38], [-3.3, 1.62, -54.1, -2.85, 1.4, -57, 37]], hand: 0.01,
          step(k, t, dt) { steam(dt); if (!park.to) { park.yaw = -0.55; park.head(0.1, -0.5); park.arm("R", t > 1.6 && t < 4.8 ? [-1.0, 0.2, 0.55] : null); } kim.head(-0.12 + 0.18 * sm(t, 4.3, 5), 0.55); },
          say: [[0.6, "park", "내준 게 아니라 잠깐 맡겨둔 거다. 이자까지 쳐서 돌려받을 거야.", "We didn't give it up. We lent it. We'll take it back with interest.", 5.7]] },
        { t: 5.4,
          on() { show(set, folk, kang, me); back(1.6); kang.at(-7.4, -59.4, 1.5); kang.pose("hold"); kang.go(2.6, -58.9, 1.75); me.at(5.2, -61, 2.4); },
          cam: (k) => [kang.x + 2.7, 1.62, -56.0, kang.x + 0.25, 1.55, -59.6, 40], hand: 0.022, step(k, t, dt) { steam(dt); kang.head(0, -0.35 * sm(t, 0.4, 1) + 0.8 * sm(t, 2.8, 3.4)); },
          say: [[0.3, "kang", "피난 열차가 아직 대전역에 있다. 열차가 떠날 때까지 적을 묶어둔다.", "The refugee train is still at the station. We pin the enemy here until it leaves.", 5.2]] },
        { t: 4.0,
          on() { show(set, folk, kang, mom); back(1.4); kang.at(2.6, -58.9, -1.5); kang.pose("hold"); mom.at(-5.2, -57.6, 1.6); mom.go(1.35, -58.75, 4.0); },
          cam: C.over(kang, mom, 1, { f: 40, off: 1.45 }), hand: 0.02, step(k, t, dt) { steam(dt); if (!mom.to) { mom.yaw = 1.65; mom.arm("L", [-1.1 + Math.sin(t * 9) * 0.12, 0, 0.1]); mom.arm("R", [-1.2 + Math.sin(t * 8) * 0.12, 0, 0.1]); } },
          say: [[0.7, "civ", "군인 아저씨들, 우리 애가 아직 역 안에 있어요!", "Please, my child is still inside the station!", 3.9]] },
        { t: 4.8,
          on() { show(set, folk, kang, mom, me); mom.at(1.35, -58.75, 1.65); mom.arm("L", [-0.9, 0, 0.1]); mom.arm("R", [-0.9, 0, 0.1]); kang.at(2.6, -58.9, -1.5); me.at(4.3, -60.6, -0.6); me.pose("hold"); },
          cam: C.over(mom, kang, -1, { f: 40, off: 1.7 }), hand: 0.012, step(k, t, dt) { steam(dt); kang.head(t > 0.4 && t < 1.2 ? 0.12 : 0, t > 3 ? -0.9 * sm(t, 3, 3.5) : 0); if (t > 3.3 && !me.to && me.z > -61) me.go(-1.5, -64.2, 4.6); },
          say: [[0.3, "kang", "걱정 마십시오. 한 사람도 두고 가지 않습니다.", "Don't worry. We're not leaving anyone behind.", 4.6]] },
        { t: 4.8,
          on() { show(train, rail, st, folk.slice(0, 5), mom, kid, me, kang); all(folk, (a, i) => { a.at(1.6 + (i % 3), Z + 1.9, PI); }); me.at(-8.2, -62.6, 1.3); me.pose("hold"); me.gun(false); me.go(-2.6, -60.4, 3.9); kid.at(-7.4, -62.2, 1.3); kid.go(0.75, -59.0, 3.7); mom.at(1.35, -58.75, -1.9); kang.at(3.6, -58.2, -1.4); },
          cam: (k) => { const x = Math.min(kid.x, 0.9); return [x + 0.7, 1.28, -55.0, x + 0.2, 1.1, kid.z, 42 - k * 4]; }, hand: 0.014, step(k, t, dt) { steam(dt); mom.p = t > 2.3 ? "carry" : "free"; if (t > 2.4) { mom.low = sm(t, 2.4, 2.8) * 0.9; mom.head(0.3, 0); } else { mom.arm("L", [-1.2, 0, 0.5]); mom.arm("R", [-1.2, 0, 0.5]); } if (!kid.to) kid.p = "carry"; if (!me.to) me.yaw = 1.1; },
          ev: [[3.2, () => C.sfx("bell")], [3.7, () => C.sfx("whoosh")]] },
        { t: 4.6,
          on() { show(bikes, rid, apc, inf); all(bikes, (g, i) => { g.position.set(-3.0 + i * 2.6, 0.3, -27 + (i % 2) * 3.4); C.go(g, 0, 0, -5.4 - i * 0.3); rid[i].ride(g, 0, 0.78, -0.25); rid[i].pose("drive"); rid[i].gun(false); }); apc.position.set(1.4, 0.3, -20); C.go(apc, 0, 0, -4.4); all(inf, (a, i) => { a.at(i % 2 ? 4.4 : -2.4, -23 + i * 1.5, PI); a.go(a.x, -70, 3.4); }); C.sfx("motor"); },
          cam: [[-0.6, 0.55, -52, 0.4, 1.5, -30, 40], [-0.9, 0.7, -54.5, 0.4, 1.5, -34, 42]], hand: 0.03, step(k, t, dt) { C.shake(0.03); if (Math.random() < dt * 10) C.dust(1.4, apc.position.z + 3); },
          say: [[0.3, "hq", "적 선두 엑스포로 진입. 지연전 개시하라.", "Enemy column entering Expo-ro. Begin the delaying action.", 4.4]] },
        { t: 5.0, fade: "out",
          on() { show(set, us); C.go(train, 2.6, 0, 0); all(us, (a, i) => { a.at(-3.6 + i * 2.3, -60.5 - (i % 2) * 1.0, 0); a.pose("hold"); a.gun(true); a.go(-3.3 + i * 2.1, -54.6 - (i % 2) * 0.7, 2.9); }); C.sfx("whoosh"); },
          cam: [[1.6, 0.85, -49.0, -0.2, 1.8, -62, 42], [4.6, 1.5, -51.4, -1.4, 1.5, -56, 42]], hand: 0.012, step(k, t, dt) { steam(dt); if (Math.random() < dt * 20) C.smoke(12 - Math.random() * 3, 4.8, Z, 1.1, 0x4a4a4c, 2.0); if (t > 2.3) { all(us, (a) => { if (a.p !== "aim" && !a.to) a.pose("hold"); }); aimAll(us, t, 2.5); } },
          ev: [[2.6, () => C.sfx("reload")], [3.6, () => { C.boom(-7, 1, -47, 1.8); C.shake(0.2); }]],
          say: [[0.3, "kang", "열차가 떠난다! 여기서 버틴다!", "The train is leaving! We hold here!", 3.6]] }
      ]);
    }
  };

  /* 1-3 대구: the river his grandfather held */
  S[8] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C), Z = -56;
      const wall = [-5.2, -2.6, 0.2, 3.0, 5.6].map((x, i) => C.own(C.bags(x, Z, 2.6, i === 2 ? 2 : 3))), cr = [C.own(C.crate(-4.2, Z - 2.4, 0.3)), C.own(C.crate(4.6, Z - 2.2, -0.2)), C.own(C.crate(4.5, Z - 2.2, 0.1, 0.56))], jeep = C.prop("jeep", 7.6, -61, 0.25), set = wall.concat(cr, [jeep]);
      const men = many(C, 8, "rok"), sack = C.own(C.bags(0, 0, 0.62, 1)), hel = [C.prop("heli", 0, 0, PI), C.prop("heli", 0, 0, PI)]; all(hel, (g) => g.scale.setScalar(1.6));
      const dig = () => all(men, (a, i) => { a.at([-6.2, -5.0, -3.4, 4.2, 5.4, 6.6, -7.4, 7.2][i], Z - 0.95 - (i > 5 ? 3 : 0), i % 3 ? 0 : 0.5); a.pose(i > 5 ? "carry" : i % 2 ? "kneel" : "hold"); if (i > 5) { a.gun(false); a.go(i === 6 ? 5 : -5, Z - 3.8, 1.5); } });
      return [
        { t: 6.4, fade: "in", card: 3.3,
          on() { show(set, men, us); dig(); kang.at(1.8, Z - 1.6, 0); park.at(-0.4, Z - 0.9, 0); kim.at(0.8, Z - 0.9, 0); me.at(2.8, Z - 3.2, 0.2); },
          cam: [[-7, 15, -84, 0, 7, -20, 48], [-2.5, 5.2, -70.5, 0.6, 2.2, -40, 46]], ease: "out", ev: [[1.4, () => C.boom(-34, 6, 60, 2.6)], [3.6, () => C.boom(26, 5, 70, 2.4)]],
          say: [[3.0, "hq", "낙동강이 마지막 자연 방어선이다. 대구가 뚫리면 부산까지 막을 곳이 없다.", "The Nakdong is the last natural line. If Daegu falls, nothing stops them before Busan.", 6.4]] },
        { t: 5.2,
          on() { show(set, men, park, kim, sack); dig(); park.at(-1.9, Z - 2.6, 0.7); park.gun(false); park.pose("carry"); park.go(0.2, Z - 0.85, 1.5); kim.at(1.5, Z - 1.0, -0.6); kim.pose("kneel"); },
          cam: [[-0.7, 1.35, Z + 2.5, 0.4, 1.35, Z - 1, 38], [-0.35, 1.45, Z + 2.1, 0.35, 1.45, Z - 1, 36]], hand: 0.012,
          step(k, t) { const c = !park.to; if (!c) { sack.position.set(park.x + Math.sin(park.yaw) * 0.5, 1.02, park.z + Math.cos(park.yaw) * 0.5); } else { park.yaw = 0; const q = sm(t, 1.9, 2.3); sack.position.set(0.2, 1.02 - q * 0.18, Z + 0.02 - 0.3 * (1 - q)); if (t > 2.3) { park.p = "hold"; park.arm("R", t < 3.4 ? [-1.05 + 0.12 * Math.sin(t * 16), 0, 0.1] : null); } } },
          ev: [[2.3, () => C.sfx("hit")]],
          say: [[1.6, "park", "옛날에도 여기서 버텼다더라. 우리 할아버지 얘기다.", "They held here once before, you know. My grandfather did.", 5.1]] },
        { t: 3.6, on() { show(set, men, park, kim, sack); park.at(0.2, Z - 0.9, 0.5); park.pose("hold"); kim.at(1.6, Z - 1.0, -1.1); kim.pose("hold"); },
          cam: C.over(park, kim, -1, { f: 38 }), hand: 0.01, step(k, t) { kim.head(-0.08, 0.1); },
          say: [[0.3, "kim", "병장님 할아버님도 군인이셨습니까?", "Your grandfather was a soldier too, Sergeant?", 3.5]] },
        { t: 5.6, on() { show(set, men, park, kim, sack); park.at(0.2, Z - 0.9, 0.35); park.pose("hold"); park.gun(false); kim.at(1.6, Z - 1.1, -1.1); },
          cam: C.face(park, 0.35, 2.0, { f: 34, push: 0.24 }), hand: 0.008, step(k, t) { park.head(-0.06, 0.5 * (1 - sm(t, 1.8, 2.8)) - 0.1); },
          say: [[0.3, "park", "그래. 그 양반이 지킨 강이다. 손자가 내줄 순 없지.", "He was. He held this river. His grandson's not giving it away.", 5.5]] },
        { t: 4.2, on() { show(set, us, men, hel); dig(); kang.at(1.2, Z - 1.8, 0); kang.pose("hold"); park.at(-0.6, Z - 0.9, 0); park.gun(true); park.pose("hold"); kim.at(0.5, Z - 0.9, 0); kim.pose("hold"); me.at(2.4, Z - 0.9, 0); me.pose("hold"); all(hel, (g, i) => { g.position.set(-3 + i * 7, 29 + i * 2, 20 + i * 8); g.rotation.set(0.14, PI, 0); C.go(g, i ? -0.5 : 0.4, -0.9, -11); }); C.sfx("wail"); },
          cam: [[-1.5, 1.35, Z - 5.2, 0.6, 5.2, Z + 20, 44], [-0.8, 1.5, Z - 5.6, 0.6, 6.6, Z + 18, 44]], hand: 0.014, step(k, t) { us.forEach((a) => a.head(-0.32 * sm(t, 0.8, 1.4), 0)); kang.arm("R", t > 1.2 ? [-1.75, 0, 0.1] : null); },
          say: [[0.5, "kang", "적 헬기가 고가도로를 넘어올 거다. 하늘 잘 봐.", "Their gunships will come in over the flyover. Watch the sky.", 4.1]] },
        { t: 3.6, on() { show(set, us, men); me.at(3.6, Z - 3.4, -0.3); me.pose("hold"); me.go(2.2, Z - 1.0, 2.6); kang.at(0.9, Z - 1.6, 0.2); },
          cam: [[3.3, 1.62, Z + 2.2, 2.3, 1.66, Z - 1.2, 38], [3.0, 1.62, Z + 1.8, 2.15, 1.7, Z - 1, 36]], hand: 0.01, step(k, t) { if (!me.to) { me.yaw = 0; me.aim = sm(t, 2.2, 2.6); me.head(-0.2 * sm(t, 1.4, 2), 0); } },
          say: [[0.4, "me", "고가도로 쪽은 제가 맡겠습니다.", "I'll take the flyover.", 3.4]] },
        { t: 4.8, fade: "out",
          on() { show(set, us, men.slice(0, 6), hel); dig(); all(men, (a, i) => { if (i < 6) a.pose("aim"); }); all(us, (a, i) => { a.at(-1.6 + i * 1.25, Z - 1, 0); a.pose("aim"); }); all(hel, (g, i) => { g.position.set(-4.5 + i * 9, 8.4 + i * 1.4, -18 + i * 7); g.rotation.set(0.2, PI, 0); C.go(g, 0, 0.35, -13.5); }); C.sfx("wail"); },
          cam: [[-5.4, 1.15, Z - 4.4, 0.6, 4.0, Z + 12, 50], [-4.6, 1.2, Z - 5.0, 0.4, 5.4, Z + 8, 52]], hand: 0.02,
          step(k, t, dt) { if (t > 0.7) us.concat(men.slice(0, 6)).forEach((a) => { if (Math.random() < dt * 4.5) a.fire(); }); if (t > 1.4) { us.forEach((a) => a.head(0.1, 0)); } C.shake(t > 1.6 && t < 3.2 ? 0.05 : 0); if (Math.random() < dt * 7 && t > 1.6) C.dust((Math.random() - 0.5) * 12, Z - 1 - Math.random() * 4); },
          ev: [[1.5, () => { C.boom(-6.5, 1, Z + 6, 1.8); C.shake(0.3); }], [2.3, () => { C.boom(6.8, 1, Z + 3.5, 2); C.shake(0.34); }]] }
      ];
    }
  };

  /* 1-4 광주: rain, and the youngest goes first */
  S[9] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C), Z = -58;
      const jeep = C.prop("jeep", 0.2, Z - 1.2, 0), map = C.card(0.95, 0.62, 0xe8dcb8, (g, w, h) => { g.fillStyle = "#e4d8b0"; g.fillRect(0, 0, w, h); g.strokeStyle = "#7a9a6a"; g.lineWidth = 5; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, 20 + i * 26); g.bezierCurveTo(70, i * 34, 160, 60 + i * 12, 256, 10 + i * 30); g.stroke(); } g.strokeStyle = "#c8321e"; g.lineWidth = 9; g.beginPath(); g.moveTo(30, 20); g.bezierCurveTo(20, 90, 60, 140, 150, 130); g.stroke(); }), men = many(C, 6, "rok");
      const civ = C.man("civ2", 0, 0, 0, { skin: "civ3" }), folk = many(C, 5, "civ"), cha = C.man("cha", 0, 0, PI), inf = many(C, 10, (i) => (i % 4 === 3 ? "nkt" : "nk")), apc = C.prop("apc", 0, 0, PI), lamp = [C.beam(-5, 7, -34, 12, 2.0), C.beam(6, 7, -30, 12, 2.0)];
      map.position.set(0.2, 1.5, Z + 0.95); map.rotation.set(-1.5, 0, PI);
      const boltT = (t, a) => { if (t > a && t < a + 0.06) C.flash(0.35, "#cfe0ff"); };
      return Object.assign([
        { t: 5.6, fade: "in", card: 3.3, on() { show(us, jeep, map, men); kang.at(0.2, Z + 2.3, PI); kang.pose("hold"); park.at(-1.3, Z + 1.3, 1.5); kim.at(1.75, Z + 1.3, -1.5); me.at(2.6, Z - 0.6, -0.8); all(men, (a, i) => a.at(i % 2 ? 7 : -7, -66 + i * 3.4, 0)); },
          cam: [[7, 14, -86, 0, 4, -30, 48], [3.2, 4.6, -66.5, 0.2, 1.4, -55, 44]], ease: "out", step: (k, t) => boltT(t, 1.7), ev: [[2.1, () => C.boom(-30, 5, 40, 2)]],
          say: [[2.8, "hq", "적 한 개 대대가 호남으로 우회했다. 광주 시내 진입 중!", "An enemy battalion swung west. It's entering Gwangju!", 5.6]] },
        { t: 4.6, on() { show(us, jeep, map); kang.at(0.2, Z + 2.2, PI); kang.gun(false); kang.arm("R", [-0.95, 0, 0.1]); kang.arm("L", [-0.8, 0, 0.1]); kang.head(0.42, 0); park.at(-1.35, Z + 1.35, 1.45); kim.at(1.75, Z + 1.4, -1.45); park.head(0.35, 0); kim.head(0.35, 0); },
          cam: [[1.1, 2.75, Z - 1.5, 0.2, 1.62, Z + 1.7, 42], [0.7, 2.5, Z - 1.0, 0.2, 1.68, Z + 1.9, 40]], hand: 0.012, step(k, t) { kang.head(0.42 - 0.4 * sm(t, 2.4, 2.9), 0); kang.arm("R", [-0.95 + 0.1 * Math.sin(t * 3), 0.25 * Math.sin(t * 1.4), 0.1]); },
          say: [[0.3, "kang", "방어선을 옆으로 돌아왔다… 머리 쓰는 놈이 있군.", "They went around us… someone over there can think.", 4.5]] },
        { t: 5.4, on() { show(cha, inf, apc, lamp); cha.at(-0.4, -36, PI); cha.pose("proud"); cha.go(-0.4, -60, 1.35); apc.position.set(3.4, 0.3, -26); C.go(apc, 0, 0, -1.5); all(inf, (a, i) => { a.at(i % 2 ? -3.2 - (i % 3) * 0.7 : 1.6 - (i % 3) * 0.5, -32.6 + i * 1.2, PI); a.go(a.x, -70, 1.35); }); C.sfx("motor"); },
          cam: C.face(cha, 0.3, 2.3, { f: 38, push: 0.16 }), hand: 0.016, step(k, t) { lamp[0].rotation.set(0.4, 0, 0.35 * Math.sin(t)); lamp[1].rotation.set(0.3, 0, -0.3 * Math.sin(t * 0.8 + 1)); cha.head(0, 0.35 * Math.sin(t * 0.8)); boltT(t, 3.1); },
          say: [[0.4, "cha", "남쪽 군대는 정면만 보더군. 등 뒤가 텅 비었어.", "The southern army only ever looks ahead. Its back was wide open.", 5.3]] },
        { t: 4.2, on() { show(us, civ, folk, jeep); kang.at(0.6, Z + 2.4, 0.2); kang.gun(true); civ.at(-2.6, Z + 13, PI); civ.go(-0.4, Z + 4.7, 4.4); all(folk, (a, i) => { const x = [-7, -5, 5.2, 6.6, 8][i]; a.at(x, Z + 14 + i, PI); a.go(x, -80, 4 + i * 0.2); }); park.at(4.4, Z + 2.6, 0); kim.at(5.6, Z + 1.7, 0.1); me.at(7, Z, 0); },
          cam: C.over(kang, civ, 1, { f: 42 }), hand: 0.02, step(k, t) { if (!civ.to) { civ.yaw = PI - 0.4; civ.arm("R", t < 3.6 ? [-1.5, 0.6, 1.0] : null); } },
          say: [[0.9, "civ2", "광장 쪽에 아직 사람들이 남아 있어요!", "There are still people down by the square!", 4.1]] },
        { t: 5.2, on() { show(us, jeep, men); kang.at(0, Z + 4.2, PI); kang.pose("hold"); park.at(-1.5, Z + 2.0, 0); kim.at(-1.0, Z + 0.4, 0); me.at(3.4, Z + 0.6, 0); all(men, (a, i) => a.at(-4.4 + i * 1.75, Z - 0.4 - (i % 2), 0)); all(us, (a) => a.pose("hold")); },
          cam: C.face(kang, -0.4, 2.3, { f: 38 }), hand: 0.012, step(k, t) { const q = sm(t, 0.4, 0.8) * (1 - sm(t, 1.8, 2.2)); kang.arm("L", q > 0.02 ? [-1.5 * q, 0, 0.5 * q] : null); kang.head(0, 0.3 * Math.sin(t * 1.3)); boltT(t, 2.7); },
          say: [[0.3, "kang", "금남로를 따라 밀고 들어간다. 시민 오사는 절대 금지다.", "We push up Geumnam-ro. Not one civilian gets hit.", 5.1]] },
        { t: 4.6, on() { show(us, men, jeep); kim.at(0.2, Z + 1.6, 0); kim.go(0.2, Z + 3.1, 0.75); kang.at(3.0, Z + 3.4, -1.8); },
          cam: C.face(kim, 0.18, 2.1, { f: 36, push: 0.2 }), hand: 0.01, step(k, t) { kim.head(0.25 * (1 - sm(t, 0.6, 1.3)), 0); },
          say: [[1.0, "kim", "…이번엔 제가 앞장서겠습니다.", "…I'll take point this time.", 4.5]] },
        { t: 3.6, on() { show(us, men, jeep); park.at(-1.3, Z + 2.2, 0.75); kim.at(0.2, Z + 3.1, 0); },
          cam: C.face(park, -0.42, 2.5, { f: 42 }), hand: 0.01, step(k, t) { park.head(-0.05, 0); park.arm("R", t > 1.4 && t < 2.8 ? [-1.1, 0.2, 0.3] : null); if (t > 1.6) kim.jolt = Math.max(kim.jolt, t < 1.7 ? 0.3 : 0); },
          say: [[0.2, "park", "허, 우리 막내 많이 컸네.", "Well. Look who grew up.", 3.5]] },
        { t: 5.0, fade: "out", on() { show(us, men); kim.at(0, -61, 0); park.at(-1.7, -62.4, 0); me.at(1.7, -62.4, 0); kang.at(0.1, -63.8, 0); all(us, (a) => { a.pose("hold"); a.go(a.x, -30, 2.2); }); all(men, (a, i) => { a.at(i % 2 ? 5.4 : -5.4, -62 - i * 1.4, 0); a.go(a.x, -30, 2.2); }); C.sfx("reload"); },
          cam: (k) => [0.7 - k * 0.5, 0.95 + k * 0.35, kim.z + 4.6 - k * 1.4, 0, 1.45, kim.z - 0.6, 42], hand: 0.02, step(k, t, dt) { aimAll([kim, park, me, kang], t, 2.6); boltT(t, 1.4); boltT(t, 3.9); if (t > 3.6 && Math.random() < dt * 9) kim.fire(); }, ev: [[1.5, () => C.boom(18, 9, -100, 1)]],
          say: [[0.5, "me", "막내 뒤는 제가 봅니다. 갑시다!", "I've got his back. Let's go!", 3.2]] }
      ], { light: 1.3, lamp: 0.9 });
    }
  };

  /* 1-5 경주: one more photograph */
  S[10] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C), Z = -58;
      const obs = C.prop("observatory", 6.2, -47.5, 0, 0.62), photo = C.card(0.34, 0.26, 0xf4f0e4, (g, w, h) => { g.fillStyle = "#f6f2e6"; g.fillRect(0, 0, w, h); g.fillStyle = "#8ac0e8"; g.fillRect(16, 14, w - 32, h - 44); g.fillStyle = "#6a9a4a"; g.fillRect(16, h - 74, w - 32, 44); g.fillStyle = "#b8ab90"; g.beginPath(); g.moveTo(150, h - 60); g.lineTo(166, 60); g.lineTo(196, 60); g.lineTo(214, h - 60); g.fill(); g.fillStyle = "#2a3a6a"; g.fillRect(70, 90, 30, 62); g.fillStyle = "#f0c8a0"; g.fillRect(72, 66, 26, 26); g.fillStyle = "#222"; g.fillRect(70, 60, 30, 10); });
      const cha = C.man("cha", 0, 0, PI), gun = C.prop("art", 0, 0, PI, "spg"), inf = many(C, 5, "nk"), men = many(C, 4, "rok"), cam0 = C.crate(0.1, -51.6, 0), cam1 = C.crate(0.1, -51.6, 0.1, 0.56); C.own(cam0); C.own(cam1);
      return [
        { t: 5.6, fade: "in", card: 3.3, on() { show(us, obs, men); all(us, (a, i) => { a.at(-2.4 + i * 1.5, -66 - (i % 2) * 1.2, 0); a.pose("hold"); a.go(a.x, -54, 1.5); }); all(men, (a, i) => { a.at(i % 2 ? 6.6 : -6.6, -66 - i * 2, 0); a.go(a.x, -50, 1.5); }); },
          cam: [[8, 15, -88, -2, 5, -20, 48], [2.6, 3.4, -73, 0.8, 2.4, -44, 44]], ease: "out",
          say: [[2.7, "hq", "적이 동해안을 따라 경주까지 내려왔다.", "The enemy has come down the east coast as far as Gyeongju.", 5.5]] },
        { t: 5.8, on() { show(kim, obs, photo, park); park.at(-1.6, Z - 3.4, 0.4); park.go(0.7, Z - 0.3, 1.0); kim.at(2.2, Z, 0.55); kim.pose("hold"); kim.gun(false); kim.arm("R", [-1.25, 0.15, 0.05]); },
          cam: [[1.05, 2.0, Z - 1.5, 3.1, 1.7, Z + 3, 38], [1.35, 1.95, Z - 1.3, 4.3, 2.3, Z + 5, 40]], hand: 0.01,
          step(k, t) { const y = kim.m.rotation.y; photo.position.set(kim.x + Math.sin(y - 0.55) * 0.82, 1.72, kim.z + Math.cos(y - 0.55) * 0.82); photo.rotation.set(0, y + PI - 0.25, 0); kim.head(0.12 - 0.3 * sm(t, 2.6, 3.2), 0); },
          say: [[0.5, "kim", "수학여행 때 여기 와봤는데… 첨성대 앞에서 사진도 찍었습니다.", "I came here on a school trip… I've got a photo in front of the observatory.", 5.7]] },
        { t: 4.6, on() { show(kim, obs, photo, park); park.at(0.7, Z + 0.1, 2.2); park.pose("hold"); kim.at(2.3, Z, -2.2); kim.arm("R", [-0.8, 0, 0.1]); },
          cam: C.two(park, kim, 1, 3.1, { f: 38 }), hand: 0.01, step(k, t) { photo.position.set(1.75, 1.3, Z - 0.42); photo.rotation.set(0.35, 2.9, 0); park.head(t < 1.2 ? 0.2 : 0, 0); kim.head(0, 0.05); },
          say: [[0.3, "park", "그럼 이번엔 지켜낸 기념으로 한 장 더 찍자.", "Then let's take another one, the day we saved it.", 4.5]] },
        { t: 4.6, on() { show(us, obs, cam0, cam1); all(us, (a, i) => { a.at(1.2 + i * 0.98, -55.4 - (i % 2) * 0.35, PI); a.pose("hold"); a.gun(i !== 2); }); park.arm("L", [-0.6, 0, 1.1]); kim.pose("free"); me.at(5.1, -52.5, PI); me.go(4.15, -55.4, 3.2); },
          cam: [[2.9, 1.55, -59.7, 3.0, 1.75, -54, 42], [2.9, 1.55, -59.4, 3.0, 1.75, -54, 41]],
          step(k, t) { if (!me.to) me.yaw = PI; kim.arm("R", t > 1.6 ? [-2.5, 0, 0.35] : null); if (t > 2.7 && t < 2.76) C.flash(0.95); }, ev: [[1.5, () => C.sfx("ting")], [2.1, () => C.sfx("ting")], [2.7, () => C.sfx("reload")], [4.0, () => { C.boom(-24, 3, 10, 2); C.shake(0.16); all(us, (a) => a.flinch()); }]],
          say: [[0.5, "park", "자, 웃어!", "Smile, everybody!", 2.4]] },
        { t: 5.2, on() { show(cha, gun, inf); gun.position.set(2.6, 0.3, -26); cha.at(-0.5, -31, PI); cha.pose("proud"); all(inf, (a, i) => { a.at(-4.4 + i * 2.6, -23 + (i % 2) * 2, PI); }); C.sfx("motor"); },
          cam: C.face(cha, 0.42, 2.5, { f: 40, dx: -0.4 }), hand: 0.012, step(k, t) { cha.arm("R", t > 2.4 && t < 4.4 ? [-1.7 * sm(t, 2.4, 2.9), 0, 0.15] : [-0.2, 0, 0.1]); cha.head(-0.05, 0.25 * (1 - sm(t, 1.2, 2))); },
          say: [[0.3, "cha", "천 년 된 돌탑이라… 포탄 한 발이면 끝이다.", "A thousand-year-old tower… one shell and it's gravel.", 5.1]] },
        { t: 5.8, on() { show(us, obs, men); kang.at(3.4, -55.6, 0.1); kang.pose("hold"); park.at(1.6, -56.6, 0.3); park.pose("hold"); kim.at(4.9, -56.8, -0.2); kim.pose("hold"); all(us, (a) => a.gun(true)); me.at(0.2, -57.6, 0.3); all(men, (a, i) => a.at(-5 - (i % 2), -58 + i * 2, 0)); },
          cam: [[1.9, 1.25, -52.6, 3.5, 1.62, -55.6, 40], [2.3, 1.35, -53.1, 3.5, 1.64, -55.6, 37]], hand: 0.01, step(k, t) { kang.head(-0.12 * (1 - sm(t, 2.8, 3.4)), 0.6 * (1 - sm(t, 2.6, 3.3))); },
          say: [[0.3, "kang", "천 년을 버틴 탑이다. 하루쯤 더 못 버티겠나. 탑 근처 사격은 신중히.", "It's stood a thousand years. It can stand one more day. Careful with your fire near it.", 5.8]] },
        { t: 5.2, fade: "out", on() { show(us, obs, men); all(us, (a, i) => { a.at(-2.2 + i * 1.6, -59 - (i % 2), 0); a.pose("hold"); }); all(men, (a, i) => { a.at(i % 2 ? 6.4 : -5.4, -60 - i, 0); a.go(a.x, -40, 3.6); }); },
          cam: (k) => [-4.2 + k * 1.4, 1.35, Math.max(-53.6, kang.z + 3.4), 0.2, 1.6, kang.z - 1.0, 44], hand: 0.014, step(k, t) { if (t > 1.4 && !kim.to && kim.z < -58) { all(us, (a, i) => a.go(a.x + 0.4, -38, 3.1 + i * 0.1)); } kim.head(0, 0); },
          ev: [[1.0, () => C.sfx("reload")], [2.4, () => { C.boom(-6.6, 1, -46, 1.8); C.shake(0.26); }]],
          say: [[0.3, "me", "알겠습니다.", "Copy.", 3.4]] }
      ];
    }
  };

  /* 1-6 강릉: the harbour empties */
  S[21] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const truck = C.truck(-4.6, -64, 0.1), folk = many(C, 8, "civ"), gran = folk[0], kid = C.man("civ", 0, 0, 0, { s: 0.66, skin: "civ1", mute: 1 }), cr = [C.own(C.crate(6.6, -52, 0.2)), C.own(C.crate(7.6, -52.6, -0.4)), C.own(C.crate(7.0, -52.3, 0, 0.56)), C.own(C.crate(8.3, -51.6, 0.6))], pines = [[-7.6, -33, 6.6], [-6.4, -28, 7.4], [-8.4, -24, 6], [-3.8, -22, 7], [3.6, -21, 7.2], [6.6, -27, 6.4], [8, -33, 6.8]].map((q) => C.prop("pine", q[0], q[1], q[2], q[2]));
      const bikes = [0, 1, 2, 3].map(() => C.prop("moto", 0, 0, PI)), rid = bikes.map(() => C.man("nk", 0, 0, 0, { mute: 1 })), cha = C.man("cha", 0, 0, PI), jeep = C.prop("jeep", 0, 0, PI), inf = many(C, 4, "nk"), men = many(C, 4, "rok");
      const huddle = () => all(folk, (a, i) => { a.at(6.0 + (i % 4) * 0.85, -53.5 - ((i / 4) | 0) * 0.9, i % 2 ? 0.3 : -0.3); a.pose("hide"); a.low = 0.8; });
      return [
        { t: 6.4, fade: "in", card: 3.3, on() { show(us, folk, truck, men, cr); huddle(); kang.at(-1.5, -57, 0); park.at(0.4, -58, 0.4); kim.at(1.8, -56.4, 0.8); me.at(-0.4, -60, 0); all(men, (a, i) => a.at(-3 + i * 2, -51, 0)); },
          cam: [[22, 11, -78, 4, 2, -30, 48], [10.5, 5.2, -65, 2, 1.4, -48, 46]], ease: "out",
          say: [[2.6, "hq", "동해안을 따라 내려오는 적을 강릉 해변에서 막아라. 항구가 넘어가면 남쪽이 무너진다.", "Hold the east coast at Gangneung beach. If the harbour falls, the south falls with it.", 6.4]] },
        { t: 5.2, on() { show(cha, jeep, inf, pines, bikes, rid); jeep.position.set(2.6, 0.3, -31); cha.at(0.4, -33.5, PI); cha.pose("proud"); all(inf, (a, i) => a.at(-3.2 + i * 1.5, -29 + (i % 2), PI)); all(bikes, (g, i) => { g.position.set(-5.4 + i * 3.6, 0.3, -20 + (i % 2) * 2); rid[i].ride(g, 0, 0.78, -0.25); rid[i].pose("drive"); rid[i].gun(false); }); C.sfx("motor"); },
          cam: [[-1.6, 1.4, -38, 0.6, 1.72, -33, 38], [-1.0, 1.5, -37, 0.6, 1.72, -33, 36]], hand: 0.012, step(k, t) { cha.arm("R", t > 1.8 ? [-1.5 * sm(t, 1.8, 2.3), 0.9 * sm(t, 2.6, 3.4), 0.2] : null); if (t > 3.6) all(bikes, (g, i) => { if (!g.userData.mv) C.go(g, 0, 0, -9 - i * 0.6); }); },
          ev: [[3.6, () => C.sfx("motor")]],
          say: [[0.3, "cha", "오토바이 부대는 솔숲을 돌아라. 놈들을 바다로 몰아낸다.", "Bikes, go around through the pines. Drive them into the sea.", 5.1]] },
        { t: 2.2, on() { show(bikes, rid, pines); all(bikes, (g, i) => { g.position.set([-3.4, 2.6, -1.2, 4.6][i], 0.3, -34 + i * 2.6); C.go(g, i % 2 ? 0.3 : -0.3, 0, -10.5 - i * 0.5); }); C.sfx("motor"); },
          cam: [[0.6, 0.42, -52, 0.2, 1.3, -36, 44], [0.7, 0.5, -53, 0.4, 1.2, -44, 48]], hand: 0.03, step(k, t, dt) { C.shake(0.06); bikes.forEach((g) => { if (Math.random() < dt * 9) C.dust(g.position.x, g.position.z + 1.2); }); } },
        { t: 5.0, on() { show(us, folk, kid, cr, truck); huddle(); kid.at(7.2, -52.9, 0.2); kid.pose("hide"); park.at(3.4, -55.2, 1.2); park.pose("hold"); park.go(4.5, -54.4, 2.0); kang.at(2.2, -57.0, 0.9); },
          cam: [[3.0, 1.75, -57.6, 6.0, 1.45, -53.4, 42], [3.5, 1.65, -56.9, 6.0, 1.4, -53.4, 38]], hand: 0.012, step(k, t) { if (!park.to) { park.yaw = t > 1.3 ? -2.5 : 1.0; park.arm("L", t > 1.8 && t < 4 ? [-0.5, 0, 1.25] : null); } },
          say: [[0.4, "park", "방파제 뒤에 피난민이 있다. 먼저 빼낸다.", "Civilians behind the breakwater. We pull them out first.", 4.9]] },
        { t: 5.4, on() { show(us, folk, kid, truck, cr, men); kim.at(4.6, -54.4, -1.9); kim.gun(false); kim.go(-1.6, -59.6, 1.6); kid.at(5.3, -53.9, -1.9); kid.pose("free"); kid.go(-1.0, -59.2, 1.6); all(folk, (a, i) => { a.pose("free"); a.at(5.4 + i * 0.8, -53.6 + (i % 2) * 0.8, -1.9); a.go(-2.2 + (i % 3) * 0.7, -60.0, 1.6 + (i % 3) * 0.1); }); park.at(1.0, -52.4, 0.2); park.pose("wave"); me.at(-0.8, -51.4, 0); me.pose("aim"); kang.at(-2.4, -57.6, 1.2); kang.pose("wave"); },
          cam: (k) => [kim.x - 0.7, 1.55, kim.z - 3.5, kim.x + 0.8, 1.15, kim.z + 0.4, 44], hand: 0.022, step(k, t, dt) { kim.arm("L", [-0.3, 0, 0.5]); if (Math.random() < dt * 3) me.fire(); }, ev: [[2.2, () => { C.boom(14, 1, -44, 1.6); C.shake(0.16); all(folk, (a) => a.flinch()); }]] },
        { t: 4.8, on() { show(kim, truck, kang, men); kim.at(4.4, -58.2, -0.9); kim.pose("hold"); kim.gun(true); kang.at(1.4, -61, 0); },
          cam: C.face(kim, -0.35, 2.1, { f: 36, push: 0.18 }), hand: 0.01, step(k, t) { kim.head(-0.06, 0.4 * (1 - sm(t, 1.2, 2.0))); },
          say: [[0.4, "kim", "바닷바람이 짠데도… 이 항구는 지켜야 합니다.", "The sea wind stings… but this harbour has to hold.", 4.7]] },
        { t: 4.4, on() { show(us, truck, folk, men); all(folk, (a, i) => { a.ride(truck, -0.6 + (i % 3) * 0.6, 1.75, -1.2 - ((i / 3) | 0) * 0.8); a.pose("sit"); a.turn = PI; }); C.go(truck, 0, 0, -3.0); truck.rotation.y = PI; truck.position.set(-4.6, 0.3, -64); kang.at(-1.6, -59.2, PI); kang.pose("wave"); me.at(0.4, -58, 0.2); me.pose("hold"); park.at(1.6, -59.4, 0); park.pose("hold"); },
          cam: [[-0.7, 1.55, -55.2, -2.4, 1.6, -62, 44], [-0.3, 1.6, -55.5, -1.4, 1.6, -61, 42]], hand: 0.012, step(k, t, dt) { if (t > 2.1 && kang.p === "wave") { kang.pose("hold"); kang.yaw = 0.2; } if (Math.random() < dt * 8) C.dust(truck.position.x, truck.position.z + 2.4); },
          say: [[1.6, "me", "다 빠져나갈 때까지 제가 막겠습니다.", "I'll hold them until everyone's out.", 4.3]] },
        { t: 4.4, fade: "out", on() { show(us, men, bikes, rid, cr); all(us, (a, i) => { a.at(-2.6 + i * 1.7, -56.6 - (i % 2) * 0.5, 0); a.pose("hold"); a.gun(true); }); all(men, (a, i) => { a.at(i < 2 ? -6.4 + i * 1.6 : 4 + (i - 2) * 1.7, -57.2, 0); a.pose("kneel"); }); all(bikes, (g, i) => { g.position.set(-6 + i * 4, 0.3, -14 + i); C.go(g, 0, 0, -7); }); C.sfx("reload"); },
          cam: [[-5.4, 1.45, -53.8, 1.2, 1.4, -57, 40], [-4.7, 1.4, -54.0, 1.2, 1.4, -57, 40]], hand: 0.012, step(k, t, dt) { aimAll(us, t, 0.8); all(men, (a) => { a.aim = sm(t, 1, 1.3); }); if (t > 2.2) us.concat(men).forEach((a) => { if (Math.random() < dt * 5) a.fire(); }); }, ev: [[3.0, () => { C.boom(-4, 1, -46, 1.8); C.shake(0.24); }]],
          say: [[0.4, "kang", "온다. 해변에서 끝낸다!", "Here they come. It ends on this beach!", 2.4]] }
      ];
    }
  };

  /* 1-7 울산 · 포항: across the yard, one at a time */
  S[17] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const L = [C.prop("car", -7.6, -58, 0.0, "box", "rok"), C.prop("car", 6.8, -55, 0, "box", "rok")], cr = [C.own(C.crate(-4.9, -53.4, 0.2)), C.own(C.crate(-5.0, -53.4, 0, 0.56)), C.own(C.crate(4.4, -50.2, -0.3)), C.own(C.crate(4.5, -50.2, 0.2, 0.56))], beam = C.beam(-1, 11, -34, 26, 2.8), army = C.prop("army", 0, 0, PI), nk = many(C, 5, "nk"), men = many(C, 3, "rok");
      const set = L.concat(cr);
      return Object.assign([
        { t: 6.6, fade: "in", card: 3.3, on() { show(set, us); kang.at(-5.2, -57.2, 0.4); park.at(-5.2, -55.6, 0.6); kim.at(-5.4, -58.8, 0.3); me.at(-5.0, -60.4, 0.2); all(us, (a) => a.pose("kneel")); },
          cam: [[-6, 15, -88, -14, 8, -10, 50], [-1.2, 5.4, -68, -6, 2.2, -40, 46]], ease: "out", step(k, t, dt) { if (Math.random() < dt * 6) C.smoke(-27, 16, 6, 2, 0xff9a4a, 2.4); },
          say: [[2.8, "hq", "적이 울산·포항 공업지대로 내려온다. 제철소를 넘겨주지 마라.", "The enemy is coming down on Ulsan and Pohang. Do not give up the mills.", 6.5]] },
        { t: 4.8, on() { show(set, us); kim.at(-4.7, -57.6, 0.5); kim.pose("kneel"); kang.at(-5.4, -59.4, 0.3); park.at(-5.0, -55.2, 0.3); all([kang, park], (a) => a.pose("kneel")); },
          cam: C.face(kim, 0.3, 2.0, { f: 36, push: 0.16 }), hand: 0.01, step(k, t) { kim.head(-0.3 * sm(t, 0.2, 1), 0.25 * Math.sin(t * 0.8)); },
          say: [[0.5, "kim", "용광로 불빛이… 밤인데도 하늘이 훤합니다.", "The furnaces… it's night and the sky is still bright.", 4.7]] },
        { t: 5.2, on() { show(set, us); park.at(-4.6, -54.6, 2.5); park.pose("kneel"); kim.at(-4.9, -56.6, 0.4); kang.at(-3.7, -56.9, -0.1); kang.pose("kneel"); },
          cam: C.over(kang, park, 1, { f: 40 }), hand: 0.012, step(k, t) { park.arm("R", t > 0.8 && t < 2.2 ? [-1.3, -0.7, 0.9] : t > 2.8 && t < 4.2 ? [-1.6 + 0.2 * Math.sin(t * 7), 0, 0.15] : null); },
          say: [[0.3, "park", "크레인 밑으로 붙는다. 컨테이너 사이는 한 명씩 간다.", "We hug the cranes. Through the containers, one at a time.", 5.1]] },
        { t: 5.6, on() { show(set, us, beam); park.at(3.7, -52.4, -0.4); park.pose("kneel"); kang.at(-4.6, -55.2, 1.3); kang.pose("hold"); kim.at(-5.0, -56.4, 1.2); kim.pose("kneel"); me.at(-5.2, -57.8, 1.0); me.pose("kneel"); },
          cam: (k, t) => { const q = sm(t, 2.6, 3.3), x = kang.x * (1 - q) + kim.x * q; return [x * 0.35 - 0.4, 1.0, -61.4 + k * 0.4, x * 0.72, 1.6, -52, 46]; }, hand: 0.014, step(k, t) { const s = Math.sin(t * 1.25 + 0.2); beam.rotation.set(0.62, 0, s * 0.5); if (t > 0.7 && kang.x < -4 && !kang.to) kang.go(3.2, -53.6, 4.6); if (!kang.to && kang.x > 3) kang.p === "kneel" || kang.pose("kneel"); if (t > 3.5 && kim.x < -4.5 && !kim.to) { kim.pose("hold"); kim.go(3.6, -54.8, 4.6); } },
          ev: [[0.7, () => C.sfx("whoosh")], [3.5, () => C.sfx("whoosh")]] },
        { t: 4.4, on() { show(set, army, nk, beam, kim); kim.at(3.9, -54.8, 0.2); kim.pose("kneel"); kim.tremble = 0.8; army.position.set(-0.6, 0.3, -30); C.go(army, 0, 0, -4.2); all(nk, (a, i) => { a.at(i % 2 ? 1.6 : -2.8, -33 + i * 1.6, PI); a.go(a.x, -80, 2.2); }); beam.rotation.set(0.3, 0, 0.1); C.sfx("motor"); },
          cam: [[5.3, 1.3, -57.2, 1.4, 1.35, -48, 42], [5.1, 1.25, -56.9, 0.8, 1.35, -49, 40]], hand: 0.012, step(k, t) { C.shake(0.02); kim.head(0.1, -0.5); } },
        { t: 5.2, on() { show(set, us); kang.at(3.0, -54.2, -0.5); kang.pose("kneel"); kim.at(4.0, -55.4, -0.7); kim.pose("kneel"); me.at(2.0, -55.8, 0.2); me.pose("kneel"); park.at(3.9, -52.6, PI); },
          cam: C.face(kang, 0.35, 2.1, { f: 36 }), hand: 0.01, step(k, t) { kang.head(-0.15 + 0.15 * sm(t, 2.3, 2.8), 0.4 * (1 - sm(t, 2.2, 2.8))); },
          say: [[0.3, "kang", "저 불을 지키려고 여기까지 왔다. 한 발짝도 내주지 않는다.", "We came this far to keep that fire. We don't give up one step.", 5.1]] },
        { t: 3.6, on() { show(set, us); me.at(2.0, -55.8, 0.1); me.pose("kneel"); kang.at(3.2, -55.4, -0.9); },
          cam: C.face(me, 0.5, 2.2, { f: 38 }), hand: 0.01, step(k, t) { if (t > 1.6 && me.p === "kneel") { me.pose("hold"); } me.head(0, t < 1.5 ? 0.7 : 0); },
          say: [[0.3, "me", "제가 먼저 건너겠습니다.", "I'll cross first.", 3.3]] },
        { t: 4.6, fade: "out", on() { show(set, us, nk, beam); me.at(2.2, -57, 0); me.pose("hold"); me.go(0.2, -44, 4.4); park.at(3.9, -52.6, 0); park.pose("aim"); kang.at(3.0, -54.6, 0); kang.pose("aim"); kim.at(4.4, -54.2, 0); kim.pose("aim"); all(nk, (a, i) => { a.at(-4 + i * 2, -31 + (i % 2) * 2, PI); a.pose("hold"); }); },
          cam: (k) => [me.x + 1.0, 1.7, me.z - 3.6, me.x - 0.3, 1.5, me.z + 6, 46], hand: 0.03, step(k, t, dt) { beam.rotation.set(0.5 - 0.35 * sm(t, 1.0, 1.5), 0, 0.3 * (1 - sm(t, 0.8, 1.4))); if (t > 1.9) [park, kang, kim].concat(nk).forEach((a) => { if (a.p !== "aim") { a.pose("aim"); } if (Math.random() < dt * 5) a.fire(); }); },
          ev: [[1.5, () => C.sfx("siren")], [2.6, () => { C.boom(-5, 1, -40, 1.8); C.shake(0.26); }]],
          say: [[1.5, "kang", "들켰다! 엄호해!", "They've seen us! Cover him!", 3.6]] }
      ], { light: 1.5, lamp: 1.5 });
    }
  };

  /* 1-8 부산: nowhere left but the sea */
  S[11] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      /* (v194) the jeep is parked at the kerb (x 5.1) and the files march at x 0.8/2.1/3.4, so nobody walks through it (it used to stand at x 2.6, on the middle file) */
      const men = many(C, 12, "rok"), tr = [C.truck(-5.2, -66, 0), C.truck(-5.2, -75, 0)], jeep = C.prop("jeep", 5.1, -66, 0.12), fl = C.prop("flag", -7.4, -52, 0, "kr", 2.7, 1.8), bags = [-6, -3.2, -0.4, 2.4, 5.2].map((x) => C.own(C.bags(x, -48, 2.8, 3))), order = C.card(0.4, 0.3, 0xf2ecd8, (g, w, h) => { g.fillStyle = "#f2ecd8"; g.fillRect(0, 0, w, h); g.fillStyle = "#b8281e"; g.fillRect(20, 16, 90, 26); g.fillStyle = "#333"; for (let i = 0; i < 6; i++) g.fillRect(20, 62 + i * 20, 190 - (i % 3) * 30, 6); }), set = tr.concat([jeep, fl], bags);
      fl.position.y = 2.7; const sea = (a) => { a.yaw = 1.35; };
      return Object.assign([
        { t: 5.8, fade: "in", card: 3.3, on() { show(set, men, us); C.go(tr[0], 0, 0, 1.6); C.go(tr[1], 0, 0, 1.6); all(men, (a, i) => { a.at(0.8 + (i % 3) * 1.28, -76 + ((i / 3) | 0) * 2.2, 0); a.go(a.x, -40, 1.6); }); kim.at(8.4, -57, 1.35); kang.at(-2, -55, 0); park.at(-0.6, -56, 0); me.at(0.8, -55, 0); },
          cam: [[13, 13, -90, 6, 4, -20, 48], [6.6, 4.8, -76, 1.2, 1.8, -50, 46]], ease: "out", ev: [[1.6, () => C.boom(-30, 6, 60, 2)], [3.4, () => C.boom(-14, 6, 80, 2.4)]],
          say: [[2.7, "hq", "전 부대, 부산 외곽 최후 방어선으로 집결하라.", "All units, fall back to the final perimeter outside Busan.", 5.7]] },
        { t: 4.8, on() { show(set, kim, kang); kim.at(8.6, -57, 1.45); kim.pose("hold"); kim.gun(false); kang.at(3.4, -60, 1.1); kang.pose("hold"); },
          cam: [[5.7, 1.72, -58.6, 11, 1.75, -55.4, 42], [6.3, 1.74, -58.3, 11, 1.85, -55.4, 38]], hand: 0.01, step(k, t) { kim.head(0.05, 0.35 * sm(t, 2.4, 3.2)); if (t > 2.8 && !kang.to && kang.x < 4) kang.go(7.5, -58.0, 1.8); },
          say: [[0.6, "kim", "이제 바다 말고는 물러날 데가 없습니다.", "There's nowhere left to go but the sea.", 4.6]] },
        { t: 5.4, on() { show(set, kim, kang); kim.at(8.6, -57, 1.2); kang.at(8.0, -58.3, 1.0); kang.pose("hold"); },
          cam: [[10.9, 1.6, -59.5, 8.2, 1.6, -57.8, 42], [10.5, 1.6, -59.3, 8.15, 1.62, -57.9, 38]], hand: 0.01, step(k, t) { kang.head(0, 0.4 - 0.55 * sm(t, 1.9, 2.5)); kim.head(0, 0.55 * sm(t, 0.5, 1.1)); kang.arm("L", t > 3 && t < 4.8 ? [-0.9, 0.2, 0.75] : null); },
          say: [[0.4, "kang", "그래서 여기서 끝낸다. 물러서는 건 오늘까지다.", "Which is why it ends here. Today is the last day we retreat.", 5.3]] },
        { t: 5.8, on() { show(set, us, order, men.slice(0, 4)); jeep.position.set(2.6, 0.3, -63.6); kang.at(0.4, -58.4, 0); kang.pose("hold"); kang.gun(false); kang.arm("R", [-1.0, 0.2, 0]); kang.arm("L", [-1.0, -0.2, 0]); park.at(-1.3, -56.6, 2.4); kim.at(1.5, -56.2, -2.5); me.at(0.1, -55.4, PI); all([park, kim, me], (a) => { a.pose("hold"); a.gun(true); }); all(men, (a, i) => a.at(-4 + i * 2.6, -61.5, 0)); },
          cam: C.over(me, kang, 1, { f: 40 }), hand: 0.012, step(k, t) { order.position.set(0.4, 1.34, -57.72); order.rotation.set(-0.7, PI, 0); kang.head(t < 3.2 ? 0.34 : 0.34 * (1 - sm(t, 3.2, 3.7)), 0); },
          say: [[0.3, "kang", "그리고… 본부에서 반격 작전이 내려왔다. 목표는 인천이다.", "And… HQ has sent down a counter-offensive. The target is Incheon.", 5.7]] },
        { t: 4.2, on() { show(set, us, order, men.slice(0, 4)); },
          cam: C.face(park, 0.25, 1.9, { f: 36 }), hand: 0.012, step(k, t) { park.head(-0.22 * sm(t, 0.7, 1.0) * (1 - sm(t, 2.0, 2.4)), t > 2.4 ? -0.5 : 0); if (t > 0.8 && t < 2.0) park.jolt = 0.12 + 0.12 * Math.sin(t * 22); },
          say: [[0.3, "park", "인천? 하하, 드디어 우리 차례군.", "Incheon? Ha. Finally, our turn.", 4.1]] },
        { t: 5.2, on() { show(set, us, men); all(men, (a, i) => { a.at(-7 + (i % 6) * 2.7, -56 - ((i / 6) | 0) * 1.6, 0); a.go(-6.4 + (i % 6) * 2.5, -49.1 - ((i / 6) | 0) * 1.3, 2.6); }); kang.at(-0.4, -58, 0); kang.go(-0.4, -50.6, 2.0); park.at(-1.8, -59, 0); park.go(-1.8, -49.2, 2.2); kim.at(1.0, -59, 0); kim.go(0.9, -49.2, 2.2); me.at(2.2, -60, 0); me.go(2.2, -49.2, 2.2); },
          cam: [[-6.8, 1.0, -44.6, -1.0, 1.6, -52, 46], [-4.6, 2.2, -43.8, -0.6, 1.4, -51, 46]], hand: 0.012, step(k, t) { all(men, (a, i) => { if (!a.to && a.p !== "kneel" && i < 6) a.pose("kneel"); }); }, ev: [[1.2, () => C.boom(-20, 5, -110, 1.4)], [2.4, () => C.sfx("whoosh")]],
          say: [[0.4, "hq", "작전 개시까지 부산을 지켜라. 반드시.", "Hold Busan until the operation begins. Whatever it takes.", 5.0]] },
        { t: 4.6, fade: "out", on() { show(set, us, men); all(men, (a, i) => { a.stop(); a.at(-6.4 + (i % 6) * 2.5, -49.1 - ((i / 6) | 0) * 1.3, 0); a.pose(i < 6 ? "kneel" : "hold"); }); [park, kim, me].forEach((a, i) => { a.stop(); a.at([-1.8, 0.9, 2.2][i], -49.2, 0); a.pose("hold"); }); kang.stop(); kang.at(-0.4, -50.4, 0); C.sfx("reload"); },
          cam: [[4.8, 1.55, -45.9, -1.0, 1.5, -49.6, 42], [3.7, 1.5, -46.1, -1.0, 1.55, -49.6, 40]], hand: 0.012, step(k, t, dt) { aimAll(us.concat(men), t, 1.0); if (t > 2.6) us.concat(men).forEach((a) => { if (Math.random() < dt * 4) a.fire(); }); if (t > 0.5 && t < 0.56) C.flash(0.25, "#ffd8a0"); }, ev: [[0.5, () => C.boom(-22, 4, 20, 2.4)], [2.8, () => { C.boom(4, 1, -40, 1.8); C.shake(0.26); }]],
          say: [[0.4, "me", "부산은 안 뚫립니다. 여기서 되돌려 주죠.", "Busan won't break. This is where we turn it around.", 3.8]] }
      ], { light: 1.45, lamp: 1.3 });
    }
  };

  /* ================= 2막 반격 ================= */
  /* a seat aboard something that moves: feet at (x, y, z) of the ride */
  const seat = (a, g, x, y, z, p, turn) => { a.stop(); a.arms = {}; a.hd = [0, 0]; a.hc = [0, 0]; a.tremble = 0; a.low = 0; a.ride(g, x, y + 0.95, z); a.pose(p || "hold"); a.turn = turn || 0; return a; };
  /* a camera that rides along: marks are measured from the ride, heights from the ground */
  const relY = (g, a, b) => (k, t) => { const v = rel(g, a, b)(k, t); v[1] += g.position.y; v[4] += g.position.y; return v; };   /* the same, heights from the ride too */
  const rel = (g, a, b) => (k) => { const e = k * k * (3 - 2 * k), v = a.map((q, i) => q + (b[i] - q) * e); return [g.position.x + v[0], v[1], g.position.z + v[2], g.position.x + v[3], v[4], g.position.z + v[5], v[6]]; };
  /* water under a hull */
  const bob = (g, t, i, k) => { const q = k || 1; g.position.y = 0.12 + Math.sin(t * 1.7 + i * 1.9) * 0.09 * q; g.rotation.x = Math.sin(t * 1.3 + i) * 0.035 * q; g.rotation.z = Math.sin(t * 1.1 + i * 2.3) * 0.045 * q; };
  const splash = (C, x, z) => { for (let i = 0; i < 7; i++) C.smoke(x + (Math.random() - 0.5) * 1.6, 0.4 + i * 0.5, z + (Math.random() - 0.5) * 1.2, 0.8 + Math.random() * 0.5, 0xeaf4fa, 3.2 + i * 0.5); C.sfx("boom"); };

  /* 2-1 인천: seasick, and then the ramp */
  S[12] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const M = C.prop("craft"), fleet = [[-6.5, -8], [7, -6], [-13, -17], [13.5, -19], [1.5, -22]].map((q) => { const g = C.prop("craft"); g.userData.off = q; return g; });
      const ex = many(C, 12, "rok"), men = many(C, 2, "rok"), bird = [C.prop("allyHeli"), C.prop("allyHeli")], cha = C.man("cha", 0, 0, PI), inf = many(C, 7, "nk"), bags = [-3.6, 0.2, 4].map((x) => C.own(C.bags(x, -52.4, 2.8, 3)));
      const ramp = M.userData.in.children[2];
      const board = () => { seat(kang, M, -0.5, -0.1, 1.7); seat(park, M, 0.55, -0.1, 0.75); seat(kim, M, -0.45, -0.1, 0.1); seat(me, M, 0.5, -0.1, -0.6); seat(men[0], M, -0.6, -0.1, -1.1); seat(men[1], M, 0.55, -0.1, -1.7); };
      const line = (z, v) => { M.position.set(0, 0.12, z); C.go(M, 0, 0, v); fleet.forEach((g, i) => { g.position.set(g.userData.off[0], 0.12, z + g.userData.off[1]); C.go(g, 0, 0, v); }); ex.forEach((a, i) => seat(a, fleet[i % 5], i % 2 ? 0.5 : -0.5, -0.1, 1.5 - ((i / 5) | 0) * 1.1)); board(); ramp.rotation.x = 0; ramp.position.set(0, 0.4, 2.6); };
      const sea = (t, k) => { bob(M, t, 0, k); fleet.forEach((g, i) => bob(g, t, i + 1, k)); };
      const afloat = [M].concat(fleet, us, men, ex);
      return [
        { t: 6.4, fade: "in", card: 3.3, on() { show(afloat, bird); line(-186, 6.5); all(bird, (g, i) => { g.position.set(-7 + i * 15, 12 + i * 2, -222 - i * 7); g.rotation.set(0.1, 0, 0); C.go(g, 0, 0, 17); }); C.sfx("motor"); },
          cam: [[-24, 15, -214, 2, 2, -130, 48], [-9, 4.6, -181, 2, 1.8, -120, 46]], ease: "out", step: (k, t) => sea(t), ev: [[1.2, () => C.boom(-14, 4, -40, 2.6)], [2.6, () => C.boom(18, 4, -30, 2.8)], [3.5, () => splash(C, 9, -150)], [4.6, () => C.boom(2, 4, -20, 2.4)]],
          say: [[2.8, "hq", "상륙작전 개시. 전 상륙정, 해안으로!", "The landing has begun. All craft, make for the beach!", 6.2]] },
        { t: 4.8, on() { show(afloat); line(-164, 6); kim.gun(false); kim.turn = -0.85; },
          cam: rel(M, [-2.8, 1.95, 1.5, -0.4, 1.55, 0.0, 38], [-2.4, 1.85, 1.35, -0.4, 1.5, 0.0, 36]), hand: 0.02, step(k, t) { sea(t, 1.7); kim.head(0.02 + 0.1 * Math.sin(t * 2.2) + 0.25 * sm(t, 3.6, 4.2), 0.1 * Math.sin(t * 1.4)); kim.arm("R", t > 1.7 ? [-2.0, 0.35, 0.45] : null); if (t > 1.7 && t < 1.8) kim.jolt = 0.5; }, ev: [[2.9, () => splash(C, 5, -141)]],
          say: [[0.4, "kim", "우욱… 병장님, 배멀미가…", "Urgh… Sergeant, I'm going to be sick…", 4.5]] },
        { t: 5.0, on() { show(afloat); line(-146, 6); kim.gun(false); seat(kim, M, -0.5, -0.1, -0.35); seat(men[0], M, 0.5, -0.1, -1.9); seat(me, M, -0.55, -0.1, -1.6); kim.turn = 0.7; park.turn = PI + 0.95; },
          cam: rel(M, [-3.0, 1.95, 0.35, 0.3, 1.62, 0.45, 42], [-2.6, 1.9, 0.3, 0.35, 1.64, 0.5, 40]), hand: 0.02, step(k, t) { sea(t, 1.4); kim.head(0.28 - 0.3 * sm(t, 3.4, 4), 0); park.arm("R", t > 0.6 && t < 2.4 ? [-1.3 + 0.25 * Math.abs(Math.sin(t * 6)), 0.2, 0.2] : null); }, ev: [[3.8, () => { splash(C, -5.5, -118); C.shake(0.12); }]],
          say: [[0.3, "park", "참아라. 해안에 내리면 멀미할 틈도 없다.", "Hold it in. Once we hit the beach there's no time to be sick.", 4.9]] },
        { t: 5.6, on() { show(afloat); line(-128, 6); kang.turn = PI - 0.25; seat(park, M, 0.55, -0.1, -0.5); seat(me, M, 0.5, -0.1, -1.4); all([park, kim, me], (a) => { a.turn = 0; }); },
          cam: rel(M, [2.5, 1.95, 0.3, -0.35, 1.72, 1.8, 42], [2.0, 1.9, 0.4, -0.4, 1.74, 1.8, 39]), hand: 0.018, step(k, t) { sea(t, 1.1); kang.arm("R", t > 2.9 && t < 5 ? [-1.5, -0.9, 0.2] : null); }, ev: [[0.7, () => C.boom(-8, 3, -44, 2.6)], [2.2, () => C.boom(9, 3, -38, 2.8)], [3.6, () => C.boom(1, 3, -30, 3)]],
          say: [[0.4, "kang", "석 달을 밀렸다. 이제 우리가 밀고 올라간다.", "Three months of being pushed back. Now we push.", 5.4]] },
        { t: 5.0, on() { show(cha, inf, bags); cha.at(0.6, -49.8, PI); cha.pose("proud"); all(inf, (a, i) => { const x = [-4.4, -3, 2.4, 3.6, 4.8, -6, 6.6][i]; if (i < 5) { a.at(x, -51.2, PI); a.pose("aim"); } else { a.at(x, -44, PI); a.go(x * 0.6, -50.9, 4.2); } }); },
          cam: [[-1.5, 1.35, -55.6, 0.5, 1.75, -49.8, 42], [-0.7, 1.45, -54.2, 0.6, 1.78, -49.8, 38]], hand: 0.018, step(k, t) { cha.head(0, t < 1.5 ? 0.5 * Math.sin(t * 2.4) : 0); cha.arm("R", t > 2.3 && t < 4.4 ? [-1.55, 0.2 * Math.sin(t * 9), 0.2] : null); if (t > 3.1) inf.forEach((a) => { if (a.p === "aim" && Math.random() < 0.05) a.fire(); }); }, ev: [[1.6, () => { C.boom(6.5, 1, -43, 2.4); C.shake(0.26); all(inf, (a) => a.flinch()); }]],
          say: [[0.3, "cha", "인천에 상륙이라고? …누가 그런 미친 짓을 한단 말인가!", "A landing at Incheon? …Who would be mad enough!", 4.8]] },
        { t: 4.6, on() { show(afloat); line(-88, 5.2); C.sfx("motor"); },
          cam: [[2.6, 0.95, -63.6, 0.2, 1.3, -76, 44], [2.0, 0.85, -65.2, -0.1, 1.3, -72, 46]], hand: 0.02, step(k, t) { sea(t, 0.7); if (M.position.z > -72.4) { if (M.userData.mv) { M.userData.mv = null; C.shake(0.2); us.concat(men).forEach((a) => a.flinch()); } fleet.forEach((g) => { if (g.position.z > -73) g.userData.mv = null; }); }
            const q = sm(t, 3.1, 3.7); ramp.rotation.x = q * 1.45; ramp.position.set(0, 0.4 - q * 0.52, 2.6 + q * 0.55); if (q > 0.98 && kang.host) us.concat(men).forEach((a, i) => { const x = a.m.position.x, z = a.m.position.z; a.at(x, z, 0); a.pose("hold"); a.go(x * (1.2 + i * 0.3), -50, 4.6 + (i % 3) * 0.3); }); },
          ev: [[1.4, () => splash(C, -4, -79)], [3.1, () => C.sfx("hit")]],
          say: [[2.3, "kang", "램프 내린다! 전원 돌격!", "Ramp going down! Everyone, go!", 4.5]] },
        { t: 4.8, fade: "out", on() { show(us, men, ex, fleet, M); line(-73, 0); M.userData.mv = null; fleet.forEach((g, i) => { g.userData.mv = null; g.position.z = -74 - (i > 1 ? 5 : 0); }); ramp.rotation.x = 1.45; ramp.position.set(0, -0.12, 3.15);
            us.concat(men, ex).forEach((a, i) => { const x = [0, -1.7, 1.6, 0.4, 3.4, -3.6, -5.4, 5.2, -7.2, 7, -9, 8.8, -2.6, 2.6, -6.2, 6.2, -4.4, 4.4][i], z = i < 4 ? -69 - (i % 2) * 1.4 : -70.4 - (i % 5) * 1.5; a.at(x, z, 0); a.pose("hold"); a.go(x, -30, 3.7 + (i % 4) * 0.18); }); },
          cam: (k, t) => [2.3 - k * 1.0, 1.0 + k * 0.5, kang.z + 5.2 - k * 1.1, 0.0, 1.35, kang.z - 1.6, 46], hand: 0.04, step(k, t, dt) { us.concat(men, ex).forEach((a, i) => { if (t > 1 && i % 3 === 0 && Math.random() < dt * 5) a.fire(); }); }, ev: [[0.8, () => { C.boom(-6, 0.8, -60, 2); C.shake(0.26); }], [2.1, () => { C.boom(7, 0.8, -57, 2.2); C.shake(0.3); }], [3.4, () => { C.boom(-4, 0.8, -50, 2.2); C.shake(0.3); }]] }
      ];
    }
  };

  /* 2-2 한강: the one who can't swim */
  S[14] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const R = C.prop("raft"), fleet = [[-5, -7], [5.2, -5], [-1.4, -14], [6.6, -16]].map((q) => { const g = C.prop("raft"); g.userData.off = q; return g; }), ex = many(C, 12, "rok"), cha = C.man("cha", 0, 0, PI), inf = many(C, 8, "nk"), D = 9.45;
      const line = (z, v) => { R.position.set(0, 0.12, z); C.go(R, 0, 0, v); fleet.forEach((g) => { g.position.set(g.userData.off[0], 0.12, z + g.userData.off[1]); C.go(g, 0, 0, v); }); ex.forEach((a, i) => seat(a, fleet[i % 4], i % 8 < 4 ? 0.42 : -0.42, -0.35, 1.2 - ((i / 4) | 0) * 1.0, "drive"));
        seat(kang, R, -0.42, -0.35, 1.35, "drive"); seat(park, R, 0.42, -0.35, 0.55, "drive"); seat(kim, R, -0.42, -0.35, -0.3, "drive"); seat(me, R, 0.42, -0.35, -1.15, "drive"); all(us, (a) => a.gun(a !== me)); };
      const river = (t, k) => { bob(R, t, 0, k); fleet.forEach((g, i) => bob(g, t, i + 1, k)); };
      const afloat = [R].concat(fleet, us, ex);
      const deck = () => { cha.at(1.0, -203.6, PI); cha.y = D; cha.pose("proud"); all(inf, (a, i) => { a.at(-9 + i * 2.6 + (i > 3 ? 1.6 : 0), -204, PI); a.y = D; a.pose(i % 2 ? "aim" : "hold"); }); };
      return [
        { t: 6.4, fade: "in", card: 3.3, on() { show(afloat); line(-276, 3.4); C.sfx("motor"); },
          cam: [[-9, 17, -316, 0, 3, -200, 46], [-5.6, 3.4, -286, 1, 2.6, -220, 44]], ease: "out", step: (k, t) => river(t), ev: [[2.2, () => C.boom(-20, 6, -110, 2.4)]],
          say: [[2.8, "hq", "한강 다리는 전부 끊겼다. 고무보트로 도하해 북단 교두보를 확보하라.", "Every bridge over the Han is down. Cross in rubber boats and take the north bank.", 6.4]] },
        { t: 4.2, on() { show(afloat); line(-262, 2.6); kim.gun(false); kim.turn = -0.95; },
          cam: rel(R, [-2.6, 1.45, 0.8, -0.35, 1.22, -0.35, 36], [-2.2, 1.4, 0.7, -0.38, 1.22, -0.35, 34]), hand: 0.014, step(k, t) { river(t); kim.head(0.3 - 0.3 * sm(t, 0.9, 1.5), t < 1.6 ? 0.4 * Math.sin(t * 2) : -0.1); kim.tremble = 0.6; },
          say: [[0.7, "kim", "저… 수영 못 합니다.", "Um… I can't swim.", 4.0]] },
        { t: 6.4, on() { show(afloat); line(-250, 2.6); kim.gun(false); seat(kim, R, -0.42, -0.35, -0.5, "drive"); kim.turn = 0.6; park.gun(false); park.turn = PI + 0.75; },
          cam: rel(R, [-3.1, 1.6, 0.62, 0.1, 1.14, 0.2, 38], [-2.7, 1.52, 0.58, 0.12, 1.16, 0.22, 36]), hand: 0.012, step(k, t) { river(t); const p = t > 0.4 && t < 2.4; park.arm("R", p ? [-1.35 + 0.2 * Math.sin(t * 8), 0.2, 0.05] : t > 5 ? [-0.9, 0, 0.6] : null); park.arm("L", p ? [-1.35 - 0.2 * Math.sin(t * 8), -0.2, 0.05] : null); if (p && Math.sin(t * 8) > 0.96) kim.jolt = 0.3; kim.head(0.1, 0); },
          say: [[0.3, "park", "구명조끼 꽉 매고, 고개 숙이고 있어. 빠지면 내가 건진다.", "Strap that vest tight and keep your head down. If you go in, I'll fish you out.", 6.2]] },
        { t: 5.4, on() { show(cha, inf, afloat); deck(); line(-262, 3); },
          cam: [[2.6, D + 2.1, -200.4, 0.4, D + 1.2, -206, 46], [3.2, D + 2.3, -201.0, 0.2, D + 0.6, -210, 44]], hand: 0.01, step(k, t) { river(t); if (t > 2.5) { cha.yaw = 0.95; cha.p = "proud"; } cha.arm("R", t > 0.8 && t < 2.6 ? [-1.45, 0, 0.12] : null); },
          say: [[0.3, "cha", "한강을 헤엄쳐 오겠다고? 강물이 너희 무덤이 될 거다.", "You'd swim the Han? The river will be your grave.", 5.2]] },
        { t: 6.6, on() { show(afloat, inf); deck(); line(-242, 2.6); kang.turn = 0; },
          cam: rel(R, [-2.3, 1.55, 3.4, -0.2, 1.15, 1.0, 40], [-1.7, 1.35, 3.2, -0.3, 1.18, 1.2, 38]), hand: 0.012, step(k, t) { river(t); kang.turn = -0.35; kang.head(-0.08, 0); kang.arm("L", t > 0.5 && t < 2.6 ? [-1.5, 0.2, 0.1] : t > 4.4 ? [-1.9, 0.1, 0.1] : null); },
          say: [[0.3, "kang", "서울이 바로 저기다. 약속 지키러 가자. 다리 위 사수부터 정리한다.", "Seoul is right there. Let's go keep that promise. Clear the gunners on the bridges first.", 6.5]] },
        { t: 5.4, fade: "out", on() { show(afloat, inf); deck(); all(inf, (a) => a.pose("aim")); line(-236, 4.4); me.gun(true); C.sfx("motor"); },
          cam: rel(R, [2.4, 1.5, -4.6, 0.2, 1.7, 4, 48], [1.5, 1.25, -5.4, 0.1, 3.4, 9, 50]), hand: 0.035, step(k, t, dt) { river(t, 1.8); if (t > 1.2) { [R].concat(fleet).forEach((g) => { g.userData.mv = [0, 0, 4.4 + 4 * sm(t, 1.2, 2.4)]; if (Math.random() < dt * 12) C.smoke(g.position.x + (Math.random() - 0.5), 0.4, g.position.z - 2.8, 0.5, 0xeaf4fa, 0.8); }); us.concat(ex).forEach((a, i) => { if (a !== kim && t > 2) a.aim = 1; if (t > 2.2 && i % 2 === 0 && Math.random() < dt * 4) a.fire(); }); inf.forEach((a) => { if (Math.random() < dt * 3) a.fire(); }); } },
          ev: [[1.9, () => splash(C, 3.6, -222)], [2.9, () => { splash(C, -4, -212); C.shake(0.2); }], [3.9, () => { C.boom(6, D + 1, -204, 1.8); C.shake(0.24); }]],
          say: [[0.3, "me", "엔진 최대로! 엄호는 제가 맡겠습니다.", "Full throttle! I've got the covering fire.", 3.6]] }
      ];
    }
  };

  /* 2-3 서울 수복: the promise, and the people who waited */
  S[1] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const men = many(C, 8, "rok"), jeep = C.prop("jeep", 0, 0, 0), truck = C.truck(0, 0, 0), flag = C.prop("flag", 0, 0, 0, "kr", 1.5, 1.0), cha = C.man("cha", 0, 0, PI), inf = many(C, 8, (i) => (i % 4 === 3 ? "nkt" : "nk")), bags = [-3.4, 0, 3.4].map((x) => C.own(C.bags(x, 47.6, 2.8, 3)));
      const folk = many(C, 9, "civ"), kid = C.man("civ", 0, 0, 0, { skin: "civ4", s: 0.66, mute: 1 }), lead = C.man("civ", 0, 0, 0, { skin: "civ2" });
      const march = (z) => { all(men, (a, i) => { a.at(i % 2 ? 4.6 : -4.6, z - 1 - ((i / 2) | 0) * 2.6, 0); a.pose("hold"); a.go(a.x, 60, 1.5); }); jeep.position.set(0.6, 0.3, z - 6); C.go(jeep, 0, 0, 1.5); truck.position.set(-0.6, 0.3, z - 14); C.go(truck, 0, 0, 1.5); };
      return [
        { t: 5.8, fade: "in", card: 3.4, on() { show(us, men, jeep, flag); march(-13); all(us, (a, i) => { a.at(-2.4 + i * 1.6, -12.5 - (i % 2) * 1.1, 0); a.pose("hold"); a.go(a.x, 60, 1.5); }); C.sfx("motor"); },
          cam: [[2, 25, -52, 0, 11, 40, 46], [-0.6, 11.6, -23.4, 0, 4.6, 14, 48]], ease: "out", step() { flag.position.set(jeep.position.x + 0.2, 2.6, jeep.position.z - 1.4); }, ev: [[2.0, () => C.boom(-24, 5, 70, 2)], [4.2, () => C.boom(20, 5, 84, 2)]] },
        { t: 5.0, on() { show(us, men, jeep, flag); march(-12); kim.at(0.4, -9.6, 0); kim.pose("hold"); kim.go(0.4, -4.6, 1.1); park.at(3.0, -12.4, 0); park.go(3.0, 0, 1.1); me.at(-2.6, -12.8, 0); me.go(-2.6, 0, 1.1); kang.at(1.6, -15, 0); },
          cam: C.face(kim, 0.22, 2.1, { f: 38, push: 0.2 }), hand: 0.014, step(k, t) { flag.position.set(jeep.position.x + 0.2, 2.6, jeep.position.z - 1.4); kim.head(-0.22 * sm(t, 0.3, 1), 0.65 * Math.sin(t * 1.05)); },
          say: [[1.0, "kim", "서울입니다… 진짜 돌아왔습니다.", "It's Seoul… we really came back.", 4.7]] },
        { t: 4.4, on() { show(us, men, jeep, flag); march(-9); kim.at(-0.6, -5.2, 0.7); kim.pose("hold"); park.at(1.6, -6.4, -0.7); park.go(0.55, -4.9, 1.6); me.at(-3, -9, 0); kang.at(3.4, -9.4, 0); },
          cam: [[-0.5, 1.72, -1.9, 0.0, 1.55, -5.1, 40], [-0.35, 1.68, -2.3, 0.0, 1.57, -5.1, 38]], hand: 0.012, step(k, t) { flag.position.set(jeep.position.x + 0.2, 2.6, jeep.position.z - 1.4); if (!park.to) { park.yaw = -0.7; park.arm("R", t > 1.1 && t < 3.6 ? [-1.25 + 0.15 * Math.abs(Math.sin(t * 7)), 0.3, 0.3] : null); } if (t > 1.2 && t < 1.3) kim.jolt = 0.4; },
          say: [[0.4, "park", "이자까지 받아낼 차례다, 막내.", "Time to collect the interest, kid.", 4.2]] },
        { t: 4.8, on() { show(cha, inf, bags); cha.at(0.0, 50.6, PI); cha.y = 0.85; cha.pose("proud"); all(inf, (a, i) => { a.at(-4.6 + (i % 4) * 3, i < 4 ? 48.8 : 53.5, PI); a.pose(i < 4 ? "aim" : "hold"); if (i > 3) a.go(-3 + (i % 4) * 2, 49.4, 2.4); }); },
          cam: [[-2.7, 1.5, 43.2, -0.2, 3.7, 60, 48], [-1.9, 1.6, 44.2, -0.2, 3.2, 58, 44]], hand: 0.014, step(k, t) { cha.head(0, 0.4 * Math.sin(t * 1.1)); },
          say: [[0.3, "hq", "숭례문 일대에 적 지휘부가 버티고 있다.", "Enemy command is dug in around Sungnyemun.", 4.6]] },
        { t: 6.2, on() { show(us, men, jeep, flag); march(-12); jeep.userData.mv = null; all(men, (a) => a.stop()); kang.at(0.2, -7.4, 0.2); kang.pose("hold"); park.at(-1.8, -9.6, 0.1); kim.at(1.9, -9.8, -0.1); me.at(-3.4, -10.4, 0.1); },
          cam: C.face(kang, -0.32, 2.2, { f: 38, push: 0.22 }), hand: 0.01, step(k, t) { flag.position.set(jeep.position.x + 0.2, 2.6, jeep.position.z - 1.4); kang.head(-0.16 * sm(t, 0.6, 1.4), 0.12); kang.arm("R", t > 3.6 && t < 5.7 ? [-1.55, 0, 0.12] : null); },
          say: [[0.3, "kang", "약속했지. 반드시 돌아온다고. 숭례문에 우리 깃발을 다시 건다.", "I promised we'd come back. Our flag goes up over Sungnyemun again.", 6.1]] },
        { t: 5.6, on() { show(us, folk, kid, lead, jeep, flag); jeep.userData.mv = null; jeep.position.set(3.4, 0.3, -14); kim.at(0.6, -8.4, 0); kim.pose("hold"); kim.gun(false); park.at(-3.4, -8.0, 0.4); kang.at(3.3, -8.4, -0.2); me.at(-4.8, -8.6, 0.4); lead.at(1.2, 9, PI); lead.go(1.6, -4.0, 4.6); lead.pose("free"); kid.at(-1.6, 8, PI); kid.pose("free"); kid.go(0.45, -7.4, 4.4); all(folk, (a, i) => { a.at([-7, 7.2, -6, 6, -4.6, 4.4, -2.6, 2.8, 0][i], 6 + i * 1.3, PI); a.pose("free"); a.go([-5.4, 5.4, -4.4, 4.6, -3, 3.6, -1.6, 3, -0.4][i], -3.4 + (i % 3) * 1.1, 4 + (i % 3) * 0.3); }); },
          cam: [[-1.0, 1.5, -10.8, 0.7, 1.5, -1, 46], [-1.4, 1.3, -10.0, 0.6, 1.2, -6.4, 42]], hand: 0.018, step(k, t) { flag.position.set(3.6, 2.6, -15.4); all(folk, (a) => { if (!a.to && a.p === "free") a.pose("cheer"); }); if (!lead.to && lead.p === "free") lead.pose("cheer"); if (!kid.to) kid.p = "carry"; if (t > 3.2) { kim.low = sm(t, 3.2, 3.6) * 0.9; kim.p = "carry"; kim.head(0.25, 0); } },
          say: [[0.8, "civ", "국군이다! 국군이 돌아왔다!", "It's our army! They've come back!", 5.2]] },
        { t: 5.0, fade: "out", on() { show(us, folk, kid, lead, men); all(folk, (a, i) => { a.at([-6, 6, -5, 5, -4.6, 4.6, -5.6, 5.4, -6.6][i], -5 + (i % 4) * 1.4, i % 2 ? 0.4 : -0.4); a.pose("cheer"); }); lead.at(3.4, -3, PI); lead.pose("cheer"); kid.at(-4, -6.2, 0); all(us, (a, i) => { a.at(-2.1 + i * 1.4, -9 - (i % 2) * 0.8, 0); a.pose("hold"); a.gun(true); }); all(men, (a, i) => a.at(i % 2 ? 7.4 : -7.4, -12 - i, 0)); },
          cam: (k) => [-1.4 + k * 0.6, 1.25, Math.max(-3.4, me.z + 4.6) - k * 0.6, 0.4, 1.5, me.z - 1, 46], hand: 0.022, step(k, t, dt) { if (t > 0.9) folk.concat([lead, kid]).forEach((a) => { if (a.p !== "hide") { a.pose("hide"); a.low = 0.9; } }); if (t > 1.9 && !me.to && me.z < -8) all(us, (a, i) => a.go(a.x, 40, 3.8 + i * 0.12)); if (t > 2.6) us.forEach((a) => { if (Math.random() < dt * 5) a.fire(); }); },
          ev: [[0.8, () => { C.boom(-9, 3, 8, 2); C.shake(0.3); C.sfx("wail"); }], [3.1, () => { C.boom(5, 1, 12, 2); C.shake(0.26); }]],
          say: [[1.0, "me", "모두 엎드리세요! 저희가 끝내겠습니다.", "Everyone get down! We'll finish this.", 3.8]] }
      ];
    }
  };

  /* 2-4 의정부 · 동두천: one ridge after another */
  S[18] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const tr = [C.truck(0, 0, 0), C.truck(0, 0, 0)], jeep = C.prop("jeep", 0, 0, 0), men = many(C, 8, "rok"), cha = C.man("cha", 0, 0, 0), inf = many(C, 8, (i) => (i === 3 ? "nkt" : "nk")), folk = many(C, 8, "civ"), gran = C.man("civ2", 0, 0, 0, { skin: "civ3", mute: 1 }), kid = C.man("civ", 0, 0, 0, { skin: "civ1", s: 0.66, mute: 1 });
      const park0 = () => { tr[0].position.set(-5.6, 0.3, -62); tr[1].position.set(-5.6, 0.3, -71); jeep.position.set(-2.4, 0.3, -56.4); jeep.rotation.y = 0.15; };
      return [
        { t: 6.4, fade: "in", card: 3.3, on() { show(tr, jeep, men, us); jeep.position.set(0.8, 0.3, -72); jeep.rotation.y = 0; C.go(jeep, 0, 0, 3.6); all(tr, (g, i) => { g.position.set(0.8, 0.3, -82 - i * 9.5); C.go(g, 0, 0, 3.6); }); seat(kang, jeep, -0.45, 0.55, -0.22, "drive"); seat(park, jeep, 0.5, 0.55, -0.22, "drive"); all([kim, me].concat(men), (a, i) => { seat(a, tr[(i / 5) | 0], i % 2 ? 0.7 : -0.7, 1.05, -0.2 - ((i % 5) >> 1) * 0.9, "sit"); }); C.sfx("motor"); },
          cam: [[-3, 15, -106, 0, 4, -10, 48], [4.6, 2.6, -66, -0.4, 2.4, -38, 46]], ease: "out", step(k, t, dt) { if (Math.random() < dt * 6) C.dust(tr[0].position.x, tr[0].position.z - 3.4); },
          say: [[2.6, "hq", "서울을 되찾았다. 이제 북쪽 산악 도로로 올라가 적의 퇴로를 끊는다.", "Seoul is ours again. Now we take the northern mountain road and cut the enemy's way out.", 6.4]] },
        { t: 5.2, on() { show(tr, jeep, men, us); park0(); kim.at(0.6, -55.2, 0.3); kim.pose("hold"); me.at(-1.0, -57.6, 0.2); park.at(2.6, -58.4, 0); kang.at(1.4, -59.6, 0); all(men, (a, i) => { a.at(-3.6 + (i % 4) * 0.3, -62 - i * 1.4, 0.4); a.go(4 + (i % 2), -56 - i, 1.4); }); },
          cam: C.face(kim, 0.35, 2.1, { f: 38 }), hand: 0.01, step(k, t) { kim.head(-0.3 * sm(t, 0.2, 0.9), 0.5 * Math.sin(t * 1.0)); },
          say: [[0.4, "kim", "산길이 끝이 없습니다… 고개마다 적이 보입니다.", "The mountain road never ends… there's an enemy on every ridge.", 5.0]] },
        { t: 5.8, on() { show(tr, jeep, men, us); park0(); park.at(0.7, -54.6, 0.55); park.pose("hold"); kim.at(1.9, -55.4, -0.2); kang.at(-0.6, -56.2, 0.4); me.at(3.0, -56.6, -0.2); all(men, (a, i) => { a.at(-4 + i * 1.3, -60 - (i % 3), 0.1); }); },
          cam: [[2.7, 1.68, -51.4, 0.9, 1.6, -54.9, 40], [2.2, 1.65, -51.8, 0.9, 1.62, -54.9, 38]], hand: 0.01, step(k, t) { park.arm("L", t > 0.5 && t < 2.6 ? [-1.75, 0.1, 0.1] : null); park.arm("R", t > 3.0 && t < 4.4 ? [-0.8, -0.2, 0.8] : null); park.head(-0.12 * (1 - sm(t, 2.6, 3)), t > 2.8 ? 0.5 : 0); kim.head(-0.15, t > 1 && t < 2.8 ? 0.2 : 0.5); },
          say: [[0.3, "park", "고개 위는 우리가 먼저 본다. 차는 골짜기에 세우고 걸어 올라간다.", "We see the ridge first. Park the trucks in the gully and climb on foot.", 5.7]] },
        { t: 5.4, on() { show(cha, inf); cha.at(0.4, -60, 0); cha.go(0.4, 40, 1.25); all(inf, (a, i) => { a.at(i % 2 ? 2.2 + (i % 3) * 0.4 : -1.6 - (i % 3) * 0.4, -61.4 - i * 0.9, 0); a.go(a.x, 40, 1.2); a.head(0.35, 0); if (i % 3 === 1) a.gun(false); }); },
          cam: (k) => [cha.x - 1.1 + k * 0.4, 1.55, cha.z + 4.0 - k * 0.5, cha.x + 0.1, 1.78, cha.z - 0.4, 42], hand: 0.022, step(k, t) { cha.head(t < 2.4 ? 0.12 : 0, t > 2.6 && t < 3.8 ? 0.7 : 0); inf.forEach((a, i) => { a.tremble = i % 3 === 1 ? 0.7 : 0.2; }); }, ev: [[2.4, () => { C.boom(-14, 4, -96, 2); C.shake(0.12); }]],
          say: [[0.4, "cha", "동두천까지만 가면 된다… 거기서 우리는 끝을 본다.", "Just make it to Dongducheon… and we end this there.", 5.2]] },
        { t: 5.6, on() { show(us, folk, gran, kid, tr, jeep, men.slice(0, 3)); park0(); kang.at(0.7, -56.6, 1.3); kang.pose("hold"); kang.gun(true); gran.at(5.0, -48, PI); gran.pose("free"); gran.go(2.2, -56.3, 1.7); kid.at(5.7, -47.6, PI); kid.pose("free"); kid.go(2.9, -56.6, 1.7); all(folk, (a, i) => { a.at(3.8 + (i % 3) * 1.0, -44 + i * 1.5, PI); a.pose("free"); a.go(3.9 + (i % 3) * 0.9, -90, 1.6); }); me.at(-4.0, -53.4, 0.1); me.pose("aim"); park.at(-5.2, -52.6, 0); park.pose("kneel"); kim.at(1.9, -58.4, 0.9); all(men, (a, i) => a.at(-6.5 + i, -53, 0)); },
          cam: [[-0.7, 1.55, -52.6, 1.4, 1.5, -56.4, 42], [-0.4, 1.55, -53.0, 1.25, 1.54, -56.5, 39]], hand: 0.012, step(k, t) { kang.yaw = 0.95 - 0.95 * sm(t, 2.6, 3.2); kang.arm("R", t > 0.8 && t < 2.6 ? [-0.9, 0.3, 0.9] : null); if (!gran.to) gran.head(0.3, 0); },
          say: [[0.4, "kang", "주민 대피로를 열어 둬라. 그 길이 우리 길이다.", "Keep the evacuation road open. That road is our road.", 5.4]] },
        { t: 5.0, fade: "out", on() { show(us, men); all(us, (a, i) => { a.at([0.8, -0.8, 2.2, 0.4][i], [-52.4, -53.6, -53.8, -50.6][i], 0); a.pose("hold"); a.gun(true); a.go(a.x, 0, 1.9); }); all(men, (a, i) => { a.at(i % 2 ? 4.6 : -3.4, -54.6 - i * 1.3, 0); a.pose("hold"); a.go(a.x, 0, 1.9); }); },
          cam: (k) => [-0.9 - k * 0.6, 1.2 + k * 1.5, me.z - 4.6 - k * 2.6, 0.6, 1.9 + k * 0.6, me.z + 8, 46], hand: 0.014, step(k, t) { me.head(t < 1.8 ? -0.1 : 0, t < 1.6 ? 0.5 : 0); }, ev: [[2.6, () => C.boom(-6, 4, -8, 2.2)], [3.6, () => C.boom(10, 4, 4, 2.2)]],
          say: [[0.3, "me", "알겠습니다. 고개 하나씩 넘어가겠습니다.", "Understood. We take the ridges one at a time.", 4.4]] }
      ];
    }
  };

  /* 2-5 수원 화성: the wall that is not to be shelled */
  S[16] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const J = C.prop("jeep", 0, 0, 0), J2 = C.prop("jeep", 0, 0, 0), men = many(C, 4, "rok"), cha = C.man("cha", 0, 0, -PI / 2), inf = many(C, 6, "nk"), W = 5.65;
      const drive = (z, v) => { J.position.set(-0.8, 0.27, z); J2.position.set(1.0, 0.27, z - 9); C.go(J, 0, 0, v); C.go(J2, 0, 0, v); seat(me, J, -0.45, 0.55, -0.22, "drive"); seat(kang, J, 0.5, 0.55, -0.22, "drive"); seat(kim, J, 0.42, 0.62, -1.2, "sit"); seat(park, J, -0.42, 0.62, -1.2, "sit"); me.gun(false); all(men, (a, i) => seat(a, J2, i % 2 ? 0.46 : -0.46, i < 2 ? 0.55 : 0.62, i < 2 ? -0.22 : -1.2, i < 2 ? "drive" : "sit")); };
      const all2 = [J, J2].concat(us, men);
      const rows = (z) => { all(inf, (a, i) => { a.at(19.8, z - 5.5 + i * 2.2, -PI / 2); a.y = W; a.pose("aim"); }); };
      const roll = (dt) => { if (Math.random() < dt * 8) C.dust(J.position.x, J.position.z - 2.6); };
      return [
        { t: 6.0, fade: "in", card: 3.3, on() { show(all2); drive(-246, 6); C.sfx("motor"); },
          cam: [[-22, 13, -262, 8, 3, -170, 48], [-6.4, 2.6, -232, 6, 3.6, -170, 46]], ease: "out", step: (k, t, dt) => roll(dt),
          say: [[2.7, "hq", "낙동강을 돌파한 아군 주력이 오산까지 올라왔다. 수원에서 손을 맞잡는다.", "Our main force broke out of the Nakdong and has reached Osan. We link up at Suwon.", 6.0]] },
        { t: 5.4, on() { show(all2); drive(-232, 4); kang.turn = -0.5; },
          cam: rel(J, [1.0, 2.5, 3.9, 0.1, 2.12, -0.6, 42], [0.8, 2.45, 3.5, 0.15, 2.14, -0.5, 40]), hand: 0.02, step(k, t, dt) { roll(dt); kang.head(0, t < 1.8 ? 0.6 : -0.3); kang.arm("L", t > 1.6 && t < 3.6 ? [-1.3, 0.2, 0.9] : null); },
          say: [[0.3, "kang", "문제는 화성이다. 차 대좌 잔존 병력이 성벽을 끼고 버티고 있다.", "The problem is the fortress. Cha's rearguard is holding the walls.", 5.3]] },
        { t: 6.4, on() { show(all2); drive(-208, 4); kim.gun(false); kim.turn = 0.75; },
          cam: rel(J, [3.2, 2.45, 1.0, 0.2, 2.2, -1.2, 42], [2.8, 2.4, 0.8, 0.25, 2.22, -1.2, 39]), hand: 0.018, step(k, t, dt) { roll(dt); kim.head(-0.15, 0.2 * Math.sin(t)); kim.arm("L", t > 1.8 && t < 5 ? [-1.75, 0.15, 0.15] : null); },
          say: [[0.3, "kim", "수원 화성… 수학여행 때 성곽길을 걸었던 곳입니다. 장안문 옆에 공심돈도 있습니다.", "Hwaseong… I walked the wall on a school trip. There's a gun tower by Janganmun.", 6.3]] },
        { t: 5.2, on() { show(all2); drive(-186, 4); park.turn = 0.7; kim.turn = -0.4; },
          cam: rel(J, [-3.4, 2.45, 0.9, -0.2, 2.2, -1.2, 40], [-3.0, 2.4, 0.7, -0.2, 2.22, -1.2, 37]), hand: 0.018, step(k, t, dt) { roll(dt); park.arm("R", t > 2.2 && t < 3.0 ? [-1.5, 0, 0.1] : null); park.head(0, t < 2 ? 0.1 : -0.2); },
          say: [[0.3, "park", "그럼 길 안내는 네가 해라. 여장 틈으로 내미는 놈부터 잡는다.", "Then you're our guide. We take whoever sticks his head between the crenels.", 5.1]] },
        { t: 5.4, on() { show(cha, inf); cha.at(20.2, -178, -PI / 2); cha.y = W; cha.pose("proud"); rows(-178); all(inf, (a, i) => { if (i === 2) a.at(19.8, -190, -PI / 2); a.y = W; }); },
          cam: [[14.8, W + 1.5, -181.2, 20.2, W + 1.9, -177.8, 40], [15.4, W + 1.7, -180.6, 20.2, W + 1.95, -177.8, 37]], hand: 0.01, step(k, t) { cha.head(0, 0.3 * Math.sin(t * 0.9)); cha.arm("R", t > 2.6 && t < 4.6 ? [-1.3, 0.5, 0.3] : null); },
          say: [[0.3, "cha", "이 성은 이백 년을 버텼다. 너희 따위가 넘을 성벽이 아니다.", "These walls have stood two hundred years. They won't fall to the likes of you.", 5.3]] },
        { t: 6.4, on() { show(all2); drive(-170, 0); J.userData.mv = J2.userData.mv = null; kang.at(1.4, -167.6, 0.5); kang.pose("hold"); park.at(-0.6, -168.2, 0.4); park.pose("hold"); kim.at(3.0, -168.6, -0.1); kim.pose("hold"); },
          cam: C.face(kang, -0.3, 2.2, { f: 40 }), hand: 0.01, step(k, t) { kang.head(-0.05, 0.7 * (1 - sm(t, 1.6, 2.2))); kang.arm("R", t > 0.6 && t < 1.8 ? [-0.9, 0.2, 0.7] : t > 3.6 && t < 5.4 ? [-1.55, 0, 0.1] : null); },
          say: [[0.3, "kang", "문화재다. 포격은 없다. 지프로 성곽을 따라 달려 장안문으로 들어간다.", "It's a national treasure. No artillery. We run the jeeps along the wall and go in through Janganmun.", 6.3]] },
        { t: 5.2, fade: "out", on() { show(all2, inf); drive(-168, 3); rows(-140); C.sfx("motor"); },
          cam: (k) => [-3.6 + k * 1.2, 1.9 + k * 0.7, J.position.z + 5.2 - k * 11, -0.9 + k * 0.6, 1.9 + k * 0.6, J.position.z - 0.4 + k * k * 14, 46], hand: 0.03, step(k, t, dt) { roll(dt * 2); const v = 3 + 9 * sm(t, 1.4, 2.6); [J, J2].forEach((g) => { g.userData.mv = [0, 0, v]; }); if (t > 2.2) inf.concat([park, kim]).forEach((a) => { if (Math.random() < dt * 4) a.fire(); }); }, ev: [[1.4, () => C.sfx("motor")], [2.6, () => C.shake(0.12)]],
          say: [[0.3, "me", "팔달문에서 남쪽 아군과 만나겠습니다. 출발하죠!", "We'll meet the southern force at Paldalmun. Let's go!", 4.2]] }
      ];
    }
  };

  /* 2-6 철원: they can see us too */
  S[22] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const men = many(C, 8, "rok"), truck = C.truck(0, 0, 0), nk = many(C, 3, "nk"), lamp = C.beam(0, 0, 0, 40, 5), wire = C.prop("fence", 0, 0, 0, -5.6, -238, -5.6, -212);
      /* (v194) the watch post the sniper cut stands on is a real tower now (rail.js crApproach: crPost(-10.0, -186.4, 7.1)), and the men on its deck have sandbags to fire over */
      const deckBags = C.bags(-10.0, -187.55, 3.4, 2); deckBags.position.y = 7.1;
      const file = (z, v) => { us.concat(men).forEach((a, i) => { const x = i % 2 ? -3.4 : -2.4; a.at(i < 6 ? x : 3.6, z - i * 1.7 + (i > 5 ? 9 : 0), 0); a.pose("hold"); a.gun(true); if (v) a.go(a.x, z + 200, v); }); };
      return [
        /* (v194) the truck drives up the road the way it faces (+z; the model's nose is -x) — it used to slide sideways across it — and the walking shots are shorter (32 s -> 25.4 s) */
        { t: 5.2, fade: "in", card: 3.3, on() { show(us, men, truck); file(-236, 1.5); truck.rotation.set(0, Math.PI / 2, 0); truck.position.set(1.8, 0.3, -252); C.go(truck, 0, 0, 1.5); C.sfx("motor"); },
          cam: [[6, 14, -276, -2, 3, -170, 48], [1.6, 2.4, -253, -2, 2.4, -200, 44]], ease: "out",
          say: [[2.0, "hq", "철원 평야는 넓고 열려 있다. 초소의 시야를 의식하며 북으로 간다.", "The Cheorwon plain is wide and open. Move north, mindful of the watchtowers.", 5.2]] },
        { t: 4.4, on() { show(us, men, truck); truck.userData.mv = null; truck.position.set(6.6, 0.0, -232); truck.rotation.set(0.1, 0.35, -0.16); park.at(3.2, -230.4, 0.6); park.pose("hold"); kim.at(4.0, -234, 0.4); kim.pose("carry"); kim.gun(false); men.slice(0, 2).forEach((a, i) => { a.at(5.0 + i * 1.5, -236.4, 0.35); a.gun(false); a.pose("carry"); }); kang.at(0.8, -232.4, 1.0); kang.pose("hold"); me.at(-0.4, -230.6, 0.6); all(men.slice(2), (a, i) => { a.at(-3, -236 - i * 1.6, 0); a.gun(true); a.pose("hold"); }); },
          cam: [[1.4, 1.5, -226.6, 4.0, 1.5, -231.6, 42], [1.8, 1.5, -227.2, 3.7, 1.55, -231.2, 39]], hand: 0.012, step(k, t, dt) { truck.position.x = 6.6 + Math.sin(t * 5) * 0.05 * (t < 2.4 ? 1 : 0); if (t < 2.4 && Math.random() < dt * 14) C.dust(6.2, -235.4); park.arm("L", t > 0.4 && t < 2.2 ? [-1.1, 0, 1.0] : t > 3.0 && t < 4.4 ? [-1.4, 0.9, 0.4] : null); park.yaw = t < 2.3 ? 0.7 : -0.4; }, ev: [[0.2, () => C.sfx("motor")]],
          say: [[0.5, "park", "논두렁 사이로 차가 빠진다. 철책선을 따라 걷는다.", "The trucks sink in the paddy banks. We walk along the wire.", 4.4]] },
        { t: 4.4, on() { show(us, men, wire); truck.rotation.set(0, 0, 0); file(-222, 0); us.concat(men).forEach((a) => a.pose("kneel")); kim.at(-2.2, -221, 0.25); kim.pose("kneel"); park.at(-3.2, -223.2, 0); kang.at(0.6, -222.4, 0); me.at(1.6, -224.0, 0); all(men, (a) => { if (a.x < 0) a.at(a.x - 1.2, a.z - 4, 0); a.pose("kneel"); }); },
          cam: [[-0.7, 1.5, -224.0, -3.6, 2.4, -206, 42], [-0.9, 1.5, -223.6, -4.0, 2.6, -206, 40]], hand: 0.01, step(k, t) { kim.head(-0.08, 0.25); kim.arm("L", t > 0.8 && t < 2.6 ? [-1.5, 0.1, 0.1] : null); if (t > 2.9) { kim.yaw = 2.25; kim.head(0, 0.1); } },
          say: [[0.3, "kim", "저기 초소에 불빛이 보입니다. 저쪽도 우리를 보고 있습니다.", "There's a light in that watchtower. They can see us too.", 4.3]] },
        { t: 3.0, on() { show(us, men, nk, deckBags); file(-222, 0); us.concat(men).forEach((a) => a.pose("kneel")); all(nk, (a, i) => { a.at([-9.8, -8.4, -11.4][i], -186 - i * 0.4, PI); a.y = 7.1; a.pose(i === 1 ? "aim" : "hold"); }); },
          cam: [[-8.6, 9.3, -182.6, -5.6, 5.6, -205, 40], [-8.9, 9.2, -183.0, -4.8, 4.4, -212, 36]], hand: 0.01, step(k, t) { nk[0].head(0.15, 0.3 * Math.sin(t * 1.2)); nk[0].arm("R", t > 1.4 ? [-1.45, -0.2, 0.1] : null); } },
        { t: 4.2, on() { show(us, men, wire); kang.at(-4.5, -224.6, -0.35); kang.pose("hold"); kang.arm("L", null); park.at(-3.0, -226.4, 0.1); park.pose("kneel"); kim.at(-1.8, -225.4, 0.1); kim.pose("kneel"); me.at(-0.6, -226.6, 0); me.pose("kneel"); all(men, (a, i) => { a.at(-3 + (i % 3) * 1.6, -229 - i, 0); a.pose("kneel"); }); },
          cam: C.face(kang, 0.55, 2.3, { f: 40 }), hand: 0.01, step(k, t) { kang.arm("R", [-1.35, -0.3, 0.1]); kang.head(0, t > 2.8 ? 0.5 * sm(t, 2.8, 3.4) : -0.1); },
          say: [[0.3, "kang", "철책 너머가 바로 북이다. 여기서 끝을 본다.", "Past the wire is the north. We finish it here.", 4.1]] },
        { t: 4.2, fade: "out", on() { show(us, men); all(us, (a, i) => { a.at([1.6, -1.8, 0.1, -0.7][i], [-226, -225.6, -226.6, -224][i], 0); a.pose("hold"); a.gun(true); }); all(men, (a, i) => { a.at(i % 2 ? 4 : -4, -227 - i * 1.2, 0); a.pose("kneel"); }); C.sfx("reload"); },
          cam: [[1.4, 1.45, -219.6, -0.5, 1.5, -225, 42], [0.9, 1.35, -220.4, -0.6, 1.55, -225, 39]], hand: 0.016, step(k, t, dt) { aimAll(us, t, 1.9); if (t > 3.0) us.concat(men).forEach((a) => { if (Math.random() < dt * 5) a.fire(); }); }, ev: [[3.7, () => { C.boom(-9, 7, -186, 2.4); C.shake(0.2); }]],
          say: [[0.3, "me", "알겠습니다. 초소부터 하나씩 정리하겠습니다.", "Understood. We clear the towers one by one.", 4.2]] }
      ];
    }
  };

  /* ================= 3막 북진 ================= */
  const lie = (g, x, y, z) => { g.position.set(x, y, z); g.rotation.set(-PI / 2, 0, 0); return g; };

  /* 3-1 DMZ · 판문점: one lane through the mines */
  S[2] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const men = many(C, 8, "rok"), wire = C.prop("fence", 0, 0, 0, -4.4, -56, -4.4, -38), tape = [lie(C.card(0.12, 22, 0xf4f0e0), -0.95, 0.36, -44), lie(C.card(0.12, 22, 0xf4f0e0), 0.95, 0.36, -44)], mine = [[2.7, -47.4, -2.7], [-2.6, -43.4, 2.8], [2.9, -39.6, -2.8]].map((q) => C.board("지뢰", "MINES", "MINES · 지뢰", "#a8281c", 0.95, 0.6, q[0], 0.95, q[1], q[2])), set = [wire].concat(tape, mine);
      const cha = C.man("cha", 0, 0, PI), apc = C.prop("apc", 0, 0, PI), inf = many(C, 7, "nk"), bags = [-3.4, 0, 3.4].map((x) => C.own(C.bags(x, -34.9, 2.8, 3)));
      return [
        { t: 6.0, fade: "in", card: 3.3, on() { show(set, us, men); kang.at(0.4, -50.6, 0); park.at(-2.6, -51, -0.4); kim.at(-1.2, -52.6, 0); me.at(1.8, -52.4, 0); all(men, (a, i) => { a.at(i % 2 ? 3.2 : -3.0, -55 - i * 1.4, 0); a.pose("hold"); a.go(a.x, -53 - i, 1.0); }); },
          cam: [[2, 11, -84, 0, 4, -10, 48], [2.0, 2.4, -59.5, -0.2, 2.2, -36, 44]], ease: "out", ev: [[2.2, () => C.boom(-26, 4, 20, 2)]],
          say: [[2.7, "hq", "남방한계선 돌파를 허가한다. 판문점을 확보하라.", "You're cleared to cross the southern boundary. Secure Panmunjom.", 5.9]] },
        { t: 6.2, on() { show(set, us, men.slice(0, 3)); park.at(-3.7, -48.6, -0.6); park.pose("hold"); park.gun(false); kim.at(-2.2, -49.4, -0.6); kim.pose("hold"); kang.at(2.6, -51.4, 0); me.at(1.4, -52, 0); all(men, (a, i) => a.at(3 - i, -54 - i, 0)); },
          cam: [[-2.0, 1.6, -44.6, -3.2, 1.62, -48.8, 40], [-2.3, 1.62, -45.2, -3.3, 1.64, -48.7, 36]], hand: 0.01, step(k, t) { park.arm("R", [-1.35, -0.25, 0.1]); park.head(-0.05, t < 3.6 ? -0.2 : 0.55 * sm(t, 3.6, 4.2)); kim.head(0, -0.5); },
          say: [[0.3, "park", "GOP 근무할 때 저 철책을 매일 봤지. 넘어갈 날이 올 줄은 몰랐다.", "I stared at that fence every day on guard duty. Never thought I'd cross it.", 6.0]] },
        { t: 4.6, on() { show(set, us, men.slice(0, 3)); kim.at(1.5, -49.2, 0.7); kim.pose("hold"); kim.go(1.9, -48.8, 0.5); park.at(-0.6, -51.4, 0.2); park.gun(true); kang.at(0.6, -53, 0); me.at(-2.2, -52.6, 0); all(men, (a, i) => a.at(-3 + i * 2, -55 - i, 0)); },
          cam: [[-0.5, 1.25, -45.4, 1.9, 1.4, -49, 42], [0.0, 1.35, -45.9, 1.9, 1.48, -49, 38]], hand: 0.012, step(k, t) { if (!kim.to) kim.yaw = t < 2 ? 0.5 : -0.4; kim.head(t < 2 ? 0.3 : 0.1, t < 2 ? 0 : -0.3); kim.tremble = 0.5; },
          say: [[0.6, "kim", "지뢰 지대는… 괜찮은 겁니까?", "The minefields… are we okay?", 4.4]] },
        { t: 5.8, on() { show(set, us, men.slice(0, 3)); kang.at(0, -46.6, PI - 0.4); kang.pose("hold"); kim.at(0.7, -49.6, 0); park.at(-0.6, -54.2, 0); me.at(0, -55.4, 0); all(men, (a, i) => a.at(-0.4 + i * 0.4, -57 - i * 1.3, 0)); },
          cam: C.over(kim, kang, -1, { f: 42, off: 1.3 }), hand: 0.01, step(k, t) { kang.arm("L", t > 0.4 && t < 2.2 ? [-1.0, 0.4, 0.9] : null); kang.arm("R", t > 2.9 && t < 4.8 ? [-1.1, 0, 0.2 + 0.25 * Math.sin(t * 8)] : null); kim.head(0.1, 0); },
          say: [[0.3, "kang", "공병이 길을 냈다. 길 밖으로 한 발짝도 벗어나지 마.", "The engineers cleared a lane. Don't step one foot outside it.", 5.6]] },
        { t: 5.4, on() { show(cha, apc, inf, bags); apc.position.set(3.4, 0.3, -27.4); cha.at(0, -33, PI); cha.pose("proud"); all(inf, (a, i) => { a.at([-3.4, -2.0, 2.0, 3.2, 4.3, -4.4, -1.2][i], i < 5 ? -33.6 - (i % 2) * 0.5 : -30.6, PI); a.pose(i < 5 ? "aim" : "hold"); }); },
          cam: [[1.6, 1.5, -38.4, 0, 1.85, -33, 42], [1.2, 1.6, -37.4, 0.02, 1.88, -33, 38]], hand: 0.012, step(k, t) { cha.arm("R", t > 2.4 && t < 4.6 ? [-1.45, 0, 0.1] : null); cha.head(-0.05, 0.25 * Math.sin(t)); },
          say: [[0.3, "cha", "여기서부턴 우리 땅이다. 한 걸음 내디딜 때마다 대가를 치르게 될 거다.", "From here on it's our ground. Every step will cost you.", 5.2]] },
        { t: 3.2, on() { show(set, us); park.at(-0.2, -47.4, 0.2); park.pose("hold"); kim.at(0.5, -49.0, 0); kang.at(-0.4, -50.6, 0); me.at(0.4, -52, 0); },
          cam: C.face(park, 0.3, 2.0, { f: 36 }), hand: 0.01, step(k, t) { park.head(-0.06, t > 1.6 ? 0.35 : 0); if (t > 0.5 && t < 1.4) park.jolt = 0.1 + 0.08 * Math.sin(t * 20); },
          say: [[0.3, "park", "말은 끝까지 많네.", "Still talking, that one.", 3.0]] },
        { t: 5.2, fade: "out", on() { show(set, us, men); [kang, me, park, kim].concat(men).forEach((a, i) => { a.at(i % 2 ? 0.25 : -0.25, -46.4 - i * 1.7, 0); a.pose("hold"); a.gun(true); a.go(a.x, -10, 1.7); }); },
          cam: (k) => [1.7 - k * 0.3, 0.7 + k * 0.6, kang.z + 6.0 - k * 1.2, 0, 1.25, kang.z - 1.6, 44], hand: 0.014, step(k, t) { kim.head(0.35, 0); }, ev: [[2.4, () => { C.boom(-13, 0.5, -30, 2); C.shake(0.2); us.concat(men).forEach((a) => a.flinch()); }]] }
      ];
    }
  };

  /* 3-2 평화의 집: a name to give back */
  S[3] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const men = many(C, 6, "rok"), spec = many(C, 8, (i) => (i % 3 === 0 ? "nkt" : "nk")), cr = [C.own(C.crate(1.9, -44.6, 0.3)), C.own(C.crate(1.9, -44.6, 0.1, 0.56)), C.own(C.crate(-2.6, -45.4, -0.2))];
      return [
        { t: 6.0, fade: "in", card: 3.3, on() { show(us, men, spec, cr); all(us, (a, i) => { a.at(-1.8 + i * 1.2, -53 - (i % 2), 0); a.pose("hold"); a.go(a.x, -46.6 - (i % 2), 1.2); }); all(men, (a, i) => { a.at(i % 2 ? 3 : -3.2, -56 - i, 0); a.go(a.x, -49 - i, 1.2); }); all(spec, (a, i) => { a.at(12 - i * 0.9, -10 + i * 1.2, -PI / 2); a.pose("hold"); a.go(-14, -12 + i * 1.6, 3.6); }); },
          cam: [[1.4, 10, -76, 1, 5, -10, 48], [0.6, 2.7, -58.5, 1.4, 2.7, -24, 44]], ease: "out",
          say: [[2.7, "hq", "평화의 집 일대에 적 특수부대가 침투했다.", "Enemy special forces have moved into the Peace House grounds.", 5.8]] },
        { t: 5.6, on() { show(us, men, cr); kim.at(0.4, -47.4, 0.5); kim.pose("hold"); kang.at(-1.6, -49.2, 0.2); park.at(2.2, -49.4, 0); me.at(-3.2, -48.6, 0); all(men, (a, i) => { a.at(-4 + i * 1.6, -52 - (i % 2), 0); }); },
          cam: C.face(kim, -0.32, 2.2, { f: 38, push: 0.18 }), hand: 0.01, step(k, t) { kim.head(t < 2.2 ? -0.2 : 0.18 * sm(t, 2.6, 3.4), t < 2.2 ? 0.45 : 0); },
          say: [[0.4, "kim", "이름이 평화의 집인데… 여기서 싸워야 합니다.", "It's called the Peace House… and we have to fight in it.", 5.4]] },
        { t: 5.6, on() { show(us, men, cr); kim.at(0.4, -47.4, 0.3); kim.pose("hold"); kang.at(-2.4, -49.0, 0.8); kang.pose("hold"); kang.go(-0.75, -47.2, 1.5); park.at(2.4, -49.8, 0); me.at(3.4, -50.4, 0); all(men, (a, i) => { a.at(-4 + i * 1.6, -53 - (i % 2), 0); }); },
          cam: [[-1.3, 1.72, -43.4, -0.1, 1.6, -47.4, 40], [-1.0, 1.7, -43.9, -0.15, 1.62, -47.3, 37]], hand: 0.01, step(k, t) { if (!kang.to) { kang.yaw = 0.35; kang.head(0, t < 3 ? 0.55 : 0); } kang.arm("L", t > 1.6 && t < 3.6 ? [-1.1, 0.4, 0.5] : null); kim.head(0, t > 1.5 && t < 3.6 ? -0.5 : 0); },
          say: [[0.6, "kang", "그러니 빨리 끝내자. 이름값을 하게 돌려놓자고.", "Then let's be quick about it, and give it back its name.", 5.4]] },
        { t: 3.2, on() { show(spec); all(spec, (a, i) => { a.at(-7 + i * 1.5, -12 + (i % 3) * 1.4, PI); a.pose("hold"); a.go(-4.6 + i * 1.25, -24.6 + (i % 2) * 1.2, 4.6); }); C.sfx("whoosh"); },
          cam: [[1.4, 0.7, -31.5, 0, 1.6, -16, 44], [0.7, 0.8, -31.0, 0, 1.5, -20, 42]], hand: 0.03, step(k, t) { all(spec, (a) => { if (!a.to && a.p !== "aim") a.pose("aim"); }); C.shake(0.02); } },
        { t: 5.4, on() { show(us, men, cr); park.at(0.9, -45.8, 0.3); park.pose("kneel"); kang.at(-0.6, -46.4, 0.4); kang.pose("kneel"); kim.at(2.3, -46.6, -0.2); kim.pose("kneel"); me.at(-1.9, -47.0, 0.4); me.pose("kneel"); all(men, (a, i) => { a.at(-4 + i * 1.6, -51 - (i % 2), 0); a.pose("kneel"); }); },
          cam: [[-0.4, 1.35, -42.4, 0.8, 1.25, -45.9, 40], [-0.1, 1.32, -42.8, 0.85, 1.26, -45.9, 37]], hand: 0.01, step(k, t) { park.arm("L", t > 0.4 && t < 2.6 ? [-1.55, 0.1, 0.1] : null); park.head(0, t > 2.8 ? -0.6 : 0); },
          say: [[0.3, "park", "도보다리 건너면 판문각이다. 엄폐 잘 해.", "Across the footbridge is Panmungak. Stay in cover.", 5.2]] },
        { t: 5.2, fade: "out", on() { show(us, men, cr); me.at(-0.2, -46.8, 0); me.pose("kneel"); kang.at(-1.7, -48.0, 0); park.at(1.4, -48.2, 0); kim.at(2.7, -49.2, 0); all([kang, park, kim], (a) => a.pose("kneel")); all(men, (a, i) => { a.at(i % 2 ? 4.2 : -4, -50 - i, 0); a.pose("kneel"); }); C.sfx("reload"); },
          cam: (k) => [-1.2 + k * 0.4, 1.35, Math.max(-43.2, me.z + 3.6), -0.1, 1.45, me.z - 0.2, 42], hand: 0.016, step(k, t, dt) { if (t > 1.7 && me.p === "kneel") { me.pose("hold"); me.go(0.4, -20, 4.0); } if (t > 2.3 && kang.p === "kneel") all([kang, park, kim].concat(men), (a) => { a.pose("hold"); a.go(a.x * 0.8, -24, 3.8); }); if (t > 3 && Math.random() < dt * 8) me.fire(); }, ev: [[3.2, () => { C.boom(4, 1, -30, 1.8); C.shake(0.2); }]],
          say: [[0.3, "me", "선두는 제가 서겠습니다.", "I'll lead.", 2.6]] }
      ];
    }
  };

  /* 3-3 개성공단: the door gun */
  S[13] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const cab = C.prop("cabin"), bird = [0, 1, 2].map(() => C.prop("allyHeli")), cha = C.man("cha", 0, 0, PI), inf = many(C, 7, "nk"), apc = C.prop("apc", 0, 0, PI), work = many(C, 3, "civ");
      const F = -1.26, fly = (y, z, v, vy) => { cab.position.set(0, y, z); cab.rotation.set(0.05, 0, 0); C.go(cab, 0, vy || 0, v); seat(kang, cab, 0.95, F, 0.9); seat(park, cab, -1.0, F, 1.2); seat(kim, cab, 0.85, F, -0.7); seat(me, cab, -0.8, F, -0.9); C.sfx("motor"); };
      const sway = (t, k) => { cab.rotation.z = Math.sin(t * 0.9) * 0.05 * (k || 1); cab.rotation.x = 0.05 + Math.sin(t * 1.3) * 0.02; };
      const wing = (t) => { bird[1].position.y += Math.sin(t * 1.4) * 0.006; };
      const mates = () => { bird[0].position.set(13, cab.position.y + 1, cab.position.z + 9); bird[1].position.set(-14, cab.position.y - 1, cab.position.z - 4); bird.slice(0, 2).forEach((g) => { g.rotation.set(0.1, 0, 0); g.userData.mv = cab.userData.mv; }); };
      return [
        { t: 6.2, fade: "in", card: 3.3, on() { show(bird); all(bird, (g, i) => { g.position.set([0, 11, -11][i], 15 + i * 1.4, -262 - i * 8); g.rotation.set(0.12, 0, 0); C.go(g, 0, 0, 15); }); C.sfx("motor"); },
          cam: [[-28, 30, -266, 4, 10, -190, 48], [-9, 9, -226, 1, 12, -180, 48]], ease: "out", step: (k, t) => wing(t),
          say: [[2.6, "hq", "개성공업지구를 탈환한다. 정문 앞까지 헬기로 강습 진입하라.", "We retake the Kaesong complex. Air assault to the main gate.", 6.1]] },
        { t: 5.8, on() { show(us, cab, bird.slice(0, 2)); fly(19, -250, 8); mates(); kim.turn = -0.35; kim.gun(false); },
          cam: rel(cab, [-0.6, 19.5, 1.6, 0.9, 19.35, -0.8, 44], [-0.4, 19.5, 1.2, 0.9, 19.38, -0.8, 40]), hand: 0.02, step(k, t) { sway(t); kim.head(t < 2.4 ? 0.2 : 0.02, t < 2.4 ? 0.7 : -0.15); },
          say: [[0.3, "kim", "여기… 남북이 같이 일하던 곳입니까? 뉴스에서 봤습니다.", "This is… where North and South used to work together, right? I saw it on the news.", 5.7]] },
        { t: 5.4, on() { show(us, cab, bird.slice(0, 2)); fly(18, -236, 8); mates(); park.turn = PI - 0.5; kim.turn = -0.5; kim.gun(false); },
          cam: rel(cab, [0.5, 18.5, -1.7, -0.95, 18.35, 1.2, 46], [0.35, 18.48, -1.3, -0.95, 18.38, 1.2, 42]), hand: 0.02, step(k, t) { sway(t); park.head(0.05, t < 2.4 ? 0.2 : -0.5); kim.head(0, 0); },
          say: [[0.3, "park", "그래. 공장은 멀쩡하다더라. 사람만 바뀌었지.", "That's the one. They say the factories are fine. Only the people changed.", 5.2]] },
        { t: 5.4, on() { show(cha, inf, apc); cha.at(0.3, -62.4, PI); cha.pose("proud"); apc.position.set(-3.8, 0.3, -55); all(inf, (a, i) => { a.at([-5, -3.4, 2.4, 4, 5.4, -1.8, 1.6][i], [-61, -62.6, -62.6, -61, -62, -58.6, -58.4][i], PI); a.pose(i % 2 ? "hold" : "aim"); a.head(-0.35, 0); }); },
          cam: [[1.9, 1.0, -68.0, 0.2, 2.5, -60, 46], [1.3, 1.25, -66.8, 0.25, 2.2, -61, 42]], hand: 0.012, step(k, t) { cha.head(-0.25 * sm(t, 0.3, 1.0), 0.15 * Math.sin(t)); cha.arm("R", t > 2.8 && t < 4.8 ? [-1.5, 0.5, 0.3] : null); },
          say: [[0.3, "cha", "개성은 평양으로 가는 문이다. 이 문은 열리지 않는다.", "Kaesong is the door to Pyongyang. That door stays shut.", 5.2]] },
        { t: 6.2, on() { show(us, cab, bird.slice(0, 2)); fly(16.5, -210, 8); mates(); seat(me, cab, 1.1, F, -2.3); seat(kim, cab, 0.95, F, -1.5); seat(park, cab, -1.25, F, 0.1); kang.turn = PI + 0.35; all([park, kim, me], (a) => { a.turn = 0; }); kim.gun(true); },
          cam: rel(cab, [-0.35, 16.95, -1.9, 0.9, 16.95, 0.9, 46], [-0.15, 16.95, -1.5, 0.92, 16.97, 0.9, 42]), hand: 0.02, step(k, t) { sway(t); kang.arm("L", [-2.7, 0, 0.35]); kang.head(0, t < 3 ? 0 : -0.35); },
          say: [[0.3, "kang", "문이면 열면 되지. 공장 건물은 최대한 살린다, 노동자 오사 금지.", "Then we open it. Spare the factories where we can, and no one shoots a worker.", 6.1]] },
        { t: 5.4, on() { show(us, cab, bird.slice(0, 2)); fly(15, -186, 9); mates(); seat(park, cab, -1.35, F, 1.15, "aim"); park.turn = -0.45; },
          cam: rel(cab, [-3.7, 15.5, 3.4, -1.1, 15.35, 0.9, 42], [-3.3, 15.4, 3.2, -1.1, 15.35, 0.9, 40]), hand: 0.03, step(k, t, dt) { sway(t, 1.8); if (t > 3.1 && Math.random() < dt * 9) park.fire(); }, ev: [[1.0, () => { C.boom(9, 13, -162, 1); C.shake(0.2); }], [2.3, () => { C.boom(-9, 17, -152, 1); C.shake(0.26); all(us, (a) => a.flinch()); }], [3.8, () => { C.boom(5, 12, -140, 1); C.shake(0.2); }]],
          say: [[0.3, "park", "착륙 지점까지 지상 사격이 셀 거다. 도어건은 내가 맡는다.", "Ground fire will be heavy all the way in. I'll take the door gun.", 5.2]] },
        { t: 5.2, fade: "out", on() { show(us, cab, bird.slice(0, 2)); fly(12, -142, 9, -1.7); mates(); seat(me, cab, 1.05, F, 1.0); me.turn = 0.35; seat(kang, cab, 0.6, F, -0.8); },
          cam: relY(cab, [3.5, 0.75, 3.9, 0.95, 0.3, 0.8, 44], [2.9, 0.65, 3.7, 1.0, 0.3, 0.9, 40]), hand: 0.03, step(k, t, dt) { sway(t, 1.5); cab.rotation.x = -0.08; me.head(t < 1.2 ? 0.25 : 0, 0); if (t > 3) for (let i = 0; i < 2; i++) if (Math.random() < dt * 20) C.dust((Math.random() - 0.5) * 9, cab.position.z + (Math.random() - 0.5) * 9); }, ev: [[1.6, () => C.shake(0.15)], [3.4, () => C.shake(0.2)]],
          say: [[0.3, "me", "착륙하면 제가 먼저 내리겠습니다.", "When we touch down, I'm first out.", 3.8]] }
      ];
    }
  };

  /* 3-4 남포 서해갑문: ten times our height */
  S[20] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const men = many(C, 8, "rok"), J = C.prop("jeep", 0, 0, 0), J2 = C.prop("jeep", 0, 0, 0), beam = C.beam(3, 9, -10, 30, 3.4), nk = many(C, 4, "nk");
      const base = () => { J.position.set(3.0, 0.3, -62); J2.position.set(-3.6, 0.3, -66); J.userData.mv = J2.userData.mv = null; };
      return [
        { t: 6.4, fade: "in", card: 3.3, on() { show(us, men, J, J2); base(); J.position.z = -80; J2.position.z = -86; C.go(J, 0, 0, 3.0); C.go(J2, 0, 0, 3.4); all(us, (a, i) => { a.at(-1.5 + i * 1.2, -66 - (i % 2), 0); a.pose("hold"); a.go(a.x, -40, 1.4); }); all(men, (a, i) => { a.at(i % 2 ? 5.6 : -5.6, -68 - i, 0); a.go(a.x, -40, 1.4); }); C.sfx("motor"); },
          cam: [[0.6, 11.5, -94.5, 0, 6, -20, 48], [-3.2, 3.0, -76, 1, 3.4, -36, 46]], ease: "out",
          say: [[2.7, "hq", "평양이 가깝다. 남포 서해갑문을 넘어야 평양 서쪽 길이 열린다.", "Pyongyang is close. Cross the Nampo sea lock and the western road to the city opens.", 6.3]] },
        { t: 3.8, on() { show(us, men.slice(0, 4), J, J2); base(); park.at(1.6, -51.6, 0.2); park.pose("hold"); kim.at(0.2, -52.4, 0.2); kang.at(-1.6, -53, 0); me.at(3.2, -53, 0); all(men, (a, i) => a.at(-5 + i, -56, 0)); },
          cam: [[0.6, 0.9, -55.4, 5.4, 5.0, -38, 48], [0.7, 0.95, -55.0, 5.8, 6.4, -38, 46]], hand: 0.01, step(k, t) { park.head(-0.5 * sm(t, 0.2, 1.0), 0.15); kim.head(-0.45 * sm(t, 0.6, 1.4), 0); },
          say: [[0.3, "park", "갑문 문짝이 저렇게 클 줄 몰랐습니다.", "I didn't know the gates were this big.", 3.7]] },
        { t: 3.6, on() { show(us, men.slice(0, 4), J, J2); base(); park.at(1.4, -51.6, 0.1); park.pose("hold"); kim.at(0.1, -52.6, 0.1); },
          cam: C.face(park, 0.3, 2.1, { f: 38 }), hand: 0.01, step(k, t) { park.head(-0.35 * (1 - sm(t, 1.4, 2.0)), t > 1.8 ? -0.5 : 0); park.arm("L", t < 1.6 ? [-2.3, 0, 0.25] : null); },
          say: [[0.2, "park", "우리 키의 열 배는 되겠네.", "Ten times our height, easy.", 3.4]] },
        { t: 6.2, on() { show(us, men.slice(0, 4), J, J2); base(); kang.at(-0.6, -50.4, PI - 0.7); kang.pose("hold"); park.at(1.2, -52.4, -0.5); kim.at(0.1, -53.4, 0); me.at(-1.4, -53.2, 0.3); all(men, (a, i) => a.at(-4 + i * 2, -56, 0)); },
          cam: C.over(park, kang, 1, { f: 42, off: 1.35 }), hand: 0.01, step(k, t) { kang.arm("R", t > 0.5 && t < 2.2 ? [-0.7, 0, 0.7 + 0.2 * Math.sin(t * 9)] : t > 2.7 && t < 4.6 ? [-1.9, 0.5, 0.5] : null); kang.head(-0.05, t > 2.7 && t < 4.4 ? 0.6 : 0); },
          say: [[0.3, "kang", "문짝 밑으로 기어가진 않는다. 둑길 위로 간다. 난간 뒤를 믿어라.", "We don't crawl under the gates. We take the dike road. Trust the railings.", 6.1]] },
        { t: 5.6, on() { show(us, men.slice(0, 4), J, J2); base(); kim.at(0.8, -50.6, 0.1); kim.pose("hold"); kang.at(2.6, -53.6, 0.3); park.at(-1.2, -53.4, 0); me.at(-2.8, -52.8, 0); },
          cam: C.face(kim, -0.35, 2.1, { f: 38, push: 0.2 }), hand: 0.01, step(k, t) { kim.head(-0.18 * sm(t, 1.8, 2.6), 0.15); kim.arm("L", t < 1.8 ? [-1.5, -0.2, 0.35] : null); },
          say: [[0.3, "kim", "바닷바람이 차갑습니다… 평양 쪽 하늘이 조금 붉어 보입니다.", "The sea wind is cold… and the sky over Pyongyang looks a little red.", 5.5]] },
        { t: 5.6, fade: "out", on() { show(us, men, J, J2, beam, nk); J.position.set(1.8, 0.3, -56); J2.position.set(1.4, 0.3, -65); C.go(J, 0, 0, 1.2); C.go(J2, 0, 0, 1.2); seat(me, J, -0.45, 0.55, -0.22, "drive"); me.gun(false); seat(kang, J, 0.5, 0.55, -0.22, "drive"); seat(park, J, 0.42, 0.62, -1.2, "sit"); seat(kim, J, -0.42, 0.62, -1.2, "sit"); all(men, (a, i) => seat(a, J2, i % 2 ? 0.46 : -0.46, i < 2 ? 0.55 : 0.62, i < 2 ? -0.22 : -1.2, i < 2 ? "drive" : "sit")); show(us, men.slice(0, 4), J, J2, beam, nk); all(nk, (a, i) => { a.at(-3 + i * 2, -14, PI); }); C.sfx("motor"); },
          cam: (k) => [1.6 + k * 0.6, 2.2 + k * 0.5, J.position.z + 3.4 - k * k * 9, -0.7 + k * 0.4, 2.0 + k, J.position.z - 0.3 + k * k * k * k * k * 12, 46], hand: 0.02, step(k, t, dt) { beam.rotation.set(0.5, 0, 0.6 * Math.sin(t * 1.1)); const v = 1.2 + 7 * sm(t, 2.6, 3.8); [J, J2].forEach((g) => { g.userData.mv = [0, 0, v]; }); if (Math.random() < dt * 10) C.dust(J.position.x, J.position.z - 2.6); }, ev: [[2.7, () => C.sfx("motor")]],
          say: [[0.3, "me", "저 불빛이 마지막 경계선입니다. 제가 먼저 갑니다.", "That light is the last checkpoint. I'll go first.", 4.8]] }
      ];
    }
  };

  /* 3-5 평양: snow */
  S[4] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const men = many(C, 8, "rok"), truck = C.truck(0, 0, 0), cha = C.man("cha", 0, 0, PI), inf = many(C, 9, (i) => (i % 4 === 3 ? "nkt" : "nk")), tank = C.tank(0, 0, PI), bags = [-3.8, -0.6, 2.6].map((x) => C.own(C.bags(x, -21.6, 2.8, 3)));
      return [
        { t: 6.0, fade: "in", card: 3.3, on() { show(us, men, truck); truck.position.set(2.2, 0.3, -66); C.go(truck, 0, 0, 1.4); all(us, (a, i) => { a.at(-1.8 + i * 1.1, -54 - (i % 2), 0); a.pose("hold"); a.go(a.x, -30, 1.3); }); all(men, (a, i) => { a.at(i % 2 ? 4.4 : -4.2, -55 - i * 1.3, 0); a.go(a.x, -30, 1.3); }); C.sfx("motor"); },
          cam: [[-4, 13, -86, 0, 6, -10, 48], [-2.4, 2.4, -61.5, 0.2, 2.6, -28, 44]], ease: "out", ev: [[1.8, () => C.boom(-14, 5, 8, 2)], [4.4, () => C.boom(12, 5, 20, 2)]],
          say: [[2.7, "hq", "평양 외곽 돌파. 마지막 시가전이다.", "We're through the outskirts. This is the last street fight.", 5.8]] },
        { t: 5.0, on() { show(us, men.slice(0, 4), truck); truck.userData.mv = null; truck.position.set(3.4, 0.3, -55.6); kim.at(0.6, -48.6, 0.2); kim.pose("hold"); kim.gun(false); park.at(-1.2, -50.4, 0.2); kang.at(-2.8, -49.6, 0.2); me.at(2.0, -51.2, 0); all(men, (a, i) => a.at(-4 + i * 2, -53.4, 0)); },
          cam: C.face(kim, 0.3, 2.1, { f: 38 }), hand: 0.01, step(k, t) { kim.tremble = 1.4; kim.arm("L", [-1.75, -0.25, -0.25]); kim.arm("R", [-1.75, 0.25, -0.25]); kim.head(0.22, 0); },
          say: [[0.6, "kim", "눈이… 손가락이 얼 것 같습니다.", "This snow… I can't feel my fingers.", 4.8]] },
        { t: 5.4, on() { show(us, men.slice(0, 4), truck); kim.at(0.7, -48.6, -0.7); kim.pose("hold"); kim.gun(true); park.at(-1.4, -49.6, 0.9); park.pose("hold"); park.go(-0.6, -48.4, 1.4); kang.at(-2.9, -50.8, 0.2); me.at(2.4, -51.2, 0); },
          cam: [[0.0, 1.72, -44.8, 0.05, 1.55, -48.6, 40], [0.05, 1.7, -45.2, 0.05, 1.56, -48.6, 37]], hand: 0.01, step(k, t) { if (!park.to) { park.yaw = 0.95; park.arm("L", t > 0.9 && t < 2.8 ? [-1.1, 0.2, 0.1] : null); } kim.tremble = 0.8 * (1 - sm(t, 2, 3.4)); kim.head(0.05, 0); if (t > 1.6 && t < 1.7) kim.jolt = 0.3; },
          say: [[0.4, "park", "총은 품에 안고 다녀. 얼면 안 나간다.", "Keep your rifle under your coat. A frozen gun won't fire.", 5.2]] },
        { t: 5.6, on() { show(cha, inf, tank, bags); tank.position.set(3.4, 0.3, -13.5); cha.at(-0.6, -19.4, PI); cha.pose("proud"); all(inf, (a, i) => { a.at([-4.6, -3.2, 1.2, 2.6, -5.4, -2.2, 0.8, 4.6, -3.8][i], i < 4 ? -20.4 : -16.4 + (i % 2), PI); a.pose(i < 4 ? "aim" : "hold"); }); },
          cam: [[-2.0, 1.45, -24.1, -0.45, 1.9, -19.2, 44], [-1.5, 1.5, -23.6, -0.55, 1.88, -19.2, 41]], hand: 0.012, step(k, t) { cha.arm("R", t > 0.4 && t < 2.6 ? [-2.7 + 0.2 * Math.sin(t * 7), 0, 0.2] : null); cha.head(-0.08, 0.2 * Math.sin(t)); }, ev: [[2.8, () => { C.boom(-12, 4, -8, 2); C.shake(0.12); }]],
          say: [[0.3, "cha", "평양은 무너지지 않는다! 광장에서 기다리겠다.", "Pyongyang does not fall! I'll be waiting in the square.", 5.4]] },
        { t: 5.2, on() { show(us, men.slice(0, 4), truck); kang.at(0, -46.6, 0.1); kang.pose("hold"); park.at(1.6, -48.4, 0); park.pose("hold"); kim.at(-1.5, -48.6, 0); kim.gun(true); kim.pose("hold"); me.at(-3.0, -48.2, 0); all(men, (a, i) => a.at(-4 + i * 2.6, -51.4, 0)); },
          cam: C.face(kang, 0.32, 2.2, { f: 38, push: 0.2 }), hand: 0.01, step(k, t) { kang.head(0, t > 2.6 ? -0.4 * sm(t, 2.6, 3.2) : 0.1); kang.arm("R", t > 3.0 && t < 4.6 ? [-1.5, 0, 0.12] : null); },
          say: [[0.3, "kang", "기다려 준다니 고맙군. 늦지 않게 가 주자.", "Kind of him to wait. Let's not be late.", 5.0]] },
        { t: 5.0, fade: "out", on() { show(us, men); us.concat(men).forEach((a, i) => { const x = [0, 1.5, -1.5, 0.7, -3, 3.2, -4.4, 4.6, -2.4, 2.4, -0.8, 0.2][i]; a.at(x, -47 - (i > 3 ? 1.4 + (i % 4) : i * 0.5), 0); a.pose("hold"); a.gun(true); a.go(x, 0, 2.2); }); C.sfx("reload"); },
          cam: (k) => [1.2 - k * 1.0, 0.95 + k * 0.5, Math.max(-42.4, kang.z + 4.4) - k * 0.8, 0, 1.4, kang.z - 1, 44], hand: 0.02, step(k, t, dt) { const run = sm(t, 1.4, 2.2); us.concat(men).forEach((a, i) => { if (a.to) a.to[2] = 2.2 + run * 1.7; if (t > 2.4 && i % 3 === 0 && Math.random() < dt * 5) a.fire(); }); }, ev: [[2.0, () => { C.boom(-6, 1, -34, 1.8); C.shake(0.22); }], [3.3, () => { C.boom(5, 1, -30, 2); C.shake(0.26); }]] }
      ];
    }
  };

  /* 3-6 흥남: a train after a train */
  S[15] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const A = C.train(["loco", "flat", "flat"], "rok", 0, 0, 0), B = C.train(["loco", "box", "box", "tank", "box"], "kpa", -7, 0, 0), men = many(C, 4, "rok"), cha = C.man("cha", 0, 0, 0), inf = many(C, 6, "nk"), D = 1.56, fl = -11.8;
      const bags = [[-0.75, fl + 3.6], [0.75, fl + 3.6], [-0.9, fl - 1.2]].map((q, i) => { const g = C.own(C.bags(0, 0, 1.4, 2)); A.add(g); g.position.set(q[0], D, q[1]); if (i === 2) g.rotation.y = PI / 2; return g; });
      const run = (za, zb, va, vb) => { A.position.set(0, 0.12, za); B.position.set(-7, 0.12, zb); C.go(A, 0, 0, va); C.go(B, 0, 0, vb == null ? va : vb); };
      const crewOn = () => { seat(kang, A, 0.7, D, fl + 2.2); seat(park, A, -0.5, D, fl + 1.0); seat(kim, A, 0.6, D, fl - 0.4); seat(me, A, -0.3, D, fl - 2.2); all(men, (a, i) => seat(a, A, i % 2 ? 0.7 : -0.7, D, fl * 2 + 2 - i * 1.6)); };
      const foe = () => { all(inf, (a, i) => { seat(a, B, 0.95, 1.7, fl * (1 + (i % 2)) + 0.7 - ((i / 2) | 0) * 0.7, "hold"); a.turn = PI / 2; }); seat(cha, B, 0.2, 4.25, fl + 2.4, "proud"); };
      let q = 0; const smoke = (dt) => { q -= dt; if (q < 0) { q = 0.09; C.smoke(0, 5.0, A.position.z - 3, 1.2, 0x55524e, 2.2); C.smoke(-7, 5.0, B.position.z - 3, 1.2, 0x2e2a28, 2.2); } };
      const rock = (g, t) => { g.rotation.z = Math.sin(t * 7) * 0.006; g.position.y = 0.12 + Math.abs(Math.sin(t * 9)) * 0.02; };
      const go = (t, dt, clear) => { rock(A, t); rock(B, t + 1); if (!clear) smoke(dt); };
      return [
        { t: 6.4, fade: "in", card: 3.3, on() { show(A, B, bags, us, men, inf, cha); run(-396, -372, 13, 12); crewOn(); foe(); C.sfx("motor"); },
          cam: (k) => { const e = 1 - (1 - k) * (1 - k); return [22 - e * 14, 17 - e * 11, A.position.z - 34 + e * 8, -3, 3, A.position.z + 14, 48]; }, step: (k, t, dt) => go(t, dt),
          say: [[2.6, "hq", "차 대좌의 잔존 병력이 열차로 빠져나간다. 옆 선로로 따라붙어라.", "Cha's remnants are getting away by train. Run them down on the next track.", 6.3]] },
        { t: 4.8, on() { show(A, B, bags, us, men); run(-370, -330, 13); crewOn(); kim.turn = 0.4; },
          cam: rel(A, [2.6, 3.55, fl + 1.9, 0.5, 3.15, fl - 0.4, 40], [2.3, 3.5, fl + 1.6, 0.5, 3.18, fl - 0.4, 37]), hand: 0.025, step(k, t, dt) { go(t, dt); kim.head(0, t < 2.4 ? -0.5 : 0.3); },
          say: [[0.4, "kim", "기차로 기차를 쫓는 겁니까? 진짜입니까?", "We're chasing a train… with a train? Seriously?", 4.6]] },
        { t: 6.0, on() { show(A, B, bags, us, men); run(-340, -300, 13); crewOn(); seat(park, A, -0.3, D, fl + 2.3); park.turn = 2.3; seat(kang, A, 0.9, D, fl - 2.6); seat(kim, A, 0.95, D, fl + 2.9); kim.turn = 2.7; },
          cam: rel(A, [2.7, 3.5, fl - 0.7, -0.1, 3.0, fl + 2.2, 42], [2.4, 3.45, fl - 0.5, -0.1, 3.05, fl + 2.2, 39]), hand: 0.025, step(k, t, dt) { go(t, dt); park.arm("L", t > 0.5 && t < 2.2 ? [-0.7 + 0.2 * Math.abs(Math.sin(t * 7)), 0, 0.7] : null); park.arm("R", t > 3.0 && t < 4.8 ? [-1.45, -0.9, 0.3] : null); },
          say: [[0.3, "park", "평판차 위에 모래주머니 쌓아놨다. 화차 문 열리면 그게 사격 신호야.", "Sandbags are stacked on the flatcar. When their box-car doors open, that's your cue.", 5.9]] },
        { t: 5.8, on() { show(A, B, bags, us, cha, inf); run(-330, -296, 13); foe(); crewOn(); cha.turn = PI - 0.5; },
          cam: rel(B, [1.9, 5.6, fl - 2.2, 0.15, 6.1, fl + 2.4, 42], [1.5, 5.75, fl - 1.6, 0.15, 6.15, fl + 2.4, 38]), hand: 0.025, step(k, t, dt) { go(t, dt, 1); cha.head(0, t < 2.6 ? 0.2 : -0.3); cha.arm("R", t > 2.8 && t < 5 ? [-1.4, 0.5, 0.3] : null); },
          say: [[0.3, "cha", "흥남은 우리가 지킨다. 너희가 닿을 즈음엔 부두는 텅 비어 있을 거다.", "Heungnam is ours. By the time you get there, the docks will be empty.", 5.7]] },
        { t: 5.4, on() { show(A, B, bags, us, men); run(-300, -262, 13); crewOn(); seat(kang, A, 0.2, D, fl + 1.6); kang.turn = 0.5; seat(park, A, -0.9, D, fl + 0.2); },
          cam: rel(A, [2.3, 3.6, fl + 4.6, 0.3, 3.25, fl + 1.5, 40], [2.0, 3.55, fl + 4.2, 0.3, 3.27, fl + 1.5, 37]), hand: 0.025, step(k, t, dt) { go(t, dt); kang.head(0, t > 3 ? -0.4 : 0); },
          say: [[0.3, "kang", "부두에 아직 피난민이 남아 있다는 첩보다. 그들부터 지킨다.", "Word is there are still refugees down at the docks. They come first.", 5.2]] },
        { t: 5.4, fade: "out", on() { show(A, B, bags, us, men, inf); run(-280, -272, 14, 12.4); crewOn(); foe(); seat(me, A, -0.7, D, fl + 1.9); all([kang, park, kim].concat(men), (a) => { a.turn = -PI / 2; }); C.sfx("reload"); },
          cam: rel(A, [2.4, 3.7, fl + 5.0, -0.6, 3.1, fl + 1.6, 42], [2.7, 3.9, fl + 3.4, -5, 3.0, fl + 3, 48]), hand: 0.03, step(k, t, dt) { go(t, dt); if (t > 2.2) { me.turn = -PI / 2; us.concat(men).forEach((a) => { a.aim = 1; }); inf.forEach((a) => { a.aim = 1; }); } if (t > 2.9) us.concat(men, inf).forEach((a) => { if (Math.random() < dt * 4) a.fire(); }); }, ev: [[3.4, () => { C.boom(-7, 3, B.position.z - 30, 1.6); C.shake(0.2); }]],
          say: [[0.3, "me", "옆 선로는 제가 맡겠습니다. 끝까지 따라붙죠.", "I'll take the next track. We stay on them all the way.", 4.4]] }
      ];
    }
  };

  /* 3-7 원산: down onto the sand */
  S[19] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const men = many(C, 8, "rok"), can = us.concat(men).map(() => C.prop("chute")), folk = many(C, 5, "civ"), nk = many(C, 6, "nk"), bird = [C.prop("allyHeli"), C.prop("allyHeli")];
      const drop = (y, z, v) => us.concat(men).forEach((a, i) => { const g = can[i], r = i < 4 ? 1 : 2.2; g.position.set([0, 4.2, -4.4, 1.4, -9, 8.6, -13, 13, 5, -6, 10, -2][i], y + [0, 1.6, 2.6, -2.6, 5, 7, 2, 4, -6, -5, -8, 9][i], z + [0, 3, 2, -6, 8, 5, 14, 12, 16, 20, 9, 22][i] * r / 1.4); C.go(g, 0, -v, 0.5); seat(a, g, 0, 0, 0.42, "hold"); a.gun(false); a.arm("L", [-2.75, 0, 0.3]); a.arm("R", [-2.75, 0, 0.3]); });
      const swing = (t) => can.forEach((g, i) => { g.rotation.z = Math.sin(t * 1.1 + i) * 0.09; g.rotation.x = Math.sin(t * 0.9 + i * 2) * 0.06; });
      return [
        { t: 6.4, fade: "in", card: 3.3, on() { show(us, men, can, bird); drop(52, -112, 2.6); all(bird, (g, i) => { g.position.set(-10 + i * 20, 62 + i * 3, -120 - i * 9); g.rotation.set(0.1, 0, 0); C.go(g, 0, 0, 14); }); C.sfx("motor"); },
          cam: [[24, 74, -150, 0, 40, -86, 50], [9, 50, -132, 0, 42, -92, 48]], ease: "out", step: (k, t) => swing(t),
          say: [[2.6, "hq", "원산 해변에 낙하하라. 항구를 확보해 북진로를 연다.", "Drop onto the Wonsan beach. Take the harbour and open the road north.", 6.2]] },
        { t: 5.2, on() { show(us, men, can); drop(40, -110, 3); can[1].rotation.y = 0.2; },
          cam: relY(can[1], [-0.9, 1.25, 3.3, 0, 1.75, 0, 46], [-0.6, 1.3, 2.8, 0, 1.72, 0, 42]), hand: 0.02, step(k, t) { swing(t); park.head(t < 1.6 ? 0.22 : 0, t > 2.6 ? 0.25 : 0); },
          say: [[0.4, "park", "바다가 가까워진다. 낙하산 줄을 잡아라.", "The sea is coming up. Hold the lines.", 5.0]] },
        { t: 5.4, on() { show(us, men, can, folk); drop(28, -96, 2.2); all(folk, (a, i) => { a.at(-3 + i * 1.6, -58, PI); a.pose("free"); }); },
          cam: relY(can[2], [1.0, 1.2, 3.2, 0, 1.72, 0, 46], [0.7, 1.25, 2.7, 0, 1.7, 0, 42]), hand: 0.02, step(k, t) { swing(t); kim.head(0.14, t < 2.4 ? -0.25 : 0.15); },
          say: [[0.4, "kim", "저 해변 리조트에 아직 사람이 있습니다…", "There are still people in that beach resort…", 5.2]] },
        { t: 3.4, on() { show(us, men, can, folk, nk); drop(20, -86, 2.4); all(folk, (a, i) => { a.at(-2.4 + i * 1.3, -56 + (i % 2), PI); a.pose(i % 2 ? "free" : "cheer"); a.head(-0.5, 0); if (i % 2) a.go(a.x + 6, -57.5, 3.6); }); all(nk, (a, i) => { a.at(-15 + i * 1.3, -53, PI / 2); a.pose("hold"); a.go(-10 + i * 1.2, -58 - (i % 2), 4); }); },
          cam: [[0.8, 0.9, -51.6, 0.2, 5.4, -72, 50], [0.6, 1.0, -51.2, 0.2, 7.0, -72, 48]], hand: 0.014, step: (k, t) => swing(t) },
        { t: 5.8, on() { show(us, men, can.slice(4)); drop(9, -80, 1.6); us.forEach((a, i) => { a.stop(); a.at([0.6, 2.6, -1.4, -3.2][i], [-65.4, -67, -67.4, -66][i], i ? 0.1 : 0.3); a.pose(i ? "kneel" : "hold"); a.gun(true); }); },
          cam: C.face(kang, 0.32, 2.3, { f: 42 }), hand: 0.012, step(k, t) { swing(t); kang.arm("L", t > 0.5 && t < 2.8 ? [-1.55, 0.2, 0.1] : null); kang.head(0, t > 3 ? -0.45 : 0.1); },
          say: [[0.3, "kang", "해송 숲 뒤로 붙는다. 명사십리는 우리가 먼저 밟는다.", "We go to ground behind the pine wood. Myeongsa-sim is ours first.", 5.6]] },
        { t: 5.0, fade: "out", on() { show(us, men, nk); us.concat(men).forEach((a, i) => { const x = [0, 1.8, -1.8, 0.8, -4, 4.4, -6, 6.2, -3, 3.2, -7.6, 7.8][i]; a.at(x, -66 - (i > 3 ? 1.6 + (i % 4) : (i % 2) * 1.2), 0); a.pose("hold"); a.gun(true); a.go(x, -20, 3.8 + (i % 3) * 0.15); }); all(nk, (a, i) => { a.at(-5 + i * 2, -42, PI); a.pose("aim"); }); C.sfx("whoosh"); },
          cam: (k) => [-2.2 + k * 1.2, 1.1 + k * 0.4, kang.z + 5.0 - k * 1.0, 0.2, 1.35, kang.z - 1.4, 46], hand: 0.035, step(k, t, dt) { us.concat(men).forEach((a, i) => { if (t > 1.2 && i % 3 === 0 && Math.random() < dt * 5) a.fire(); }); }, ev: [[1.2, () => { C.boom(5, 0.8, -56, 1.8); C.shake(0.24); }], [3.0, () => { C.boom(-6, 0.8, -50, 2); C.shake(0.26); }]] }
      ];
    }
  };

  /* 3-8 신의주: the last bridge */
  S[23] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const men = many(C, 8, "rok"), apc = [C.prop("apc", 0, 0, PI), C.prop("apc", 0, 0, PI)], cha = C.man("cha", 0, 0, 0), inf = many(C, 7, "nk"), cr = [C.own(C.crate(-4.6, -53.6, 0.2)), C.own(C.crate(-4.7, -53.6, 0, 0.56)), C.own(C.crate(-5.6, -53.2, -0.3))];
      const nook = () => { kang.at(-5.2, -55.2, 0.5); park.at(-4.0, -55.4, 0.3); kim.at(-5.4, -56.8, 0.4); me.at(-4.2, -57.0, 0.3); all(us, (a) => a.pose("kneel")); all(men, (a, i) => { a.at(-5.6 + (i % 2) * 1.3, -58.6 - i, 0.2); a.pose("kneel"); }); };
      return [
        { t: 6.4, fade: "in", card: 3.3, on() { show(us, men, cr); us.concat(men).forEach((a, i) => { a.at(i % 2 ? -5.8 : -4.6, -62 - i * 1.3, 0); a.pose("hold"); a.go(a.x, -40, 1.4); }); },
          cam: [[4, 16, -98, 0, 6, 0, 48], [0.8, 2.8, -71, -1.6, 3.4, -30, 46]], ease: "out", ev: [[2.0, () => C.boom(20, 5, 40, 2)]],
          say: [[2.6, "hq", "신의주다. 압록강 철교를 건너면 북쪽 마지막 길이 열린다. 다리를 확보하라.", "Sinuiju. Cross the Yalu rail bridge and the last road north opens. Take the bridge.", 6.4]] },
        { t: 5.4, on() { show(us, men, cr); nook(); },
          cam: [[-2.4, 1.35, -52.0, -5.0, 1.3, -55.4, 40], [-2.7, 1.32, -52.4, -5.05, 1.32, -55.3, 37]], hand: 0.01, step(k, t) { kang.arm("L", t > 0.4 && t < 2.2 ? [-1.7, 0.1, 0.1] : t > 3.0 && t < 4.6 ? [-1.0, 0, 0.8] : null); kang.head(-0.1, t > 2.4 ? 0.4 : 0.1); },
          say: [[0.3, "kang", "다리 위는 적의 저격 자리다. 강변 건물 사이로 붙어 간다.", "The bridge is a sniper nest. We move along the riverside buildings.", 5.2]] },
        { t: 3.6, on() { show(apc, inf); apc[0].position.set(-2.4, 0.3, -20); apc[1].position.set(2.8, 0.3, -12); all(apc, (g) => C.go(g, 0, 0, -3.4)); all(inf, (a, i) => { a.at(i % 2 ? 5.4 : -5.2, -20 + i * 1.6, PI); a.pose("hold"); a.go(a.x, -70, 2.6); }); C.sfx("motor"); },
          cam: [[0.8, 0.7, -40, -0.2, 1.7, -20, 40], [0.5, 0.8, -40.6, 0, 1.6, -26, 40]], hand: 0.02, step(k, t, dt) { C.shake(0.02); if (Math.random() < dt * 8) C.dust(apc[0].position.x, apc[0].position.z + 3); },
          say: [[0.2, "park", "철교 아래 강변 도로에 장갑차가 두 대 있다.", "Two armored vehicles on the riverside road under the bridge.", 3.5]] },
        { t: 5.6, on() { show(us, men, cr); nook(); kim.at(-3.6, -53.6, 0.3); kim.pose("kneel"); park.at(-4.6, -55.4, 0.3); },
          cam: C.face(kim, -0.35, 2.1, { f: 38, push: 0.2 }), hand: 0.01, step(k, t) { kim.head(-0.2 * sm(t, 0.3, 1.2), 0.2); },
          say: [[0.4, "kim", "강 건너 하늘이 벌써 차갑습니다… 백두산 쪽인가 봅니다.", "The sky across the river is already cold… that must be the Paektu side.", 5.4]] },
        { t: 5.6, on() { show(cha, inf); cha.at(0.3, -60, 0); cha.go(0.3, 40, 1.15); all(inf, (a, i) => { a.at(i % 2 ? 2 + (i % 3) * 0.4 : -1.8 - (i % 3) * 0.3, -61.6 - i, 0); a.go(a.x, 40, 1.15); a.head(0.35, 0); a.gun(i % 3 !== 1); }); },
          cam: (k) => [cha.x + 1.2 - k * 0.4, 1.55, cha.z + 4.0 - k * 0.5, cha.x - 0.1, 2.0, cha.z - 0.4, 44], hand: 0.022, step(k, t) { cha.head(t < 2.4 ? 0.1 : -0.08, 0); inf.forEach((a, i) => { a.tremble = i % 3 === 1 ? 0.7 : 0.2; }); },
          say: [[0.4, "cha", "다리만 넘으면 백두산이다. 한 발씩 간다.", "Cross the bridge and it's Paektu. One step at a time.", 5.4]] },
        { t: 5.0, fade: "out", on() { show(us, men, cr); us.concat(men).forEach((a, i) => { a.at(i % 2 ? -5.6 : -4.4, -53 - i * 1.4, 0); a.pose("hold"); a.gun(true); a.go(a.x, -20, 3.5); }); C.sfx("reload"); },
          cam: (k) => [-1.8, 1.2 + k * 0.6, kang.z + 3.4 - k * 5.4, -4.6, 1.5, kang.z + 0.3 + k * k * k * k * k * 6, 46], hand: 0.025, step(k, t, dt) { if (t > 2) us.forEach((a) => { if (Math.random() < dt * 4) a.fire(); }); }, ev: [[1.1, () => { C.boom(3.5, 0.5, -38, 1.4); C.shake(0.2); us.forEach((a) => a.flinch()); }], [3.0, () => { C.boom(4, 1, -34, 2); C.shake(0.26); }]] }
      ];
    }
  };

  /* 3-9 백두산: everyone in */
  S[5] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const J = C.prop("jeep", 0, 0, 0), run = C.prop("army", 0, 0, 0), cha = C.man("cha", 0, 0, 0), inf = many(C, 4, "nk"), men = many(C, 4, "rok");
      const wait = () => { J.position.set(1.6, 0.3, -152); J.rotation.y = 0; J.userData.mv = null; };
      const flee = (z, v) => { run.position.set(-0.2, 0.3, z); C.go(run, 0, 0, v); seat(cha, run, 0.1, 1.15, -2.4, "proud"); cha.turn = PI; all(inf, (a, i) => { seat(a, run, i % 2 ? 0.75 : -0.75, 1.15, -1.2 - (i >> 1) * 0.7, "aim"); a.turn = PI; }); };
      const snow = (g, dt, v) => { if (Math.random() < dt * v) C.smoke(g.position.x + (Math.random() - 0.5) * 1.6, 0.5, g.position.z - 2.8, 0.42, 0xe4eaf0, 0.6); };
      return [
        { t: 6.0, fade: "in", card: 3.3, on() { show(run, cha, inf); flee(-150, 9); C.sfx("motor"); },
          cam: (k) => { const e = 1 - (1 - k) * (1 - k); return [2.6 - e * 1.4, 13 - e * 9.4, run.position.z - 26 + e * 14, 0, 3.4 - e, run.position.z + 34 - e * 20, 48]; }, step: (k, t, dt) => snow(run, dt, 12), ev: [[3.6, () => C.sfx("motor")]],
          say: [[2.5, "hq", "흥남 확보. 적 지휘관 차 대좌가 국경 방면으로 도주 중.", "Heungnam is ours. Colonel Cha is running for the border.", 5.9]] },
        { t: 5.2, on() { show(us, men, J); wait(); kang.at(-3.4, -156, 0.5); kang.pose("hold"); kang.go(-0.6, -150.6, 3.6); park.at(-1.8, -154, 0.3); kim.at(0.2, -155, 0.2); me.at(-3.2, -152.6, 0.2); all(men, (a, i) => a.at(-4 + i * 0.9, -158 - i, 0)); },
          cam: [[-1.4, 1.65, -146.4, -0.5, 1.6, -150.8, 40], [-1.2, 1.64, -147.0, -0.5, 1.62, -150.7, 36]], hand: 0.012, step(k, t) { if (!kang.to) { kang.yaw = -0.1; kang.head(0, t > 3 ? 0.4 : 0); kang.arm("R", t > 2.8 && t < 4.6 ? [-1.55, 0, 0.1] : null); } },
          say: [[0.5, "kang", "여기서 놓치면 다시 시작이다. 끝까지 쫓는다.", "If he gets away, this starts all over again. We run him down.", 5.0]] },
        { t: 5.4, on() { show(us, men, J); wait(); seat(kim, J, -0.45, 0.55, -0.22, "drive"); kim.gun(false); kang.at(-1.4, -150.4, 1.4); park.at(-0.9, -152.6, 1.4); me.at(3.6, -153.2, -1.3); },
          cam: rel(J, [-2.4, 2.35, 2.9, -0.3, 2.0, -0.2, 40], [-2.0, 2.3, 2.5, -0.35, 2.02, -0.2, 37]), hand: 0.012, step(k, t) { kim.arm("L", [-1.2, 0.1 + 0.1 * Math.sin(t * 6), 0.1]); kim.arm("R", t < 2.3 && t > 0.4 ? [-2.4, 0, 0.3] : [-1.2, -0.1, 0.1]); kim.head(0, t < 2.4 ? -0.45 : 0.3); }, ev: [[0.4, () => C.sfx("motor")]],
          say: [[0.3, "kim", "운전은 제가 하겠습니다! …면허는 2종 보통입니다만.", "I'll drive! …I've only got a car licence, though.", 5.2]] },
        { t: 4.8, on() { show(us, men, J); wait(); seat(kim, J, -0.45, 0.55, -0.22, "drive"); seat(park, J, -0.4, 0.62, -1.2, "sit"); park.turn = -1.1; kang.at(3.6, -151.4, -1.4); me.at(3.8, -153.4, -1.3); },
          cam: rel(J, [-3.1, 2.4, -0.1, -0.3, 2.15, -1.0, 40], [-2.7, 2.38, -0.2, -0.3, 2.17, -1.0, 37]), hand: 0.012, step(k, t) { park.head(-0.12 * (1 - sm(t, 1.2, 1.6)), t < 2.6 ? -0.2 : 0.2); if (t < 1.4) park.jolt = 0.12 + 0.1 * Math.sin(t * 22); park.arm("R", t > 2.8 && t < 3.8 ? [-1.5 + 0.4 * Math.sin((t - 2.8) * 9), 0, 0.1] : null); if (t > 3.0 && t < 3.1) kim.jolt = 0.4; },
          say: [[0.2, "park", "하하, 지프는 1종이다, 막내. 그래도 밟아!", "Ha! That's a truck licence job, kid. Floor it anyway!", 4.7]] },
        { t: 5.4, on() { show(run, cha, inf); flee(-130, 8); C.sfx("motor"); },
          cam: rel(run, [0.9, 2.5, -7.6, 0.05, 2.9, -2.4, 42], [0.6, 2.6, -6.6, 0.08, 2.95, -2.4, 39]), hand: 0.03, step(k, t, dt) { snow(run, dt, 16); cha.head(0, 0.15 * Math.sin(t)); cha.arm("R", t > 2.6 && t < 4.6 ? [-1.5, 0, 0.15] : null); },
          say: [[0.3, "cha", "따라올 테면 따라와라. 백두산에서 끝을 보자.", "Follow me if you dare. We finish this at Paektu.", 5.2]] },
        { t: 4.4, on() { show(us, men, J); wait(); seat(kim, J, -0.45, 0.55, -0.22, "drive"); seat(park, J, -0.4, 0.62, -1.2, "sit"); me.at(-1.4, -149.6, 0.1); me.pose("hold"); kang.at(3.4, -151, -1.3); },
          cam: C.face(me, -0.28, 2.0, { f: 36, push: 0.24 }), hand: 0.008, step(k, t) { me.head(0.25 * (1 - sm(t, 1.0, 1.8)), 0); }, ev: [[0.8, () => C.sfx("reload")]],
          say: [[1.4, "me", "…끝을 보러 가겠습니다.", "…Then let's finish it.", 4.2]] },
        { t: 5.2, fade: "out", on() { show(us, men, J); wait(); seat(kim, J, -0.45, 0.55, -0.22, "drive"); kim.gun(false); seat(kang, J, 0.5, 0.55, -0.22, "drive"); seat(park, J, -0.4, 0.62, -1.2, "sit"); seat(me, J, 0.42, 0.62, -1.2, "sit"); kang.arm("L", [-2.6, 0, 0.3]); all(men, (a, i) => { a.at(-3.6 + i * 0.5, -156 - i * 1.2, 0.2); a.pose("wave"); }); },
          cam: (k) => [-1.8 + k * 1.2, 1.7 + k * 0.7, -146.4 + k * 1.2, 1.4 - k * 0.8, 1.9 + k * 0.5, -151 + k * k * 34, 44], hand: 0.02, step(k, t, dt) { const v = 11 * sm(t, 1.5, 2.8); C.go(J, -0.12 * v, 0, v); if (t > 1.5) snow(J, dt, 8); if (t > 1.9) kang.arm("L", null); }, ev: [[1.4, () => C.sfx("motor")], [1.6, () => C.shake(0.12)]],
          say: [[0.2, "kang", "전원 탑승! 출발!", "Everyone in! Go!", 2.0]] }
      ];
    }
  };

  /* ================= (v190/v191) ENDINGS: acted after the mission is cleared =================
     Every one of the 23 stages now has an acted ending (v190 pilot: 1-1 · 2-3 · 3-9;
     v191: the other 20). The same grammar as the openings: build(C) places the cast in the stage's
     own street and returns the shots. rail.js plays these before the result
     card (cineBuild(ctx, "ending"), cineOpen(card, onDone)); the face of each
     line, in order, is in S.endingMoods below. The camera framing helpers
     above (otsBrief · closeUp · heroLow · panWide · snapShake) are shared by
     every ending. */

  /* 1-1 서울 함락 · 작전 종료: the last wall holds until the last of the people are across */
  S[6].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C), Z = -11;
      /* the last wall across the boulevard, the gap in the middle left open for the stragglers */
      const wall = [C.bags(-5.6, Z, 2.6, 3), C.bags(-2.95, Z, 2.1, 3), C.bags(2.95, Z, 2.1, 3), C.bags(5.6, Z, 2.6, 3), C.jersey(-8.4, Z + 0.3, 2.2), C.jersey(8.4, Z + 0.3, 2.2), C.crate(4.8, Z - 2.6, 0.5), C.crate(-5.5, Z - 2.3, -0.3), C.crate(-5.3, Z - 2.3, 0.1, 0.62)];
      const folk = many(C, 9, (i) => (i % 3 === 1 ? "civ2" : "civ")), lead = C.man("civ", 0, 0, 0, { skin: "civ2" });
      const sx = [-0.95, 0.55, -0.5, 0.95, 0.05, -0.8, 0.8, -0.2, 0.35];
      const stream = () => folk.forEach((a, i) => { a.at(sx[i] * 1.45, -9.4 + (i % 5) * 1.5 + ((i / 5) | 0) * 1.1, PI); a.pose("free"); a.go(sx[i], -34 - (i % 3) * 2, 3.0 + (i % 3) * 0.3); });
      const smoke = (dt) => { if (Math.random() < dt * 5) C.smoke((Math.random() - 0.5) * 18, 5.5 + Math.random() * 5, 20 + Math.random() * 26, 1.7, 0x3a322e, 1.7); };
      return [
        /* 1. the shell has just landed: behind the bags, catching their breath */
        { t: 4.2, fade: "in", card: 1.9,
          on() {
            show(us); all(us, (a) => { a.pose("hold"); a.aim = 0; });
            kim.at(-0.25, Z - 1.3, 0.1); kim.pose("kneel"); park.at(-1.05, Z - 1.12, 0.22); kang.at(0.62, Z - 1.33, -0.06); me.at(0.12, Z - 2.85, 0.1);
            kang.gun(false); kim.gun(true);
          },
          cam: snapShake([0.55, 1.78, Z + 4.5, -0.05, 1.85, Z - 1.3, 42], { amp: 0.2, zoom: 1.16, hitT: 0.55, push: 1.3 }), hand: 0.014,
          step(k, t, dt) { smoke(dt); kim.head(0.16 + 0.08 * Math.sin(t * 2.4), 0); park.head(0.1 + 0.2 * sm(t, 2.2, 3.0), 0.18); kang.head(0.05, -0.08); kim.tremble = 0.4 * Math.max(0, 1 - t / 2.6); },
          ev: [[0.06, () => { C.boom(-9.5, 2.5, 9, 2.2); }], [2.4, () => C.sfx("hit")]],
          say: [[2.0, "kim", "하아… 하아… 다 건넜습니까?", "Hah… hah… Did they all get across?", 4.1]] },
        /* 2. the last of them file through the gap toward the river, and one stops to thank them */
        { t: 5.0,
          on() {
            show(us, folk, lead); stream(); folk.forEach((a) => { a.md = "c"; });
            kang.at(1.45, Z - 1.3, -0.35); park.at(-1.55, Z - 1.15, 0.3); kim.at(1.9, Z - 1.95, -0.12); me.at(1.0, Z - 3.2, 0.12);
            all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.gun(false);
            lead.at(0.35, Z + 1.9, PI); lead.pose("free"); lead.go(-0.4, Z - 3.4, 2.5);
          },
          cam: [[-5.5, 1.62, Z - 8.0, 0.2, 1.28, Z - 1.6, 44], [-5.0, 1.55, Z - 7.2, 0.2, 1.28, Z - 1.5, 42]], hand: 0.015,
          step(k, t, dt) {
            smoke(dt);
            if (!lead.to) { lead.yaw = 0.72; lead.pose("wave"); }
            kang.head(0, -0.35 * sm(t, 2.4, 3.1)); park.head(-0.06, 0.36 * sm(t, 0.2, 0.9)); kim.head(0.06, -0.2);
          },
          ev: [[0.3, () => C.sfx("whoosh")]],
          say: [[0.35, "park", "다 건넜다… 한 사람도 안 남았어.", "That's the last of them… not one left behind.", 2.55],
                [2.65, "civ", "고맙습니다… 평생 잊지 않겠어요.", "Thank you… I'll never forget this.", 5.0]] },
        /* 3. over the player's shoulder to Kang: we lent Seoul, we did not give it up */
        { t: 4.6,
          on() {
            show(us); all(us, (a) => { a.pose("hold"); a.aim = 0; });
            me.at(1.45, Z - 3.0, 0); kang.at(0.5, Z - 1.35, 0); kim.at(-2.7, Z - 1.3, 0.12); park.at(-4.1, Z - 1.15, 0.16);
            me.face(kang); kang.face(me); kim.face(kang); park.face(kang);
            me.gun(true); kang.gun(false);
          },
          cam: otsBrief(me, kang, { side: -1, d: 1.78, off: 1.45, push: 0.32, f: 38, dy: 0.17 }), hand: 0.012,
          step(k, t, dt) { smoke(dt); me.head(0.03, 0); kang.head(0.02, -0.3 * (1 - sm(t, 2.1, 2.7))); },
          say: [[0.3, "me", "…서울, 이대로 내주는 겁니까?", "…Sir, are we just giving Seoul up?", 2.25],
                [2.35, "kang", "내주는 거 아냐. 반드시 돌아온다.", "We're not giving it up. We're coming back.", 4.5]] },
        /* 4. a wide sweep up the burning boulevard from behind them: Daejeon is next */
        { t: 3.8, fade: "out",
          on() {
            show(us); all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.gun(false);
            park.at(-1.5, Z - 1.2, 0); kim.at(-0.4, Z - 1.32, 0); kang.at(0.8, Z - 1.35, 0); me.at(1.9, Z - 1.75, 0);
          },
          cam: panWide([1.9, 1.5, Z - 6.2, 0.2, 1.75, Z + 10, 46], [-0.3, 3.3, Z - 9.4, 0.45, 2.4, Z + 24, 44]), ease: "out", hand: 0.012,
          step(k, t, dt) { smoke(dt); kang.head(-0.05, 0); },
          ev: [[1.5, () => C.boom(-16, 6, 34, 2.2)]],
          say: [[0.4, "kang", "다음은 대전이다.", "Daejeon is next.", 3.5]] }
      ];
    }
  };

  /* 2-3 서울 수복 · 깃발을 다시: the avenue is ours again, and the sky is its own colour */
  S[1].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const folk = many(C, 12, (i) => (i % 3 === 1 ? "civ2" : "civ")), lead = C.man("civ", 0, 0, 0, { skin: "civ2" }), kid = C.man("civ", 0, 0, 0, { skin: "civ4", s: 0.66, mute: 1 });
      const CROWD = [[-5.2, -5.6], [-3.9, -4.4], [-2.5, -5.9], [3.7, -5.7], [5.0, -4.5], [6.2, -6.3], [-6.5, -7.6], [6.8, -8.4], [-4.9, -3.2], [4.4, -3.1], [-1.9, -3.8], [1.9, -3.9]];
      const crowd = () => folk.forEach((a, i) => { const q = CROWD[i]; a.at(q[0], q[1], PI + (q[0] < 0 ? 0.25 : -0.25)); a.pose("cheer"); });
      const smoke = (dt, on) => { if (on && Math.random() < dt * 6) C.smoke((Math.random() - 0.5) * 24, 10 + Math.random() * 3, 30 + Math.random() * 14, 1.9, 0x9aa2a8, 1.1); };
      return [
        /* 1. a slow sweep over the freed avenue: the people cheer around the four who came back */
        { t: 3.9, fade: "in", card: 1.75,
          on() {
            show(us, folk, lead, kid); crowd();
            kang.at(-1.15, -8.35, PI - 0.16); park.at(-2.85, -8.05, PI + 0.22); kim.at(0.65, -8.2, PI - 0.04); me.at(-0.3, -9.55, PI + 0.05);
            all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); });
            park.pose("wave"); kim.pose("cheer"); me.pose("wave");
            lead.at(2.6, -4.6, PI - 0.2); lead.pose("cheer"); kid.at(-0.9, -4.9, PI); kid.pose("cheer");
          },
          cam: panWide([-3.2, 1.52, -15.8, 0.9, 1.58, -7.6, 46], [1.4, 1.74, -14.2, 0.55, 1.56, -7.6, 42], { ease: "out" }), hand: 0.016,
          step(k, t, dt) { kang.arm("R", [-2.3 - 0.18 * Math.sin(t * 4.2), 0, 0.3]); kang.head(0.02, 0.1 * Math.sin(t * 1.4)); park.head(-0.04, -0.2 * Math.sin(t * 1.1)); },
          say: [[1.8, "civ", "만세! 서울이 돌아왔다!", "Hurrah! Seoul is ours again!", 3.85]] },
        /* 2. over Park's shoulder to Kim: the kid who once shook is steady now */
        { t: 4.3,
          on() {
            show(us, folk); crowd();
            park.at(-1.55, -8.2, 0); kim.at(0.1, -8.05, 0); kang.at(1.75, -8.35, 0.2); me.at(-2.85, -9.1, 0.3);
            all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.gun(false); kim.gun(false); park.gun(false);
            park.face(kim); kim.face(park); kang.face(kim);
          },
          cam: otsBrief(park, kim, { side: -1, d: 1.75, off: 1.45, push: 0.3, f: 38, dy: 0.16 }), hand: 0.012,
          step(k, t) { park.head(-0.02, 0.08); kim.head(0.03, 0.1 * Math.sin(t * 0.9)); park.arm("R", t > 0.5 && t < 2.1 ? [-1.35 + 0.1 * Math.abs(Math.sin(t * 6)), 0.15, 0.4] : null); },
          say: [[0.3, "park", "막내, 이제 손 안 떨리냐?", "So, kid — hands steady now?", 2.15],
                [2.25, "kim", "…네. 이제 하나도 안 떨립니다.", "…Yes. Not shaking at all anymore.", 4.25]] },
        /* 3. close on Kang looking up: over the ruins the smoke thins, the sky is its own colour again */
        { t: 4.45,
          on() {
            show(us); all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(false); });
            kang.at(0.3, -8.35, PI - 0.1); kim.at(-1.35, -8.6, PI); park.at(1.65, -8.75, PI - 0.2); me.at(2.9, -9.1, PI - 0.1);
          },
          cam: closeUp(kang, { side: -0.36, dist: 2.0, yOff: -0.3, up: 0.62, push: 0.16, f: 36 }), hand: 0.01,
          step(k, t, dt) { smoke(dt, t < 2.4); if (Math.random() < dt * 3) C.smoke((Math.random() - 0.5) * 20, 11.5, 34, 1.5, 0xd8dce0, 1.3); kang.head(-0.08 - 0.16 * sm(t, 0.6, 1.8), 0.05); kang.arm("R", t > 2.5 && t < 3.8 ? [-1.45, 0, 0.2] : null); },
          ev: [[0.4, () => C.sfx("whoosh")]],
          say: [[0.3, "kang", "…서울을 되찾았다.", "…Seoul is ours again.", 1.7],
                [1.8, "kang", "봐라… 하늘이 다시 제 색을 찾았다.", "Look… the sky is its own colour again.", 4.4]] },
        /* 4. low-angle hero cut: Kang and the squad face north — we push north */
        { t: 3.7, fade: "out",
          on() {
            show(us, folk); crowd();
            kang.at(0.0, -8.2, PI - 0.12); kim.at(-1.35, -8.35, PI + 0.1); park.at(1.4, -8.3, PI - 0.25); me.at(2.75, -8.8, PI - 0.2);
            all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.gun(false);
            all(folk, (a) => { if (a.z < -6.3) { a.at(a.x, a.z, a.yaw); a.pose("cheer"); } });
          },
          cam: heroLow(kang, { side: 0.1, dist: 2.9, low: 0.66, f: 46, push: 0.14, lift: 0.35 }), hand: 0.012,
          step(k, t) { kang.head(-0.04 - 0.08 * sm(t, 0.5, 1.6), 0.03); kang.arm("R", t > 0.4 ? [-2.45 - 0.12 * Math.sin(t * 5), 0, 0.3] : null); },
          say: [[0.45, "kang", "북으로 진격한다.", "We push north.", 3.5]] }
      ];
    }
  };

  /* 3-9 백두산 · 끝났다: the campaign ends on the crater rim, and the sky is the last shot */
  S[5].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const J = C.prop("jeep", 2.0, 76.9, 0.42);
      const snow = (dt, v) => { if (Math.random() < dt * v) C.smoke(1.2 + Math.random() * 10, 0.7 + Math.random() * 2.8, 68.5 + Math.random() * 10.5, 0.05 + Math.random() * 0.07, 0xeef3f8, -0.8); };
      return [
        /* 1. on the plateau above Cheonji: snow in the air, four men getting their breath back */
        { t: 4.0, fade: "in", card: 1.7,
          on() {
            show(us); all(us, (a) => { a.pose("hold"); a.aim = 0; });
            kang.at(4.95, 73.75, 0.05); park.at(4.15, 73.25, 0.32); kim.at(5.8, 74.45, -0.22); me.at(4.65, 75.2, 0.14);
            kim.pose("kneel"); park.gun(false); kang.gun(false);
          },
          cam: [[3.0, 1.7, 70.4, 5.2, 1.42, 76.4, 42], [3.65, 1.66, 71.3, 5.2, 1.44, 76.4, 38]], hand: 0.016,
          step(k, t, dt) { snow(dt, 22); kim.tremble = 0.3 * Math.max(0, 1 - t / 2.4); kim.head(0.16 + 0.1 * Math.sin(t * 2.2), -0.2 * sm(t, 1.2, 1.8)); kang.head(0.05, 0); kang.arm("R", t > 1.4 ? [-1.35, 0, 0.5] : null); },
          ev: [[0.3, () => C.sfx("whoosh")]],
          say: [[1.75, "kim", "하아… 소대장님, 진짜… 끝난 겁니까?", "Hah… hah… Lieutenant… is it really over?", 3.95]] },
        /* 2. in front of the jeep, over Park's shoulder to Kang: it's over — let's go home */
        { t: 4.6,
          on() {
            show(us, J); all(us, (a) => { a.pose("hold"); a.aim = 0; });
            kang.at(4.25, 75.0, 0); park.at(5.35, 75.3, 0); kim.at(6.85, 73.5, 0); me.at(3.4, 77.0, 0);
            kang.face(park); park.face(kang); kim.face(kang); me.face(kang);
            kang.gun(false); park.gun(true); kim.gun(false); me.gun(true);
          },
          cam: otsBrief(park, kang, { side: 1, d: 1.72, off: 1.4, push: 0.3, f: 38, dy: 0.16 }), hand: 0.014,
          step(k, t, dt) { snow(dt, 22); kang.head(0.02, 0.1 * Math.sin(t * 1.2)); park.head(-0.05 + 0.08 * sm(t, 1.6, 2.2), 0); kang.arm("R", t > 3.2 && t < 4.4 ? [-1.35, 0, 0.45] : null); },
          say: [[0.3, "kang", "끝났다.", "It's over.", 1.5],
                [1.6, "park", "허… 진짜 끝났네요.", "Heh… it really is over.", 3.15],
                [3.25, "kang", "이제 집으로 가자.", "Let's go home now.", 4.55]] },
        /* 3. low-angle hero cut on the player, Kim beside: the rice balls waiting at home */
        { t: 4.5,
          on() {
            show(us, J); all(us, (a) => { a.pose("hold"); a.aim = 0; });
            me.at(4.45, 75.65, PI - 0.1); kim.at(5.45, 75.3, PI + 0.22); park.at(6.35, 76.1, PI - 0.35); kang.at(3.5, 76.2, PI + 0.3);
            me.gun(true); kim.gun(false); kang.gun(false); park.gun(true);
          },
          cam: heroLow(me, { side: 0.16, dist: 2.9, low: 0.62, f: 46, push: 0.12, lift: 0.12 }), hand: 0.012,
          step(k, t, dt) { snow(dt, 22); kim.head(0.04, -0.22 * sm(t, 0.4, 0.9)); me.head(0.02, -0.12 * sm(t, 2.3, 2.8)); },
          say: [[0.3, "kim", "…엄마 주먹밥, 먹고 싶습니다.", "…I want my mum's rice balls.", 2.05],
                [2.15, "me", "…다 같이 돌아갑시다. 한 사람도 빠짐없이.", "…Let's all go home. Not one of us missing.", 4.4]] },
        /* 4. behind them the sweep tilts up from the lake to the sky: fade out */
        { t: 3.8, fade: "out",
          on() {
            show(us, J); all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.gun(false); kim.gun(false);
            me.at(3.7, 76.9, 0); park.at(4.8, 76.5, 0); kang.at(5.9, 76.8, 0); kim.at(6.72, 76.5, 0);
          },
          cam: panWide([4.9, 1.62, 72.3, 5.25, 2.5, 86, 46], [4.9, 1.88, 72.5, 5.0, 15.5, 106, 44]), hand: 0.014,
          step(k, t, dt) { snow(dt, 20); kang.head(-0.03 - 0.12 * sm(t, 0.5, 2.6), 0); park.head(-0.04 - 0.1 * sm(t, 0.8, 2.8), 0); },
          ev: [[0.3, () => C.sfx("whoosh")]] }
      ];
    }
  };

  /* 3-9 백두산 · 최종 엔딩 (v197): sunrise over Cheonji, the squad, and a Seoul spring */
  S[5].final = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const J = C.prop("jeep", 2.0, 76.9, 0.42);
      const rok = many(C, 4, "rok", { mute: 1 });
      const blossoms = [C.prop("tree", 1.4, 83.4, 0, 4.4, [0xf2b8d0, 0xe8a0c0, 0xfad0e0]), C.prop("tree", 7.4, 84.6, 0.6, 5.0, [0xf2b8d0, 0xe8a0c0, 0xfad0e0]), C.prop("tree", -2.6, 82.4, 0.3, 3.8, [0xf8c8d8, 0xeeaac6, 0xfcd4e2])];
      const snow = (dt, v) => { if (Math.random() < dt * v) C.smoke(1.2 + Math.random() * 10, 0.7 + Math.random() * 2.8, 68.5 + Math.random() * 10.5, 0.05 + Math.random() * 0.07, 0xeef3f8, -0.8); };
      const petal = (dt, v) => { if (Math.random() < dt * v) C.smoke(0.5 + Math.random() * 8, 1.2 + Math.random() * 4.6, 77 + Math.random() * 7, 0.04 + Math.random() * 0.05, [0xf6c0d6, 0xfad2e2, 0xefa6c4][(Math.random() * 3) | 0], -0.7); };
      return [
        /* 1. sunrise over Cheonji: the guns at the border have gone quiet */
        { t: 6.0, fade: "in", card: 2.6,
          on() { show(J); },
          cam: panWide([9.5, 9.0, 64, 0, 3.6, 150, 48], [5.0, 14.5, 60, 0, 5.2, 150, 48], { ease: "smooth" }), hand: 0.01,
          say: [[0.35, "narr", "천지 위로 아침 해가 떠올랐다. 국경의 포성이 멎었다.", "The morning sun rose over Cheonji. The guns at the border fell silent.", 2.65],
                [2.7, "hq", "전 부대에 알린다. 적 총사령부 항복. 작전을 종료한다. …수고했다.", "All units: enemy high command has surrendered. Operations are over. …Well done.", 5.95]] },
        /* 2. Private Kim, close up: the war is over and the first thought is home */
        { t: 5.4,
          on() {
            show(us, J);
            all(us, (a) => { a.pose("hold"); a.aim = 0; });
            kim.at(5.45, 74.15, PI - 0.12); kim.gun(false);
            park.at(4.25, 74.55, PI + 0.24); park.gun(false); park.pose("kneel");
            kang.at(3.75, 73.55, PI - 0.05); kang.gun(false);
            me.at(5.9, 75.45, PI - 0.25);
          },
          cam: closeUp(kim, { side: -0.3, dist: 1.75, yOff: 0.04, push: 0.22, f: 34 }), hand: 0.01,
          step(k, t, dt) { snow(dt, 16); kim.head(0.05 + 0.05 * Math.sin(t * 2.0), 0.1 * sm(t, 3.6, 4.2)); kim.tremble = 0.4 * Math.max(0, 1 - t / 2.2); park.head(0.06, 0.25 * sm(t, 2.7, 3.2)); },
          say: [[0.3, "kim", "끝났습니까…? 정말입니까? 그럼 저 집에 가도 됩니까?", "It's over…? Really? Can I… can I go home?", 2.75],
                [2.85, "park", "가라, 막내. 어머니 주먹밥 먹으러. 대신 나도 데려가.", "Go, kid. Go eat your mum's rice balls. Take me with you, though.", 5.35]] },
        /* 3. every man still standing, backs to us over the lake — then Kang turns to us */
        { t: 6.4,
          on() {
            show(us, rok, J);
            all(us.concat(rok), (a) => { a.pose("hold"); a.aim = 0; a.gun(true); });
            kang.gun(false); kim.gun(false);
            kang.at(4.95, 74.15, 0.05); park.at(4.05, 74.55, 0.25); kim.at(5.85, 74.65, -0.18); me.at(4.5, 75.6, 0.12);
            rok.forEach((a, i) => a.at([2.6, 6.6, 3.4, 7.1][i], 76.1 + (i % 2) * 1.1, 0.1 * (i - 1.5)));
          },
          cam: (k) => {
            if (k < 0.36) { const q = k / 0.36; return [4.75 + 0.15 * q, 1.72 - 0.1 * q, 70.6 + 0.5 * q, 5.05, 1.62, 84, 46 - 2 * q]; }
            return heroLow(kang, { side: 0.14, dist: 2.95, low: 0.62, f: 46, push: 0.12, lift: 0.22 })((k - 0.36) / 0.64);
          }, hand: 0.012,
          step(k, t, dt) {
            snow(dt, 16);
            if (t >= 2.3) us.forEach((a) => { a.yaw = a === kang ? PI - 0.06 : a === me ? PI + 0.22 : a === park ? PI - 0.26 : PI + 0.16; });
            kang.head(-0.03 - 0.06 * sm(t, 2.3, 3.2), 0.03); kang.arm("R", t > 4.2 ? [-1.15, 0, 0.35] : null); me.head(0.03, 0.14 * sm(t, 4.6, 5.2));
          },
          say: [[0.3, "kang", "서울에서 시작해 백두산까지. 한 명도 빠짐없이 여기 서 있다.", "From Seoul all the way to Paektu. And every one of us is standing here.", 2.3],
                [2.4, "kang", "고맙다. 네가 있어서 끝까지 왔다.", "Thank you. We made it this far because you were with us.", 4.25],
                [4.35, "me", "…다 같이 돌아가죠. 집으로.", "…Let's all go back. Home.", 6.35]] },
        /* 4. the sky over the crater, a white blossom flash — that spring, Seoul bloomed early */
        { t: 4.0, fade: "out",
          on() { show(blossoms); },
          cam: (k) => {
            if (k < 0.58) { const q = k / 0.58; return [4.9 - 0.1 * q, 1.62 + 0.3 * q, 72.3 + 0.3 * q, 5.1 - 0.1 * q, 2.5 + 13.5 * q, 86 + 24 * q, 46 - 2 * q]; }
            const q = (k - 0.58) / 0.42; return [5.9 - 0.3 * q, 1.66 + 0.04 * q, 73.2 + 0.4 * q, 1.9, 3.1, 82.6, 44 - 2 * q];
          }, hand: 0.012,
          step(k, t, dt) { if (t < 2.3) snow(dt, 10); else petal(dt, 26); },
          ev: [[2.32, () => C.flash(0.92, "#fff")]],
          say: [[2.55, "narr", "그해 봄, 서울의 벚꽃은 유난히 일찍 피었다.", "That spring, the cherry blossoms in Seoul came out early.", 3.95]] }
      ];
    }
  };

  /* 1-2 대전 · 지연전: the train is gone, and the one day it bought is all they have */
  S[7].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const train = C.train(["loco", "box", "box"], "rok", 11, -66, PI / 2), stn = C.board("대전역", "DAEJEON STN", "대전역 · 지연전", "#2a5a8a", 4.2, 1.25, -6.4, 3.0, -63.2, 0.3);
      const crates = [C.own(C.crate(-2.9, -58.3, 0.2)), C.own(C.crate(-2.2, -58.6, -0.3)), C.own(C.crate(-2.5, -58.4, 0.1, 0.56))];
      const set = [train, stn].concat(crates), puff = (dt) => { if (Math.random() < dt * 5) C.smoke(6 - Math.random() * 16, 4.2 + Math.random() * 2, -66 + Math.random() * 2, 1.4, 0xd8d2c8, 1.1); };
      return [
        /* 1. the platform at dusk: the refugee train has pulled out, and the line held */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(set, us);
            kang.at(1.6, -59.4, PI - 0.25); kang.pose("hold"); kang.gun(false); kang.head(0.05, 0.3);
            park.at(0.4, -58.6, PI + 0.2); park.pose("hold"); park.gun(false);
            kim.at(-2.5, -58.4, PI - 0.15); kim.pose("sit"); kim.gun(false);
            me.at(2.5, -60.8, PI - 0.1); me.pose("hold");
          },
          cam: panWide([5.8, 7.4, -45.2, -0.8, 1.7, -62, 46], [2.6, 2.8, -49.6, -0.7, 1.6, -61, 42], { ease: "out" }), hand: 0.012,
          step(k, t, dt) { puff(dt); kang.head(0.04, 0.25 + 0.12 * Math.sin(t * 0.8)); park.head(0.08, 0.1 + 0.4 * sm(t, 2.2, 2.8)); kim.head(0.22, -0.1); },
          ev: [[2.0, () => C.sfx("bell")]],
          say: [[0.8, "hq", "지연 성공. 후방 방어선 구축까지 하루를 벌었다.", "Delay successful. You bought the rear line a full day.", 4.3]] },
        /* 2. close on Kim on the crates: a whole day, for this */
        { t: 4.2,
          on() { show(set, us); kim.at(-2.5, -58.4, PI - 0.15); kim.pose("sit"); kim.gun(false); park.at(-1.0, -58.0, 0.5); park.pose("hold"); park.gun(false); kang.at(0.6, -59.6, 0.2); },
          cam: closeUp(kim, { side: -0.3, dist: 1.7, yOff: 0.08, push: 0.22, f: 34 }), hand: 0.01,
          step(k, t, dt) { puff(dt); kim.head(0.16 + 0.06 * Math.sin(t * 2.0), 0.2 * sm(t, 1.8, 2.4)); kim.tremble = 0.3 * Math.max(0, 1 - t / 2.2); },
          say: [[0.3, "kim", "하루입니까? 그거 하나 벌려고…", "A day? All that, for one day…", 4.1]] },
        /* 3. over Kim's shoulder to Kang, Park chipping in */
        { t: 4.8,
          on() {
            show(set, us); kang.at(0.4, -59.3, 0); kim.at(-2.0, -58.6, 0); park.at(-0.9, -57.9, 0.2); me.at(1.4, -60.2, 0);
            all(us, (a) => { a.pose("hold"); a.gun(true); }); kang.gun(false); kim.gun(false); kang.face(kim); kim.face(kang);
          },
          cam: otsBrief(kim, kang, { side: 1, d: 1.75, off: 1.42, push: 0.3, f: 38, dy: 0.16 }), hand: 0.012,
          step(k, t, dt) { puff(dt); kang.head(0.02, 0.08 * Math.sin(t * 1.1)); park.head(-0.04, 0.4 * sm(t, 3.4, 3.9)); },
          say: [[0.3, "kang", "전쟁에서 하루는 도시 하나다. 잘했다.", "In a war, a day is a city. Well done.", 3.35],
                [3.45, "park", "이자까지 받으러 돌아올 시간, 그 하루면 충분해.", "Enough time to come back for the interest, that one day.", 4.75]] },
        /* 4. the platform and the empty rails tilt up to the dusk sky */
        { t: 3.9, fade: "out",
          on() {
            show(set, us); all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); });
            kang.at(1.2, -59.6, PI - 0.2); park.at(-1.4, -58.2, PI); kim.at(-2.5, -58.4, PI - 0.15); kim.pose("sit"); me.at(2.2, -60.8, PI - 0.15);
          },
          cam: panWide([2.2, 1.5, -53.4, -1.0, 2.4, -62, 44], [-0.6, 3.4, -50.6, -1.4, 4.6, -64, 46], { ease: "out" }), hand: 0.012,
          step(k, t, dt) { puff(dt); },
          say: [[0.3, "me", "하루를 벌었습니다. 이 하루로 끝까지 버티겠습니다.", "We bought a day. We'll hold to the end with that one day.", 3.7]] }
      ];
    }
  };

  /* 1-3 대구 · 낙동강: the first line that did not move, and rice balls over the sandbags */
  S[8].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C), Z = -56;
      const wall = [-4.9, -2.4, 0.1, 2.6, 5.0].map((x, i) => C.own(C.bags(x, Z, 2.4, i === 2 ? 2 : 3)));
      const crates = [C.own(C.crate(4.2, Z - 2.2, -0.2)), C.own(C.crate(4.1, Z - 2.2, 0.1, 0.56)), C.own(C.crate(-4.4, Z - 2.4, 0.3))];
      const jeep = C.prop("jeep", 7.4, Z - 5.2, 0.25), set = wall.concat(crates, [jeep]);
      const civ = C.man("civ", 0, 0, 0, { skin: "civ2" }), tray = C.own(C.crate(0, 0, 0.4));
      return [
        /* 1. the wall from behind the bags: nobody gave an inch here */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(set, us);
            kang.at(0.2, Z - 1.25, 0); kang.pose("hold"); kang.gun(false);
            park.at(-1.7, Z - 0.95, 0.15); park.pose("kneel");
            kim.at(1.2, Z - 1.0, 0.1); kim.pose("kneel");
            me.at(2.4, Z - 2.0, 0.1); me.pose("hold");
          },
          cam: panWide([-5.6, 6.4, -45.5, 0.6, 1.9, -60, 46], [-2.6, 2.3, -49.8, 0.4, 1.7, -58.5, 42], { ease: "out" }), hand: 0.012,
          step(k, t) { park.head(0.06, 0.2 + 0.25 * sm(t, 2.4, 3.0)); kim.head(0.2, -0.1); },
          say: [[0.7, "park", "여기서는 한 발짝도 안 물러났다. 처음으로.", "We didn't give an inch here. First time.", 4.3]] },
        /* 2. a woman from the town holds out a tray of rice balls (v192: only the woman and Kim are
           shown — the two-shot camera sits where Park knelt, so the rest of the squad stays out) */
        { t: 5.0,
          on() {
            show(set, civ, kim, tray); civ.at(0.4, Z + 1.2, 0.5); civ.pose("free"); civ.arm("L", [-1.2, 0, 0.1]); civ.arm("R", [-1.2, 0, 0.1]);
            kim.at(1.2, Z - 1.0, 0.45); kim.pose("kneel"); civ.face(kim); kim.face(civ);
          },
          cam: C.two(civ, kim, 1, 3.1, { f: 38 }), hand: 0.01,
          step(k, t) { tray.scale.x = 0.82; tray.scale.y = 0.42; tray.scale.z = 0.82; tray.position.set(civ.x - 0.52, 1.04, civ.z - 0.42); tray.rotation.set(0, 0.5, 0); civ.head(0.18, 0.35); kim.head(0.1 + 0.14 * sm(t, 2.2, 2.8), 0.5 * sm(t, 0.6, 1.2)); },
          say: [[0.5, "civ", "군인 아저씨들, 주먹밥이라도 드세요.", "Soldiers, please — have some rice balls.", 4.8]] },
        /* 3. Kim takes a bite: it tastes like home (v192: the tray rests low at his right side so it
           no longer covers his face) */
        { t: 4.6,
          on() { show(set, kim); kim.at(1.2, Z - 1.0, 0.1); kim.pose("kneel"); kim.gun(false); },
          cam: closeUp(kim, { side: 0.3, dist: 1.65, yOff: 0.06, push: 0.22, f: 34 }), hand: 0.01,
          step(k, t) { kim.head(0.1 + 0.05 * Math.sin(t * 2.4), 0.14); kim.arm("R", t > 0.5 ? [-2.05 + 0.18 * Math.abs(Math.sin(t * 3.4)), 0.25, -0.1] : null); kim.tremble = 0.25 * Math.max(0, 1 - t / 1.6); },
          say: [[0.4, "kim", "…엄마가 해주던 맛입니다.", "…Tastes like my mum's.", 4.4]] },
        /* 4. Kang beside the wall, then the line and the sky */
        { t: 4.0, fade: "out",
          on() { show(set, us); kang.at(0.2, Z - 1.25, 0); kang.pose("hold"); kang.gun(false); park.at(-1.7, Z - 0.95, 0.15); park.pose("kneel"); kim.at(1.2, Z - 1.0, 0.1); kim.pose("kneel"); me.at(2.4, Z - 2.0, 0.1); me.pose("hold"); },
          cam: panWide([1.8, 1.5, Z + 3.4, 0.0, 1.55, Z - 1.4, 42], [0.4, 2.9, Z + 5.6, 0.1, 3.4, Z - 2.2, 46], { ease: "out" }), hand: 0.012,
          step(k, t) { kang.head(-0.04, 0.1 * Math.sin(t * 1.1)); },
          say: [[0.4, "kang", "먹어 둬. 내일도 버텨야 한다.", "Eat up. We hold again tomorrow.", 3.8]] }
      ];
    }
  };

  /* 1-4 광주 · 빛고을: the rain stops, and the windows come alive */
  S[9].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C), Z = -58;
      const jeep = C.prop("jeep", 0.2, Z - 1.4, 0), lamp = [C.beam(-5, 7, -34, 12, 2.0), C.beam(6, 7, -30, 12, 2.0)];
      const folk = many(C, 4, "civ"); folk[0].m.scale.multiplyScalar(0.68);
      return [
        /* 1. Geumnam-ro under the last of the rain: the jeep is parked and nobody is shooting */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(us, jeep, lamp[0], lamp[1]);
            kang.at(1.8, Z + 0.6, 0.3); kang.pose("hold"); kang.gun(false);
            park.at(-0.9, Z + 0.8, 0.5); park.pose("hold"); park.gun(false);
            kim.at(-2.2, Z + 0.1, 0.35); kim.pose("sit"); kim.gun(false);
            me.at(3.0, Z - 0.2, 0.2); me.pose("hold");
          },
          cam: panWide([6.4, 5.2, -50.2, 0.2, 1.6, -59.5, 46], [2.8, 2.2, -53.6, 0.1, 1.5, -58.8, 42], { ease: "out" }), hand: 0.014,
          step(k, t) { lamp[0].rotation.set(0.4, 0, 0.35 * Math.sin(t)); lamp[1].rotation.set(0.3, 0, -0.3 * Math.sin(t * 0.8 + 1)); },
          say: [[0.8, "hq", "광주 방면 우회 부대 격퇴. 호남선 보급로가 살았다.", "The flanking force is broken. The southwest supply line lives.", 4.3]] },
        /* 2. Park wrings the rain off his sleeve */
        { t: 4.6,
          on() { show(us, jeep); park.at(-0.9, Z + 0.8, 0.5); park.pose("hold"); park.gun(false); kang.at(1.8, Z + 0.6, 0.2); kim.at(-2.2, Z + 0.1, 0.2); kim.pose("sit"); me.at(3.0, Z - 0.2, 0.2); },
          cam: closeUp(park, { side: 0.36, dist: 1.85, yOff: 0.04, push: 0.22, f: 34 }), hand: 0.01,
          step(k, t) { park.arm("L", [-1.0 + 0.3 * Math.abs(Math.sin(t * 5)), 0.3, 0.35]); park.head(0.08, -0.18 + 0.1 * Math.sin(t * 1.3)); park.arm("R", t > 2.4 ? [-1.5, 0.2, 0.15] : null); },
          say: [[0.4, "park", "비 맞으며 싸운 보람이 있네.", "Worth fighting soaked to the skin.", 4.5]] },
        /* 3. you look up: people are waving from the windows */
        { t: 4.8,
          on() {
            show(us, jeep, folk); folk.forEach((a, i) => { a.at([1.0, 4.3, 2.2, 5.4][i], Z + [-2.4, -2.8, -3.6, -3.4][i], 0.12); a.pose("wave"); });
            me.at(3.0, Z - 0.2, 0.15); me.pose("hold"); me.gun(false); kang.at(1.8, Z + 0.6, 0.3); park.at(-0.9, Z + 0.8, 0.3); kim.at(-2.2, Z + 0.1, 0.2); kim.pose("sit");
          },
          cam: closeUp(me, { side: -0.32, dist: 2.25, yOff: 0.06, up: 0.28, push: 0.16, f: 36 }), hand: 0.01,
          step(k, t) { me.head(-0.2 * sm(t, 0.4, 1.2), 0.35 * sm(t, 1.0, 1.8)); me.arm("R", t > 1.6 && t < 3.8 ? [-1.4, 0.3, 0.35] : null); },
          say: [[0.4, "me", "시민들이 창문에서 손을 흔들고 있습니다.", "People are waving from the windows.", 4.6]] },
        /* 4. Kim looks up at the clearing sky (v192: gentler tilt — Kim stays in frame through his line) */
        { t: 3.9, fade: "out",
          on() { show(us, jeep); kim.at(-2.2, Z + 0.1, 0.1); kim.pose("hold"); kim.gun(false); kang.at(1.8, Z + 0.6, 0.2); park.at(-0.9, Z + 0.8, 0.2); me.at(3.0, Z - 0.2, 0.15); },
          cam: panWide([-1.2, 1.5, Z + 3.4, -2.1, 1.45, Z + 0.3, 40], [0.2, 2.1, Z + 4.2, -1.5, 2.2, Z - 0.4, 46], { ease: "out" }), hand: 0.012,
          step(k, t) { kim.head(-0.3 * sm(t, 0.4, 1.4), 0.2 * Math.sin(t * 0.9)); },
          say: [[0.4, "kim", "비가 그칩니다. …광주를 지켰습니다.", "The rain is stopping. …We held Gwangju.", 3.7]] }
      ];
    }
  };

  /* 1-5 경주 · 천년의 탑: one more photograph, this time of the day they kept it */
  S[10].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C), Z = -56;
      const obs = C.prop("observatory", 6.2, -47.5, 0, 0.62);
      const photo = C.card(0.34, 0.26, 0xf4f0e4, (g, w, h) => { g.fillStyle = "#f6f2e6"; g.fillRect(0, 0, w, h); g.fillStyle = "#8ac0e8"; g.fillRect(16, 14, w - 32, h - 44); g.fillStyle = "#6a9a4a"; g.fillRect(16, h - 74, w - 32, 44); g.fillStyle = "#b8ab90"; g.beginPath(); g.moveTo(150, h - 60); g.lineTo(166, 60); g.lineTo(196, 60); g.lineTo(214, h - 60); g.fill(); g.fillStyle = "#2a3a6a"; g.fillRect(70, 90, 30, 62); });
      const cam0 = C.own(C.crate(3.3, -52.8, 0.1)), cam1 = C.own(C.crate(3.3, -52.8, 0.1, 0.56));
      return [
        /* 1. the plaza from behind the squad, Cheomseongdae still standing ahead (v192: the pan ends on all four, so Kang who speaks is in frame) */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(us, obs);
            kang.at(-1.4, -55.6, 0.2); kang.pose("hold"); kang.gun(false);
            park.at(0.6, -55.2, 0.15); park.pose("hold"); park.gun(false);
            kim.at(2.2, -55.8, -0.2); kim.pose("hold"); kim.gun(false);
            me.at(3.2, -56.6, 0.1); me.pose("hold");
          },
          cam: panWide([2.6, 4.6, -63.4, 0.4, 2.4, -50, 46], [2.0, 2.0, -60.6, 0.4, 2.2, -50, 44], { ease: "out" }), hand: 0.012,
          step(k, t) { kang.head(-0.04, 0.12 * Math.sin(t * 0.9)); },
          say: [[0.7, "kang", "천 년을 버틴 걸 우리 때 무너뜨릴 순 없지.", "It stood a thousand years. It wasn't falling on our watch.", 4.3]] },
        /* 2. Kim holds up the old school-trip photo next to the real tower */
        { t: 4.8,
          on() { show(kim, photo); kim.at(2.0, -55.6, -0.25); kim.pose("hold"); kim.gun(false); kim.arm("R", [-1.25, 0.15, 0.05]); photo.position.set(2.0 + Math.sin(-0.8) * 0.82, 1.72, -55.6 + Math.cos(-0.8) * 0.82); photo.rotation.set(0, -0.25 + PI - 0.25, 0); },
          cam: closeUp(kim, { side: 0.38, dist: 1.85, yOff: 0.02, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t) { const y = kim.m.rotation.y; photo.position.set(kim.x + Math.sin(y - 0.55) * 0.82, 1.72, kim.z + Math.cos(y - 0.55) * 0.82); photo.rotation.set(0, y + PI - 0.25, 0); kim.head(0.12 - 0.16 * sm(t, 1.6, 2.4), 0.12); },
          say: [[0.4, "kim", "탑, 멀쩡합니다! 첨성대도 멀쩡합니다!", "The pagoda's fine! The observatory too!", 4.6]] },
        /* 3. the four of them line up and the second photograph is taken */
        { t: 4.8,
          on() {
            show(us, obs, cam0, cam1);
            all(us, (a, i) => { a.at(1.2 + i * 0.98, -55.4 - (i % 2) * 0.35, PI); a.pose("hold"); a.aim = 0; a.gun(i !== 2); });
            park.arm("L", [-0.6, 0, 1.1]); kim.pose("free");
          },
          cam: [[2.9, 1.55, -59.7, 3.0, 1.75, -54, 42], [2.9, 1.55, -59.4, 3.0, 1.75, -54, 41]], hand: 0.01,
          step(k, t) { kim.arm("R", t > 1.0 ? [-2.5, 0, 0.35] : null); park.head(0.02, 0.08 * Math.sin(t * 1.2)); if (t > 2.4 && t < 2.46) C.flash(0.95); },
          ev: [[1.2, () => C.sfx("ting")], [2.4, () => C.sfx("reload")]],
          say: [[0.4, "kim", "이번 사진은… 지켜낸 날의 사진입니다.", "This photo… is the day we kept it.", 4.6]] },
        /* 4. the observatory and the sky */
        { t: 3.9, fade: "out",
          on() { show(us, obs); all(us, (a, i) => { a.at(1.2 + i * 0.98, -55.4 - (i % 2) * 0.35, PI); a.pose("hold"); a.aim = 0; a.gun(true); }); kim.gun(false); },
          cam: panWide([2.6, 1.6, -59.6, 3.4, 1.9, -54, 44], [3.2, 2.8, -58.8, 5.4, 4.2, -47, 46], { ease: "out" }), hand: 0.012,
          say: [[0.4, "park", "다음은 부산이다. 마지막 선이야.", "Busan's next. The last line.", 3.7]] }
      ];
    }
  };

  /* 1-6 강릉 · 솔숲의 바람: the refugee boat clears the harbour and the lights come on */
  S[21].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const crates = [C.own(C.crate(6.6, -52.2, 0.2)), C.own(C.crate(7.5, -52.6, -0.4)), C.own(C.crate(7.0, -52.4, 0.0, 0.56))];
      const pines = [[-7.6, -33, 6.6], [-6.4, -28, 7.4], [3.6, -21, 7.2], [6.6, -27, 6.4], [8, -33, 6.8]].map((q) => C.prop("pine", q[0], q[1], 0, q[2]));
      return [
        /* 1. the harbour from behind the squad: pines to the left, the sea beyond */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(us, crates, pines);
            kang.at(4.6, -54.0, 0.1); kang.pose("hold"); kang.gun(false);
            park.at(3.0, -54.3, 0.05); park.pose("hold"); park.gun(false);
            kim.at(5.6, -54.5, -0.1); kim.pose("hold"); kim.gun(false);
            me.at(2.0, -55.0, 0.1); me.pose("hold");
          },
          cam: panWide([9.6, 5.6, -62.5, 5.6, 1.7, -42, 46], [5.2, 2.0, -58.8, 5.2, 1.6, -46, 42], { ease: "out" }), hand: 0.013,
          step(k, t) { kim.head(-0.18 * sm(t, 1.0, 1.8), -0.15); },
          say: [[0.7, "kim", "피난민 배가 무사히 떠났습니다.", "The refugee boats left safely.", 4.3]] },
        /* 2. Kang turns from the water: this sea is ours to keep */
        { t: 4.6,
          on() { show(us, crates, pines); kang.at(4.6, -54.0, PI - 0.25); kang.pose("hold"); kang.gun(false); kim.at(5.6, -54.5, 0.1); park.at(3.0, -54.3, 0.05); me.at(2.0, -55.0, 0.1); },
          cam: closeUp(kang, { side: 0.34, dist: 1.9, yOff: 0.04, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t) { kang.head(-0.05, 0.1 * Math.sin(t * 1.1)); kang.arm("R", t > 1.6 && t < 3.4 ? [-1.3, 0.2, 0.3] : null); },
          say: [[0.4, "kang", "항구가 살아 있다. 이 바다는 우리가 지킨다.", "The harbour still stands. This sea is ours to keep.", 4.5]] },
        /* 3. over Park's shoulder to Kim: worth the pine grove (v192: Kang stays out of the lens) */
        { t: 4.8,
          on() { show(park, kim, crates, pines); park.at(3.4, -54.2, 0); kim.at(5.2, -54.4, 0); park.face(kim); kim.face(park); all([park, kim], (a) => { a.pose("hold"); a.gun(true); }); park.gun(false); kim.gun(false); },
          cam: otsBrief(park, kim, { side: -1, d: 1.78, off: 1.45, push: 0.3, f: 38, dy: 0.16 }), hand: 0.012,
          step(k, t) { park.head(0.02, 0.08); kim.head(-0.03, 0.1 * Math.sin(t * 1.0)); park.arm("R", t > 0.5 && t < 2.3 ? [-1.2 + 0.1 * Math.abs(Math.sin(t * 6)), 0.2, 0.5] : null); },
          say: [[0.4, "park", "솔숲에서 버틴 보람이 있네. 다들 살아서 갔어.", "Worth holding the pines for. They all got out alive.", 4.6]] },
        /* 4. the harbour lights and the pine wind, fading out */
        { t: 3.9, fade: "out",
          on() { show(us, crates, pines); all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.gun(false); park.at(3.0, -54.3, 0); kang.at(4.6, -54.0, 0.1); kim.at(5.6, -54.5, -0.1); me.at(2.0, -55.0, 0.1); },
          cam: panWide([4.4, 1.6, -57.6, 6.0, 1.9, -44, 44], [6.2, 3.4, -56.4, 10, 3.6, -28, 46], { ease: "out" }), hand: 0.013,
          say: [[0.4, "me", "강릉 항은 지켰습니다. 다음은 울산입니다.", "Gangneung harbour is held. Ulsan is next.", 3.7]] }
      ];
    }
  };

  /* 1-7 울산 · 포항 · 쇳물: the furnaces never went out */
  S[17].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const beam = C.beam(-1, 11, -34, 26, 2.8);
      const crates = [C.own(C.crate(-4.9, -53.4, 0.2)), C.own(C.crate(-5.0, -53.4, 0.0, 0.56)), C.own(C.crate(4.4, -50.2, -0.3)), C.own(C.crate(4.5, -50.2, 0.2, 0.56))];
      const cars = [C.prop("car", -7.6, -58, 0.0, "box", "rok"), C.prop("car", 6.8, -55, 0, "box", "rok")];
      const glow = (dt) => { if (Math.random() < dt * 6) C.smoke(-27, 16, 6, 2, 0xff9a4a, 2.4); };
      return [
        /* 1. the yard under the sweeping searchlight, the blast furnace still burning */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(us, beam, crates, cars[0], cars[1]);
            kang.at(1.4, -54.6, 0.1); kang.pose("hold"); kang.gun(false);
            park.at(0.2, -54.2, 0.1); park.pose("hold"); park.gun(false);
            kim.at(-1.0, -54.4, -0.05); kim.pose("hold"); kim.gun(false);
            me.at(-2.4, -55.2, 0.1); me.pose("hold");
          },
          cam: panWide([-6.2, 5.2, -62.4, -0.6, 2.6, -44, 46], [-2.8, 2.2, -59.4, -0.4, 2.2, -48, 44], { ease: "out" }), hand: 0.014,
          step(k, t, dt) { glow(dt); beam.rotation.set(0.62, 0, Math.sin(t * 1.25 + 0.2) * 0.5); },
          say: [[0.6, "kang", "이 쇳물은 이제 우리 편이다. 다음은 부산이다.", "This steel is ours now. Busan is next.", 4.2]] },
        /* 2. Kim looks up at the furnace glow (v192: Kim alone, less tilt — his face sits in frame, not under the subtitle) */
        { t: 4.6,
          on() { show(kim, beam, crates); kim.at(-1.0, -54.4, PI + 0.3); kim.pose("hold"); kim.gun(false); },
          cam: closeUp(kim, { side: 0.35, dist: 1.85, yOff: 0.08, up: 0.2, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t, dt) { glow(dt); beam.rotation.set(0.62, 0, Math.sin(t * 1.25 + 0.2) * 0.5); kim.head(-0.26 * sm(t, 0.5, 1.6), 0.12); kim.tremble = 0.2 * Math.max(0, 1 - t / 2); },
          say: [[0.4, "kim", "불이 꺼지지 않았습니다… 제철소가 살아 있습니다.", "The fires are still burning… the mill is alive.", 4.5]] },
        /* 3. over Park's shoulder to Kang (v192: Kim and me stay out of the lens) */
        { t: 4.8,
          on() { show(park, kang, beam, crates); park.at(0.35, -54.0, 0); kang.at(2.1, -54.6, 0); all([park, kang], (a) => { a.pose("hold"); a.gun(true); }); kang.gun(false); park.gun(false); park.face(kang); kang.face(park); },
          cam: otsBrief(park, kang, { side: 1, d: 1.78, off: 1.42, push: 0.3, f: 38, dy: 0.16 }), hand: 0.012,
          step(k, t, dt) { glow(dt); beam.rotation.set(0.62, 0, Math.sin(t * 1.25 + 0.2) * 0.5); kang.head(0.02, 0.08 * Math.sin(t * 1.0)); },
          say: [[0.4, "park", "낮에는 쇳물이 쏟아지던 곳이다. 밤새 버틴 보람이 있네.", "By day this place poured molten steel. Worth the night we held.", 4.6]] },
        /* 4. the furnace glow and the coming dawn */
        { t: 3.9, fade: "out",
          on() { show(us, beam, crates); all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.at(1.4, -54.6, 0.1); park.at(0.2, -54.2, 0.1); kim.at(-1.0, -54.4, -0.05); me.at(-2.4, -55.2, 0.1); },
          cam: panWide([-1.8, 1.6, -57.4, -2.4, 3.4, -40, 44], [-0.6, 2.6, -56.4, -4.0, 8.0, -30, 46], { ease: "out" }), hand: 0.013,
          step(k, t, dt) { glow(dt); beam.rotation.set(0.62, 0, Math.sin(t * 1.25 + 0.2) * 0.5); },
          say: [[0.4, "me", "새벽 기적이 울렸습니다. 다음은 부산입니다.", "The dawn whistle has sounded. Busan is next.", 3.7]] }
      ];
    }
  };

  /* 1-8 부산 · 최후 방어선: the night assault stops, and the sun comes up over the sea */
  S[11].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const flag = C.prop("flag", -4.6, -50.6, 0, "kr", 2.7, 1.8); flag.position.y = 2.7;
      const bags = [-6, -3.2, -0.4, 2.4, 5.2].map((x) => C.own(C.bags(x, -48, 2.8, 3)));
      const set = [flag].concat(bags);
      return [
        /* 1. the line at first light: sandbags, the flag, four men still standing */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(set, us);
            kang.at(-0.4, -50.6, 0.1); kang.pose("hold"); kang.gun(false);
            park.at(-1.8, -49.4, 0); park.pose("hold");
            kim.at(0.9, -49.2, 0); kim.pose("hold");
            me.at(2.2, -49.3, 0.05); me.pose("hold");
          },
          cam: panWide([5.4, 3.4, -44.6, -1.0, 1.6, -49.6, 46], [3.2, 1.8, -46.2, -1.0, 1.55, -49.4, 42], { ease: "out" }), hand: 0.014,
          step(k, t) { kang.head(-0.05, 0.1 * Math.sin(t * 0.9)); park.head(0.08, 0.3 * sm(t, 2.0, 2.7)); },
          say: [[0.7, "hq", "부산 방어선 유지. 전 부대, 잘 버텼다.", "The Busan perimeter holds. All units — you held.", 4.3]] },
        /* 2. Kim on his knees catching his breath: still alive */
        { t: 4.6,
          on() { show(set, us); kim.at(0.9, -49.4, 0); kim.pose("kneel"); kim.gun(false); kang.at(-0.4, -50.6, 0.1); park.at(-1.8, -49.4, 0); park.pose("hold"); me.at(2.2, -49.3, 0.05); },
          cam: closeUp(kim, { side: 0.32, dist: 2.05, yOff: 0.2, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t) { kim.head(0.16 + 0.08 * Math.sin(t * 2.4), 0.12); kim.tremble = 0.35 * Math.max(0, 1 - t / 2.6); },
          say: [[0.4, "kim", "살았습니다… 우리 살아 있습니다.", "We're alive… we're actually alive.", 4.5]] },
        /* 3. over Park's shoulder to Kang */
        { t: 4.8,
          on() { show(set, us); park.at(-1.2, -50.8, 0); kang.at(0.0, -51.0, 0); kim.at(0.9, -49.4, 0.1); kim.pose("kneel"); me.at(2.2, -49.3, 0.05); park.face(kang); kang.face(park); all(us, (a) => { a.pose("hold"); a.gun(true); }); kang.gun(false); park.gun(false); },
          cam: otsBrief(park, kang, { side: -1, d: 1.76, off: 1.42, push: 0.3, f: 38, dy: 0.16 }), hand: 0.012,
          step(k, t) { kang.head(0.02, 0.06 * Math.sin(t * 1.0)); kang.arm("R", t > 1.8 && t < 3.6 ? [-1.3, 0.2, 0.35] : null); },
          say: [[0.4, "park", "밤새 한 걸음도 안 물러났다. 해가 뜬다.", "We didn't give an inch all night. Here comes the sun.", 4.6]] },
        /* 4. the sweep from the line up to the sunrise over the sea */
        { t: 3.9, fade: "out",
          on() { show(set, us); all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.at(-0.4, -50.6, 0.1); park.at(-1.8, -49.4, 0); kim.at(0.9, -49.2, 0); me.at(2.2, -49.3, 0.05); kang.gun(false); kim.gun(false); },
          cam: panWide([2.4, 1.5, -46.4, -0.6, 1.6, -49.8, 44], [-2.6, 3.4, -47.6, 16, 4.6, -40, 46], { ease: "out" }), hand: 0.013,
          say: [[0.4, "me", "…해가 떴습니다. 우리가 버텨냈습니다.", "…The sun is up. We held.", 3.7]] }
      ];
    }
  };

  /* 2-1 인천 · 상륙 성공: the beach behind them and the whole sea full of ships */
  S[12].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const craft = C.prop("craft", 6.4, -62.6, 2.55), crates = [C.own(C.crate(-4.2, -63.4, 0.3)), C.own(C.crate(-4.8, -63.8, -0.2))];
      return [
        /* 1. from the beach looking out to sea: the landing fleet fills the horizon */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(us, craft, crates);
            kang.at(0.8, -64.0, PI + 0.1); kang.pose("hold"); kang.gun(false);
            park.at(-0.6, -64.2, PI - 0.1); park.pose("hold"); park.gun(false);
            kim.at(1.8, -64.4, PI + 0.05); kim.pose("hold"); kim.gun(false);
            me.at(-1.6, -64.8, PI); me.pose("hold");
          },
          cam: panWide([2.6, 3.0, -58.6, 0.4, 1.5, -72, 46], [1.8, 1.7, -60.4, 0.2, 1.4, -72, 42], { ease: "out" }), hand: 0.014,
          step(k, t) { park.head(0.02, 0.3 * sm(t, 1.2, 1.9)); park.arm("R", t > 1.0 && t < 2.8 ? [-1.3, 0.2, 0.4] : null); },
          say: [[0.7, "park", "봐라, 막내. 이게 반격이라는 거다.", "Look at that, kid. That's what a counterstrike looks like.", 4.3]] },
        /* 2. Kim turns from the water, grinning */
        { t: 4.6,
          on() { show(us, craft, crates); kim.at(1.8, -64.2, 0.1); kim.pose("hold"); kim.gun(false); kang.at(0.8, -64.0, PI + 0.1); park.at(-0.6, -64.2, PI - 0.1); me.at(-1.6, -64.8, PI); },
          cam: closeUp(kim, { side: 0.3, dist: 1.7, yOff: 0.1, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t) { kim.head(-0.1 + 0.12 * sm(t, 0.4, 1.2), 0.1 * Math.sin(t * 1.2)); kim.arm("R", t > 1.4 && t < 3.6 ? [-1.5, 0.25, 0.35] : null); },
          say: [[0.4, "kim", "바다가 온통 우리 배입니다!", "The sea's full of our ships!", 4.5]] },
        /* 3. over Park's shoulder to Kang */
        { t: 4.8,
          on() { show(us, craft, crates); park.at(0.0, -64.0, 0); kang.at(1.2, -63.6, 0); kim.at(2.0, -64.4, PI + 0.1); me.at(-1.6, -64.8, PI); park.face(kang); kang.face(park); all(us, (a) => { a.pose("hold"); a.gun(true); }); kang.gun(false); park.gun(false); },
          cam: otsBrief(park, kang, { side: 1, d: 1.76, off: 1.42, push: 0.3, f: 38, dy: 0.16 }), hand: 0.012,
          step(k, t) { kang.head(0.02, 0.08 * Math.sin(t * 1.0)); kang.arm("R", t > 1.4 && t < 3.4 ? [-1.4, 0.2, 0.3] : null); },
          say: [[0.4, "kang", "이제 서울로 간다. 돌아가겠다는 약속, 지킬 때다.", "Now we go to Seoul. Time to keep that promise.", 4.6]] },
        /* 4. the fleet and the beach sweep to the sky */
        { t: 3.9, fade: "out",
          on() { show(us, craft, crates); all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.at(0.8, -64.0, PI + 0.1); park.at(-0.6, -64.2, PI - 0.1); kim.at(1.8, -64.4, PI + 0.05); me.at(-1.6, -64.8, PI); kang.gun(false); },
          cam: panWide([-3.4, 2.0, -61.4, 2, 1.8, -76, 46], [3.6, 3.2, -60.6, 8, 3.0, -82, 44], { ease: "out" }), hand: 0.013,
          say: [[0.4, "me", "상륙에 성공했습니다. 서울로 갑니다!", "We're ashore. On to Seoul!", 3.7]] }
      ];
    }
  };

  /* 2-2 한강 · 북단 호안: ashore without a bridge, the city right there */
  S[14].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const raft = [C.prop("raft", 4.9, -230.2, 0.5), C.prop("raft", -4.8, -230.8, 0.35)];
      return [
        /* 1. the north bank: the rafts pulled up, the squad catching its breath */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(us, raft[0], raft[1]);
            kang.at(-0.8, -229.4, PI - 0.1); kang.pose("hold"); kang.gun(false);
            park.at(0.4, -229.2, PI + 0.15); park.pose("hold"); park.gun(false);
            kim.at(1.6, -229.6, PI); kim.pose("sit"); kim.gun(false);
            me.at(2.6, -230.4, PI); me.pose("hold");
          },
          cam: panWide([-5.4, 4.6, -238.4, 0.4, 1.6, -226, 46], [-2.2, 2.1, -234.4, 0.2, 1.6, -226, 42], { ease: "out" }), hand: 0.014,
          step(k, t) { kim.head(0.18, 0.15 * Math.sin(t * 1.3)); kim.tremble = 0.3 * Math.max(0, 1 - t / 2.2); },
          say: [[0.8, "kim", "다리 없이 건넜습니다… 엔진 소리가 아직도 귀에서 울립니다.", "We crossed without a bridge… my ears are still ringing from the engine.", 4.3]] },
        /* 2. Park on the bank: Seoul Station is right there */
        { t: 4.6,
          on() { show(us, raft[0], raft[1]); park.at(0.4, -229.2, PI + 0.15); park.pose("hold"); park.gun(false); kang.at(-0.8, -229.4, PI - 0.1); kim.at(1.6, -229.6, PI); kim.pose("sit"); me.at(2.6, -230.4, PI); },
          cam: closeUp(park, { side: 0.32, dist: 1.85, yOff: 0.04, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t) { park.head(-0.05, 0.12 * Math.sin(t * 1.1)); park.arm("L", t > 1.4 && t < 3.4 ? [-1.2, 0.3, 0.5] : null); },
          say: [[0.4, "park", "서울역이 코앞이다. 숨 돌려.", "Seoul Station's right there. Catch your breath.", 4.5]] },
        /* 3. Kang looks down the street toward the city */
        { t: 4.8,
          on() { show(us, raft[0], raft[1]); kang.at(-0.8, -229.4, PI - 0.1); kang.pose("hold"); kang.gun(false); park.at(0.4, -229.2, PI + 0.15); kim.at(1.6, -229.6, PI); me.at(2.6, -230.4, PI); },
          cam: heroLow(kang, { side: 0.12, dist: 2.8, low: 0.7, f: 44, push: 0.14, lift: 0.2 }), hand: 0.012,
          step(k, t) { kang.head(0.02, 0.1 * Math.sin(t * 0.9)); kang.arm("R", t > 1.2 && t < 3.2 ? [-1.35, 0.15, 0.4] : null); },
          say: [[0.4, "kang", "내일 아침, 숭례문이다.", "Tomorrow morning — Sungnyemun.", 4.6]] },
        /* 4. the bank and the broken bridge sweep to the city skyline */
        { t: 3.9, fade: "out",
          on() { show(us, raft[0], raft[1]); all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.at(-0.8, -229.4, PI - 0.1); park.at(0.4, -229.2, PI + 0.15); kim.at(1.6, -229.6, PI); me.at(2.6, -230.4, PI); kang.gun(false); kim.gun(false); },
          cam: panWide([-2.4, 1.6, -232.4, 0.2, 2.4, -224, 44], [0.6, 3.2, -231.4, 0.2, 4.0, -210, 46], { ease: "out" }), hand: 0.013,
          say: [[0.4, "me", "한강을 건넜습니다. 서울이 코앞입니다.", "We crossed the Han. Seoul is right ahead.", 3.7]] }
      ];
    }
  };

  /* 2-4 의정부 · 동두천 · 오차 너머: the mist lifts off the ridge and the town lies below */
  S[18].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const lorry = C.truck(3.6, -50.6, PI), folk = many(C, 2, "civ");
      return [
        /* 1. on the ridge in the morning mist: the road north is cut for good */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(us, lorry); lorry.userData.mv = null; lorry.position.set(3.4, 0.3, -44.5);
            kang.at(-1.4, -54.4, 0.06); kang.pose("hold"); kang.gun(false);
            park.at(0.1, -54.2, 0.02); park.pose("hold"); park.gun(false);
            kim.at(1.4, -54.6, -0.05); kim.pose("hold"); kim.gun(false);
            me.at(-0.4, -55.6, 0.04); me.pose("hold");
          },
          cam: panWide([-5.6, 4.8, -63.4, 0.4, 2.0, -46, 46], [-2.0, 2.2, -60.4, 0.2, 1.8, -48, 42], { ease: "out" }), hand: 0.014,
          step(k, t) { kang.head(-0.04, 0.1 * Math.sin(t * 0.9)); },
          say: [[0.6, "kang", "좋다. 이 길은 다시는 적의 퇴로가 되지 않는다.", "Good. This road won't be the enemy's way out again.", 4.2]] },
        /* 2. down the road come the refugee trucks (v192: three-quarter on Kim — his face and the
           refugees coming down the road in the same frame) */
        { t: 5.0,
          on() {
            show(kim, lorry, folk); lorry.position.set(3.4, 0.3, -45.5); C.go(lorry, -0.3, 0, -3.1);
            folk.forEach((a, i) => { a.at(2.0 - i * 0.9, -44.6 - i * 1.2, PI); a.pose("free"); a.go(2.0 - i * 0.9, -66, 1.6); });
            kim.at(0.6, -54.6, 2.28); kim.pose("hold"); kim.gun(false);
          },
          cam: [[4.0, 1.65, -57.6, 0.2, 1.5, -51.4, 40], [3.5, 1.6, -57.0, 0.2, 1.5, -51.0, 39]], hand: 0.014,
          step(k, t) { kim.head(-0.08, 0.28 * sm(t, 0.6, 1.4)); kim.arm("R", t > 0.8 && t < 2.8 ? [-1.35, 0.3, 0.35] : null); },
          say: [[0.4, "kim", "길이 뚫렸습니다. 피난민 차들이 내려갑니다.", "The road's open. The refugee cars are coming down.", 4.8]] },
        /* 3. over Park's shoulder to Kang (v192: me stands aside, camera on the other shoulder) */
        { t: 4.6,
          on() { show(park, kang); park.at(-0.2, -54.3, 0); kang.at(1.0, -54.5, 0); park.face(kang); kang.face(park); all([park, kang], (a) => { a.pose("hold"); a.gun(true); }); kang.gun(false); park.gun(false); },
          cam: otsBrief(park, kang, { side: -1, d: 1.78, off: 1.42, push: 0.3, f: 38, dy: 0.16 }), hand: 0.012,
          step(k, t) { kang.head(0.02, 0.08 * Math.sin(t * 1.0)); kang.arm("R", t > 1.8 && t < 3.4 ? [-1.3, 0.2, 0.35] : null); },
          say: [[0.4, "park", "아침 안개가 걷히면 동두천이 다 보여. 이 길의 끝이야.", "When the mist lifts you can see all of Dongducheon. The end of this road.", 4.5]] },
        /* 4. the pass and the sky */
        { t: 3.9, fade: "out",
          on() { show(us); all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.at(-1.4, -54.4, 0.06); park.at(0.1, -54.2, 0.02); kim.at(1.4, -54.6, -0.05); me.at(-0.4, -55.6, 0.04); kang.gun(false); kim.gun(false); },
          cam: panWide([-1.8, 1.6, -59.4, 0.2, 2.0, -50, 44], [0.4, 3.2, -58.4, 0.2, 4.2, -36, 46], { ease: "out" }), hand: 0.013,
          say: [[0.4, "me", "동두천까지 뚫었습니다. 다음은 수원입니다.", "The road to Dongducheon is open. Suwon is next.", 3.7]] }
      ];
    }
  };

  /* 2-5 수원 화성 · 팔달문의 악수: two armies come together at last */
  S[16].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const J = C.prop("jeep", -0.2, -171.6, 0.05), J2 = C.prop("jeep", 3.0, -173.0, -0.04);
      const south = many(C, 4, "rok");
      const arrival = () => south.forEach((a, i) => { a.at(1.4 + i * 0.9, -162.4 - i * 1.4, PI); a.pose("hold"); a.go(1.0 + i * 0.9, -168.6 - (i % 2) * 0.8, 1.5); });
      return [
        /* 1. the plaza below the walls: the squad by the jeeps, friends from the south walking in */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(us, J, J2, south); arrival();
            kang.at(0.4, -168.6, 0.1); kang.pose("hold"); kang.gun(false);
            park.at(-1.2, -168.9, 0.15); park.pose("hold"); park.gun(false);
            kim.at(1.4, -168.5, -0.1); kim.pose("hold"); kim.gun(false);
            me.at(-2.4, -169.4, 0.1); me.pose("hold");
          },
          cam: panWide([2.6, 5.0, -179.4, 0.4, 2.0, -166, 46], [1.6, 2.2, -175.4, 0.4, 1.7, -168, 42], { ease: "out" }), hand: 0.014,
          step(k, t) { kang.head(-0.04, 0.1 * Math.sin(t * 0.9)); },
          say: [[0.7, "hq", "남쪽 주력과 연결 확인. 포위망이 닫혔다.", "Link-up confirmed with the southern force. The ring is closed.", 4.3]] },
        /* 2. Kim points down the plaza */
        { t: 4.8,
          on() { show(us, south); kim.at(1.4, -168.5, PI + 0.15); kim.pose("hold"); kim.gun(false); kang.at(0.4, -168.6, PI - 0.2); park.at(-1.2, -168.9, PI + 0.1); me.at(-2.4, -169.4, PI); south.forEach((a, i) => { a.at(1.4 + i * 0.9, -164.4 - i * 1.2, PI); a.pose("wave"); }); },
          cam: closeUp(kim, { side: 0.36, dist: 1.85, yOff: 0.04, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t) { kim.head(-0.05, 0.25 * sm(t, 0.6, 1.4)); kim.arm("R", t > 0.7 && t < 3.4 ? [-1.5, 0.25, 0.3] : null); },
          say: [[0.4, "kim", "저기 우리 군입니다! 낙동강에서 온!", "That's our army over there! All the way from the Nakdong!", 4.6]] },
        /* 3. Park takes it in */
        { t: 4.6,
          on() { show(us, south); park.at(-1.2, -168.9, PI + 0.1); park.pose("hold"); park.gun(false); kang.at(0.4, -168.6, PI - 0.2); kim.at(1.4, -168.5, PI + 0.15); me.at(-2.4, -169.4, PI); south.forEach((a, i) => { a.at(1.4 + i * 0.9, -164.4 - i * 1.2, PI); a.pose("cheer"); }); },
          cam: closeUp(park, { side: -0.32, dist: 1.85, yOff: 0.04, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t) { park.head(0.04, -0.15 + 0.2 * sm(t, 1.0, 1.8)); park.arm("R", t > 1.8 && t < 3.4 ? [-1.35, 0.25, 0.35] : null); },
          say: [[0.4, "park", "부산에서 같이 버티던 얼굴들이네.", "Faces from the Busan line.", 4.5]] },
        /* 4. Kang and a man from the south meet, and the street tilts up */
        { t: 3.9, fade: "out",
          on() { show(us, south.slice(0, 2)); kang.at(0.0, -168.6, PI - 0.05); kang.pose("salute"); kang.gun(false); south[0].at(0.9, -169.3, 0.05); south[0].pose("salute"); south[0].gun(false); park.at(-1.8, -169.2, PI + 0.1); park.pose("hold"); kim.at(1.8, -168.9, PI - 0.1); kim.pose("hold"); me.at(-2.8, -169.6, PI); me.pose("hold"); },
          cam: panWide([1.4, 1.55, -173.8, 0.4, 1.6, -168.8, 44], [0.2, 2.9, -173.2, 0.2, 3.4, -162, 46], { ease: "out" }), hand: 0.013,
          say: [[0.4, "me", "수원에서 만났습니다. 이제 북으로 갑니다.", "We've linked up at Suwon. Now we go north.", 3.7]] }
      ];
    }
  };

  /* 2-6 철원 평야 · 철책 뒤의 들: sunrise over the wire, the north quiet on the other side */
  S[22].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const wire = C.prop("fence", 0, 0, 0, -5.6, -238, -5.6, -212);
      return [
        /* 1. the file on the plain, the wire to their left, the sun coming up ahead */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(us, wire);
            kang.at(-2.2, -225.2, 0.06); kang.pose("hold"); kang.gun(false);
            park.at(-3.2, -226.2, 0.02); park.pose("hold"); park.gun(false);
            kim.at(-1.2, -226.6, -0.05); kim.pose("hold"); kim.gun(false);
            me.at(-2.4, -227.2, 0.04); me.pose("hold");
          },
          cam: panWide([-6.8, 4.4, -232.6, -2, 1.8, -214, 46], [-4.2, 2.0, -229.8, -1.6, 1.7, -216, 42], { ease: "out" }), hand: 0.014,
          step(k, t) { kang.head(-0.04, 0.1 * Math.sin(t * 0.9)); },
          say: [[0.6, "kang", "좋다. 다음은 판문점이다.", "Good. Next is Panmunjom.", 4.2]] },
        /* 2. Kim looks past the wire: from here on, not one step back */
        { t: 4.8,
          on() { show(us, wire); kim.at(-1.2, -226.6, PI - 0.2); kim.pose("hold"); kim.gun(false); kang.at(-2.2, -225.2, 0.06); park.at(-3.2, -226.2, 0.02); me.at(-2.4, -227.2, 0.04); },
          cam: closeUp(kim, { side: 0.34, dist: 1.85, yOff: 0.04, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t) { kim.head(-0.12 * sm(t, 0.4, 1.2), 0.2 * sm(t, 1.2, 1.9)); kim.arm("R", t > 1.6 && t < 3.6 ? [-1.35, 0.15, 0.4] : null); },
          say: [[0.4, "kim", "철책 너머가 북입니다… 여기서부터는 한 발짝도 안 물러납니다.", "Past that wire is the north… from here on we don't give back a single step.", 4.6]] },
        /* 3. over Park's shoulder to Kang */
        { t: 4.6,
          on() { show(us, wire); park.at(-2.4, -225.4, 0); kang.at(-1.2, -225.6, 0); kim.at(-0.2, -226.2, 0.1); me.at(-3.2, -227.0, 0.1); park.face(kang); kang.face(park); all(us, (a) => { a.pose("hold"); a.gun(true); }); kang.gun(false); park.gun(false); },
          cam: otsBrief(park, kang, { side: 1, d: 1.78, off: 1.42, push: 0.3, f: 38, dy: 0.16 }), hand: 0.012,
          step(k, t) { kang.head(0.02, 0.08 * Math.sin(t * 1.0)); kang.arm("R", t > 1.6 && t < 3.2 ? [-1.3, 0.3, 0.4] : null); },
          say: [[0.4, "park", "평야가 넓어 하늘까지 다 보인다. 해가 뜨니 좋네.", "The plain's so wide you see the whole sky. Good to see the sun come up.", 4.5]] },
        /* 4. the plain behind the wire and the sunrise */
        { t: 3.9, fade: "out",
          on() { show(us, wire); all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.at(-2.2, -225.2, 0.06); park.at(-3.2, -226.2, 0.02); kim.at(-1.2, -226.6, -0.05); me.at(-2.4, -227.2, 0.04); kang.gun(false); kim.gun(false); },
          cam: panWide([-3.2, 1.6, -230.4, -1.4, 2.0, -220, 44], [-1.6, 3.2, -229.4, -1.2, 4.2, -208, 46], { ease: "out" }), hand: 0.013,
          say: [[0.4, "me", "철원 평야를 넘었습니다. 다음은 판문점입니다.", "We're across the Cheorwon plain. Panmunjom is next.", 3.7]] }
      ];
    }
  };

  /* 3-1 DMZ · 판문점 · 철책 너머: one lane through the mines, across the line */
  S[2].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const wire = C.prop("fence", 0, 0, 0, -4.4, -52, -4.4, -34);
      const tape = [C.own(lie(C.card(0.12, 22, 0xf4f0e0), -0.95, 0.36, -44)), C.own(lie(C.card(0.12, 22, 0xf4f0e0), 0.95, 0.36, -44))];
      const mine = [C.board("지뢰", "MINES", "MINES · 지뢰", "#a8281c", 0.95, 0.6, 2.7, 0.95, -47.4, -2.7), C.board("지뢰", "MINES", "MINES · 지뢰", "#a8281c", 0.95, 0.6, -2.6, 0.95, -43.4, 2.8)];
      const set = [wire].concat(tape, mine);
      return [
        /* 1. the lane through the mines at first light: across, really across
           (v192) line-up facing the lens — me at the far left, nobody in front of Park */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(set, us);
            me.at(-0.74, -45.4, PI); me.pose("hold");
            kang.at(-0.26, -44.9, PI); kang.pose("hold"); kang.gun(false);
            park.at(0.28, -44.5, PI + 0.06); park.pose("hold"); park.gun(false);
            kim.at(0.76, -45.0, PI); kim.pose("hold"); kim.gun(false);
          },
          cam: panWide([1.6, 2.7, -50.8, 0.0, 1.65, -44.6, 46], [0.6, 1.8, -48.3, 0.0, 1.55, -44.4, 42], { ease: "out" }), hand: 0.014,
          step(k, t) { park.head(0.04, -0.3 + 0.35 * sm(t, 1.4, 2.2)); },
          say: [[0.7, "park", "넘었다. 진짜로 넘었어.", "We're across. We really crossed it.", 4.3]] },
        /* 2. Kim picks his way, arms out, eyes on his boots (v192: Kim alone in the lane —
           the rest of the squad stays out of the close-up so his face reads clean) */
        { t: 4.8,
          on() { show(set, kim); kim.at(0.2, -45.4, PI + 0.08); kim.pose("hold"); kim.gun(false); kim.arm("L", [-0.9, -0.45, 0.65]); kim.arm("R", [-0.9, 0.45, 0.65]); },
          cam: closeUp(kim, { side: 0.34, dist: 1.9, yOff: 0.1, push: 0.2, f: 34 }), hand: 0.012,
          step(k, t) { kim.head(0.42, 0.15 * Math.sin(t * 1.6)); kim.tremble = 0.3 * Math.max(0, 1 - t / 2.4); kim.arm("L", [-0.9 + 0.1 * Math.sin(t * 5), -0.45, 0.65]); kim.arm("R", [-0.9 - 0.1 * Math.sin(t * 5), 0.45, 0.65]); },
          say: [[0.4, "kim", "발밑 조심… 공병이 낸 길만 밟겠습니다.", "Watching my step… only the engineers' lane.", 4.6]] },
        /* 3. over Kim's shoulder to Kang (v192: Park and me are out of the lens) */
        { t: 4.8,
          on() { show(set, kim, kang); kim.at(0.25, -46.3, 0); kang.at(0.25, -44.3, 0); kim.face(kang); kang.face(kim); all([kim, kang], (a) => { a.pose("hold"); a.gun(true); }); kang.gun(false); kim.gun(false); },
          cam: otsBrief(kim, kang, { side: -1, d: 1.78, off: 1.42, push: 0.3, f: 38, dy: 0.16 }), hand: 0.012,
          step(k, t) { kang.head(0.02, 0.08 * Math.sin(t * 1.0)); kang.arm("R", t > 1.6 && t < 3.4 ? [-1.35, 0.2, 0.35] : null); },
          say: [[0.4, "kang", "판문점 확보. 다음은 평화의 집이다.", "Panmunjom is ours. The Peace House next.", 4.6]] },
        /* 4. the lane runs on toward the JSA buildings */
        { t: 3.9, fade: "out",
          on() { show(set, us); all(us, (a, i) => { a.at([-0.1, 0.35, 0.8, 0.1][i], -45.4 - (i % 2) * 1.1, PI); a.pose("hold"); a.aim = 0; a.gun(true); }); kang.gun(false); },
          cam: panWide([0.6, 1.7, -50.4, 0.1, 1.8, -39, 44], [0.2, 3.0, -49.4, 0.1, 2.6, -30, 46], { ease: "out" }), hand: 0.013,
          say: [[0.4, "me", "남방한계선을 넘었습니다. 판문점입니다.", "We've crossed the southern boundary. This is Panmunjom.", 3.7]] }
      ];
    }
  };

  /* 3-2 평화의 집 · 이름값: the grounds are quiet, and the name is its own again */
  S[3].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const crates = [C.own(C.crate(1.9, -44.6, 0.3)), C.own(C.crate(1.9, -44.6, 0.1, 0.56)), C.own(C.crate(-2.6, -45.4, -0.2))];
      const flag = C.prop("flag", 3.4, -43.2, 0, "kr", 2.0, 1.4); flag.position.y = 2.1;
      return [
        /* 1. the Peace House grounds from behind the squad: nobody shooting any more */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(us, crates, flag);
            kang.at(-0.8, -44.6, 0.2); kang.pose("hold"); kang.gun(false);
            park.at(0.6, -44.8, 0.15); park.pose("hold"); park.gun(false);
            kim.at(1.8, -45.2, -0.15); kim.pose("hold"); kim.gun(false);
            me.at(-2.0, -46.0, 0.1); me.pose("hold");
          },
          cam: panWide([-4.6, 4.4, -52.4, 0.4, 1.8, -42, 46], [-1.8, 2.0, -49.4, 0.4, 1.7, -43, 42], { ease: "out" }), hand: 0.014,
          step(k, t) { flag.rotation.y = 0.25 * Math.sin(t * 0.8); },
          say: [[0.7, "hq", "개성 방면으로 진격하라.", "Advance on Kaesong.", 4.3]] },
        /* 2. Kim by the crates: the Peace House again */
        { t: 4.6,
          on() { show(us, crates, flag); kim.at(1.4, -44.8, PI - 0.1); kim.pose("hold"); kim.gun(false); kang.at(-0.8, -44.6, 0.2); park.at(0.6, -44.8, 0.15); me.at(-2.0, -46.0, 0.1); },
          cam: closeUp(kim, { side: 0.34, dist: 1.85, yOff: 0.05, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t) { kim.head(0.06, 0.15 * Math.sin(t * 0.9)); },
          say: [[0.4, "kim", "이제 다시 평화의 집입니다.", "It's the Peace House again now.", 4.5]] },
        /* 3. over Park's shoulder to Kang */
        { t: 4.8,
          on() { show(us, crates, flag); park.at(0.6, -44.8, 0); kang.at(-0.6, -44.7, 0); kim.at(1.4, -44.8, PI - 0.1); me.at(-2.0, -46.0, 0.1); park.face(kang); kang.face(park); all(us, (a) => { a.pose("hold"); a.gun(true); }); kang.gun(false); park.gun(false); },
          cam: otsBrief(park, kang, { side: 1, d: 1.78, off: 1.42, push: 0.3, f: 38, dy: 0.16 }), hand: 0.012,
          step(k, t) { kang.head(0.02, 0.08 * Math.sin(t * 1.0)); kang.arm("R", t > 1.8 && t < 3.6 ? [-1.35, 0.2, 0.35] : null); },
          say: [[0.4, "kang", "언젠가 여기서 다시 악수하는 날이 오겠지.", "One day there'll be handshakes here again.", 4.6]] },
        /* 4. the footbridge and the flag, tilting up */
        { t: 3.9, fade: "out",
          on() { show(us, crates, flag); all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.at(-0.8, -44.6, 0.2); park.at(0.6, -44.8, 0.15); kim.at(1.8, -45.2, -0.15); me.at(-2.0, -46.0, 0.1); kang.gun(false); kim.gun(false); },
          cam: panWide([0.4, 1.6, -49.4, 0.2, 1.8, -44, 44], [0.8, 3.0, -48.6, 1.6, 2.8, -36, 46], { ease: "out" }), hand: 0.013,
          say: [[0.4, "me", "이름값을 되찾았습니다. 다음은 개성입니다.", "It has its name back. Kaesong is next.", 3.7]] }
      ];
    }
  };

  /* 3-3 개성공단 · 정문: the gate is open and the workers come out */
  S[13].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const worker = C.man("civ", 0, 0, 0, { skin: "civ3" }), work = many(C, 3, "civ", { skin: "civ3" });
      const crates = [C.own(C.crate(-4.6, -55.4, 0.3)), C.own(C.crate(-4.7, -55.4, 0.0, 0.56))];
      return [
        /* 1. the factory avenue: the squad in the street, workers gathering behind them */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(us, crates, work); work.forEach((a, i) => { a.at(1.2 + i * 0.9, -55.0 - (i % 2) * 0.8, 0.2); a.pose("free"); });
            kang.at(0.0, -58.6, PI); kang.pose("hold"); kang.gun(false);
            park.at(-1.4, -58.9, PI + 0.15); park.pose("hold"); park.gun(false);
            kim.at(1.2, -58.4, PI - 0.1); kim.pose("hold"); kim.gun(false);
            me.at(2.4, -59.2, PI); me.pose("hold");
          },
          cam: panWide([1.6, 4.2, -67.4, 0.2, 1.8, -54, 46], [0.8, 2.0, -64.2, 0.2, 1.7, -56, 42], { ease: "out" }), hand: 0.014,
          step(k, t) { kang.head(-0.04, 0.1 * Math.sin(t * 0.9)); },
          say: [[0.7, "kang", "평양으로 간다. 문은 열렸다.", "On to Pyongyang. The door's open.", 4.2]] },
        /* 2. Park looks down the factory row: mostly intact */
        { t: 4.6,
          on() { show(us, crates); park.at(-1.4, -58.9, PI + 0.15); park.pose("hold"); park.gun(false); kang.at(0.0, -58.6, PI); kim.at(1.2, -58.4, PI - 0.1); me.at(2.4, -59.2, PI); },
          cam: closeUp(park, { side: 0.34, dist: 1.85, yOff: 0.04, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t) { park.head(0.04, 0.2 * sm(t, 0.6, 1.4)); },
          say: [[0.4, "park", "공장은 거의 멀쩡하다. 다행이야.", "Factories are mostly intact. Good.", 4.5]] },
        /* 3. a worker faces Kim: the southerners have come back */
        { t: 5.0,
          on() { show(kim, worker, crates); worker.at(2.4, -56.6, PI + 0.2); worker.pose("free"); kim.at(1.8, -58.0, 0); kim.pose("hold"); kim.gun(false); worker.face(kim); kim.face(worker); },
          cam: otsBrief(kim, worker, { side: 1, d: 1.78, off: 1.4, push: 0.3, f: 38, dy: 0.16 }), hand: 0.012,
          step(k, t) { worker.head(0.06, 0.12 * Math.sin(t * 1.1)); worker.arm("R", t > 1.4 && t < 3.4 ? [-1.25, 0.2, 0.35] : null); },
          say: [[0.4, "civ", "…남쪽 사람들이 다시 왔네요.", "…The southerners have come back.", 4.8]] },
        /* 4. the factory row and the sky */
        { t: 3.9, fade: "out",
          on() { show(us, work); all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.at(0.0, -58.6, PI); park.at(-1.4, -58.9, PI + 0.15); kim.at(1.2, -58.4, PI - 0.1); me.at(2.4, -59.2, PI); kang.gun(false); kim.gun(false); work.forEach((a, i) => { a.at(1.2 + i * 0.9, -55.0 - (i % 2) * 0.8, 0.2); a.pose("wave"); }); },
          cam: panWide([0.6, 1.6, -62.6, 0.2, 2.0, -55, 44], [0.4, 3.2, -61.6, 0.2, 4.2, -46, 46], { ease: "out" }), hand: 0.013,
          say: [[0.4, "me", "공장 문을 열었습니다. 평양으로 갑니다.", "The factory gates are open. We move on Pyongyang.", 3.7]] }
      ];
    }
  };

  /* 3-4 남포 서해갑문 · 갑문 개방: the lock gates open and the West Sea runs again */
  S[20].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const jeep = [C.prop("jeep", 3.8, -53.8, 0.1), C.prop("jeep", -4.2, -55.6, 0.05)];
      return [
        /* 1. up at the sea-lock from the dike road */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(us, jeep[0], jeep[1]);
            kang.at(0.6, -51.6, 0.2); kang.pose("hold"); kang.gun(false);
            park.at(1.8, -51.8, 0.15); park.pose("hold"); park.gun(false);
            kim.at(-0.6, -51.9, -0.1); kim.pose("hold"); kim.gun(false);
            me.at(2.6, -52.4, 0.1); me.pose("hold");
          },
          cam: panWide([-3.6, 2.0, -57.6, 1.4, 5.4, -36, 48], [-1.4, 1.8, -55.4, 1.0, 6.2, -36, 46], { ease: "out" }), hand: 0.014,
          step(k, t) { kang.head(0.02, 0.1 * Math.sin(t * 0.9)); },
          say: [[0.7, "hq", "남포 확보. 평양 진입 준비하라.", "Nampo secured. Prepare to enter Pyongyang.", 4.3]] },
        /* 2. Kim at the railing with the sea wind on his face */
        { t: 4.8,
          on() { show(us, jeep[0], jeep[1]); kim.at(-0.6, -51.9, PI - 0.15); kim.pose("hold"); kim.gun(false); kang.at(0.6, -51.6, 0.2); park.at(1.8, -51.8, 0.15); me.at(2.6, -52.4, 0.1); },
          cam: closeUp(kim, { side: 0.34, dist: 1.85, yOff: 0.06, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t) { kim.head(-0.12 * sm(t, 0.4, 1.2), 0.12 * Math.sin(t * 1.0)); kim.tremble = 0.15; },
          say: [[0.4, "kim", "수문이 열렸습니다. 서해 물이 다시 흐릅니다.", "The gates are open. The West Sea is running again.", 4.6]] },
        /* 3. over Park's shoulder to Kang */
        { t: 4.6,
          on() { show(us, jeep[0], jeep[1]); park.at(1.6, -51.8, 0); kang.at(0.4, -51.8, 0); kim.at(-0.6, -51.9, PI - 0.15); me.at(2.6, -52.4, 0.1); park.face(kang); kang.face(park); all(us, (a) => { a.pose("hold"); a.gun(true); }); kang.gun(false); park.gun(false); },
          cam: otsBrief(park, kang, { side: 1, d: 1.78, off: 1.42, push: 0.3, f: 38, dy: 0.16 }), hand: 0.012,
          step(k, t) { kang.head(0.02, 0.08 * Math.sin(t * 1.0)); kang.arm("R", t > 1.4 && t < 3.2 ? [-1.35, 0.2, 0.35] : null); },
          say: [[0.4, "kang", "이제 평양만 남았다. 서쪽 길이 열렸다.", "Only Pyongyang left. The western road is open.", 4.5]] },
        /* 4. the gate and the sky */
        { t: 3.9, fade: "out",
          on() { show(us, jeep[0], jeep[1]); all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.at(0.6, -51.6, 0.2); park.at(1.8, -51.8, 0.15); kim.at(-0.6, -51.9, -0.1); me.at(2.6, -52.4, 0.1); kang.gun(false); kim.gun(false); },
          cam: panWide([0.8, 1.7, -55.4, 0.4, 4.6, -36, 46], [0.4, 3.0, -54.6, 0.4, 6.4, -34, 46], { ease: "out" }), hand: 0.013,
          say: [[0.4, "me", "남포 서해갑문을 넘었습니다. 평양으로 갑니다.", "We're past the Nampo sea lock. On to Pyongyang.", 3.7]] }
      ];
    }
  };

  /* 3-5 평양 진입 · 눈 내린 광장: the square is ours, but Cha has gone */
  S[4].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const tank = C.tank(3.4, -13.5, PI), bags = [-3.8, -0.6, 2.6].map((x) => C.own(C.bags(x, -21.6, 2.8, 3)));
      const snow = (dt, v) => { if (Math.random() < dt * v) C.smoke(-4 + Math.random() * 10, 3.0 + Math.random() * 2.6, -25 + Math.random() * 11, 0.07, 0xeef3f8, -0.9); };
      return [
        /* 1. the square in the falling snow, the abandoned tank ahead */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(us, bags, tank);
            kang.at(0.2, -19.6, PI - 0.1); kang.pose("hold"); kang.gun(false);
            park.at(1.4, -19.8, PI + 0.15); park.pose("hold"); park.gun(false);
            kim.at(-1.2, -19.9, PI); kim.pose("hold"); kim.gun(false);
            me.at(2.4, -20.4, PI - 0.05); me.pose("hold");
          },
          cam: panWide([-3.4, 3.4, -27.6, 0.8, 1.9, -16, 46], [-1.2, 2.0, -24.6, 0.8, 1.8, -17, 42], { ease: "out" }), hand: 0.014,
          step(k, t, dt) { snow(dt, 26); kang.head(0.02, 0.1 * Math.sin(t * 0.9)); },
          say: [[0.8, "hq", "평양 광장 확보. 그러나 차 대좌는 탈출했다.", "The square is ours. But Colonel Cha got out.", 4.3]] },
        /* 2. Park blows into his hands: said he'd wait, then ran (v192: me stays out of the lens) */
        { t: 4.6,
          on() { show(kang, park, kim, bags, tank); park.at(1.4, -19.8, PI + 0.15); park.pose("hold"); park.gun(false); kang.at(-0.7, -19.7, PI - 0.1); kim.at(-1.4, -19.9, PI); },
          cam: closeUp(park, { side: -0.34, dist: 1.85, yOff: 0.04, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t, dt) { snow(dt, 26); park.head(0.08, 0.22 * sm(t, 0.6, 1.4)); park.arm("R", t > 0.8 && t < 2.6 ? [-1.3, 0.4, 0.3] : null); },
          say: [[0.4, "park", "기다린다더니 도망치냐.", "Said he'd wait. Then ran.", 4.5]] },
        /* 3. over Kim's shoulder to Kang */
        { t: 4.8,
          on() { show(us, bags, tank); kim.at(0.2, -20.2, 0); kang.at(-0.6, -19.4, 0); kim.face(kang); kang.face(kim); park.at(1.6, -20.0, 0.1); me.at(2.6, -20.6, 0.1); all(us, (a) => { a.pose("hold"); a.gun(true); }); kang.gun(false); kim.gun(false); },
          cam: otsBrief(kim, kang, { side: -1, d: 1.78, off: 1.42, push: 0.3, f: 38, dy: 0.16 }), hand: 0.012,
          step(k, t, dt) { snow(dt, 26); kang.head(0.02, 0.08 * Math.sin(t * 1.0)); kang.arm("R", t > 1.8 && t < 3.6 ? [-1.35, 0.2, 0.35] : null); },
          say: [[0.4, "kang", "동해안 철길이다. 놓치지 않는다.", "He's on the east-coast line. We don't lose him.", 4.6]] },
        /* 4. the snow-covered square and the tank, tilting up to the snow sky */
        { t: 3.9, fade: "out",
          on() { show(us, bags, tank); all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.at(0.2, -19.6, PI - 0.1); park.at(1.4, -19.8, PI + 0.15); kim.at(-1.2, -19.9, PI); me.at(2.4, -20.4, PI - 0.05); kang.gun(false); kim.gun(false); },
          cam: panWide([0.8, 1.7, -23.4, 1.0, 2.2, -16, 44], [0.2, 3.2, -22.6, 1.4, 4.6, -10, 46], { ease: "out" }), hand: 0.013,
          step(k, t, dt) { snow(dt, 30); },
          say: [[0.4, "me", "광장은 우리 것입니다. 차 대좌를 쫓겠습니다.", "The square is ours. We go after Colonel Cha.", 3.7]] }
      ];
    }
  };

  /* 3-6 흥남 · 흥남 부두: the refugees board and the squad is the last to leave */
  S[15].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const train = C.train(["loco", "box", "box"], "rok", 6.8, -58.4, 0), stn = C.board("흥남역", "HEUNGNAM STN", "흥남역 · 흥남항", "#8a2a2a", 4.2, 1.25, -3.8, 3.0, -61.4, PI - 0.12);
      const folk = many(C, 6, "civ"), civ2 = C.man("civ2", 0, 0, 0, { skin: "civ3" });
      const board = () => folk.forEach((a, i) => { a.at(2.2 + (i % 3) * 0.8, -52.6 - ((i / 3) | 0) * 1.4, 0.2); a.pose("free"); a.go(1.4 + (i % 3) * 0.8, -69, 1.35); });
      return [
        /* 1. the station square: the train is in, the refugees are heading for the docks */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(us, train, stn); board();
            kang.at(0.6, -59.4, PI - 0.1); kang.pose("hold"); kang.gun(false);
            park.at(-0.8, -59.8, PI + 0.15); park.pose("hold"); park.gun(false);
            kim.at(1.8, -59.6, PI); kim.pose("hold"); kim.gun(false);
            me.at(2.8, -60.2, PI - 0.05); me.pose("hold");
          },
          cam: panWide([-2.6, 4.2, -68.6, 0.6, 1.9, -58, 46], [-0.8, 2.0, -65.4, 0.5, 1.7, -58, 42], { ease: "out" }), hand: 0.014,
          step(k, t) { kang.head(0.02, 0.1 * Math.sin(t * 0.9)); },
          say: [[0.7, "kang", "마지막이다. 압록강으로.", "One last push. To the Yalu.", 4.2]] },
        /* 2. a woman from the docks stops to thank them (v192: only the woman and the station are shown — Park knelt right at the close-up lens and blocked her) */
        { t: 4.8,
          on() { show(civ2, train, stn); civ2.at(-0.2, -58.4, PI + 0.25); civ2.pose("free"); civ2.arm("L", [-1.2, 0, 0.3]); civ2.arm("R", [-1.2, 0, 0.3]); },
          cam: closeUp(civ2, { side: 0.3, dist: 1.85, yOff: 0.04, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t) { civ2.head(0.16, 0.12 * Math.sin(t * 1.1)); civ2.low = 0.25 * sm(t, 1.4, 2.4); },
          say: [[0.4, "civ2", "고맙습니다… 이 은혜 잊지 않겠습니다.", "Thank you… we will never forget this.", 4.6]] },
        /* 3. Kim watches them go: this time we got them out */
        { t: 4.6,
          on() { show(us, train, stn); board(); kim.at(1.8, -59.6, 0.15); kim.pose("hold"); kim.gun(false); kang.at(0.6, -59.4, PI - 0.1); park.at(-0.8, -59.8, PI + 0.15); me.at(2.8, -60.2, PI - 0.05); },
          cam: closeUp(kim, { side: 0.34, dist: 1.85, yOff: 0.05, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t) { kim.head(-0.06, 0.18 * sm(t, 0.6, 1.5)); },
          say: [[0.4, "kim", "이번엔 우리가 지켰습니다. 서울 때와는 반대입니다.", "This time we were the ones who got them out. The other way round from Seoul.", 4.5]] },
        /* 4. the station and the road to the docks, tilting up */
        { t: 3.9, fade: "out",
          on() { show(us, train, stn); all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.at(0.6, -59.4, PI - 0.1); park.at(-0.8, -59.8, PI + 0.15); kim.at(1.8, -59.6, PI); me.at(2.8, -60.2, PI - 0.05); kang.gun(false); kim.gun(false); board(); },
          cam: panWide([0.4, 1.7, -64.6, 0.6, 2.0, -57, 44], [0.2, 3.2, -63.6, 0.6, 4.2, -48, 46], { ease: "out" }), hand: 0.013,
          say: [[0.4, "me", "흥남 부두를 지켰습니다. 다음은 원산입니다.", "We held the Heungnam docks. Wonsan is next.", 3.7]] }
      ];
    }
  };

  /* 3-7 원산 · 해송 숲: the canopies come down on the sand and the morning wind comes in */
  S[19].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const can = [C.prop("chute"), C.prop("chute"), C.prop("chute")];
      const laid = () => can.forEach((g, i) => { g.position.set([3.8, -3.6, 0.4][i], 0.52, [-57.6, -59.2, -61.2][i]); g.rotation.set(-1.32, [0.6, 2.2, 1.1][i], 0); });
      return [
        /* 1. the beach in the morning: folded canopies, the squad by the water line */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(us, can[0], can[1], can[2]); laid();
            kang.at(-0.6, -57.8, 0.1); kang.pose("hold"); kang.gun(false);
            park.at(0.6, -58.0, -0.1); park.pose("hold"); park.gun(false);
            kim.at(1.8, -57.6, 0.05); kim.pose("hold"); kim.gun(false);
            me.at(-2.0, -58.4, 0.1); me.pose("hold");
          },
          cam: panWide([1.2, 3.8, -51.4, 0.2, 1.7, -66, 46], [0.4, 2.0, -53.4, 0.2, 1.7, -62, 42], { ease: "out" }), hand: 0.014,
          step(k, t) { can.forEach((g, i) => { g.rotation.z = 0.05 * Math.sin(t * 1.2 + i); }); },
          say: [[0.7, "kang", "항구는 넘어갔다. 다음은 북쪽 길이다.", "The harbour is ours. Next is the northern road.", 4.2]] },
        /* 2. Kim looks at the folded canopies: it feels like yesterday */
        { t: 4.8,
          on() { show(us, can[0], can[1], can[2]); laid(); kim.at(1.8, -57.6, -0.2); kim.pose("hold"); kim.gun(false); kang.at(-0.6, -57.8, 0.1); park.at(0.6, -58.0, -0.1); me.at(-2.0, -58.4, 0.1); },
          cam: closeUp(kim, { side: 0.34, dist: 1.85, yOff: 0.05, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t) { kim.head(0.2 * sm(t, 0.4, 1.2) - 0.12 * sm(t, 2.6, 3.4), 0.15 * Math.sin(t * 0.9)); },
          say: [[0.4, "kim", "하늘에서 내려온 게 엊그제 같은데… 벌써 아침입니다.", "Feels like yesterday we dropped from the sky… and it's already morning.", 4.6]] },
        /* 3. over Park's shoulder to Kang (v192: the pair stands apart and only the two are shown — Kang's face is clear) */
        { t: 4.6,
          on() { show(park, kang, can[0], can[1], can[2]); laid(); park.at(0.3, -57.9, 0); kang.at(2.0, -57.6, 0); park.face(kang); kang.face(park); all([park, kang], (a) => { a.pose("hold"); a.gun(true); }); kang.gun(false); park.gun(false); },
          cam: otsBrief(park, kang, { side: 1, d: 1.78, off: 1.42, push: 0.3, f: 38, dy: 0.16 }), hand: 0.012,
          step(k, t) { kang.head(0.02, 0.08 * Math.sin(t * 1.0)); },
          say: [[0.4, "park", "낙하산 줄에 손이 아직 얼얼하네. 그래도 해변을 다 잡았다.", "My hands are still raw from the shroud lines. But the beach is ours.", 4.5]] },
        /* 4. the beach, the canopies and the sea wind */
        { t: 3.9, fade: "out",
          on() { show(us, can[0], can[1], can[2]); laid(); all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.at(-0.6, -57.8, 0.1); park.at(0.6, -58.0, -0.1); kim.at(1.8, -57.6, 0.05); me.at(-2.0, -58.4, 0.1); kang.gun(false); kim.gun(false); },
          cam: panWide([0.4, 1.7, -53.6, 0.2, 1.9, -62, 44], [0.0, 3.0, -54.4, 0.2, 3.6, -72, 46], { ease: "out" }), hand: 0.013,
          say: [[0.4, "me", "원산 해변과 항구를 확보했습니다. 다음은 신의주입니다.", "The Wonsan beach and harbour are secured. Sinuiju is next.", 3.7]] }
      ];
    }
  };

  /* 3-8 신의주 · 국경의 아침: the mist lifts off the bridge and the Paektu ridge shows across the river */
  S[23].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const crates = [C.own(C.crate(-4.6, -52.6, 0.2)), C.own(C.crate(-4.7, -52.6, 0.0, 0.56)), C.own(C.crate(-5.6, -52.2, -0.3))];
      const mist = (dt) => { if (Math.random() < dt * 4) C.smoke(-6 + Math.random() * 12, 1.2 + Math.random() * 1.2, -46 + Math.random() * 8, 2.2, 0xdfe4e8, 0.35); };
      return [
        /* 1. the border street at dawn: the mist on the river, the last road north */
        { t: 4.4, fade: "in", card: 1.8,
          on() {
            show(us, crates);
            kang.at(-0.6, -51.8, PI); kang.pose("hold"); kang.gun(false);
            park.at(0.6, -52.0, PI + 0.15); park.pose("hold"); park.gun(false);
            kim.at(1.8, -51.6, PI - 0.1); kim.pose("hold"); kim.gun(false);
            me.at(2.8, -52.4, PI); me.pose("hold");
          },
          cam: panWide([-3.4, 3.6, -57.6, 0.4, 2.0, -40, 46], [-1.2, 2.0, -55.4, 0.4, 1.8, -44, 42], { ease: "out" }), hand: 0.014,
          step(k, t, dt) { mist(dt); kang.head(-0.04, 0.1 * Math.sin(t * 0.9)); },
          say: [[0.7, "hq", "신의주 확보. 마지막 목표는 백두산 천지다.", "Sinuiju secured. The last objective is Cheonji on Paektu.", 4.3]] },
        /* 2. Kang: the mist has lifted, and there is the ridge */
        { t: 4.6,
          on() { show(us, crates); kang.at(-0.6, -51.8, PI); kang.pose("hold"); kang.gun(false); park.at(0.6, -52.0, PI + 0.15); kim.at(1.8, -51.6, PI - 0.1); me.at(2.8, -52.4, PI); },
          cam: closeUp(kang, { side: -0.34, dist: 1.85, yOff: 0.04, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t, dt) { mist(dt); kang.head(0.02, 0.16 * sm(t, 0.6, 1.5)); kang.arm("R", t > 1.2 && t < 3.4 ? [-1.4, 0.25, 0.35] : null); },
          say: [[0.4, "kang", "안개가 걷혔다. 강 건너 백두산 능선이다.", "The mist has lifted. Across the river — the Paektu ridge.", 4.5]] },
        /* 3. Kim looking at the far mountain */
        { t: 4.6,
          on() { show(us, crates); kim.at(1.8, -51.6, PI - 0.1); kim.pose("hold"); kim.gun(false); kang.at(-0.6, -51.8, PI); park.at(0.6, -52.0, PI + 0.15); me.at(2.8, -52.4, PI); },
          cam: closeUp(kim, { side: 0.34, dist: 1.85, yOff: 0.05, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t, dt) { mist(dt); kim.head(-0.14 * sm(t, 0.6, 1.6), 0.1 * Math.sin(t * 1.0)); kim.arm("L", t > 1.4 && t < 3.2 ? [-1.35, -0.2, 0.35] : null); },
          say: [[0.4, "kim", "저 산 넘으면 끝입니다… 마지막까지 가겠습니다.", "Over that mountain is the end… I'll go all the way.", 4.5]] },
        /* 4. the border street and the sky over the river */
        { t: 3.9, fade: "out",
          on() { show(us, crates); all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.at(-0.6, -51.8, PI); park.at(0.6, -52.0, PI + 0.15); kim.at(1.8, -51.6, PI - 0.1); me.at(2.8, -52.4, PI); kang.gun(false); kim.gun(false); },
          cam: panWide([0.2, 1.7, -56.6, 0.4, 2.2, -46, 44], [0.0, 3.2, -55.8, 0.4, 4.6, -34, 46], { ease: "out" }), hand: 0.013,
          step(k, t, dt) { mist(dt); },
          say: [[0.4, "me", "신의주를 넘었습니다. 마지막 목표는 백두산입니다.", "We're through Sinuiju. The last objective is Paektu.", 3.7]] }
      ];
    }
  };

  /* 에필로그 24 · 오프닝: the first spring, the street in blossom, a homeward train */
  S[24] = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const train = C.train(["loco", "box", "box"], "rok", 0.9, 52, 0), track = C.track(0.9, 40, 36, 0);
      const civ = C.man("civ", 0, 0, 0, { skin: "civ2" });
      const petal = (dt, v) => { if (Math.random() < dt * v) C.smoke(-4 + Math.random() * 11, 1.2 + Math.random() * 4.2, 10 + Math.random() * 10, 0.04 + Math.random() * 0.05, [0xf6c0d6, 0xfad2e2, 0xefa6c4][(Math.random() * 3) | 0], -0.7); };
      const snap = snapShake(civ, { side: 0.3, dist: 3.3, f: 40, amp: 0.1, hitT: 0.9 });
      return [
        /* 1. low over the blossom street: the welcome banner, the train standing at the station */
        { t: 5.2, fade: "in", card: 3.3,
          on() { show(train, track); },
          cam: panWide([0.9, 1.5, -8.5, 0.0, 3.0, 13, 46], [0.3, 2.05, -3.5, 0.0, 4.0, 18, 46], { ease: "smooth" }), hand: 0.012,
          step(k, t, dt) { petal(dt, 14); },
          say: [[0.4, "narr", "전쟁이 끝나고 맞은 첫 봄. 서울역에서 귀향 열차가 떠나는 날이다.", "The first spring after the war. The homeward trains leave Seoul Station today.", 5.15]] },
        /* 2. Private Kim, and Sergeant Park's arithmetic about the rice balls */
        { t: 4.6,
          on() {
            show(us, train);
            all(us, (a) => { a.pose("hold"); });
            kim.at(0.55, 13.0, PI - 0.1); kim.gun(false);
            kang.at(-1.35, 13.7, PI + 0.15);
            park.at(2.15, 13.35, PI - 0.2);
            me.at(2.95, 14.5, PI - 0.08);
          },
          cam: closeUp(kim, { side: 0.3, dist: 1.75, yOff: 0.04, push: 0.2, f: 34 }), hand: 0.01,
          step(k, t, dt) { petal(dt, 12); kim.head(0.06 + 0.05 * Math.sin(t * 2.6), 0.16 * Math.sin(t * 1.2)); kim.arm("R", t < 2.05 ? [-1.2 + 0.2 * Math.sin(t * 5), 0.1, 0.25] : null); park.head(0.04, 0.3 * sm(t, 2.2, 2.8)); },
          say: [[0.3, "kim", "엄마가 역까지 마중 나오신답니다! 주먹밥을 열 개나 싸 오신다고…", "Mum's coming to meet me at the station! She says she made ten rice balls…", 2.4],
                [2.5, "park", "열 개면 내 몫이 여덟 개겠군.", "Ten. So eight of them are mine.", 4.55]] },
        /* 3. a citizen runs in, then the radio — and the four faces */
        { t: 5.6,
          on() {
            show(us, civ, train);
            civ.at(5.4, 24.5, PI + 0.1); civ.pose("free"); civ.go(4.0, 15.4, 3.6);
            kang.at(-1.35, 13.7, PI + 0.15); kim.at(0.55, 13.0, PI - 0.1); park.at(2.15, 13.35, PI - 0.2); me.at(2.95, 14.5, PI - 0.08);
            all(us, (a) => { a.pose("hold"); a.gun(true); }); kim.gun(false);
          },
          cam: (k, t) => {
            if (t < 2.05) return snap(k, t);
            const q = Math.max(0, Math.min(1, (t - 2.05) / 3.4));
            return [-1.1 + 3.6 * q, 1.58, 11.3 + 0.6 * q, -1.2 + 4.0 * q, 1.46, 13.65 + 0.75 * q, 36];
          }, hand: 0.012,
          step(k, t, dt) {
            petal(dt, 12);
            if (!civ.to) { civ.yaw = PI + 0.45; civ.arm("R", t < 4.6 ? [-1.9, 0.4, 0.7] : null); }
            kang.head(0, 0.14 * sm(t, 2.6, 3.4)); me.head(0.04 * sm(t, 2.4, 3.2), -0.12);
          },
          say: [[0.3, "civ", "저기요! 벚꽃길에 총 든 사람들이 있어요! 아이들이 아직 거기 있는데…", "Please! There are men with guns under the cherry trees! The children are still there…", 2.2],
                [2.3, "hq", "항복을 듣지 못한 잔당이다. 가장 가까운 부대가… 자네들이다.", "Holdouts who never got word of the surrender. The nearest unit is… you.", 5.55]] },
        /* 4. rifles up, the four walk north under the blossoms */
        { t: 4.6, fade: "out",
          on() {
            show(us, train);
            all(us, (a) => { a.pose("hold"); a.gun(true); });
            me.at(6.0, 15.9, 0); kim.at(5.45, 16.4, 0); park.at(6.55, 16.5, 0); kang.at(7.05, 17.0, 0);
            me.go(6.0, 23.8, 1.45); kim.go(5.45, 24.3, 1.45); park.go(6.55, 24.4, 1.45); kang.go(7.05, 25.0, 1.45);
          },
          cam: (k, t) => [kang.m.position.x - 0.4 + 0.3 * k, 0.78 + 0.08 * k, kang.m.position.z - 4.3 - 0.4 * k, kang.m.position.x - 0.6, 1.5, kang.m.position.z + 6.5, 46], hand: 0.014,
          step(k, t, dt) { petal(dt, 14); },
          say: [[0.3, "kang", "작년 여름, 우리는 이 길에서 물러섰다. 오늘은 이 길로 집에 간다.", "Last summer we backed out of this street. Today we take it home.", 2.2],
                [2.3, "me", "마지막이에요. 다 같이 가요.", "One last time. Let's all go together.", 4.55]] }
      ];
    }
  };
  /* 에필로그 24 · 엔딩: the last sniper is down, a mother calls, and the petals settle */
  S[24].ending = {
    build(C) {
      camKit(C);
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const sniper = C.man("nk", -2.2, 67.3, 0.9), medic = C.man("rok", 0, 0, 0, { mute: 1 });
      const mom = C.man("civ", 0, 0, 0, { skin: "civ2" });
      const folk = many(C, 2, "civ", { mute: 1 });
      const petal = (dt, v, at) => { if (Math.random() < dt * v) { const q = at(); C.smoke(q[0] + (Math.random() - 0.5) * 2.2, q[1] + Math.random() * 1.6, q[2] + (Math.random() - 0.5) * 1.6, 0.04 + Math.random() * 0.05, [0xf6c0d6, 0xfad2e2, 0xefa6c4][(Math.random() * 3) | 0], -0.7); } };
      const helm = () => { const q = [kang, park, kim, me][(Math.random() * 4) | 0]; return [q.x, 1.62, q.z]; };
      return [
        /* 1. the sniper's rifle on the blossom road, and the medic running in to him */
        { t: 5.2, fade: "in", card: 1.8,
          on() {
            show(us, sniper, medic, mom, folk);
            sniper.at(-2.6, 67.6, 0.9); sniper.pose("die"); sniper.gun(false);
            medic.at(3.0, 66.4, 0.7); medic.pose("hold"); medic.gun(false); medic.go(-1.6, 66.9, 3.3);
            kang.at(0.4, 62.6, PI + 0.12); kang.pose("hold"); kang.gun(false);
            park.at(2.9, 63.2, PI - 0.1); park.pose("hold"); park.gun(true);
            kim.at(1.8, 62.4, PI - 0.05); kim.pose("hold"); kim.gun(false);
            me.at(3.7, 64.0, PI - 0.05); me.pose("hold");
            mom.at(0.9, 68.4, PI - 0.15); mom.pose("wave");
            folk.forEach((a, i) => { a.at([4.6, -5.2][i], [67.4, 68.4][i], PI + (i ? 0.3 : -0.3)); });
          },
          cam: [[-6.6, 1.6, 64.4, -2.9, 1.0, 67.5, 40], [-6.2, 1.45, 65.6, -2.9, 0.9, 67.5, 38]], hand: 0.02,
          step(k, t, dt) { petal(dt, 10, () => [-2.4, 1.4, 66.8]); if (!medic.to && t > 0.8) medic.pose("kneel"); },
          say: [[0.3, "narr", "쓰러진 저격수의 손에서 총이 떨어졌다. 의무병이 달려갔다.", "The rifle slipped from the fallen sniper's hand. The medic ran to him.", 2.25],
                [2.35, "kang", "전쟁은 끝났다. 너도 치료받고 집에 가라.", "The war is over. Get patched up, and go home too.", 5.15]] },
        /* 2. his mother calls from the station, and Kim runs to her */
        { t: 5.8,
          on() {
            show(us, mom, kim, folk, sniper, medic);
            mom.at(0.9, 68.2, PI - 0.15); mom.pose("wave");
            kim.at(0.4, 63.2, PI); kim.pose("hold"); kim.gun(false); kim.go(0.75, 67.2, 3.0);
            kang.at(-1.4, 63.8, PI + 0.14); kang.pose("hold"); kang.gun(false);
            park.at(2.0, 63.7, PI - 0.18); park.pose("hold");
            me.at(4.4, 62.6, PI - 0.05); me.pose("hold");
            medic.at(-1.6, 66.9, 0.7); medic.pose("kneel");
            folk.forEach((a, i) => { a.at([4.6, -5.2][i], [67.4, 68.4][i], PI + (i ? 0.3 : -0.3)); });
          },
          cam: [[2.9, 1.55, 63.8, 0.5, 1.55, 67.2, 42], [2.5, 1.5, 64.8, 0.4, 1.5, 67.4, 40]], hand: 0.014,
          step(k, t, dt) {
            petal(dt, 12, () => [0.6, 1.6, 66.8]);
            mom.arm("L", [-1.1 + Math.sin(t * 9) * 0.14, 0, 0.1]); mom.arm("R", [-1.2 + Math.sin(t * 8) * 0.14, 0, 0.1]);
            if (!kim.to && t > 1.3) { kim.yaw = PI - 0.1; kim.arm("L", [-1.5, 0, 0.5]); kim.arm("R", [-1.5, 0, 0.5]); }
            park.head(0.04, 0.3 * sm(t, 3.8, 4.4)); kim.head(0.1, 0.25);
          },
          say: [[0.25, "civ", "막내야! 여기야, 여기!", "Over here! My boy, over here!", 1.8],
                [1.85, "kim", "엄마! …병장님, 주먹밥 진짜 열 개입니다!", "Mum! …Sergeant, it really is ten rice balls!", 3.7],
                [3.75, "park", "…하나만 먹지. 나머지는 네 거다.", "…I'll have one. The rest are yours.", 5.75]] },
        /* 3. the wide street: petals settle on the helmets, and nobody brushes them off */
        { t: 4.7, fade: "out",
          on() {
            show(us, mom, kim, folk, sniper, medic);
            all(us, (a) => { a.pose("hold"); a.aim = 0; a.gun(true); }); kang.gun(false); kim.gun(false);
            kang.at(-2.3, 65.1, PI - 0.15); park.at(-1.1, 65.4, PI + 0.12); me.at(0.35, 65.3, PI - 0.1);
            kim.at(0.85, 66.4, PI - 0.06); mom.at(1.35, 67.5, PI - 0.25);
            sniper.at(-2.6, 67.6, 0.9); sniper.pose("die"); sniper.gun(false); medic.at(-1.6, 66.9, 0.7); medic.pose("kneel"); medic.gun(false);
            folk[0].at(4.6, 67.2, PI - 0.3); folk[1].at(-5.2, 67.8, PI + 0.3);
          },
          cam: panWide([4.2, 1.5, 60.8, -0.3, 1.65, 67.4, 46], [3.5, 1.78, 62.2, -0.3, 1.75, 67.6, 44], { ease: "smooth" }), hand: 0.013,
          step(k, t, dt) { petal(dt, 16, helm); kang.head(-0.03, 0.1 * Math.sin(t * 0.9)); me.head(0.02, 0.12 * sm(t, 2.4, 3.2)); mom.arm("L", null); mom.arm("R", null); },
          say: [[0.3, "narr", "벚꽃잎이 철모 위에 내려앉았다. 아무도 털어내지 않았다.", "Petals settled on their helmets. Nobody brushed them off.", 2.3],
                [2.4, "me", "다녀왔습니다.", "We're home.", 4.65]] }
      ];
    }
  };

  /* (v183) the speaker's face for each line above, in order, and after a slash how
     the others take it (letters: MOOD in rail.js). "-" is a radio voice. */
  S.moods = {
    6: ["-", "w", "c/kim:w", "k", "k/kim:w", "n/kim:w", "t", "a"],
    7: ["w", "k", "n", "w", "s/civ:w", "-", "a/kim:p"],
    8: ["-", "c", "p", "s/kim:c", "a/kim:p,park:t", "n"],
    9: ["-", "n", "k", "w", "n", "t", "g/me:s,kang:s", "s"],
    10: ["-", "s", "s/kim:s", "g/kim:g,me:s,kang:s", "k", "n", "c"],
    21: ["-", "a", "w", "w", "n", "a"],
    17: ["-", "p", "n", "n", "n", "a/kim:p,park:t,me:t"],
    11: ["-", "w", "n/kim:w", "k/kim:p,park:p", "g/kim:s,me:s", "-", "s"],
    12: ["-", "w/park:k", "k/kim:w", "n", "p", "a/kim:t,park:t,me:t"],
    14: ["-", "w", "s/kim:w", "k", "n", "a"],
    1: ["s", "k/kim:s", "-", "n", "g", "a/civ:p"],
    18: ["-", "w", "n/kim:w", "t", "c", "n"],
    16: ["-", "n", "s", "k/kim:p", "k", "n", "s"],
    22: ["-", "n", "w", "n/kim:w", "n"],
    2: ["-", "c", "w", "n/kim:w", "a", "k"],
    3: ["-", "w", "c/kim:c", "n", "n"],
    13: ["-", "c", "c", "k", "n", "n", "n"],
    20: ["-", "p", "p/kim:p", "n", "w", "n"],
    4: ["-", "w", "c/kim:w", "a", "k"],
    15: ["-", "p", "k/kim:p", "k", "n", "n"],
    19: ["-", "a", "w", "n"],
    23: ["-", "n", "n", "c", "t"],
    5: ["-", "n", "s", "g/kim:s,me:s,kang:s", "k", "n", "a"],
    24: ["-", "w/kang:s,park:s,me:c", "k/kim:w", "p/kim:w,kang:c,park:w,me:c", "-/kang:t,kim:w,park:t,me:t", "t/park:t,kim:t,me:t", "a/kang:s,park:s,kim:s"]
  };
  /* (v190) the face for each ending line above, in order (same letters as S.moods) */
  S.endingMoods = {
    6: ["w/park:c,kang:c,me:c", "s/kim:s,kang:c,me:c", "s/kang:c,me:c", "w/kang:c,park:c", "t/me:c,kim:c,park:c", "c/me:t,park:t,kim:t"],
    7: ["-/park:c,kim:w,me:c", "w/kang:s,park:c", "c/kim:s", "k/kang:s,kim:c", "a/kang:s,park:s,kim:s"],
    8: ["n/kim:w,kang:c,me:c", "s/kim:p,kang:s", "s/kang:s,park:s", "c/kim:c,park:c,me:c"],
    9: ["-/kang:c,kim:w,me:c", "k/kim:s,me:s", "s/park:s,kim:s", "c/kang:s,park:s,me:c"],
    10: ["c/kim:s,park:s,me:c", "s/kim:s", "s/park:s,kang:s,me:s", "s/kim:s,kang:c,me:c"],
    21: ["s/kang:s,park:s,me:c", "c/kim:s,park:c,me:c", "k/kim:s,kang:s", "a/kang:s,park:s,me:c"],
    17: ["c/kim:s,park:s,me:c", "s/kang:s,park:s", "k/kim:s,kang:s", "a/kang:s,park:s,kim:s"],
    11: ["-/kim:w,park:c,me:c", "s/kang:s,park:s", "k/kim:s,kang:c", "c/kang:s,park:s,kim:s"],
    12: ["s/kim:s,kang:s,me:s", "g/park:s,kang:s", "c/kim:s,park:s,me:c", "a/kim:s,park:s,kang:s"],
    14: ["w/kim:w,park:c,kang:c,me:c", "c/kim:s,kang:c,me:c", "c/kim:s,park:s,me:c", "a/kim:s,park:s,kang:s"],
    1: ["g/kang:s,park:g,kim:g,me:s", "k/kim:s", "s/park:g,kang:s,me:s", "c/kim:s,park:s,me:s", "c/kim:s,park:s,me:s", "t/kim:t,park:t,me:t"],
    18: ["c/kim:s,park:s,me:c", "s/kang:s,park:s,me:s", "k/kim:s,kang:s", "a/kang:s,park:s,kim:s"],
    16: ["-/kang:s,park:s,kim:s,me:s", "g/park:s,kang:s", "k/kim:s,kang:s,me:s", "s/kang:s,park:s,kim:s"],
    22: ["c/kim:s,park:s,me:c", "w/kang:s,park:c", "k/kim:s,kang:s", "a/kang:s,park:s,kim:s"],
    2: ["k/kim:s,kang:s,me:s", "w/kang:s,park:c", "c/kim:s,park:s,me:c", "a/kim:s,park:s,kang:s"],
    3: ["-/kim:s,kang:s,me:c", "s/kang:s,park:s", "c/kim:s,park:c,me:c", "s/kim:s,park:s,kang:s"],
    13: ["c/kim:s,park:s,me:s", "s/kim:s,kang:s", "w/kim:c,kang:c", "a/park:c,kim:s"],
    20: ["-/kang:s,park:s,kim:s,me:s", "s/kang:s,park:s", "c/kim:s,park:c,me:c", "a/kim:s,park:s,kang:s"],
    4: ["-/kim:w,park:c,me:c", "k/kim:s,kang:s", "c/kim:s,park:s,me:c", "a/kim:s,park:s,kim:s"],
    15: ["c/kim:s,park:s,me:s", "s/kim:w,kang:s", "s/kang:s,park:s,me:c", "a/kim:s,park:s,kang:s"],
    19: ["c/kim:s,park:s,me:s", "s/kang:s,park:c", "k/kim:s,kang:s", "a/kim:s,park:s,kang:s"],
    23: ["-/kim:s,park:s,me:c", "c/kim:s,park:c,me:c", "t/kang:c,park:c,me:c", "a/kang:s,park:s,kim:s"],
    5: ["w/kang:c,park:c,me:c", "s/kim:g,park:s,me:s", "g/kang:s,me:s", "s/kim:s,park:s,me:s", "s/kang:s,park:g,me:s", "c/kang:s,park:s,kim:s"],
    24: ["-/kang:c,kim:w,park:c,me:c", "t/kim:w,me:c", "g/kim:g", "g/civ:g,kang:s,park:c", "k/kim:s", "-/kang:c,park:c,kim:s,me:c", "s/kang:s,park:s,kim:s"]
  };
  /* (v197) the finale's face for each line of S[5].final, in order */
  S.finalMoods = {
    5: ["-", "-", "w/kang:s,park:s", "k/kim:s", "c/kim:s,park:s,me:c", "s/kim:s,park:s,me:s", "c/kang:s,park:s,kim:s", "-"]
  };
  window.MGCine = S;
})();
