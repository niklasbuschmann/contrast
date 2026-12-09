const toggle_svg = `<svg viewBox="0 0 24 24" style="width: 1.25rem; height: 1.25rem; stroke: currentColor; stroke-width: 1.85; fill: none" aria-hidden="true">
  <g style="stroke:light-dark(currentColor, transparent)"><path d="M20.8 14.1A9 9 0 0 1 9.9 3.2a9 9 0 1 0 10.9 10.9Z"/></g>
  <g style="stroke:light-dark(transparent, currentColor)"><circle cx="12" cy="12" r="4.3"/><path d="M12 1.5V4m0 16v2.5M1.5 12H4m16 0h2.5M4.6 4.6l1.8 1.8m11.2 11.2 1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/></g>
</svg>`;

document.addEventListener('DOMContentLoaded', () => {
  document.querySelector('meta[name=color-scheme]').content = localStorage.getItem('theme') || 'light dark';
  document.querySelectorAll('a[href="javascript:toggle()"]').forEach(element => element.innerHTML = toggle_svg);
});

window.toggle = () => {
  const meta = document.querySelector('meta[name=color-scheme]');
  const light = meta.getAttribute('content') == 'light dark' ? matchMedia('(prefers-color-scheme: light)').matches : meta.getAttribute('content') == 'light';
  localStorage.setItem('theme', light ? 'dark' : 'light');
  meta.content = light ? 'dark' : 'light';
};
