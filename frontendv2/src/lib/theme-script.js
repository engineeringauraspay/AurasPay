// Prevent FOUC (Flash of Unstyled Content) by setting theme immediately
(function () {
  function getThemePreference() {
    if (typeof localStorage !== 'undefined' && localStorage.getItem('theme')) {
      return localStorage.getItem('theme');
    }
    return 'dark';
  }

  const themePreference = getThemePreference();

  if (themePreference === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
})();
