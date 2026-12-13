// Autonomous, illustrative engineering demonstrations. All extra geometry is
// local/procedural; the four authored GLBs remain the base assets.
import * as T from 'three';

type Demo = { root: T.Group; update: (seconds: number) => string; textures: T.Texture[] };
type Step = { name: string; root: T.Group; animate: (time: number) => void };
const TAU = Math.PI * 2;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const white = 0xeaf3ff, alloy = 0xa5bdd5, dark = 0x172a44, gold = 0xffbc4d;
const orange = 0xe97942, green = 0x70bc82, mint = 0x91efb1, cyan = 0x62dce9;

function factory() {
  const materials = new Map<number, T.MeshStandardMaterial>();
  const box = new T.BoxGeometry();
  const sphere = new T.SphereGeometry(1, 16, 10);
  const cylinder = new T.CylinderGeometry(1, 1, 1, 24);
  const cone = new T.ConeGeometry(1, 1, 12);
  function mesh(p: T.Object3D, g: T.BufferGeometry, color: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) {
    let material = materials.get(color);
    if (!material) {
      material = new T.MeshStandardMaterial({ color, roughness: .5, metalness: color === alloy ? .3 : 0 });
      materials.set(color, material);
    }
    const m = new T.Mesh(g, material);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    p.add(m);
    return m;
  }
  return {
    box: (p: T.Object3D, c: number, x: number, y: number, z: number, sx: number, sy: number, sz: number) => mesh(p, box, c, x, y, z, sx, sy, sz),
    ball: (p: T.Object3D, c: number, x: number, y: number, z: number, sx: number, sy: number, sz: number) => mesh(p, sphere, c, x, y, z, sx, sy, sz),
    drum: (p: T.Object3D, c: number, x: number, y: number, z: number, r: number, h: number) => mesh(p, cylinder, c, x, y, z, r, h, r),
    cone: (p: T.Object3D, c: number, x: number, y: number, z: number, r: number, h: number) => mesh(p, cone, c, x, y, z, r, h, r),
  };
}
type Factory = ReturnType<typeof factory>;
function group(parent: T.Object3D, name: string, x = 0, y = 0, z = 0) {
  const node = new T.Group();
  node.name = name;
  node.position.set(x, y, z);
  parent.add(node);
  return node;
}
function required(model: T.Object3D, name: string) {
  const node = model.getObjectByName(name);
  if (!node) throw new Error('Missing scene part: ' + name);
  return node;
}

// Move independent component carriers, rather than mutate geometry or the
// local transforms used by actuators. The inspection quaternion stays outside.
function exploder(root: T.Group) {
  const parts: T.Mesh[] = [];
  root.traverse(node => { if (node instanceof T.Mesh) parts.push(node); });
  const carriers = parts.map((part, i) => {
    const parent = part.parent!;
    const carrier = new T.Group();
    parent.add(carrier);
    carrier.add(part);
    const angle = i * 2.399963;
    const direction = part.position.clone();
    if (direction.lengthSq() < .05) direction.set(Math.cos(angle), Math.sin(angle * .7), Math.sin(angle));
    direction.normalize().multiplyScalar(.42 + .18 * (i % 3));
    return { carrier, direction };
  });
  return (amount: number) => {
    for (const {carrier, direction} of carriers) carrier.position.copy(direction).multiplyScalar(amount);
  };
}
function sequence(stage: T.Group, steps: Step[], duration = 12) {
  const explode = steps.map(step => exploder(step.root));
  return (seconds: number) => {
    const t = seconds % (duration * steps.length);
    const index = Math.floor(t / duration);
    const local = t % duration;
    const assembled = smooth(Math.min(local / 1.1, (duration - local) / 1.1));
    steps.forEach((step, i) => {
      step.root.visible = i === index;
      if (i !== index) return;
      step.root.scale.setScalar(.13 + .87 * assembled);
      explode[i](1 - assembled);
      step.animate(local);
    });
    // The stage remains stationary; inspection is handled by its parent.
    return steps[index].name;
  };
}

