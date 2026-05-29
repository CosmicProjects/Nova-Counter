/**
 * Nova Counter - Main Application Coordinator
 * Boots the modules, registers events, runs the LERP animation loops, 
 * and binds settings adjustments.
 */

import { GameEngine } from './game.js';
import { GraphicsEngine } from './ui.js';
import { applyTheme } from './theme.js';
import { formatNumber, autoResizeText } from './formatter.js';

// DOM Bindings
const counterValEl = document.getElementById('counter-value');
const counterBoxEl = document.getElementById('counter-box');
const rebirthValEl = document.getElementById('rebirth-value');
const incrementValEl = document.getElementById('increment-value');
const speedValEl = document.getElementById('speed-value');
const nextValIndicatorEl = document.getElementById('next-value-indicator');
const progressBarEl = document.getElementById('progress-bar');
const progressTextEl = document.getElementById('progress-text');
const nextRebirthDetailsEl = document.getElementById('next-rebirth-details');
const autoRebirthToggleEl = document.getElementById('auto-rebirth-toggle');

const settingsBtn = document.getElementById('settings-btn');
const settingsModal = document.getElementById('settings-modal');
const closeSettingsBtn = document.getElementById('close-settings-btn');
const numberFormatToggleEl = document.getElementById('number-format-toggle');
const popupsToggleEl = document.getElementById('popups-toggle');
const interactiveBgToggleEl = document.getElementById('interactive-bg-toggle');
const resetGameBtn = document.getElementById('reset-game-btn');

// Gems HUD Bindings (Removed from UI)

// Stats DOM Elements
const statCounterEl = document.getElementById('stat-counter');
const statTimeEl = document.getElementById('stat-time');
const statFrequencyEl = document.getElementById('stat-frequency');

// Interactive Click Accelerator
const progressClicker = document.getElementById('progress-clicker');

