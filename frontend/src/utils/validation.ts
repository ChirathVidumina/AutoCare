/**
 * Validation utility functions for AutoCare application.
 * Centralizes form validation rules and patterns.
 */

/**
 * Validates whether an email string is structurally valid.
 */
export function isValidEmail(email: string): boolean {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Checks if a password satisfies the minimum length requirement.
 */
export function hasMinLength(password: string, min = 8): boolean {
  return (password ?? "").length >= min;
}

/**
 * Checks if a password contains at least one digit or special symbol.
 */
export function hasSymbolOrNumber(password: string): boolean {
  return /[\d!@#$%^&*(),.?":{}|<>]/.test(password ?? "");
}

/**
 * Checks if the password contains the username/email local part.
 */
export function noEmailMatch(password: string, email: string): boolean {
  if (!email || !password) return true;
  const username = email.split("@")[0];
  if (!username) return true;
  return !password.toLowerCase().includes(username.toLowerCase());
}
