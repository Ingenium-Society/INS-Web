// Original INSOC illustrations, authored in metres relative to a six-unit viewport.
// Run from the project root with node scripts/generate-scenes.mjs.
import { mkdir, writeFile } from 'node:fs/promises';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

// The binary exporter uses just the asynchronous Blob reader in Node.
globalThis.FileReader ??= class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};

const cube = new T.BoxGeometry();
const sphere = new T.SphereGeometry(1, 20, 12);
const drum = new T.CylinderGeometry(1, 1, 1, 24);
const cone = new T.ConeGeometry(1, 1, 7);
const white = 0xf2f6ff, dark = 0x112341, gold = 0xffbc4d, alloy = 0xa5bdd5;
const materials = new Map();

function group(parent, name, x = 0, y = 0, z = 0) {
  const node = new T.Group();
  node.name = name;
  node.position.set(x, y, z);
  parent.add(node);
  return node;
}

function part(parent, geometry, color, x, y, z, width = 1, height = 1, depth = 1) {
  if (!materials.has(color)) {
    materials.set(color, new T.MeshStandardMaterial({
      color, roughness: color === dark ? 0.24 : 0.54, metalness: color === alloy ? 0.32 : 0,
    }));
  }
  const mesh = new T.Mesh(geometry, materials.get(color));
  mesh.position.set(x, y, z);
  mesh.scale.set(width, height, depth);
  parent.add(mesh);
  return mesh;
}

const box = (parent, color, ...args) => part(parent, cube, color, ...args);
const ball = (parent, color, ...args) => part(parent, sphere, color, ...args);
function disk(parent, color, x, y, z, radius, thickness) {
  const mesh = part(parent, drum, color, x, y, z, radius, thickness, radius);
  mesh.rotation.x = Math.PI / 2;
  return mesh;
}

function aerospace(scene) {
  const orange = 0xff6925;
  const plane = group(scene, 'Glider');
  // Revolve the fuselage profile from the nose to the narrow tail boom.
  const profile = [[0,-2.6],[.13,-2.54],[.25,-2.34],[.31,-1.9],[.32,-1.45],
    [.31,-.6],[.23,.1],[.14,1.14],[.09,2.21],[.06,2.4],[0,2.42]];
  const hull = new T.LatheGeometry(profile.map(p => new T.Vector2(...p)), 24);
  part(plane, hull, white, 0, 0, 0).rotation.x = Math.PI / 2;
  ball(plane, orange, 0,.215,-1.33, .317,.275,.927);
  ball(plane, dark, 0,.256,-1.34, .296,.308,.83);
  ball(plane, orange, 0,.26,-1.05, .305,.302,.046);
  disk(plane, orange, 0,0,-2.34,.254,.078);
  disk(plane, dark, 0,0,-2.25,.278,.044);

  // A tapered airfoil per paint band. Cross-sections follow the same leading edge.
  function foil(parent, color, start, end) {
    const geometry = cube.clone();
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i) < 0 ? start : end;
      const chord = 1.33 - .277 * x;
      positions.setXYZ(i, x, x * .076 + positions.getY(i) * (.176 - .04 * x),
        -.14 + .15 * x + positions.getZ(i) * chord);
    }
    geometry.computeVertexNormals();
    part(parent, geometry, color, 0,0,0);
  }
  const wing = group(plane, 'Starboard');
  foil(wing, white, 0, 2.28);
  foil(wing, dark, 2.28, 2.38);
  foil(wing, white, 2.38, 2.5);
  foil(wing, orange, 2.5, 3.24);
  box(wing, orange, 3.225,.38,.37, .065,.36,.39).rotation.x = .38;
  box(wing, alloy, 1.51,.172,.49, 1.86,.011,.032).rotation.z = .056;
  const port = wing.clone();
  port.name = 'Port';
  port.scale.x = -1;
  plane.add(port);
  const fin = box(plane, orange, 0,.48,2.06, .114,1.04,.55);
  fin.rotation.x = .43;
  box(plane, white, 0,.9,2.22, 2.11,.08,.44);
  for (const side of [-1,1]) {
    box(plane, orange, side * 1.065,.9,2.22, .225,.084,.444);
    box(plane, dark, side * .062,.58,2.11, .015,.082,.58);
  }

  // Fixed index marks make changes of heading easier to judge.
  const ring = new T.TorusGeometry(3.34, .012, 4, 80);
  part(scene, ring, 0x885040, 0,-.45,0).rotation.x = Math.PI / 2;
  for (let i = 0; i < 36; i++) {
    const t = i * Math.PI / 18;
    box(scene, i === 0 ? orange : i % 9 ? 0xc38661 : white,
      Math.sin(t)*3.21,-.45,-Math.cos(t)*3.21,.045,.03,i % 9 ? .095 : .25).rotation.y = -t;
  }
}