// Animated low-count airflow lines. These are stylised flow indicators,
// not a computational fluid dynamics simulation.
function airflow(parent: T.Object3D, width: number, length: number, low = false) {
  const field = group(parent, 'Airflow');
  const material = new T.LineBasicMaterial({ color: 0xadddf6, transparent: true, opacity: .42, depthWrite: false });
  const lines: T.Line[] = [];
  for (let i = 0; i < 20; i++) {
    const x = ((i % 10) / 9 - .5) * width;
    const y = low ? .35 + Math.floor(i / 10) * .65 : -.14 + Math.floor(i / 10) * .72;
    const points = Array.from({ length: 9 }, (_, j) => {
      const z = j * .12;
      return new T.Vector3(x + Math.sin(j / 8 * Math.PI) * x * .045, y + Math.sin(j / 8 * Math.PI) * .13, z);
    });
    const line = new T.Line(new T.BufferGeometry().setFromPoints(points), material);
    field.add(line);
    lines.push(line);
  }
  return (t: number) => {
    lines.forEach((line, i) => {
      line.position.z = ((t * (low ? 2.8 : 3.6) + i * .619) % length) - length / 2;
    });
  };
}

function mechanical(model: T.Group, f: Factory): Demo {
  const root = new T.Group();
  const flight = group(root, 'Flight');
  flight.add(model);
  const plane = required(model, 'Glider');
  const wind = airflow(flight, 6.1, 6.8);
  const car = group(root, 'Automotive');
  const chassis = group(car, 'Chassis');
  f.box(chassis, dark, 0,-.52,0, 2.25,.43,4.7);
  f.box(chassis, orange, 0,-.15,-.2, 2.42,.6,4.72);
  f.box(chassis, orange, 0,.16,-1.5, 2.32,.37,1.58);
  f.box(chassis, dark, 0,.52,.23, 1.89,.72,1.87);
  f.box(chassis, alloy, 0,.88,.27, 1.72,.13,1.38);
  f.box(chassis, 0x658fa9, 0,.6,-.68, 1.72,.47,.08).rotation.x = -.35;
  f.box(chassis, 0x658fa9, 0,.57,1.13, 1.72,.42,.08).rotation.x = .32;
  for (const side of [-1,1]) {
    f.box(chassis, white, side*.77,-.11,-2.57, .53,.14,.08);
    f.box(chassis, 0xff6451, side*.77,-.11,2.18, .5,.15,.09);
    f.box(chassis, alloy, side*1.21,-.02,.15,.04,.07,.37);
  }
  const wheels: T.Group[] = [];
  for (const x of [-1.18,1.18]) for (const z of [-1.48,1.48]) {
    const wheel = group(car, 'Wheel', x,-.7,z);
    f.drum(wheel, 0x111d2b, 0,0,0,.61,.43).rotation.z = Math.PI/2;
    f.drum(wheel, alloy, Math.sign(x)*.23,0,0,.4,.07).rotation.z = Math.PI/2;
    f.box(wheel,dark,Math.sign(x)*.27,0,0,.05,.68,.075);
    f.box(wheel,dark,Math.sign(x)*.27,0,0,.05,.075,.68);
    wheels.push(wheel);
    const strut = f.drum(car, gold,x*.83,-.25,z,.085,.69);
    strut.rotation.z = Math.sign(x)*.24;
  }
  const carWind = airflow(car, 3.2, 6.4, true);

  const drive = group(root, 'Transmission');
  f.box(drive, dark, 0,-1.47,0, 5.65,.25,3.18);
  function gear(x: number, z: number, radius: number, teeth: number) {
    const node = group(drive, 'Gear', x,-.62,z);
    f.drum(node, alloy,0,0,0,radius*.89,.36);
    f.drum(node, dark,0,.01,0,radius*.43,.4);
    f.drum(node, gold,0,.13,0,.21,.64);
    for (let i=0;i<teeth;i++) {
      const a = i * TAU / teeth;
      const tooth = f.box(node, orange, Math.cos(a)*radius,0,Math.sin(a)*radius,.31,.34,radius*.37);
      tooth.rotation.y = -a;
    }
    return node;
  }
  const a = gear(-1.25,0,1.0,12), b = gear(.55,0,.77,9);
  const crank = group(drive,'Crank',1.72,-.58,0);
  f.drum(crank,gold,0,0,0,.39,.29);
  f.drum(crank,alloy,.27,.21,0,.12,.28);
  const rod = f.box(drive,alloy,1.72,-.3,.75,.16,.16,1.3);
  const piston = group(drive,'Piston',1.72,-.3,1.2);
  f.box(piston,orange,0,0,0,.62,.55,.46);
  f.box(drive,dark,1.72,-.61,1.21,.83,.17,1.24);
  f.box(drive,alloy,1.72,-.3,1.64,.92,.92,.12);

  const update = sequence(root, [
    { name:'Flight mechanics', root:flight, animate(t) {
      plane.rotation.z = Math.sin(t * .83)*.16;
      plane.rotation.x = Math.sin(t * .64)*.065;
      plane.position.y = Math.sin(t*1.7)*.09;
      wind(t);
    }},
    { name:'Automotive dynamics', root:car, animate(t) {
      chassis.position.y = Math.sin(t*4)*.065;
      chassis.rotation.z = Math.sin(t*1.6)*.035;
      wheels.forEach((w,i) => { w.rotation.x = -t*5; w.position.y = -.7 + Math.sin(t*4+i)*.035; });
      carWind(t);
    }},
    { name:'Gears and reciprocating motion', root:drive, animate(t) {
      a.rotation.y = t*1.7; b.rotation.y = -t*1.7*12/9 + .14;
      crank.rotation.y = t*3.1;
      const travel = Math.cos(t*3.1)*.22;
      piston.position.z = 1.2 + travel;
      rod.position.z = .75+travel*.5;
      rod.rotation.y = Math.sin(t*3.1)*.22;
    }},
  ]);
  return {root, update, textures:[]};
}

