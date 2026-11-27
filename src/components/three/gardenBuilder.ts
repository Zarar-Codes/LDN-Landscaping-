import * as THREE from 'three';

export interface GardenSceneHandles {
  patioSurfaceMat: THREE.MeshStandardMaterial;
  deckSurfaceMat: THREE.MeshStandardMaterial;
  lawnSurfaceMat: THREE.MeshStandardMaterial;
  fencePanelMat: THREE.MeshStandardMaterial;
  fenceSolidGroup: THREE.Group;
  fenceIronGroup: THREE.Group;
  disposables: Array<{dispose: () => void}>;
}

/**
 * Builds a complete architectural residential garden composed of 3–12 part
 * procedural THREE.Group structures (patio terrace, raised decking with steps,
 * slatted/wrought-iron boundary fencing, outdoor dining set, multi-tiered trees,
 * and InstancedMesh planting borders) sitting flush on extended horizon terrain.
 */
export function buildArchitecturalGarden(
  scene: THREE.Scene,
  contactShadowTex: THREE.CanvasTexture,
): GardenSceneHandles {
  const disposables: Array<{dispose: () => void}> = [];
  const track = <T extends {dispose: () => void}>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // 1. Extended natural surround terrain (never an isolated floating box)
  const surroundGeo = track(new THREE.PlaneGeometry(140, 140));
  const surroundMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd9d6cc,
      roughness: 0.96,
      metalness: 0.0,
    }),
  );
  const surround = new THREE.Mesh(surroundGeo, surroundMat);
  surround.rotation.x = -Math.PI / 2;
  surround.position.y = -0.04;
  surround.receiveShadow = true;
  scene.add(surround);

  // Soft radial grounding shadow under the main garden plot
  const contactGeo = track(new THREE.PlaneGeometry(17.5, 14.5));
  const contactMat = track(
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    }),
  );
  const contactPlane = new THREE.Mesh(contactGeo, contactMat);
  contactPlane.rotation.x = -Math.PI / 2;
  contactPlane.position.set(0, -0.025, 0);
  scene.add(contactPlane);

  // 2. Architectural Garden Plot Plinth & Soil Base (offset Y >= 0.02 to prevent Z-fighting)
  const plinthGroup = new THREE.Group();
  const baseGeo = track(new THREE.BoxGeometry(13.2, 0.12, 10.6));
  const baseMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b352c,
      roughness: 0.94,
      metalness: 0.0,
    }),
  );
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = 0.06;
  baseMesh.receiveShadow = true;
  plinthGroup.add(baseMesh);
  scene.add(plinthGroup);

  // 3. Lawn Zone (flush at y = 0.135)
  const lawnSurfaceMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.92,
      metalness: 0.0,
    }),
  );
  const lawnGeo = track(new THREE.BoxGeometry(7.2, 0.04, 8.8));
  const lawnMesh = new THREE.Mesh(lawnGeo, lawnSurfaceMat);
  lawnMesh.position.set(-1.9, 0.14, 0.3);
  lawnMesh.receiveShadow = true;
  scene.add(lawnMesh);

  // Stone mowing-edge border separating lawn and planting beds
  const edgingMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x6f6e68,
      roughness: 0.84,
      metalness: 0.04,
    }),
  );
  const edgeFrontGeo = track(new THREE.BoxGeometry(7.45, 0.065, 0.16));
  const edgeFront = new THREE.Mesh(edgeFrontGeo, edgingMat);
  edgeFront.position.set(-1.9, 0.148, 4.78);
  edgeFront.receiveShadow = true;
  edgeFront.castShadow = true;
  scene.add(edgeFront);

  const edgeLeftGeo = track(new THREE.BoxGeometry(0.16, 0.065, 9.0));
  const edgeLeft = new THREE.Mesh(edgeLeftGeo, edgingMat);
  edgeLeft.position.set(-5.58, 0.148, 0.3);
  edgeLeft.receiveShadow = true;
  edgeLeft.castShadow = true;
  scene.add(edgeLeft);

  // 4. Composite Patio Terrace Group (Patio Slab + Coping Trim + Side Path + Recessed Step)
  const patioGroup = new THREE.Group();
  const patioSurfaceMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.56,
      metalness: 0.03,
    }),
  );
  const copingMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x999387,
      roughness: 0.72,
      metalness: 0.04,
    }),
  );

  // Main patio slab
  const patioMainGeo = track(new THREE.BoxGeometry(4.6, 0.14, 5.2));
  const patioMain = new THREE.Mesh(patioMainGeo, patioSurfaceMat);
  patioMain.position.set(4.0, 0.19, 2.05);
  patioMain.receiveShadow = true;
  patioMain.castShadow = true;
  patioGroup.add(patioMain);

  // Architectural coping trim around patio edge
  const copingFrontGeo = track(new THREE.BoxGeometry(4.74, 0.05, 0.16));
  const copingFront = new THREE.Mesh(copingFrontGeo, copingMat);
  copingFront.position.set(4.0, 0.245, 4.66);
  copingFront.receiveShadow = true;
  copingFront.castShadow = true;
  patioGroup.add(copingFront);

  const copingSideGeo = track(new THREE.BoxGeometry(0.16, 0.05, 5.34));
  const copingSide = new THREE.Mesh(copingSideGeo, copingMat);
  copingSide.position.set(1.68, 0.245, 2.05);
  copingSide.receiveShadow = true;
  copingSide.castShadow = true;
  patioGroup.add(copingSide);

  // Connecting garden path slabs (stepping stones across edge)
  const stepSlabGeo = track(new THREE.BoxGeometry(1.15, 0.07, 0.72));
  for (let i = 0; i < 3; i++) {
    const slab = new THREE.Mesh(stepSlabGeo, patioSurfaceMat);
    slab.position.set(0.95 - i * 1.35, 0.155, 3.65);
    slab.receiveShadow = true;
    slab.castShadow = true;
    patioGroup.add(slab);
  }
  scene.add(patioGroup);

  // 5. Composite Raised Decking Platform (Deck Surface + Fascia + Steps + Corner Posts + Planter Box)
  const deckGroup = new THREE.Group();
  const deckSurfaceMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.74,
      metalness: 0.04,
    }),
  );
  const fasciaMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x2c302e,
      roughness: 0.58,
      metalness: 0.22,
    }),
  );

  // Raised deck body
  const deckGeo = track(new THREE.BoxGeometry(4.6, 0.36, 4.1));
  const deckMesh = new THREE.Mesh(deckGeo, deckSurfaceMat);
  deckMesh.position.set(4.0, 0.3, -2.75);
  deckMesh.receiveShadow = true;
  deckMesh.castShadow = true;
  deckGroup.add(deckMesh);

  // Dark metallic/composite perimeter trim fascia
  const fasciaLeftGeo = track(new THREE.BoxGeometry(0.08, 0.36, 4.14));
  const fasciaLeft = new THREE.Mesh(fasciaLeftGeo, fasciaMat);
  fasciaLeft.position.set(1.69, 0.3, -2.75);
  fasciaLeft.castShadow = true;
  deckGroup.add(fasciaLeft);

  const fasciaFrontGeo = track(new THREE.BoxGeometry(4.64, 0.36, 0.08));
  const fasciaFront = new THREE.Mesh(fasciaFrontGeo, fasciaMat);
  fasciaFront.position.set(4.0, 0.3, -0.68);
  fasciaFront.castShadow = true;
  deckGroup.add(fasciaFront);

  // Wide two-tier transition steps leading onto the lawn
  const step1Geo = track(new THREE.BoxGeometry(0.42, 0.24, 2.2));
  const step1 = new THREE.Mesh(step1Geo, deckSurfaceMat);
  step1.position.set(1.48, 0.24, -2.35);
  step1.receiveShadow = true;
  step1.castShadow = true;
  deckGroup.add(step1);

  const step2Geo = track(new THREE.BoxGeometry(0.42, 0.12, 2.2));
  const step2 = new THREE.Mesh(step2Geo, deckSurfaceMat);
  step2.position.set(1.06, 0.18, -2.35);
  step2.receiveShadow = true;
  step2.castShadow = true;
  deckGroup.add(step2);

  // Architectural pergola upright posts & crossbeams on deck (creates sculptural depth)
  const postMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x353937,
      roughness: 0.42,
      metalness: 0.55,
    }),
  );
  const postGeo = track(new THREE.BoxGeometry(0.12, 2.35, 0.12));
  const postCoords: Array<[number, number]> = [
    [1.88, -4.58],
    [6.08, -4.58],
    [1.88, -1.02],
    [6.08, -1.02],
  ];
  postCoords.forEach(([px, pz]) => {
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.set(px, 0.48 + 2.35 / 2, pz);
    post.castShadow = true;
    post.receiveShadow = true;
    deckGroup.add(post);
  });

  const beamLongGeo = track(new THREE.BoxGeometry(4.36, 0.14, 0.12));
  const beamBack = new THREE.Mesh(beamLongGeo, postMat);
  beamBack.position.set(3.98, 2.84, -4.58);
  beamBack.castShadow = true;
  deckGroup.add(beamBack);

  const beamFront = new THREE.Mesh(beamLongGeo, postMat);
  beamFront.position.set(3.98, 2.84, -1.02);
  beamFront.castShadow = true;
  deckGroup.add(beamFront);

  const louvreGeo = track(new THREE.BoxGeometry(0.06, 0.09, 3.68));
  for (let i = 0; i < 8; i++) {
    const louvre = new THREE.Mesh(louvreGeo, postMat);
    louvre.position.set(2.2 + i * 0.52, 2.86, -2.8);
    louvre.castShadow = true;
    deckGroup.add(louvre);
  }
  scene.add(deckGroup);

  // 6. Composite Outdoor Dining Set on Patio (Tabletop + Steel Legs + Two Benches)
  const furnitureGroup = new THREE.Group();
  furnitureGroup.position.set(4.0, 0.26, 2.05);

  const tableWoodMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x8e643e,
      roughness: 0.68,
      metalness: 0.02,
    }),
  );
  const steelLegMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x222524,
      roughness: 0.34,
      metalness: 0.78,
    }),
  );

  // Table top (bevelled composite look with 4 slats)
  const slatGeo = track(new THREE.BoxGeometry(1.75, 0.055, 0.21));
  for (let s = 0; s < 4; s++) {
    const slat = new THREE.Mesh(slatGeo, tableWoodMat);
    slat.position.set(0, 0.74, -0.345 + s * 0.23);
    slat.castShadow = true;
    slat.receiveShadow = true;
    furnitureGroup.add(slat);
  }
  // Table steel frames
  const frameGeo = track(new THREE.BoxGeometry(0.06, 0.72, 0.84));
  [-0.72, 0.72].forEach((lx) => {
    const leg = new THREE.Mesh(frameGeo, steelLegMat);
    leg.position.set(lx, 0.36, 0);
    leg.castShadow = true;
    furnitureGroup.add(leg);
  });

  // Two matching outdoor benches
  const benchTopGeo = track(new THREE.BoxGeometry(1.55, 0.045, 0.36));
  const benchLegGeo = track(new THREE.BoxGeometry(0.05, 0.43, 0.34));
  [-0.76, 0.76].forEach((bz) => {
    const bTop = new THREE.Mesh(benchTopGeo, tableWoodMat);
    bTop.position.set(0, 0.44, bz);
    bTop.castShadow = true;
    bTop.receiveShadow = true;
    furnitureGroup.add(bTop);

    [-0.6, 0.6].forEach((bx) => {
      const bLeg = new THREE.Mesh(benchLegGeo, steelLegMat);
      bLeg.position.set(bx, 0.215, bz);
      bLeg.castShadow = true;
      furnitureGroup.add(bLeg);
    });
  });

  // Contact shadow under dining furniture
  const furnShadowGeo = track(new THREE.PlaneGeometry(2.6, 2.3));
  const furnShadowMat = track(
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.42,
    }),
  );
  const furnShadow = new THREE.Mesh(furnShadowGeo, furnShadowMat);
  furnShadow.rotation.x = -Math.PI / 2;
  furnShadow.position.y = 0.008;
  furnitureGroup.add(furnShadow);

  scene.add(furnitureGroup);

  // 7. Boundary Fencing System (Two interchangeable architectural groups: Solid Slatted & Wrought-Iron)
  const fencePanelMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.04,
    }),
  );
  const gravelBoardMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xa7a59e,
      roughness: 0.9,
      metalness: 0.02,
    }),
  );
  const fencePostMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b352d,
      roughness: 0.76,
      metalness: 0.06,
    }),
  );
  const ironMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e2220,
      roughness: 0.32,
      metalness: 0.85,
    }),
  );

  const fenceSolidGroup = new THREE.Group();
  const fenceIronGroup = new THREE.Group();

  // Helper to build fence bays along back (-Z) and left (-X) boundaries
  const addFenceRun = (
    startX: number,
    startZ: number,
    dx: number,
    dz: number,
    bays: number,
    bayLength: number,
    rotY: number,
  ) => {
    const panelGeo = track(new THREE.BoxGeometry(bayLength - 0.1, 1.56, 0.06));
    const gravelGeo = track(new THREE.BoxGeometry(bayLength - 0.08, 0.24, 0.08));
    const postGeoF = track(new THREE.BoxGeometry(0.11, 1.92, 0.11));
    const capGeo = track(new THREE.BoxGeometry(0.14, 0.04, 0.14));
    const railGeo = track(new THREE.BoxGeometry(bayLength - 0.08, 0.045, 0.045));
    const picketGeo = track(new THREE.CylinderGeometry(0.014, 0.014, 1.48, 8));

    for (let i = 0; i <= bays; i++) {
      const px = startX + dx * i * bayLength;
      const pz = startZ + dz * i * bayLength;

      // Posts shared appearance in both groups
      [fenceSolidGroup, fenceIronGroup].forEach((grp, idx) => {
        const mat = idx === 0 ? fencePostMat : ironMat;
        const post = new THREE.Mesh(postGeoF, mat);
        post.position.set(px, 0.12 + 0.96, pz);
        post.castShadow = true;
        post.receiveShadow = true;
        grp.add(post);

        const cap = new THREE.Mesh(capGeo, mat);
        cap.position.set(px, 0.12 + 1.94, pz);
        grp.add(cap);
      });

      if (i < bays) {
        const cx = px + dx * (bayLength / 2);
        const cz = pz + dz * (bayLength / 2);

        // Solid slatted bay + concrete gravel board
        const gravel = new THREE.Mesh(gravelGeo, gravelBoardMat);
        gravel.position.set(cx, 0.12 + 0.12, cz);
        gravel.rotation.y = rotY;
        gravel.receiveShadow = true;
        gravel.castShadow = true;
        fenceSolidGroup.add(gravel);

        const panel = new THREE.Mesh(panelGeo, fencePanelMat);
        panel.position.set(cx, 0.12 + 0.24 + 0.78, cz);
        panel.rotation.y = rotY;
        panel.castShadow = true;
        panel.receiveShadow = true;
        fenceSolidGroup.add(panel);

        // Wrought-iron architectural railings bay
        const ironBay = new THREE.Group();
        ironBay.position.set(cx, 0.12, cz);
        ironBay.rotation.y = rotY;

        const lowWall = new THREE.Mesh(gravelGeo, gravelBoardMat);
        lowWall.position.y = 0.16;
        lowWall.receiveShadow = true;
        lowWall.castShadow = true;
        ironBay.add(lowWall);

        [0.42, 1.66].forEach((ry) => {
          const rail = new THREE.Mesh(railGeo, ironMat);
          rail.position.y = ry;
          rail.castShadow = true;
          ironBay.add(rail);
        });

        const picketCount = 11;
        for (let p = 0; p < picketCount; p++) {
          const offset =
            -(bayLength - 0.28) / 2 +
            (p / (picketCount - 1)) * (bayLength - 0.28);
          const picket = new THREE.Mesh(picketGeo, ironMat);
          picket.position.set(offset, 1.04, 0);
          picket.castShadow = true;
          ironBay.add(picket);
        }
        fenceIronGroup.add(ironBay);
      }
    }
  };

  // Back boundary (-Z = -5.15)
  addFenceRun(-6.45, -5.15, 1, 0, 6, 2.15, 0);
  // Left boundary (-X = -6.45)
  addFenceRun(-6.45, -5.15, 0, 1, 5, 2.04, Math.PI / 2);

  fenceIronGroup.visible = false;
  scene.add(fenceSolidGroup);
  scene.add(fenceIronGroup);

  // 8. Architectural Planting Borders + Multi-part Ornamental Trees + Instanced Foliage
  const soilBedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3a2e25,
      roughness: 0.96,
      metalness: 0.0,
    }),
  );
  const backBedGeo = track(new THREE.BoxGeometry(7.2, 0.08, 0.92));
  const backBed = new THREE.Mesh(backBedGeo, soilBedMat);
  backBed.position.set(-2.5, 0.14, -4.55);
  backBed.receiveShadow = true;
  scene.add(backBed);

  const leftBedGeo = track(new THREE.BoxGeometry(0.85, 0.08, 8.8));
  const leftBed = new THREE.Mesh(leftBedGeo, soilBedMat);
  leftBed.position.set(-6.0, 0.14, 0.25);
  leftBed.receiveShadow = true;
  scene.add(leftBed);

  // Raised stone planter between patio and lawn
  const planterBoxGroup = new THREE.Group();
  const planterWallGeo = track(new THREE.BoxGeometry(1.4, 0.42, 0.72));
  const planterWall = new THREE.Mesh(planterWallGeo, copingMat);
  planterWall.position.set(1.0, 0.33, 0.2);
  planterWall.castShadow = true;
  planterWall.receiveShadow = true;
  planterBoxGroup.add(planterWall);

  const planterSoilGeo = track(new THREE.BoxGeometry(1.24, 0.06, 0.56));
  const planterSoil = new THREE.Mesh(planterSoilGeo, soilBedMat);
  planterSoil.position.set(1.0, 0.52, 0.2);
  planterBoxGroup.add(planterSoil);
  scene.add(planterBoxGroup);

  // Composite Multi-Part Ornamental Trees (Trunk + 3 angled branches + 5 layered organic canopy clusters)
  const barkMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x5c4738,
      roughness: 0.92,
      metalness: 0.0,
    }),
  );
  const foliageDarkMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x2f5436,
      roughness: 0.84,
      metalness: 0.0,
    }),
  );
  const foliageMidMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x456e43,
      roughness: 0.82,
      metalness: 0.0,
    }),
  );

  const createOrnamentalTree = (x: number, z: number, scale = 1) => {
    const tree = new THREE.Group();
    tree.position.set(x, 0.16, z);
    tree.scale.setScalar(scale);

    // Main tapering trunk (bottom-center pivot)
    const trunkGeo = track(new THREE.CylinderGeometry(0.06, 0.11, 1.35, 9));
    const trunk = new THREE.Mesh(trunkGeo, barkMat);
    trunk.position.y = 0.675;
    trunk.castShadow = true;
    tree.add(trunk);

    // Three diverging sculptural limbs
    const limbGeo = track(new THREE.CylinderGeometry(0.03, 0.055, 0.95, 7));
    const limbAngles: Array<[number, number, number]> = [
      [0.35, 0.2, 0.18],
      [-0.3, 2.2, -0.22],
      [0.25, 4.3, -0.25],
    ];
    limbAngles.forEach(([rx, ry, rz]) => {
      const limb = new THREE.Mesh(limbGeo, barkMat);
      limb.position.set(rx * 0.4, 1.48, rz * 0.4);
      limb.rotation.set(rx, ry, rz);
      limb.castShadow = true;
      tree.add(limb);
    });

    // Layered architectural canopy clusters
    const crownSpecs: Array<[number, number, number, number, boolean]> = [
      [0, 2.18, 0, 0.72, false],
      [0.44, 1.94, 0.22, 0.52, true],
      [-0.42, 1.98, -0.18, 0.54, false],
      [0.12, 1.88, -0.44, 0.48, true],
      [-0.14, 2.42, 0.14, 0.46, true],
    ];
    const sphereGeo = track(new THREE.DodecahedronGeometry(1, 1));
    crownSpecs.forEach(([cx, cy, cz, r, isLight]) => {
      const puff = new THREE.Mesh(sphereGeo, isLight ? foliageMidMat : foliageDarkMat);
      puff.position.set(cx, cy, cz);
      puff.scale.set(r, r * 0.74, r);
      puff.castShadow = true;
      puff.receiveShadow = true;
      tree.add(puff);
    });

    scene.add(tree);
  };

  createOrnamentalTree(-5.65, -4.45, 1.08);
  createOrnamentalTree(-0.35, -4.55, 0.85);

  // InstancedMesh Ornamental Border Shrubs & Grasses (>30 repeated instances with ±15% scale & colour variation)
  const shrubGeo = track(new THREE.DodecahedronGeometry(0.28, 1));
  const shrubMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.86,
      metalness: 0.0,
    }),
  );

  const shrubPositions: Array<[number, number, number]> = [];
  // Back planting bed
  for (let i = 0; i < 14; i++) {
    shrubPositions.push([-5.2 + i * 0.48, 0.26, -4.55 + ((i % 2) * 0.22 - 0.11)]);
  }
  // Left planting bed
  for (let i = 0; i < 18; i++) {
    shrubPositions.push([-5.95 + ((i % 2) * 0.16 - 0.08), 0.26, -3.6 + i * 0.46]);
  }
  // Raised stone planter foliage
  for (let i = 0; i < 5; i++) {
    shrubPositions.push([0.55 + i * 0.22, 0.62, 0.2 + ((i % 2) * 0.08 - 0.04)]);
  }

  const shrubInstanced = new THREE.InstancedMesh(
    shrubGeo,
    shrubMat,
    shrubPositions.length,
  );
  shrubInstanced.castShadow = true;
  shrubInstanced.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const palette = [0x3b6340, 0x4f7a49, 0x2e4e35, 0x627c4d, 0x6e6288]; // evergreen + subtle lavender accents

  shrubPositions.forEach(([sx, sy, sz], i) => {
    const scaleVar = 0.85 + ((i * 29) % 30) / 100; // ±15% natural variation
    dummy.position.set(sx, sy, sz);
    dummy.rotation.set(0, (i * 1.17) % (Math.PI * 2), 0);
    dummy.scale.set(scaleVar, scaleVar * 0.78, scaleVar);
    dummy.updateMatrix();
    shrubInstanced.setMatrixAt(i, dummy.matrix);

    const hex = i % 5 === 4 ? palette[4] : palette[i % 4];
    color.setHex(hex);
    shrubInstanced.setColorAt(i, color);
  });

  shrubInstanced.instanceMatrix.needsUpdate = true;
  if (shrubInstanced.instanceColor) {
    shrubInstanced.instanceColor.needsUpdate = true;
  }
  shrubInstanced.computeBoundingSphere();
  scene.add(shrubInstanced);

  return {
    patioSurfaceMat,
    deckSurfaceMat,
    lawnSurfaceMat,
    fencePanelMat,
    fenceSolidGroup,
    fenceIronGroup,
    disposables,
  };
}
