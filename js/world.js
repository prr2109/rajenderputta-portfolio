/* PortfolioWorld: the real-time WebGL scene behind the portfolio.
   One space holds a wall of 3D data panels. The page moves a single camera between them.
   Needs THREE r128 as a global. Knows nothing about the page: js/site.js drives it. */
(function (root) {
  "use strict";
  var LAND = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwB8AAAAAAAAAAAAAAAAAAAAAAAAAAPz/////HAAAAAAAAAAAAAAAAAAAAAAAAID/n////wMA4AMAAACABwAAAAAAAAAAAABE//P///8BAHgBAAAAADAAAAAAAAAAAACeGPjg////AQAAAADAAwD4BwAAAAAAAAAA4IB/APD//wEAAAAAGADw/wMADgAAAAAAgD+z/QHg//8AAAAAAAYI/v//BwwAAAAwAID9w/0f4P//AAAADAAG7v//////HwAA/n9++e/5////////nx/+Le7//////x8A/AEAAAAAyAc/AP7//w8AfAAQAAAAAAAAAGAAAAAAAPBHPgD/8f8HggcAAAAAAAAAAAAA/P////938IAfAAcAfv////////////9/AP//////AE4ADwAAgD//////////////PwD/+////wAeAAgAAIA/////////////wwcAcID///8A/gEAAACCPf7/////////BzAAABgA/P//B/4DAAAABhr//////////wF4AAAAAPj//z//DwAAgAam//////////8APAAAAAD0//9//x8AAICN////////////BxgAAAAA4P////8fAAAA/v///////////wsAAAAAAOD///9/MAAAAPj///////////8LAAAAAACA/////3gAAAD8////////////AQAAAAAAgP////8DAAAA+P/ffv7//////wEAAAAAAID///+/AAAAAPjnDz7//////38IAAAAAACA////HwAAAIA/zA94/v////8fDAAAAAAAgP///wcAAACAD7D///z/////DwQAAAAAAID///8DAAAAgA+A+X/8////PwYGAAAAAAAA////AwAAAIDnA/n///////8MAwAAAAAAAP7//wMAAAAA/wMA//////9/7AMAAAAAAAD8//8AAAAAgP8DAP//////fzAAAAAAAAAA+P9/AAAAAID/n4f///////8AAAAAAAAAAPD/YwAAAADA////f///////AAAAAAAAAADwP0AAAAAA4P///3/+////fwAAAAAAAAAAoD/AAAAAAPD//3//8P///38AAAAAAAAAAEA/AAAAAAD4/////g/+//+/AAAAAAAAAAAAPoABAAAA+P////wf/P//DwAAAAAAAAAAAD4MAgAAAPj////9H/CPfwIAAAAAAAAAAAB8BjgAAAD4////+Q/wB38BAAAAAAAAAAAA8AcAAAAA+P////sD4AP/gAAAAAAAAAAAAAA/AAAAAPz////zAeAB/IEAAAAAAAAAAAAAPAAAAAD4////NwDgAfiBAAAAAAAAAAAAADA4AAAA+P///w8AwADoAQAAAAAAAAAAAAAg/AMAAPD/////AMAAQAABAAAAAAAAAAAAwP8HAADg/////wAAAQgAAwAAAAAAAAAAAAD+DwAAwP///38AAAAYIAIAAAAAAAAAAAAA/n8AAICA//9/AAAANjgAAAAAAAAAAAAAAP7/AAAAAP7/PwAAADwcAAAAAAAAAAAAAAD//wAAAAD+/x8AAAAYPwAAAAAAAAAAAACA//8DAAAA/v8PAAAAMF4gAAAAAAAAAAAAgP//HwAAAP7/BwAAAHDewAcAAAAAAAAAAID//38AAAD8/wMAAABgQIAfAAAAAAAAAACA////AQAA+P8DAAAAgAAAvgAAAAAAAAAAAP///wEAAPj/AwAAAAAOAC4AAAAAAAAAAAD///8AAAD4/wMAAAAAAABAAAAAAAAAAAAA/v9/AAAA+P8HAAAAAAAgAAAAAAAAAAAAAP7/fwAAAPj/hwAAAAAA8AgAAAAAAAAAAAD8/z8AAAD4/8cAAAAAAP4YAAAAAAAAAAAA8P8/AAAA/P/xAAAAAAD/HwAAAAAAAAAAAOD/PwAAAPj/cAAAAACA/z8AAAAAAAAAAADg/z8AAAD4f3AAAAAA4P9/AAAAAAAAAAAA4P8fAAAA8P9wAAAAAPj//wAAAAAAAAAAAOD/AwAAAPD/MAAAAAD4//8AAAAAAAAAAADg/wEAAADwPwAAAAAA+P//AQAAAAAAAAAA8P8BAAAA4D8AAAAAAPj//wEAAAAAAAAAAPD/AAAAAOAfAAAAAADw//8BAAAAAAAAAADwfwAAAADADwAAAAAA8P//AQAAAAAAAAAA8H8AAAAAwAcAAAAAAPCB/wAAAAAAAAAAAPAPAAAAAAAAAAAAAAAgAP4AAAAAAAAAAAD4DwAAAAAAAAAAAAAAAAB8ACAAAAAAAAAA+AcAAAAAAAAAAAAAAAAAKABgAAAAAAAAAPgBAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAD4AAAAAAAAAAAAAAAAAAAgABgAAAAAAAAA+AAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAHwAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAB8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAABAAAIAAAAAAAAAAAAAAAAMAAAAAAAAAAwL8B/v///x8AAAAAAAAAAADQAQAAAAAAwP3/h///////DwAAAAAAAAAA+AMAAEDt//////P///////8DAAAAAAA4BPADAADw////////////////BwAAgP9/+P//AQAA+P///////////////wAAAPz/////HwAA8P///////////////38AAOT//////wMABv//////////////////AAAA/P////8HxA/4////////////////HwAAwP///////4P//////////////////z8AAID/////////////////////////////BwAYBwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=="; // 200 x 100 land mask, derived from Natural Earth (public domain)

  var PALETTE = {
    dark: {
      bg: 0x0A0E13, glow: 0xD9481C, glow2: 0x12746A, slab: 0x141E29, edge: 0x7FA6B4, ink: 0xCFE3EA,
      teal: 0x2DD9C3, amber: 0xF5A544, coral: 0xF0623A, deep: 0x07161C, dots: 0x4FF0DA, dust: 0x3C5563, tealSolid: 0x16A08F, amberSolid: 0xDB8A28, coralSolid: 0xD94E26
    },
    light: {
      bg: 0xEDF2F2, glow: 0xFF9A5C, glow2: 0x9FE3D9, slab: 0xFFFFFF, edge: 0x8FA9AF, ink: 0x274047,
      teal: 0x12A594, amber: 0xEE9322, coral: 0xE4572E, deep: 0xD3ECEA, dots: 0x0B7468, dust: 0xA9BDC2, tealSolid: 0x12A594, amberSolid: 0xEE9322, coralSolid: 0xE4572E
    }
  };

  // Where every panel hangs in the space: position and slab size.
  var LAYOUT = {
    globe: { p: [0, 0, 0], s: [17, 11] },
    columns: { p: [-16.8, 8.6, -2.5], s: [13, 9] },
    bubbles: { p: [0, 12.8, -4], s: [12, 9] },
    schema: { p: [17, 8.2, -1.5], s: [13, 9.4] },
    project0: { p: [-17, -5.6, -1], s: [14, 8.4] },
    project1: { p: [-0.6, -12.6, -3], s: [14, 8.4] },
    project2: { p: [16.4, -5.4, 0.4], s: [14, 8.4] },
    rings: { p: [31.5, 3, -4], s: [9.5, 9.5] }
  };

  // Project dashboards, in image pixels (1400 x 840): [x0, y0, x1, y1]. Bars also carry a side colour.
  var BLUE = 0x2563EB, GREEN = 0x0EA5A4, GOLD = 0xF59E0B, RED = 0xDC2626, GREY = 0x94A3B8;
  function bars(x, y, step, h, ends, cols) {
    return ends.map(function (e, i) { return [x, y + step * i, e, y + step * i + h, cols[Math.min(i, cols.length - 1)]]; });
  }
  var KPI = [[28, 84, 347, 202], [370, 84, 689, 202], [711, 84, 1030, 202], [1053, 84, 1372, 202]];
  var DASH = [
    { head: BLUE, tiles: KPI.concat([[28, 218, 854, 798], [875, 218, 1372, 504], [875, 520, 1372, 798]]),
      bars: bars(973, 278, 30.5, 18, [1279, 1260, 1232, 1231, 1229, 1222, 1199, 1156], [BLUE, BLUE, BLUE, BLUE, BLUE, BLUE, BLUE, GREY])
        .concat(bars(1036, 580, 59.5, 48, [1329, 1307, 1305], [GOLD, BLUE, GREEN])) },
    { head: GREEN, tiles: KPI.concat([[12, 218, 686, 504], [28, 520, 686, 798], [690, 218, 1372, 798]]),
      bars: bars(182, 278, 36.5, 29, [607, 583, 571, 561, 553], [GREEN, GREEN, GOLD])
        .concat(bars(190, 580, 59.5, 48, [440, 505, 564], [GREEN, GOLD, RED]))
        .concat(bars(868, 291, 41, 33, [1140, 1252, 1253, 1255, 1257, 1257, 1257, 1259, 1260, 1260, 1273], [RED, GREEN])) },
    { head: 0x8B2FE0, tiles: KPI.concat([[28, 218, 686, 798], [707, 218, 1372, 504], [694, 520, 1372, 798]]),
      bars: bars(973, 580, 29, 23, [1296, 1243, 1082, 1077, 1064, 1049], [GOLD]) }
  ];

  var CITY = { hyderabad: [17.4, 78.5], fairfield: [41.1, -73.3], houston: [29.8, -95.4] };
  var RAD = Math.PI / 180;

  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function smooth(x) { x = clamp(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); }
  function outCubic(x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function damp(a, b, k, dt) { return mix(a, b, 1 - Math.exp(-k * dt)); }
  function random(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }

  function create(canvas, opts) {
    var THREE = root.THREE;
    opts = opts || {};
    var small = !!opts.small, still = !!opts.reduced;
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = !small;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    var maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(36, 1, 0.5, 260);
    var rand = random(42);
    var time = { value: 0 }, intro = { value: still ? 1 : 0 };
    var themeMix = opts.theme === "light" ? 1 : 0, themeGoal = themeMix;

    /* ---------- theme binding: everything coloured blends between the two palettes ---------- */
    var bound = [], onTheme = [];
    function tint(key, linear) {
      var a = new THREE.Color(PALETTE.dark[key]), b = new THREE.Color(PALETTE.light[key]);
      if (linear) { a.convertSRGBToLinear(); b.convertSRGBToLinear(); }
      var c = new THREE.Color();
      bound.push([c, a, b]);
      return c;
    }
    function applyTheme() {
      bound.forEach(function (b) { b[0].copy(b[1]).lerp(b[2], themeMix); });
      onTheme.forEach(function (f) { f(themeMix); });
    }
    function std(key, o) {
      var m = new THREE.MeshStandardMaterial(o || {});
      m.color = tint(key, true);
      onTheme.push(function (k) { m.envMapIntensity = mix(0.75, 0.5, k); });
      return m;
    }
    function basic(key, o) {
      var m = new THREE.MeshBasicMaterial(Object.assign({ toneMapped: false }, o || {}));
      m.color = tint(key, true);
      return m;
    }

    /* ---------- environment for reflections, built from a few soft boxes ---------- */
    (function () {
      var room = new THREE.Scene(), g = new THREE.BoxGeometry(1, 1, 1);
      function box(c, i, p, s) {
        var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
        m.position.fromArray(p); m.scale.fromArray(s); room.add(m);
      }
      box(0x0B1620, 1, [0, 0, 0], [40, 40, 40]);
      box(0xFFFFFF, 5, [0, 16, 4], [16, 0.2, 10]);
      box(0x7FFFF0, 2.5, [-17, 2, 4], [0.2, 12, 12]);
      box(0xFF8A4A, 3.5, [17, -3, 4], [0.2, 10, 14]);
      box(0xFFFFFF, 1.6, [0, 4, 18], [20, 5, 0.2]);
      var pm = new THREE.PMREMGenerator(renderer);
      scene.environment = pm.fromScene(room, 0.04).texture;
      pm.dispose();
    })();

    var hemi = new THREE.HemisphereLight(0xDDF6FF, 0x2A1A12, 0.5);
    var sun = new THREE.DirectionalLight(0xFFFFFF, 1.5);
    sun.position.set(-18, 26, 34); sun.target.position.set(4, 0, 0);
    sun.castShadow = !small;
    sun.shadow.mapSize.set(2048, 2048);
    var sc = sun.shadow.camera; sc.left = -36; sc.right = 36; sc.top = 30; sc.bottom = -30; sc.near = 5; sc.far = 110;
    sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.04; sun.shadow.radius = 5;
    var hot = new THREE.PointLight(0xFF6A2B, 2.2, 60, 1.6); hot.position.set(22, -14, 12);
    var cool = new THREE.PointLight(0x2DD9C3, 1.4, 50, 1.6); cool.position.set(-24, 10, 12);
    scene.add(hemi, sun, sun.target, hot, cool);
    onTheme.push(function (k) {
      hemi.intensity = mix(0.34, 0.74, k); sun.intensity = mix(0.86, 0.6, k);
      hot.intensity = mix(2.4, 0.7, k); cool.intensity = mix(1.5, 0.4, k);
    });

    /* ---------- backdrop: deep field with a hot and a cool glow ---------- */
    var sky = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, fog: false,
      uniforms: { bg: { value: tint("bg") }, glow: { value: tint("glow") }, glow2: { value: tint("glow2") },
        at: { value: new THREE.Vector2(0.95, 0.1) }, aspect: { value: 1 }, amt: { value: 1 }, time: time },
      vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}",
      fragmentShader: [
        "varying vec2 v;uniform vec3 bg,glow,glow2;uniform vec2 at;uniform float aspect,amt,time;",
        "float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}",
        "void main(){vec2 a=vec2(max(aspect,1.),max(1./aspect,1.));",
        "vec2 d=(v-at)*a;d.x+=.06*sin(v.y*5.+time*.25);",
        "float g=exp(-dot(d,d)*3.4);float core=exp(-dot(d,d)*13.);",
        "vec2 e=(v-(1.-at))*a;float g2=exp(-dot(e,e)*2.6);",
        "vec3 c=mix(bg,glow2,g2*.34*amt);c=mix(c,glow,clamp(g*.72+core*.28,0.,1.)*amt);",
        "c+=(h(gl_FragCoord.xy)-.5)*.014;gl_FragColor=vec4(c,1.);}"
      ].join("\n")
    });
    var skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), sky);
    skyMesh.frustumCulled = false; skyMesh.renderOrder = -100;
    scene.add(skyMesh);
    scene.fog = new THREE.Fog(0x000000, 40, 130);
    scene.fog.color = tint("bg");
    onTheme.push(function (k) { sky.uniforms.amt.value = mix(0.9, 0.62, k); });

    /* ---------- panels ---------- */
    var panels = {}, list = [];
    var slabMat = std("slab", { metalness: 0.3, roughness: 0.34 });
    var edgeMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.75 });
    edgeMat.color = tint("edge", true);

    function roundRect(w, h, r) {
      var s = new THREE.Shape(), x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
      return s;
    }
    function slabGeometry(w, h, d, r, bevel) {
      var g = new THREE.ExtrudeGeometry(roundRect(w, h, r), { depth: d, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 6 });
      g.translate(0, 0, -d - bevel); // front face at z = 0
      return g;
    }
    function solid(mesh) { mesh.castShadow = mesh.receiveShadow = !small; return mesh; }

    // Panel interface: hairlines only. No words or figures that are not on the site.
    function interfaceTexture(w, h, draw) {
      var k = small ? 48 : 72, c = document.createElement("canvas");
      c.width = w * k; c.height = h * k;
      var g = c.getContext("2d");
      g.scale(k, k); g.strokeStyle = g.fillStyle = "#fff"; g.lineWidth = 0.035; g.lineCap = "round";
      g.globalAlpha = 0.8; g.fillRect(0.6, 0.62, 1.7, 0.16);
      g.globalAlpha = 0.3; g.fillRect(2.6, 0.66, 0.9, 0.09); g.fillRect(3.8, 0.66, 0.9, 0.09);
      [0, 1, 2].forEach(function (i) { g.beginPath(); g.arc(w - 0.8 - i * 0.42, 0.7, 0.1, 0, 7); g.fill(); });
      g.globalAlpha = 0.16; g.fillRect(0.3, 1.2, w - 0.6, 0.025);
      draw(g, w, h);
      var t = new THREE.CanvasTexture(c);
      t.anisotropy = maxAniso;
      return t;
    }

    function panel(name, draw) {
      var L = LAYOUT[name], g = new THREE.Group(), body = new THREE.Group();
      g.position.fromArray(L.p); g.add(body);
      body.add(solid(new THREE.Mesh(slabGeometry(L.s[0], L.s[1], 0.42, 0.42, 0.06), slabMat)));
      var pts = roundRect(L.s[0] + 0.12, L.s[1] + 0.12, 0.46).getPoints(6).map(function (p) { return new THREE.Vector3(p.x, p.y, -0.02); });
      body.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), edgeMat));
      if (draw) {
        var m = basic("ink", { map: interfaceTexture(L.s[0], L.s[1], draw), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
        var f = new THREE.Mesh(new THREE.PlaneGeometry(L.s[0], L.s[1]), m);
        f.position.z = 0.015; body.add(f);
      }
      scene.add(g);
      var P = { name: name, group: g, body: body, home: g.position.clone(), focus: 0, goal: 0, i: list.length, update: null };
      panels[name] = P; list.push(P);
      return P;
    }
    function gridLines(g, x, y, w, h, nx, ny, a) {
      g.globalAlpha = a; g.beginPath();
      for (var i = 0; i <= nx; i++) { g.moveTo(x + w * i / nx, y); g.lineTo(x + w * i / nx, y + h); }
      for (var j = 0; j <= ny; j++) { g.moveTo(x, y + h * j / ny); g.lineTo(x + w, y + h * j / ny); }
      g.stroke();
    }

    /* ---------- globe: the route from Hyderabad to Houston ---------- */
    var globe = { spin: 0.1, vel: 0, lonGoal: null };
    (function () {
      var P = panel("globe", function (g, w, h) {
        var x = 11.4;
        for (var i = 0; i < 3; i++) {
          g.globalAlpha = 0.2; g.strokeRect(x, 2 + i * 2.75, 4.8, 2.3);
          g.globalAlpha = 0.6; g.fillRect(x + 0.3, 2.3 + i * 2.75, 1.5, 0.1);
          g.globalAlpha = 0.75; g.beginPath();
          for (var k = 0; k <= 12; k++) g.lineTo(x + 0.35 + k * 0.34, 3.85 + i * 2.75 - rand() * 1.1 - k * 0.03);
          g.stroke();
        }
        g.globalAlpha = 0.1;
        for (var r = 1; r < 4; r++) { g.beginPath(); g.arc(5.5, 5.9, 4.1 + r * 0.42, 0, 7); g.stroke(); }
      });
      var R = 3.9, holder = new THREE.Group(), ball = new THREE.Group();
      holder.position.set(-3, -0.4, 2.2); holder.rotation.x = 0.3;
      holder.add(ball); P.body.add(holder); P.globe = ball; P.holder = holder;

      var fres = "varying vec3 n;varying vec3 e;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}";
      ball.add(new THREE.Mesh(new THREE.SphereGeometry(R, 64, 48), new THREE.ShaderMaterial({
        uniforms: { deep: { value: tint("deep") }, teal: { value: tint("teal") }, hot: { value: tint("coral") } },
        vertexShader: fres,
        fragmentShader: "varying vec3 n;varying vec3 e;uniform vec3 deep,teal,hot;void main(){float f=1.-max(dot(n,e),0.);" +
          "vec3 rim=mix(teal,hot,smoothstep(-.35,.6,n.x-n.y*.7));vec3 c=deep+teal*.16*max(dot(n,normalize(vec3(-.5,.6,.6))),0.);" +
          "c=mix(c,rim,pow(f,2.2)*.92);gl_FragColor=vec4(c,1.);}"
      })));
      var halo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.2, 48, 32), new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.BackSide,
        uniforms: { teal: { value: tint("teal") }, hot: { value: tint("coral") } },
        vertexShader: fres,
        fragmentShader: "varying vec3 n;varying vec3 e;uniform vec3 teal,hot;void main(){float f=max(-dot(n,e),0.);" +
          "vec3 c=mix(teal,hot,smoothstep(-.35,.6,n.x-n.y*.7));gl_FragColor=vec4(c,pow(f*1.75,3.4)*.6);}"
      }));
      holder.add(halo);

      // Land: one small disc per sample of the mask, on an even-area grid.
      var bits = atob(LAND), spots = [], step = small ? 2.5 : 1.85;
      function land(lat, lon) {
        var x = Math.floor((lon + 180) / 360 * 200) % 200, y = Math.floor((90 - lat) / 180 * 100), k = y * 200 + x;
        return (bits.charCodeAt(k >> 3) >> (k & 7)) & 1;
      }
      for (var lat = -56; lat < 82; lat += step) {
        var n = Math.round(360 * Math.cos(lat * RAD) / step), off = rand();
        for (var i = 0; i < n; i++) { var lon = (i + off) / n * 360 - 180; if (land(lat, lon)) spots.push([lat, lon]); }
      }
      var dots = new THREE.InstancedMesh(new THREE.CircleGeometry(small ? 0.056 : 0.044, 6), basic("dots"), spots.length);
      var o = new THREE.Object3D();
      spots.forEach(function (s, i) { o.position.copy(at(s, R * 1.006)); o.lookAt(o.position.clone().multiplyScalar(2)); o.updateMatrix(); dots.setMatrixAt(i, o.matrix); });
      ball.add(dots);

      function at(c, r) {
        var a = c[0] * RAD, b = c[1] * RAD;
        return new THREE.Vector3(Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)).multiplyScalar(r);
      }
      function route(a, b, phase) {
        var A = at(a, 1), B = at(b, 1), w = A.angleTo(B), pts = [];
        for (var i = 0; i <= 48; i++) {
          var t = i / 48;
          pts.push(A.clone().multiplyScalar(Math.sin((1 - t) * w) / Math.sin(w)).addScaledVector(B, Math.sin(t * w) / Math.sin(w))
            .multiplyScalar(R * (1.01 + Math.sin(t * Math.PI) * w * 0.13)));
        }
        ball.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.034, 6), new THREE.ShaderMaterial({
          transparent: true, depthWrite: false, uniforms: { time: time, c: { value: tint("amber") }, ph: { value: phase } },
          vertexShader: "varying float u;void main(){u=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
          fragmentShader: "varying float u;uniform float time,ph;uniform vec3 c;void main(){float p=fract(u-time*.22+ph);" +
            "gl_FragColor=vec4(mix(c,vec3(1.),pow(p,14.)*.6),.42+.58*pow(p,5.));}"
        })));
      }
      route(CITY.hyderabad, CITY.fairfield, 0); route(CITY.fairfield, CITY.houston, 0.5);
      P.pins = [CITY.houston, CITY.fairfield, CITY.hyderabad].map(function (c) {
        var g = new THREE.Group(); g.position.copy(at(c, R * 1.01)); g.lookAt(g.position.clone().multiplyScalar(2));
        g.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), basic("amber")));
        var ring = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.2, 32), basic("amber", { transparent: true, side: THREE.DoubleSide, depthWrite: false }));
        ring.position.z = 0.03; g.add(ring); ball.add(g);
        return ring;
      });
      P.update = function (t) {
        ball.rotation.y = globe.spin;
        P.pins.forEach(function (r, i) { var k = (t * 0.5 + i * 0.33) % 1; r.scale.setScalar(1 + k * 2.2); r.material.opacity = 1 - k; });
      };
    })();

    /* ---------- columns: a field of extruded bars that rise to meet the pointer ---------- */
    (function () {
      var P = panel("columns", function (g) { gridLines(g, 0.9, 1.8, 11.2, 6.4, 12, 7, 0.2); });
      var nx = small ? 10 : 12, ny = 7, N = nx * ny;
      var geo = new THREE.BoxGeometry(0.56, 0.56, 1); geo.translate(0, 0, 0.5);
      var m = new THREE.MeshStandardMaterial({ metalness: 0.15, roughness: 0.3 });
      var lift = { value: 0.4 };
      onTheme.push(function (k) { lift.value = mix(0.12, 0.03, k); });
      m.onBeforeCompile = function (s) {
        s.uniforms.lift = lift;
        s.fragmentShader = "uniform float lift;\n" + s.fragmentShader.replace("#include <emissivemap_fragment>",
          "#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance+=vColor*lift;\n#endif");
      };
      var mesh = solid(new THREE.InstancedMesh(geo, m, N)), base = [], lo = tint("tealSolid", true), hi = tint("amberSolid", true), c = new THREE.Color();
      mesh.frustumCulled = false;
      for (var i = 0; i < N; i++) {
        var x = i % nx, y = Math.floor(i / nx), u = x / (nx - 1), v = y / (ny - 1);
        var hgt = 0.35 + 2.9 * Math.pow(0.5 + 0.5 * Math.sin(u * 4.2 - 1.2 + v * 1.7), 1.6) * (0.55 + 0.45 * rand());
        base.push({ x: -5.6 + 11.2 * u, y: -3.55 + 6 * v, h: hgt, now: 0 });
        mesh.setColorAt(i, c);
      }
      onTheme.push(function () {
        base.forEach(function (b, i) { mesh.setColorAt(i, c.copy(lo).lerp(hi, smooth((b.h - 0.7) / 2.1))); });
        mesh.instanceColor.needsUpdate = true;
      });
      P.body.add(mesh);
      var o = new THREE.Object3D();
      P.update = function (t, dt, ray) {
        var hit = ray && localHit(P, ray, 1.2);
        base.forEach(function (b, i) {
          var g = b.h * (0.9 + 0.1 * Math.sin(t * 1.3 + b.x * 0.8 + b.y));
          if (hit) { var d = (b.x - hit.x) * (b.x - hit.x) + (b.y - hit.y) * (b.y - hit.y); g += 1.9 * Math.exp(-d * 0.45); }
          g *= outCubic((intro.value * 3.4 - 0.9 - (b.x + 5.6) * 0.07));
          b.now = still ? g : damp(b.now, g, 7, dt);
          o.position.set(b.x, b.y, 0.02); o.scale.set(1, 1, Math.max(0.02, b.now)); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
      };
    })();

    /* ---------- bubbles: eleven bodies for eleven competencies, held by a soft spring ---------- */
    (function () {
      var P = panel("bubbles", function (g) { gridLines(g, 0.8, 1.7, 10.4, 6.6, 1, 4, 0.14); });
      var mats = [std("tealSolid", { metalness: 0.2, roughness: 0.18 }), std("amberSolid", { metalness: 0.2, roughness: 0.18 }), std("coralSolid", { metalness: 0.2, roughness: 0.18 })];
      mats.forEach(function (m) { m.emissive = m.color; onTheme.push(function (k) { m.emissiveIntensity = mix(0.1, 0.03, k); }); });
      var geo = new THREE.SphereGeometry(1, small ? 28 : 44, small ? 20 : 30);
      var size = [1.45, 1.15, 1.2, 1.05, 0.92, 0.85, 0.8, 0.95, 0.7, 0.62, 0.56];
      var B = size.map(function (r, i) {
        var a = i * 2.4, m = solid(new THREE.Mesh(geo, mats[i % 3])); m.scale.setScalar(r); P.body.add(m);
        return { r: r, m: m, p: new THREE.Vector3(Math.cos(a) * i * 0.35, Math.sin(a) * i * 0.25, 1.6), v: new THREE.Vector3(), z: 1.5 + (i % 4) * 0.35 };
      });
      var d = new THREE.Vector3();
      function tick(t, dt, hit) {
        for (var i = 0; i < B.length; i++) {
          var b = B[i];
          b.v.x += (-b.p.x * 2.2 + Math.sin(t * 0.6 + i) * 0.5) * dt; b.v.y += ((-0.35 - b.p.y) * 4 + Math.cos(t * 0.5 + i * 2) * 0.5) * dt; b.v.z += (b.z - b.p.z) * 5 * dt;
          if (hit) { d.subVectors(b.p, hit); d.z = 0; var l = d.length() + 0.1; if (l < 2.6) b.v.addScaledVector(d, (2.6 - l) * 9 * dt / l); }
          for (var j = i + 1; j < B.length; j++) {
            d.subVectors(b.p, B[j].p); var q = d.length() || 0.01, gap = b.r + B[j].r + 0.08 - q;
            if (gap > 0) { d.multiplyScalar(gap * 26 * dt / q); b.v.add(d); B[j].v.sub(d); }
          }
        }
        B.forEach(function (b) { b.v.multiplyScalar(Math.exp(-2.6 * dt)); b.p.addScaledVector(b.v, dt); b.p.z = Math.max(b.p.z, b.r + 0.1); });
      }
      for (var s = 0; s < 500; s++) tick(0, 0.016);
      P.update = function (t, dt, ray) {
        if (!still) tick(t, Math.min(dt, 0.033), ray && localHit(P, ray, 1.6));
        var k = outCubic(intro.value * 2.6 - 1);
        B.forEach(function (b) { b.m.position.copy(b.p); b.m.scale.setScalar(Math.max(0.001, b.r * k)); });
      };
    })();

    /* ---------- schema: one fact table, six dimensions ---------- */
    (function () {
      var P = panel("schema", function (g) {
        g.globalAlpha = 0.16;
        for (var x = 0.9; x < 12.4; x += 0.62) for (var y = 1.8; y < 9; y += 0.62) { g.beginPath(); g.arc(x, y, 0.035, 0, 7); g.fill(); }
      });
      var tables = [[0, -0.4, 2.1]], body = std("slab", { metalness: 0.25, roughness: 0.3 }), head = [std("amberSolid", { roughness: 0.3 }), std("tealSolid", { roughness: 0.3 })];
      head.forEach(function (m) { m.emissive = m.color; onTheme.push(function (k) { m.emissiveIntensity = mix(0.2, 0.05, k); }); });
      for (var i = 0; i < 6; i++) { var a = Math.PI / 6 + i * Math.PI / 3; tables.push([Math.cos(a) * 4.7, -0.4 + Math.sin(a) * 2.95, 1.1 + (i % 2) * 0.5]); }
      var rowMat = basic("ink", { transparent: true, opacity: 0.45 }), wire = std("edge", { roughness: 0.4 }), bead = basic("amber"), links = [];
      var groups = tables.map(function (q, i) {
        var f = i === 0 ? 1.3 : 1, g = new THREE.Group(), w = 2 * f, h = 1.5 * f; g.position.set(q[0], q[1], q[2]);
        g.add(solid(new THREE.Mesh(slabGeometry(w, h, 0.22, 0.12, 0.03), body)));
        var t = solid(new THREE.Mesh(new THREE.BoxGeometry(w, 0.32 * f, 0.12), head[i ? 1 : 0])); t.position.set(0, h / 2 - 0.16 * f, 0.06); g.add(t);
        for (var r = 0; r < 3; r++) { var l = new THREE.Mesh(new THREE.PlaneGeometry(w * (0.75 - r * 0.15), 0.07), rowMat); l.position.set(-w * (0.06 + r * 0.075), h * (0.1 - r * 0.2), 0.02); g.add(l); }
        P.body.add(g); return g;
      });
      tables.slice(1).forEach(function (q, i) {
        var A = new THREE.Vector3(0, -0.4, 1.8), B = new THREE.Vector3(q[0], q[1], q[2] - 0.3), dir = B.clone().sub(A);
        var rod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, dir.length(), 8), wire);
        rod.position.copy(A).addScaledVector(dir, 0.5); rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        P.body.add(rod);
        var b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), bead); P.body.add(b);
        links.push({ a: A, d: dir, b: b, o: i / 6 });
      });
      P.update = function (t) {
        links.forEach(function (l) { l.b.position.copy(l.a).addScaledVector(l.d, 1 - ((t * 0.35 + l.o) % 1)); });
        groups.forEach(function (g, i) { g.position.z = tables[i][2] + Math.sin(t * 0.9 + i * 1.3) * 0.14; });
      };
    })();

    /* ---------- project dashboards: every card and bar is its own block ---------- */
    var loader = new THREE.TextureLoader();
    function project(i, src) {
      var P = panel("project" + i), spec = DASH[i], L = LAYOUT["project" + i], px = (L.s[0] - 0.4) / 1400, parts = [];
      function loaded(tex) {
        tex.encoding = THREE.sRGBEncoding; tex.anisotropy = maxAniso;
        // Three layers of the same picture, so nothing shows twice once its pieces lift off:
        // the ground without its cards, the cards without their bars, and the bars themselves.
        function layer(rects, fill) {
          var c = document.createElement("canvas"); c.width = 1400; c.height = 840;
          var g = c.getContext("2d"); g.drawImage(tex.image, 0, 0, 1400, 840); g.fillStyle = fill;
          rects.forEach(function (r) { g.fillRect(r[0] - 1, r[1] - 1, r[2] - r[0] + 2, r[3] - r[1] + 2); });
          var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = maxAniso; return t;
        }
        function face(map) { return new THREE.MeshBasicMaterial({ map: map, toneMapped: false }); }
        var ground = face(layer(spec.tiles, "#E6EBEE")), cards = face(layer(spec.bars, "#FFFFFF")), full = face(tex);
        P.fronts = [ground, cards, full]; P.sides = [];
        function block(r, z, d, col, front) {
          var w = r[2] - r[0], h = r[3] - r[1], g = new THREE.BoxGeometry(w * px, h * px, d), uv = g.attributes.uv;
          for (var k = 16; k < 20; k++) uv.setXY(k, mix(r[0], r[2], uv.getX(k)) / 1400, 1 - mix(r[3], r[1], uv.getY(k)) / 840);
          g.translate(0, 0, -d / 2);
          var side = new THREE.MeshStandardMaterial({ color: new THREE.Color(col).convertSRGBToLinear(), roughness: 0.42, metalness: 0.05 });
          P.sides.push([side, side.color.clone()]);
          var m = solid(new THREE.Mesh(g, [side, side, side, side, front, side]));
          m.position.set((r[0] + w / 2 - 700) * px, (420 - r[1] - h / 2) * px, z);
          P.body.add(m); return m;
        }
        block([0, 0, 1400, 840], 0.06, 0.05, 0xF3F5F6, ground);
        parts.push([block([0, 0, 1400, 67], 0.4, 0.2, spec.head, full), 0.16, 0.26]);
        spec.tiles.forEach(function (r, k) { parts.push([block(r, 0.2, 0.14, 0xFFFFFF, cards), 0.2, k < 4 ? 0.62 + k * 0.07 : 0.4]); });
        spec.bars.forEach(function (r, k) { parts.push([block(r, 0.3, 0.6, r[4], full), 0.22, 0.95 + (k % 5) * 0.05]); });
        applyTheme();
        if (opts.onProject) opts.onProject(i);
        dirty = true;
      }
      loader.load(src, loaded, undefined, function () { if (opts.onProjectError) opts.onProjectError(i); });
      P.update = function (t) {
        var k = smooth(P.focus);
        var lum = mix(mix(0.07, 0.8, k), mix(0.72, 1, k), themeMix); // recede until looked at
        (P.fronts || []).forEach(function (m) { m.color.setScalar(lum); });
        (P.sides || []).forEach(function (q) { q[0].color.copy(q[1]).multiplyScalar(lum); });
        parts.forEach(function (q, j) { q[0].position.z = mix(q[1], q[2], k) + Math.sin(t * 0.9 + j * 0.8) * 0.03 * k; });
      };
    }
    (opts.images || []).slice(0, 3).forEach(function (s, i) { project(i, s); });
    for (var pi = (opts.images || []).length; pi < 3; pi++) panel("project" + pi, function (g) { gridLines(g, 0.8, 1.8, 12.4, 5.8, 6, 4, 0.2); });

    /* ---------- rings: three nested gauges for three certifications ---------- */
    (function () {
      var P = panel("rings", function (g) { g.globalAlpha = 0.14; [1.5, 2.5, 3.5].forEach(function (r) { g.beginPath(); g.arc(4.75, 5.3, r, 0, 7); g.stroke(); }); });
      var R = [["amberSolid", 3.3, 5.2], ["tealSolid", 2.35, 4.6], ["coralSolid", 1.4, 5.0]].map(function (q, i) {
        var m = std(q[0], { roughness: 0.2, metalness: 0.25 }); m.emissive = m.color;
        onTheme.push(function (k) { m.emissiveIntensity = mix(0.1, 0.03, k); });
        var r = solid(new THREE.Mesh(new THREE.TorusGeometry(q[1], 0.27, small ? 14 : 22, small ? 64 : 110, q[2]), m));
        r.position.set(0, -0.5, 0.7 + i * 0.75); P.body.add(r); return r;
      });
      P.update = function (t) { R.forEach(function (r, i) { r.rotation.z = t * (0.22 + i * 0.09) * (i % 2 ? -1 : 1) + i; r.rotation.x = Math.sin(t * 0.5 + i) * 0.12; }); };
    })();

    /* ---------- dust: raw scattered records settling into an ordered grid ---------- */
    (function () {
      var nx = small ? 34 : 58, ny = small ? 22 : 34, N = nx * ny, a = new Float32Array(N * 3), b = new Float32Array(N * 3), s = new Float32Array(N);
      for (var i = 0; i < N; i++) {
        a.set([(i % nx / (nx - 1) - 0.5) * 104 + 5, (Math.floor(i / nx) / (ny - 1) - 0.5) * 62, -9], i * 3);
        b.set([(rand() - 0.5) * 120, (rand() - 0.5) * 80, rand() * 60 - 20], i * 3);
        s[i] = rand();
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(a, 3)); g.setAttribute("from", new THREE.BufferAttribute(b, 3)); g.setAttribute("seed", new THREE.BufferAttribute(s, 1));
      var px = { value: 1 };
      var p = new THREE.Points(g, new THREE.ShaderMaterial({
        transparent: true, depthWrite: false,
        uniforms: { time: time, intro: intro, px: px, c: { value: tint("dust") }, hot: { value: tint("amber") }, tl: { value: tint("teal") } },
        vertexShader: "attribute vec3 from;attribute float seed;uniform float time,intro,px;varying float s;varying float f;void main(){s=seed;" +
          "float t=clamp(intro*1.9-seed*.8,0.,1.);t=1.-pow(1.-t,3.);f=t;vec3 p=mix(from,position,t);" +
          "p.z+=sin(p.x*.16+time*.6)*cos(p.y*.19+time*.4)*1.3*t;if(seed>.93){p=mix(p,from+vec3(sin(time*.2+seed*40.),cos(time*.17+seed*70.),0.)*2.,.9);}" +
          "vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*(seed>.93?.16:.15)/-m.z;}",
        fragmentShader: "varying float s;varying float f;uniform vec3 c,hot,tl;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;" +
          "vec3 k=s>.965?hot:(s>.93?tl:c);gl_FragColor=vec4(k,smoothstep(.5,.3,d)*(s>.93?.9:.7));}"
      }));
      p.frustumCulled = false; scene.add(p);
      panels.dustScale = px;
    })();

    /* ---------- pointer ---------- */
    var caster = new THREE.Raycaster(), ndc = new THREE.Vector2(9, 9), hovering = false;
    var inv = new THREE.Matrix4(), lr = new THREE.Ray(), out = new THREE.Vector3(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    function localHit(P, ray, z) {
      inv.copy(P.body.matrixWorld).invert(); lr.copy(ray).applyMatrix4(inv); plane.constant = -z;
      var s = LAYOUT[P.name].s, h = lr.intersectPlane(plane, out);
      return h && Math.abs(h.x) < s[0] / 2 + 1 && Math.abs(h.y) < s[1] / 2 + 1 ? h : null;
    }

    /* ---------- camera ---------- */
    var W = 1, H = 1, cur = null, goal = null, orbit = { x: 0, y: 0, gx: 0, gy: 0 }, look = { x: 0, y: 0 }, dirty = true;
    var KEYS = ["tx", "ty", "tz", "yaw", "pitch", "roll", "w", "h", "cx", "cy", "rw", "rh"];

    // view: { panel, off:[x,y,z], yaw, pitch, roll, size:[w,h] }; region: where on screen it lands (centre and size, 0..1)
    function pose(view, region) {
      var p = LAYOUT[view.panel].p, o = view.off || [0, 0, 0];
      return { tx: p[0] + o[0], ty: p[1] + o[1], tz: p[2] + o[2], yaw: view.yaw, pitch: view.pitch, roll: view.roll, w: view.size[0], h: view.size[1],
        cx: region.cx, cy: region.cy, rw: region.w, rh: region.h, pull: 0 };
    }
    function blend(a, b, t) {
      var o = { pull: Math.max(a.pull || 0, b.pull || 0) * (1 - Math.abs(t * 2 - 1)) + Math.sin(Math.PI * t) };
      KEYS.forEach(function (k) { o[k] = mix(a[k], b[k], t); });
      return o;
    }
    var T = new THREE.Vector3();
    function place(p) {
      var k = 2 * Math.tan(camera.fov * RAD / 2);
      var d = Math.max(p.w / (p.rw * k * camera.aspect), p.h / (p.rh * k)) * (1 + (p.pull || 0) * 0.22);
      d *= 1 + 0.9 * Math.pow(1 - outCubic(intro.value * 1.15), 2);
      var yaw = p.yaw + orbit.x + look.x * 0.09 - (1 - outCubic(intro.value)) * 0.9, pit = clamp(p.pitch + orbit.y - look.y * 0.06, -1.2, 1.2);
      T.set(p.tx, p.ty, p.tz);
      camera.position.set(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)).multiplyScalar(d).add(T);
      camera.up.set(0, 1, 0); camera.lookAt(T); camera.rotateZ(p.roll);
      camera.setViewOffset(W, H, (0.5 - p.cx) * W, (0.5 - p.cy) * H, W, H);
      scene.fog.near = d * 1.05; scene.fog.far = d * 1.05 + 62;
      var a = Math.sin(p.tx * 0.06 + 1.1);
      sky.uniforms.at.value.set(0.5 + 0.5 * a, clamp(0.16 + p.ty * 0.016, -0.05, 0.6));
    }

    /* ---------- frame ---------- */
    var ratio = 1, cap = 1, slow = 0, count = 0;
    function resize(w, h) {
      W = Math.max(1, w); H = Math.max(1, h);
      ratio = Math.min(root.devicePixelRatio || 1, small ? 1.75 : 2, Math.sqrt(3.4e6 / (W * H))) * cap;
      renderer.setPixelRatio(ratio); renderer.setSize(W, H, false);
      camera.aspect = W / H; camera.updateProjectionMatrix();
      sky.uniforms.aspect.value = W / H; panels.dustScale.value = H * ratio * 1.55; dirty = true;
    }
    // Keep it smooth: if frames run long, lower the resolution first, then drop shadows.
    function govern(dt) {
      if (still || dt > 0.2) return;
      count++; if (dt > 0.024) slow++;
      if (count < 60) return;
      if (slow > 32) {
        if (cap > 0.55) { cap *= 0.82; resize(W, H); }
        else if (sun.castShadow) { sun.castShadow = false; }
      }
      count = slow = 0;
    }

    function frame(dt) {
      var raw = dt; dt = Math.min(dt, 0.05);
      if (still && !dirty) return false;
      dirty = false;
      if (!still) { time.value += dt; if (intro.value < 1) intro.value = Math.min(1, intro.value + dt / 2.9); }
      var t = time.value;
      if (themeMix !== themeGoal) { themeMix = still ? themeGoal : (Math.abs(themeGoal - themeMix) < 0.004 ? themeGoal : damp(themeMix, themeGoal, 5.5, dt)); applyTheme(); }

      if (goal) {
        if (!cur || still) cur = Object.assign({}, goal);
        else { KEYS.forEach(function (k) { cur[k] = damp(cur[k], goal[k], 6.5, dt); }); cur.pull = damp(cur.pull || 0, goal.pull || 0, 6.5, dt); }
      }
      orbit.gx = damp(orbit.gx, 0, orbit.held ? 0 : 1.1, dt); orbit.gy = damp(orbit.gy, 0, orbit.held ? 0 : 1.1, dt);
      orbit.x = damp(orbit.x, orbit.gx, 9, dt); orbit.y = damp(orbit.y, orbit.gy, 9, dt);
      look.x = damp(look.x, hovering ? ndc.x : 0, 3, dt); look.y = damp(look.y, hovering ? ndc.y : 0, 3, dt);
      if (cur) place(cur);
      camera.updateMatrixWorld();

      if (!still) {
        if (globe.lonGoal !== null) {
          var want = (cur ? cur.yaw : 0) - globe.lonGoal * RAD, turn = Math.PI * 2; want += Math.round((globe.spin - want) / turn) * turn;
          globe.spin = damp(globe.spin, want, 2.6, dt) + globe.vel * dt;
        } else globe.spin += (0.13 + globe.vel) * dt;
        globe.vel *= Math.exp(-1.8 * dt);
      } else if (globe.lonGoal !== null) globe.spin = -globe.lonGoal * RAD;

      var ray = null;
      if (hovering && !still) { caster.setFromCamera(ndc, camera); ray = caster.ray; }
      list.forEach(function (P) {
        P.focus = still ? P.goal : damp(P.focus, P.goal, 3.5, dt);
        var k = outCubic(intro.value * 2.1 - P.i * 0.13), f = smooth(P.focus);
        P.group.position.set(P.home.x, P.home.y + Math.sin(t * 0.5 + P.i * 1.7) * 0.16, P.home.z + f * 1.1 - (1 - k) * (30 + P.i * 4));
        P.group.rotation.set((1 - k) * 1.1 + Math.sin(t * 0.37 + P.i) * 0.012, (1 - k) * (P.i % 2 ? 1 : -1) * 1.3 + Math.cos(t * 0.31 + P.i) * 0.016, 0);
        P.group.updateMatrixWorld(true);
        if (P.update) P.update(t, dt, ray);
      });
      renderer.render(scene, camera);
      govern(raw);
      return true;
    }

    applyTheme();
    return {
      pose: pose, blend: blend, resize: resize, frame: frame, small: small,
      goTo: function (p, focus) { goal = p; list.forEach(function (P) { P.goal = (focus && focus[P.name]) || 0; }); dirty = true; },
      current: function () { return cur; },
      setTheme: function (t) { themeGoal = t === "light" ? 1 : 0; dirty = true; },
      setGlobe: function (lon) { globe.lonGoal = lon; },
      point: function (x, y) { hovering = x !== null; if (hovering) ndc.set(x / W * 2 - 1, 1 - y / H * 2); },
      hold: function (on) { orbit.held = on; },
      drag: function (dx, dy, spin) {
        orbit.gx = clamp(orbit.gx - dx / W * (small ? 1.6 : 2.4), -0.85, 0.85); orbit.gy = clamp(orbit.gy + dy / H * 1.5, -0.5, 0.5);
        if (spin) { globe.spin += dx * 0.005; globe.vel = clamp(dx * 0.25, -5, 5); }
        dirty = true;
      },
      info: function () { return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, ratio: ratio, cap: cap, shadows: sun.castShadow, intro: intro.value }; },
      invalidate: function () { dirty = true; }
    };
  }

  root.PortfolioWorld = { create: create, clamp: clamp, smooth: smooth };
})(window);
