import { request, USE_MOCKS } from './client';
import { mock } from '../mocks/db';
export const login = (username, password) =>
  USE_MOCKS ? mock.login(username, password) : request('/api/auth/login', { method: 'POST', body: { username, password } });

export const signup = (username, password) =>
  USE_MOCKS ? Promise.resolve({ message: 'Demo accounts cannot be created.' }) :
    request('/api/auth/signup', { method: 'POST', body: { username, password } });
