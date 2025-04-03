import * as THREE from 'three';
import { getInteractionZone, getHousePosition } from './house.js';

let playerCamera;
let nearTV = false;

const videoPlayer = document.getElementById('video-player');
const tvVideo = document.getElementById('tv-video');
const closeVideoButton = document.getElementById('close-video');

// Setup event listeners
closeVideoButton.addEventListener('click', closeVideo);

// Check if player is near the TV
export function setupVideoPlayer(camera) {
    playerCamera = camera;
    
    // Get the interaction zone
    const interactionZone = getInteractionZone();
    if (!interactionZone) return;
    
    // Get the house position
    const housePos = getHousePosition();
    
    // Create a world position for the interaction zone
    const zoneWorldPos = new THREE.Vector3();
    interactionZone.getWorldPosition(zoneWorldPos);
    
    // Check if player is within interaction zone
    const distance = playerCamera.position.distanceTo(zoneWorldPos);
    nearTV = distance < 5;
    
    // Show interaction prompt if near TV
    if (nearTV) {
        // Could add a UI prompt here
        // console.log("Press E to watch TV");
    }
}

// Check if player is near TV
export function isNearTV() {
    return nearTV;
}

// Interact with TV
export function interactWithTV() {
    if (!nearTV) return;
    
    // Show video player
    videoPlayer.classList.remove('hidden');
    
    // Ensure video is ready before attempting to play
    setTimeout(() => {
        // Play the video
        if (tvVideo.paused) {
            tvVideo.play().catch(error => {
                console.log("Video play error:", error);
            });
        }
    }, 100);
    
    // Unlock controls if they're locked
    document.exitPointerLock();
}

// Close video
function closeVideo() {
    // Pause video first
    if (!tvVideo.paused) {
        tvVideo.pause();
    }
    
    // Wait a moment before hiding and resetting
    setTimeout(() => {
        // Hide video player
        videoPlayer.classList.add('hidden');
        tvVideo.currentTime = 0;
    }, 50);
}