class App {
  constructor() {
    this.engine = new GameEngine();
    this.graphics = new GraphicsEngine();
    
    // Smooth number LERP trackers (Counter updates instantly for exact +1 feedback)
    this.displayedCounter = this.engine.state.counter;
    
    // Save-to-disk interval tracking
    this.saveTimer = 0;
    
    // Initialize systems
    this.initThemes();
    this.syncInitialState();
    this.bindEvents();
    
    // Boot requestAnimationFrame Loop
    this.lastFrameTime = performance.now();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  /**
   * Initialize Active Color Theme
   */
  initThemes() {
    const savedTheme = this.engine.state.theme;
    applyTheme(savedTheme);
    this.graphics.setTheme(savedTheme);
  }

  /**
   * Set UI toggles and text boxes to align with the loaded configurations
   */
  syncInitialState() {
    autoRebirthToggleEl.checked = this.engine.state.autoRebirthEnabled;
    numberFormatToggleEl.checked = this.engine.state.formatSetting;
    popupsToggleEl.checked = this.engine.state.popupsEnabled;
    interactiveBgToggleEl.checked = this.engine.state.interactiveBgEnabled;
    this.graphics.setInteractive(this.engine.state.interactiveBgEnabled);
    
    // Update active segmented speed buttons
    const activeSpeed = this.engine.state.speedSetting;
    document.querySelectorAll('.segment-btn').forEach(btn => {
      const speed = parseInt(btn.getAttribute('data-speed'), 10);
      if (speed === activeSpeed) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Run first text-size fit check
    this.updateCounterDisplay(true);
    rebirthValEl.textContent = formatNumber(this.engine.state.rebirths, false);
  }

  /**
   * Bind event listeners for UI buttons, toggles, and drawers
   */
  bindEvents() {
    // 1. Settings Drawer Control
    settingsBtn.addEventListener('click', () => {
      this.updateStatsPanel();
      settingsModal.classList.add('open');
    });

    closeSettingsBtn.addEventListener('click', () => {
      settingsModal.classList.remove('open');
    });

    // Close settings modal if clicking background overlay
    settingsModal.addEventListener('click', (e) => {
      if (e.target === settingsModal) {
        settingsModal.classList.remove('open');
      }
    });

    // Escape key closes modal too
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        settingsModal.classList.remove('open');
      }
    });

    // 2. Theme Selection Grids
    document.querySelectorAll('.theme-card').forEach(card => {
      card.addEventListener('click', () => {
        const theme = card.getAttribute('data-theme');
        const appliedTheme = applyTheme(theme);
        
        this.engine.state.theme = appliedTheme;
        this.graphics.setTheme(appliedTheme);
        this.engine.saveGame();
      });
    });

    // 3. Multiplier Segment Selection
    document.querySelectorAll('.segment-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        // Toggle Active Classes
        document.querySelectorAll('.segment-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const speed = parseInt(btn.getAttribute('data-speed'), 10);
        this.engine.state.speedSetting = speed;
        this.engine.saveGame();
      });
    });

    // 4. Number Formatting Switch
    numberFormatToggleEl.addEventListener('change', () => {
      this.engine.state.formatSetting = numberFormatToggleEl.checked;
      this.engine.saveGame();
      this.updateCounterDisplay(true); // force instant recalculation
    });

    // 5. Auto Rebirth Switch
    autoRebirthToggleEl.addEventListener('change', () => {
      this.engine.state.autoRebirthEnabled = autoRebirthToggleEl.checked;
      this.engine.saveGame();
    });

    // 5b. Floating Popups Toggle Switch
    popupsToggleEl.addEventListener('change', () => {
      this.engine.state.popupsEnabled = popupsToggleEl.checked;
      this.engine.saveGame();
    });

    interactiveBgToggleEl.addEventListener('change', () => {
      this.engine.state.interactiveBgEnabled = interactiveBgToggleEl.checked;
      this.engine.saveGame();
      this.graphics.setInteractive(interactiveBgToggleEl.checked);
    });

    // 6. Acceleration click overlays (adds points to clicks)
    progressClicker.addEventListener('click', (e) => {
      e.stopPropagation(); // Prevent duplicate triggers on parent counter box
      this.handlePlayerClick(e);
    });

    // 6b. Main Counter Box click / tap (Highly intuitive mobile friendly tapping zone)
    counterBoxEl.addEventListener('click', (e) => {
      this.handlePlayerClick(e);
    });



    // 7. Reset Game Data Control
    resetGameBtn.addEventListener('click', () => {
      const confirmReset = confirm(
        'Warning! This will erase all of your rebirth progress, play statistics, and settings. Are you absolutely sure you want to reset?'
      );
      if (confirmReset) {
        this.engine.resetGame();
        this.displayedCounter = 0;
        this.syncInitialState();
        this.initThemes();
        settingsModal.classList.remove('open');
        if (this.engine.state.popupsEnabled) {
          this.graphics.spawnFloatingText('RESET!', true);
        }
      }
    });
  }

  /**
   * Standard handler for clicks on interactive areas
   */
  pulseElement(element, className) {
    if (!element) return;
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
  }

  /**
   * Standard handler for clicks on interactive areas
   */
  handlePlayerClick(e = null) {
    const req = this.engine.getRebirthRequirement();
    
    // Extract coordinates if clicked, otherwise null for center fallback
    const clickX = e ? e.clientX : null;
    const clickY = e ? e.clientY : null;
    
    // If progress is full and auto rebirth is OFF, let click trigger manual rebirth!
    if (this.engine.state.counter >= req && !this.engine.state.autoRebirthEnabled) {
      const result = this.engine.manualRebirth();
      if (result.success) {
        this.triggerRebirthEffects(1, false, false, clickX, clickY); // false = isManual!
        this.displayedCounter = 0;
        this.updateCounterDisplay(false);
      }
      return;
    }
    
    // Normal clicking action: adds points
    const clickPower = this.engine.getClickPower();
    const wasAccelerated = this.engine.clickAccelerate();
    
    if (wasAccelerated) {
      // Trigger subtle progress bar scale pop
      this.pulseElement(progressBarEl, 'num-pop');
      this.pulseElement(counterBoxEl, 'click-thump');
      this.graphics.spawnClickBurst(clickPower, clickX, clickY);
      
      // Spawn floating text with point increment values
      const formattedClick = formatNumber(clickPower, this.engine.state.formatSetting);
      if (this.engine.state.popupsEnabled) {
        this.graphics.spawnFloatingText(`+${formattedClick}`, false, clickX, clickY);
      }
    }
  }

  /**
   * Triggers high fidelity animations and particle explosions
   * @param {number} count Total rebirths added in the tick
   * @param {boolean} earnedGem Whether a gem was awarded on rebirth
   * @param {boolean} isAutomatic Whether the rebirth was automated (mutes flashy notifications to prevent screen clutter)
   * @param {number|null} x Coordinate X to spawn at
   * @param {number|null} y Coordinate Y to spawn at
   */
  triggerRebirthEffects(count, earnedGem = false, isAutomatic = false, x = null, y = null) {
    // 1. Spawns brilliant physical canvas explosions
    const spawnX = x !== null ? x : (counterBoxEl.getBoundingClientRect().left + counterBoxEl.offsetWidth / 2);
    const spawnY = y !== null ? y : (counterBoxEl.getBoundingClientRect().top + counterBoxEl.offsetHeight / 2);
    
    this.graphics.spawnExplosion({
      intensity: isAutomatic ? 0.9 : 1.35,
      x: spawnX,
      y: spawnY
    });
    this.graphics.spawnProgressPulse();
    
    // 2. Spawns text notifications floating around the screen
    if (this.engine.state.popupsEnabled) {
      // Balance: Mute REBIRTH! text bubbles when auto-rebirthing is running automatically.
      if (!isAutomatic) {
        this.graphics.spawnFloatingText('REBIRTH!', true, spawnX, spawnY);
        this.graphics.spawnFloatingText(`+${count} Rebirths`, false, spawnX, spawnY);
      }
    }
    
    // 3. Spawns scale thump animation on the counter display container
    this.pulseElement(counterBoxEl, 'rebirth-shock');
    this.pulseElement(progressBarEl, 'progress-burst');
    if (earnedGem) {
      this.graphics.spawnFloatingText('GEM!', true, spawnX, spawnY);
    }
  }

  /**
   * Computes human-readable formatted layout for elapsed playtime
   * @param {number} totalSeconds Total play duration in seconds
   * @returns {string} Text layout (e.g. 1h 24m 10s)
   */
  formatPlayTime(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);
    
    let result = '';
    if (hours > 0) result += `${hours}h `;
    if (minutes > 0 || hours > 0) result += `${minutes}m `;
    result += `${seconds}s`;
    
    return result;
  }

  /**
   * Refreshes the metrics display in settings modal statistics panels
   */
  updateStatsPanel() {
    statCounterEl.textContent = formatNumber(this.engine.state.rebirths, false); // display Rebirths in stats
    statTimeEl.textContent = this.formatPlayTime(this.engine.state.totalPlayTime);
    
    const cps = this.engine.getCounterPerSecond();
    statFrequencyEl.textContent = `${formatNumber(cps, this.engine.state.formatSetting)} CPS`;
  }

  /**
   * Updates the counter display immediately in exact +1 increments (no lagging LERP filter)
   * @param {boolean} forceSnap Snaps value instantly
   */
  updateCounterDisplay(forceSnap = false) {
    const targetCounter = this.engine.state.counter;
    
    this.displayedCounter = targetCounter;
    
    // Render the formatted center active counter
    const formatted = formatNumber(this.displayedCounter, this.engine.state.formatSetting);
    counterValEl.textContent = formatted;
    
    // Render the current increment badge value
    if (incrementValEl) {
      incrementValEl.textContent = `+${formatNumber(this.engine.getClickPower(), this.engine.state.formatSetting)}`;
    }

    // Render the live counter speed badge value
    if (speedValEl) {
      speedValEl.textContent = `${formatNumber(this.engine.getCounterPerSecond(), true)} PPS`;
    }
    
    // Left side "Next Indicator": Shows next rebirth's increment (+2, +3, etc.)
    const nextIncrement = Math.floor(this.engine.state.rebirths) + 2;
    nextValIndicatorEl.textContent = `+${formatNumber(nextIncrement, this.engine.state.formatSetting)}`;
    
    // Auto-Resize Font Calculation to prevent text clipping
    autoResizeText(counterValEl, counterBoxEl);
  }

  /**
   * Application Frame update thread
   * Runs requestAnimationFrame for high performance rendering ticks
   */
  loop(now) {
    // 1. Calculate time delta between frames (in milliseconds)
    let deltaMs = now - this.lastFrameTime;
    this.lastFrameTime = now;
    
    // Safety boundary: prevent massive tick catches if user background tabs out for hours
    if (deltaMs > 3000) {
      deltaMs = 3000;
    }
    
    // 2. Advance Game Engine Point Accumulations
    this.engine.tick(deltaMs, (rebirthsAdded, earnedGem) => {
      this.triggerRebirthEffects(rebirthsAdded, false, true); // true = isAutomatic!
      // Snap points displayed to 0 to prevent LERP lagging behind prestige reset
      this.displayedCounter = 0;
    });
    
    // 3. Update the smooth count displays (for center Counter points display)
    this.updateCounterDisplay(false);
    
    // Sync rebirths badge text directly
    rebirthValEl.textContent = formatNumber(this.engine.state.rebirths, false);
    
    // 4. Render Progress Bars & Descriptions
    const progressPercent = this.engine.getProgressPercent();
    progressBarEl.style.width = `${progressPercent}%`;
    
    // Format point quantities (always keep abbreviated to prevent overflowing screen)
    const formattedRequirement = formatNumber(this.engine.getRebirthRequirement(), true);
    
    // Set dynamic text overlay inside the progress bar (e.g. 50.0%) as progress bar is not supposed to show raw numbers
    progressTextEl.textContent = `${progressPercent.toFixed(1)}%`;
    
    if (this.engine.state.progress >= 100 && !this.engine.state.autoRebirthEnabled) {
      nextRebirthDetailsEl.textContent = 'Ready to Rebirth! Click Center Counter';
      nextRebirthDetailsEl.classList.add('num-pop');
    } else {
      nextRebirthDetailsEl.textContent = `Next Rebirth: ${formattedRequirement} Points`;
      nextRebirthDetailsEl.classList.remove('num-pop');
    }
    
    // 5. Update Background Canvas Particles
    this.graphics.update();
    
    // 6. Periodically save state to disk every 10 seconds (approx 600 frames)
    this.saveTimer++;
    if (this.saveTimer >= 600) {
      this.saveTimer = 0;
      this.engine.saveGame();
    }
    
    // 7. Periodically refresh open modal statistics details
    if (this.saveTimer % 15 === 0) {
      if (settingsModal.classList.contains('open')) {
        this.updateStatsPanel();
      }
    }
    
    // Continue loop thread
    requestAnimationFrame(this.loop);
  }
}

// Instantiate App on content load
window.addEventListener('DOMContentLoaded', () => {
  window.novaApp = new App();
});
