const renderPictures = (photos) => {
  const pictureTemplate = document.querySelector('#picture').content;
  const picturesContainer = document.querySelector('.pictures');
  const pictureFragment = document.createDocumentFragment();

  picturesContainer.querySelectorAll('.picture').forEach((picture) => picture.remove());

  photos.forEach((photo) => {
    const pictureElement = pictureTemplate.querySelector('.picture').cloneNode(true);
    const image = pictureElement.querySelector('.picture__img');

    pictureElement.dataset.id = String(photo.id);
    image.src = photo.url;
    image.alt = photo.description;
    pictureElement.querySelector('.picture__comments').textContent = String(photo.comments.length);
    pictureElement.querySelector('.picture__likes').textContent = String(photo.likes);

    pictureFragment.append(pictureElement);
  });

  picturesContainer.append(pictureFragment);
};

export { renderPictures };
