import * as THREE from 'three';

// Weapon stats
export const weapons = {
    pistol: {
        name: 'Pistol',
        maxAmmo: 12,
        reloadTime: 1000, // in ms
        fireRate: 400,
        lastFired: 0,
        model: null
    },
    uzi: {
        name: 'Uzi',
        maxAmmo: 30,
        reloadTime: 1500, // in ms
        fireRate: 100,
        lastFired: 0,
        model: null
    },
    minigun: {
        name: 'Minigun',
        maxAmmo: 100,
        reloadTime: 3000, // in ms
        fireRate: 50,
        lastFired: 0,
        model: null,
        spinSpeed: 0,
        barrelRotation: 0
    }
};

// Create weapon models
export function createWeaponModels(scene, camera) {
    // Pistol model
    const pistolGroup = new THREE.Group();
    
    // Pistol body
    const pistolBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.15, 0.5),
        new THREE.MeshStandardMaterial({ color: 0x333333 })
    );
    pistolGroup.add(pistolBody);
    
    // Pistol handle
    const pistolHandle = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.25, 0.15),
        new THREE.MeshStandardMaterial({ color: 0x222222 })
    );
    pistolHandle.position.set(0, -0.2, 0.1);
    pistolGroup.add(pistolHandle);
    
    // Pistol barrel
    const pistolBarrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8),
        new THREE.MeshStandardMaterial({ color: 0x111111 })
    );
    pistolBarrel.rotation.x = Math.PI / 2;
    pistolBarrel.position.set(0, 0.03, -0.35);
    pistolGroup.add(pistolBarrel);
    
    pistolGroup.position.set(0.3, -0.3, -0.5);
    pistolGroup.visible = false;
    camera.add(pistolGroup);
    weapons.pistol.model = pistolGroup;
    
    // Uzi model
    const uziGroup = new THREE.Group();
    
    // Uzi body
    const uziBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.2, 0.6),
        new THREE.MeshStandardMaterial({ color: 0x333333 })
    );
    uziGroup.add(uziBody);
    
    // Uzi handle
    const uziHandle = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.25, 0.15),
        new THREE.MeshStandardMaterial({ color: 0x222222 })
    );
    uziHandle.position.set(0, -0.22, 0.1);
    uziGroup.add(uziHandle);
    
    // Uzi barrel
    const uziBarrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8),
        new THREE.MeshStandardMaterial({ color: 0x111111 })
    );
    uziBarrel.rotation.x = Math.PI / 2;
    uziBarrel.position.set(0, 0.05, -0.4);
    uziGroup.add(uziBarrel);
    
    // Uzi magazine
    const uziMag = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.25, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x444444 })
    );
    uziMag.position.set(0, -0.22, -0.1);
    uziGroup.add(uziMag);
    
    uziGroup.position.set(0.3, -0.3, -0.5);
    uziGroup.visible = false;
    camera.add(uziGroup);
    weapons.uzi.model = uziGroup;
    
    // Minigun model
    const minigunGroup = new THREE.Group();
    
    // Minigun body
    const minigunBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.15, 0.7, 16),
        new THREE.MeshStandardMaterial({ color: 0x444444 })
    );
    minigunBody.rotation.z = Math.PI / 2;
    minigunGroup.add(minigunBody);
    
    // Minigun handle
    const minigunHandle = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.3, 0.15),
        new THREE.MeshStandardMaterial({ color: 0x222222 })
    );
    minigunHandle.position.set(0, -0.3, 0.1);
    minigunGroup.add(minigunHandle);
    
    // Minigun front grip
    const frontGrip = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.15, 0.5),
        new THREE.MeshStandardMaterial({ color: 0x222222 })
    );
    frontGrip.position.set(0, -0.15, -0.4);
    minigunGroup.add(frontGrip);
    
    // Minigun barrels container
    const barrelContainer = new THREE.Group();
    
    // Create 6 rotating barrels
    for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const barrel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8),
            new THREE.MeshStandardMaterial({ color: 0x111111 })
        );
        barrel.position.set(0.07 * Math.sin(angle), 0.07 * Math.cos(angle), -0.5);
        barrel.rotation.x = Math.PI / 2;
        barrelContainer.add(barrel);
    }
    
    // Store reference to barrels for animation
    weapons.minigun.barrels = barrelContainer;
    
    barrelContainer.position.set(0, 0, 0);
    minigunGroup.add(barrelContainer);
    
    // Minigun ammo belt
    const ammoBelt = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.05, 0.4),
        new THREE.MeshStandardMaterial({ color: 0xFFD700 }) // Gold color
    );
    ammoBelt.position.set(0.2, 0, 0);
    minigunGroup.add(ammoBelt);
    
    minigunGroup.position.set(0.3, -0.25, -0.4);
    minigunGroup.visible = false;
    camera.add(minigunGroup);
    weapons.minigun.model = minigunGroup;
    
    // Add camera to scene for weapon models to be visible
    scene.add(camera);
    
    return weapons;
}

