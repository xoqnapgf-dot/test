import * as THREE from 'three';
import { RARITY_COLORS } from './constants';
import { CharacterSkin, ItemCategory, Rarity } from './types';

export interface CharacterAnimInput {
  speed: number; // horizontal m/s
  isSprinting: boolean;
  isGrounded: boolean;
  isCrouching: boolean;
  isAiming: boolean;
  isReloading: boolean;
  reloadProgress: number;
  isConsuming: boolean;
  buildMode: boolean;
  equippedCategory: ItemCategory;
  aimPitch: number; // radians
  recoilKick: number; // 0..1
  swingPhase: number; // 0..1 when swinging pickaxe
  gliding?: boolean;
}

export function createItemModel(
  category: ItemCategory | 'blueprint',
  rarity: Rarity = 'rare'
): { group: THREE.Group; muzzlePoint: THREE.Vector3 } {
  const g = new THREE.Group();
  const rarityHex = RARITY_COLORS[rarity].hex;
  const muzzlePoint = new THREE.Vector3(0, 0.06, -0.65);

  const darkMetal = new THREE.MeshStandardMaterial({
    color: '#252b36',
    roughness: 0.42,
    metalness: 0.65,
  });
  const gunSteel = new THREE.MeshStandardMaterial({
    color: '#475569',
    roughness: 0.36,
    metalness: 0.72,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: rarityHex,
    emissive: rarityHex,
    emissiveIntensity: 0.25,
    roughness: 0.35,
    metalness: 0.4,
  });

  if (category === 'blueprint') {
    const sheet = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.02, 0.28),
      new THREE.MeshStandardMaterial({
        color: '#0ea5e9',
        emissive: '#0284c7',
        emissiveIntensity: 0.45,
        roughness: 0.3,
      })
    );
    sheet.position.set(-0.08, 0.04, -0.18);
    sheet.rotation.z = 0.22;
    g.add(sheet);

    const gridLines = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.024, 0.22),
      new THREE.MeshStandardMaterial({
        color: '#bae6fd',
        wireframe: true,
      })
    );
    gridLines.position.copy(sheet.position);
    gridLines.rotation.copy(sheet.rotation);
    g.add(gridLines);

    // Yellow carpenter pencil
    const pencil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.24, 8),
      new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.5 })
    );
    pencil.rotation.x = Math.PI * 0.35;
    pencil.position.set(0.1, 0.08, -0.18);
    g.add(pencil);
    return { group: g, muzzlePoint };
  }

  if (category === 'pickaxe') {
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.03, 0.92, 8),
      gunSteel
    );
    shaft.position.set(0, 0.32, -0.06);
    shaft.rotation.x = -0.18;
    g.add(shaft);

    const grip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.033, 0.033, 0.26, 8),
      darkMetal
    );
    grip.position.set(0, 0.02, -0.01);
    grip.rotation.x = -0.18;
    g.add(grip);

    // Crystal Rift Pickaxe Head
    const crystalMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#ec4899',
      emissiveIntensity: 0.55,
      roughness: 0.2,
      metalness: 0.3,
    });
    const headCore = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 0.18), darkMetal);
    headCore.position.set(0, 0.72, -0.13);
    g.add(headCore);

    const frontBlade = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.36, 6), crystalMat);
    frontBlade.rotation.x = -Math.PI * 0.52;
    frontBlade.position.set(0, 0.71, -0.34);
    g.add(frontBlade);

    const backSpike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 6), crystalMat);
    backSpike.rotation.x = Math.PI * 0.48;
    backSpike.position.set(0, 0.72, 0.06);
    g.add(backSpike);

    muzzlePoint.set(0, 0.72, -0.45);
    return { group: g, muzzlePoint };
  }

  if (category === 'shield_small' || category === 'shield_big') {
    const radius = category === 'shield_big' ? 0.11 : 0.07;
    const height = category === 'shield_big' ? 0.24 : 0.19;
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.85, radius, height, 12),
      new THREE.MeshStandardMaterial({
        color: '#00d8ff',
        emissive: '#0284c7',
        emissiveIntensity: 0.65,
        roughness: 0.15,
      })
    );
    glass.position.set(0, 0.06, -0.14);
    g.add(glass);

    const cork = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.52, radius * 0.58, 0.06, 10),
      new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.85 })
    );
    cork.position.set(0, 0.06 + height * 0.5 + 0.02, -0.14);
    g.add(cork);
    return { group: g, muzzlePoint };
  }

  if (category === 'medkit') {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.18, 0.14),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 })
    );
    box.position.set(0, 0.05, -0.15);
    g.add(box);
    const crossMat = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#dc2626',
      emissiveIntensity: 0.25,
    });
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.036, 0.15), crossMat);
    c1.position.copy(box.position);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.11, 0.15), crossMat);
    c2.position.copy(box.position);
    g.add(c1, c2);
    return { group: g, muzzlePoint };
  }

  if (category === 'ar') {
    const isScar = rarity === 'epic' || rarity === 'legendary';
    const bodyMat = new THREE.MeshStandardMaterial({
      color: isScar ? '#d6a96c' : '#4b5563',
      roughness: 0.45,
      metalness: 0.45,
    });
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.12, 0.48), bodyMat);
    receiver.position.set(0, 0.05, -0.22);
    g.add(receiver);

    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.02, 0.34, 8),
      darkMetal
    );
    barrel.rotation.x = Math.PI * 0.5;
    barrel.position.set(0, 0.065, -0.58);
    g.add(barrel);

    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.2, 0.085), darkMetal);
    mag.position.set(0, -0.09, -0.25);
    mag.rotation.x = 0.22;
    g.add(mag);

    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.11, 0.22), bodyMat);
    stock.position.set(0, 0.035, 0.1);
    g.add(stock);

    const sight = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.09), accentMat);
    sight.position.set(0, 0.13, -0.2);
    g.add(sight);

    muzzlePoint.set(0, 0.065, -0.76);
    return { group: g, muzzlePoint };
  }

  if (category === 'shotgun') {
    const isSpas = rarity === 'epic' || rarity === 'legendary';
    const pumpWood = new THREE.MeshStandardMaterial({
      color: isSpas ? '#1f2937' : '#9a5b2d',
      roughness: 0.62,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.11, 0.42), gunSteel);
    body.position.set(0, 0.05, -0.18);
    g.add(body);

    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.44, 10),
      darkMetal
    );
    barrel.rotation.x = Math.PI * 0.5;
    barrel.position.set(0, 0.075, -0.52);
    g.add(barrel);

    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.38, 8),
      gunSteel
    );
    tube.rotation.x = Math.PI * 0.5;
    tube.position.set(0, 0.03, -0.48);
    g.add(tube);

    const forend = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.068, 0.2), pumpWood);
    forend.position.set(0, 0.025, -0.45);
    g.add(forend);

    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.12, 0.24), pumpWood);
    stock.position.set(0, 0.01, 0.11);
    stock.rotation.x = -0.12;
    g.add(stock);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.025, 0.18), accentMat);
    stripe.position.set(0, 0.09, -0.18);
    g.add(stripe);

    muzzlePoint.set(0, 0.075, -0.75);
    return { group: g, muzzlePoint };
  }

  if (category === 'smg') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.12, 0.34), gunSteel);
    body.position.set(0, 0.05, -0.16);
    g.add(body);

    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.018, 0.18, 8),
      darkMetal
    );
    barrel.rotation.x = Math.PI * 0.5;
    barrel.position.set(0, 0.06, -0.4);
    g.add(barrel);

    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.22, 0.06), accentMat);
    mag.position.set(0, -0.09, -0.2);
    mag.rotation.x = -0.12;
    g.add(mag);

    muzzlePoint.set(0, 0.06, -0.5);
    return { group: g, muzzlePoint };
  }

  // Sniper rifle
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(0.075, 0.11, 0.54),
    new THREE.MeshStandardMaterial({
      color: rarity === 'legendary' ? '#b45309' : '#334155',
      roughness: 0.42,
      metalness: 0.55,
    })
  );
  chassis.position.set(0, 0.05, -0.24);
  g.add(chassis);

  const longBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.017, 0.022, 0.62, 10),
    darkMetal
  );
  longBarrel.rotation.x = Math.PI * 0.5;
  longBarrel.position.set(0, 0.07, -0.76);
  g.add(longBarrel);

  const brake = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.045, 0.09), gunSteel);
  brake.position.set(0, 0.07, -1.08);
  g.add(brake);

  const scopeTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.28, 10),
    darkMetal
  );
  scopeTube.rotation.x = Math.PI * 0.5;
  scopeTube.position.set(0, 0.15, -0.24);
  g.add(scopeTube);

  const scopeLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.02, 10),
    accentMat
  );
  scopeLens.rotation.x = Math.PI * 0.5;
  scopeLens.position.set(0, 0.15, -0.38);
  g.add(scopeLens);

  muzzlePoint.set(0, 0.07, -1.12);
  return { group: g, muzzlePoint };
}

