import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

export const fetchMediaInfo = async (url) => {
  const res = await axios.post(`${BASE_URL}/info`, { url });
  return res.data;
};

export const getDownloadURL = (url, format) => {
  return `${BASE_URL}/download?url=${encodeURIComponent(url)}&format=${format}`;
};