// Animation functions
export function animateReload(currentWeapon, reloading) {
    if (!reloading) return false;
    
    const weapon = weapons[currentWeapon].model;
    const reloadDuration = weapons[currentWeapon].reloadTime;
    const startTime = Date.now();
    
    function animateFrame() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / reloadDuration, 1);
        
        if (currentWeapon === 'minigun') {
            // Unique minigun reload animation
            if (progress < 0.3) {
                // Tilt down first
                weapon.rotation.x = 0.8 * (progress / 0.3);
            } else if (progress < 0.7) {
                // Hold while the belt is being replaced
                weapon.rotation.x = 0.8;
                
                // Animate the ammo belt - make it "disappear" and then "reappear"
                const beltMesh = weapon.children[4]; // Assuming the belt is the 5th child
                if (progress < 0.5) {
                    beltMesh.scale.set(1, 1, 1 - (progress - 0.3) * 5);
                } else {
                    beltMesh.scale.set(1, 1, (progress - 0.5) * 5);
                }
            } else {
                // Return to normal position
                weapon.rotation.x = 0.8 * (1 - ((progress - 0.7) / 0.3));
            }
        } else if (currentWeapon === 'pistol' || currentWeapon === 'uzi') {
            // Simple reload animation for pistol and uzi
            if (progress < 0.5) {
                // Moving down and rotating
                weapon.position.y = -0.3 - 0.2 * progress;
                weapon.rotation.x = 0.5 * progress;
            } else {
                // Moving back up and rotating back
                weapon.position.y = -0.5 + 0.2 * (progress - 0.5);
                weapon.rotation.x = 0.25 - 0.25 * (progress - 0.5);
            }
        }
        
        if (progress < 1) {
            requestAnimationFrame(animateFrame);
            return true;
        } else {
            // Reset position and rotation
            weapon.position.y = currentWeapon === 'minigun' ? -0.25 : -0.3;
            weapon.rotation.x = 0;
            
            // Reset any scaled parts (for minigun)
            if (currentWeapon === 'minigun') {
                const beltMesh = weapon.children[4];
                beltMesh.scale.set(1, 1, 1);
            }
            
            return false;
        }
    }
    
    return animateFrame();
}

export function animateRecoil(currentWeapon) {
    const weapon = weapons[currentWeapon].model;
    const originalPosition = { 
        x: 0.3, 
        y: currentWeapon === 'minigun' ? -0.25 : -0.3, 
        z: currentWeapon === 'minigun' ? -0.4 : -0.5
    };
    
    // Different recoil based on weapon
    if (currentWeapon === 'minigun') {
        // Less recoil but more sideways movement for minigun
        weapon.position.z += 0.02;
        weapon.position.x += Math.random() * 0.02 - 0.01;
        weapon.position.y += Math.random() * 0.02 - 0.01;
    } else {
        // Normal recoil for pistol/uzi
        weapon.position.z += 0.05;
    }
    
    // Return to original position
    setTimeout(() => {
        weapon.position.x = originalPosition.x;
        weapon.position.y = originalPosition.y;
        weapon.position.z = originalPosition.z;
    }, 50);
}

export function updateMinigunBarrels(delta) {
    if (!weapons.minigun.model) return;
    
    const barrelGroup = weapons.minigun.barrels;
    if (!barrelGroup) return;
    
    // Gradually slow down if not firing
    if (weapons.minigun.spinSpeed > 0) {
        weapons.minigun.spinSpeed = Math.max(0, weapons.minigun.spinSpeed - 2 * delta);
    }
    
    // Rotate barrels based on current speed
    weapons.minigun.barrelRotation += weapons.minigun.spinSpeed * delta;
    barrelGroup.rotation.z = weapons.minigun.barrelRotation;
}

export function spinUpMinigun() {
    // Increase spin speed when firing
    weapons.minigun.spinSpeed = Math.min(20, weapons.minigun.spinSpeed + 0.5);
}

export function createMuzzleFlash(camera, scene) {
    const flashGeometry = new THREE.SphereGeometry(0.1, 8, 8);
    const flashMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xffff00,
        transparent: true,
        opacity: 0.8
    });
    const flash = new THREE.Mesh(flashGeometry, flashMaterial);
    
    // Position the flash in front of the camera
    const position = camera.position.clone();
    const direction = new THREE.Vector3();
    camera.getWorldDirection(direction);
    position.add(direction.multiplyScalar(0.5));
    
    flash.position.copy(position);
    scene.add(flash);
    
    // Remove the flash after a short time
    setTimeout(() => {
        scene.remove(flash);
    }, 50);
}