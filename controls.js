import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

// Default settings
let settings = {
    mouseSensitivity: 0.2
};

// Movement variables
const velocity = new THREE.Vector3();
const direction = new THREE.Vector3();
let moveForward = false;
let moveBackward = false;
let moveLeft = false;
let moveRight = false;
let canJump = true;
let playerSpeed = 0.1;

// Initialize controls
export function initControls(camera, domElement) {
    const controls = new PointerLockControls(camera, domElement);
    controls.pointerSpeed = settings.mouseSensitivity;
    return controls;
}

// Update controls based on settings
export function updateControlSettings(controls, newSettings) {
    settings = { ...settings, ...newSettings };
    controls.pointerSpeed = settings.mouseSensitivity;
}

// Movement keydown handler
export function handleKeyDown(event, gameState) {
    if (gameState.gameOver) return;
    
    switch (event.code) {
        case 'ArrowUp':
        case 'KeyW':
            moveForward = true;
            break;
        case 'ArrowLeft':
        case 'KeyA':
            moveLeft = true;
            break;
        case 'ArrowDown':
        case 'KeyS':
            moveBackward = true;
            break;
        case 'ArrowRight':
        case 'KeyD':
            moveRight = true;
            break;
        case 'Space':
            if (!gameState.gameStarted) {
                return 'startGame';
            } else if (canJump) {
                velocity.y = 0.3;
                canJump = false;
            }
            break;
    }
}

// Movement keyup handler
export function handleKeyUp(event) {
    switch (event.code) {
        case 'ArrowUp':
        case 'KeyW':
            moveForward = false;
            break;
        case 'ArrowLeft':
        case 'KeyA':
            moveLeft = false;
            break;
        case 'ArrowDown':
        case 'KeyS':
            moveBackward = false;
            break;
        case 'ArrowRight':
        case 'KeyD':
            moveRight = false;
            break;
    }
}

// Process player movement
export function updatePlayerMovement(controls, camera, delta) {
    // Update player movement
    direction.z = Number(moveForward) - Number(moveBackward);
    direction.x = Number(moveRight) - Number(moveLeft);
    direction.normalize(); // ensures consistent movement speed in all directions
    
    // Apply movement based on direction - previously inverted logic is now default
    if (moveForward || moveBackward) {
        velocity.z = -direction.z * playerSpeed; // Z movement is forward/backward
    } else {
        velocity.z = 0;
    }

    if (moveLeft || moveRight) {
        velocity.x = -direction.x * playerSpeed; // X movement is left/right (strafe)
    } else {
        velocity.x = 0;
    }
    
    // Apply gravity
    velocity.y -= 0.01;
    
    // Move the camera using controls built-in methods
    controls.moveRight(velocity.x); // Strafe left/right
    controls.moveForward(velocity.z); // Move forward/backward
    
    // Apply vertical velocity separately (jumping/gravity)
    camera.position.y += velocity.y;
    
    // Ground check
    if (camera.position.y < 1.6) {
        velocity.y = 0;
        camera.position.y = 1.6;
        canJump = true;
    }
    
    return { velocity }; // Return velocity for potential collision checks
}

// Get current settings
export function getSettings() {
    return { ...settings };
}

// Reset movement state
export function resetMovement() {
    moveForward = false;
    moveBackward = false;
    moveLeft = false;
    moveRight = false;
}