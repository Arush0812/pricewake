import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

function build(kind) {
  const root = new T.Group();
  const ink = 0x10182d,
    silver = 0xcdd8fa,
    blue = 0x4b79ff,
    violet = 0x9172fa,
    cream = 0xffeee1,
    orange = 0xff833c;
  function mesh(group, shape, color, x, y, z, metal = 0.16, rough = 0.35) {
    const obj = new T.Mesh(
      shape,
      new T.MeshStandardMaterial({ color, metalness: metal, roughness: rough }),
    );
    obj.position.set(x, y, z);
    group.add(obj);
    return obj;
  }
  function box(g, x, y, z, w, h, d, r, c, m) {
    return mesh(g, new RoundedBoxGeometry(w, h, d, 5, r), c, x, y, z, m);
  }
  function disk(g, x, y, z, r, h, color, m) {
    const o = mesh(g, new T.CylinderGeometry(r, r, h, 72), color, x, y, z, m);
    o.rotation.x = Math.PI / 2;
    return o;
  }
  const ring = (g, x, y, z, r, t, c, arc = 2 * Math.PI) =>
    mesh(g, new T.TorusGeometry(r, t, 20, 80, arc), c, x, y, z);
  if (kind === "headphones") {
    ring(root, 0, 0.17, 0, 1.02, 0.128, silver, Math.PI).scale.z = 1.8;
    const band = ring(root, 0, 0.17, 0, 0.924, 0.105, 0x334884, 2.39);
    band.rotation.z = 0.375;
    band.scale.z = 1.9;
    for (const s of [-1, 1]) {
      const ear = new T.Group();
      root.add(ear);
      ear.position.set(s * 0.99, -0.53, 0);
      ear.rotation.z = -s * 0.22;
      box(ear, 0, 0.52, 0, 0.19, 0.73, 0.27, 0.07, silver, 0.72);
      box(ear, 0, 0.73, 0, 0.25, 0.22, 0.32, 0.06, blue);
      box(ear, -s * 0.22, 0, 0, 0.36, 1.29, 1.08, 0.18, ink);
      box(ear, 0, 0, 0, 0.34, 1.32, 1.12, 0.16, silver, 0.55);
      box(ear, s * 0.129, 0, 0, 0.22, 1.21, 1.01, 0.11, blue, 0.42);
      const face = new T.Group();
      ear.add(face);
      face.rotation.y = (s * Math.PI) / 2;
      disk(face, 0, 0, 0.25, 0.36, 0.04, 0x2b4dbe, 0.5);
      ring(face, 0, 0, 0.28, 0.332, 0.014, 0x8cdeff);
      for (let i = -1; i <= 1; i++)
        box(
          face,
          i * 0.087,
          0,
          0.28,
          0.043,
          i === 0 ? 0.34 : 0.18,
          0.02,
          0.01,
          cream,
        );
      for (let i = 0; i < 5; i++)
        disk(face, (i - 2) * 0.043, -0.474, 0.246, 0.012, 0.01, ink);
    }
    root.rotation.set(0.26, -0.66, -0.26);
  } else if (kind === "watch") {
    const strap = ring(root, 0, 0, -0.48, 1.02, 0.104, violet);
    strap.rotation.y = Math.PI / 2;
    strap.scale.set(0.85, 1.28, 4.4);
    for (const s of [-1, 1])
      box(root, 0, s * 0.88, 0.17, 0.92, 0.54, 0.28, 0.13, violet);
    box(root, 0, 0, 0.34, 1.58, 1.89, 0.46, 0.23, silver, 0.82);
    box(root, 0, 0, 0.47, 1.53, 1.84, 0.34, 0.17, ink);
    box(root, 0.82, 0.24, 0.35, 0.17, 0.37, 0.26, 0.08, 0x9eaadd, 0.75);
    for (const [i, c] of [0xff5f97, 0xb5fe53, 0x4ceaff].entries()) {
      const r = 0.54 - i * 0.139;
      ring(root, 0, 0, 0.65, r, 0.056, 0x263351);
      ring(root, 0, 0, 0.656, r, 0.057, c, 5.51 - i * 0.84).rotation.z = 1.57;
    }
    for (let i = 0; i < 12; i++) {
      const t = (Math.PI * i) / 6;
      disk(
        root,
        0.65 * Math.sin(t),
        0.65 * Math.cos(t),
        0.65,
        0.018,
        0.01,
        cream,
      );
    }
    root.rotation.set(0.22, -0.51, -0.32);
  } else if (kind === "camera") {
    box(root, 0, 0, 0, 2.4, 1.93, 1, 0.32, cream);
    box(root, 0, -0.48, 0.036, 2.43, 1.04, 1.05, 0.28, orange);
    box(root, -0.83, 0.34, 0.47, 0.48, 1.19, 0.33, 0.16, orange);
    box(root, 0.59, 0.66, 0.48, 0.67, 0.32, 0.12, 0.06, silver);
    for (let i = -2; i <= 2; i++)
      box(root, 0.59 + 0.09 * i, 0.66, 0.55, 0.028, 0.21, 0.02, 0.009, cream);
    box(root, -0.26, 0.67, 0.49, 0.33, 0.26, 0.13, 0.05, ink);
    disk(root, -0.86, 0.36, 0.64, 0.166, 0.09, cream);
    disk(root, -0.86, 0.36, 0.7, 0.13, 0.05, 0xe54a28);
    for (const [i, c] of [
      cream,
      ink,
      silver,
      ink,
      0x163157,
      0x10152f,
    ].entries())
      disk(
        root,
        0.19,
        -0.18,
        0.56 + i * 0.085,
        0.714 - 0.085 * i,
        0.12,
        c,
        0.4,
      );
    ring(root, 0.19, -0.18, 0.994, 0.35, 0.017, 0x91c1fe);
    disk(root, 0.093, -0.059, 1.06, 0.065, 0.012, 0xa0d8ff);
    root.rotation.set(0.22, -0.47, 0.14);
  } else {
    box(root, 0, 0, 0, 1.94, 1.78, 1.85, 0.09, blue);
    box(root, 0, 0.66, 0, 2.02, 0.45, 1.93, 0.07, 0x8baaff);
    box(root, 0, 0.01, 0, 0.4, 1.8, 1.96, 0.03, 0x6ef7dc);
    box(root, 0, 0, 0, 2.04, 1.8, 0.41, 0.03, 0x6ef7dc);
    root.rotation.set(0.37, -0.58, -0.12);
  }
  return root;
}
export function renderProduct(canvas, kind) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  if (!gl) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  renderer.setSize(512, 512, false);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1.65, 1.65, 1.65, -1.65, 0.1, 20);
  camera.position.z = 6;
  const room = new RoomEnvironment(),
    pmrem = new T.PMREMGenerator(renderer);
  const env = pmrem.fromScene(room, 0.04);
  scene.environment = env.texture;
  room.dispose();
  pmrem.dispose();
  const pivot = new T.Group();
  pivot.add(build(kind));
  scene.add(pivot);
  const rim = new T.DirectionalLight(0xacebff, 2.1);
  rim.position.set(2, 4, -3);
  scene.add(rim);
  const key = new T.DirectionalLight(0xfff6f0, 1.25);
  key.position.set(-3, 4, 5);
  scene.add(key);
  let frame,
    tx = 0,
    ty = 0;
  pivot.rotation.y = -0.46;
  function paint() {
    pivot.rotation.x += (tx - pivot.rotation.x) * 0.16;
    pivot.rotation.y += (ty - pivot.rotation.y) * 0.16;
    renderer.render(scene, camera);
    frame =
      Math.abs(tx - pivot.rotation.x) + Math.abs(ty - pivot.rotation.y) > 0.002
        ? requestAnimationFrame(paint)
        : null;
  }
  function move(e) {
    const r = canvas.getBoundingClientRect();
    tx = e ? ((e.clientY - r.top) / r.height - 0.5) * 0.65 : 0;
    ty = e ? ((e.clientX - r.left) / r.width - 0.5) * 1.9 : 0;
    if (!frame) paint();
  }
  const leave = () => move(null);
  paint();
  canvas.style.opacity = "1";
  canvas.parentElement.style.backgroundSize = "0px";
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerleave", leave);
  return () => {
    cancelAnimationFrame(frame);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerleave", leave);
    canvas.parentElement.style.backgroundSize = "";
    pivot.traverse((o) => {
      if (o.isMesh) {
        o.geometry.dispose();
        o.material.dispose();
      }
    });
    env.dispose();
    renderer.dispose();
  };
}
