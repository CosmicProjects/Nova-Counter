/**
 * Nova Counter - Theme Management Controller
 * Handles smooth switching of body classes and coordinates dynamic css adjustments.
 */

export const AVAILABLE_THEMES = ['unicorn', 'galaxy', 'cosmic', 'sunset', 'ember', 'moonlight'];

/**
 * Applies a theme to the document body and updates corresponding selectors
 * @param {string} themeName Name of the theme
 */
export function applyTheme(themeName) {
  const normalizedTheme = AVAILABLE_THEMES.includes(themeName) ? themeName : 'unicorn';
  
  // 1. Swap body class with a smooth fade-in
  AVAILABLE_THEMES.forEach(t => {
    document.body.classList.remove(`theme-${t}`);
  });
  document.body.classList.add(`theme-${normalizedTheme}`);
  
  // 2. Synchronize active state styling in settings panel card grids
  const themeCards = document.querySelectorAll('.theme-card');
  themeCards.forEach(card => {
    const cardTheme = card.getAttribute('data-theme');
    if (cardTheme === normalizedTheme) {
      card.classList.add('active');
    } else {
      card.classList.remove('active');
    }
  });
  
  // 3. Return normalized name for state syncing
  return normalizedTheme;
}
