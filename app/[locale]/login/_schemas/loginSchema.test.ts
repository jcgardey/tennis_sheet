import { describe, expect, it } from 'vitest';
import { loginSchema } from './loginSchema';

const messagesFor = (input: unknown) => {
  const result = loginSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
};

describe('loginSchema', () => {
  it('accepts a valid email and password, trimming the email', () => {
    expect(
      loginSchema.parse({ email: ' admin@example.com ', password: 'secret' }),
    ).toEqual({ email: 'admin@example.com', password: 'secret' });
  });

  it('requires both fields', () => {
    expect(messagesFor({ email: '', password: '' })).toEqual([
      'emailRequired',
      'passwordRequired',
    ]);
  });

  it('rejects an invalid email', () => {
    expect(messagesFor({ email: 'admin', password: 'secret' })).toEqual([
      'emailInvalid',
    ]);
  });
});
