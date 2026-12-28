export type AuthMode = 'sign-up' | 'sign-in';

export type AuthForm = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export const MIN_PASSWORD_LENGTH = 8;

/**
 * Returns the first problem with the form, or null when it can be submitted.
 * Passwords are checked exactly as typed: spaces may be part of a password.
 */
export function validateAuthForm(mode: AuthMode, form: AuthForm): string | null {
  const isSignUp = mode === 'sign-up';

  if (isSignUp && !form.fullName.trim()) return 'Enter your full name.';
  if (!form.email.trim()) return 'Enter your email address.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    return 'Enter a valid email address, like name@college.edu.';
  }
  if (!form.password) return 'Enter your password.';

  if (isSignUp) {
    if (form.password.length < MIN_PASSWORD_LENGTH) {
      return `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`;
    }
    if (form.password !== form.confirmPassword) return 'The two passwords do not match.';
  }

  return null;
}
