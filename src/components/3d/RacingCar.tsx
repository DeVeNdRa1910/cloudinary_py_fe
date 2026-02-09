"use client";

import { useRef, Suspense } from "react";
import { useFrame } from "@react-three/fiber";
import { Group } from "three";

interface RacingCarProps {
  theme?: "images" | "files";
}

// Colors defined clearly - matching reference image (RED rim accents, not yellow)
const COLORS = {
  pureRed: "#ff0000",
  carDarkRed: "#cc0000",
  carbonFiber: "#000000",
  rimRed: "#ff0000", // RED rim accents matching reference
  tireBlack: "#050505",
  white: "#ffffff"
};

// Try to load a GLTF model if available, otherwise use procedural
function F1CarModel({ carRef, theme }: { carRef: React.RefObject<Group | null>; theme?: "images" | "files" }) {
  // Try to load model from public folder
  try {
    // This will only work if you have a model file at /public/models/f1-car.glb
    // const { scene } = useGLTF("/models/f1-car.glb");
    // return <primitive object={scene} ref={carRef} />;
  } catch (e) {
    // Fall through to procedural model
  }
  
  return <ProceduralF1Car carRef={carRef} theme={theme} />;
}

function ProceduralF1Car({ carRef, theme = "images" }: { carRef: React.RefObject<Group | null>; theme?: "images" | "files" }) {
  return (
    <group ref={carRef} position={[0, 0, 0]} scale={[2.2, 2.2, 2.2]}>
      
      {/* 1. CHASSIS / MONOCOQUE (Tapered Cylinder for realism) */}
      <mesh position={[0, 0.08, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.35, 4.2, 32]} />
        <meshStandardMaterial 
          color={COLORS.pureRed} 
          metalness={0.9} 
          roughness={0.1}
          emissive={COLORS.carDarkRed}
          emissiveIntensity={0.1}
        />
      </mesh>

      {/* 2. NOSE CONE (Pointed - matching reference) */}
      <mesh position={[2.1, 0.06, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <coneGeometry args={[0.15, 0.8, 32]} />
        <meshStandardMaterial 
          color={COLORS.pureRed} 
          metalness={0.9} 
          roughness={0.1}
        />
      </mesh>

      {/* 3. FRONT WING (Multi-element, black with red endplates) */}
      {/* Main Plane */}
      <mesh position={[2.3, 0.02, 0]} castShadow>
        <boxGeometry args={[0.15, 0.08, 2.4]} />
        <meshStandardMaterial 
          color={COLORS.carbonFiber} 
          metalness={0.95} 
          roughness={0.05}
        />
      </mesh>
      {/* Second Element */}
      <mesh position={[2.3, 0.1, 0]} castShadow>
        <boxGeometry args={[0.1, 0.05, 2.2]} />
        <meshStandardMaterial 
          color={COLORS.carbonFiber} 
          metalness={0.95} 
          roughness={0.05}
        />
      </mesh>
      {/* Front Wing Endplates (RED - matching reference) */}
      <mesh position={[2.3, 0.06, 1.2]}>
        <boxGeometry args={[0.18, 0.25, 0.1]} />
        <meshStandardMaterial 
          color={COLORS.pureRed} 
          metalness={0.9} 
          roughness={0.1}
        />
      </mesh>
      <mesh position={[2.3, 0.06, -1.2]}>
        <boxGeometry args={[0.18, 0.25, 0.1]} />
        <meshStandardMaterial 
          color={COLORS.pureRed} 
          metalness={0.9} 
          roughness={0.1}
        />
      </mesh>

      {/* 4. SCULPTED SIDEPODS (The "Coca-Cola" shape - large and detailed) */}
      {/* Left Sidepod - Upper (Red) */}
      <mesh position={[-0.4, 0.08, 1.0]} castShadow>
        <boxGeometry args={[2.0, 0.45, 0.65]} />
        <meshStandardMaterial 
          color={COLORS.pureRed} 
          metalness={0.9} 
          roughness={0.1}
        />
      </mesh>
      {/* Left Sidepod - Lower (Black carbon fiber) */}
      <mesh position={[-0.4, -0.1, 1.0]} castShadow>
        <boxGeometry args={[2.0, 0.28, 0.65]} />
        <meshStandardMaterial 
          color={COLORS.carbonFiber} 
          metalness={0.95} 
          roughness={0.05}
        />
      </mesh>
      {/* Right Sidepod - Upper (Red) */}
      <mesh position={[-0.4, 0.08, -1.0]} castShadow>
        <boxGeometry args={[2.0, 0.45, 0.65]} />
        <meshStandardMaterial 
          color={COLORS.pureRed} 
          metalness={0.9} 
          roughness={0.1}
        />
      </mesh>
      {/* Right Sidepod - Lower (Black carbon fiber) */}
      <mesh position={[-0.4, -0.1, -1.0]} castShadow>
        <boxGeometry args={[2.0, 0.28, 0.65]} />
        <meshStandardMaterial 
          color={COLORS.carbonFiber} 
          metalness={0.95} 
          roughness={0.05}
        />
      </mesh>
      
      {/* Sidepod Sculpting - Curved sections */}
      <mesh position={[-0.6, 0.22, 1.0]} castShadow>
        <boxGeometry args={[1.2, 0.18, 0.55]} />
        <meshStandardMaterial 
          color={COLORS.pureRed} 
          metalness={0.9} 
          roughness={0.1}
        />
      </mesh>
      <mesh position={[-0.6, 0.22, -1.0]} castShadow>
        <boxGeometry args={[1.2, 0.18, 0.55]} />
        <meshStandardMaterial 
          color={COLORS.pureRed} 
          metalness={0.9} 
          roughness={0.1}
        />
      </mesh>

      {/* 5. ENGINE COVER / REAR BODY */}
      <mesh position={[-1.0, 0.2, 0]} castShadow>
        <boxGeometry args={[1.4, 0.32, 1.6]} />
        <meshStandardMaterial 
          color={COLORS.pureRed} 
          metalness={0.9} 
          roughness={0.1}
        />
      </mesh>

      {/* 6. REAR WING (Large DRS Style - All black) */}
      <group position={[-1.8, 0.5, 0]}>
        {/* Main Plane */}
        <mesh castShadow>
          <boxGeometry args={[0.1, 0.35, 1.8]} />
          <meshStandardMaterial 
            color={COLORS.carbonFiber} 
            metalness={0.95} 
            roughness={0.05}
          />
        </mesh>
        {/* Upper Element */}
        <mesh position={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[0.08, 0.25, 1.6]} />
          <meshStandardMaterial 
            color={COLORS.carbonFiber} 
            metalness={0.95} 
            roughness={0.05}
          />
        </mesh>
        {/* Endplates */}
        <mesh position={[0, 0.15, 0.9]}>
          <boxGeometry args={[0.1, 0.6, 0.1]} />
          <meshStandardMaterial 
            color={COLORS.carbonFiber} 
            metalness={0.95} 
            roughness={0.05}
          />
        </mesh>
        <mesh position={[0, 0.15, -0.9]}>
          <boxGeometry args={[0.1, 0.6, 0.1]} />
          <meshStandardMaterial 
            color={COLORS.carbonFiber} 
            metalness={0.95} 
            roughness={0.05}
          />
        </mesh>
      </group>

      {/* 7. WHEELS WITH RED RIM ACCENTS (matching reference image) */}
      {[ 
        { pos: [1.1, 0, 1.1], rear: false }, 
        { pos: [1.1, 0, -1.1], rear: false },
        { pos: [-1.1, 0, 1.1], rear: true },
        { pos: [-1.1, 0, -1.1], rear: true }
      ].map((w, i) => (
        <group key={i} position={w.pos as [number, number, number]} rotation={[Math.PI / 2, 0, 0]}>
          {/* Tire */}
          <mesh castShadow>
            <cylinderGeometry args={[w.rear ? 0.46 : 0.36, w.rear ? 0.46 : 0.36, w.rear ? 0.32 : 0.26, 32]} />
            <meshStandardMaterial 
              color={COLORS.tireBlack} 
              roughness={0.9}
              metalness={0.1}
            />
          </mesh>
          {/* Wheel Cover */}
          <mesh position={[0, w.rear ? 0.16 : 0.13, 0]}>
            <cylinderGeometry args={[w.rear ? 0.44 : 0.34, w.rear ? 0.44 : 0.34, 0.05, 32]} />
            <meshStandardMaterial 
              color={COLORS.carbonFiber} 
              metalness={0.95} 
              roughness={0.05}
            />
          </mesh>
          {/* RED Rim Ring (matching reference - NOT yellow) */}
          <mesh position={[0, w.rear ? 0.18 : 0.15, 0]}>
            <torusGeometry args={[w.rear ? 0.45 : 0.35, 0.018, 8, 32]} />
            <meshStandardMaterial 
              color={COLORS.rimRed} 
              metalness={0.9} 
              roughness={0.1}
              emissive={COLORS.rimRed}
              emissiveIntensity={0.4}
            />
          </mesh>
        </group>
      ))}

      {/* 8. COCKPIT OPENING */}
      <mesh position={[0.3, 0.25, 0]} castShadow>
        <boxGeometry args={[0.9, 0.2, 1.3]} />
        <meshStandardMaterial 
          color={COLORS.carbonFiber} 
          metalness={0.95} 
          roughness={0.05}
        />
      </mesh>

      {/* 9. HALO (Safety Structure) */}
      <mesh position={[0, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.55, 0.035, 8, 32, Math.PI]} />
        <meshStandardMaterial 
          color={COLORS.carbonFiber} 
          metalness={0.95} 
          roughness={0.05}
        />
      </mesh>
      
      {/* Halo Support Posts */}
      <mesh position={[0, 0.3, 0.55]} castShadow>
        <boxGeometry args={[0.05, 0.25, 0.05]} />
        <meshStandardMaterial 
          color={COLORS.carbonFiber} 
          metalness={0.95} 
          roughness={0.05}
        />
      </mesh>
      <mesh position={[0, 0.3, -0.55]} castShadow>
        <boxGeometry args={[0.05, 0.25, 0.05]} />
        <meshStandardMaterial 
          color={COLORS.carbonFiber} 
          metalness={0.95} 
          roughness={0.05}
        />
      </mesh>

      {/* 10. ROLL HOOP / AIR INTAKE */}
      <mesh position={[-0.2, 0.45, 0]} castShadow>
        <boxGeometry args={[0.18, 0.35, 0.45]} />
        <meshStandardMaterial 
          color={COLORS.carbonFiber} 
          metalness={0.95} 
          roughness={0.05}
        />
      </mesh>

      {/* 11. RACING NUMBER AREA (White panel) */}
      <mesh position={[0, 0.25, 0]} castShadow>
        <boxGeometry args={[0.7, 0.12, 0.9]} />
        <meshStandardMaterial 
          color={COLORS.white} 
          metalness={0.3} 
          roughness={0.5}
        />
      </mesh>

      {/* 12. FLOOR (Black) */}
      <mesh position={[0, -0.05, 0]} castShadow>
        <boxGeometry args={[4.5, 0.05, 2.2]} />
        <meshStandardMaterial 
          color={COLORS.carbonFiber} 
          metalness={0.95} 
          roughness={0.05}
        />
      </mesh>
    </group>
  );
}

export default function RacingCar({ theme = "images" }: RacingCarProps) {
  const carRef = useRef<Group>(null);

  // Rotate the car continuously around vertical (Y) axis
  useFrame((state, delta) => {
    if (carRef.current) {
      // Rotate around Y axis (vertical axis) - smooth continuous rotation
      carRef.current.rotation.y += delta * 0.5; // Smooth rotation speed
    }
  });

  return (
    <Suspense fallback={null}>
      <F1CarModel carRef={carRef} theme={theme} />
    </Suspense>
  );
}
