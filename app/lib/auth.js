const tokenKey = 'event-platform-token';
const roleKey = 'event-platform-role';

function getAuthToken() {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.localStorage.getItem(tokenKey);
}

function saveAuthToken(token) {
  window.localStorage.setItem(tokenKey, token);
}

function getAuthRole() {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.localStorage.getItem(roleKey);
}

function saveAuthRole(role) {
  window.localStorage.setItem(roleKey, role);
}

function clearAuthToken() {
  window.localStorage.removeItem(tokenKey);
  window.localStorage.removeItem(roleKey);
}

export {
  getAuthToken,
  getAuthRole,
  saveAuthToken,
  saveAuthRole,
  clearAuthToken,
};
