export function initProgressBar() {
  document.querySelectorAll('.progress-fill').forEach((bar) => {
    const raw = String(bar.dataset.progress ?? '').replace(',', '.');
    const value = Number(raw);
    if (!Number.isFinite(value)) return;
    bar.style.width = `${Math.max(0, Math.min(100, value))}%`;
  });
}

export function initProgressRings() {
  document.querySelectorAll('.progress-ring__value').forEach((ring) => {
    const progress = Math.max(0, Math.min(100, Number(ring.dataset.progress) || 0));
    const radius = Number(ring.dataset.radius) || 50;
    const circumference = 2 * Math.PI * radius;
    ring.style.strokeDasharray = `${circumference}`;
    ring.style.strokeDashoffset = `${circumference - (progress / 100) * circumference}`;
  });
}