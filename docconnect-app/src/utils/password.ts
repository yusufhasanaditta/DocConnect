/** Password policy shared by the create-password and reset-password screens. */
export const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (v: string) => v.length >= 8 },
  { label: 'One uppercase letter', test: (v: string) => /[A-Z]/.test(v) },
  { label: 'One number or symbol', test: (v: string) => /[\d\W_]/.test(v) },
];

export const meetsPasswordRules = (value: string) =>
  PASSWORD_RULES.every(({ test }) => test(value));
