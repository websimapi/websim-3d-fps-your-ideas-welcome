// Handle missing poster interactions
const posterDialog = document.getElementById('poster-dialog');
const closePosterButton = document.getElementById('close-poster');

// Setup poster interaction
export function setupPosterInteraction(controls) {
    closePosterButton.addEventListener('click', function() {
        closePosterDialog(controls);
    });
}

// Show the poster dialog
export function showPosterDialog() {
    posterDialog.classList.remove('hidden');
    document.exitPointerLock();
}

// Close the poster dialog
export function closePosterDialog(controls) {
    posterDialog.classList.add('hidden');
    if (document.getElementById('title-overlay').classList.contains('hidden')) {
        controls.lock();
    }
}

// Check if player is looking at poster and within interaction range
export function checkPosterInteraction(camera, poster) {
    if (!poster) return false;
    
    // Get camera direction
    const cameraDirection = new THREE.Vector3();
    camera.getWorldDirection(cameraDirection);
    
    // Create raycaster for interaction detection
    const raycaster = new THREE.Raycaster();
    raycaster.set(camera.position, cameraDirection);
    
    // Check if ray intersects with poster
    const intersects = raycaster.intersectObject(poster);
    
    // Return true if poster is in view and close enough (within 10 units)
    return intersects.length > 0 && 
           intersects[0].distance < 10;
}