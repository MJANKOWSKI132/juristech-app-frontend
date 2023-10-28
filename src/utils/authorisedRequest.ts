import axios, { AxiosRequestConfig } from 'axios';
import getToken from './getToken';

const axiosInstance = axios.create();

const authorisedRequest = async (config: AxiosRequestConfig) => {
  const token = await getToken();
  if (token) {
    config.headers ||= {};
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return axiosInstance(config);
};

export default authorisedRequest;