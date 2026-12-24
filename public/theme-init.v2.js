(() => {
  try {
    const allowedThemes = ["dark-modern","github-dark","dracula","ayu-dark","ayu-mirage","nord","night-owl"];
    const root = document.documentElement;
    const savedTheme = localStorage.getItem('theme');
    const configuredDefault = root.dataset.defaultTheme;
    let theme = "dark-modern";

    if (savedTheme && allowedThemes.includes(savedTheme)) {
      theme = savedTheme;
    } else if (configuredDefault && allowedThemes.includes(configuredDefault)) {
      theme = configuredDefault;
    }

    root.dataset.theme = theme;
  } catch {
    // Theme initialization is best-effort; CSS defaults remain usable.
  }
})();
