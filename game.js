import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { setupEventListeners } from './ui-handlers.js';
import { createHouse, getInteractionZone, getHousePosition, getPoster, getTreePosition, getLake } from './house.js';
import { setupVideoPlayer, isNearTV, interactWithTV } from './video-player.js';
import { weapons, createWeaponModels, animateReload, animateRecoil, updateMinigunBarrels, spinUpMinigun, createMuzzleFlash } from './weapons.js';
import { setupPosterInteraction, showPosterDialog } from './missing-poster.js';
import { processInteractions } from './interactions.js';
import { initControls, handleKeyDown, handleKeyUp, updatePlayerMovement, resetMovement } from './controls.js';
import { setupSettingsMenu } from './settings-menu.js';

// Game state
let gameStarted = false;
let gameOver = false;
let score = 0;
let health = 100;
let ammo = 30;
let currentWeapon = 'pistol'; // Default weapon
let reloading = false;
let clock = new THREE.Clock();
let mouseDown = false;

// Export game state for UI handlers
const gameState = { 
    get gameStarted() { return gameStarted; },
    get gameOver() { return gameOver; },
    set gameStarted(value) { gameStarted = value; },
    set gameOver(value) { gameOver = value; }
};

// DOM Elements
const gameContainer = document.getElementById('game-container');
const healthFill = document.getElementById('health-fill');
const ammoDisplay = document.getElementById('ammo');
const scoreDisplay = document.getElementById('score');
const titleOverlay = document.getElementById('title-overlay');
const gameOverScreen = document.getElementById('game-over');
const finalScoreDisplay = document.getElementById('final-score');
const weaponInfo = document.getElementById('weapon-info');
const weaponModel = document.getElementById('weapon-model');
const posterDialog = document.getElementById('poster-dialog');
const closePosterButton = document.getElementById('close-poster');
const openSettingsGameOverBtn = document.getElementById('open-settings-gameover');

// Three.js setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB); // Sky blue
scene.fog = new THREE.FogExp2(0x87CEEB, 0.005);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.y = 1.6; // Player height

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
gameContainer.appendChild(renderer.domElement);

// Controls - now using the controls module
const controls = initControls(camera, document.body);

// Lighting
const ambientLight = new THREE.AmbientLight(0x404040);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(1, 1, 1);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
scene.add(directionalLight);

// Ground
const groundGeometry = new THREE.PlaneGeometry(100, 100);
const groundMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x3a8f3a,
    roughness: 0.8,
    metalness: 0.2
});
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Create buildings
function createBuilding(x, z, width, height, depth) {
    const geometry = new THREE.BoxGeometry(width, height, depth);
    const material = new THREE.MeshStandardMaterial({
        color: Math.random() * 0xffffff,
        roughness: 0.7,
        metalness: 0.3
    });
    const building = new THREE.Mesh(geometry, material);
    building.position.set(x, height / 2, z);
    building.castShadow = true;
    building.receiveShadow = true;
    scene.add(building);
    return building;
}

// Create the world
const buildings = [];
const enemies = [];

