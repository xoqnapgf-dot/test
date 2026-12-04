import {
  BufferAttribute,
  BufferGeometry,
  BoxGeometry,
  Color,
  ConeGeometry,
  CubicBezierCurve3,
  CylinderGeometry,
  Group,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  Points,
  PointsMaterial,
  Quaternion,
  Scene,
  SphereGeometry,
  TorusGeometry,
  TorusKnotGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { faceDirections, faces, worldOrder } from "../data/lore";

export type FaceComposition = {
  homeShare: number;
  dominant: number;
  secondary: number;
  secondaryShare: number;
  diversity: number;
  sameEdges: number;
  hybridEdges: number;
  perfect: boolean;
};

type WorldVisual = {
  root: Group;
  baseMaterial: MeshStandardMaterial;
  topMaterial: MeshStandardMaterial;
  crown: Group;
  crownRing: Mesh;
  ringMaterial: MeshBasicMaterial;
  sealRing: Mesh;
  sealMaterial: MeshBasicMaterial;
  dust: Points;
  dustAttribute: BufferAttribute;
  composition: FaceComposition;
  colorTarget: Color;
  harmony: number;
  perfectPulse: number;
  phase: number;
};

type Resident = {
  group: Group;
  bodyMaterial: MeshStandardMaterial;
  shellMaterial: MeshStandardMaterial;
  origin: number;
  destination: number;
  phase: number;
  radius: number;
  pace: number;
  nextDeparture: number;
  travelling: boolean;
  travelElapsed: number;
  travelDuration: number;
  curve: CubicBezierCurve3 | null;
  fromColor: Color;
  toColor: Color;
  currentColor: Color;
  adaptColor: Color;
  point: Vector3;
  tangent: Vector3;
  feature: Mesh;
};

type RouteVisual = {
  curve: CubicBezierCurve3;
  bead: Mesh;
  secondBead: Mesh;
  pointA: Vector3;
  pointB: Vector3;
  from: number;
  to: number;
};

const UP = new Vector3(0, 1, 0);

function seeded(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return value - Math.floor(value);
}

function vector(values: readonly number[]) {
  return new Vector3(values[0], values[1], values[2]);
}

function damp(current: number, target: number, speed: number, delta: number) {
  return current + (target - current) * (1 - Math.exp(-speed * delta));
}

export class WorldGarden {
  private readonly scene: Scene;
  private readonly ownedGeometries = new Set<BufferGeometry>();
  private readonly ownedMaterials = new Set<Material>();
  private readonly worlds: WorldVisual[] = [];
  private readonly routes: RouteVisual[] = [];
  private readonly routeLookup = new Map<string, CubicBezierCurve3>();
  private readonly residents: Resident[] = [];
  private readonly centers: Vector3[] = [];
  private readonly normals = faceDirections.map((face) => vector(face.normal));
  private readonly tangentsU = faceDirections.map((face) => vector(face.u));
  private readonly tangentsV = faceDirections.map((face) => vector(face.v));
  private readonly paletteColors = faces.map((face) => new Color(face.palette.base));
  private readonly deepColors = faces.map((face) => new Color(face.palette.deep));
  private readonly rotation = new Quaternion();
  private disposed = false;

  constructor(scene: Scene) {
    this.scene = scene;
    this.centers = this.normals.map((normal) => normal.clone().multiplyScalar(3.55));
    this.buildRoutes();
    this.buildWorlds();
    this.buildResidents();
  }

  setCompositions(compositions: FaceComposition[]) {
    for (let index = 0; index < this.worlds.length; index += 1) {
      const world = this.worlds[index];
      const composition = compositions[index];
      if (!world || !composition) continue;

      if (composition.perfect && !world.composition.perfect) world.perfectPulse = 1;
      world.composition = composition;
      const guestIndex = composition.dominant === index ? composition.secondary : composition.dominant;
      const guest = this.paletteColors[guestIndex] ?? this.paletteColors[index];
      const tint = Math.min(0.34, (1 - composition.homeShare) * 0.32 + composition.secondaryShare * 0.1);
      world.colorTarget.copy(this.paletteColors[index]).lerp(guest, tint);
    }
  }

  update(time: number, delta: number) {
    if (this.disposed) return;

    this.updateWorlds(time, delta);
    this.updateRoutes(time);
    this.updateResidents(time, delta);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;

    for (const geometry of this.ownedGeometries) geometry.dispose();
    for (const material of this.ownedMaterials) material.dispose();

    this.ownedGeometries.clear();
    this.ownedMaterials.clear();
    this.worlds.length = 0;
    this.routes.length = 0;
    this.residents.length = 0;
    this.routeLookup.clear();
  }

  private ownGeometry<T extends BufferGeometry>(geometry: T) {
    this.ownedGeometries.add(geometry);
    return geometry;
  }

  private ownMaterial<T extends Material>(material: T) {
    this.ownedMaterials.add(material);
    return material;
  }

  private standard(
    color: string,
    options: Partial<ConstructorParameters<typeof MeshStandardMaterial>[0]> = {},
  ) {
    return this.ownMaterial(
      new MeshStandardMaterial({
        color,
        roughness: 0.56,
        metalness: 0.12,
        ...options,
      }),
    );
  }

  private basic(color: string, opacity: number) {
    return this.ownMaterial(
      new MeshBasicMaterial({
        color,
        transparent: opacity < 1,
        opacity,
        depthWrite: false,
      }),
    );
  }

  private addMesh(
    parent: Group,
    geometry: BufferGeometry,
    material: Material,
    position: Vector3,
    scale?: Vector3,
  ) {
    const mesh = new Mesh(geometry, material);
    mesh.position.copy(position);
    if (scale) mesh.scale.copy(scale);
    parent.add(mesh);
    return mesh;
  }

  private buildRoutes() {
    const routeMaterial = this.basic("#81969a", 0.24);
    const beadMaterial = this.basic("#c9d2c3", 0.62);
    const beadGeometry = this.ownGeometry(new SphereGeometry(0.018, 8, 6));

    for (let index = 0; index < worldOrder.length; index += 1) {
      const from = worldOrder[index];
      const to = worldOrder[(index + 1) % worldOrder.length];
      const start = this.centers[from].clone().addScaledVector(this.normals[from], 0.18);
      const end = this.centers[to].clone().addScaledVector(this.normals[to], 0.18);
      const outward = start.clone().add(end).normalize().multiplyScalar(4.55);
      const curve = new CubicBezierCurve3(start, outward, outward.clone(), end);
      const tube = this.ownGeometry(new TubeGeometry(curve, 40, 0.008, 4, false));
      this.scene.add(new Mesh(tube, routeMaterial));

      const bead = new Mesh(beadGeometry, beadMaterial);
      const secondBead = new Mesh(beadGeometry, beadMaterial);
      this.scene.add(bead, secondBead);
      this.routes.push({
        curve,
        bead,
        secondBead,
        pointA: new Vector3(),
        pointB: new Vector3(),
        from,
        to,
      });
      this.routeLookup.set(`${from}:${to}`, curve);
    }
  }

  private buildWorlds() {
    for (let index = 0; index < faces.length; index += 1) {
      const face = faces[index];
      const root = new Group();
      root.position.copy(this.centers[index]);
      this.rotation.setFromUnitVectors(UP, this.normals[index]);
      root.quaternion.copy(this.rotation);

      const baseMaterial = this.standard(face.palette.deep, { roughness: 0.7, metalness: 0.16 });
      const topMaterial = this.standard(face.palette.base, { roughness: 0.76, metalness: 0.06 });
      const edgeMaterial = this.standard(face.palette.accent, { roughness: 0.4, metalness: 0.24 });
      const baseGeometry = this.createIslandGeometry(index);
      const capGeometry = this.ownGeometry(new CylinderGeometry(0.53, 0.50, 0.075, 32, 1));
      const ringGeometry = this.ownGeometry(new TorusGeometry(0.52, 0.012, 4, 44));

      this.addMesh(root, baseGeometry, baseMaterial, new Vector3(0, 0.02, 0));
      this.addMesh(root, capGeometry, topMaterial, new Vector3(0, 0.18, 0));
      const rim = this.addMesh(root, ringGeometry, edgeMaterial, new Vector3(0, 0.225, 0));
      rim.rotation.x = Math.PI / 2;

      const crown = new Group();
      crown.position.y = 0.23;
      root.add(crown);
      const crownRingMaterial = this.basic(face.palette.accent, 0.28);
      const crownRing = new Mesh(
        this.ownGeometry(new TorusGeometry(0.24, 0.006, 4, 40)),
        crownRingMaterial,
      );
      crownRing.rotation.x = Math.PI / 2;
      crown.add(crownRing);

      const sealMaterial = this.basic(face.palette.accent, 0.1);
      const sealRing = new Mesh(
        this.ownGeometry(new TorusGeometry(0.68, 0.0055, 4, 64)),
        sealMaterial,
      );
      sealRing.position.y = 0.16;
      sealRing.rotation.x = Math.PI / 2;
      root.add(sealRing);

      const dustGeometry = this.ownGeometry(new BufferGeometry());
      const dustCount = 9;
      const dustPositions = new Float32Array(dustCount * 3);
      dustGeometry.setAttribute("position", new BufferAttribute(dustPositions, 3));
      const dustMaterial = this.ownMaterial(
        new PointsMaterial({
          color: face.palette.light,
          size: 0.018,
          transparent: true,
          opacity: 0.23,
          sizeAttenuation: true,
          depthWrite: false,
        }),
      );
      const dust = new Points(dustGeometry, dustMaterial);
      root.add(dust);

      this.buildMotive(index, crown, edgeMaterial, topMaterial);
      this.scene.add(root);
      this.worlds.push({
        root,
        baseMaterial,
        topMaterial,
        crown,
        crownRing,
        ringMaterial: crownRingMaterial,
        sealRing,
        sealMaterial,
        dust,
        dustAttribute: dustGeometry.getAttribute("position") as BufferAttribute,
        composition: {
          homeShare: 1,
          dominant: index,
          secondary: index,
          secondaryShare: 0,
          diversity: 1,
          sameEdges: 12,
          hybridEdges: 0,
          perfect: true,
        },
        colorTarget: new Color(face.palette.base),
        harmony: 1,
        perfectPulse: 0,
        phase: index * 1.7,
      });
    }
  }

  private buildMotive(
    faceIndex: number,
    parent: Group,
    edgeMaterial: MeshStandardMaterial,
    topMaterial: MeshStandardMaterial,
  ) {
    const orb = this.ownGeometry(new SphereGeometry(0.095, 12, 10));
    const wire = this.ownGeometry(new TorusGeometry(0.16, 0.008, 4, 36));
    const stem = this.ownGeometry(new CylinderGeometry(0.018, 0.03, 0.22, 6));

    if (faceIndex === 0) {
      const knot = this.ownGeometry(new TorusKnotGeometry(0.13, 0.014, 54, 5, 2, 3));
      this.addMesh(parent, knot, edgeMaterial, new Vector3(0, 0.18, 0));
      const orbit = this.addMesh(parent, wire, topMaterial, new Vector3(0, 0.19, 0));
      orbit.rotation.set(Math.PI / 2.5, 0.2, 0);
    } else if (faceIndex === 1) {
      this.addMesh(parent, stem, edgeMaterial, new Vector3(0, 0.15, 0));
      for (let index = 0; index < 3; index += 1) {
        const leaf = this.addMesh(parent, orb, topMaterial, new Vector3((index - 1) * 0.12, 0.21 + (index % 2) * 0.05, 0));
        leaf.scale.set(0.55, 0.22, 0.35);
        leaf.rotation.z = (index - 1) * 0.32;
      }
      const book = this.addMesh(parent, this.ownGeometry(new BoxGeometry(0.24, 0.028, 0.17)), edgeMaterial, new Vector3(0, 0.08, 0));
      book.rotation.y = -0.16;
    } else if (faceIndex === 2) {
      const crystal = this.addMesh(parent, this.ownGeometry(new OctahedronGeometry(0.13, 0)), edgeMaterial, new Vector3(0, 0.21, 0));
      crystal.scale.set(0.72, 1.25, 0.72);
      const halo = this.addMesh(parent, wire, topMaterial, new Vector3(0, 0.18, 0));
      halo.rotation.set(Math.PI / 2.2, 0, 0.25);
      const star = this.addMesh(parent, this.ownGeometry(new OctahedronGeometry(0.045, 0)), topMaterial, new Vector3(0.16, 0.31, 0.04));
      star.scale.y = 1.5;
    } else if (faceIndex === 3) {
      const whale = this.addMesh(parent, orb, edgeMaterial, new Vector3(0, 0.19, 0));
      whale.scale.set(1.7, 0.52, 0.8);
      const fin = this.addMesh(parent, this.ownGeometry(new ConeGeometry(0.055, 0.12, 4)), topMaterial, new Vector3(-0.02, 0.27, 0));
      fin.rotation.z = Math.PI;
      for (let index = 0; index < 3; index += 1) {
        const wave = this.addMesh(parent, wire, topMaterial, new Vector3(0, 0.12 + index * 0.025, 0));
        wave.scale.set(1.1 + index * 0.2, 0.68 + index * 0.12, 1);
        wave.rotation.x = Math.PI / 2;
      }
    } else if (faceIndex === 4) {
      for (let index = 0; index < 3; index += 1) {
        const lantern = this.addMesh(
          parent,
          this.ownGeometry(new CylinderGeometry(0.06 - index * 0.01, 0.075 - index * 0.008, 0.075, 8)),
          index === 2 ? topMaterial : edgeMaterial,
          new Vector3(0, 0.1 + index * 0.075, 0),
        );
        lantern.rotation.y = index * 0.32;
      }
      const lamp = this.addMesh(parent, orb, topMaterial, new Vector3(0, 0.37, 0));
      lamp.scale.set(0.43, 0.62, 0.43);
    } else {
      for (let index = 0; index < 3; index += 1) {
        const tier = this.addMesh(
          parent,
          this.ownGeometry(new BoxGeometry(0.24 - index * 0.035, 0.08, 0.22 - index * 0.03)),
          index % 2 ? topMaterial : edgeMaterial,
          new Vector3(0, 0.08 + index * 0.09, 0),
        );
        tier.rotation.y = index * 0.18;
      }
      const node = this.addMesh(parent, orb, topMaterial, new Vector3(0.17, 0.25, 0.05));
      node.scale.set(0.44, 0.44, 0.44);
    }
  }

  private createIslandGeometry(seed: number) {
    const segments = 28;
    const rings = [
      { radius: 0.49, height: 0.145 },
      { radius: 0.59, height: 0.025 },
      { radius: 0.43, height: -0.115 },
      { radius: 0.17, height: -0.285 },
    ];
    const positions: number[] = [0, 0.16, 0];
    const indices: number[] = [];
    const bottomIndex = 1 + segments * rings.length;

    for (let ring = 0; ring < rings.length; ring += 1) {
      const { radius, height } = rings[ring];
      for (let segment = 0; segment < segments; segment += 1) {
        const angle = (segment / segments) * Math.PI * 2;
        const phase = seed * 1.37;
        const variation = 1 + Math.sin(angle * 3 + phase) * 0.055 + Math.sin(angle * 7 - phase * 0.7) * 0.022;
        const vertical = Math.sin(angle * 4 + phase) * (ring === 1 ? 0.022 : 0.012);
        const pointRadius = radius * variation;
        positions.push(
          Math.cos(angle) * pointRadius,
          height + vertical,
          Math.sin(angle) * pointRadius,
        );
      }
    }
    positions.push(0, -0.32, 0);

    for (let segment = 0; segment < segments; segment += 1) {
      const next = (segment + 1) % segments;
      indices.push(0, 1 + next, 1 + segment);
      const bottomStart = 1 + (rings.length - 1) * segments;
      indices.push(bottomIndex, bottomStart + segment, bottomStart + next);
    }

    for (let ring = 0; ring < rings.length - 1; ring += 1) {
      const firstRing = 1 + ring * segments;
      const nextRing = firstRing + segments;
      for (let segment = 0; segment < segments; segment += 1) {
        const next = (segment + 1) % segments;
        const a = firstRing + segment;
        const b = firstRing + next;
        const c = nextRing + segment;
        const d = nextRing + next;
        indices.push(a, b, c, b, d, c);
      }
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    this.ownedGeometries.add(geometry);
    return geometry;
  }

  private buildResidents() {
    const bodyGeometry = this.ownGeometry(new SphereGeometry(0.064, 10, 8));
    const shellGeometry = this.ownGeometry(new TorusGeometry(0.07, 0.007, 4, 16));
    const featureGeometry = this.ownGeometry(new ConeGeometry(0.023, 0.075, 5));

    for (let home = 0; home < faces.length; home += 1) {
      for (let index = 0; index < 3; index += 1) {
        const bodyMaterial = this.standard(faces[home].palette.accent, {
          roughness: 0.43,
          metalness: 0.14,
        });
        const shellMaterial = this.standard(faces[home].palette.light, {
          roughness: 0.5,
          metalness: 0.12,
        });
        const group = new Group();
        const body = new Mesh(bodyGeometry, bodyMaterial);
        body.scale.set(1.15, 0.8, 0.9);
        group.add(body);
        const head = new Mesh(this.ownGeometry(new SphereGeometry(0.036, 8, 7)), shellMaterial);
        head.position.set(0, 0.045, 0.046);
        group.add(head);
        const shell = new Mesh(shellGeometry, shellMaterial);
        shell.rotation.x = Math.PI / 2;
        shell.position.y = -0.005;
        group.add(shell);

        const feature = new Mesh(featureGeometry, bodyMaterial);
        feature.position.set(0, 0.08, -0.02);
        feature.rotation.z = Math.PI;
        feature.scale.setScalar(0.65 + index * 0.14);
        group.add(feature);
        this.scene.add(group);

        const phase = seeded(home * 29 + index * 11 + 3) * Math.PI * 2;
        this.residents.push({
          group,
          bodyMaterial,
          shellMaterial,
          origin: home,
          destination: home,
          phase,
          radius: 0.09 + seeded(home * 13 + index * 17) * 0.14,
          pace: 0.16 + seeded(home * 9 + index * 7) * 0.09,
          nextDeparture: 9 + home * 2.3 + index * 6.1,
          travelling: false,
          travelElapsed: 0,
          travelDuration: 9,
          curve: null,
          fromColor: new Color(faces[home].palette.accent),
          toColor: new Color(faces[home].palette.accent),
          currentColor: new Color(faces[home].palette.accent),
          adaptColor: new Color(faces[home].palette.accent),
          point: new Vector3(),
          tangent: new Vector3(),
          feature,
        });
      }
    }
  }

  private updateWorlds(time: number, delta: number) {
    for (let index = 0; index < this.worlds.length; index += 1) {
      const world = this.worlds[index];
      const composition = world.composition;
      const harmonyTarget = composition.perfect ? 1 : Math.max(0.12, composition.homeShare * 0.7 + composition.sameEdges * 0.012);
      world.harmony = damp(world.harmony, harmonyTarget, 1.35, delta);
      world.perfectPulse = damp(world.perfectPulse, 0, 0.9, delta);
      world.root.position.copy(this.centers[index]);
      world.root.position.addScaledVector(this.normals[index], Math.sin(time * 0.42 + world.phase) * 0.025);
      world.baseMaterial.color.lerpColors(this.deepColors[index], world.colorTarget, 0.18 + world.harmony * 0.22);
      world.topMaterial.color.lerp(world.colorTarget, 1 - Math.exp(-delta * 0.75));
      world.ringMaterial.opacity = 0.18 + world.harmony * 0.19;
      world.crownRing.rotation.y = time * (0.08 + composition.diversity * 0.012) * (index % 2 ? -1 : 1);
      world.sealMaterial.opacity = 0.055 + world.harmony * 0.12 + world.perfectPulse * 0.21;
      world.sealRing.rotation.y = time * (0.025 + world.harmony * 0.035) * (index % 2 ? -1 : 1);
      world.sealRing.scale.setScalar(1 + world.perfectPulse * 0.1);
      world.crown.position.y = 0.23 + Math.sin(time * 0.8 + world.phase) * 0.012;
      world.crown.scale.setScalar(0.94 + world.harmony * 0.06 + Math.sin(time * 0.72 + world.phase) * 0.018);

      const dustMaterial = world.dust.material as PointsMaterial;
      dustMaterial.opacity =
        0.1 + (1 - composition.homeShare) * 0.08 + (composition.diversity - 1) * 0.012 + world.harmony * 0.06;
      const array = world.dustAttribute.array as Float32Array;
      for (let point = 0; point < 9; point += 1) {
        const angle = time * (0.13 + point * 0.003) + point * 2.399 + world.phase;
        const radius = 0.19 + (point % 4) * 0.09;
        let x = Math.cos(angle) * radius;
        let y = 0.17 + Math.sin(time * 0.26 + point + world.phase) * 0.075;
        let z = Math.sin(angle) * radius * 0.72;

        if (index === 1) {
          const fall = (time * 0.034 + point / 9 + world.phase * 0.07) % 1;
          x = Math.sin(point * 2.1 + world.phase) * 0.43;
          y = 0.07 + fall * 0.26;
          z = Math.cos(point * 1.45 + world.phase) * 0.37;
        } else if (index === 2) {
          const orbit = time * 0.18 + point * 0.68 + world.phase;
          const starRadius = 0.17 + 0.11 * (0.5 + 0.5 * Math.sin(time * 0.16 + point));
          x = Math.cos(orbit) * starRadius;
          y = 0.24 + Math.sin(orbit * 1.4) * 0.11;
          z = Math.sin(orbit) * starRadius;
        } else if (index === 3) {
          const drift = (time * 0.024 + point / 9 + world.phase * 0.04) % 1;
          x = Math.cos(angle * 0.6) * radius * 0.72;
          y = 0.31 - drift * 0.23;
          z = Math.sin(angle * 0.6) * radius * 0.58;
        } else if (index === 4) {
          const lanternAngle = time * 0.12 + point * 1.7 + world.phase;
          x = Math.cos(lanternAngle) * (0.22 + (point % 3) * 0.045);
          y = 0.14 + Math.sin(time * 0.55 + point * 0.9) * 0.1;
          z = Math.sin(lanternAngle) * 0.29;
        } else if (index === 5) {
          x = ((point % 3) - 1) * 0.24 + Math.sin(time * 0.19 + point) * 0.025;
          y = 0.14 + Math.sin(time * 0.34 + point * 0.8) * 0.07;
          z = (Math.floor(point / 3) - 1) * 0.22;
        }

        array[point * 3] = x;
        array[point * 3 + 1] = y;
        array[point * 3 + 2] = z;
      }
      world.dustAttribute.needsUpdate = true;
    }
  }

  private updateRoutes(time: number) {
    for (let index = 0; index < this.routes.length; index += 1) {
      const route = this.routes[index];
      const composition = this.worlds[route.from].composition;
      const neighboring = this.worlds[route.to].composition;
      const tempo = 0.035 + (composition.diversity + neighboring.diversity) * 0.0026;
      const firstT = (time * tempo + index * 0.17) % 1;
      const secondT = (firstT + 0.52) % 1;
      route.bead.position.copy(route.curve.getPoint(firstT, route.pointA));
      route.secondBead.position.copy(route.curve.getPoint(secondT, route.pointB));
      const pulse = 0.45 + Math.sin(time * (0.48 + tempo * 2) + index) * 0.1;
      (route.bead.material as MeshBasicMaterial).opacity = pulse;
      (route.secondBead.material as MeshBasicMaterial).opacity = pulse * 0.62;
    }
  }

  private updateResidents(time: number, delta: number) {
    for (const resident of this.residents) {
      if (!resident.travelling && time >= resident.nextDeparture) this.beginMigration(resident, time);

      if (resident.travelling && resident.curve) {
        resident.travelElapsed += delta;
        const t = Math.min(resident.travelElapsed / resident.travelDuration, 1);
        const eased = t * t * (3 - 2 * t);
        resident.group.position.copy(resident.curve.getPoint(eased, resident.point));
        resident.group.quaternion.setFromUnitVectors(
          UP,
          resident.curve.getTangent(eased, resident.tangent).normalize(),
        );
        resident.currentColor.lerpColors(resident.fromColor, resident.toColor, eased);
        resident.bodyMaterial.color.copy(resident.currentColor);
        resident.shellMaterial.color.lerpColors(resident.fromColor, resident.toColor, Math.min(1, eased * 0.76));
        resident.feature.scale.y = 0.65 + Math.sin(time * 1.4 + resident.phase) * 0.12 + eased * 0.16;

        if (t >= 1) {
          resident.origin = resident.destination;
          resident.travelling = false;
          resident.curve = null;
          resident.nextDeparture = time + 18 + seeded(resident.phase * 19) * 15;
        }
        continue;
      }

      const faceIndex = resident.origin;
      const composition = this.worlds[faceIndex].composition;
      const guestIndex = composition.dominant === faceIndex ? composition.secondary : composition.dominant;
      const guestColor = this.paletteColors[guestIndex] ?? this.paletteColors[faceIndex];
      const guestInfluence = Math.min(0.28, (1 - composition.homeShare) * 0.18 + composition.secondaryShare * 0.12);
      resident.adaptColor.copy(this.paletteColors[faceIndex]).lerp(guestColor, guestInfluence);
      const localPace = resident.pace * (1 + (composition.diversity - 1) * 0.055 + (1 - composition.homeShare) * 0.12);
      const orbitAngle = time * localPace + resident.phase;
      const u = this.tangentsU[faceIndex];
      const v = this.tangentsV[faceIndex];
      const normal = this.normals[faceIndex];
      resident.group.position.copy(this.centers[faceIndex]);
      resident.group.position.addScaledVector(u, Math.cos(orbitAngle) * resident.radius);
      resident.group.position.addScaledVector(v, Math.sin(orbitAngle * 0.82) * resident.radius * 0.74);
      resident.group.position.addScaledVector(normal, 0.19 + Math.sin(time * 1.1 + resident.phase) * 0.024);
      this.rotation.setFromUnitVectors(UP, normal);
      resident.group.quaternion.copy(this.rotation);
      resident.group.rotation.y += Math.sin(time * 0.6 + resident.phase) * 0.11;
      resident.currentColor.lerp(resident.adaptColor, 1 - Math.exp(-delta * 0.12));
      resident.bodyMaterial.color.copy(resident.currentColor);
      resident.shellMaterial.color.lerp(resident.adaptColor, 1 - Math.exp(-delta * 0.1));
      resident.feature.scale.x = 0.7 + Math.sin(time * 0.9 + resident.phase) * 0.12;
    }
  }

  private beginMigration(resident: Resident, time: number) {
    const orderIndex = worldOrder.indexOf(resident.origin as (typeof worldOrder)[number]);
    if (orderIndex < 0) return;
    const destination = worldOrder[(orderIndex + 1) % worldOrder.length];
    const curve = this.routeLookup.get(`${resident.origin}:${destination}`);
    if (!curve) return;

    resident.destination = destination;
    resident.travelling = true;
    resident.travelElapsed = 0;
    resident.travelDuration = 8.5 + seeded(Math.floor(time) + resident.phase * 13) * 3.2;
    resident.curve = curve;
    resident.fromColor.copy(resident.currentColor);
    resident.toColor.copy(this.paletteColors[destination]);
  }

}