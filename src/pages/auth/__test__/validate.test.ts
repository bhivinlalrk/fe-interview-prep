import { loginSchema } from 'pages/auth/validate';

describe('loginSchema', () => {
  it('trims the username and accepts valid credentials', async () => {
    await expect(loginSchema.validate({ username: '  admin ', password: 'admin123' }))
      .resolves.toEqual({ username: 'admin', password: 'admin123' });
  });

  it.each([
    [{ username: '   ', password: 'admin123' }, 'Username is required'],
    [{ username: 'admin', password: '' }, 'Password is required'],
    [{ username: 'admin', password: '123' }, 'Password must be at least 6 characters']
  ])('rejects %j', async (values, message) => {
    await expect(loginSchema.validate(values)).rejects.toThrow(message);
  });
});