function mechatronics(model: T.Group, f: Factory): Demo {
  const root = new T.Group();
  const pcb = group(root,'Control board');
  f.box(pcb,0x285d50,0,-.54,0,4.9,.21,3.45);
  for (const x of [-2.12,2.12]) for (const z of [-1.38,1.38]) {
    f.drum(pcb,alloy,x,-.39,z,.12,.08);
    f.drum(pcb,dark,x,-.34,z,.065,.035);
  }
  f.box(pcb,dark,0,-.32,0,1.29,.23,1.25);
  f.box(pcb,alloy,0,-.17,0,.84,.055,.82);
  const pulses: T.Mesh[] = [];
  for (let i=0;i<9;i++) {
    const z = -.99+i*.24;
    for (const sign of [-1,1]) {
      f.box(pcb,gold,sign*.77,-.38,z,.27,.075,.105);
      f.box(pcb,0x83c98d,sign*1.35,-.421,z,1.12,.025,.035);
      f.box(pcb,dark,sign*2.05,-.28,z,.17,.28,.17);
      pulses.push(f.ball(pcb,mint,sign*.9,-.32,z,.07,.07,.07));
    }
  }
  for (const z of [-1.1,1.08]) {
    f.box(pcb,alloy,-1.16,-.28,z,.59,.32,.48);
    f.box(pcb,dark,1.13,-.25,z,.56,.39,.54);
    f.drum(pcb,cyan,1.6,-.16,z,.13,.52);
  }
  const servo = group(root,'Actuation');
  servo.add(model);
  const horn = required(model,'Horn');
  const signal = f.ball(servo,mint,2.75,-1,0,.10,.10,.10);
  const arm = group(root,'Robot');
  f.box(arm,dark,0,-1.71,0,5.52,.22,3.7);
  f.drum(arm,alloy,0,-1.4,0,.73,.4);
  const turret = group(arm,'Turret',0,-1.16,0);
  f.drum(turret,green,0,.17,0,.59,.43);
  const shoulder = group(turret,'Shoulder',0,.39,0);
  f.drum(shoulder,gold,0,0,0,.28,.48).rotation.x=Math.PI/2;
  f.box(shoulder,green,0,.74,0,.48,1.48,.49);
  const elbow = group(shoulder,'Elbow',0,1.48,0);
  f.drum(elbow,gold,0,0,0,.28,.50).rotation.x=Math.PI/2;
  f.box(elbow,alloy,0,.66,0,.36,1.32,.41);
  const wrist = group(elbow,'Gripper',0,1.32,0);
  f.box(wrist,dark,0,.08,0,.48,.24,.55);
  const fingers = [-1,1].map(s => f.box(wrist,mint,s*.21,.33,0,.11,.47,.22));
  const tip = group(wrist,'Tool center',0,.43,0);
  const parcel = f.box(arm,gold,0,0,0,.37,.36,.37);
  const pickup = new T.Vector3(), drop = new T.Vector3();
  const current = new T.Vector3();
  function pose(yaw: number, sh: number, el: number) {
    turret.rotation.y = yaw; shoulder.rotation.z = sh; elbow.rotation.z = el;
    arm.updateWorldMatrix(true,true);
  }
  function toolPosition(out: T.Vector3) {
    tip.getWorldPosition(out);
    arm.worldToLocal(out);
    return out;
  }
  pose(0,-1.03,-1.21); toolPosition(pickup);
  pose(0,1.03,1.21); toolPosition(drop);
  // The pads are at the calculated tool endpoints.
  for (const p of [pickup,drop]) f.box(arm,dark,p.x,p.y-.3,p.z,.66,.17,.69);
  function robot(t: number) {
    const p = (t % 9)/9;
    const lift = smooth((p-.12)/.18);
    const transfer = smooth((p-.30)/.25);
    const lower = smooth((p-.55)/.15);
    const reset = smooth((p-.78)/.22);
    const side = mix(-1,1,transfer);
    const bend = mix(1,.34,lift)*(1-lower)+lower;
    let sh = side * (1.03*bend), el = side*(1.21*bend);
    sh = mix(sh,-1.03,reset); el=mix(el,-1.21,reset);
    pose(0,sh,el);
    const holding = p >= .12 && p < .73;
    fingers.forEach((finger,i)=>finger.position.x=(i ? 1 : -1)*(holding ? .145 : .24));
    if (p < .12) parcel.position.copy(pickup);
    else if (holding) parcel.position.copy(toolPosition(current));
    else parcel.position.copy(drop);
    parcel.scale.set(.37,.36,.37).multiplyScalar(p>.92 ? 1-smooth((p-.92)/.08) : p<.035 ? smooth(p/.035) : 1);
  }
  const update = sequence(root, [
    {name:'Sensors and control circuits',root:pcb,animate(t) {
      pulses.forEach((pulse,i)=>{
        const sign=i%2 ? 1 : -1;
        pulse.position.x=sign*(.88+((t*1.7+i*.12)%1.09));
        pulse.scale.setScalar(.055+.025*Math.sin(t*5+i));
      });
    }},
    {name:'Electronic actuation',root:servo,animate(t) {
      horn.rotation.z = -(.5+.43*Math.sin(t*1.7))*Math.PI;
      signal.position.set(2.75-.8*((t*1.4)%1),-1.5+.32*Math.sin(t*3),.15);
    }},
    {name:'Robotic pick and place',root:arm,animate:robot},
  ]);
  return {root,update,textures:[]};
}

