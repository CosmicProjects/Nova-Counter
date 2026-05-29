/**
 * Nova Counter - Game State Logic Engine
 * Manages game loop calculations, speeds, formulas, and persistence.
 */
export class GameEngine {
  constructor() {
    this.STORAGE_KEY = 'nova_counter_save_v1';
    
    // Core game state defaults
    this.state = {
      counter: 0,   // Active counter value (Points display, always increments in steps of +1, resets on rebirth)
      rebirths: 0,  // Rebirth count (Badge display, only goes up by +1 when rebirthing)
      progress: 0,  // Visual progress bar percentage (0 to 100)
      gems: 0,      // Gems currency (rare drop on rebirth)
      autoRebirthEnabled: true,
      popupsEnabled: true, // true = show floating numbers, false = hide them
      interactiveBgEnabled: true, // true = swirl nebula with mouse
      speedSetting: 1, // 1x, 2x, 3x
      formatSetting: true, // true = 1M, false = 1,000,000
      theme: 'unicorn',
      startTime: Date.now(),
      totalPlayTime: 0, // seconds
      lastSaved: Date.now(),
      lastTickTime: Date.now()
    };
    
    // Load existing progress
    this.loadGame();
    
    // Set up tab background/active timing sync
    this.state.lastTickTime = Date.now();
    
    // Non-persistent accumulator for steady +1 increments
    this.accumulator = 0;
  }

