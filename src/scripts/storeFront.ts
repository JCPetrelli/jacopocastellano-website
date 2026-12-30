// Store front: the clips stay on their still picture for visitors who prefer reduced motion.
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll<HTMLVideoElement>('.st-door video, .st-feature video').forEach((v) => { v.removeAttribute('autoplay'); v.pause(); });
}
