const RANDOM_PHOTO_COUNT = 10;
const FILTER_DEFAULT = 'filter-default';
const FILTER_RANDOM = 'filter-random';
const FILTER_DISCUSSED = 'filter-discussed';

const shuffle = (items) => {
  const nextItems = [...items];

  for (let index = nextItems.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [nextItems[index], nextItems[swapIndex]] = [nextItems[swapIndex], nextItems[index]];
  }

  return nextItems;
};

const debounce = (callback, delay) => {
  let timeoutId;

  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => callback(...args), delay);
  };
};

const getFilteredPhotos = (photos, filter) => {
  switch (filter) {
    case FILTER_RANDOM:
      return shuffle(photos).slice(0, RANDOM_PHOTO_COUNT);
    case FILTER_DISCUSSED:
      return [...photos].sort((firstPhoto, secondPhoto) => secondPhoto.comments.length - firstPhoto.comments.length);
    case FILTER_DEFAULT:
    default:
      return [...photos];
  }
};

export { getFilteredPhotos, debounce };