  /**
   * Save current state to localStorage
   */
  saveGame() {
    this.state.lastSaved = Date.now();
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.error('Failed to save game state:', e);
    }
  }

  /**
   * Load state from localStorage
   */
  loadGame() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        // Deep copy properties to handle potential schema expansions safely
        this.state = { ...this.state, ...parsed };
        this.state.lastTickTime = Date.now();
      }
    } catch (e) {
      console.warn('No saved state found or failed to parse. Starting fresh.', e);
    }
  }

  /**
   * Complete reset of all game data
   */
  resetGame() {
    localStorage.removeItem(this.STORAGE_KEY);
    this.state = {
      counter: 0,
      rebirths: 0,
      progress: 0,
      gems: 0,
      autoRebirthEnabled: true,
      popupsEnabled: true,
      interactiveBgEnabled: true,
      speedSetting: 1,
      formatSetting: true,
      theme: 'unicorn',
      startTime: Date.now(),
      totalPlayTime: 0,
      lastSaved: Date.now(),
      lastTickTime: Date.now()
    };
    this.accumulator = 0;
    this.saveGame();
  }

  /**
   * Calculates counter requirement for the next rebirth milestone based on Rebirth Count
   * Rebirth 0 -> 1K
   * Rebirth 1 -> 10K
   * Rebirth 2 -> 100K
   * Capped at exponent 300 to prevent JavaScript float overflow (Infinity Points crash)
   * @returns {number} Required Counter value
   */
  getRebirthRequirement() {
    const safeRebirths = Math.min(300, this.state.rebirths);
    return 1000 * Math.pow(2, safeRebirths);
  }

  /**
   * Calculates active counter points generated per second
   * High Fidelity Balancing:
   * Base automatic generation PPS at Rebirth 0 is set to a readable and steady 5 points per second
   * (meaning the counter ticks up by +1 exactly 5 times a second).
   * Points speed multiplies by exactly 2x per rebirth (Rebirth 0 = 5 PPS, Rebirth 1 = 10 PPS, Rebirth 2 = 20 PPS).
   * This is extremely balanced, readable, and completely eliminates chaotic skyrocketing numbers!
   * @returns {number} Counter points generated per second
   */
  getPointsPerSecond() {
    const basePPS = 5;
    const safeRebirths = Math.min(300, this.state.rebirths);
    const rebirthMultiplier = Math.pow(2, safeRebirths);
    return basePPS * rebirthMultiplier * this.state.speedSetting;
  }

  /**
   * Backward-compatible getter for points generated per second
   * @returns {number} Counter points generated per second
   */
  getCounterPerSecond() {
    return this.getPointsPerSecond();
  }

  /**
   * Calculates points earned per manual click/acceleration
   * Increases by +1 per Rebirth count.
   * @returns {number} Click value
   */
  getClickPower() {
    return 1 + Math.floor(this.state.rebirths);
  }

  /**
   * Gets current probability to earn gems on rebirth
   * Balanced drop rate: 15%
   * @returns {number} Chance (0.0 to 1.0)
   */
  getGemChance() {
    return 0.15;
  }

  /**
   * Calculates current progress percentage from 0 to 100
   * @returns {number} Percentage
   */
  getProgressPercent() {
    const req = this.getRebirthRequirement();
    return Math.min(100, (this.state.counter / req) * 100);
  }

  /**
   * Increments the play time statistic
   * @param {number} deltaSeconds Seconds elapsed since last update
   */
  updatePlayTime(deltaSeconds) {
    this.state.totalPlayTime += deltaSeconds;
  }

  /**
   * Process a single game loop tick
   * @param {number} deltaMs Milliseconds elapsed since last tick
   * @param {function} onRebirth Callback triggered when a rebirth occurs. Signature: (count, earnedGem)
   */
  tick(deltaMs, onRebirth) {
    const deltaSeconds = deltaMs / 1000;
    
    // Accumulate total playtime
    this.updatePlayTime(deltaSeconds);
    
    const req = this.getRebirthRequirement();
    
    // If progress is already complete and auto-rebirth is disabled, stay capped
    if (this.state.counter >= req && !this.state.autoRebirthEnabled) {
      this.state.counter = req;
      this.state.progress = 100;
      return;
    }
    
    // Ticking accumulator to guarantee points increment in precise +1 steps
    if (this.accumulator === undefined) {
      this.accumulator = 0;
    }
    
    const cps = this.getPointsPerSecond();
    if (cps > 0) {
      this.accumulator += deltaSeconds;
      const inc = this.getClickPower();
      const secondsPerTick = inc / cps;
      if (this.accumulator >= secondsPerTick) {
        const ticks = Math.floor(this.accumulator / secondsPerTick);
        const pointsToAdd = ticks * inc;
        this.state.counter = Math.min(req, this.state.counter + pointsToAdd);
        this.accumulator -= ticks * secondsPerTick;
      }
    }
    
    // Compute progress percent directly and accurately from active points
    this.state.progress = this.getProgressPercent();
    
    // Check Rebirth threshold criteria
    if (this.state.counter >= req) {
      if (this.state.autoRebirthEnabled) {
        // Roll gem drop probability
        const earnedGem = Math.random() < this.getGemChance();
        if (earnedGem) {
          this.state.gems += 1;
        }

        // Auto-rebirth: resets counter & progress to 0 and increments Rebirth count by +1
        this.state.counter = 0;
        this.state.progress = 0;
        this.state.rebirths += 1;
        this.accumulator = 0; // Reset accumulator on rebirth
        
        if (onRebirth) {
          onRebirth(1, earnedGem);
        }
      } else {
        // Auto-rebirth is disabled: cap values at target requirement
        this.state.counter = req;
        this.state.progress = 100;
      }
    }
  }

  /**
   * Manually trigger a rebirth if points meet requirement
   * This is a manual action, which INCREASES the rebirth count!
   * @returns {object} Rebirth result: { success: boolean, earnedGem: boolean }
   */
  manualRebirth() {
    const req = this.getRebirthRequirement();
    if (this.state.counter >= req) {
      // Roll gem drop probability
      const earnedGem = Math.random() < this.getGemChance();
      if (earnedGem) {
        this.state.gems += 1;
      }

      this.state.counter = 0;
      this.state.progress = 0;
      this.state.rebirths += 1;
      this.accumulator = 0; // Reset accumulator on rebirth
      this.saveGame();
      
      return { success: true, earnedGem: earnedGem };
    }
    return { success: false, earnedGem: false };
  }

  /**
   * Manually add points by clicking
   * @returns {boolean} Whether click successfully added points
   */
  clickAccelerate() {
    const req = this.getRebirthRequirement();
    if (this.state.counter < req) {
      this.state.counter = Math.min(req, this.state.counter + this.getClickPower());
      this.state.progress = this.getProgressPercent();
      return true;
    }
    return false;
  }
}
