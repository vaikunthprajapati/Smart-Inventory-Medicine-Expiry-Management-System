import { request, USE_MOCKS } from './client';
import { mock } from '../mocks/db';
// ASSUMPTION: POST /api/auth/login {username,password} -> { token }
export const login = (username, password) =>
  USE_MOCKS ? mock.login(username, password) : request('/api/auth/login', { method: 'POST', body: { username, password } });
