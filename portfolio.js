'use strict';

const themeButton = document.querySelector('[data-theme-toggle]');
const root = document.documentElement;
themeButton.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
themeButton.addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark';
  root.dataset.theme = dark ? 'dark' : 'light';
  themeButton.setAttribute('aria-pressed', String(dark));
  try { localStorage.setItem('ygp-offline-theme', root.dataset.theme); } catch {}
});

const imagePreview = document.querySelector('#image-preview');
if (typeof imagePreview.showModal === 'function') {
  const previewImage = imagePreview.querySelector('img');
  let previewTrigger;
  let previewScrollY;

  document.querySelectorAll('[data-image-preview]').forEach((link) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      previewTrigger = link;
      previewScrollY = window.scrollY;
      previewImage.alt = link.closest('figure').querySelector('img').alt;
      previewImage.src = link.href;
      imagePreview.showModal();
    });
  });

  imagePreview.addEventListener('click', (event) => {
    if (event.target === imagePreview) imagePreview.close();
  });
  imagePreview.addEventListener('close', () => {
    if (imagePreview.open) return;
    previewImage.removeAttribute('src');
    previewTrigger?.focus({preventScroll: true});
    window.scrollTo({top: previewScrollY, behavior: 'instant'});
  });
}

const galleries = {
  tianmu: [
    ['01《天幕》文字天劫新', '天劫', 640, 272], ['02《天幕》文字天命新', '天命', 640, 272], ['03《天幕》文字涅槃新', '涅槃', 640, 272],
  ],
  product: [
    ['初始状态@1x_4', '初始状态', 640, 400], ['画布&超级对话框', '画布与超级对话框', 640, 400],
    ['抠像演示', '抠像', 640, 504], ['局部演示', '局部编辑', 640, 504], ['高清演示_1', '高清', 640, 504],
    ['阔图演示_3', '阔图', 640, 504], ['合并演示', '合并', 640, 504], ['融图演示', '融图', 640, 504],
  ],
  membership: [
    ['横版', '横版动效', 640, 392], ['横屏_1', '横屏动效', 640, 392], ['底图_1', '背景动效', 640, 360], ['抽卡横版@1x', '抽卡动效', 640, 360],
  ],
  event: [
    ['裸眼终版', '裸眼 3D', 640, 830], ['B电梯屏正_2', '电梯屏', 586, 1080], ['连廊输出 2_1', '连廊屏', 640, 18],
  ],
};

document.querySelectorAll('[data-motion-gallery]').forEach((gallery) => {
  for (const [basename, label, width, height] of galleries[gallery.dataset.motionGallery]) {
    const file = `assets/${encodeURIComponent(basename)}`;
    const figure = document.createElement('figure');
    figure.className = 'media-card';
    const button = document.createElement('button');
    button.className = 'motion-toggle';
    button.type = 'button';
    button.setAttribute('aria-label', `${label}动图`);
    button.setAttribute('aria-pressed', 'false');
    const image = new Image();
    image.className = 'media';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.alt = label;
    image.width = width;
    image.height = height;
    image.src = `${file}.jpg`;
    image.dataset.motion = `${file}.gif`;
    const action = document.createElement('span');
    action.className = 'motion-label';
    action.setAttribute('aria-hidden', 'true');
    action.textContent = '播放动图';
    const caption = document.createElement('figcaption');
    caption.textContent = label;
    button.append(image, action);
    figure.append(button, caption);
    gallery.append(figure);
  }
});

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motionButtons = document.querySelectorAll('.motion-toggle');
const visibleMotion = new Set();
const pausedMotion = new Set();

function setMotion(button, playing) {
  if (button.hasAttribute('data-playing') === playing) return;
  const image = button.querySelector('[data-motion]');
  if (playing) image.loading = 'eager';
  image.src = playing ? image.dataset.motion : image.dataset.still;
  button.toggleAttribute('data-playing', playing);
  button.setAttribute('aria-pressed', String(playing));
  button.querySelector('.motion-label').textContent = playing ? '停止动图' : '播放动图';
}

const motionObserver = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
  for (const {target, isIntersecting} of entries) {
    if (isIntersecting) {
      visibleMotion.add(target);
      if (!reduceMotion.matches && !pausedMotion.has(target)) setMotion(target, true);
    } else {
      visibleMotion.delete(target);
      setMotion(target, false);
    }
  }
}) : null;

motionButtons.forEach((button) => {
  const image = button.querySelector('[data-motion]');
  image.dataset.still = image.getAttribute('src');
  button.addEventListener('click', () => {
    const wasPlaying = button.hasAttribute('data-playing');
    if (wasPlaying) pausedMotion.add(button);
    else pausedMotion.delete(button);
    setMotion(button, !wasPlaying);
  });
  motionObserver?.observe(button);
});

reduceMotion.addEventListener('change', () => {
  visibleMotion.forEach(button => setMotion(button, !reduceMotion.matches && !pausedMotion.has(button)));
});

document.addEventListener('contextmenu', (event) => {
  if (event.target instanceof HTMLVideoElement) event.preventDefault();
});

document.addEventListener('play', ({target}) => {
  if (!(target instanceof HTMLVideoElement)) return;
  document.querySelectorAll('video').forEach(video => { if (video !== target && !video.paused) video.pause(); });
}, true);
if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    }
  }, {threshold: 0.08});
  document.querySelectorAll('[data-reveal]').forEach(node => observer.observe(node));
}
