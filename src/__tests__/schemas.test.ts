import { loginSchema, registerSchema } from '../features/auth/schemas';
import { validateNote } from '../features/notes/noteValidation';

const validRegistration = {
  firstName: 'Isuru',
  lastName: 'Perera',
  email: 'isuru@example.com',
  username: 'isuru_p',
  password: 'secret123',
  confirmPassword: 'secret123',
};

describe('loginSchema', () => {
  it('accepts valid credentials and trims the username', () => {
    const result = loginSchema.safeParse({ username: '  emilys ', password: 'emilyspass' });
    expect(result.success).toBe(true);
    expect(result.data?.username).toBe('emilys');
  });

  it('rejects an empty username and a short password with clear messages', () => {
    const result = loginSchema.safeParse({ username: '', password: '123' });
    expect(result.success).toBe(false);
    const messages = result.error?.issues.map((i) => i.message);
    expect(messages).toContain('Username must be at least 3 characters');
    expect(messages).toContain('Password must be at least 6 characters');
  });

  it('rejects usernames with unsafe characters', () => {
    expect(loginSchema.safeParse({ username: 'bob<script>', password: 'secret1' }).success).toBe(false);
  });
});

describe('registerSchema', () => {
  it('accepts a valid registration', () => {
    expect(registerSchema.safeParse(validRegistration).success).toBe(true);
  });

  it('flags mismatched passwords on the confirm field', () => {
    const result = registerSchema.safeParse({ ...validRegistration, confirmPassword: 'other1234' });
    expect(result.success).toBe(false);
    const issue = result.error?.issues.find((i) => i.path[0] === 'confirmPassword');
    expect(issue?.message).toBe('Passwords do not match');
  });

  it('requires a number in the password and a valid email', () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      email: 'not-an-email',
      password: 'onlyletters',
      confirmPassword: 'onlyletters',
    });
    const messages = result.error?.issues.map((i) => i.message);
    expect(messages).toEqual(
      expect.arrayContaining(['Enter a valid email address', 'Password must include a number']),
    );
  });
});

describe('validateNote', () => {
  it('requires text or a photo', () => {
    expect(validateNote({ text: '   ', hasPhoto: false })).toEqual({
      ok: false,
      error: 'Write a short note or attach a photo.',
    });
    expect(validateNote({ text: '', hasPhoto: true })).toEqual({ ok: true, text: '' });
  });

  it('trims text, strips control characters and enforces the length limit', () => {
    expect(validateNote({ text: '  Great\u0007 match ', hasPhoto: false })).toEqual({ ok: true, text: 'Great match' });
    expect(validateNote({ text: 'a'.repeat(281), hasPhoto: false }).ok).toBe(false);
  });
});
