export function getItem(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function setItem(key, value) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export const ONBOARDED_KEY = "todo.onboarded";

export function isOnboarded() {
  return getItem(ONBOARDED_KEY) === "1";
}

export function markOnboarded() {
  return setItem(ONBOARDED_KEY, "1");
}
