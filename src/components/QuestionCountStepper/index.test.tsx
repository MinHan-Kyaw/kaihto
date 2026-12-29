import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import QuestionCountStepper from '.';

describe('QuestionCountStepper', () => {
  it('steps the count by one', async () => {
    const onChange = vi.fn();
    render(<QuestionCountStepper value={10} min={5} max={30} onChange={onChange} />);

    await userEvent.click(screen.getByRole('button', { name: 'More questions' }));
    await userEvent.click(screen.getByRole('button', { name: 'Fewer questions' }));

    expect(onChange.mock.calls).toEqual([[11], [9]]);
  });

  describe('given a typed count above the maximum', () => {
    it('keeps it at the maximum', async () => {
      const onChange = vi.fn();
      render(<QuestionCountStepper value={10} min={5} max={30} onChange={onChange} />);

      const input = screen.getByRole('spinbutton', { name: 'Questions' });
      await userEvent.clear(input);
      await userEvent.type(input, '99{Enter}');

      expect(onChange).toHaveBeenCalledWith(30);
    });
  });
});
