// Settings menu handling
const settingsMenu = document.getElementById('settings-menu');
const sensitivitySlider = document.getElementById('sensitivity-slider');
const sensitivityValue = document.getElementById('sensitivity-value');
const closeSettingsBtn = document.getElementById('close-settings');
const applySettingsBtn = document.getElementById('apply-settings');
const openSettingsBtn = document.getElementById('open-settings');
const openSettingsGameOverBtn = document.getElementById('open-settings-gameover');

import { updateControlSettings, getSettings } from './controls.js';

let controls;
let gameState;

export function setupSettingsMenu(controlsInstance, gameStateRef) {
    controls = controlsInstance;
    gameState = gameStateRef;
    
    // Load initial settings
    const currentSettings = getSettings();
    sensitivitySlider.value = currentSettings.mouseSensitivity * 100;
    sensitivityValue.textContent = sensitivitySlider.value;
    
    // Update sensitivity display when slider changes
    sensitivitySlider.addEventListener('input', function() {
        sensitivityValue.textContent = this.value;
    });
    
    // Open settings button
    openSettingsBtn.addEventListener('click', openSettings);
    openSettingsGameOverBtn.addEventListener('click', openSettings);
    
    // Close settings button
    closeSettingsBtn.addEventListener('click', closeSettings);
    
    // Apply settings button
    applySettingsBtn.addEventListener('click', applySettings);
}

function openSettings() {
    settingsMenu.classList.remove('hidden');
    if (controls.isLocked) {
        controls.unlock();
    }
}

function closeSettings() {
    settingsMenu.classList.add('hidden');
    if (gameState.gameStarted && !gameState.gameOver) {
        controls.lock();
    }
}

function applySettings() {
    const newSettings = {
        mouseSensitivity: parseFloat(sensitivitySlider.value) / 100
    };
    
    updateControlSettings(controls, newSettings);
    
    settingsMenu.classList.add('hidden');
    if (gameState.gameStarted && !gameState.gameOver) {
        controls.lock();
    }
}