import axios from 'axios';

const API = axios.create({
  // baseURL: 'http://192.168.10.161/',
  baseURL: 'http://localhost:8000/',
  // withCredentials: true,
  // withXSRFToken: true,
  // xsrfCookieName: 'csrftoken',
  // xsrfHeaderName: 'X-CSRFToken',
})
// API.defaults.headers.common['Authorization'] = `Bearer 713317dd-f56c-4a7e-adc5-5210f5f2c97c`
API.defaults.headers.common['Authorization'] = `Bearer f10b8685-b64e-4ecb-bf71-ea2c6041eea7`

export default API
