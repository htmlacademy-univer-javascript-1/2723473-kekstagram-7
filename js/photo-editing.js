const SCALE_STEP = 25;
const SCALE_MIN = 25;
const SCALE_MAX = 100;

const previewImage = document.querySelector('.img-upload__preview img');
const scaleValue = document.querySelector('.scale__control--value');
const scaleDecrease = document.querySelector('.scale__control--smaller');
const scaleIncrease = document.querySelector('.scale__control--bigger');
const effectLevel = document.querySelector('.effect-level');
const effectValue = document.querySelector('.effect-level__value');
const effectSlider = document.querySelector('.effect-level__slider');

const effectSettings = {
  none: { min: 0, max: 100, step: 1, filter: 'none', unit: '' },
  chrome: { min: 0, max: 1, step: 0.1, filter: 'grayscale', unit: '' },
  sepia: { min: 0, max: 1, step: 0.1, filter: 'sepia', unit: '' },
  marvin: { min: 0, max: 100, step: 1, filter: 'invert', unit: '%' },
  phobos: { min: 0, max: 3, step: 0.1, filter: 'blur', unit: 'px' },
  heat: { min: 1, max: 3, step: 0.1, filter: 'brightness', unit: '' },
};

let selectedEffect = 'none';
let previewUrl = null;

const imageTypes = ['image/jpeg', 'image/png', 'image/gif'];

const setPreviewImage = (file) => {
  if (!imageTypes.includes(file.type)) {
    return false;
  }

  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
  }

  previewUrl = URL.createObjectURL(file);
  previewImage.src = previewUrl;

  document.querySelectorAll('.effects__preview').forEach((preview) => {
    preview.style.backgroundImage = `url("${previewUrl}")`;
  });

  return true;
};

const applyEffect = () => {
  if (selectedEffect === 'none') {
    previewImage.style.filter = 'none';
    return;
  }

  const settings = effectSettings[selectedEffect];
  const value = Number(effectValue.value);
  previewImage.style.filter = `${settings.filter}(${value}${settings.unit})`;
};

const updateEffectSlider = (effectName) => {
  selectedEffect = effectName;
  const settings = effectSettings[effectName];

  effectSlider.noUiSlider.updateOptions({
    range: { min: settings.min, max: settings.max },
    start: settings.max,
    step: settings.step,
  });

  effectLevel.classList.toggle('hidden', effectName === 'none');
};

noUiSlider.create(effectSlider, {
  range: { min: 0, max: 100 },
  start: 100,
  step: 1,
  connect: 'lower',
  format: {
    to: (value) => String(value),
    from: (value) => Number(value),
  },
});

effectSlider.noUiSlider.on('update', (values) => {
  effectValue.value = values[0];
  applyEffect();
});

const updateScale = (nextScale) => {
  const value = Math.min(SCALE_MAX, Math.max(SCALE_MIN, nextScale));
  previewImage.style.transform = `scale(${value / 100})`;
  scaleValue.value = `${value}%`;
};

scaleDecrease.addEventListener('click', () => {
  updateScale(Number.parseInt(scaleValue.value, 10) - SCALE_STEP);
});

scaleIncrease.addEventListener('click', () => {
  updateScale(Number.parseInt(scaleValue.value, 10) + SCALE_STEP);
});

document.querySelectorAll('.effects__radio').forEach((radio) => {
  radio.addEventListener('change', (event) => updateEffectSlider(event.target.value));
});

const resetPhotoEditing = () => {
  updateScale(SCALE_MAX);
  previewImage.style.filter = 'none';
  selectedEffect = 'none';
  effectLevel.classList.add('hidden');
  updateEffectSlider('none');

  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  }

  previewImage.src = 'img/upload-default-image.jpg';
  document.querySelectorAll('.effects__preview').forEach((preview) => {
    preview.style.backgroundImage = '';
  });
};

export { resetPhotoEditing, setPreviewImage };
