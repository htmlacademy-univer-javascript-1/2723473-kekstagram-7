const BASE_URL = 'https://32.javascript.htmlacademy.pro/kekstagram';

const getData = () => fetch(`${BASE_URL}/data`)
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Failed to load photos: ${response.status}`);
    }

    return response.json();
  });

const sendData = (body) => fetch(`${BASE_URL}/`, {
  method: 'POST',
  body,
})
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Failed to send form: ${response.status}`);
    }

    return response;
  });

export { getData, sendData };
