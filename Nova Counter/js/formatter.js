/**
 * Nova Counter - Formatting & Dynamic Text Resizer Module
 * Handles large number abbreviation/comma layouts and canvas/DOM sizing calculations.
 */

// Suffixes for short number formatting (1K, 1M, 1B, 1T, etc.)
const SUFFIXES = [
  '', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 
  'UDc', 'DDc', 'TDc', 'QaDc', 'QiDc', 'SxDc', 'SpDc', 'OcDc', 'NoDc', 'Vg'
];

/**
 * Format a number dynamically based on abbreviation configurations
 * @param {number} num The number to format
 * @param {boolean} useAbbreviation True for short suffixes, false for standard commas
 * @returns {string} Fully formatted readable text string
 */
export function formatNumber(num, useAbbreviation = true) {
  if (num === null || num === undefined) return '0';
  
  // Convert extremely large integers or floats safely
  const val = Math.floor(num);
  
  if (val < 1000) {
    return val.toString();
  }

  if (!useAbbreviation) {
    // Standard full comma formatting (e.g. 1,000,000)
    try {
      return val.toLocaleString('en-US');
    } catch (e) {
      // Fallback in case of environment anomalies
      return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
  }

  // Short suffix formatting (e.g. 1.3M)
  const tier = Math.floor(Math.log10(val) / 3);
  
  if (tier < SUFFIXES.length) {
    const suffix = SUFFIXES[tier];
    const scale = Math.pow(10, tier * 3);
    const scaled = val / scale;
    
    // Format to 1 decimal place, but strip trailing zeroes for clean look (e.g., 1.5M instead of 1.0M)
    const formatted = scaled.toFixed(1).replace(/\.0$/, '');
    return formatted + suffix;
  }
  
  // Fallback to Scientific Notation for insanely astronomical numbers
  return val.toExponential(2).replace('e+', 'e');
}

/**
 * Automatically calculates and fits font-size inside a designated container box 
 * to prevent horizontal clipping or screen wrapping.
 * @param {HTMLElement} element The text node to scale
 * @param {HTMLElement} container The boundary container element
 */
export function autoResizeText(element, container) {
  if (!element || !container) return;
  
  // 1. First reset the font-size so we can measure native bounds
  element.style.fontSize = '';
  
  const containerWidth = container.clientWidth;
  const targetPadding = 48; // Left/Right cushion padding in pixels
  const maxAllowedWidth = Math.max(100, containerWidth - targetPadding);
  
  let elementWidth = element.scrollWidth;
  if (elementWidth === 0 || containerWidth === 0) return;
  
  // Get active base size from stylesheet
  const computedStyle = window.getComputedStyle(element);
  const baseFontSize = parseFloat(computedStyle.fontSize) || 120;
  
  // 2. If elements overflow, scale font-size down proportionally
  if (elementWidth > maxAllowedWidth) {
    const scaleFactor = maxAllowedWidth / elementWidth;
    
    // Establish safety floor of 22px to keep it readable on small screens
    const fittedSize = Math.max(22, baseFontSize * scaleFactor);
    element.style.fontSize = `${fittedSize}px`;
  }
}
