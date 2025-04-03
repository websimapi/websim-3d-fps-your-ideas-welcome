import * as THREE from 'three';
import { isNearTV, interactWithTV } from './video-player.js';
import { getPoster } from './house.js';
import { showPosterDialog } from './missing-poster.js';

// Handle all interaction checks and processing
export function processInteractions(camera, isLocked) {
    // Skip interactions if controls are not locked
    if (!isLocked) return;
    
    // Get poster for interaction check
    const poster = getPoster();
    
    // Check for keypress E to interact with objects
    document.addEventListener('keydown', (event) => {
        if (event.code === 'KeyE') {
            // Check TV interaction
            if (isNearTV()) {
                interactWithTV();
            }
            
            // Check poster interaction
            if (poster) {
                const raycaster = new THREE.Raycaster();
                const cameraDirection = new THREE.Vector3();
                camera.getWorldDirection(cameraDirection);
                raycaster.set(camera.position, cameraDirection);
                const intersects = raycaster.intersectObject(poster, true);
                if (intersects.length > 0) {
                    showPosterDialog();
                }
            }
        }
    });
}

// Check if player is looking at an interactable object
export function checkInteractions(camera, scene) {
    // Get camera direction
    const cameraDirection = new THREE.Vector3();
    camera.getWorldDirection(cameraDirection);
    
    // Create raycaster for interaction detection
    const raycaster = new THREE.Raycaster();
    raycaster.set(camera.position, cameraDirection);
    
    // Get all objects in the scene that can be interacted with
    const interactables = scene.children.filter(obj => 
        obj.userData && obj.userData.isClickable
    );
    
    // Also check tree's children (poster)
    const poster = getPoster();
    if (poster) {
        interactables.push(poster);
    }
    
    const intersects = raycaster.intersectObjects(interactables, true);
    
    if (intersects.length > 0) {
        const object = intersects[0].object;
        
        // If we clicked on the poster
        if (object.userData && object.userData.type === 'poster') {
            // Show poster dialog
            showPosterDialog();
        }
    }
}