function createWorld() {
    // Create house with TV and lake
    createHouse(scene, 20, 0, 20);
    
    // Get positions to avoid overlaps
    const housePosition = getHousePosition();
    const treePosition = getTreePosition();
    const lake = getLake();
    const lakePosition = lake ? lake.position.clone() : null;
    
    // Create some random buildings
    for (let i = 0; i < 20; i++) {
        const x = Math.random() * 80 - 40;
        const z = Math.random() * 80 - 40;
        const width = Math.random() * 5 + 3;
        const height = Math.random() * 8 + 5;
        const depth = Math.random() * 5 + 3;
        
        // Calculate distances to avoid overlaps
        const distanceToPlayer = Math.sqrt(x * x + z * z);
        const distanceToHouse = housePosition ? 
            Math.sqrt(Math.pow(x - housePosition.x, 2) + Math.pow(z - housePosition.z, 2)) : Infinity;
        const distanceToTree = treePosition ? 
            Math.sqrt(Math.pow(x - treePosition.x, 2) + Math.pow(z - treePosition.z, 2)) : Infinity;
        const distanceToLake = lakePosition ? 
            Math.sqrt(Math.pow(x - lakePosition.x, 2) + Math.pow(z - lakePosition.z, 2)) : Infinity;
            
        // Ensure buildings aren't too close to player, house, tree, or lake
        const buildingRadius = Math.max(width, depth) / 2;
        if (distanceToPlayer > 10 && 
            distanceToHouse > 15 + buildingRadius && 
            distanceToTree > 8 + buildingRadius &&
            distanceToLake > 18 + buildingRadius) {
            buildings.push(createBuilding(x, z, width, height, depth));
        }
    }
    
    // Create enemies
    createEnemies();
}

// Enemy class
class Enemy {
    constructor(x, z) {
        const geometry = new THREE.SphereGeometry(0.5, 16, 16);
        const material = new THREE.MeshStandardMaterial({ color: 0xff0000 });
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.set(x, 1, z);
        this.mesh.castShadow = true;
        this.velocity = new THREE.Vector3();
        this.speed = 0.03;
        scene.add(this.mesh);
        
        // Add body for the enemy
        const bodyGeometry = new THREE.CylinderGeometry(0.3, 0.3, 1.2, 8);
        const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x222222 });
        this.body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        this.body.position.y = -0.8;
        this.mesh.add(this.body);
    }
    
    update() {
        // Simple AI: move towards player
        const direction = new THREE.Vector3();
        direction.subVectors(camera.position, this.mesh.position).normalize();
        this.velocity.copy(direction).multiplyScalar(this.speed);
        
        // Apply velocity
        this.mesh.position.add(this.velocity);
        
        // Ensure enemy stays at ground level
        this.mesh.position.y = 1;
        
        // Check if enemy is close to player
        if (this.mesh.position.distanceTo(camera.position) < 1.5) {
            this.attackPlayer();
        }
    }
    
    attackPlayer() {
        if (!gameOver) {
            health -= 5;
            healthFill.style.width = `${health}%`;
            
            if (health <= 0) {
                endGame();
            }
        }
    }
}

function createEnemies() {
    for (let i = 0; i < 10; i++) {
        // Place enemies at random positions away from player
        let x, z;
        do {
            x = Math.random() * 80 - 40;
            z = Math.random() * 80 - 40;
        } while (Math.sqrt(x * x + z * z) < 15);
        
        enemies.push(new Enemy(x, z));
    }
}

// Bullet class
class Bullet {
    constructor(position, direction) {
        const geometry = new THREE.SphereGeometry(0.1, 8, 8);
        const material = new THREE.MeshBasicMaterial({ color: 0xffff00 });
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(position);
        this.direction = direction.normalize();
        this.speed = 0.5;
        this.alive = true;
        this.lifeTime = 0;
        scene.add(this.mesh);
    }
    
    update() {
        this.mesh.position.add(this.direction.clone().multiplyScalar(this.speed));
        
        // Check collisions with enemies
        for (let i = 0; i < enemies.length; i++) {
            if (this.mesh.position.distanceTo(enemies[i].mesh.position) < 0.5) {
                // Enemy hit
                scene.remove(enemies[i].mesh);
                enemies.splice(i, 1);
                this.alive = false;
                scene.remove(this.mesh);
                score += 10;
                scoreDisplay.textContent = `Score: ${score}`;
                
                // Spawn new enemy
                if (Math.random() < 0.7) {
                    let x, z;
                    do {
                        x = Math.random() * 80 - 40;
                        z = Math.random() * 80 - 40;
                    } while (Math.sqrt(x * x + z * z) < 15);
                    
                    enemies.push(new Enemy(x, z));
                }
                
                break;
            }
        }
        
        // Check collisions with buildings
        for (const building of buildings) {
            const boundingBox = new THREE.Box3().setFromObject(building);
            if (boundingBox.containsPoint(this.mesh.position)) {
                this.alive = false;
                scene.remove(this.mesh);
                break;
            }
        }
        
        // Check bullet lifetime
        this.lifeTime++;
        if (this.lifeTime > 100) {
            this.alive = false;
            scene.remove(this.mesh);
        }
    }
}