function software(model: T.Group): Demo {
  const root = new T.Group();
  root.add(model);
  const screen = required(model,'Editor');
  if (!(screen instanceof T.Mesh)) throw new Error('Missing laptop display');
  const display = document.createElement('canvas');
  display.width=1080; display.height=600;
  const ctx=display.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  const texture=new T.CanvasTexture(display);
  texture.colorSpace=T.SRGBColorSpace;
  texture.minFilter=T.LinearFilter;
  texture.generateMipmaps=false;
  screen.material=new T.MeshBasicMaterial({map:texture});
  const views = [
    { title:'Software development', tab:'main.py', lines:[
      'from statistics import mean', '', 'def read_sensor(samples):',
      '    return {"avg": mean(samples)}','',
      'result = read_sensor([18, 23, 19])','print(result)','# {"avg": 20.0}',
    ]},
    { title:'API and networking', tab:'HTTP / API client', lines:[
      '$ curl localhost:8000/api/data','> GET /api/data HTTP/1.1',
      '< HTTP/1.1 200 OK','< Content-Type: application/json','',
      '{ "sensor": "soil-moisture",','  "reading": 42, "status": "ok" }',
      'Response received  |  24 ms',
    ]},
    { title:'Language model inference', tab:'LLM / local simulation', lines:[
      '> Explain the sensor trend.','',
      'The moisture level is stable.','A small increase follows rainfall.',
      'More readings would help confirm','the longer-term trend.','',
      '[simulated streamed output]',
    ]},
    { title:'Infrastructure and testing', tab:'terminal / build', lines:[
      '$ pnpm build','✓ Compile modules','✓ Generate pages',
      '$ pnpm test','✓ API contract  ✓ Unit tests','',
      'CPU  18%   RAM  256 MB','All services operational',
    ]},
  ];
  let previous=-1;
  function update(seconds: number) {
    const index=Math.floor(seconds/10)%views.length;
    const view=views[index];
    const local=seconds%10;
    const frame=Math.floor(local*12);
    if (previous===index*120+frame) return view.title;
    previous=index*120+frame;
    ctx!.fillStyle='#0c1932';ctx!.fillRect(0,0,1080,600);
    ctx!.fillStyle='#233655';ctx!.fillRect(0,0,1080,76);
    ['#ff7b78','#ffcc71','#85dcad'].forEach((color,i)=>{
      ctx!.fillStyle=color;ctx!.beginPath();ctx!.arc(36+i*36,38,11,0,TAU);ctx!.fill();
    });
    ctx!.font='34px monospace';ctx!.fillStyle='#d8eaff';ctx!.fillText(view.tab,164,50);
    ctx!.font='bold 38px monospace';
    let remaining=Math.floor(local*34);
    view.lines.forEach((line,row)=>{
      const visible=line.slice(0,Math.max(0,remaining));remaining-=line.length+2;
      const y=132+row*58;
      ctx!.fillStyle='#6b86a9';ctx!.fillText(String(row+1),24,y);
      ctx!.fillStyle=/^[#<✓[]/.test(line)?'#9de6a6':/^[>$]/.test(line)?'#71e7ff':/^(def|from|import)/.test(line)?'#d3a4ff':'#edf5ff';
      ctx!.fillText(visible,94,y);
    });
    ctx!.fillStyle='#294264';ctx!.fillRect(0,560,1080,40);
    ctx!.font='24px monospace';ctx!.fillStyle='#9de6a6';
    ctx!.fillText('ILLUSTRATIVE LOCAL DEMO    /    '+(index+1)+' OF 4',26,588);
    texture.needsUpdate=true;
    return view.title;
  }
  return {root,update,textures:[texture]};
}

function ecosystem(model: T.Group, f: Factory): Demo {
  const root=new T.Group();
  root.add(model);
  const water=required(model,'Water');
  // The authored static trees are groups planted at the terrain surface.
  // Replace them visually with procedural plants, without altering the GLB.
  model.traverse(node=>{
    if (!(node instanceof T.Mesh) && node.children.length>=3 && Math.abs(node.position.y-.469)<.005) node.visible=false;
  });
  const plants: {stem:T.Group; seed:T.Mesh; roots:T.Group; delay:number}[]=[];
  const positions=[[-1.5,-.53,.80],[-.6,-.7,1],[.55,-1.0,.76],[1.48,-.35,.88],[-1.3,.8,.55],[1.15,.87,.62]];
  positions.forEach(([x,z,size],i)=>{
    const plant=group(root,'Plant',x,.469,z);
    const seed=f.ball(plant,gold,0,.035,0,.095,.055,.075);
    const stem=group(plant,'Growth');
    f.drum(stem,0x896644,0,.56,0,.055,1.12);
    for (let j=0;j<5;j++) {
      const angle=j*2.39996+i;
      const leaf=f.ball(stem,j%2?0x26996d:0x82cd81,Math.cos(angle)*.22,.35+j*.20,Math.sin(angle)*.22,.34,.10,.16);
      leaf.rotation.y=-angle;leaf.rotation.z=(j%2?1:-1)*.36;
    }
    f.ball(stem,0x4fbf82,0,1.25,0,.22,.29,.22);
    // Cutaway roots are visible on the front soil face.
    const roots=group(root,'Roots',x,.36,1.655);
    for (let j=0;j<3;j++) {
      const line=f.box(roots,0xe5b982,(j-1)*.07,-.20,0,.025,.44,.025);
      line.rotation.z=(j-1)*.44;
    }
    stem.scale.setScalar(size);
    plants.push({stem,seed,roots,delay:i*.65});
  });
  const cloud=group(root,'Clouds',0,2.19,0);
  for (let i=0;i<5;i++) f.ball(cloud,0xb5d2de,(i-2)*.36,.04*Math.sin(i*2),0,.45,.19,.30);
  const sun=f.ball(root,0xffcc71,1.72,2.28,-.58,.22,.22,.22);
  const rain=group(root,'Rain');
  const drops=Array.from({length:24},(_,i)=>f.box(rain,0x75cbe9,((i*1.73)%3.8)-1.9,0,((i*1.37)%2.5)-1.25,.025,.19,.025));
  const seeds=group(root,'Renewal');
  const falling=Array.from({length:8},(_,i)=>f.ball(seeds,gold,(i-3.5)*.44,0,.23*Math.sin(i*2),.055,.045,.055));
  function update(seconds: number) {
    const t=seconds%45;
    const decay=smooth((t-34)/9);
    plants.forEach(({stem,seed,roots,delay},i)=>{
      const size=positions[i][2];
      const growth=smooth((t-2-delay)/16)*(1-decay);
      stem.visible=growth>.012;
      stem.scale.setScalar(Math.max(.001,size*growth));
      stem.rotation.z=Math.sin(t*1.2+i)*.045*growth;
      roots.scale.set(.3+.7*growth,Math.max(.001,growth),1);
      roots.visible=growth>.012;
      seed.visible=growth<.16 || t>40;
    });
    const rainAmount=smooth((t-19)/2)*(1-smooth((t-28)/2));
    const waterLevel=.34+.45*smooth((t-21)/8)-.45*smooth((t-32)/12);
    water.scale.y=waterLevel;
    cloud.visible=t>15&&t<32;
    cloud.scale.setScalar(Math.max(.01,smooth((t-15)/3)*(1-smooth((t-29)/3))));
    cloud.position.x=Math.sin(t*.3)*.38;
    sun.position.y=2.16+.12*Math.sin(t*TAU/45);
    rain.visible=rainAmount>.01;
    drops.forEach((drop,i)=>{drop.position.y=.53+((2.2-t*3.6+i*.269)%1.65+1.65)%1.65;});
    seeds.visible=t>31&&t<40;
    falling.forEach((seed,i)=>{seed.position.y=.48+Math.max(0,1.1-(t-31-i*.17)*.22);seed.position.z=.35*Math.sin(i+t);});
    return t<5?'Germination':t<19?'Ecosystem growth':t<30?'Rainfall and groundwater recharge':t<40?'Seed dispersal and renewal':'Regeneration';
  }
  return {root,update,textures:[]};
}

export function createShowcase(model: T.Group, id: string): Demo {
  const f=factory();
  switch(id) {
    case 'aerospace': return mechanical(model,f);
    case 'mechatronics': return mechatronics(model,f);
    case 'software': return software(model);
    case 'biotech': return ecosystem(model,f);
    default: throw new Error('Unknown division: '+id);
  }
}
