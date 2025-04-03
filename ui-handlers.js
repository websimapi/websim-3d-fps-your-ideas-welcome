// UI Handlers and control functionality moved from game.js
import * as THREE from 'three';

// Get DOM elements
const titleOverlay = document.getElementById('title-overlay');
const gameOverScreen = document.getElementById('game-over');
const commentsSection = document.getElementById('comments-section');
const ideaInput = document.getElementById('idea-input');
const submitIdeaButton = document.getElementById('submit-idea');
const closeIdeaButton = document.getElementById('close-idea');
const restartButton = document.getElementById('restart-button');
const openCommentsButton = document.getElementById('open-comments');

// This function will be called from game.js
export function setupEventListeners(controls, restartGameFn, gameStartedState) {
    // Make title overlay clickable to resume
    titleOverlay.addEventListener('click', function() {
        if (gameStartedState.gameStarted && !gameStartedState.gameOver) {
            controls.lock();
        }
    });
    
    // Game over screen
    restartButton.addEventListener('click', restartGameFn);
    
    // Comments section handlers
    openCommentsButton.addEventListener('click', function() {
        commentsSection.classList.remove('hidden');
        controls.unlock();
    });
    
    submitIdeaButton.addEventListener('click', function() {
        const idea = ideaInput.value.trim();
        if (idea) {
            // Here you would typically send this to a server
            ideaInput.value = '';
            alert('Thanks for your idea! The developer will review it.');
        }
        commentsSection.classList.add('hidden');
        if (gameStartedState.gameStarted && !gameStartedState.gameOver) {
            controls.lock();
        }
    });
    
    closeIdeaButton.addEventListener('click', function() {
        commentsSection.classList.add('hidden');
        if (gameStartedState.gameStarted && !gameStartedState.gameOver) {
            controls.lock();
        }
    });
}

