import axios, { AxiosRequestConfig } from 'axios';
import { getIdToken } from 'firebase/auth';
import { auth } from '../firebase';

const axiosInstance = axios.create();

const getToken = async (): Promise<string> => {
    const currentUser = auth.currentUser;
    if (!currentUser)
        throw new Error('No user currently logged in!');
    return await getIdToken(currentUser, false);
};

const authorisedRequest = async (config: AxiosRequestConfig) => {
  const token = await getToken();
  if (token) {
    config.headers ||= {};
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return axiosInstance(config);
};

export default authorisedRequest;