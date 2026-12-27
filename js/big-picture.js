import { isEscapeKey } from './keyboard.js';

const COMMENTS_PER_STEP = 5;

const bigPicture = document.querySelector('.big-picture');
const closeBigPictureButton = document.querySelector('#picture-cancel');
const bigPictureImage = document.querySelector('.big-picture__img img');
const bigPictureLikes = document.querySelector('.likes-count');
const bigPictureCaption = document.querySelector('.social__caption');
const commentsList = document.querySelector('.social__comments');
const commentsShownCount = document.querySelector('.social__comment-shown-count');
const commentsTotalCount = document.querySelector('.social__comment-total-count');
const commentsLoader = document.querySelector('.social__comments-loader');
const commentInput = document.querySelector('.social__footer-text');
const commentSubmitButton = document.querySelector('.social__footer-btn');

let currentPhoto = null;
let commentsVisible = 0;

const renderCommentList = () => {
  if (!currentPhoto) {
    return;
  }

  const visibleComments = Math.min(commentsVisible, currentPhoto.comments.length);
  commentsList.replaceChildren();

  currentPhoto.comments.slice(0, visibleComments).forEach((comment) => {
    const item = document.createElement('li');
    const avatar = document.createElement('img');
    const text = document.createElement('p');

    item.className = 'social__comment';
    avatar.className = 'social__picture';
    avatar.src = comment.avatar;
    avatar.alt = comment.name;
    avatar.width = 35;
    avatar.height = 35;
    text.className = 'social__text';
    text.textContent = comment.message;

    item.append(avatar, text);
    commentsList.append(item);
  });

  commentsShownCount.textContent = String(visibleComments);
  commentsTotalCount.textContent = String(currentPhoto.comments.length);
  document.querySelector('.social__comment-count').classList.toggle('hidden', currentPhoto.comments.length === 0);
  commentsLoader.hidden = currentPhoto.comments.length === 0 || visibleComments >= currentPhoto.comments.length;
};

const openBigPicture = (photo) => {
  currentPhoto = photo;
  commentsVisible = Math.min(COMMENTS_PER_STEP, photo.comments.length);

  bigPicture.classList.remove('hidden');
  document.body.classList.add('modal-open');
  bigPictureImage.src = photo.url;
  bigPictureImage.alt = photo.description;
  bigPictureLikes.textContent = String(photo.likes);
  bigPictureCaption.textContent = photo.description;

  renderCommentList();
};

const closeBigPicture = () => {
  bigPicture.classList.add('hidden');
  document.body.classList.remove('modal-open');
  currentPhoto = null;
  commentsVisible = 0;
};

const addComment = () => {
  const message = commentInput.value.trim();

  if (!message || !currentPhoto) {
    return;
  }

  currentPhoto.comments.push({
    avatar: 'img/avatar-6.svg',
    name: 'Вы',
    message,
  });

  commentInput.value = '';
  commentsVisible = Math.min(commentsVisible + 1, currentPhoto.comments.length);
  renderCommentList();
};

closeBigPictureButton.addEventListener('click', closeBigPicture);
commentsLoader.addEventListener('click', () => {
  if (!currentPhoto) {
    return;
  }

  commentsVisible = Math.min(commentsVisible + COMMENTS_PER_STEP, currentPhoto.comments.length);
  renderCommentList();
});
commentSubmitButton.addEventListener('click', addComment);

document.addEventListener('keydown', (event) => {
  if (isEscapeKey(event) && !bigPicture.classList.contains('hidden')) {
    closeBigPicture();
  }
});

export { openBigPicture, closeBigPicture };
