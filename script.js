/*=============================================================================
  DOM ELEMENTS & VARIABLES
=============================================================================*/
const taskCheckboxes = document.querySelectorAll('.task-checkbox');
const scoreText = document.getElementById('score-text');
const disciplineBar = document.getElementById('discipline-bar');
const totalEnergyEl = document.getElementById('total-energy');

const modal = document.getElementById('reward-modal');
const closeModalBtn = document.getElementById('close-modal');
const earnedPointsEl = document.getElementById('earned-points');
const particleContainer = document.getElementById('particle-container');

// State from LocalStorage
let disciplineScore = parseInt(localStorage.getItem('disciplineScore')) || 78;
let totalEnergy = parseInt(localStorage.getItem('totalEnergy')) || 420;
let petExp = parseInt(localStorage.getItem('petExp')) || 0;

// Pet Variables
const petImageEl = document.getElementById('pet-image');
const petLevelEl = document.getElementById('pet-level');
const petExpEl = document.getElementById('pet-exp');
const petExpBar = document.getElementById('pet-exp-bar');
const feedBtn = document.getElementById('feed-pet-btn');

/*=============================================================================
  INITIALIZATION
=============================================================================*/
function init() {
    createStars();
    updateDashboardUI();
    if(petImageEl) updatePetUI();
    setupEventListeners();
}

// Generate background stars
function createStars() {
    const starCount = 100;
    for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.classList.add('star');
        
        // Random properties
        const size = Math.random() * 3 + 1;
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        const duration = Math.random() * 3 + 2;
        const delay = Math.random() * 5;
        
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.left = `${x}vw`;
        star.style.top = `${y}vh`;
        star.style.animationDuration = `${duration}s`;
        star.style.animationDelay = `${delay}s`;
        
        particleContainer.appendChild(star);
    }
}

/*=============================================================================
  EVENT LISTENERS
=============================================================================*/
function setupEventListeners() {
    // Task completion logic
    taskCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const points = parseInt(e.target.dataset.points, 10);
            
            if (e.target.checked) {
                // Task completed
                disciplineScore = Math.min(100, disciplineScore + points);
                totalEnergy += points;
                
                // Also give a tiny bit of automatic EXP for completing tasks
                petExp += points;
                
                showRewardModal(points);
                triggerPetReaction();
            } else {
                // Task unchecked (penalty or revert)
                disciplineScore = Math.max(0, disciplineScore - points);
                totalEnergy -= points;
                petExp = Math.max(0, petExp - points);
            }
            
            saveState();
            animateValueChange(disciplineBar, scoreText, disciplineScore, `${disciplineScore}/100`);
            totalEnergyEl.innerText = totalEnergy;
            updateDashboardUI();
            if(petImageEl) updatePetUI();
        });
    });

    // Modal close
    closeModalBtn.addEventListener('click', () => {
        modal.classList.add('hidden');
    });

    // Add click event for goal progress circular animation demo
    const circularProgresses = document.querySelectorAll('.circular-progress');
    circularProgresses.forEach(circle => {
        circle.addEventListener('click', () => {
            let currentProg = parseInt(getComputedStyle(circle).getPropertyValue('--prog'), 10);
            if (isNaN(currentProg)) currentProg = 0;
            
            let newProg = Math.min(360, currentProg + 45); // Increment roughly 12.5%
            circle.style.setProperty('--prog', `${newProg}deg`);
            
            const percentage = Math.round((newProg / 360) * 100);
            circle.querySelector('.inner-circle').innerText = `${percentage}%`;
            
            if(percentage === 100) {
                setTimeout(() => {
                    showRewardModal(50);
                    totalEnergy += 50;
                    petExp += 20; // Give pet EXP
                    saveState();
                    totalEnergyEl.innerText = totalEnergy;
                    if(petImageEl) updatePetUI();
                    triggerPetReaction();
                }, 500);
            }
        });
        circle.style.cursor = 'pointer';
        circle.title = 'Click to advance progress';
    });

    // Feeding logic
    if (feedBtn) {
        feedBtn.addEventListener('click', () => {
            const feedCost = 50;
            if (totalEnergy >= feedCost) {
                totalEnergy -= feedCost;
                petExp += 100; // Large EXP boost for specifically feeding
                saveState();
                
                totalEnergyEl.innerText = totalEnergy;
                updatePetUI();
                triggerPetReaction();
            } else {
                alert("Not enough Energy Points to feed your companion!");
            }
        });
    }
}