export class CharacterRig {
  public readonly root = new THREE.Group();
  private readonly pelvis = new THREE.Group();
  private readonly torso = new THREE.Group();
  private readonly headGroup = new THREE.Group();
  private readonly rightShoulder = new THREE.Group();
  private readonly rightElbow = new THREE.Group();
  private readonly leftShoulder = new THREE.Group();
  private readonly leftElbow = new THREE.Group();
  private readonly rightHip = new THREE.Group();
  private readonly rightKnee = new THREE.Group();
  private readonly leftHip = new THREE.Group();
  private readonly leftKnee = new THREE.Group();
  private readonly weaponMount = new THREE.Group();
  private readonly gliderGroup = new THREE.Group();
  private readonly muzzleFlashMesh: THREE.Mesh;

  private activeWeaponKey = '';
  private currentMuzzleLocal = new THREE.Vector3(0, 0.06, -0.65);
  private walkCycle = 0;
  private muzzleFlashTimer = 0;

  constructor(skin: CharacterSkin, enableShadows = true) {
    const skinMat = new THREE.MeshStandardMaterial({ color: skin.skinTone, roughness: 0.65 });
    const jacketMat = new THREE.MeshStandardMaterial({ color: skin.jacketColor, roughness: 0.52 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: skin.undershirtColor, roughness: 0.6 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: skin.pantsColor, roughness: 0.68 });
    const accentMat = new THREE.MeshStandardMaterial({
      color: skin.accentColor,
      emissive: skin.accentColor,
      emissiveIntensity: 0.18,
      roughness: 0.38,
    });
    const hairMat = new THREE.MeshStandardMaterial({ color: skin.hairColor, roughness: 0.72 });
    const bootMat = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.55 });

    const whiteSoleMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 });

    // Pelvis at y = 0.92m
    this.pelvis.position.set(0, 0.92, 0);
    this.root.add(this.pelvis);

    const hipsMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.175, 0.17, 12),
      pantsMat
    );
    hipsMesh.scale.set(1.05, 1, 0.72);
    this.pelvis.add(hipsMesh);

    const belt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.20, 0.20, 0.055, 12),
      bootMat
    );
    belt.scale.set(1.05, 1, 0.74);
    belt.position.y = 0.07;
    this.pelvis.add(belt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.06, 0.04), accentMat);
    buckle.position.set(0, 0.07, -0.148);
    this.pelvis.add(buckle);

    // Side utility pouches on belt
    const pouchL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.1), bootMat);
    pouchL.position.set(-0.21, 0.05, 0);
    const pouchR = pouchL.clone();
    pouchR.position.x = 0.21;
    this.pelvis.add(pouchL, pouchR);

    // Sculpted Athletic V-Tapered Torso
    this.torso.position.set(0, 0.09, 0);
    this.pelvis.add(this.torso);

    const chest = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.185, 0.50, 12),
      jacketMat
    );
    chest.scale.set(1.04, 1, 0.66);
    chest.position.y = 0.26;
    this.torso.add(chest);

    // Front-only undershirt panel + tactical diagonal strap (zero back z-fighting!)
    const shirtFront = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.43, 0.03), shirtMat);
    shirtFront.position.set(0, 0.27, -0.138);
    this.torso.add(shirtFront);

    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.12, 0.032, 8, 12),
      jacketMat
    );
    collar.rotation.x = Math.PI * 0.5;
    collar.position.set(0, 0.50, -0.01);
    this.torso.add(collar);

    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.48, 0.025), bootMat);
    strap.position.set(0.02, 0.27, -0.152);
    strap.rotation.z = 0.46;
    this.torso.add(strap);

    // Iconic Fortnite Back-Bling (Zero-Point Tactical Pack)
    const backPack = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.33, 0.12), bootMat);
    backPack.position.set(0, 0.28, 0.19);
    this.torso.add(backPack);
    const backCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.078, 0), accentMat);
    backCore.position.set(0, 0.28, 0.26);
    this.torso.add(backCore);

    // Neck & Sculpted Rounded Head (head center ~ 1.66m above feet)
    this.headGroup.position.set(0, 0.55, 0);
    this.torso.add(this.headGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.08, 0.11, 10), skinMat);
    neck.position.y = 0.03;
    this.headGroup.add(neck);

    const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.065, 8, 14), skinMat);
    head.position.y = 0.20;
    this.headGroup.add(head);

    // Expressive Fortnite Eyes + White Catchlights + Eyebrows (facing -Z forward)
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#0f172a' });
    const glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), eyeMat);
    leftEye.position.set(-0.055, 0.21, -0.126);
    const rightEye = leftEye.clone();
    rightEye.position.x = 0.055;
    const leftGlint = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 6), glintMat);
    leftGlint.position.set(-0.048, 0.218, -0.145);
    const rightGlint = leftGlint.clone();
    rightGlint.position.x = 0.062;

    const browL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.014, 0.02), hairMat);
    browL.position.set(-0.055, 0.248, -0.132);
    browL.rotation.z = -0.08;
    const browR = browL.clone();
    browR.position.x = 0.055;
    browR.rotation.z = 0.08;
    this.headGroup.add(leftEye, rightEye, leftGlint, rightGlint, browL, browR);

    // Sculpted Hair & Stylized Headgear
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.148, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hairCrown.position.set(0, 0.22, 0.012);
    this.headGroup.add(hairCrown);

    if (skin.headgear === 'visor') {
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.075, 0.07), accentMat);
      visor.position.set(0, 0.215, -0.115);
      this.headGroup.add(visor);
    } else if (skin.headgear === 'headband') {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.144, 0.144, 0.048, 14), accentMat);
      band.position.set(0, 0.275, 0);
      this.headGroup.add(band);
    } else if (skin.headgear === 'hood') {
      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.162, 12, 12), jacketMat);
      hood.scale.set(1, 1.08, 0.96);
      hood.position.set(0, 0.215, 0.028);
      this.headGroup.add(hood);
    } else if (skin.headgear === 'helmet') {
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.158, 12, 12), jacketMat);
      helm.position.set(0, 0.215, 0.005);
      const shieldVisor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.09, 0.06), accentMat);
      shieldVisor.position.set(0, 0.215, -0.128);
      this.headGroup.add(helm, shieldVisor);
    } else if (skin.headgear === 'beret') {
      const beret = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.145, 0.075, 12), accentMat);
      beret.position.set(0.02, 0.355, 0);
      beret.rotation.z = -0.16;
      this.headGroup.add(beret);
    }

    // Right Arm + Pauldron + Weapon Mount
    this.rightShoulder.position.set(0.265, 0.45, 0);
    this.torso.add(this.rightShoulder);
    const rPauldron = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 8), accentMat);
    rPauldron.position.set(0.015, 0.01, 0);
    const rUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.16, 6, 10), jacketMat);
    rUpper.position.y = -0.12;
    this.rightShoulder.add(rPauldron, rUpper);

    this.rightElbow.position.set(0, -0.25, 0);
    this.rightShoulder.add(this.rightElbow);
    const rFore = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.15, 6, 10), skinMat);
    rFore.position.y = -0.11;
    const rGlove = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), bootMat);
    rGlove.position.y = -0.22;
    this.rightElbow.add(rFore, rGlove);

    this.weaponMount.position.set(0, -0.23, -0.05);
    this.rightElbow.add(this.weaponMount);

    // Muzzle Flash 3D Star
    const flashGeo = new THREE.OctahedronGeometry(0.13, 0);
    flashGeo.scale(1, 1, 2.2);
    this.muzzleFlashMesh = new THREE.Mesh(
      flashGeo,
      new THREE.MeshBasicMaterial({
        color: '#fef08a',
        transparent: true,
        opacity: 0.92,
      })
    );
    this.muzzleFlashMesh.visible = false;
    this.weaponMount.add(this.muzzleFlashMesh);

    // Left Arm + Pauldron + Glove
    this.leftShoulder.position.set(-0.265, 0.45, 0);
    this.torso.add(this.leftShoulder);
    const lPauldron = rPauldron.clone();
    lPauldron.position.x = -0.015;
    const lUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.16, 6, 10), jacketMat);
    lUpper.position.y = -0.12;
    this.leftShoulder.add(lPauldron, lUpper);

    this.leftElbow.position.set(0, -0.25, 0);
    this.leftShoulder.add(this.leftElbow);
    const lFore = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.15, 6, 10), skinMat);
    lFore.position.y = -0.11;
    const lGlove = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), bootMat);
    lGlove.position.y = -0.22;
    this.leftElbow.add(lFore, lGlove);

    // Sculpted Capsule Legs + Knee Pads + Stylized High-Top Sneakers
    const buildLeg = (hipGroup: THREE.Group, kneeGroup: THREE.Group) => {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.074, 0.27, 6, 10), pantsMat);
      thigh.position.y = -0.21;
      hipGroup.add(thigh);

      kneeGroup.position.set(0, -0.42, 0);
      hipGroup.add(kneeGroup);

      const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.10, 0.05), bootMat);
      kneePad.position.set(0, -0.02, -0.068);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.25, 6, 10), pantsMat);
      shin.position.y = -0.20;
      const bootUpper = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.11, 0.23), bootMat);
      bootUpper.position.set(0, -0.38, -0.035);
      const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.04, 0.25), whiteSoleMat);
      bootSole.position.set(0, -0.44, -0.035);
      kneeGroup.add(kneePad, shin, bootUpper, bootSole);
    };

    this.rightHip.position.set(0.11, -0.04, 0);
    this.pelvis.add(this.rightHip);
    buildLeg(this.rightHip, this.rightKnee);

    this.leftHip.position.set(-0.11, -0.04, 0);
    this.pelvis.add(this.leftHip);
    buildLeg(this.leftHip, this.leftKnee);

    // Deployable Fortnite Umbrella Glider for drop-in!
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(1.15, 0.36, 8),
      new THREE.MeshStandardMaterial({
        color: skin.jacketColor,
        emissive: skin.accentColor,
        emissiveIntensity: 0.15,
        roughness: 0.4,
      })
    );
    canopy.position.y = 0.85;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 6), bootMat);
    pole.position.y = 0.42;
    this.gliderGroup.add(canopy, pole);
    this.gliderGroup.position.set(0, 1.85, 0);
    this.gliderGroup.visible = false;
    this.root.add(this.gliderGroup);

    if (enableShadows) {
      this.root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh && obj !== this.muzzleFlashMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
    } else {
      // Lightweight shadow mode for AI bots: cast crisp torso/head shadow without 34 sub-mesh shadow draw calls!
      chest.castShadow = true;
      chest.receiveShadow = true;
      head.castShadow = true;
    }

    this.setEquippedItem('pickaxe', 'rare', false);
  }

  public setEquippedItem(
    category: ItemCategory,
    rarity: Rarity,
    buildMode: boolean
  ): void {
    const key = buildMode ? 'blueprint' : `${category}_${rarity}`;
    if (key === this.activeWeaponKey) return;
    this.activeWeaponKey = key;

    // Clear previous mounted item while preserving muzzleFlashMesh
    for (let i = this.weaponMount.children.length - 1; i >= 0; i--) {
      const child = this.weaponMount.children[i];
      if (child !== this.muzzleFlashMesh) {
        this.weaponMount.remove(child);
      }
    }

    const { group, muzzlePoint } = createItemModel(
      buildMode ? 'blueprint' : category,
      rarity
    );
    // Orient handheld weapon along forearm (-Y -> -Z when arm is raised)
    group.rotation.x = Math.PI * 0.5;
    this.weaponMount.add(group);

    this.currentMuzzleLocal.copy(muzzlePoint).applyAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI * 0.5);
    this.muzzleFlashMesh.position.copy(this.currentMuzzleLocal);
  }

  public triggerMuzzleFlash(): void {
    this.muzzleFlashTimer = 0.055;
    this.muzzleFlashMesh.visible = true;
    this.muzzleFlashMesh.rotation.z = Math.random() * Math.PI * 2;
  }

  public getWorldMuzzlePosition(out: THREE.Vector3): THREE.Vector3 {
    this.root.updateMatrixWorld(true);
    out.copy(this.currentMuzzleLocal);
    this.weaponMount.localToWorld(out);
    return out;
  }

  public update(dt: number, state: CharacterAnimInput, elapsed: number): void {
    if (this.muzzleFlashTimer > 0) {
      this.muzzleFlashTimer -= dt;
      if (this.muzzleFlashTimer <= 0) {
        this.muzzleFlashMesh.visible = false;
      }
    }

    this.gliderGroup.visible = !!state.gliding;
    if (state.gliding) {
      this.gliderGroup.rotation.y = elapsed * 1.4;
    }

    const moving = state.speed > 0.35;
    const freq = state.isSprinting ? 12.5 : 8.8;
    if (moving && state.isGrounded) {
      this.walkCycle += dt * freq * Math.min(1.35, state.speed / 5.5);
    } else {
      this.walkCycle += dt * 1.8;
    }

    const strideAmp = !state.isGrounded
      ? 0.32
      : moving
      ? state.isSprinting
        ? 0.78
        : 0.52
      : 0.0;

    const legSin = Math.sin(this.walkCycle);
    const legCos = Math.cos(this.walkCycle);

    // Pelvis height & bob (crouch lowers cleanly from 0.92m -> 0.66m)
    const basePelvisY = state.isCrouching ? 0.66 : 0.92;
    const bob =
      moving && state.isGrounded
        ? Math.abs(legCos) * (state.isSprinting ? 0.055 : 0.032)
        : Math.sin(elapsed * 2.2) * 0.012;
    this.pelvis.position.y = THREE.MathUtils.lerp(this.pelvis.position.y, basePelvisY + bob, Math.min(1, dt * 16));

    // Legs animation
    if (!state.isGrounded) {
      if (state.gliding) {
        this.rightHip.rotation.x = 0.22 + Math.sin(elapsed * 3) * 0.08;
        this.leftHip.rotation.x = 0.12 - Math.sin(elapsed * 3) * 0.08;
        this.rightKnee.rotation.x = -0.35;
        this.leftKnee.rotation.x = -0.25;
      } else {
        this.rightHip.rotation.x = 0.55;
        this.leftHip.rotation.x = 0.25;
        this.rightKnee.rotation.x = -0.75;
        this.leftKnee.rotation.x = -0.45;
      }
    } else {
      const crouchHip = state.isCrouching ? 0.52 : 0;
      const crouchKnee = state.isCrouching ? -0.82 : 0;
      this.rightHip.rotation.x = crouchHip + legSin * strideAmp;
      this.leftHip.rotation.x = crouchHip - legSin * strideAmp;
      this.rightKnee.rotation.x = crouchKnee - Math.max(0, -legCos) * strideAmp * 0.85;
      this.leftKnee.rotation.x = crouchKnee - Math.max(0, legCos) * strideAmp * 0.85;
    }

    // Torso lean & pitch
    const forwardLean = state.isSprinting && moving ? 0.22 : moving ? 0.08 : 0;
    const pitchInfluence = state.isAiming || !state.buildMode ? state.aimPitch * 0.45 : 0;
    this.torso.rotation.x = THREE.MathUtils.lerp(
      this.torso.rotation.x,
      -forwardLean + pitchInfluence,
      Math.min(1, dt * 14)
    );
    this.headGroup.rotation.x = state.aimPitch * 0.45;

    // Arms & Weapon Pose
    if (state.gliding) {
      this.rightShoulder.rotation.set(2.85, 0, -0.15);
      this.rightElbow.rotation.set(0.25, 0, 0);
      this.leftShoulder.rotation.set(2.85, 0, 0.15);
      this.leftElbow.rotation.set(0.25, 0, 0);
      return;
    }

    if (state.buildMode) {
      // Holding blueprint & sketching with pencil
      this.rightShoulder.rotation.set(0.85 + Math.sin(elapsed * 7) * 0.08, -0.18, 0);
      this.rightElbow.rotation.set(0.65, 0, 0);
      this.leftShoulder.rotation.set(0.92, 0.28, 0);
      this.leftElbow.rotation.set(0.6, 0, 0);
      return;
    }

    if (state.isConsuming) {
      // Drinking shield potion / applying medkit at chest/mouth
      const sip = Math.sin(elapsed * 8.5) * 0.12;
      this.rightShoulder.rotation.set(1.35 + sip, -0.35, 0);
      this.rightElbow.rotation.set(1.15, 0, 0);
      this.leftShoulder.rotation.set(0.9, 0.35, 0);
      this.leftElbow.rotation.set(0.8, 0, 0);
      return;
    }

    if (state.equippedCategory === 'pickaxe') {
      // Swinging pickaxe vs ready stance
      if (state.swingPhase > 0) {
        // Wind-up 0..0.35 -> powerful chop 0.35..0.75 -> recover 0.75..1
        const p = state.swingPhase;
        const swingAngle =
          p < 0.32
            ? THREE.MathUtils.lerp(0.8, 2.35, p / 0.32)
            : p < 0.72
            ? THREE.MathUtils.lerp(2.35, 0.15, (p - 0.32) / 0.4)
            : THREE.MathUtils.lerp(0.15, 0.8, (p - 0.72) / 0.28);
        this.rightShoulder.rotation.set(swingAngle, -0.22, 0);
        this.rightElbow.rotation.set(0.45, 0, 0);
        this.leftShoulder.rotation.set(swingAngle * 0.9, 0.32, 0);
        this.leftElbow.rotation.set(0.55, 0, 0);
      } else {
        const armSwing = moving ? -legSin * 0.35 : Math.sin(elapsed * 2) * 0.04;
        this.rightShoulder.rotation.set(0.68 + armSwing, -0.22, 0.08);
        this.rightElbow.rotation.set(0.62, 0, 0);
        this.leftShoulder.rotation.set(0.5 + legSin * 0.35, 0.28, -0.08);
        this.leftElbow.rotation.set(0.55, 0, 0);
      }
      return;
    }

    // Ranged Firearm Stance (Hipfire, ADS, or Reloading)
    if (state.isReloading) {
      const rp = state.reloadProgress;
      const magSlap = Math.sin(rp * Math.PI * 2) * 0.32;
      this.rightShoulder.rotation.set(1.05, -0.28, -0.25);
      this.rightElbow.rotation.set(0.65, 0, 0);
      this.leftShoulder.rotation.set(1.15 + magSlap, 0.55, 0);
      this.leftElbow.rotation.set(0.85 - magSlap * 0.5, 0, 0);
    } else {
      const adsFactor = state.isAiming ? 1.0 : 0.0;
      const armPitch =
        THREE.MathUtils.lerp(1.12, 1.48, adsFactor) +
        state.aimPitch * 0.55 +
        state.recoilKick * 0.26;
      const sway = moving && !state.isAiming ? Math.sin(this.walkCycle) * 0.06 : 0;

      this.rightShoulder.rotation.set(armPitch + sway, -0.14 - adsFactor * 0.08, 0);
      this.rightElbow.rotation.set(0.32 + state.recoilKick * 0.18, 0, 0);

      // Left support hand grips weapon forend
      this.leftShoulder.rotation.set(armPitch + 0.06 - sway, 0.48, 0);
      this.leftElbow.rotation.set(0.52, 0, 0);
    }
  }
}