async function save(name, create) {
  const scene = new T.Scene();
  create(scene);
  const glb = await new GLTFExporter().parseAsync(scene, { binary: true });
  await writeFile('public/models/' + name + '.glb', new Uint8Array(glb));
  console.log(name, glb.byteLength, 'bytes');
}

await mkdir('public/models', { recursive: true });
await save('aerospace', aerospace);

function mechatronics(scene) {
  const mint = 0xb4f695, green = 0x51b67b, graphite = 0x21394a;
  const body = group(scene, 'Servo', 0,-.18,-.2);
  box(body, graphite, 0,0,0, 4,3.1,1.75);
  box(body, green, 0,0,.87, 4.08,3.18,.25);
  box(body, dark, 0,0,1, 3.95,3.04,.06);
  box(body, green, 0,0,-.89, 4.04,3.14,.13);
  for (const side of [-1,1]) {
    box(body, green, side * 2.32,0,.54, .64,1.95,.26);
    for (const y of [-.62,.62]) {
      disk(body, alloy, side * 2.34,y,.68,.18,.03);
      disk(body, dark, side * 2.34,y,.71,.12,.04);
    }
    for (const y of [-1.26,1.26]) {
      disk(body, alloy, side * 1.7,y,1.05,.113,.07);
      for (const angle of [0,Math.PI / 2]) {
        box(body, graphite, side * 1.7,y,1.09, .042,.156,.015).rotation.z = angle;
      }
    }
    for (let i = 0; i < 7; i++) {
      box(body, dark, side * 2,.05,-.65 + i * .16, .078,2.47,.083);
    }
  }
  for (let i = -6; i <= 6; i++) {
    box(body, i % 3 ? alloy : mint, i * .198,-1.204,1.046, .077,.28,.036);
  }
  // Shaft, stepped bearing, and the calibrated semicircle behind the horn.
  const dial = group(body, 'Dial', 0,-.33,1.05);
  for (let i = 0; i <= 30; i++) {
    const t = i * Math.PI / 30;
    box(dial, i % 5 ? green : mint, Math.cos(t)*1.52, Math.sin(t)*1.52, 0,
      i % 5 ? .106 : .264, .04,.046).rotation.z = t;
  }
  disk(dial, graphite, 0,0,.075,.83,.15);
  disk(dial, green, 0,0,.19,.69,.11);
  disk(dial, dark, 0,0,.27,.58,.13);
  disk(dial, gold, 0,0,.354,.425,.145);
  const arm = group(dial, 'Horn', 0,0,.5);
  box(arm, white, -1,0,0, 2,.48,.182);
  disk(arm, white, -2,0,0,.24,.182);
  for (let i = 0; i < 5; i++) {
    disk(arm, dark, -2+i*.302,0,.093,.089,.014);
  }
  disk(arm, white, 0,0,0,.385,.205);
  disk(arm, graphite, 0,0,.104,.21,.046);
  disk(arm, alloy, 0,0,.148,.135,.074);
  box(arm, dark, 0,0,.189, .164,.044,.009).rotation.z = .75;

  // Three short insulated leads and a keyed connector.
  const colors = [0x394e6d,0xff6547,gold];
  colors.forEach((color, i) => {
    const z = -.57 + .178 * i;
    const path = new T.CatmullRomCurve3([
      new T.Vector3(1.35,-1.4,z), new T.Vector3(1.67,-1.96,z),
      new T.Vector3(2.52,-1.78,z), new T.Vector3(2.75,-.87,z),
    ]);
    part(body, new T.TubeGeometry(path, 15, .073, 6, false), color, 0,0,0);
    box(body, gold, 2.75,-.17,z, .1,.23,.1);
  });
  box(body, graphite, 2.75,-.596,-.392,.36,.685,.658);
}

