"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import { useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";

/**
 * 3D Lohitha: built from primitives in the same palette as the illustration
 * (long black hair, white rolled-sleeve shirt, charcoal wide-leg trousers,
 * white sneakers). She walks toward the cursor across the hero, turns to face
 * it, tracks it with her head and eyes, leans into her steps, breathes, blinks,
 * and waves when the pointer arrives.
 */

const C = {
  skin: "#c18560",
  skinDark: "#a86c4a",
  hair: "#16151b",
  shirt: "#f5f1e8",
  shirtShade: "#e3dccb",
  trouser: "#35363d",
  shoe: "#fafaf5",
  sole: "#d8d3c6",
  iris: "#3b2418",
  lips: "#8a3d32",
  cheek: "#e0866c",
};

/** Hero-wide pointer: -1…1 on each axis, 0 when the pointer is away. */
export type AvatarPointer = { x: MotionValue<number>; y: MotionValue<number> };

/** How far she can walk to either side, in metres (the canvas is ~3m wide). */
const WALK_RANGE = 0.5;

const damp = (current: number, target: number, lambda: number, dt: number) =>
  current + (target - current) * (1 - Math.exp(-lambda * dt));
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function useMaterials() {
  return useMemo(() => {
    const std = (color: string, roughness = 0.75, extra: THREE.MeshStandardMaterialParameters = {}) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, ...extra });
    return {
      skin: std(C.skin, 0.6),
      skinDark: std(C.skinDark, 0.65),
      hair: std(C.hair, 0.45, { metalness: 0.05 }),
      shirt: std(C.shirt, 0.85),
      shirtShade: std(C.shirtShade, 0.85),
      trouser: std(C.trouser, 0.8),
      shoe: std(C.shoe, 0.55),
      sole: std(C.sole, 0.7),
      eyeWhite: std("#ffffff", 0.3),
      iris: std(C.iris, 0.35),
      pupil: std("#0b0807", 0.3),
      shine: new THREE.MeshBasicMaterial({ color: "#ffffff" }),
      lips: std(C.lips, 0.5),
      cheek: std(C.cheek, 0.9, { transparent: true, opacity: 0.35 }),
      button: std("#cfc6b2", 0.5),
    };
  }, []);
}

type Mats = ReturnType<typeof useMaterials>;

function Eye({ x, mats, eyeRef }: { x: number; mats: Mats; eyeRef: RefObject<THREE.Group | null> }) {
  return (
    <group position={[x, 0.148, 0.098]}>
      <mesh material={mats.eyeWhite} scale={[1, 1.12, 0.6]}>
        <sphereGeometry args={[0.033, 24, 16]} />
      </mesh>
      {/* the iris assembly rotates about the eye centre to look around */}
      <group ref={eyeRef}>
        <mesh material={mats.iris} position={[0, 0, 0.013]} scale={[1, 1.1, 0.55]}>
          <sphereGeometry args={[0.021, 20, 14]} />
        </mesh>
        <mesh material={mats.pupil} position={[0, 0, 0.02]} scale={[1, 1.1, 0.5]}>
          <sphereGeometry args={[0.011, 16, 12]} />
        </mesh>
        <mesh material={mats.shine} position={[0.008, 0.01, 0.025]}>
          <sphereGeometry args={[0.0045, 10, 8]} />
        </mesh>
      </group>
    </group>
  );
}

function Arm({
  side,
  mats,
  shoulderRef,
  elbowRef,
}: {
  side: 1 | -1;
  mats: Mats;
  shoulderRef: RefObject<THREE.Group | null>;
  elbowRef: RefObject<THREE.Group | null>;
}) {
  return (
    <group ref={shoulderRef} position={[side * 0.2, 0.47, 0]}>
      {/* sleeve */}
      <mesh castShadow material={mats.shirt} position={[0, -0.12, 0]}>
        <capsuleGeometry args={[0.052, 0.16, 6, 16]} />
      </mesh>
      {/* rolled cuff */}
      <mesh castShadow material={mats.shirtShade} position={[0, -0.255, 0]}>
        <cylinderGeometry args={[0.056, 0.054, 0.05, 20]} />
      </mesh>
      <group ref={elbowRef} position={[0, -0.27, 0]}>
        <mesh castShadow material={mats.skin} position={[0, -0.1, 0]}>
          <capsuleGeometry args={[0.038, 0.15, 6, 14]} />
        </mesh>
        <mesh castShadow material={mats.skin} position={[0, -0.225, 0.008]} scale={[0.85, 1.15, 0.7]}>
          <sphereGeometry args={[0.045, 16, 12]} />
        </mesh>
      </group>
    </group>
  );
}

