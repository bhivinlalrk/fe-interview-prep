import * as yup from 'yup';
import { guardFor } from 'common/schema';
import { isTodoList } from 'pages/todo/guards';

describe('guardFor', () => {
  const isPoint = guardFor(yup.object({ x: yup.number().required(), y: yup.number().required() }));

  it('accepts data that matches the schema exactly', () => {
    expect(isPoint({ x: 1, y: 2 })).toBe(true);
  });

  it('does not cast: strings are not numbers, missing fields fail', () => {
    expect(isPoint({ x: '1', y: 2 })).toBe(false);
    expect(isPoint({ x: 1 })).toBe(false);
    expect(isPoint(null)).toBe(false);
  });

  it('validates stored todos item by item', () => {
    expect(isTodoList([{ id: 'a', title: 'Ship', completed: false }])).toBe(true);
    expect(isTodoList([{ id: 'a', title: 'Ship', completed: 'no' }])).toBe(false);
    expect(isTodoList({ id: 'a' })).toBe(false);
  });
});