function software(scene) {
  const shell = 0x789abf, ink = 0x0b1429, cyan = 0x6ee9ef;
  function panel(parent, color, x, y, z, w, h, d, r) {
    return part(parent, new RoundedBoxGeometry(w, h, d, 1, r), color, x,y,z);
  }
  const base = group(scene, 'Laptop', 0,-1.47,0);
  panel(base, shell, 0,0,0, 5.7,.21,3.33,.09);
  panel(base, alloy, 0,.086,0, 5.69,.1,3.32,.045);
  box(base, dark, 0,0,1.666, .93,.042,.011);
  box(base, dark, 0,.139,.989, 1.966,.012,.957);
  box(base, shell, 0,.147,.989, 1.93,.01,.92);
  box(base, dark, 0,.142,-.545, 5.15,.025,1.856);
  for (let row = 0; row < 6; row++) {
    // Key widths in quarter-key units, with a wide space bar in the last row.
    const widths = row === 5 ? [5,5,5,22,5,5,5,4]
      : [4+row, ...Array(11).fill(4), 8-row];
    let x = -2.534;
    for (const [index, units] of widths.entries()) {
      const w = units * .0905;
      const enter = row === 3 && index === 12;
      box(base, enter ? cyan : 0x304769, x+w/2,.187,-1.295+row*.3, w-.038,.069,.26);
      x += w;
    }
  }
  for (const side of [-1,1]) {
    disk(base, dark, side*1.98,.13,-1.514,.108,.82).rotation.y = Math.PI/2;
    for (const z of [-1,-.68]) box(base, ink, side*2.85,0,z,.015,.077,.216);
  }
  const lid = group(base, 'Lid', 0,.155,-1.535);
  lid.rotation.x = -.167;
  panel(lid, shell, 0,1.65,0, 5.7,3.32,.142,.07);
  panel(lid, ink, 0,1.65,.058, 5.64,3.26,.066,.031);
  disk(lid, shell, 0,3.19,.097,.036,.018);
  disk(lid, cyan, .114,3.19,.097,.015,.018);
  // The live editor replaces the plane material after loading.
  part(lid, new T.PlaneGeometry(5.42,2.97), ink, 0,1.632,.099).name = 'Editor';
  for (const side of [-1,1]) {
    box(lid, white, side*.186,1.65,-.074,.064,.4,.018).rotation.z = side*-.36;
    box(lid, white, side*.186,1.288,-.074,.064,.4,.018).rotation.z = side*.36;
  }
}

function biotech(scene) {
  const grass = 0x6ac781, leaf = 0x26996d, pine = 0x09625a, sand = 0xe0a36f;
  // A soil profile with gravel and exposed roots on the cut faces.
  box(scene, 0x353e55, 0,-1.426,0, 4.4,.218,3.26);
  box(scene, 0x855c4e, 0,-.947,0, 4.4,.74,3.26);
  box(scene, sand, 0,-.474,0, 4.4,.206,3.26);
  box(scene, 0x9d6641, 0,-.02,0, 4.4,.706,3.26);
  box(scene, grass, 0,.395,0, 4.424,.158,3.284);
  const stone = new T.DodecahedronGeometry(.1);
  for (let i = 0; i < 23; i++) {
    const size = .48 + .57 * Math.sin(i*4)**2;
    const y = -.922 + .23*Math.sin(i*29);
    const x = i < 14 ? -1.98 + .302*i : 2.19;
    const z = i < 14 ? 1.62 : -1.44 + .335*(i-14);
    part(scene, stone, i%2 ? sand : 0x473f4c, x,y,z,size,.68*size,size);
  }
  for (const x of [-1.52,-.56,.97,1.77]) {
    box(scene, sand, x,.099,1.632,.044,.504,.014).rotation.z = .14;
    box(scene, sand, x+.098,.053,1.632,.032,.272,.014).rotation.z = .81;
    box(scene, sand, x-.048,.16,1.632,.04,.204,.014).rotation.z = -.51;
  }
  // Scale from the bedrock, keeping the top of the saturated layer horizontal.
  const water = group(scene, 'Water', 0,-1.312,0);
  box(water, 0x148ab9, 0,.79,0, 4.44,1.58,3.3);
  box(water, 0x71eddf, 0,1.586,0, 4.454,.084,3.314);
  for (let i = 0; i < 6; i++) {
    box(water, 0x4fb9d7, -1.83 + .72*i,.48 + .5*(i%2),1.655,.38,.063,.016);
  }
  for (const [x,z,size] of [[-1.53,-.53,.78],[-.63,-.72,1],[.55,-1.02,.76],
    [1.55,-.39,.88],[-1.35,.81,.55],[1.16,.9,.59]]) {
    const tree = group(scene, '', x,.469,z);
    tree.scale.setScalar(size);
    part(tree, drum, 0x764a38, 0,.26,0,.098,.52,.098);
    part(tree, cone, pine, 0,.884,0,.562,1.052,.562);
    part(tree, cone, leaf, 0,1.244,0,.484,1.036,.484);
    part(tree, cone, grass, 0,1.593,0,.36,.975,.36);
  }
  for (const [x,z,r] of [[-.61,.72,.25],[-.35,.96,.175],[.3,-.16,.184],[1.36,.33,.19]]) {
    part(scene, stone, alloy, x,.486,z,r*10,r*7,r*9);
  }
}

await save('mechatronics', mechatronics);
await save('software', software);
await save('biotech', biotech);