function Leg({ side, mats, legRef }: { side: 1 | -1; mats: Mats; legRef: RefObject<THREE.Group | null> }) {
  return (
    <group ref={legRef} position={[side * 0.085, 0.95, 0]}>
      {/* wide-leg trouser */}
      <mesh castShadow material={mats.trouser} position={[0, -0.44, 0]}>
        <cylinderGeometry args={[0.088, 0.125, 0.88, 24]} />
      </mesh>
      {/* sneaker */}
      <group position={[side * 0.005, -0.95, 0.035]}>
        <mesh castShadow material={mats.shoe} position={[0, 0.045, 0]} scale={[0.07, 0.048, 0.135]}>
          <sphereGeometry args={[1, 20, 14]} />
        </mesh>
        <mesh material={mats.sole} position={[0, 0.012, 0]} scale={[0.072, 0.012, 0.137]}>
          <cylinderGeometry args={[1, 1, 1, 24]} />
        </mesh>
      </group>
    </group>
  );
}

function Figure({ pointer, paused, still, waveRef }: Props & { waveRef: RefObject<number> }) {
  const mats = useMaterials();

  const shirtGeo = useMemo(() => {
    // untucked shirt from hem (y = -0.06) to shoulders, flattened front-to-back below
    const profile: [number, number][] = [
      [0, -0.06], [0.178, -0.06], [0.172, 0.04], [0.16, 0.18], [0.162, 0.3],
      [0.172, 0.4], [0.16, 0.48], [0.1, 0.535], [0.05, 0.55], [0, 0.552],
    ];
    return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 40);
  }, []);
  const smileGeo = useMemo(() => new THREE.TorusGeometry(0.03, 0.006, 8, 24, Math.PI), []);
  // hair: a dome over the whole top of the head, plus a shell over the sides and
  // back that starts just in front of the ears, so the face stays open
  const hairDomeGeo = useMemo(() => new THREE.SphereGeometry(0.137, 40, 16, 0, Math.PI * 2, 0, 1.08), []);
  const hairShellGeo = useMemo(
    () => new THREE.SphereGeometry(0.139, 40, 20, Math.PI / 2 + 1.3, Math.PI * 2 - 2.6, 0.7, 1.45),
    [],
  );

  const root = useRef<THREE.Group>(null);
  const hips = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const eyeL = useRef<THREE.Group>(null);
  const eyeR = useRef<THREE.Group>(null);
  const eyesWrap = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const shL = useRef<THREE.Group>(null);
  const shR = useRef<THREE.Group>(null);
  const elL = useRef<THREE.Group>(null);
  const elR = useRef<THREE.Group>(null);

  const s = useRef({
    t: 0,
    x: 0,
    vx: 0,
    phase: 0,
    yaw: 0,
    headYaw: 0,
    headPitch: 0,
    eyeYaw: 0,
    eyePitch: 0,
    lean: 0,
    nextBlink: 2.2,
    blinkT: -1,
    waveSeen: 0,
    waveT: -1,
  });

  useFrame((_, rawDt) => {
    if (paused) return;
    const dt = Math.min(rawDt, 1 / 20);
    const st = s.current;
    st.t += dt;
    const t = st.t;

    // where the pointer is; with no pointer (touch, away) she looks around on her own
    let px = pointer.x.get();
    let py = pointer.y.get();
    const idle = Math.abs(px) < 0.001 && Math.abs(py) < 0.001;
    if (idle) {
      px = Math.sin(t * 0.37) * 0.55 + Math.sin(t * 0.13) * 0.2;
      py = Math.sin(t * 0.29 + 1) * 0.25;
    }

    // ---- walk toward the cursor ----
    const targetX = still || idle ? 0 : clamp(px, -1, 1) * WALK_RANGE;
    const prevX = st.x;
    st.x = damp(st.x, targetX, 1.6, dt);
    const vx = (st.x - prevX) / dt;
    st.vx = damp(st.vx, vx, 10, dt);
    const speed = clamp(Math.abs(st.vx) / 0.55, 0, 1);
    st.phase += Math.abs(st.x - prevX) * 11;

    // body turns toward the cursor, and toward her direction of travel while walking
    const travelYaw = Math.sign(st.vx) * speed * 0.75;
    const lookYaw = px * 0.45;
    st.yaw = damp(st.yaw, travelYaw + lookYaw * (1 - speed), 5, dt);
    st.lean = damp(st.lean, clamp(-st.vx * 0.12, -0.12, 0.12), 6, dt);

    // head and eyes cover the rest of the angle to the cursor
    st.headYaw = damp(st.headYaw, clamp(px * 0.75 - st.yaw, -0.75, 0.75), 7, dt);
    st.headPitch = damp(st.headPitch, clamp(py * 0.32, -0.25, 0.32), 7, dt);
    st.eyeYaw = damp(st.eyeYaw, clamp(px * 0.9 - st.yaw - st.headYaw, -0.45, 0.45), 14, dt);
    st.eyePitch = damp(st.eyePitch, clamp(py * 0.4 - st.headPitch, -0.3, 0.3), 14, dt);

    const stride = Math.sin(st.phase);
    const breath = Math.sin(t * 1.6);

    if (root.current) {
      root.current.position.x = st.x;
      root.current.rotation.y = st.yaw;
    }
    if (hips.current) {
      hips.current.position.y = Math.abs(Math.sin(st.phase)) * 0.025 * speed - speed * 0.012;
      hips.current.rotation.z = Math.sin(t * 0.9) * 0.012 * (1 - speed) + stride * 0.03 * speed;
    }
    if (torso.current) {
      torso.current.rotation.z = st.lean + Math.sin(t * 0.9) * 0.01;
      torso.current.rotation.x = 0.03 * speed;
      torso.current.rotation.y = -stride * 0.08 * speed;
      torso.current.scale.set(1 + breath * 0.006, 1 + breath * 0.01, 0.72 + breath * 0.008);
    }
    if (head.current) {
      head.current.rotation.y = st.headYaw;
      head.current.rotation.x = st.headPitch;
      head.current.rotation.z = Math.sin(t * 0.7) * 0.03 - st.lean * 0.5;
    }
    for (const eye of [eyeL.current, eyeR.current]) {
      if (!eye) continue;
      eye.rotation.y = st.eyeYaw;
      eye.rotation.x = st.eyePitch;
    }

    // blink every few seconds
    if (st.blinkT < 0 && t > st.nextBlink) st.blinkT = 0;
    if (st.blinkT >= 0) {
      st.blinkT += dt;
      const k = st.blinkT / 0.16;
      const open = k < 0.5 ? 1 - k * 2 : (k - 0.5) * 2;
      eyesWrap.current?.scale.set(1, Math.max(0.08, Math.min(1, open)), 1);
      if (k >= 1) {
        st.blinkT = -1;
        st.nextBlink = t + 2.4 + Math.random() * 3;
        eyesWrap.current?.scale.set(1, 1, 1);
      }
    }

    // legs and arms: walk cycle blended with a relaxed idle
    if (legL.current) legL.current.rotation.x = stride * 0.42 * speed;
    if (legR.current) legR.current.rotation.x = -stride * 0.42 * speed;

    // hold a pending wave until she has faded in (the canvas fades over ~0.7s)
    if (waveRef.current !== st.waveSeen && st.t > 0.9) {
      st.waveSeen = waveRef.current;
      if (!still) st.waveT = 0;
    }
    let waveAmt = 0;
    if (st.waveT >= 0) {
      st.waveT += dt;
      const d = 2.2;
      waveAmt = st.waveT < 0.35 ? st.waveT / 0.35 : st.waveT > d - 0.4 ? Math.max(0, (d - st.waveT) / 0.4) : 1;
      if (st.waveT > d) st.waveT = -1;
    }

    const idleSway = Math.sin(t * 1.1) * 0.03;
    if (shL.current && elL.current) {
      // her right arm (viewer's left) waves
      const swingX = -stride * 0.38 * speed;
      shL.current.rotation.x = swingX * (1 - waveAmt) + waveAmt * -0.15;
      shL.current.rotation.z = -0.1 - idleSway * (1 - speed) + waveAmt * -2.35;
      elL.current.rotation.z = waveAmt * (-0.5 + Math.sin(t * 9) * 0.35);
      elL.current.rotation.x = -0.18 * (1 - waveAmt) - speed * 0.25;
    }
    if (shR.current && elR.current) {
      shR.current.rotation.x = stride * 0.38 * speed;
      shR.current.rotation.z = 0.1 + idleSway * (1 - speed);
      elR.current.rotation.x = -0.18 - speed * 0.25;
    }
  });

  return (
    <group ref={root}>
      <group ref={hips}>
        <Leg side={-1} mats={mats} legRef={legL} />
        <Leg side={1} mats={mats} legRef={legR} />
        {/* high waist, mostly under the untucked shirt */}
        <mesh castShadow material={mats.trouser} position={[0, 0.97, 0]} scale={[1, 1, 0.66]}>
          <cylinderGeometry args={[0.148, 0.158, 0.12, 28]} />
        </mesh>

        <group ref={torso} position={[0, 1.0, 0]} scale={[1, 1, 0.72]}>
          <mesh castShadow receiveShadow geometry={shirtGeo} material={mats.shirt} />
          {/* placket + buttons */}
          <mesh material={mats.shirtShade} position={[0.006, 0.22, 0.163]} scale={[1, 1, 1 / 0.72]}>
            <boxGeometry args={[0.012, 0.5, 0.004]} />
          </mesh>
          {[0.04, 0.15, 0.26, 0.37].map((y) => (
            <mesh key={y} material={mats.button} position={[0.018, y, 0.17]} scale={[1, 1, 1 / 0.72]}>
              <sphereGeometry args={[0.007, 8, 6]} />
            </mesh>
          ))}
          {/* collar */}
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              castShadow
              material={mats.shirt}
              position={[side * 0.05, 0.53, 0.07]}
              rotation={[0.5, 0, side * -0.55]}
              scale={[1, 1, 1 / 0.72]}
            >
              <boxGeometry args={[0.075, 0.05, 0.012]} />
            </mesh>
          ))}
          {/* open neckline */}
          <mesh material={mats.skin} position={[0, 0.5, 0.115]} rotation={[0.35, 0, Math.PI / 4]} scale={[1, 1, 1 / 0.72]}>
            <boxGeometry args={[0.055, 0.055, 0.01]} />
          </mesh>

          <Arm side={-1} mats={mats} shoulderRef={shL} elbowRef={elL} />
          <Arm side={1} mats={mats} shoulderRef={shR} elbowRef={elR} />

          {/* long hair falling down her back, and a lock over her left shoulder */}
          <mesh castShadow material={mats.hair} position={[0, 0.36, -0.13]} scale={[1.3, 1, 0.5]}>
            <capsuleGeometry args={[0.11, 0.36, 6, 18]} />
          </mesh>
          <mesh castShadow material={mats.hair} position={[0.128, 0.4, 0.118]} rotation={[0.18, 0, -0.12]} scale={[1.35, 1, 0.6]}>
            <capsuleGeometry args={[0.036, 0.3, 6, 12]} />
          </mesh>

          {/* neck → head (undo the torso's z-squash so the head stays round) */}
          <group position={[0, 0.55, 0.0]} scale={[1, 1, 1 / 0.72]}>
            <mesh castShadow material={mats.skinDark} position={[0, 0.04, 0]}>
              <cylinderGeometry args={[0.044, 0.048, 0.1, 16]} />
            </mesh>
            <group ref={head} position={[0, 0.08, 0]} scale={1.12}>
              <group position={[0, 0.13, 0]}>
                <mesh castShadow material={mats.skin} scale={[1, 1.1, 1.0]}>
                  <sphereGeometry args={[0.125, 40, 30]} />
                </mesh>
                {/* ears */}
                {[-1, 1].map((side) => (
                  <mesh key={side} material={mats.skinDark} position={[side * 0.122, 0.0, -0.005]} scale={[0.5, 1, 0.8]}>
                    <sphereGeometry args={[0.03, 12, 10]} />
                  </mesh>
                ))}
                {/* cheeks, nose, smile, brows */}
                {[-1, 1].map((side) => (
                  <mesh key={side} material={mats.cheek} position={[side * 0.068, -0.03, 0.098]} scale={[1, 0.6, 0.3]}>
                    <sphereGeometry args={[0.024, 12, 10]} />
                  </mesh>
                ))}
                <mesh material={mats.skin} position={[0, -0.005, 0.124]} scale={[0.9, 1.1, 0.9]}>
                  <sphereGeometry args={[0.014, 12, 10]} />
                </mesh>
                <mesh geometry={smileGeo} material={mats.lips} position={[0, -0.045, 0.117]} rotation={[0.25, 0, Math.PI]} />
                {[-1, 1].map((side) => (
                  <mesh
                    key={side}
                    material={mats.hair}
                    position={[side * 0.048, 0.058, 0.104]}
                    rotation={[-0.35, side * 0.35, side * -0.12]}
                  >
                    <boxGeometry args={[0.05, 0.009, 0.008]} />
                  </mesh>
                ))}
                {/* eyes (the wrapper scales flat to blink) */}
                <group ref={eyesWrap} position={[0, 0.0, 0]}>
                  <group position={[0, -0.13, 0]}>
                    <Eye x={-0.046} mats={mats} eyeRef={eyeL} />
                    <Eye x={0.046} mats={mats} eyeRef={eyeR} />
                  </group>
                </group>
                {/* hair: cap open at the face, fringe over the forehead, strands framing the face */}
                <mesh castShadow geometry={hairDomeGeo} material={mats.hair} position={[0, 0.006, -0.002]} scale={[1.02, 1.1, 1.03]} rotation={[0.12, 0, 0.06]} />
                <mesh castShadow geometry={hairShellGeo} material={mats.hair} position={[0, 0.004, -0.006]} scale={[1.03, 1.12, 1.05]} />
                {[-1, 1].map((side) => (
                  <mesh key={side} castShadow material={mats.hair} position={[side * 0.118, -0.06, 0.035]} rotation={[0, 0, side * 0.08]}>
                    <capsuleGeometry args={[0.028, 0.16, 6, 10]} />
                  </mesh>
                ))}
                <mesh castShadow material={mats.hair} position={[0, -0.05, -0.08]} scale={[1.35, 1.2, 0.7]}>
                  <sphereGeometry args={[0.11, 24, 18]} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

