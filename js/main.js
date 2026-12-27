import { renderPictures } from './pictures.js';
import { getData, sendData } from './api.js';
import { openBigPicture, closeBigPicture } from './big-picture.js';
import { resetPhotoEditing, setPreviewImage } from './photo-editing.js';
import { getFilteredPhotos, debounce } from './filters.js';
import { isEscapeKey } from './keyboard.js';

const state = {
  filter: 'filter-default',
  photos: [],
};

const picturesContainer = document.querySelector('.pictures');
const filterContainer = document.querySelector('.img-filters');
const filterButtons = Array.from(document.querySelectorAll('.img-filters__button'));
const uploadForm = document.querySelector('.img-upload__form');
const uploadInput = document.querySelector('#upload-file');
const uploadOverlay = document.querySelector('.img-upload__overlay');
const uploadCancel = document.querySelector('#upload-cancel');
const hashtagsInput = document.querySelector('.text__hashtags');
const descriptionInput = document.querySelector('.text__description');

const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextClass: 'img-upload__error',
});

function setActiveFilter(buttonId) {
  filterButtons.forEach((button) => {
    button.classList.toggle('img-filters__button--active', button.id === buttonId);
  });
}

function closeUploadOverlay() {
  uploadOverlay.classList.add('hidden');
  document.body.classList.remove('modal-open');
  uploadForm.reset();
  resetPhotoEditing();
  pristine.reset();
}

function validateHashtags(value) {
  const rawValue = value.trim();

  if (!rawValue) {
    return true;
  }

  const tags = rawValue.split(/\s+/);

  if (tags.length > 5) {
    return false;
  }

  const normalizedTags = tags.map((tag) => tag.toLowerCase());
  const uniqueTags = new Set(normalizedTags);

  if (uniqueTags.size !== normalizedTags.length) {
    return false;
  }

  const isValid = normalizedTags.every((tag) => /^#[a-zа-яё0-9]+$/i.test(tag) && tag.length <= 21);

  return isValid;
}

function validateDescription(value) {
  const comment = value.trim();

  return comment.length <= 140;
}

function showMessage(type) {
  const template = document.querySelector(`#${type}`);
  const message = template.content.firstElementChild.cloneNode(true);

  document.body.append(message);

  const button = message.querySelector('button');

  const closeOnEscape = (event) => {
    if (isEscapeKey(event)) {
      document.removeEventListener('keydown', closeOnEscape);
      message.remove();
    }
  };

  const closeMessage = () => {
    document.removeEventListener('keydown', closeOnEscape);
    message.remove();
  };

  if (button) {
    button.addEventListener('click', closeMessage);
  }

  message.addEventListener('click', (event) => {
    if (event.target === message) {
      closeMessage();
    }
  });

  document.addEventListener('keydown', closeOnEscape);
}

const renderFilteredPictures = debounce(() => {
  renderPictures(getFilteredPhotos(state.photos, state.filter));
}, 500);

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    state.filter = button.id;
    setActiveFilter(button.id);
    renderFilteredPictures();
  });
});

picturesContainer.addEventListener('click', (event) => {
  const link = event.target.closest('.picture');

  if (!link) {
    return;
  }

  event.preventDefault();

  const photoId = Number(link.dataset.id);
  const photo = state.photos.find((item) => item.id === photoId);

  if (photo) {
    openBigPicture(photo);
  }
});

uploadInput.addEventListener('change', (event) => {
  const [file] = event.target.files;

  if (!file) {
    return;
  }

  if (!setPreviewImage(file)) {
    return;
  }

  uploadOverlay.classList.remove('hidden');
  document.body.classList.add('modal-open');
});

uploadCancel.addEventListener('click', closeUploadOverlay);

pristine.addValidator(hashtagsInput, validateHashtags,
  'Хэштег должен начинаться с #, содержать не более 20 символов и не повторяться. Не более 5 хэштегов.');
pristine.addValidator(descriptionInput, validateDescription,
  'Комментарий не должен быть длиннее 140 символов.');

uploadForm.addEventListener('submit', (event) => {
  event.preventDefault();

  if (!pristine.validate()) {
    return;
  }

  const submitButton = document.querySelector('.img-upload__submit');
  submitButton.disabled = true;
  submitButton.textContent = 'Отправляю...';

  sendData(new FormData(uploadForm))
    .then(() => {
      closeUploadOverlay();
      showMessage('success');
    })
    .catch(() => {
      showMessage('error');
    })
    .finally(() => {
      submitButton.disabled = false;
      submitButton.textContent = 'Опубликовать';
    });
});

uploadForm.addEventListener('reset', closeUploadOverlay);

document.addEventListener('keydown', (event) => {
  if (!isEscapeKey(event)) {
    return;
  }

  if (document.querySelector('.success, .error, .data-error')) {
    return;
  }

  if (document.activeElement === hashtagsInput || document.activeElement === descriptionInput) {
    return;
  }

  if (!uploadOverlay.classList.contains('hidden')) {
    closeUploadOverlay();
  }
});

setActiveFilter(state.filter);
closeBigPicture();
closeUploadOverlay();

getData()
  .then((photos) => {
    state.photos = photos;
    filterContainer.classList.remove('img-filters--inactive');
    renderPictures(getFilteredPhotos(state.photos, state.filter));
  })
  .catch(() => {
    showMessage('data-error');
  });
