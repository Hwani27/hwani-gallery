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
          say: [[0.35, "kim", "소대장님… 이거 훈련 아니죠?", "Lieutenant… this isn't a drill, is it?", 4.5]] },

        /* 4. Lieutenant Kang drops down beside him, a hand on his shoulder */
        { t: 4.6,
          on() { only(ours); kim.at(1.35, Z - 0.95, 0.35); kim.pose("kneel"); kim.head(0, 0.7); me.at(-3.2, Z - 2.4, 0); kang.at(2.45, Z - 1.15, -1.45); kang.pose("kneel"); kang.arm("R", [-1.25, 0.25, 0.3]); },
          cam: [[-0.1, 1.72, Z + 0.95, 2.0, 1.48, Z - 1.05, 38], [0.15, 1.68, Z + 0.7, 2.05, 1.5, Z - 1.05, 36]], hand: 0.01,
          step(k, t) { kim.tremble = Math.max(0, 1 - t / 2.4); kim.head(t > 2.8 ? 0.22 * Math.sin((t - 2.8) * 7) * Math.max(0, 1 - (t - 2.8) / 1.2) : 0, 0.7); },
          say: [[0.3, "kang", "훈련 아니다. 숨 크게 쉬고, 총 꽉 잡아.", "It's not. Breathe. Hold that rifle tight.", 4.5]] },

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
          say: [[0.3, "cha", "서울 시민 여러분, 저항은 무의미하다. 해가 지기 전에 이 도시는 우리 것이다.", "People of Seoul, resistance is pointless. By sunset this city is ours.", 5.5]] },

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
          say: [[0.15, "kang", "전원, 사격 준비!", "Everyone, weapons ready!", 2.4]] }
      ];
    }
  };

  window.MGCine = S;
})();
