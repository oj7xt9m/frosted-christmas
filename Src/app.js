import * as THREE from "three";

const root = document.querySelector("#experience");
const ui = document.querySelector("#ui");
const ctx = ui.getContext("2d");
const button = document.querySelector("#action");
const status = document.querySelector("#status");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const RAMP = " .:-=+*#%@";
const C = { night: 0x030812, ice: 0xeaf8ff, blue: 0x9edff2, green: 0x719b82 };
let renderer, scene, camera, target, depth, atlas, post, postCamera, postScene, shader;
let gift, lid, flower, petals = [], snow, width = 1, height = 1, dpr = 1, cell = 8;
let state = "ready", entered = performance.now(), last = 0, raf = 0;

function atlasTexture() {
  const tile = 64, c = document.createElement("canvas");
  c.width = tile * RAMP.length; c.height = tile;
  const g = c.getContext("2d");
  g.fillStyle = "#fff"; g.font = "bold 48px monospace";
  g.textAlign = "center"; g.textBaseline = "middle";
  [...RAMP].forEach((v, i) => g.fillText(v, i * tile + tile / 2, tile / 2));
  const t = new THREE.CanvasTexture(c);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false;
  return t;
}
function mat(color, roughness = .35, metalness = .2) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}
function initRenderer() {
  renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  root.prepend(renderer.domElement);
  scene = new THREE.Scene(); scene.background = new THREE.Color(C.night);
  camera = new THREE.PerspectiveCamera(38, 1, .1, 50);
  camera.position.set(0, 2.4, 10); camera.lookAt(0, 1, 0);
  scene.add(new THREE.HemisphereLight(0xcfeaff, 0x111b2a, 1.5));
  const key = new THREE.DirectionalLight(0xeaf8ff, 2.7); key.position.set(-4, 7, 5); scene.add(key);
  const rim = new THREE.PointLight(0x8bdcff, 25, 12); rim.position.set(3, 3, -2); scene.add(rim);
}
function buildGift() {
  gift = new THREE.Group(); scene.add(gift);
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.25, 1.9), mat(0xd9eaf1, .28, .32));
  body.position.y = .68; gift.add(body);
  const ribbon = mat(0x9edff2, .25, .4);
  const band = new THREE.Mesh(new THREE.BoxGeometry(.25, 1.28, 1.94), ribbon); band.position.y = .68; gift.add(band);
  const cross = new THREE.Mesh(new THREE.BoxGeometry(2.38, .2, 1.94), mat(0xf4fbff, .25, .35)); cross.position.y = .76; gift.add(cross);
  lid = new THREE.Group(); lid.position.set(0, 1.35, -.94); gift.add(lid);
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.5, .24, 2.02), mat(0xf0f8fb, .24, .35));
  top.position.set(0, .12, 1.01); lid.add(top);
  const topBand = new THREE.Mesh(new THREE.BoxGeometry(.25, .25, 2.02), ribbon);
  topBand.position.set(0, .12, 1.01); lid.add(topBand);
  const bow = new THREE.Group(); bow.position.set(0, .32, 1.01); lid.add(bow);
  [-1, 1].forEach(s => {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(.3, .07, 12, 36, Math.PI * 1.65), mat(0xd8f2fb, .22, .35));
    loop.scale.set(1, .7, .5); loop.rotation.z = s * .48; loop.position.x = s * .22; bow.add(loop);
  });
  const knot = new THREE.Mesh(new THREE.SphereGeometry(.12, 18, 14), mat(0xf7fdff, .2, .4)); bow.add(knot);
  gift.position.y = -.1;
}
function petalGeometry() {
  const p = [], uv = [], ix = [], rows = 18, cols = 12;
  for (let y = 0; y <= rows; y++) for (let x = 0; x <= cols; x++) {
    const t = y / rows, u = x / cols * 2 - 1;
    const w = Math.pow(Math.sin(Math.PI * t), .72) * .35;
    p.push(u * w, t * .82, .12 * Math.sin(t * Math.PI) + .16 * u * u * Math.sin(t * Math.PI) - .08 * t);
    uv.push(x / cols, t);
  }
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const a = y * (cols + 1) + x, b = a + cols + 1;
    ix.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix); g.computeVertexNormals(); return g;
}
function buildFlower() {
  flower = new THREE.Group(); scene.add(flower); flower.position.set(0, .35, 0);
  const geo = petalGeometry();
  for (let layer = 0; layer < 3; layer++) {
    const n = layer === 0 ? 5 : 7;
    for (let i = 0; i < n; i++) {
      const pivot = new THREE.Group();
      pivot.rotation.y = i / n * Math.PI * 2 + layer * .42;
      pivot.rotation.z = -.5 + layer * .08;
      pivot.position.y = 1.22 + layer * .04;
      const petal = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
        color: layer ? 0xe4f3f8 : 0xf9fdff, roughness: .28, metalness: .08,
        side: THREE.DoubleSide, emissive: 0x28485c, emissiveIntensity: .12
      }));
      petal.scale.setScalar(layer ? 1.05 + layer * .1 : .8);
      pivot.add(petal); flower.add(pivot); petals.push({ pivot, layer });
    }
  }
  const centre = new THREE.Mesh(new THREE.SphereGeometry(.2, 22, 18), mat(0xe7f5fa, .3, .18));
  centre.position.y = 1.24; flower.add(centre);
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.05, 0), new THREE.Vector3(.05, .5, -.02),
    new THREE.Vector3(-.08, -.2, .03), new THREE.Vector3(.02, -.85, 0)
  ]);
  flower.add(new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 32, .045, 8, false), mat(0x679879, .5, .04)));
  for (let i = 0; i < 3; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), mat(0x719b82, .48, .04));
    leaf.scale.set(.18, .5, .055); leaf.position.set(i % 2 ? -.24 : .22, .05 - i * .36, 0);
    leaf.rotation.z = i % 2 ? -.8 : .8; flower.add(leaf);
  }
  // Secondary glyph points are attached to the flower and follow petal geometry.
  const points = [];
  for (let i = 0; i < 260; i++) {
    const t = .12 + (i % 19) / 22, u = ((Math.floor(i / 19) % 9) / 4 - 1) * .7;
    const w = Math.pow(Math.sin(Math.PI * t), .72) * .35;
    points.push(u * w, t * .82, .12 * Math.sin(t * Math.PI) + .16 * u * u * Math.sin(t * Math.PI) - .08 * t);
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  flower.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xbcecff, size: .025, transparent: true, opacity: .85 })));
  flower.scale.setScalar(.001); flower.visible = false;
}
function buildSnow() {
  const n = Math.min(480, Math.max(120, Math.round(width * height / 2400))), a = [];
  for (let i = 0; i < n; i++) a.push((Math.random() - .5) * 12, Math.random() * 8 - 1, (Math.random() - .5) * 8);
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(a, 3));
  snow = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xc9eaff, size: .026, transparent: true, opacity: .65 }));
  scene.add(snow);
}
function buildPost() {
  atlas = atlasTexture();
  target = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  depth = new THREE.DepthTexture(1, 1); depth.type = THREE.UnsignedIntType; target.depthTexture = depth;
  shader = new THREE.ShaderMaterial({
    uniforms: { tScene: { value: target.texture }, tGlyphs: { value: atlas }, tDepth: { value: depth },
      resolution: { value: new THREE.Vector2(1, 1) }, cellSize: { value: cell }, glyphCount: { value: RAMP.length } },
    vertexShader: "varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position,1.0);}",
    fragmentShader: "precision highp float; uniform sampler2D tScene; uniform sampler2D tGlyphs; uniform sampler2D tDepth; uniform vec2 resolution; uniform float cellSize; uniform float glyphCount; varying vec2 vUv; void main(){vec2 c=floor(gl_FragCoord.xy/cellSize);vec2 b=(c*cellSize+cellSize*.5)/resolution;vec2 p=cellSize/resolution;vec3 col=texture2D(tScene,b).rgb*.4+texture2D(tScene,b+vec2(p.x*.3,0.)).rgb*.15+texture2D(tScene,b-vec2(p.x*.3,0.)).rgb*.15+texture2D(tScene,b+vec2(0.,p.y*.3)).rgb*.15+texture2D(tScene,b-vec2(0.,p.y*.3)).rgb*.15;float lum=dot(col,vec3(.2126,.7152,.0722));float id=floor(clamp(lum,0.,1.)*(glyphCount-1.));vec2 q=fract(gl_FragCoord.xy/cellSize);float mask=texture2D(tGlyphs,vec2((id+q.x)/glyphCount,q.y)).a;float d=texture2D(tDepth,b).r;float dx=abs(texture2D(tDepth,b+vec2(p.x,0.)).r-texture2D(tDepth,b-vec2(p.x,0.)).r);float dy=abs(texture2D(tDepth,b+vec2(0.,p.y)).r-texture2D(tDepth,b-vec2(0.,p.y)).r);float edge=step(.003,dx+dy)*step(.00001,d);vec3 ink=mix(col,vec3(.72,.88,.98),edge*.45);gl_FragColor=vec4(ink*smoothstep(.06,.28,mask),1.);}"
  });
  postScene = new THREE.Scene(); postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), shader));
}
function resize() {
  width = Math.max(1, root.clientWidth); height = Math.max(1, root.clientHeight);
  dpr = Math.min(devicePixelRatio || 1, width < 600 ? 1.25 : 1.7);
  if (!renderer) return;
  renderer.setPixelRatio(dpr); renderer.setSize(width, height, false);
  camera.aspect = width / height; camera.fov = height > width ? 40 : 34;
  camera.position.set(0, height > width ? 2.5 : 2.2, height > width ? 11 : 9.8);
  camera.lookAt(0, 1, 0); camera.updateProjectionMatrix();
  const rw = Math.max(1, Math.round(width * dpr)), rh = Math.max(1, Math.round(height * dpr));
  target.setSize(rw, rh); depth.image.width = rw; depth.image.height = rh;
  cell = width < 480 ? 8.5 : width < 900 ? 8 : 7;
  shader.uniforms.resolution.value.set(rw, rh); shader.uniforms.cellSize.value = cell;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  ui.width = Math.round(width * ratio); ui.height = Math.round(height * ratio);
  ui.style.width = width + "px"; ui.style.height = height + "px";
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}
function glyphButton(label) {
  ctx.clearRect(0, 0, width, height);
  if (!label) return;
  const size = Math.max(13, Math.min(18, width * .04));
  ctx.font = "bold " + size + "px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const tw = ctx.measureText(label).width + size * 2, th = size * 2.3, x = width / 2, y = height - Math.max(65, height * .105);
  ctx.strokeStyle = "rgba(190,230,247,.6)"; ctx.lineWidth = 1; ctx.strokeRect(x - tw / 2, y - th / 2, tw, th);
  ctx.fillStyle = "#eaf8ff";
  for (let yy = y - size * .45; yy < y + size * .45; yy += 3.5)
    for (let xx = x - ctx.measureText(label).width / 2; xx < x + ctx.measureText(label).width / 2; xx += 4)
      ctx.fillText(RAMP[Math.abs(Math.floor(xx * 7 + yy * 11)) % RAMP.length], xx, yy);
}
function updateButton() {
  const label = state === "ready" ? "READY" : state === "gift" ? "OPEN" : state === "final" ? "ACCEPT" : "";
  button.disabled = !label; button.setAttribute("aria-label", label || "Animation in progress");
  glyphButton(label);
}
function setState(next) { state = next; entered = performance.now(); updateButton(); }
function ease(t) { t = THREE.MathUtils.clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function render(now) {
  raf = requestAnimationFrame(render);
  if (document.hidden || now - last < (width < 600 ? 30 : 18)) return;
  const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
  const t = (now - entered) / 1000, open = ease(t / (reduced ? .15 : 1.8));
  if (state === "ready" || state === "gift") {
    gift.visible = true; flower.visible = false; lid.rotation.x = 0;
    gift.position.y = -.1 + Math.sin(now * .0008) * .025;
  } else if (state === "opening") {
    lid.rotation.x = -open * 1.42; gift.scale.setScalar(1 - open * .12);
    flower.visible = true; flower.scale.setScalar(Math.max(.001, ease((t - .45) / (reduced ? .2 : 1.35))));
    flower.position.y = .35 + ease(t / 2) * .3;
    petals.forEach(({ pivot, layer }) => pivot.rotation.z = -.5 + open * (.38 + layer * .08));
    if (t > (reduced ? .4 : 2.55)) setState("message");
  } else if (state === "message" || state === "final" || state === "accepted") {
    gift.visible = true; flower.visible = true; flower.scale.setScalar(1); flower.position.y = .65;
    const bloom = ease(t / (reduced ? .1 : 1.25));
    petals.forEach(({ pivot, layer }) => pivot.rotation.z = -.5 + bloom * (.48 + layer * .08));
    flower.rotation.y += dt * .12;
    if (state === "message" && t > (reduced ? .2 : 1.35)) setState("final");
  }
  const pos = snow.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let y = pos.getY(i) - dt * (.2 + (i % 6) * .035);
    if (y < -1.2) y = 7;
    pos.setY(i, y);
  }
  pos.needsUpdate = true;
  renderer.setRenderTarget(target); renderer.render(scene, camera); renderer.setRenderTarget(null);
  renderer.render(postScene, postCamera);
}
function click() {
  if (state === "ready") setState("gift");
  else if (state === "gift") setState("opening");
  else if (state === "final") {
    setState("accepted"); button.disabled = true; status.textContent = "Merry Christmas";
  }
}
button.addEventListener("click", click);
document.addEventListener("visibilitychange", () => { if (!document.hidden) last = performance.now(); });
try {
  initRenderer(); buildGift(); buildFlower(); buildSnow(); buildPost(); resize();
  new ResizeObserver(resize).observe(root); setState("ready"); requestAnimationFrame(render);
} catch (error) {
  console.error(error); status.textContent = "WebGL is unavailable in this browser.";
  status.className = "fallback";
}