const bullets = [];

// Key event handlers - now using controls module
const onKeyDown = function(event) {
    // Check for reload key, weapon selection and interaction keys
    if (gameOver) return;
    
    // Handle special keys not related to movement
    switch (event.code) {
        case 'KeyR':
            reloadWeapon();
            break;
        case 'Digit1':
            switchWeapon('pistol');
            break;
        case 'Digit2':
            switchWeapon('uzi');
            break;
        case 'Digit3':
            switchWeapon('minigun');
            break;
        case 'KeyE':
            if (isNearTV()) {
                interactWithTV();
            }
            break;
    }
    
    // Handle movement through controls module
    const action = handleKeyDown(event, gameState);
    if (action === 'startGame' && !gameStarted) {
        startGame();
    }
};

const onKeyUp = function(event) {
    handleKeyUp(event);
};

document.addEventListener('keydown', onKeyDown);
document.addEventListener('keyup', onKeyUp);

// Shooting
document.addEventListener('mousedown', function() {
    if (!gameStarted || gameOver || controls.isLocked === false) return;
    mouseDown = true;
    
    // For single shot weapons (pistol), fire immediately
    if (currentWeapon === 'pistol') {
        shootWeapon();
    }
    
    // Process interactions
    processInteractions(camera, controls.isLocked);
});

document.addEventListener('mouseup', function() {
    mouseDown = false;
});

function shootWeapon() {
    if (ammo <= 0 || reloading) {
        // Play empty gun sound
        return;
    }
    
    // Check fire rate
    const now = Date.now();
    if (now - weapons[currentWeapon].lastFired < weapons[currentWeapon].fireRate) {
        return;
    }
    weapons[currentWeapon].lastFired = now;
    
    // Special handling for minigun
    if (currentWeapon === 'minigun') {
        spinUpMinigun();
    }
    
    // Reduce ammo
    ammo--;
    ammoDisplay.textContent = `Ammo: ${ammo}`;
    
    // Create bullet from camera position in camera direction
    const bulletPosition = camera.position.clone();
    const bulletDirection = new THREE.Vector3();
    camera.getWorldDirection(bulletDirection);
    
    bullets.push(new Bullet(bulletPosition, bulletDirection));
    
    // Add muzzle flash effect
    createMuzzleFlash(camera, scene);
    
    // Weapon recoil animation
    animateRecoil(currentWeapon);
}

function switchWeapon(weaponName) {
    if (reloading) return;
    
    // Hide all weapons
    weapons.pistol.model.visible = false;
    weapons.uzi.model.visible = false;
    if (weapons.minigun.model) {
        weapons.minigun.model.visible = false;
    }
    
    // Show selected weapon
    currentWeapon = weaponName;
    weapons[currentWeapon].model.visible = true;
    weaponInfo.textContent = weapons[currentWeapon].name;
    
    // Update ammo display
    ammo = weapons[currentWeapon].maxAmmo;
    ammoDisplay.textContent = `Ammo: ${ammo}`;
}

function reloadWeapon() {
    if (ammo === weapons[currentWeapon].maxAmmo || reloading) return;
    
    reloading = true;
    const isStillReloading = animateReload(currentWeapon, reloading);
    
    if (!isStillReloading) {
        setTimeout(() => {
            reloading = false;
            ammo = weapons[currentWeapon].maxAmmo;
            ammoDisplay.textContent = `Ammo: ${ammo}`;
        }, weapons[currentWeapon].reloadTime);
    }
}