/*=============================================================================
  UI UPDATES & ANIMATIONS
=============================================================================*/
function updateDashboardUI() {
    // Update score bar visually
    disciplineBar.style.width = `${disciplineScore}%`;
    scoreText.innerText = `${disciplineScore}/100`;
    
    // Change bar color based on score (visual feedback)
    if (disciplineScore >= 80) {
        disciplineBar.style.background = 'var(--neon-blue)';
        disciplineBar.style.boxShadow = 'var(--glow-blue)';
    } else if (disciplineScore >= 50) {
        disciplineBar.style.background = 'var(--neon-purple)';
        disciplineBar.style.boxShadow = 'var(--glow-purple)';
    } else {
        disciplineBar.style.background = '#ffaa00';
        disciplineBar.style.boxShadow = '0 0 10px rgba(255,170,0,0.5)';
    }
}

const staticRewardQuote = "“The more you feed your mind with positive thoughts, the more you can attract great things into your life”";

function showRewardModal(pointsEarned) {
    earnedPointsEl.innerText = pointsEarned;
    
    // Set the specific motivational quote
    const quoteEl = document.querySelector('.reward-msg');
    quoteEl.innerText = staticRewardQuote;
    
    // Trigger CSS animation restart if modal is opened multiple times
    quoteEl.style.animation = 'none';
    quoteEl.offsetHeight; // Reflow
    quoteEl.style.animation = '';
    
    modal.classList.remove('hidden');
    
    // Create extra particle pop effect inside modal
    createBurstEffect();
}

function createBurstEffect() {
    const burstBox = document.querySelector('.reward-animation-box');
    
    for (let i = 0; i < 8; i++) {
        const spark = document.createElement('div');
        spark.style.position = 'absolute';
        spark.style.width = '10px';
        spark.style.height = '10px';
        spark.style.backgroundColor = 'var(--neon-blue)';
        spark.style.borderRadius = '50%';
        spark.style.boxShadow = 'var(--glow-blue)';
        
        // Random trajectory
        const angle = (Math.PI * 2 / 8) * i;
        const distance = 60;
        const tx = Math.cos(angle) * distance;
        const ty = Math.sin(angle) * distance;
        
        spark.animate([
            { transform: 'translate(0, 0) scale(1)', opacity: 1 },
            { transform: `translate(${tx}px, ${ty}px) scale(0)`, opacity: 0 }
        ], {
            duration: 800,
            easing: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
            fill: 'forwards'
        });
        
        burstBox.appendChild(spark);
        
        setTimeout(() => {
            if(spark.parentNode) spark.parentNode.removeChild(spark);
        }, 800);
    }
}

/*=============================================================================
  PET/COMPANION LOGIC
=============================================================================*/
function updatePetUI() {
    petExpEl.innerText = petExp;
    
    // Determine stages
    const STAGE_2_REQ = 500;
    const STAGE_3_REQ = 1000;
    
    let currentStageMax = STAGE_2_REQ;
    let progressPercent = 0;
    
    if (petExp >= STAGE_3_REQ) {
        petLevelEl.innerText = "Stage 3 - Cosmic Entity";
        petImageEl.src = "assets/fox_stage3.png";
        document.getElementById('pet-next-level').innerText = "MAX";
        progressPercent = 100;
        
    } else if (petExp >= STAGE_2_REQ) {
        petLevelEl.innerText = "Stage 2 - Awakened";
        petImageEl.src = "assets/fox_stage2.png";
        document.getElementById('pet-next-level').innerText = STAGE_3_REQ;
        progressPercent = ((petExp - STAGE_2_REQ) / (STAGE_3_REQ - STAGE_2_REQ)) * 100;
        
    } else {
        petLevelEl.innerText = "Stage 1 - Star Cub";
        petImageEl.src = "assets/fox_stage1.png";
        document.getElementById('pet-next-level').innerText = STAGE_2_REQ;
        progressPercent = (petExp / STAGE_2_REQ) * 100;
    }
    
    petExpBar.style.width = `${progressPercent}%`;
}

function triggerPetReaction() {
    if(!petImageEl) return;
    // Animation for feeding / goal completion
    petImageEl.style.transform = 'scale(1.2)';
    petImageEl.style.filter = 'drop-shadow(0 0 40px rgba(197, 83, 255, 0.8))';
    
    // Create little hearts/sparks around the pet
    const base = document.querySelector('.pet-glow-base');
    if (base) {
        base.style.transform = 'scale(2)';
    }

    setTimeout(() => {
        petImageEl.style.transform = '';
        petImageEl.style.filter = '';
        if (base) base.style.transform = '';
    }, 600);
}

function saveState() {
    localStorage.setItem('totalEnergy', totalEnergy);
    localStorage.setItem('disciplineScore', disciplineScore);
    localStorage.setItem('petExp', petExp);
}

function animateValueChange(element, textElement, newValue, formatString) {
    element.style.transform = 'scale(1.02)';
    setTimeout(() => {
        element.style.transform = 'scale(1)';
    }, 200);
}

// Run on load
document.addEventListener('DOMContentLoaded', init);
