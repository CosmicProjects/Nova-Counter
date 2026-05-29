/**
 * Nova Counter - Dynamic Graphics & Particle Animation Engine
 * Manages smooth progress transitions, full-screen canvas starfields, 
 * physical particle explosions, and floating popups.
 */

import { formatNumber } from './formatter.js';

class Particle {
  constructor(x, y, colors) {
    this.x = x;
    this.y = y;
    this.radius = Math.random() * 4 + 2.5;
    
    // Choose random color from theme palette
    this.color = colors[Math.floor(Math.random() * colors.length)];
    
    // Physical velocities
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 9 + 4;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.gravity = 0.14;
    
    this.alpha = 1.0;
    this.decay = Math.random() * 0.015 + 0.012;
    
    // Angular rotation
    this.angle = Math.random() * Math.PI * 2;
    this.spin = Math.random() * 0.18 - 0.09;
  }

  update() {
    this.vx *= 0.97; // Horizontal drag
    this.vy *= 0.97; // Vertical drag
    this.vy += this.gravity; // Gravity pull
    
    this.x += this.vx;
    this.y += this.vy;
    
    this.alpha -= this.decay;
    this.angle += this.spin;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.fillStyle = this.color;
    
    // Premium star shape rendering
    ctx.beginPath();
    ctx.moveTo(0, -this.radius * 1.5);
    ctx.lineTo(this.radius * 0.4, -this.radius * 0.4);
    ctx.lineTo(this.radius * 1.5, 0);
    ctx.lineTo(this.radius * 0.4, this.radius * 0.4);
    ctx.lineTo(0, this.radius * 1.5);
    ctx.lineTo(-this.radius * 0.4, this.radius * 0.4);
    ctx.lineTo(-this.radius * 1.5, 0);
    ctx.lineTo(-this.radius * 0.4, -this.radius * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

class SpaceDust {
  constructor(canvasWidth, canvasHeight) {
    this.reset(canvasWidth, canvasHeight, true);
  }

  reset(w, h, startAnywhere = false) {
    this.x = Math.random() * w;
    this.y = startAnywhere ? Math.random() * h : h + 10;
    this.radius = Math.random() * 1.5 + 0.5;
    this.speed = Math.random() * 0.5 + 0.15;
    this.alpha = Math.random() * 0.4 + 0.1;
    this.w = w;
    this.h = h;
  }

  update() {
    this.y -= this.speed;
    if (this.y < -10) {
      this.reset(this.w, this.h, false);
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class EnergyRing {
  constructor(x, y, color, intensity = 1) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.radius = 10 + Math.random() * 20;
    this.thickness = 2 + Math.random() * 2.5;
    this.growth = 10 + Math.random() * 14 + intensity * 5;
    this.alpha = 0.95;
    this.fade = 0.014 + Math.random() * 0.01;
    this.blur = 10 + Math.random() * 8;
  }

  update() {
    this.radius += this.growth;
    this.alpha -= this.fade;
    this.thickness *= 0.992;
    this.blur *= 0.995;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.strokeStyle = this.color;
    ctx.lineWidth = Math.max(0.75, this.thickness);
    ctx.shadowColor = this.color;
    ctx.shadowBlur = this.blur;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

class LightShard {
  constructor(x, y, angle, color, intensity = 1) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.color = color;
    this.speed = 4 + Math.random() * 7 + intensity * 3;
    this.length = 30 + Math.random() * 35 + intensity * 8;
    this.thickness = 1 + Math.random() * 1.8;
    this.alpha = 0.95;
    this.fade = 0.018 + Math.random() * 0.01;
  }

  update() {
    const move = this.speed;
    this.x += Math.cos(this.angle) * move;
    this.y += Math.sin(this.angle) * move;
    this.speed *= 0.975;
    this.alpha -= this.fade;
    this.length *= 0.985;
  }

  draw(ctx) {
    const tailX = this.x - Math.cos(this.angle) * this.length;
    const tailY = this.y - Math.sin(this.angle) * this.length;

    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.strokeStyle = this.color;
    ctx.lineWidth = this.thickness;
    ctx.lineCap = 'round';
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(this.x, this.y);
    ctx.stroke();
    ctx.restore();
  }
}

class ScreenFlash {
  constructor(color, intensity = 1) {
    this.color = color;
    this.alpha = 0.24 + intensity * 0.1;
    this.fade = 0.024 + intensity * 0.003;
    this.radiusBoost = 0.8 + intensity * 0.12;
  }

  update() {
    this.alpha -= this.fade;
  }

  draw(ctx, width, height) {
    const fade = Math.max(0, this.alpha);
    if (fade <= 0) return;

    const gradient = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      Math.min(width, height) * 0.08,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * this.radiusBoost
    );
    gradient.addColorStop(0, this.color);
    gradient.addColorStop(0.35, this.color);
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}

export class GraphicsEngine {
  constructor() {
    this.canvas = document.getElementById('particle-canvas');
    this.ctx = this.canvas.getContext('2d');
    
    this.bgCanvas = document.getElementById('bg-canvas');
    this.gl = this.bgCanvas.getContext('webgl') || this.bgCanvas.getContext('experimental-webgl');
    
    this.particles = [];
    this.ambientDust = [];
    this.energyRings = [];
    this.lightShards = [];
    this.screenFlashes = [];
    
    // Theme palette mappings
    this.themeColors = {
      unicorn: ['#ff8df0', '#b08dff', '#8dffd0', '#ffd700', '#ffffff'],
      galaxy: ['#00f0ff', '#d500f9', '#2979ff', '#ffffff', '#8fa0cf'],
      cosmic: ['#ff5fb8', '#9b8cff', '#ffb347', '#ffffff', '#ffd6ef'],
      sunset: ['#ff7aa8', '#ffad66', '#ffd36e', '#ffffff', '#ffe0b5'],
      ember: ['#ff6b6b', '#ff9d4d', '#ffd166', '#ffffff', '#ffd9c2'],
      moonlight: ['#9cc6ff', '#d4a7ff', '#ffffff', '#e7f1ff', '#bcc7de']
    };
    
    this.currentTheme = 'unicorn';
    
    // Init WebGL Background Shader
    this.initWebGL();
    this.resizeCanvas();
    
    // Mouse interaction tracking
    this.interactiveEnabled = true;
    this.mouseX = 0;
    this.mouseY = 0;
    this.mouseActive = 0;
    this.targetMouseX = 0;
    this.targetMouseY = 0;
    this.targetMouseActive = 0;
    
    // Mouse velocity and wake tracking
    this.lastMouseX = 0;
    this.lastMouseY = 0;
    this.mouseDirX = 0;
    this.mouseDirY = 0;
    this.mouseSpeed = 0;
    this.effectIntensity = 1;
    
    // Listen for mouse and touch inputs for interactive nebula swirl
    window.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    window.addEventListener('touchmove', (e) => this.handleTouchMove(e));
    window.addEventListener('mouseleave', () => this.handleMouseLeave());
    
    // Spawn ambient dust particles (rendered on top of shader)
    const dustCount = 30;
    for (let i = 0; i < dustCount; i++) {
      this.ambientDust.push(new SpaceDust(this.canvas.width, this.canvas.height));
    }
    
    // Listen for resize
    window.addEventListener('resize', () => this.resizeCanvas());
  }

  handleMouseMove(e) {
    if (!this.interactiveEnabled) {
      this.targetMouseActive = 0;
      return;
    }
    this.targetMouseX = e.clientX;
    this.targetMouseY = window.innerHeight - e.clientY; // Invert Y for WebGL coords
    this.targetMouseActive = 1.0;
  }

  handleTouchMove(e) {
    if (!this.interactiveEnabled || e.touches.length === 0) {
      this.targetMouseActive = 0;
      return;
    }
    this.targetMouseX = e.touches[0].clientX;
    this.targetMouseY = window.innerHeight - e.touches[0].clientY;
    this.targetMouseActive = 1.0;
  }

  handleMouseLeave() {
    this.targetMouseActive = 0.0;
  }

  setInteractive(enabled) {
    this.interactiveEnabled = enabled;
    if (!enabled) {
      this.targetMouseActive = 0.0;
    }
  }

  initWebGL() {
    if (!this.gl) return;
    
    const gl = this.gl;
    
    const vsSource = `
      attribute vec2 a_position;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;
    
    const fsSource = `
      precision highp float;
      uniform vec2 u_resolution;
      uniform float u_time;
      uniform vec3 u_color1;
      uniform vec3 u_color2;
      uniform vec3 u_color3;
      uniform vec2 u_mouse;
      uniform float u_mouse_active;
      uniform vec2 u_mouse_dir;
      uniform float u_mouse_speed;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i + vec2(0.0,0.0)), hash(i + vec2(1.0,0.0)), u.x),
                   mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), u.x), u.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        vec2 shift = vec2(100.0);
        mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.50));
        for (int i = 0; i < 5; ++i) {
          v += a * noise(p);
          p = rot * p * 2.0 + shift;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / u_resolution.y;
        float t = u_time * 0.02;
        
        // Swirl space distortion if mouse is active
        if (u_mouse_active > 0.01) {
          vec2 m_p = (u_mouse - 0.5 * u_resolution.xy) / u_resolution.y;
          float dist = length(p - m_p);
          if (dist < 0.6) {
            float influence = (1.0 - smoothstep(0.0, 0.6, dist)) * u_mouse_active;
            
            // Drag the nebula gas along velocity direction
            vec2 push = u_mouse_dir * u_mouse_speed * influence * 1.5;
            
            // Swirl swirl wake scales directly with velocity speed
            float swirl = influence * u_mouse_speed * 12.0;
            float c = cos(swirl);
            float s = sin(swirl);
            vec2 dir = p - m_p;
            p = m_p + vec2(dir.x * c - dir.y * s, dir.x * s + dir.y * c) - push;
          }
        }
        
        // Domain warping for gas clouds details
        vec2 q = vec2(0.0);
        q.x = fbm(p + vec2(0.0, t));
        q.y = fbm(p + vec2(1.0, t));
        
        vec2 r = vec2(0.0);
        r.x = fbm(p + 1.0 * q + vec2(1.7, 9.2) + 0.15 * t);
        r.y = fbm(p + 1.0 * q + vec2(8.3, 2.8) + 0.126 * t);
        
        float f = fbm(p + r);
        
        vec3 gasColor = mix(u_color1, u_color2, clamp((f * f) * 4.0, 0.0, 1.0));
        gasColor = mix(gasColor, u_color3, clamp(length(q), 0.0, 1.0));
        
        vec3 finalColor = gasColor * (f * 1.6 + 0.15);
        
        // Twinkling realistic stars
        vec2 starUV = p * 18.0;
        float starNoise = hash(floor(starUV));
        if (starNoise > 0.988) {
          vec2 center = fract(starUV) - 0.5;
          float dist = length(center);
          float twinkle = sin(u_time * 2.5 + starNoise * 100.0) * 0.45 + 0.55;
          float starGlow = smoothstep(0.07, 0.0, dist) * twinkle * 0.85;
          finalColor += vec3(starGlow);
        }
        
        // Deep background stars
        vec2 starUV2 = p * 40.0;
        float starNoise2 = hash(floor(starUV2));
        if (starNoise2 > 0.995) {
          vec2 center = fract(starUV2) - 0.5;
          float dist = length(center);
          float starGlow = smoothstep(0.12, 0.0, dist) * 0.35;
          finalColor += vec3(starGlow);
        }
        
        // Vignette correction
        float vignette = smoothstep(1.6, 0.4, length(p));
        finalColor *= vignette;
        
        gl_FragColor = vec4(finalColor, 1.0);
      }
    `;
    
    const vs = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vs, vsSource);
    gl.compileShader(vs);
    
    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fs, fsSource);
    gl.compileShader(fs);
    
    this.shaderProgram = gl.createProgram();
    gl.attachShader(this.shaderProgram, vs);
    gl.attachShader(this.shaderProgram, fs);
    gl.linkProgram(this.shaderProgram);
    
    const vertices = new Float32Array([
      -1.0, -1.0,
       1.0, -1.0,
      -1.0,  1.0,
       1.0,  1.0,
    ]);
    
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    
    gl.useProgram(this.shaderProgram);
    
    const posAttr = gl.getAttribLocation(this.shaderProgram, 'a_position');
    gl.enableVertexAttribArray(posAttr);
    gl.vertexAttribPointer(posAttr, 2, gl.FLOAT, false, 0, 0);
    
    this.uResLoc = gl.getUniformLocation(this.shaderProgram, 'u_resolution');
    this.uTimeLoc = gl.getUniformLocation(this.shaderProgram, 'u_time');
    this.uCol1Loc = gl.getUniformLocation(this.shaderProgram, 'u_color1');
    this.uCol2Loc = gl.getUniformLocation(this.shaderProgram, 'u_color2');
    this.uCol3Loc = gl.getUniformLocation(this.shaderProgram, 'u_color3');
    this.uMouseLoc = gl.getUniformLocation(this.shaderProgram, 'u_mouse');
    this.uMouseActiveLoc = gl.getUniformLocation(this.shaderProgram, 'u_mouse_active');
    this.uMouseDirLoc = gl.getUniformLocation(this.shaderProgram, 'u_mouse_dir');
    this.uMouseSpeedLoc = gl.getUniformLocation(this.shaderProgram, 'u_mouse_speed');
    
    this.glStartTime = Date.now();
  }

  getThemeShaderColors(themeName) {
    const colors = {
      unicorn: {
        col1: [0.04, 0.015, 0.09],   // Deep cosmic violet-indigo
        col2: [0.98, 0.35, 0.75],   // Soft glowing magenta-pink
        col3: [0.45, 0.65, 1.0]     // Soft pastel blue
      },
      galaxy: {
        col1: [0.005, 0.005, 0.03], // Deepest dark space blue
        col2: [0.0, 0.60, 1.0],     // Vibrant cosmic blue
        col3: [0.70, 0.0, 0.90]     // Radiant purple-magenta
      },
      cosmic: {
        col1: [0.06, 0.02, 0.10],   // Deep plum background
        col2: [0.96, 0.35, 0.72],   // Hot pink nebula
        col3: [0.82, 0.58, 1.0]     // Soft violet glow
      },
      sunset: {
        col1: [0.12, 0.04, 0.08],   // Deep berry dusk
        col2: [1.0, 0.48, 0.65],    // Sunset rose
        col3: [1.0, 0.77, 0.42]     // Warm amber light
      },
      ember: {
        col1: [0.09, 0.02, 0.03],   // Charcoal red
        col2: [1.0, 0.39, 0.39],    // Ember red
        col3: [1.0, 0.66, 0.31]     // Molten orange
      },
      moonlight: {
        col1: [0.02, 0.05, 0.10],   // Deep midnight blue
        col2: [0.61, 0.77, 1.0],    // Pale sky blue
        col3: [0.83, 0.67, 1.0]     // Lavender moon glow
      }
    };
    return colors[themeName] || colors.unicorn;
  }

  resizeCanvas() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    
    this.canvas.width = w;
    this.canvas.height = h;
    
    this.bgCanvas.width = w;
    this.bgCanvas.height = h;
    
    if (this.gl) {
      this.gl.viewport(0, 0, w, h);
    }
    
    // Re-adjust ambient dust boundaries
    this.ambientDust.forEach(dust => {
      dust.w = w;
      dust.h = h;
    });
  }

  setTheme(themeName) {
    if (this.themeColors[themeName]) {
      this.currentTheme = themeName;
    }
  }

  spawnExplosion(options = {}) {
    const config = typeof options === 'number' ? { intensity: options } : options;
    const intensity = Math.max(0.5, config.intensity || 1);
    const startX = config.x ?? (this.canvas.width / 2);
    const startY = config.y ?? (this.canvas.height / 2);
    const colors = this.themeColors[this.currentTheme] || this.themeColors.unicorn;
    const flashColor = colors[Math.floor(Math.random() * Math.min(colors.length, 3))];
    
    const particleCount = Math.round(34 + intensity * 24);
    for (let i = 0; i < particleCount; i++) {
      const particle = new Particle(startX, startY, colors);
      particle.radius *= 0.85 + intensity * 0.22;
      particle.decay *= 0.95;
      this.particles.push(particle);
    }

    const ringCount = Math.max(1, Math.round(1 + intensity));
    for (let i = 0; i < ringCount; i++) {
      this.energyRings.push(new EnergyRing(startX, startY, flashColor, intensity));
    }

    const shardCount = Math.round(8 + intensity * 8);
    for (let i = 0; i < shardCount; i++) {
      const angle = (Math.PI * 2 * i) / shardCount + (Math.random() * 0.35 - 0.175);
      this.lightShards.push(new LightShard(startX, startY, angle, flashColor, intensity));
    }

    this.screenFlashes.push(new ScreenFlash(flashColor, intensity));
  }

  spawnClickBurst(intensity = 1, x = null, y = null) {
    const colors = this.themeColors[this.currentTheme] || this.themeColors.unicorn;
    const accent = colors[0];
    const burstX = x !== null ? x : this.canvas.width / 2;
    const burstY = y !== null ? y : this.canvas.height / 2;

    this.energyRings.push(new EnergyRing(burstX, burstY, accent, 0.55 + intensity * 0.25));
    this.lightShards.push(
      new LightShard(burstX, burstY, Math.random() * Math.PI * 2, accent, 0.45 + intensity * 0.15)
    );

    if (Math.random() > 0.2) {
      this.screenFlashes.push(new ScreenFlash(accent, 0.2 + intensity * 0.08));
    }
  }

  spawnProgressPulse() {
    const colors = this.themeColors[this.currentTheme] || this.themeColors.unicorn;
    const accent = colors[1] || colors[0];
    const x = this.canvas.width / 2;
    const y = this.canvas.height * 0.78;
    this.energyRings.push(new EnergyRing(x, y, accent, 0.45));
  }

  spawnFloatingText(text, isRebirth = false, x = null, y = null) {
    const container = document.getElementById('popups-container');
    if (!container) return;

    const popup = document.createElement('div');
    popup.className = `floating-popup ${isRebirth ? 'rebirth-tag' : ''}`;
    popup.textContent = text;
    
    const offsetLeft = (Math.random() * 80 - 40);
    const offsetTop = (Math.random() * 40 - 20);
    
    if (x !== null && y !== null) {
      popup.style.left = `${x + offsetLeft}px`;
      popup.style.top = `${y + offsetTop}px`;
    } else {
      popup.style.left = `calc(50% + ${offsetLeft}px)`;
      popup.style.top = `calc(50% + ${offsetTop}px)`;
    }
    
    container.appendChild(popup);
    
    setTimeout(() => {
      popup.remove();
    }, 850);
  }

  update() {
    // Smoothly LERP mouse coordinates to create a trailing follow effect
    const lerpFactor = 0.08;
    this.mouseX += (this.targetMouseX - this.mouseX) * lerpFactor;
    this.mouseY += (this.targetMouseY - this.mouseY) * lerpFactor;
    this.mouseActive += (this.targetMouseActive - this.mouseActive) * lerpFactor;

    // Calculate mouse speed and direction relative to screen size
    const dx = this.mouseX - this.lastMouseX;
    const dy = this.mouseY - this.lastMouseY;
    const speed = Math.sqrt(dx * dx + dy * dy);
    
    let dirX = 0;
    let dirY = 0;
    if (speed > 0.001) {
      dirX = dx / speed;
      dirY = dy / speed;
    }
    
    // Smoothly LERP the speed and direction uniforms to prevent jerky pops
    const velocityLerp = 0.12;
    const uvSpeed = speed / Math.max(100, this.bgCanvas.height);
    this.mouseSpeed += (Math.min(0.25, uvSpeed) - this.mouseSpeed) * velocityLerp;
    this.mouseDirX += (dirX - this.mouseDirX) * velocityLerp;
    this.mouseDirY += (dirY - this.mouseDirY) * velocityLerp;
    
    this.lastMouseX = this.mouseX;
    this.lastMouseY = this.mouseY;

    // 1. Render WebGL Background Shader
    if (this.gl && this.shaderProgram) {
      const gl = this.gl;
      gl.useProgram(this.shaderProgram);
      
      gl.uniform2f(this.uResLoc, this.bgCanvas.width, this.bgCanvas.height);
      
      const elapsed = (Date.now() - this.glStartTime) / 1000;
      gl.uniform1f(this.uTimeLoc, elapsed);
      
      const themeColors = this.getThemeShaderColors(this.currentTheme);
      gl.uniform3fv(this.uCol1Loc, new Float32Array(themeColors.col1));
      gl.uniform3fv(this.uCol2Loc, new Float32Array(themeColors.col2));
      gl.uniform3fv(this.uCol3Loc, new Float32Array(themeColors.col3));
      gl.uniform2f(this.uMouseLoc, this.mouseX, this.mouseY);
      gl.uniform1f(this.uMouseActiveLoc, this.mouseActive);
      gl.uniform2f(this.uMouseDirLoc, this.mouseDirX, this.mouseDirY);
      gl.uniform1f(this.uMouseSpeedLoc, this.mouseSpeed);
      
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    
    // 2. Clear 2D transparent overlay
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Draw slow-moving space dust
    this.ambientDust.forEach(dust => {
      dust.update();
      dust.draw(this.ctx);
    });

    // Draw physical explosion particles
    this.ctx.save();
    this.ctx.globalCompositeOperation = 'lighter';

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.update();
      p.draw(this.ctx);
      
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.energyRings.length - 1; i >= 0; i--) {
      const ring = this.energyRings[i];
      ring.update();
      ring.draw(this.ctx);
      if (ring.alpha <= 0) {
        this.energyRings.splice(i, 1);
      }
    }

    for (let i = this.lightShards.length - 1; i >= 0; i--) {
      const shard = this.lightShards[i];
      shard.update();
      shard.draw(this.ctx);
      if (shard.alpha <= 0) {
        this.lightShards.splice(i, 1);
      }
    }

    for (let i = this.screenFlashes.length - 1; i >= 0; i--) {
      const flash = this.screenFlashes[i];
      flash.update();
      flash.draw(this.ctx, this.canvas.width, this.canvas.height);
      if (flash.alpha <= 0) {
        this.screenFlashes.splice(i, 1);
      }
    }

    this.ctx.restore();
  }
}
