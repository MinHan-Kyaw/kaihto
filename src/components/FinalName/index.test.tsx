import { render, screen } from '@testing-library/react';

import { inBurmese } from '../../tests/fixtures';

import FinalName from '.';

describe('FinalName', () => {
  it('shows only the sound', () => {
    const { container } = render(<FinalName sound="n" pronunciation="နောအသတ်" />);

    expect(container).toHaveTextContent(/^n$/);
    expect(screen.getByText('n')).toHaveAttribute('lang', 'th-Latn');
  });

  describe('given the page is in Burmese', () => {
    it('shows the Burmese name before the sound', () => {
      const { container } = render(inBurmese(<FinalName sound="n" pronunciation="နောအသတ်" />));

      expect(container).toHaveTextContent('နောအသတ် n');
      expect(screen.getByText('နောအသတ်')).toHaveAttribute('lang', 'my');
    });
  });
});
