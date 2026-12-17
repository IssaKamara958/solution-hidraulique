/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CAMERA_PRESETS,
  CameraPresetId,
  HYDRAULIC_HOTSPOTS,
  HydraulicComponentId,
} from './hydraulicCoreSpecs';

interface HydraulicCoreWebGLProps {
  themeMode: 'light' | 'dark';
  selectedComponent: HydraulicComponentId;
  activePreset: CameraPresetId | null;
  focusTrigger: number;
  flowPlaying: boolean;
  reducedMotion: boolean;
  onSelectComponent: (id: HydraulicComponentId) => void;
  onContextLost: () => void;
  onSoftwareRendererDetected?: (isSoftware: boolean) => void;
}

const FLOW_PARTICLE_COUNT = 24;

export const HydraulicCoreWebGL: React.FC<HydraulicCoreWebGLProps> = ({
  themeMode,
  selectedComponent,
  activePreset,
  focusTrigger,
  flowPlaying,
  reducedMotion,
  onSelectComponent,
  onContextLost,
  onSoftwareRendererDetected,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  // Refs mutables pour synchroniser les props React sans recréer la scène Three.js
  const onSelectRef = useRef(onSelectComponent);
  onSelectRef.current = onSelectComponent;
  const onContextLostRef = useRef(onContextLost);
  onContextLostRef.current = onContextLost;
  const flowPlayingRef = useRef(flowPlaying);
  flowPlayingRef.current = flowPlaying;
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const cameraGoalRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
    active: boolean;
  }>({
    pos: new THREE.Vector3(...CAMERA_PRESETS.overview.pos),
    target: new THREE.Vector3(...CAMERA_PRESETS.overview.target),
    active: false,
  });

  const sceneRef = useRef<THREE.Scene | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const hotspotGroupsRef = useRef<Map<HydraulicComponentId, THREE.Mesh[]>>(new Map());

  // Déclenche une transition caméra douce lors d'un clic sur preset ou composant
  useEffect(() => {
    if (activePreset) {
      const preset = CAMERA_PRESETS[activePreset];
      cameraGoalRef.current.pos.set(...preset.pos);
      cameraGoalRef.current.target.set(...preset.target);
      cameraGoalRef.current.active = true;
      requestRenderRef.current?.();
      return;
    }

    const spot = HYDRAULIC_HOTSPOTS.find((h) => h.id === selectedComponent);
    if (spot && focusTrigger > 0) {
      cameraGoalRef.current.pos.set(...spot.cameraPos);
      cameraGoalRef.current.target.set(...spot.cameraTarget);
      cameraGoalRef.current.active = true;
      requestRenderRef.current?.();
    }
  }, [activePreset, selectedComponent, focusTrigger]);

  // Synchronise les couleurs d'ambiance avec CRYSTAL LIGHT / NEURAL DARK
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const bgHex = themeMode === 'dark' ? 0x071324 : 0xdce9f5;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, themeMode === 'dark' ? 0.014 : 0.01);
    requestRenderRef.current?.();
  }, [themeMode]);

  // Met en valeur le composant sélectionné (emissive subtile)
  useEffect(() => {
    hotspotGroupsRef.current.forEach((meshes, id) => {
      const isSelected = id === selectedComponent;
      for (const mesh of meshes) {
        const mat = mesh.material;
        if (mat instanceof THREE.MeshStandardMaterial) {
          if (mesh.userData.baseEmissive === undefined) {
            mesh.userData.baseEmissive = mat.emissive.getHex();
            mesh.userData.baseEmissiveIntensity = mat.emissiveIntensity;
          }
          if (isSelected) {
            mat.emissive.setHex(0x22d3ee);
            mat.emissiveIntensity = 0.45;
          } else {
            mat.emissive.setHex(mesh.userData.baseEmissive);
            mat.emissiveIntensity = mesh.userData.baseEmissiveIntensity;
          }
        }
      }
    });
    requestRenderRef.current?.();
  }, [selectedComponent]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const initialWidth = Math.max(300, container.clientWidth);
    const initialHeight = Math.max(320, container.clientHeight);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      onContextLostRef.current();
      return;
    }

    // Détection de rendu logiciel (SwiftShader / llvmpipe) pour éviter le gel UI
    const gl = renderer.getContext();
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererString = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|Software|Microsoft Basic Render/i.test(
      rendererString
    );
    onSoftwareRendererDetected?.(isSoftwareGl);

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initialWidth, initialHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute(
      'aria-label',
      'Modèle 3D interactif Hydraulic Core : système de mini-forage solaire'
    );
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const initBg = themeMode === 'dark' ? 0x071324 : 0xdce9f5;
    scene.background = new THREE.Color(initBg);
    scene.fog = new THREE.FogExp2(initBg, themeMode === 'dark' ? 0.014 : 0.01);

    const camera = new THREE.PerspectiveCamera(42, initialWidth / initialHeight, 0.1, 120);
    camera.position.set(...CAMERA_PRESETS.overview.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 5.5;
    controls.maxDistance = 24;
    controls.minPolarAngle = 0.15;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.update();

    // Environnement IBL PBR via RoomEnvironment (aucun asset externe requis)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Éclairage calibré 3 points
    const hemiLight = new THREE.HemisphereLight(0xbbe6ff, 0x6b4c35, 0.85);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff4e0, 1.85);
    sunLight.position.set(10, 16, 11);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 42;
    sunLight.shadow.camera.left = -10;
    sunLight.shadow.camera.right = 10;
    sunLight.shadow.camera.top = 10;
    sunLight.shadow.camera.bottom = -10;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
    rimLight.position.set(-9, 6, -10);
    scene.add(rimLight);

    const aquiferGlow = new THREE.PointLight(0x22d3ee, 1.4, 9);
    aquiferGlow.position.set(0, -3.2, 2.2);
    scene.add(aquiferGlow);

    // Tracking des ressources pour nettoyage intégral à l'unmount
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const clickableMeshes: THREE.Mesh[] = [];
    const hotspotMap = new Map<HydraulicComponentId, THREE.Mesh[]>();
    hotspotGroupsRef.current = hotspotMap;

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const registerHotspot = (
      mesh: THREE.Mesh,
      id: HydraulicComponentId,
      label: string
    ) => {
      mesh.userData.hotspotId = id;
      mesh.userData.hotspotLabel = label;
      clickableMeshes.push(mesh);
      const list = hotspotMap.get(id) ?? [];
      list.push(mesh);
      hotspotMap.set(id, list);
    };

    // =========================================================================
    // 1. COUPE GÉOLOGIQUE VERTICALE (BLOC EN L OUVERT SUR LE FORAGE)
    // =========================================================================
    const strataSpecs = [
      { y: -0.45, h: 0.9, color: 0xb4693e, roughness: 0.92, id: null as HydraulicComponentId | null },
      { y: -1.45, h: 1.1, color: 0x6c584c, roughness: 0.88, id: null as HydraulicComponentId | null },
      { y: -2.6, h: 1.2, color: 0x64748b, roughness: 0.82, id: null as HydraulicComponentId | null },
      { y: -3.9, h: 1.4, color: 0x0e7490, roughness: 0.35, id: 'aquifer' as HydraulicComponentId | null },
    ];

    strataSpecs.forEach((layer) => {
      const mat = trackMat(
        new THREE.MeshStandardMaterial({
          color: layer.color,
          roughness: layer.roughness,
          metalness: layer.id === 'aquifer' ? 0.15 : 0.04,
          transparent: layer.id === 'aquifer',
          opacity: layer.id === 'aquifer' ? 0.84 : 1,
        })
      );

      // Bloc arrière (-Z)
      const backGeo = trackGeo(new THREE.BoxGeometry(8.8, layer.h, 3.2));
      const backMesh = new THREE.Mesh(backGeo, mat);
      backMesh.position.set(0, layer.y, -2.0);
      backMesh.receiveShadow = true;
      scene.add(backMesh);

      // Aile gauche (-X, +Z) laissant un corridor ouvert devant le forage
      const leftGeo = trackGeo(new THREE.BoxGeometry(3.4, layer.h, 3.2));
      const leftMesh = new THREE.Mesh(leftGeo, mat);
      leftMesh.position.set(-2.7, layer.y, 1.2);
      leftMesh.receiveShadow = true;
      scene.add(leftMesh);

      // Aile droite (+X, +Z)
      const rightMesh = new THREE.Mesh(leftGeo, mat);
      rightMesh.position.set(2.7, layer.y, 1.2);
      rightMesh.receiveShadow = true;
      scene.add(rightMesh);

      if (layer.id === 'aquifer') {
        registerHotspot(backMesh, 'aquifer', 'Nappe Aquifère & Grès');
        registerHotspot(leftMesh, 'aquifer', 'Nappe Aquifère & Grès');
        registerHotspot(rightMesh, 'aquifer', 'Nappe Aquifère & Grès');
      }
    });

    // Surface topographique légère autour de l'ouvrage
    const groundMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xc29b6f, roughness: 0.95, metalness: 0.0 })
    );
    const groundBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.2, 0.08, 3.5)), groundMat);
    groundBack.position.set(0, 0.02, -2.0);
    groundBack.receiveShadow = true;
    scene.add(groundBack);

    const groundWingGeo = trackGeo(new THREE.BoxGeometry(3.6, 0.08, 3.5));
    const groundLeft = new THREE.Mesh(groundWingGeo, groundMat);
    groundLeft.position.set(-2.8, 0.02, 1.2);
    groundLeft.receiveShadow = true;
    scene.add(groundLeft);

    const groundRight = new THREE.Mesh(groundWingGeo, groundMat);
    groundRight.position.set(2.8, 0.02, 1.2);
    groundRight.receiveShadow = true;
    scene.add(groundRight);

    // =========================================================================
    // 2. TUBAGE PVC / ACIER OUVERT EN COUPE + CRÉPINE
    // =========================================================================
    const casingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        roughness: 0.32,
        metalness: 0.2,
        side: THREE.DoubleSide,
      })
    );
    // Coupe à 230° laissant voir l'intérieur du tubage et la pompe
    const upperCasingGeo = trackGeo(
      new THREE.CylinderGeometry(0.46, 0.46, 3.0, 28, 1, true, Math.PI * 0.36, Math.PI * 1.28)
    );
    const upperCasing = new THREE.Mesh(upperCasingGeo, casingMat);
    upperCasing.position.set(0, -1.4, 0);
    upperCasing.castShadow = true;
    scene.add(upperCasing);
    registerHotspot(upperCasing, 'casing', 'Tubage & Crépine');

    // Crépine inférieure (anneaux ajourés face à la nappe)
    const screenMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        roughness: 0.25,
        metalness: 0.45,
        side: THREE.DoubleSide,
      })
    );
    const ringGeo = trackGeo(new THREE.TorusGeometry(0.45, 0.04, 10, 28, Math.PI * 1.35));
    for (let i = 0; i < 6; i++) {
      const ring = new THREE.Mesh(ringGeo, screenMat);
      ring.rotation.x = Math.PI / 2;
      ring.rotation.z = -Math.PI * 0.17;
      ring.position.set(0, -3.05 - i * 0.24, 0);
      scene.add(ring);
      registerHotspot(ring, 'casing', 'Tubage & Crépine');
    }

    // =========================================================================
    // 3. POMPE IMMERGÉE + COLONNE DE REFOULEMENT
    // =========================================================================
    const steelMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.22 })
    );
    const pumpBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.22, 0.22, 0.95, 24)),
      steelMat
    );
    pumpBody.position.set(0, -3.45, 0);
    scene.add(pumpBody);
    registerHotspot(pumpBody, 'pump', 'Pompe Immergée');

    const pumpRingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x0891b2,
        emissiveIntensity: 0.65,
        roughness: 0.2,
      })
    );
    const pumpCollar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 24)),
      pumpRingMat
    );
    pumpCollar.position.set(0, -3.12, 0);
    scene.add(pumpCollar);
    registerHotspot(pumpCollar, 'pump', 'Pompe Immergée');

    // Colonne montante de refoulement (pompe -> surface -> château d'eau)
    const pipeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -3.0, 0),
      new THREE.Vector3(0, 0.72, 0),
      new THREE.Vector3(0.45, 0.92, 0),
      new THREE.Vector3(2.85, 0.92, -0.2),
      new THREE.Vector3(2.85, 2.35, -0.2),
    ]);
    const pipeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.22,
        metalness: 0.55,
      })
    );
    const pipeMesh = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(pipeCurve, 64, 0.085, 12, false)),
      pipeMat
    );
    pipeMesh.castShadow = true;
    scene.add(pipeMesh);

    // =========================================================================
    // 4. TÊTE DE FORAGE & STATION DE SURFACE
    // =========================================================================
    const concreteMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9, metalness: 0.05 })
    );
    const apron = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.9, 0.22, 1.9)), concreteMat);
    apron.position.set(0.15, 0.12, 0);
    apron.castShadow = true;
    apron.receiveShadow = true;
    scene.add(apron);
    registerHotspot(apron, 'surface_station', 'Tête de Forage & Station');

    const wellhead = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.32, 0.36, 0.58, 24)),
      steelMat
    );
    wellhead.position.set(0, 0.52, 0);
    wellhead.castShadow = true;
    scene.add(wellhead);
    registerHotspot(wellhead, 'surface_station', 'Tête de Forage & Station');

    // Coffret régulateur MPPT
    const cabinetMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.45 })
    );
    const cabinet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 0.85, 0.38)), cabinetMat);
    cabinet.position.set(-0.72, 0.9, -0.35);
    cabinet.castShadow = true;
    scene.add(cabinet);
    registerHotspot(cabinet, 'surface_station', 'Tête de Forage & Station');

    const statusLedMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 0.9,
      })
    );
    const statusLed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.08, 0.04)), statusLedMat);
    statusLed.position.set(-0.72, 1.05, -0.15);
    scene.add(statusLed);

    // =========================================================================
    // 5. CHAMP SOLAIRE PHOTOVOLTAÏQUE
    // =========================================================================
    const mastGeo = trackGeo(new THREE.CylinderGeometry(0.1, 0.12, 2.1, 16));
    const mast = new THREE.Mesh(mastGeo, steelMat);
    mast.position.set(-2.6, 1.05, -0.4);
    mast.castShadow = true;
    scene.add(mast);

    const pvGroup = new THREE.Group();
    pvGroup.position.set(-2.6, 2.15, -0.4);
    pvGroup.rotation.x = THREE.MathUtils.degToRad(28);

    const pvFrameMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.75, roughness: 0.3 })
    );
    const pvCellsMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e3a8a,
        metalness: 0.45,
        roughness: 0.16,
      })
    );

    const pvFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.3, 0.09, 1.45)), pvFrameMat);
    pvFrame.castShadow = true;
    pvGroup.add(pvFrame);

    const pvCells = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.14, 0.04, 1.3)), pvCellsMat);
    pvCells.position.y = 0.05;
    pvGroup.add(pvCells);
    scene.add(pvGroup);
    registerHotspot(pvCells, 'solar', 'Champ Solaire Photovoltaïque');
    registerHotspot(pvFrame, 'solar', 'Champ Solaire Photovoltaïque');

    // Câble DC solaire -> coffret MPPT
    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.6, 1.9, -0.4),
      new THREE.Vector3(-2.6, 0.25, -0.4),
      new THREE.Vector3(-0.72, 0.25, -0.35),
      new THREE.Vector3(-0.72, 0.6, -0.35),
    ]);
    const cableMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 }));
    const cableMesh = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(cableCurve, 24, 0.035, 8, false)),
      cableMat
    );
    scene.add(cableMesh);

    // =========================================================================
    // 6. CHÂTEAU D'EAU SURÉLEVÉ
    // =========================================================================
    const towerCenter = new THREE.Vector3(2.85, 0, -0.2);
    const legGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 2.55, 12));
    const offsets = [
      [-0.65, -0.65],
      [0.65, -0.65],
      [-0.65, 0.65],
      [0.65, 0.65],
    ];
    offsets.forEach(([ox, oz]) => {
      const leg = new THREE.Mesh(legGeo, steelMat);
      leg.position.set(towerCenter.x + ox, 1.28, towerCenter.z + oz);
      leg.castShadow = true;
      scene.add(leg);
      registerHotspot(leg, 'tank', 'Château d’Eau / Réservoir');
    });

    const platform = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.75, 0.12, 1.75)),
      steelMat
    );
    platform.position.set(towerCenter.x, 2.55, towerCenter.z);
    platform.castShadow = true;
    scene.add(platform);

    const tankShellMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        roughness: 0.18,
        metalness: 0.08,
        transparent: true,
        opacity: 0.42,
        transmission: 0.35,
      })
    );
    const tankShell = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.86, 0.86, 1.45, 32)),
      tankShellMat
    );
    tankShell.position.set(towerCenter.x, 3.34, towerCenter.z);
    tankShell.castShadow = true;
    scene.add(tankShell);
    registerHotspot(tankShell, 'tank', 'Château d’Eau / Réservoir');

    const waterCoreMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        emissive: 0x0369a1,
        emissiveIntensity: 0.25,
        roughness: 0.15,
      })
    );
    const waterCore = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.76, 0.76, 0.92, 28)),
      waterCoreMat
    );
    waterCore.position.set(towerCenter.x, 3.08, towerCenter.z);
    scene.add(waterCore);
    registerHotspot(waterCore, 'tank', 'Château d’Eau / Réservoir');

    const tankCap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.9, 0.9, 0.12, 32)),
      steelMat
    );
    tankCap.position.set(towerCenter.x, 4.1, towerCenter.z);
    scene.add(tankCap);

    // =========================================================================
    // 7. PARTICULES DE FLUX HYDRAULIQUE (INSTANCED MESH — ZÉRO ALLOCATION LOOP)
    // =========================================================================
    const particleGeo = trackGeo(new THREE.SphereGeometry(0.065, 10, 10));
    const particleMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x22d3ee,
        emissiveIntensity: 0.9,
        roughness: 0.1,
      })
    );
    const flowInstances = new THREE.InstancedMesh(particleGeo, particleMat, FLOW_PARTICLE_COUNT);
    scene.add(flowInstances);

    const dummy = new THREE.Object3D();
    const pointOnCurve = new THREE.Vector3();
    let flowPhase = 0;

    const updateFlowInstances = (phase: number) => {
      for (let i = 0; i < FLOW_PARTICLE_COUNT; i++) {
        const t = (phase + i / FLOW_PARTICLE_COUNT) % 1;
        pipeCurve.getPointAt(t, pointOnCurve);
        dummy.position.copy(pointOnCurve);
        const pulse = 0.85 + Math.sin(t * Math.PI) * 0.3;
        dummy.scale.setScalar(pulse);
        dummy.updateMatrix();
        flowInstances.setMatrixAt(i, dummy.matrix);
      }
      flowInstances.instanceMatrix.needsUpdate = true;
    };
    updateFlowInstances(0);

    // =========================================================================
    // 8. RAYCASTER (CLIC VS DRAG ORBIT) + SURVOL
    // =========================================================================
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
      // L'utilisateur reprend la main manuellement sur la caméra
      cameraGoalRef.current.active = false;
    };

    const onPointerUp = (ev: PointerEvent) => {
      const dx = ev.clientX - pointerDownPos.x;
      const dy = ev.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) return; // C'était un glissement OrbitControls

      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.hotspotId as HydraulicComponentId | undefined;
        if (id) {
          onSelectRef.current(id);
        }
      }
    };

    let lastHoverTs = 0;
    const onPointerMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTs < 60) return;
      lastHoverTs = now;

      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const label = hits[0].object.userData.hotspotLabel as string | undefined;
        renderer.domElement.style.cursor = 'pointer';
        setHoveredLabel(label ?? null);
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredLabel(null);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      onContextLostRef.current();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    // =========================================================================
    // 9. BOUCLE D'ANIMATION ADAPTATIVE + PACING LOGICIEL
    // =========================================================================
    let rafId = 0;
    let isDisposed = false;
    let needsRender = true;
    let lastTime = performance.now();
    let waterBobPhase = 0;

    const scheduleFrame = () => {
      if (isDisposed || rafId !== 0) return;
      rafId = window.requestAnimationFrame(tick);
    };

    requestRenderRef.current = () => {
      needsRender = true;
      scheduleFrame();
    };

    controls.addEventListener('change', () => {
      needsRender = true;
      scheduleFrame();
    });

    const tick = (now: number) => {
      rafId = 0;
      if (isDisposed) return;

      const delta = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      let keepAnimating = false;

      if (cameraGoalRef.current.active) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          cameraGoalRef.current.pos.x,
          6,
          delta
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          cameraGoalRef.current.pos.y,
          6,
          delta
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          cameraGoalRef.current.pos.z,
          6,
          delta
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          cameraGoalRef.current.target.x,
          6,
          delta
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          cameraGoalRef.current.target.y,
          6,
          delta
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          cameraGoalRef.current.target.z,
          6,
          delta
        );

        const posDist = camera.position.distanceTo(cameraGoalRef.current.pos);
        const tgtDist = controls.target.distanceTo(cameraGoalRef.current.target);
        if (posDist < 0.03 && tgtDist < 0.03) {
          cameraGoalRef.current.active = false;
        } else {
          keepAnimating = true;
        }
        needsRender = true;
      }

      const orbitChanged = controls.update();
      if (orbitChanged) {
        needsRender = true;
      }

      const animateWater = flowPlayingRef.current && !reducedMotionRef.current && !isSoftwareGl;
      if (animateWater) {
        flowPhase = (flowPhase + delta * 0.22) % 1;
        waterBobPhase += delta * 2.2;
        updateFlowInstances(flowPhase);
        waterCore.position.y = 3.08 + Math.sin(waterBobPhase) * 0.025;
        needsRender = true;
        keepAnimating = true;
      }

      if (needsRender) {
        renderer.render(scene, camera);
        needsRender = false;
      }

      if (keepAnimating) {
        scheduleFrame();
      }
    };

    // Rendu initial immédiat
    renderer.render(scene, camera);
    if (flowPlayingRef.current && !reducedMotionRef.current && !isSoftwareGl) {
      scheduleFrame();
    }

    const resizeObserver = new ResizeObserver(() => {
      if (!container || isDisposed) return;
      const w = Math.max(300, container.clientWidth);
      const h = Math.max(320, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      needsRender = true;
      scheduleFrame();
    });
    resizeObserver.observe(container);

    return () => {
      isDisposed = true;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      envTarget.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
      requestRenderRef.current = null;
    };
  }, []);

  return (
    <div className="relative w-full h-[360px] sm:h-[430px] rounded-[var(--h2-radius-lg)] overflow-hidden border border-[var(--h2-border-subtle)] bg-[#071324]">
      <div ref={containerRef} className="w-full h-full" />

      {/* Étiquette de survol discrète sans backdrop-filter au-dessus du canvas WebGL */}
      {hoveredLabel && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute top-3 left-3 z-10 px-2.5 py-1 rounded-[var(--h2-radius-sm)] bg-[var(--h2-surface-1)] border border-[var(--h2-border-strong)] text-xs font-semibold text-[var(--h2-text-primary)] shadow-[var(--h2-shadow-sm)]"
        >
          {hoveredLabel} — cliquer pour inspecter
        </div>
      )}
    </div>
  );
};

export default HydraulicCoreWebGL;
