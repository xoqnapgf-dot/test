import * as THREE from "three";
import { HALL } from "./constants";

/**
 * 第一人称控制。
 * 视角有阻尼（不是硬跟随），行走有双谐波脚步起伏 + 横向摆动 + 侧移倾斜，
 * 站立时保留极轻微的呼吸，避免画面完全静死。
 */
export class Player {
  position = new THREE.Vector3(0, HALL.eye, 3.4);
  yaw = 0;
  pitch = -0.04;
  targetYaw = 0;
  targetPitch = -0.04;
  velocity = new THREE.Vector3();
  keys = new Set<string>();
  enabled = false;
  pointerLocked = false;
  moveVec = new THREE.Vector2();

  bobY = 0;
  bobX = 0;
  roll = 0;
  fovBoost = 0;
  speed01 = 0;

  private bobPhase = 0;
  private breath = Math.random() * 10;
  lookSensitivity = 0.0021;
  bounds = { x: 2.78, zMin: 1.9, zMax: 43.6 };

  onKeyDown = (e: KeyboardEvent) => {
    this.keys.add(e.code);
    if (
      ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(
        e.code,
      )
    ) {
      e.preventDefault();
    }
  };

  onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  attach() {
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
  }

  detach() {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    this.keys.clear();
  }

  onBlur = () => this.keys.clear();

  look(dx: number, dy: number) {
    if (!this.enabled) return;
    this.targetYaw -= dx * this.lookSensitivity;
    this.targetPitch -= dy * this.lookSensitivity;
    const lim = Math.PI * 0.40;
    this.targetPitch = Math.max(-lim, Math.min(lim, this.targetPitch));
  }

  applyToCamera(camera: THREE.PerspectiveCamera, baseFov: number) {
    camera.position.set(
      this.position.x + this.bobX,
      HALL.eye + this.bobY,
      this.position.z,
    );
    camera.rotation.set(this.pitch, this.yaw, this.roll, "YXZ");
    const fov = baseFov + this.fovBoost;
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  }

  syncFromCamera(camera: THREE.Camera) {
    this.position.copy(camera.position);
    this.position.y = HALL.eye;
    const e = new THREE.Euler().setFromQuaternion(camera.quaternion, "YXZ");
    this.targetPitch = this.pitch = e.x;
    this.targetYaw = this.yaw = e.y;
    this.roll = 0;
  }

  update(dt: number) {
    // 视角阻尼：即使鼠标是离散事件，镜头也是连续滑行
    const k = 1 - Math.exp(-16 * dt);
    this.yaw += (this.targetYaw - this.yaw) * k;
    this.pitch += (this.targetPitch - this.pitch) * k;
    this.breath += dt;

    if (!this.enabled) {
      this.velocity.multiplyScalar(Math.exp(-6 * dt));
      this.bobY *= 0.92;
      this.bobX *= 0.92;
      this.roll *= 0.9;
      this.fovBoost *= 0.9;
      return;
    }

    const sprint = this.keys.has("ShiftLeft") || this.keys.has("ShiftRight");
    const speed = sprint ? HALL.sprintSpeed : HALL.walkSpeed;

    let x = this.moveVec.x;
    let z = this.moveVec.y;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) z -= 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) z += 1;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) x -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) x += 1;

    const len = Math.hypot(x, z);
    if (len > 1) {
      x /= len;
      z /= len;
    }

    const sin = Math.sin(this.yaw);
    const cos = Math.cos(this.yaw);
    const wishX = x * cos + z * sin;
    const wishZ = z * cos - x * sin;

    const target = new THREE.Vector3(wishX * speed, 0, wishZ * speed);
    // 起步稍慢、收脚稍快，像有体重
    const accel = target.lengthSq() > 0.01 ? 7.5 : 11;
    this.velocity.lerp(target, 1 - Math.exp(-accel * dt));

    this.position.x += this.velocity.x * dt;
    this.position.z += this.velocity.z * dt;
    this.position.x = Math.max(-this.bounds.x, Math.min(this.bounds.x, this.position.x));
    this.position.z = Math.max(this.bounds.zMin, Math.min(this.bounds.zMax, this.position.z));

    const spd = Math.hypot(this.velocity.x, this.velocity.z);
    this.speed01 = Math.min(1, spd / HALL.sprintSpeed);
    const walk01 = Math.min(1, spd / HALL.walkSpeed);

    if (spd > 0.25) this.bobPhase += dt * (3.0 + spd * 1.15);

    // 双谐波：竖直两倍频（每步一次落地），水平一倍频（左右换脚）
    const vert = Math.sin(this.bobPhase * 2.0) * 0.5 + Math.sin(this.bobPhase * 4.0) * 0.08;
    const lat = Math.sin(this.bobPhase);
    const idle = Math.sin(this.breath * 1.15) * 0.006 + Math.sin(this.breath * 0.47) * 0.004;

    this.bobY = vert * 0.026 * walk01 + idle * (1.0 - walk01 * 0.65);
    this.bobX = lat * 0.019 * walk01 + Math.sin(this.breath * 0.33) * 0.004;

    // 侧移时轻微压弯，和真实走动一致
    const strafe = THREE.MathUtils.clamp(x, -1, 1);
    const targetRoll = -strafe * 0.018 * walk01 - lat * 0.0045 * walk01;
    this.roll += (targetRoll - this.roll) * (1 - Math.exp(-7 * dt));

    const targetFov = sprint && spd > 1.5 ? 3.2 : spd > 0.6 ? 1.1 : 0;
    this.fovBoost += (targetFov - this.fovBoost) * (1 - Math.exp(-4 * dt));
  }
}
