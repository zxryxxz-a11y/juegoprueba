(function () {
  if (!window.THREE) {
    const statusPanel = document.getElementById("status");
    if (statusPanel) statusPanel.textContent = "Error: no se pudo cargar Three.js.";
    return;
  }

  const THREE = window.THREE;
  const canvas = document.getElementById("game3d");
  const statusPanel = document.getElementById("status");
  const winBanner = document.getElementById("winBanner");

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#87b7ff");
  scene.fog = new THREE.Fog("#87b7ff", 120, 260);

  const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 600);
  camera.position.set(0, 32, 34);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x446644, 0.75));
  const sun = new THREE.DirectionalLight(0xffffff, 1.05);
  sun.position.set(40, 80, 35);
  sun.castShadow = true;
  scene.add(sun);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(280, 280),
    new THREE.MeshStandardMaterial({ color: "#67a85f" })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const rarities = [
    { name: "Común", color: 0xb7bdc8, mult: 1 },
    { name: "Rara", color: 0x4ba3ff, mult: 1.2 },
    { name: "Extraña", color: 0x9a5bff, mult: 1.45 },
    { name: "Leyenda", color: 0xf7a738, mult: 1.7 },
  ];

  const weapons = {
    scar: { label: "Rifle Scar", damage: 16, cooldown: 0.12, speed: 64, spread: 0.03 },
    escopeta: { label: "Escopeta de corredera", damage: 11, cooldown: 0.72, speed: 56, spread: 0.2, pellets: 6 },
    glock: { label: "Pistola Glock 22", damage: 12, cooldown: 0.24, speed: 66, spread: 0.05 },
  };

  const structureDefs = {
    cono: { cost: 10, color: 0xffd166 },
    piso: { cost: 10, color: 0x8ecae6 },
    pared: { cost: 12, color: 0xadadb8 },
    rampa: { cost: 12, color: 0xf4978e },
  };

  const player = {
    hp: 100,
    wood: 0,
    speed: 18,
    fireCd: 0,
    weaponIndex: 0,
    inventory: ["scar", "escopeta", "glock"].map((id) => ({ id, rarity: rarities[Math.floor(Math.random() * 4)] })),
  };

  const playerMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(1.1, 1.7, 6, 12),
    new THREE.MeshStandardMaterial({ color: "#4fd08f" })
  );
  playerMesh.castShadow = true;
  playerMesh.position.set(0, 2, 0);
  scene.add(playerMesh);

  const keys = new Set();
  let mouseDown = false;
  const mouseNdc = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const aimPoint = new THREE.Vector3(0, 0, -1);

  const bullets = [];
  const enemies = [];
  const trees = [];
  const structures = [];
  let gameWon = false;

  function spawnTree(x, z) {
    const top = new THREE.Mesh(new THREE.SphereGeometry(2.4, 10, 10), new THREE.MeshStandardMaterial({ color: "#2f7a4f" }));
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 2.5, 8), new THREE.MeshStandardMaterial({ color: "#8d5524" }));
    const group = new THREE.Group();
    top.position.y = 4.6;
    trunk.position.y = 1.3;
    group.add(top, trunk);
    group.position.set(x, 0, z);
    group.userData = { hp: 40 };
    scene.add(group);
    trees.push(group);
  }

  for (let i = 0; i < 18; i++) spawnTree((Math.random() - 0.5) * 210, (Math.random() - 0.5) * 210);

  function randomWeapon() {
    const ids = ["scar", "escopeta", "glock"];
    return { id: ids[Math.floor(Math.random() * ids.length)], rarity: rarities[Math.floor(Math.random() * 4)] };
  }

  function spawnEnemy() {
    const enemy = { hp: 52, speed: 8.5, shootCd: 0, weapon: randomWeapon() };
    enemy.mesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.95, 1.4, 6, 8),
      new THREE.MeshStandardMaterial({ color: "#e14b52" })
    );
    enemy.mesh.position.set((Math.random() - 0.5) * 230, 1.8, (Math.random() - 0.5) * 230);
    enemy.mesh.castShadow = true;
    scene.add(enemy.mesh);
    enemies.push(enemy);
  }

  for (let i = 0; i < 8; i++) spawnEnemy();

  function weaponStats(entry) {
    const base = weapons[entry.id];
    return { ...base, damage: base.damage * entry.rarity.mult };
  }

  function makeBullet(pos, dir, damage, enemyOwned, color) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshStandardMaterial({ color }));
    mesh.position.copy(pos);
    scene.add(mesh);
    bullets.push({ mesh, vel: dir.clone(), dmg: damage, life: 2.2, enemyOwned });
  }

  function shoot(shooterPos, weaponEntry, target, isEnemy = false) {
    const stats = weaponStats(weaponEntry);
    const toTarget = target.clone().sub(shooterPos).normalize();
    const pellets = stats.pellets || 1;
    for (let i = 0; i < pellets; i++) {
      const spreadDir = toTarget.clone();
      spreadDir.x += (Math.random() - 0.5) * stats.spread;
      spreadDir.z += (Math.random() - 0.5) * stats.spread;
      spreadDir.normalize().multiplyScalar(stats.speed);
      makeBullet(shooterPos.clone(), spreadDir, stats.damage, isEnemy, isEnemy ? 0xff6b6b : weaponEntry.rarity.color);
    }
    return stats.cooldown;
  }

  function chopTree() {
    const p = playerMesh.position;
    for (const tree of trees) {
      if (p.distanceTo(tree.position) < 6.5) {
        tree.userData.hp -= 10;
        player.wood += 5;
        if (tree.userData.hp <= 0) {
          tree.userData.hp = 40;
          tree.position.set((Math.random() - 0.5) * 210, 0, (Math.random() - 0.5) * 210);
        }
        return;
      }
    }
  }

  function build(kind) {
    const def = structureDefs[kind];
    if (!def || player.wood < def.cost) return;
    player.wood -= def.cost;

    let mesh;
    if (kind === "cono") {
      mesh = new THREE.Mesh(new THREE.ConeGeometry(2.2, 3.2, 4), new THREE.MeshStandardMaterial({ color: def.color }));
      mesh.rotation.y = Math.PI / 4;
    } else if (kind === "piso") {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.5, 4.5), new THREE.MeshStandardMaterial({ color: def.color }));
    } else if (kind === "pared") {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(0.6, 4.2, 4.8), new THREE.MeshStandardMaterial({ color: def.color }));
    } else {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.6, 4.8), new THREE.MeshStandardMaterial({ color: def.color }));
      mesh.rotation.x = -Math.PI / 6;
    }

    mesh.position.copy(playerMesh.position).add(new THREE.Vector3(0, 1.5, 0));
    mesh.position.x += Math.sin(playerMesh.rotation.y) * 5;
    mesh.position.z += Math.cos(playerMesh.rotation.y) * 5;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    structures.push({ mesh, ttl: 22 });
  }

  function updatePlayer(dt) {
    const move = new THREE.Vector3();
    if (keys.has("w")) move.z -= 1;
    if (keys.has("s")) move.z += 1;
    if (keys.has("a")) move.x -= 1;
    if (keys.has("d")) move.x += 1;
    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(player.speed * dt);
      playerMesh.position.add(move);
      playerMesh.position.x = THREE.MathUtils.clamp(playerMesh.position.x, -130, 130);
      playerMesh.position.z = THREE.MathUtils.clamp(playerMesh.position.z, -130, 130);
    }

    raycaster.setFromCamera(mouseNdc, camera);
    if (raycaster.ray.intersectPlane(groundPlane, aimPoint)) {
      playerMesh.lookAt(aimPoint.x, playerMesh.position.y, aimPoint.z);
    }

    player.fireCd = Math.max(0, player.fireCd - dt);
    if (mouseDown && player.fireCd <= 0) {
      const muzzle = playerMesh.position.clone().add(new THREE.Vector3(0, 1.6, 0));
      player.fireCd = shoot(muzzle, player.inventory[player.weaponIndex], aimPoint, false);
    }
  }

  function updateEnemies(dt) {
    for (const enemy of enemies) {
      const p = playerMesh.position;
      const dist = enemy.mesh.position.distanceTo(p);
      const toPlayer = p.clone().sub(enemy.mesh.position).setY(0);
      if (dist > 16) enemy.mesh.position.add(toPlayer.normalize().multiplyScalar(enemy.speed * dt));
      enemy.mesh.lookAt(p.x, enemy.mesh.position.y, p.z);

      enemy.shootCd = Math.max(0, enemy.shootCd - dt);
      if (dist < 75 && enemy.shootCd <= 0) {
        const from = enemy.mesh.position.clone().add(new THREE.Vector3(0, 1.4, 0));
        enemy.shootCd = shoot(from, enemy.weapon, playerMesh.position.clone().add(new THREE.Vector3(0, 1.5, 0)), true);
      }
    }
  }

  function updateBullets(dt) {
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.life -= dt;
      b.mesh.position.addScaledVector(b.vel, dt);

      if (b.enemyOwned) {
        if (b.mesh.position.distanceTo(playerMesh.position) < 1.5) {
          player.hp -= b.dmg;
          b.life = 0;
        }
      } else {
        for (const enemy of enemies) {
          if (b.mesh.position.distanceTo(enemy.mesh.position) < 1.4) {
            enemy.hp -= b.dmg;
            b.life = 0;
            break;
          }
        }
      }

      if (b.life <= 0 || Math.abs(b.mesh.position.x) > 200 || Math.abs(b.mesh.position.z) > 200) {
        scene.remove(b.mesh);
        bullets.splice(i, 1);
      }
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.hp <= 0) {
        player.wood += 5 + Math.floor(Math.random() * 11);
        if (Math.random() < 0.45) player.inventory[player.weaponIndex] = e.weapon;
        scene.remove(e.mesh);
        enemies.splice(i, 1);
      }
    }

    if (!gameWon && enemies.length === 0) {
      gameWon = true;
      if (winBanner) winBanner.hidden = false;
    }
  }

  function updateStructures(dt) {
    for (let i = structures.length - 1; i >= 0; i--) {
      structures[i].ttl -= dt;
      if (structures[i].ttl <= 0) {
        scene.remove(structures[i].mesh);
        structures.splice(i, 1);
      }
    }
  }

  function updateHud() {
    const active = player.inventory[player.weaponIndex];
    statusPanel.textContent = [
      `Vida: ${Math.max(0, player.hp).toFixed(0)}`,
      `Madera: ${player.wood}`,
      `Arma: ${weapons[active.id].label}`,
      `Rareza: ${active.rarity.name}`,
      `Enemigos restantes: ${enemies.length}`,
      "",
      "Costes construcción:",
      "Cono 10 · Piso 10 · Pared 12 · Rampa 12",
      "",
      "Rarezas: Común · Rara · Extraña · Leyenda",
    ].join("\n");
  }

  document.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    keys.add(k);
    if (["1", "2", "3"].includes(k)) player.weaponIndex = Number(k) - 1;
    if (k === "f") chopTree();
    if (k === "z") build("cono");
    if (k === "x") build("piso");
    if (k === "c") build("pared");
    if (k === "v") build("rampa");
  });

  document.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  document.addEventListener("mousedown", () => (mouseDown = true));
  document.addEventListener("mouseup", () => (mouseDown = false));
  document.addEventListener("mousemove", (e) => {
    mouseNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouseNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();

  function animate() {
    const dt = Math.min(clock.getDelta(), 0.04);
    if (player.hp > 0 && !gameWon) {
      updatePlayer(dt);
      updateEnemies(dt);
      updateBullets(dt);
      updateStructures(dt);
    }

    const desiredCam = playerMesh.position.clone().add(new THREE.Vector3(0, 30, 35));
    camera.position.lerp(desiredCam, 0.08);
    camera.lookAt(playerMesh.position.x, 0, playerMesh.position.z);

    updateHud();
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  animate();
})();
