import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { profile } from '../content/profile';
import { projects as allProjects } from '../content/projects';
import { experience } from '../content/experience';
import { certifications } from '../content/certifications';
import { levelLabel } from '../content/skills';
import { real } from '../lib/content';
import { topSkillTitles, skillGroupTitles } from '../data/catalog';
import { Engine, thud, blip, audio } from '../lib/sound';
import { FIX_SECONDS } from './mission';
import { L } from '../i18n';
import {
  PALETTE, mat, floorText, labelSprite, crateTexture, medalTexture, shieldShape, heartShape, extrude,
  seeded, rackFrontTexture, rackBackTexture, floorTexture, videoWallTexture, signTexture,
} from './helpers';

export interface Callbacks {
  onZone: (zone: Zone | null) => void;
  /** First time the player touches the controls (starts the mission timer). */
  onFirstDrive: () => void;
  onOpen: (titleId: string) => void;
  /** Fix progress at the target station, 0..1 (0 when the car leaves). */
  onFixProgress: (p: number) => void;
  /** The target station has been fixed. */
  onFixed: (zoneId: string) => void;
}
export type StationState = 'down' | 'fixed' | 'idle';
export interface Zone { id: string; x: number; z: number; r: number; kicker: string; title: string }
type Key = 'up' | 'down' | 'left' | 'right' | 'brake' | 'boost';

const FIXED = 1 / 60;
const HALL = 30;                 // the hall is 60 x 60, centred on the origin
const RACK = { w: 2.4, h: 4.2, d: 3.6 };
const ROWS = [                   // rack rows: z position and which way the doors face
  { z: -15, face: 1 },           // row A: doors face south, onto the cold aisle at z = -9
  { z: -3, face: -1 },           // row B: doors face north (same cold aisle)
  { z: 9, face: 1 },             // row C: doors face south, onto the loading area
];
const SLOT_X = Array.from({ length: 8 }, (_, i) => 5.3 + i * 2.44);   // per side, mirrored for x < 0
const SPAWN = { x: 0, z: 22 };

const job = (i: number) => experience[i];
/** The hall has three project racks: the first three projects. */
const projects = allProjects.slice(0, 3);

/** Stations in the hall. Ids match src/data/catalog.ts and the mission in mission.ts. */
function zoneList(): Zone[] {
  const z: Zone[] = [];
  z.push({ id: 'about:me', x: 0, z: -22.5, r: 2.4, kicker: L('NOC', 'Leitstand'), title: L('About me', 'Über mich') });
  if (job(0)) z.push({ id: `experience:${job(0).id}`, x: -14.5, z: -9, r: 2.3, kicker: real(job(0).role) ?? L('Experience', 'Erfahrung'), title: job(0).company });
  if (job(1)) z.push({ id: `experience:${job(1).id}`, x: -14.5, z: 14.6, r: 2.3, kicker: real(job(1).role) ?? L('Experience', 'Erfahrung'), title: job(1).company });
  projects.forEach((p, i) => z.push({ id: `project:${p.id}`, x: 7.7 + i * 7.3, z: -9, r: 2.3, kicker: `${L('Project', 'Projekt')} ${p.number}`, title: p.title }));
  z.push({ id: 'cert:rhcsa', x: -21.5, z: 21.5, r: 2.4, kicker: L('Secure cage', 'Sicherheitskäfig'), title: certifications.map(c => c.short).join(' · ') });
  if (skillGroupTitles[0]) z.push({ id: skillGroupTitles[0].id, x: 15.5, z: 20, r: 2.4, kicker: L('Test bench', 'Testbank'), title: L('Skills', 'Skills') });
  z.push({ id: 'contact:me', x: 23.5, z: -23, r: 2.4, kicker: L('Core network', 'Kernnetz'), title: L('Contact', 'Kontakt') });
  return z;
}