// Collision detection
function checkCollisions() {
    // Simple collision detection with buildings
    const playerPosition = camera.position.clone();
    playerPosition.y = 1; // Set to player's feet level
    
    for (const building of buildings) {
        const boundingBox = new THREE.Box3().setFromObject(building);
        // Expand bounding box slightly for better collision detection
        boundingBox.expandByScalar(0.5);
        
        if (boundingBox.containsPoint(playerPosition)) {
            // Move player back
            camera.position.copy(camera.position.clone().sub(controls.velocity));
            break;
        }
    }
}

// Game control
function startGame() {
    titleOverlay.classList.add('hidden');
    controls.lock();
    gameStarted = true;
    
    // Create initial world
    createWorld();
    
    // Create weapon models
    createWeaponModels(scene, camera);
    
    // Initialize clock for time-based animations
    clock.start();
}

function endGame() {
    gameOver = true;
    controls.unlock();
    gameOverScreen.classList.remove('hidden');
    finalScoreDisplay.textContent = score.toString();
    
    // Clean up enemies and bullets
    for (const enemy of enemies) {
        scene.remove(enemy.mesh);
    }
    enemies.length = 0;
    
    for (const bullet of bullets) {
        scene.remove(bullet.mesh);
    }
    bullets.length = 0;
}

function restartGame() {
    // Reset game state
    gameOver = false;
    score = 0;
    health = 100;
    ammo = 30;
    
    // Update UI
    healthFill.style.width = '100%';
    ammoDisplay.textContent = `Ammo: ${ammo}`;
    scoreDisplay.textContent = `Score: ${score}`;
    gameOverScreen.classList.add('hidden');
    
    // Reset player position
    camera.position.set(0, 1.6, 0);
    
    // Remove existing buildings
    for (const building of buildings) {
        scene.remove(building);
    }
    buildings.length = 0;
    
    // Create new world
    createWorld();
    
    // Lock controls
    controls.lock();
}

// Event listeners
controls.addEventListener('lock', function() {
    if (gameStarted && !gameOver) {
        titleOverlay.classList.add('hidden');
    }
});

controls.addEventListener('unlock', function() {
    if (gameStarted && !gameOver) {
        titleOverlay.classList.remove('hidden');
        titleOverlay.querySelector('h1').textContent = 'PAUSED';
        titleOverlay.querySelector('p').textContent = 'Click to resume';
    }
});

openSettingsGameOverBtn.addEventListener('click', function() {
    document.getElementById('settings-menu').classList.remove('hidden');
});

setupPosterInteraction(controls);

// Setup UI event listeners from ui-handlers.js
setupEventListeners(controls, restartGame, gameState);

// Setup settings menu
setupSettingsMenu(controls, gameState);

// Handle window resize
window.addEventListener('resize', function() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    const delta = clock.getDelta();
    
    if (gameStarted && !gameOver && controls.isLocked) {
        // Update player movement using controls module
        const movementResult = updatePlayerMovement(controls, camera, delta);
        
        // Check collisions
        checkCollisions();
        
        // Auto-fire for automatic weapons when mouse is held down
        if (mouseDown && (currentWeapon === 'uzi' || currentWeapon === 'minigun')) {
            shootWeapon();
        }
        
        // Update bullets
        for (let i = bullets.length - 1; i >= 0; i--) {
            bullets[i].update();
            if (!bullets[i].alive) {
                bullets.splice(i, 1);
            }
        }
        
        // Update enemies
        for (let i = 0; i < enemies.length; i++) {
            enemies[i].update();
        }
        
        // Update minigun barrels rotation
        updateMinigunBarrels(delta);
        
        animateReload();
        
        // Process interactions
        processInteractions(camera, controls.isLocked);
    }
    
    setupVideoPlayer(camera);
    
    renderer.render(scene, camera);
}

animate();