import { TITLE_MAX_LENGTH, todoTitleSchema } from 'pages/todo/validate';

describe('todoTitleSchema', () => {
  it('trims the title', async () => {
    await expect(todoTitleSchema.validate({ title: '  Buy milk ' })).resolves.toEqual({ title: 'Buy milk' });
  });

  it.each(['', '   ', '\n\t'])('rejects blank title %j', async (title) => {
    await expect(todoTitleSchema.validate({ title })).rejects.toThrow('Enter a title');
  });

  it('rejects titles that are too long', async () => {
    await expect(todoTitleSchema.validate({ title: 'x'.repeat(TITLE_MAX_LENGTH + 1) })).rejects.toThrow(/under/);
  });
});