export class World {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private sun: THREE.DirectionalLight;
  private physics: CANNON.World;
  private vehicle!: CANNON.RaycastVehicle;
  private chassis!: CANNON.Body;
  private carMesh = new THREE.Group();
  private wheelMeshes: THREE.Object3D[] = [];
  private glow: THREE.MeshStandardMaterial[] = [];
  private antenna!: THREE.Object3D;
  private dynamic: { mesh: THREE.Object3D; body: CANNON.Body }[] = [];
  private spinners: { obj: THREE.Object3D; speed: number; bob?: number; baseY?: number }[] = [];
  private pads: { zone: Zone; ring: THREE.Mesh; fill: THREE.Mesh; label: THREE.Sprite }[] = [];
  private clickable: THREE.Object3D[] = [];
  private leds!: THREE.InstancedMesh;
  private ledColors: THREE.Color[] = [];
  private ledOn: boolean[] = [];
  private keys = new Set<Key>();
  private touch = new Set<Key>();
  private steer = 0;
  private zoom = 1;
  private camTarget = new THREE.Vector3();
  private activeZone: Zone | null = null;
  private drove = false;
  private target: Zone | null = null;
  private beacon!: THREE.Mesh;
  private arrow!: THREE.Group;
  private paused = false;
  private upsideTime = 0;
  private time = 0;
  private raf = 0;
  private last = 0;
  private engine = new Engine(2.2);
  private zones = zoneList();
  private ray = new THREE.Raycaster();
  private down = { x: 0, y: 0, t: 0 };
  private disposed = false;
  private lowEnd: boolean;
  /** Shared uniforms for the see-through effect on racks and walls. */
  private see = { uCar: { value: new THREE.Vector3() }, uCam: { value: new THREE.Vector3() } };
  private hemi!: THREE.HemisphereLight;
  private alarm = 1;
  private alarms = new Map<string, { group: THREE.Group; bulb: THREE.MeshStandardMaterial; beam: THREE.Mesh; state: StationState }>();
  private fixP = 0;
  private wall!: THREE.MeshBasicMaterial;
  private wallTex: { incident?: THREE.Texture; ok?: THREE.Texture } = {};
  private map: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; frame: number } | null = null;

  constructor(private host: HTMLElement, private cb: Callbacks) {
    this.lowEnd = matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency ?? 8) <= 4;
    this.renderer = new THREE.WebGLRenderer({ antialias: !this.lowEnd, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.lowEnd ? 1.5 : 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    host.appendChild(this.renderer.domElement);

    const bg = 0x07090b;
    this.scene.background = new THREE.Color(bg);
    this.scene.fog = new THREE.Fog(bg, 48, 100);
    this.camera = new THREE.PerspectiveCamera(34, 1, 1, 300);

    this.hemi = new THREE.HemisphereLight(0xb4cbe8, 0x15171a, 1.05);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xe4eeff, 1.7);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(this.lowEnd ? 1024 : 2048, this.lowEnd ? 1024 : 2048);
    const sc = this.sun.shadow.camera;
    sc.left = sc.bottom = -24; sc.right = sc.top = 24; sc.near = 1; sc.far = 80;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun, this.sun.target);

    this.physics = new CANNON.World({ gravity: new CANNON.Vec3(0, -22, 0) });
    this.physics.broadphase = new CANNON.SAPBroadphase(this.physics);
    this.physics.allowSleep = true;
    this.physics.defaultContactMaterial.friction = 0.35;
    this.physics.defaultContactMaterial.restitution = 0.12;

    this.resize();
    if (location.search.includes('debug')) (window as unknown as { __world: World }).__world = this;
  }

  /** Waits for fonts so canvas text uses them, then builds the hall. */
  async init() {
    try { await Promise.race([document.fonts.load('700 64px Geist'), new Promise(r => setTimeout(r, 2500))]); } catch { /* fallback font */ }
    this.buildRoom();
    this.buildRacks();
    this.buildCar();
    this.buildZones();
    this.buildNoc();
    this.buildExperience();
    this.buildProjects();
    this.buildCage();
    this.buildTestBench();
    this.buildCore();
    this.buildProps();
    this.buildGuide();
    this.buildAlarms();
    this.bind();
    this.render();
  }

  start() {
    this.place(SPAWN.x, SPAWN.z, 0);
    const p = this.chassis.position;
    this.camTarget.set(p.x, 0, p.z);
    this.last = performance.now();
    this.loop();
  }

  startAudio() { this.engine.start(); }

  /** Point the arrow and the light beacon at a zone (null hides them). */
  setTarget(zoneId: string | null) {
    this.target = zoneId ? this.zones.find(z => z.id === zoneId) ?? null : null;
    this.beacon.visible = this.arrow.visible = !!this.target;
    if (this.target) this.beacon.position.set(this.target.x, 9, this.target.z);
  }

  /** Broken systems flash a red rotating beacon; fixed ones show a steady green light. */
  setStation(zoneId: string, state: StationState) {
    const a = this.alarms.get(zoneId);
    if (!a) return;
    a.state = state;
    a.group.visible = state !== 'idle';
    a.beam.visible = state === 'down';
    a.bulb.emissive.setHex(state === 'down' ? 0xff2a2a : 0x3ef08f);
  }

  /** 1 = full incident (red light, red LEDs, alarm on the video wall), 0 = all clear. */
  setAlarm(level: number) {
    this.alarm = THREE.MathUtils.clamp(level, 0, 1);
    const t = level > 0 ? this.wallTex.incident : this.wallTex.ok;
    if (t && this.wall.map !== t) { this.wall.map = t; this.wall.needsUpdate = true; }
  }

  /** Draw a live minimap (rotated to match the camera) into this canvas every few frames. */
  attachMinimap(canvas: HTMLCanvasElement | null) {
    const ctx = canvas?.getContext('2d');
    this.map = canvas && ctx ? { canvas, ctx, frame: 0 } : null;
  }

  /** Back to the loading bay, ready for another run. */
  respawn() { this.place(SPAWN.x, SPAWN.z, 0); this.drove = false; }
  setPaused(p: boolean) { this.paused = p; if (p) this.keys.clear(); }
  setTouch(k: Key, on: boolean) { if (on) this.touch.add(k); else this.touch.delete(k); }
  openActive() { if (this.activeZone) { blip(880); this.cb.onOpen(this.activeZone.id); } }

  reset() {
    const p = this.chassis.position;
    this.place(THREE.MathUtils.clamp(p.x, -HALL + 3, HALL - 3), THREE.MathUtils.clamp(p.z, -HALL + 3, HALL - 3), this.heading());
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.engine.stop();
    this.unbind();
    this.scene.traverse(o => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose?.();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      mats.forEach(x => { (x as THREE.MeshStandardMaterial).map?.dispose(); x.dispose(); });
    });
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  // ------------------------------------------------------------------ helpers

  private addStatic(mesh: THREE.Object3D | null, shape: CANNON.Shape, pos: [number, number, number], quat?: CANNON.Quaternion) {
    const body = new CANNON.Body({ mass: 0, shape, position: new CANNON.Vec3(...pos) });
    if (quat) body.quaternion.copy(quat);
    this.physics.addBody(body);
    if (mesh) {
      mesh.position.set(...pos);
      if (quat) mesh.quaternion.set(quat.x, quat.y, quat.z, quat.w);
      this.scene.add(mesh);
    }
    return body;
  }

  private addDynamic(mesh: THREE.Object3D, body: CANNON.Body) {
    body.allowSleep = true;
    body.sleepSpeedLimit = 0.25;
    body.sleepTimeLimit = 0.6;
    body.linearDamping = 0.15;
    body.angularDamping = 0.2;
    this.physics.addBody(body);
    this.scene.add(mesh);
    this.dynamic.push({ mesh, body });
    mesh.position.copy(body.position as unknown as THREE.Vector3);
    mesh.quaternion.copy(body.quaternion as unknown as THREE.Quaternion);
    body.sleep();
    return body;
  }

  /**
   * Racks and walls between the camera and the car dissolve around it
   * (dithered discard), so the car is never hidden.
   */
  private seeThrough<M extends THREE.Material>(m: M): M {
    m.onBeforeCompile = shader => {
      shader.uniforms.uCar = this.see.uCar;
      shader.uniforms.uCam = this.see.uCam;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vSeeW;')
        .replace('#include <project_vertex>', `#include <project_vertex>
          vec4 seeW = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            seeW = instanceMatrix * seeW;
          #endif
          vSeeW = (modelMatrix * seeW).xyz;`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vSeeW;\nuniform vec3 uCar;\nuniform vec3 uCam;')
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          {
            vec3 seeDir = normalize(uCar - uCam);
            float along = dot(vSeeW - uCam, seeDir);
            float off = length(vSeeW - (uCam + seeDir * along));
            if (along < length(uCar - uCam) - 1.0) {
              float k = smoothstep(4.6, 2.6, off);
              float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
              if (n < k * 0.92) discard;
            }
          }`);
    };
    m.customProgramCacheKey = () => 'see-through';
    return m;
  }

  // ------------------------------------------------------------------ build

  private buildRoom() {
    const tex = floorTexture();
    tex.repeat.set(HALL, HALL);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(HALL * 2, HALL * 2), mat(0xffffff, { map: tex, roughness: 0.9 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
    // A thick box rather than CANNON.Plane: the vehicle's suspension raycasts
    // go through the SAP broadphase, which can't handle an infinite plane.
    this.addStatic(null, new CANNON.Box(new CANNON.Vec3(HALL + 4, 1, HALL + 4)), [0, -1, 0]);

    // walls: tall at the back (north, west), low at the front so they never block the view
    const wallMat = this.seeThrough(mat(0x1a1d21, { roughness: 0.95 }));
    const wall = (w: number, h: number, d: number, x: number, z: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      m.receiveShadow = true;
      this.addStatic(m, new CANNON.Box(new CANNON.Vec3(w / 2, Math.max(h, 2) / 2, d / 2)), [x, h / 2, z]);
    };
    wall(HALL * 2 + 1, 6, 1, 0, -HALL - 0.5);
    wall(1, 6, HALL * 2 + 1, -HALL - 0.5, 0);
    wall(HALL * 2 + 1, 0.8, 1, 0, HALL + 0.5);
    wall(1, 0.8, HALL * 2 + 1, HALL + 0.5, 0);

    // yellow safety lines along the rack fronts, and the loading-bay box
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xd4a72c, transparent: true, opacity: 0.7 });
    const line = (x: number, z: number, w: number, d: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lineMat);
      m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); this.scene.add(m);
    };
    ROWS.forEach(r => [-1, 1].forEach(s => {
      line(s * 14.15, r.z + RACK.d / 2 + 0.35, 19.6, 0.12);
      line(s * 14.15, r.z - RACK.d / 2 - 0.35, 19.6, 0.12);
    }));
    line(0, SPAWN.z - 3.2, 9, 0.14); line(0, SPAWN.z + 3.2, 9, 0.14); line(-4.5, SPAWN.z, 0.14, 6.4); line(4.5, SPAWN.z, 0.14, 6.4);

    // cooling units along the south wall
    const crac = mat(0x9aa1aa, { roughness: 0.6 });
    [-18, 18].forEach(x => {
      const g = new THREE.Group();
      const b = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 1.8), crac); b.position.y = 1.5; b.castShadow = true; b.receiveShadow = true;
      const v = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.4, 0.05), mat(0x2a2e33)); v.position.set(0, 1.9, -0.92);
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.35, 0.05), new THREE.MeshBasicMaterial({ color: 0x3ef08f })); p.position.set(-2, 0.8, -0.92);
      g.add(b, v, p);
      g.position.set(x, 0, 28.6); this.scene.add(g);
      this.addStatic(null, new CANNON.Box(new CANNON.Vec3(3, 1.5, 0.9)), [x, 1.5, 28.6]);
    });

    // floor markings
    const txt = (lines: string[], x: number, z: number, h = 1.4, alpha = 0.3) => { const t = floorText(lines, { height: h, alpha, color: '#9fb3c8' }); t.position.set(x, 0.015, z); this.scene.add(t); };
    txt(L(['DRIVE WITH  W A S D  OR ARROWS', 'SPACE BRAKE  ·  SHIFT BOOST  ·  R RESET'], ['FAHREN MIT  W A S D  ODER PFEILTASTEN', 'LEERTASTE BREMSE  ·  SHIFT BOOST  ·  R RESET']), 0, 26.4, 0.62, 0.45);
    txt([L('LOADING BAY', 'LADEZONE')], 0, 17.4, 1, 0.25);
    txt([L('COLD AISLE', 'KALTGANG')], -24, -9, 1.1);
    txt([L('COLD AISLE', 'KALTGANG')], 26.5, -9, 0.9);
    txt([L('HOT AISLE', 'WARMGANG')], -24, 3, 1.1);
    txt([L('NOC', 'LEITSTAND')], -8, -24, 2);
    txt([L('CORE NETWORK', 'KERNNETZ')], 21, -27.6, 1);
    txt([L('SECURE CAGE', 'SICHERHEITSKÄFIG')], -23, 13.6, 1);
    txt([L('TEST BENCH', 'TESTBANK')], 22, 15, 1);
  }

  private buildRacks() {
    // which rack slots are taken by the special (station) racks
    const special = new Set<string>();
    const mark = (x: number, row: number) => { const { side, i } = this.slot(x); special.add(`${row}:${side}:${i}`); };
    if (job(0)) mark(-14.5, 0);
    if (job(1)) mark(-14.5, 2);
    projects.forEach((_, i) => mark(7.7 + i * 7.3, 0));

    const VARIANTS = 4;
    const side = this.seeThrough(mat(0x1a1d21, { roughness: 0.7, metalness: 0.3 }));
    const top = this.seeThrough(mat(0x22262b, { roughness: 0.8 }));
    const backs = this.seeThrough(mat(0xffffff, { map: rackBackTexture(3), roughness: 0.8 }));
    const geo = new THREE.BoxGeometry(RACK.w, RACK.h, RACK.d);
    const groups: { x: number; z: number; face: number }[][] = Array.from({ length: VARIANTS }, () => []);
    let n = 0;
    ROWS.forEach((row, r) => [-1, 1].forEach(s => SLOT_X.forEach((sx, i) => {
      if (special.has(`${r}:${s}:${i}`)) return;
      groups[n++ % VARIANTS].push({ x: s * sx, z: row.z, face: row.face });
    })));

    const dummy = new THREE.Object3D();
    const ledSpots: THREE.Vector3[] = [];
    const rand = seeded(11);
    groups.forEach((list, v) => {
      const front = this.seeThrough(mat(0xffffff, { map: rackFrontTexture(20 + v), roughness: 0.6, metalness: 0.2 }));
      const inst = new THREE.InstancedMesh(geo, [side, side, top, top, front, backs], list.length);
      inst.castShadow = true; inst.receiveShadow = true;
      list.forEach((p, i) => {
        dummy.position.set(p.x, RACK.h / 2, p.z);
        dummy.rotation.set(0, p.face > 0 ? 0 : Math.PI, 0);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
        for (let k = 0; k < 9; k++) {
          const lx = -0.8 + rand() * 0.5, ly = 0.5 + rand() * 3.3;
          ledSpots.push(new THREE.Vector3(p.x + lx * p.face, ly, p.z + (RACK.d / 2 + 0.02) * p.face));
        }
      });
      this.scene.add(inst);
    });

    // one collider per half-row
    ROWS.forEach(row => [-1, 1].forEach(s => {
      const x0 = SLOT_X[0] - RACK.w / 2, x1 = SLOT_X[SLOT_X.length - 1] + RACK.w / 2;
      this.addStatic(null, new CANNON.Box(new CANNON.Vec3((x1 - x0) / 2, RACK.h / 2, RACK.d / 2)), [s * (x0 + x1) / 2, RACK.h / 2, row.z]);
    }));

    // cable trays above the rows
    const tray = this.seeThrough(mat(0xc79a1e, { roughness: 0.6, metalness: 0.4 }));
    ROWS.forEach(row => [-1, 1].forEach(s => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.12, 0.8), tray);
      m.position.set(s * 14.15, RACK.h + 0.55, row.z); m.castShadow = true; this.scene.add(m);
    }));

    // blinking LEDs on the rack doors (instanced, unlit so they glow)
    const ledMat = new THREE.MeshBasicMaterial({ toneMapped: false });
    this.leds = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.06, 0.03), ledMat, ledSpots.length);
    const palette = [new THREE.Color(0x3ef08f), new THREE.Color(0x3ef08f), new THREE.Color(0x3ef08f), new THREE.Color(0x5aa9ff), new THREE.Color(0xffb547)];
    ledSpots.forEach((p, i) => {
      dummy.position.copy(p); dummy.rotation.set(0, 0, 0); dummy.updateMatrix();
      this.leds.setMatrixAt(i, dummy.matrix);
      const c = palette[Math.floor(rand() * palette.length)].clone().multiplyScalar(2.2);
      this.ledColors.push(c); this.ledOn.push(true);
      this.leds.setColorAt(i, c);
    });
    this.scene.add(this.leds);
  }

  /** The rack slot (side of the centre aisle, index) nearest to x. */
  private slot(x: number) {
    const side = Math.sign(x) || 1, ax = Math.abs(x);
    const i = SLOT_X.reduce((best, sx, j) => (Math.abs(sx - ax) < Math.abs(SLOT_X[best] - ax) ? j : best), 0);
    return { side, i };
  }

  /** A highlighted rack standing in a row slot, for a station. */
  private stationRack(x: number, row: number, label: string, accent: number) {
    const { side, i } = this.slot(x);
    const r = ROWS[row];
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(RACK.w, RACK.h, RACK.d), [
      this.seeThrough(mat(0x1a1d21, { metalness: 0.3, roughness: 0.7 })), this.seeThrough(mat(0x1a1d21, { metalness: 0.3, roughness: 0.7 })),
      this.seeThrough(mat(0x22262b)), this.seeThrough(mat(0x22262b)),
      this.seeThrough(mat(0xffffff, { map: rackFrontTexture(77 + Math.round(x), label), roughness: 0.6 })), this.seeThrough(mat(0xffffff, { map: rackBackTexture(9) })),
    ]);
    body.castShadow = body.receiveShadow = true;
    const edge = mat(0x000000, { emissive: new THREE.Color(accent), emissiveIntensity: 1.4 });
    this.glow.push(edge);
    const stripL = new THREE.Mesh(new THREE.BoxGeometry(0.06, RACK.h - 0.3, 0.04), edge); stripL.position.set(-RACK.w / 2 + 0.06, 0, RACK.d / 2 + 0.02);
    const stripR = stripL.clone(); stripR.position.x = RACK.w / 2 - 0.06;
    g.add(body, stripL, stripR);
    g.position.set(side * SLOT_X[i], RACK.h / 2, r.z);
    g.rotation.y = r.face > 0 ? 0 : Math.PI;
    this.scene.add(g);
    return { x: side * SLOT_X[i], z: r.z, face: r.face };
  }

  private buildCar() {
    // physics: RaycastVehicle, forward is -Z
    this.chassis = new CANNON.Body({ mass: 150 });
    this.chassis.addShape(new CANNON.Box(new CANNON.Vec3(0.78, 0.28, 1.25)), new CANNON.Vec3(0, 0.05, 0));
    this.chassis.angularDamping = 0.5;
    this.chassis.linearDamping = 0.05;
    this.chassis.allowSleep = false;
    this.vehicle = new CANNON.RaycastVehicle({ chassisBody: this.chassis, indexRightAxis: 0, indexUpAxis: 1, indexForwardAxis: 2 });
    const wheel = {
      radius: 0.44, directionLocal: new CANNON.Vec3(0, -1, 0), suspensionStiffness: 34, suspensionRestLength: 0.34,
      frictionSlip: 2.6, dampingRelaxation: 2.4, dampingCompression: 4.6, maxSuspensionForce: 1e5, rollInfluence: 0.04,
      axleLocal: new CANNON.Vec3(1, 0, 0), maxSuspensionTravel: 0.32, customSlidingRotationalSpeed: -30, useCustomSlidingRotationalSpeed: true,
      chassisConnectionPointLocal: new CANNON.Vec3(),
    };
    [[-0.86, -0.88], [0.86, -0.88], [-0.86, 0.88], [0.86, 0.88]].forEach(([x, z]) => {
      wheel.chassisConnectionPointLocal = new CANNON.Vec3(x, -0.05, z);
      this.vehicle.addWheel({ ...wheel });
    });
    this.vehicle.addToWorld(this.physics);
    this.chassis.addEventListener('collide', (e: { contact: CANNON.ContactEquation }) => {
      const v = Math.abs(e.contact.getImpactVelocityAlongNormal());
      if (v > 2.5) thud(Math.min(v / 10, 1.5));
    });

    // RC buggy: low shell, canopy, roll bar, rear wing, camera dome, and the release crate it carries
    const b = new THREE.Group();
    const plate = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.14, 2.5, 2, 0.05), mat(0x15171a)); plate.position.y = -0.16;
    const shell = new THREE.Mesh(new RoundedBoxGeometry(1.36, 0.36, 2.05, 4, 0.16), mat(PALETTE.teal, { roughness: 0.35, metalness: 0.1 })); shell.position.set(0, 0.08, -0.05);
    const nose = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.2, 0.5, 3, 0.08), mat(PALETTE.tealDark)); nose.position.set(0, 0, -1.1);
    const canopy = new THREE.Mesh(new RoundedBoxGeometry(0.78, 0.3, 0.86, 3, 0.12), mat(0x0d1014, { roughness: 0.15, metalness: 0.4 })); canopy.position.set(0, 0.36, -0.2);
    const bar = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 8, 20, Math.PI), mat(0x2a2d31)); bar.position.set(0, 0.3, 0.3);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.05, 0.46), mat(PALETTE.coral)); wing.position.set(0, 0.78, 1.04);
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.3), mat(0x2a2d31)); wingL.position.set(-0.5, 0.52, 1.0);
    const wingR = wingL.clone(); wingR.position.x = 0.5;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), mat(0x0d1014, { roughness: 0.1, metalness: 0.6 })); dome.position.set(0, 0.48, -0.66);
    const crate = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.34, 0.5, 2, 0.04), mat(0x1c1f23)); crate.position.set(0, 0.42, 0.42);
    const crateGlow = mat(0x000000, { emissive: new THREE.Color(0x3ee6c4), emissiveIntensity: 1.8 });
    this.glow.push(crateGlow);
    const crateBand = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.52), crateGlow); crateBand.position.set(0, 0.44, 0.42);
    b.add(plate, shell, nose, canopy, bar, wing, wingL, wingR, dome, crate, crateBand);
    const lightMat = mat(0xffffff, { emissive: new THREE.Color(0xfff1c4), emissiveIntensity: 2 });
    const tailMat = mat(0x000000, { emissive: new THREE.Color(0xff3b3b), emissiveIntensity: 2 });
    [-0.4, 0.4].forEach(x => {
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.04), lightMat); h.position.set(x, 0.02, -1.36);
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.07, 0.04), tailMat); t.position.set(x, 0.08, 1.03);
      b.add(h, t);
    });
    this.antenna = new THREE.Group();
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.1), mat(0x1c1f23)); stick.position.y = 0.55;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), mat(PALETTE.coral)); tip.position.y = 1.1;
    this.antenna.add(stick, tip);
    this.antenna.position.set(0.52, 0.2, 0.82);
    b.add(this.antenna);
    b.traverse(o => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.carMesh.add(b);
    this.scene.add(this.carMesh);

    // knobby tyres with teal rims
    const tire = new THREE.CylinderGeometry(0.44, 0.44, 0.42, 20).rotateZ(Math.PI / 2);
    const rim = new THREE.CylinderGeometry(0.24, 0.24, 0.44, 12).rotateZ(Math.PI / 2);
    const knob = new THREE.BoxGeometry(0.43, 0.06, 0.08);
    for (let i = 0; i < 4; i++) {
      const g = new THREE.Group();
      const t = new THREE.Mesh(tire, mat(0x15171a, { roughness: 0.95 })); t.castShadow = true;
      const r = new THREE.Mesh(rim, mat(PALETTE.teal, { metalness: 0.4, roughness: 0.4 }));
      g.add(t, r);
      for (let k = 0; k < 10; k++) {
        const kn = new THREE.Mesh(knob, mat(0x101113));
        const a = (k / 10) * Math.PI * 2;
        kn.position.set(0, Math.cos(a) * 0.44, Math.sin(a) * 0.44); kn.rotation.x = -a;
        g.add(kn);
      }
      this.scene.add(g);
      this.wheelMeshes.push(g);
    }
  }

  private buildZones() {
    this.zones.forEach(zone => {
      const ring = new THREE.Mesh(new THREE.RingGeometry(zone.r - 0.22, zone.r, 48), new THREE.MeshBasicMaterial({ color: 0x5b6470, transparent: true, opacity: 0.8 }));
      const fill = new THREE.Mesh(new THREE.CircleGeometry(zone.r - 0.22, 48), new THREE.MeshBasicMaterial({ color: PALETTE.teal, transparent: true, opacity: 0.12 }));
      [ring, fill].forEach(m => { m.rotation.x = -Math.PI / 2; m.position.set(zone.x, 0.02, zone.z); m.renderOrder = 2; this.scene.add(m); });
      const label = labelSprite(zone.kicker, zone.title);
      label.position.set(zone.x, 2.6, zone.z);
      label.userData.titleId = zone.id;
      this.scene.add(label);
      this.clickable.push(label);
      this.pads.push({ zone, ring, fill, label });
    });
  }

  private clickableTree(o: THREE.Object3D, id: string) {
    o.traverse(c => { if ((c as THREE.Mesh).isMesh) { c.userData.titleId = id; this.clickable.push(c); } });
  }

  /** NOC: desk with monitors facing the video wall, which carries the name. */
  private buildNoc() {
    this.wallTex.ok = videoWallTexture(profile.name, profile.headline, profile.heroLine.join(' '));
    this.wallTex.incident = videoWallTexture(profile.name, profile.headline, profile.heroLine.join(' '), true);
    this.wall = new THREE.MeshBasicMaterial({ map: this.wallTex.incident, toneMapped: false });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(22, 5.5), this.wall);
    screen.position.set(0, 3.1, -HALL + 0.02);
    this.scene.add(screen);
    this.clickableTree(screen, 'about:me');

    const desk = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(9, 0.12, 1.6), mat(0x2a2e33)); top.position.y = 1.05;
    const front = new THREE.Mesh(new THREE.BoxGeometry(9, 1, 0.1), mat(0x1c1f23)); front.position.set(0, 0.5, 0.75);
    desk.add(top, front);
    const monMat = new THREE.MeshBasicMaterial({ color: 0x0e3b44, toneMapped: false });
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 0.06), [mat(0x111), mat(0x111), mat(0x111), mat(0x111), mat(0x111), monMat]);
      m.position.set(-3.4 + i * 1.7, 1.62, -0.25); m.rotation.y = Math.PI; m.rotation.x = 0.08;
      desk.add(m);
    }
    desk.traverse(o => { o.castShadow = true; o.receiveShadow = true; });
    desk.position.set(0, 0, -26.6);
    this.scene.add(desk);
    this.addStatic(null, new CANNON.Box(new CANNON.Vec3(4.5, 0.6, 0.8)), [0, 0.6, -26.6]);
    this.clickableTree(desk, 'about:me');
  }

  private buildExperience() {
    [0, 1].forEach(i => {
      const x = job(i);
      if (!x) return;
      const zone = this.zones.find(z => z.id === `experience:${x.id}`)!;
      const rack = this.stationRack(zone.x, i === 0 ? 0 : 2, x.company.toUpperCase(), x.current ? 0x3ee6c4 : 0x5aa9ff);
      // floating name plate above the rack, angled toward the camera
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.44), new THREE.MeshBasicMaterial({ map: signTexture(x.company, real(x.role) ?? (x.current ? L('Current role', 'Aktuelle Rolle') : L('Experience', 'Erfahrung'))), transparent: true, toneMapped: false, side: THREE.DoubleSide }));
      sign.position.set(rack.x, RACK.h + 1.3, rack.z + rack.face * 0.6);
      sign.rotation.set(-0.5, 0, 0);
      this.scene.add(sign);
      this.clickableTree(sign, `experience:${x.id}`);
    });
  }

  private buildProjects() {
    projects.forEach(p => {
      const zone = this.zones.find(z => z.id === `project:${p.id}`)!;
      const rack = this.stationRack(zone.x, 0, `SVC-${p.number}`, p.architecture.some(a => a.status === 'implemented') ? 0x3ef08f : 0x5aa9ff);
      let holo: THREE.Object3D;
      const holoMat = mat(0x000000, { emissive: new THREE.Color(p.diagram === 'reliability' ? 0xff7a45 : 0x3ee6c4), emissiveIntensity: 1.6, transparent: true, opacity: 0.92 });
      this.glow.push(holoMat);
      if (p.diagram === 'zerotrust') holo = new THREE.Mesh(extrude(shieldShape()), holoMat);
      else if (p.diagram === 'reliability') holo = new THREE.Mesh(extrude(heartShape()), holoMat);
      else {
        const g = new THREE.Group();
        [[-0.9, -0.6], [0, 0], [0.9, -0.6], [0.9, 0.7]].forEach(([nx, ny]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 14), holoMat); s.position.set(nx, ny, 0); g.add(s); });
        const seg = (a: [number, number], b: [number, number]) => {
          const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
          const c = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, len, 10), holoMat);
          c.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); c.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2; g.add(c);
        };
        seg([-0.9, -0.6], [0, 0]); seg([0, 0], [0.9, -0.6]); seg([0, 0], [0.9, 0.7]);
        holo = g;
      }
      holo.position.set(rack.x, RACK.h + 1.6, rack.z + 0.4);
      this.scene.add(holo);
      this.spinners.push({ obj: holo, speed: 0.9, bob: 0.15, baseY: RACK.h + 1.6 });
      this.clickableTree(holo, `project:${p.id}`);
      // projector beam
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.15, 1.2, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x3ee6c4, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }));
      beam.position.set(rack.x, RACK.h + 0.6, rack.z + 0.4);
      this.scene.add(beam);
    });
  }

  /** Secure cage (SW corner): mesh fence, an HSM rack and the certification medals. */
  private buildCage() {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const ctx = c.getContext('2d')!;
    ctx.strokeStyle = '#9aa1aa'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(64, 64); ctx.moveTo(64, 0); ctx.lineTo(0, 64); ctx.stroke();
    ctx.strokeRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
    const fence = (w: number, x: number, z: number, rot: number) => {
      const tex = t.clone(); tex.repeat.set(w / 0.8, 3.6 / 0.8); tex.needsUpdate = true;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.6), this.seeThrough(new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, metalness: 0.5 })));
      m.position.set(x, 1.8, z); m.rotation.y = rot; this.scene.add(m);
      const post = mat(0x3a3e44);
      [-w / 2, w / 2].forEach(o => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.7, 0.12), post); p.position.set(x + Math.cos(rot) * o, 1.85, z - Math.sin(rot) * o); p.castShadow = true; this.scene.add(p); });
      const half = rot === 0 ? new CANNON.Vec3(w / 2, 1.8, 0.08) : new CANNON.Vec3(0.08, 1.8, w / 2);
      this.addStatic(null, new CANNON.Box(half), [x, 1.8, z]);
    };
    fence(11, -23.5, 15.6, 0);           // north side
    fence(11, -23.5, 27.4, 0);           // south side
    fence(2.4, -18, 16.8, Math.PI / 2);  // east side, with the door gap between z 18 and 25
    fence(2.4, -18, 26.2, Math.PI / 2);

    // HSM rack at the back of the cage
    const hsm = new THREE.Mesh(new THREE.BoxGeometry(RACK.d, RACK.h, RACK.w), [
      mat(0xffffff, { map: rackFrontTexture(5, 'HSM-01') }), mat(0x1a1d21), mat(0x22262b), mat(0x22262b), mat(0x1a1d21), mat(0x1a1d21),
    ]);
    hsm.castShadow = true;
    this.addStatic(hsm, new CANNON.Box(new CANNON.Vec3(RACK.d / 2, RACK.h / 2, RACK.w / 2)), [-27.6, RACK.h / 2, 21.5]);

    // medals on a plinth
    certifications.forEach((cert, i) => {
      const z = 18.8 + i * 2.7;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1, 1.3), mat(cert.status === 'certified' ? 0x2a6f63 : 0x2a2e33));
      plinth.castShadow = plinth.receiveShadow = true;
      this.addStatic(plinth, new CANNON.Box(new CANNON.Vec3(0.65, 0.5, 0.65)), [-24.8, 0.5, z]);
      const tex = medalTexture(cert.short, cert.status === 'certified');
      const medal = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 32).rotateX(Math.PI / 2), [mat(0xe8c26a, { metalness: 0.6, roughness: 0.35 }), mat(0xffffff, { map: tex }), mat(0xffffff, { map: tex })]);
      medal.position.set(-24.8, 2, z); medal.castShadow = true;
      this.scene.add(medal);
      this.clickableTree(medal, `cert:${cert.short.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`);
      this.spinners.push({ obj: medal, speed: 1.1, bob: 0.1, baseY: 2 });
    });
  }

  /** Test bench (SE): a workbench and the stack of boxed skills you can knock over. */
  private buildTestBench() {
    const bench = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(6, 0.14, 2), mat(0x5b6168, { metalness: 0.4 })); top.position.y = 1.1;
    const legMat = mat(0x2a2e33);
    [[-2.8, -0.85], [2.8, -0.85], [-2.8, 0.85], [2.8, 0.85]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), legMat); l.position.set(x, 0.55, z); bench.add(l); });
    const scope = new THREE.Mesh(new THREE.BoxGeometry(1, 0.6, 0.7), mat(0x1c1f23)); scope.position.set(-1.6, 1.47, 0);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.4), new THREE.MeshBasicMaterial({ color: 0x3ef08f, toneMapped: false })); scr.position.set(-1.6, 1.5, 0.36);
    bench.add(top, scope, scr);
    bench.traverse(o => { o.castShadow = true; o.receiveShadow = true; });
    bench.position.set(24, 0, 26.2);
    this.scene.add(bench);
    this.addStatic(null, new CANNON.Box(new CANNON.Vec3(3, 0.6, 1)), [24, 0.6, 26.2]);

    // a pyramid of boxed skills (4-3-2-1); click one to open it
    const size = 1.4, levels = [4, 3, 2, 1];
    const band = { pro: '#22b39a', lab: '#3b82f6', learn: '#f59e0b' } as const;
    let k = 0;
    levels.forEach((n, row) => {
      for (let i = 0; i < n && k < topSkillTitles.length; i++, k++) {
        const t = topSkillTitles[k];
        const tex = crateTexture(t.title, t.level ? levelLabel[t.level].replace(' experience', '') : '', band[t.level ?? 'lab']);
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), mat(0xffffff, { map: tex }));
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.userData.titleId = t.id;
        this.clickable.push(mesh);
        const x = 23.5 + (i - (n - 1) / 2) * (size + 0.04);
        const body = new CANNON.Body({ mass: 1.1, shape: new CANNON.Box(new CANNON.Vec3(size / 2, size / 2, size / 2)), position: new CANNON.Vec3(x, size / 2 + row * size + 0.01, 19.5) });
        this.addDynamic(mesh, body);
      }
    });
  }

  /** Core network cabinet (NE corner) with fibre runs to the ceiling. */
  private buildCore() {
    const g = new THREE.Group();
    const cab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5, 2.4), [
      mat(0x1a1d21), mat(0x1a1d21), mat(0x22262b), mat(0x22262b), mat(0xffffff, { map: rackFrontTexture(42, 'CORE-01') }), mat(0x1a1d21),
    ]);
    cab.position.y = 2.5; cab.castShadow = true;
    g.add(cab);
    const fibre = mat(0xf5c518, { emissive: new THREE.Color(0xf5c518), emissiveIntensity: 0.4 });
    for (let i = 0; i < 6; i++) {
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2), fibre); f.position.set(-1.1 + i * 0.44, 6.6, -0.6); g.add(f);
    }
    const port = mat(0x000000, { emissive: new THREE.Color(0x3ef08f), emissiveIntensity: 2 });
    this.glow.push(port);
    for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.03), port); p.position.set(-1.2 + i * 0.34, 3.2, 1.22); g.add(p); }
    g.position.set(26.8, 0, -27);
    this.scene.add(g);
    this.addStatic(null, new CANNON.Box(new CANNON.Vec3(1.6, 2.5, 1.2)), [26.8, 2.5, -27]);
    this.clickableTree(g, 'contact:me');
  }

  /** Things to bump into: wet-floor signs, cable spools, spare-part boxes, a ramp. */
  private buildProps() {
    // wet floor signs (A-frames) in the centre aisle crossings
    const yellow = mat(0xf5c518);
    [[2, 3], [-2, -9.6], [1.5, 15]].forEach(([x, z]) => {
      const g = new THREE.Group();
      const a = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.1, 0.05), yellow); a.position.set(0, 0, 0.18); a.rotation.x = -0.3;
      const b = a.clone(); b.position.z = -0.18; b.rotation.x = 0.3;
      g.add(a, b); g.traverse(o => { o.castShadow = true; });
      this.addDynamic(g, new CANNON.Body({ mass: 0.5, shape: new CANNON.Box(new CANNON.Vec3(0.35, 0.55, 0.3)), position: new CANNON.Vec3(x, 0.56, z) }));
    });
    // cable spools near the loading bay
    const spoolMat = mat(0x7a5536), cableMat = mat(0x2563eb);
    [[-7, 22], [-8.6, 23.6], [7.5, 24]].forEach(([x, z], i) => {
      const g = new THREE.Group();
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.7, 16), i === 1 ? mat(0xf97316) : cableMat);
      const f1 = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 18), spoolMat); f1.position.y = 0.36;
      const f2 = f1.clone(); f2.position.y = -0.36;
      g.add(core, f1, f2); g.traverse(o => { o.castShadow = true; });
      this.addDynamic(g, new CANNON.Body({ mass: 0.8, shape: new CANNON.Cylinder(0.6, 0.6, 0.78, 12), position: new CANNON.Vec3(x, 0.4, z) }));
    });
    // spare server boxes
    const boxMat = mat(0xb98f5e);
    [[12, 25.5], [13.2, 25.5], [12.6, 25.5, 1]].forEach(([x, z, up]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 0.8), boxMat); m.castShadow = true;
      this.addDynamic(m, new CANNON.Body({ mass: 0.6, shape: new CANNON.Box(new CANNON.Vec3(0.55, 0.25, 0.4)), position: new CANNON.Vec3(x, 0.26 + (up ? 0.5 : 0), z) }));
    });
    // loading ramp
    const q = new CANNON.Quaternion().setFromEuler(0, 0, 0.2);
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(5, 0.3, 3.4), mat(0x2a2e33, { metalness: 0.5 }));
    ramp.castShadow = ramp.receiveShadow = true;
    this.addStatic(ramp, new CANNON.Box(new CANNON.Vec3(2.5, 0.15, 1.7)), [-12.5, 0.42, 22], q);
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf5c518 });
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 3.4), stripeMat);
    stripe.rotation.set(-Math.PI / 2, 0, 0); stripe.position.set(-10.15, 0.92, 22); this.scene.add(stripe);
  }

  /** A rotating alarm beacon above every station. */
  private buildAlarms() {
    this.zones.forEach(z => {
      const g = new THREE.Group();
      const bulb = mat(0x000000, { emissive: new THREE.Color(0xff2a2a), emissiveIntensity: 3 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.18, 16), mat(0x2a2d31));
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), bulb);
      dome.position.y = 0.09;
      const beam = new THREE.Mesh(
        new THREE.ConeGeometry(2.2, 6, 24, 1, true).translate(0, -3, 0).rotateZ(Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0xff3030, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
      );
      beam.position.y = 0.15;
      g.add(base, dome, beam);
      g.position.set(z.x, 5.1, z.z); // above the floating station label
      this.scene.add(g);
      this.alarms.set(z.id, { group: g, bulb, beam, state: 'idle' });
      g.visible = false;
    });
  }

  private buildGuide() {
    this.beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.6, 18, 32, 1, true),
      new THREE.MeshBasicMaterial({ color: PALETTE.coral, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }),
    );
    this.beacon.visible = false;
    this.scene.add(this.beacon);

    const shape = new THREE.Shape();
    shape.moveTo(0, -0.9); shape.lineTo(0.62, 0); shape.lineTo(0.24, 0); shape.lineTo(0.24, 0.7);
    shape.lineTo(-0.24, 0.7); shape.lineTo(-0.24, 0); shape.lineTo(-0.62, 0); shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
    geo.rotateX(Math.PI / 2); // lie flat, tip toward -z (the heading maths assumes -z is forward)
    const mesh = new THREE.Mesh(geo, mat(PALETTE.coral, { emissive: new THREE.Color(PALETTE.coral), emissiveIntensity: 0.5 }));
    this.arrow = new THREE.Group();
    this.arrow.add(mesh);
    this.arrow.visible = false;
    this.scene.add(this.arrow);
  }

  private updateGuide(cp: CANNON.Vec3) {
    if (!this.target) return;
    const dx = this.target.x - cp.x, dz = this.target.z - cp.z, dist = Math.hypot(dx, dz);
    this.arrow.visible = dist > this.target.r + 1.5;
    this.arrow.position.set(cp.x, cp.y + 2.1 + Math.sin(this.time * 4) * 0.12, cp.z);
    const want = Math.atan2(-dx, -dz);
    let diff = want - this.arrow.rotation.y;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    this.arrow.rotation.y += diff * 0.2;
    (this.beacon.material as THREE.MeshBasicMaterial).opacity = 0.16 + Math.sin(this.time * 3) * 0.06;
  }

  // ------------------------------------------------------------------ input

  private keyMap: Record<string, Key> = {
    KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left',
    KeyD: 'right', ArrowRight: 'right', Space: 'brake', ShiftLeft: 'boost', ShiftRight: 'boost',
  };
  private onKeyDown = (e: KeyboardEvent) => {
    if (this.paused || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = this.keyMap[e.code];
    if (k) { this.keys.add(k); e.preventDefault(); audio(); this.engine.start(); }
    if (e.code === 'KeyR') this.reset();
    if (e.code === 'Enter' || e.code === 'KeyE') this.openActive();
  };
  private onKeyUp = (e: KeyboardEvent) => { const k = this.keyMap[e.code]; if (k) this.keys.delete(k); };
  private onBlur = () => this.keys.clear();
  private onResize = () => this.resize();
  private onWheel = (e: WheelEvent) => { e.preventDefault(); this.zoom = THREE.MathUtils.clamp(this.zoom * (1 + Math.sign(e.deltaY) * 0.08), 0.6, 1.5); };
  private onPointerDown = (e: PointerEvent) => { this.down = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  private pick(e: PointerEvent) {
    const r = this.renderer.domElement.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), this.camera);
    return this.ray.intersectObjects(this.clickable, false)[0];
  }
  private onPointerUp = (e: PointerEvent) => {
    if (this.paused || Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y) > 6 || performance.now() - this.down.t > 400) return;
    const id = this.pick(e)?.object.userData.titleId as string | undefined;
    if (id) { blip(880); this.cb.onOpen(id); }
  };
  private onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    this.renderer.domElement.style.cursor = this.pick(e) ? 'pointer' : 'default';
  };

  private bind() {
    const c = this.renderer.domElement;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    window.addEventListener('resize', this.onResize);
    c.addEventListener('wheel', this.onWheel, { passive: false });
    c.addEventListener('pointerdown', this.onPointerDown);
    c.addEventListener('pointerup', this.onPointerUp);
    c.addEventListener('pointermove', this.onPointerMove);
  }
  private unbind() {
    const c = this.renderer.domElement;
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('resize', this.onResize);
    c.removeEventListener('wheel', this.onWheel);
    c.removeEventListener('pointerdown', this.onPointerDown);
    c.removeEventListener('pointerup', this.onPointerUp);
    c.removeEventListener('pointermove', this.onPointerMove);
  }

  // ------------------------------------------------------------------ loop

  private resize() {
    const w = this.host.clientWidth || innerWidth, h = this.host.clientHeight || innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = w < h ? 50 : 34;
    this.camera.updateProjectionMatrix();
  }

  private place(x: number, z: number, heading: number) {
    this.chassis.position.set(x, 1.1, z);
    this.chassis.quaternion.setFromEuler(0, heading, 0);
    this.chassis.velocity.setZero();
    this.chassis.angularVelocity.setZero();
  }

  private heading() {
    const f = new CANNON.Vec3(0, 0, -1);
    this.chassis.quaternion.vmult(f, f);
    return Math.atan2(-f.x, -f.z);
  }

  private pressed(k: Key) { return this.keys.has(k) || this.touch.has(k); }

  private drive(dt: number) {
    const fwd = new CANNON.Vec3(0, 0, -1);
    this.chassis.quaternion.vmult(fwd, fwd);
    const speed = this.chassis.velocity.dot(fwd);
    const up = !this.paused && this.pressed('up'), downK = !this.paused && this.pressed('down');
    const left = !this.paused && this.pressed('left'), right = !this.paused && this.pressed('right');
    const boost = this.pressed('boost');
    if (!this.drove && (up || downK || left || right)) { this.drove = true; this.cb.onFirstDrive(); }
    const maxSpeed = boost ? 18 : 12.5;

    let force = 0;
    if (up && speed < maxSpeed) force = boost ? 1050 : 780;
    if (downK) force = speed > 1 ? -1400 : -520;
    let brake = 0;
    if (this.pressed('brake') && !this.paused) brake = 14;
    else if (!up && !downK) brake = 1.4;

    const target = (left ? 1 : 0) - (right ? 1 : 0);
    const maxSteer = THREE.MathUtils.lerp(0.6, 0.3, Math.min(Math.abs(speed) / 18, 1));
    this.steer = THREE.MathUtils.damp(this.steer, target * maxSteer, 10, dt);

    // rear-wheel drive, front-wheel steering
    this.vehicle.applyEngineForce(force, 2);
    this.vehicle.applyEngineForce(force, 3);
    this.vehicle.setSteeringValue(this.steer, 0);
    this.vehicle.setSteeringValue(this.steer, 1);
    for (let i = 0; i < 4; i++) this.vehicle.setBrake(brake, i);

    this.engine.update(speed, up || downK ? 1 : 0);
    return speed;
  }

  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = Math.min((now - this.last) / 1000, 1 / 20);
    this.last = now;
    this.time += dt;

    const speed = this.drive(dt);
    this.physics.step(FIXED, dt, 4);

    for (const { mesh, body } of this.dynamic) {
      mesh.position.set(body.position.x, body.position.y, body.position.z);
      mesh.quaternion.set(body.quaternion.x, body.quaternion.y, body.quaternion.z, body.quaternion.w);
    }
    const cp = this.chassis.position, cq = this.chassis.quaternion;
    this.carMesh.position.set(cp.x, cp.y, cp.z);
    this.carMesh.quaternion.set(cq.x, cq.y, cq.z, cq.w);
    for (let i = 0; i < 4; i++) {
      this.vehicle.updateWheelTransform(i);
      const t = this.vehicle.wheelInfos[i].worldTransform;
      this.wheelMeshes[i].position.set(t.position.x, t.position.y, t.position.z);
      this.wheelMeshes[i].quaternion.set(t.quaternion.x, t.quaternion.y, t.quaternion.z, t.quaternion.w);
    }
    this.antenna.rotation.x = THREE.MathUtils.damp(this.antenna.rotation.x, THREE.MathUtils.clamp(speed * 0.04, -0.5, 0.5), 6, dt) + Math.sin(this.time * 16) * 0.012 * Math.min(Math.abs(speed), 6);

    // flipped? put it back on its wheels
    const upV = new CANNON.Vec3(0, 1, 0); cq.vmult(upV, upV);
    this.upsideTime = upV.y < 0.3 && Math.abs(speed) < 2 ? this.upsideTime + dt : 0;
    if (this.upsideTime > 1.5 || cp.y < -5) { this.upsideTime = 0; this.reset(); }

    // ambient: glowing edges pulse, LEDs flicker, holograms turn
    this.glow.forEach((m, i) => { m.emissiveIntensity = 1.2 + Math.sin(this.time * 2.2 + i) * 0.5; });
    this.blinkLeds();
    this.spinners.forEach(s => {
      s.obj.rotation.y += s.speed * dt;
      if (s.bob && s.baseY !== undefined) s.obj.position.y = s.baseY + Math.sin(this.time * 2 + s.obj.position.x) * s.bob;
    });

    this.updateZones(cp, dt, Math.abs(speed));
    this.updateGuide(cp);
    this.updateAlarms();
    this.updateCamera(dt, speed);
    this.see.uCar.value.set(cp.x, cp.y + 0.3, cp.z);
    this.see.uCam.value.copy(this.camera.position);
    if (this.map && ++this.map.frame % 3 === 0) this.drawMap();
    this.render();
  };

  private calmSky = new THREE.Color(0xb4cbe8);
  private alarmSky = new THREE.Color(0xf0a0a0);
  private updateAlarms() {
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 4);
    this.hemi.color.copy(this.calmSky).lerp(this.alarmSky, this.alarm * (0.35 + 0.35 * pulse));
    this.alarms.forEach(a => {
      if (a.state !== 'down') { a.bulb.emissiveIntensity = 2.2; return; }
      a.beam.rotation.y = this.time * 5;
      a.bulb.emissiveIntensity = 1.5 + 2.5 * pulse;
    });
  }

  private drawMap() {
    const { canvas, ctx } = this.map!;
    const W = canvas.width, H = canvas.height, s = (Math.min(W, H) / (HALL * 2)) * 0.98;
    // camera-aligned axes on the floor plane, so "up" on the map is "up" on screen
    const f = new THREE.Vector3(); this.camera.getWorldDirection(f);
    const ul = Math.hypot(f.x, f.z) || 1;
    const u = { x: f.x / ul, z: f.z / ul }, r = { x: -u.z, z: u.x };
    const P = (x: number, z: number) => [W / 2 + (x * r.x + z * r.z) * s, H / 2 - (x * u.x + z * u.z) * s] as [number, number];
    const poly = (pts: [number, number][], fill: string, stroke?: string) => {
      ctx.beginPath(); pts.forEach(([x, z], i) => { const [px, py] = P(x, z); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }); ctx.closePath();
      ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
    };
    const rect = (x0: number, z0: number, x1: number, z1: number, fill: string, stroke?: string) => poly([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], fill, stroke);
    ctx.clearRect(0, 0, W, H);
    rect(-HALL, -HALL, HALL, HALL, 'rgba(18,21,25,.92)', '#3a3f46');
    const x0 = SLOT_X[0] - RACK.w / 2, x1 = SLOT_X[SLOT_X.length - 1] + RACK.w / 2;
    ROWS.forEach(row => [-1, 1].forEach(sd => rect(sd * x0, row.z - RACK.d / 2, sd * x1, row.z + RACK.d / 2, '#3b4149')));
    rect(-29, 15.6, -18, 27.4, 'rgba(154,161,170,.10)', 'rgba(154,161,170,.35)');
    this.zones.forEach(z => {
      const a = this.alarms.get(z.id);
      const [px, py] = P(z.x, z.z);
      const col = a?.state === 'down' ? '#ff4a4a' : a?.state === 'fixed' ? '#3ef08f' : '#6b7280';
      if (z.id === this.target?.id) {
        ctx.beginPath(); ctx.arc(px, py, 7 + 3 * Math.sin(this.time * 6), 0, Math.PI * 2); ctx.strokeStyle = '#ff7a45'; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(px, py, 3.6, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
    });
    // the car, as an arrowhead pointing where it's heading
    const cp = this.chassis.position, h = this.heading();
    const fx = -Math.sin(h), fz = -Math.cos(h);
    const tip = P(cp.x + fx * 2.2, cp.z + fz * 2.2);
    const l = P(cp.x - fz * 1.3 - fx * 1.2, cp.z + fx * 1.3 - fz * 1.2);
    const rr = P(cp.x + fz * 1.3 - fx * 1.2, cp.z - fx * 1.3 - fz * 1.2);
    ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.lineTo(l[0], l[1]); ctx.lineTo(rr[0], rr[1]); ctx.closePath(); ctx.fillStyle = '#3ee6c4'; ctx.fill();
  }

  private ledDark = new THREE.Color(0x0b0c0d);
  private ledRed = new THREE.Color(0xff3030).multiplyScalar(2.4);
  private blinkLeds() {
    const n = this.ledColors.length;
    if (!n) return;
    for (let k = 0; k < 18; k++) {
      const i = Math.floor(Math.random() * n);
      this.ledOn[i] = !this.ledOn[i] || Math.random() < 0.35;
      const red = (i * 7919) % 100 < this.alarm * 45;
      this.leds.setColorAt(i, this.ledOn[i] ? (red ? this.ledRed : this.ledColors[i]) : this.ledDark);
    }
    if (this.leds.instanceColor) this.leds.instanceColor.needsUpdate = true;
  }

  private updateZones(cp: CANNON.Vec3, dt: number, speed: number) {
    let active: Zone | null = null;
    for (const p of this.pads) {
      const inside = Math.hypot(cp.x - p.zone.x, cp.z - p.zone.z) < p.zone.r;
      if (inside) active = p.zone;
      const fm = p.fill.material as THREE.MeshBasicMaterial, rm = p.ring.material as THREE.MeshBasicMaterial;
      fm.opacity = THREE.MathUtils.lerp(fm.opacity, inside ? 0.45 : 0.12 + Math.sin(this.time * 2.4) * 0.05, 0.15);
      rm.color.setHex(inside ? PALETTE.teal : p.zone.id === this.target?.id ? PALETTE.coral : 0x5b6470);
      const s = inside ? 1.06 + Math.sin(this.time * 6) * 0.03 : 1;
      p.ring.scale.setScalar(s);
      p.label.position.y = 2.6 + Math.sin(this.time * 2 + p.zone.x) * 0.12 + (inside ? 0.4 : 0);
    }
    if (active?.id !== this.activeZone?.id) {
      this.activeZone = active;
      this.cb.onZone(active);
      if (active) blip(520, 0.06, 0.08);
    }
    // hold position on a broken target station to run the fix
    const fixing = !!active && active.id === this.target?.id && this.alarms.get(active.id)?.state === 'down' && speed < 5 && !this.paused;
    const before = this.fixP;
    this.fixP = fixing ? Math.min(this.fixP + dt / FIX_SECONDS, 1) : 0;
    if (this.fixP !== before) this.cb.onFixProgress(this.fixP);
    if (this.fixP >= 1 && active) {
      this.fixP = 0;
      this.setStation(active.id, 'fixed');
      blip(988, 0.12, 0.1);
      this.cb.onFixed(active.id);
    }
  }

  private updateCamera(dt: number, speed: number) {
    const cp = this.chassis.position;
    const fwd = new CANNON.Vec3(0, 0, -1); this.chassis.quaternion.vmult(fwd, fwd);
    const lead = THREE.MathUtils.clamp(speed, -6, 14) * 0.3;
    const goal = new THREE.Vector3(cp.x + fwd.x * lead, 0, cp.z + fwd.z * lead);
    this.camTarget.lerp(goal, 1 - Math.exp(-dt * 3.2));
    const d = 25 * this.zoom;
    this.camera.position.set(this.camTarget.x + d * 0.46, d * 0.92, this.camTarget.z + d * 0.56);
    this.camera.lookAt(this.camTarget);
    this.sun.position.set(this.camTarget.x - 10, 30, this.camTarget.z + 8);
    this.sun.target.position.copy(this.camTarget);
  }

  private render() { this.renderer.render(this.scene, this.camera); }
}