type Props = {
  pointer: AvatarPointer;
  /** freeze (pause button, or off screen) */
  paused: boolean;
  /** reduced motion: no walking or waving, gaze only */
  still: boolean;
};

export default function Avatar3D({
  pointer,
  paused,
  still,
  wave,
}: Props & { wave: RefObject<number> }) {
  const [ready, setReady] = useState(false);
  return (
    <div className="size-full transition-opacity duration-700" style={{ opacity: ready ? 1 : 0 }}>
      <Canvas
        shadows
        dpr={[1, 1.75]}
        frameloop={paused ? "never" : "always"}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 1.0, 4.7], fov: 27, near: 0.1, far: 30 }}
        onCreated={({ camera, gl }) => {
          camera.lookAt(0, 0.93, 0);
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
          setReady(true);
        }}
        style={{ pointerEvents: "none" }}
        aria-hidden
      >
        <hemisphereLight args={["#fff7ea", "#c8b796", 1.15]} />
        <directionalLight
          position={[-2.2, 4, 3]}
          intensity={1.9}
          color="#fff3df"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-2}
          shadow-camera-right={2}
          shadow-camera-top={2.4}
          shadow-camera-bottom={-0.4}
          shadow-bias={-0.0004}
          shadow-radius={6}
        />
        <directionalLight position={[2.5, 2.2, -2.5]} intensity={0.7} color="#ffe6c0" />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[8, 8]} />
          <shadowMaterial opacity={0.17} />
        </mesh>
        <Figure pointer={pointer} paused={paused} still={still} waveRef={wave} />
      </Canvas>
    </div>
  );
}
