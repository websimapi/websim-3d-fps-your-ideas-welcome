import * as THREE from 'three';

let house;
let tv;
let interactionZone;
let tree;
let lake;

export function createHouse(scene, x, y, z) {
    // Create a house group
    house = new THREE.Group();
    house.position.set(x, y, z);
    
    // House base/floor
    const floorGeometry = new THREE.BoxGeometry(10, 0.1, 10);
    const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 }); // Brown color
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.position.y = 0.05;
    floor.receiveShadow = true;
    house.add(floor);
    
    // House walls
    createWalls();
    
    // House roof
    const roofGeometry = new THREE.ConeGeometry(7.5, 4, 4);
    const roofMaterial = new THREE.MeshStandardMaterial({ color: 0x8B0000 }); // Dark red color
    const roof = new THREE.Mesh(roofGeometry, roofMaterial);
    roof.position.y = 5;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    house.add(roof);
    
    // Add TV
    createTV();
    
    // Add interaction zone for the TV
    createInteractionZone();
    
    // Add tree with missing poster
    createTree(scene, x + 15, y, z - 10);
    
    // Add lake
    createLake(scene, x - 25, y, z + 5);
    
    scene.add(house);
    return house;
}

function createWalls() {
    const wallMaterial = new THREE.MeshStandardMaterial({ color: 0xF5F5DC }); // Beige color
    
    // Front wall with door opening
    const frontWallLeft = new THREE.Mesh(
        new THREE.BoxGeometry(4, 3, 0.2),
        wallMaterial
    );
    frontWallLeft.position.set(-2.5, 1.5, -5);
    frontWallLeft.castShadow = true;
    frontWallLeft.receiveShadow = true;
    house.add(frontWallLeft);
    
    const frontWallRight = new THREE.Mesh(
        new THREE.BoxGeometry(4, 3, 0.2),
        wallMaterial
    );
    frontWallRight.position.set(2.5, 1.5, -5);
    frontWallRight.castShadow = true;
    frontWallRight.receiveShadow = true;
    house.add(frontWallRight);
    
    const frontWallTop = new THREE.Mesh(
        new THREE.BoxGeometry(10, 1, 0.2),
        wallMaterial
    );
    frontWallTop.position.set(0, 3.5, -5);
    frontWallTop.castShadow = true;
    frontWallTop.receiveShadow = true;
    house.add(frontWallTop);
    
    // Back wall
    const backWall = new THREE.Mesh(
        new THREE.BoxGeometry(10, 4, 0.2),
        wallMaterial
    );
    backWall.position.set(0, 2, 5);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    house.add(backWall);
    
    // Left wall
    const leftWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 4, 10),
        wallMaterial
    );
    leftWall.position.set(-5, 2, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    house.add(leftWall);
    
    // Right wall
    const rightWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 4, 10),
        wallMaterial
    );
    rightWall.position.set(5, 2, 0);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    house.add(rightWall);
}

function createTV() {
    // TV Stand
    const standGeometry = new THREE.BoxGeometry(2, 0.5, 1);
    const standMaterial = new THREE.MeshStandardMaterial({ color: 0x222222 });
    const stand = new THREE.Mesh(standGeometry, standMaterial);
    stand.position.set(0, 0.75, 4.5);
    stand.castShadow = true;
    house.add(stand);
    
    // TV Body
    const tvBodyGeometry = new THREE.BoxGeometry(3, 2, 0.2);
    const tvBodyMaterial = new THREE.MeshStandardMaterial({ color: 0x111111 });
    const tvBody = new THREE.Mesh(tvBodyGeometry, tvBodyMaterial);
    tvBody.position.set(0, 2.25, 4.9);
    tvBody.castShadow = true;
    house.add(tvBody);
    
    // TV Screen
    const tvScreenGeometry = new THREE.PlaneGeometry(2.7, 1.7);
    const tvScreenMaterial = new THREE.MeshBasicMaterial({ 
        color: 0x444444,
        side: THREE.DoubleSide
    });
    tv = new THREE.Mesh(tvScreenGeometry, tvScreenMaterial);
    tv.position.set(0, 2.25, 5);
    house.add(tv);
    
    return tv;
}

function createInteractionZone() {
    // Invisible interaction zone in front of the TV
    const zoneGeometry = new THREE.BoxGeometry(4, 3, 4);
    const zoneMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xff0000,
        transparent: true,
        opacity: 0.0  // Invisible
    });
    interactionZone = new THREE.Mesh(zoneGeometry, zoneMaterial);
    interactionZone.position.set(0, 1.5, 2.5);
    house.add(interactionZone);
    
    return interactionZone;
}

function createTree(scene, x, y, z) {
    // Tree group
    tree = new THREE.Group();
    tree.position.set(x, y, z);
    
    // Tree trunk
    const trunkGeometry = new THREE.CylinderGeometry(0.5, 0.7, 5, 8);
    const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = 2.5;
    trunk.castShadow = true;
    tree.add(trunk);
    
    // Tree foliage (leaves)
    const foliageGeometry = new THREE.SphereGeometry(3, 8, 8);
    const foliageMaterial = new THREE.MeshStandardMaterial({ color: 0x228B22 });
    const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
    foliage.position.y = 6;
    foliage.castShadow = true;
    tree.add(foliage);
    
    // Missing poster - updated for better visibility
    const posterGeometry = new THREE.PlaneGeometry(2, 2.5);
    const posterTexture = new THREE.TextureLoader().load('/missing.webp');
    const posterMaterial = new THREE.MeshBasicMaterial({ 
        map: posterTexture, 
        side: THREE.DoubleSide,
        transparent: true
    });
    const poster = new THREE.Mesh(posterGeometry, posterMaterial);
    
    // Position poster in front of the tree for better visibility
    poster.position.set(1.2, 2, 0.5);
    poster.rotation.y = Math.PI / 6;
    
    // Add the poster to the tree
    tree.add(poster);
    
    // Make poster interactive
    poster.userData = { isClickable: true, type: 'poster' };
    
    scene.add(tree);
    return tree;
}

function createLake(scene, x, y, z) {
    // Create lake with a slight depression
    const lakeGeometry = new THREE.CircleGeometry(15, 32);
    const lakeMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x0077be,
        metalness: 0.1,
        roughness: 0.3
    });
    lake = new THREE.Mesh(lakeGeometry, lakeMaterial);
    lake.rotation.x = -Math.PI / 2;
    lake.position.set(x, y - 0.1, z); // Slightly below ground level
    
    // Create a simple shore/beach around the lake
    const shoreGeometry = new THREE.RingGeometry(15, 18, 32);
    const shoreMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xc2b280, // Sandy color
        metalness: 0.0,
        roughness: 1.0
    });
    const shore = new THREE.Mesh(shoreGeometry, shoreMaterial);
    shore.rotation.x = -Math.PI / 2;
    shore.position.set(x, y - 0.05, z); // Just above the lake
    
    scene.add(lake);
    scene.add(shore);
    
    return lake;
}

export function getTV() {
    return tv;
}

export function getInteractionZone() {
    return interactionZone;
}

export function getHousePosition() {
    return house.position;
}

export function getPoster() {
    return tree ? tree.children.find(child => child.userData && child.userData.type === 'poster') : null;
}

export function getTreePosition() {
    return tree ? tree.position : null;
}

export function getLake() {
    return lake;
}