export const setAuth = (token, user) => {
  localStorage.setItem('iris_token', token);
  localStorage.setItem('iris_user', JSON.stringify(user));
};

export const getAuth = () => {
  const token = localStorage.getItem('iris_token');
  const userStr = localStorage.getItem('iris_user');
  const user = userStr ? JSON.parse(userStr) : null;
  return { token, user };
};

export const clearAuth = () => {
  localStorage.removeItem('iris_token');
  localStorage.removeItem('iris_user');
};

export const isAuthenticated = () => {
  const token = localStorage.getItem('iris_token');
  return !!token;
};

export const getUserRole = () => {
  const { user } = getAuth();
  return user?.role || null;
};