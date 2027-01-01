const themeStorageKey = 'permanent-qr-theme';
let savedTheme = null;

try {
  savedTheme = localStorage.getItem(themeStorageKey);
} catch (error) {
  console.warn('Could not read the saved theme preference.', error);
}

const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
const initialTheme = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : systemTheme;
document.documentElement.dataset.theme = initialTheme;
