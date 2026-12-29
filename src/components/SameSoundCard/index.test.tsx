import { render, screen, within } from '@testing-library/react';

import { inBurmese } from '../../tests/fixtures';

import SameSoundCard from '.';

const card = (
  <SameSoundCard
    group={{ final: 'น', thaiName: 'แม่กน', letters: ['ญ', 'ณ'] }}
    finalSound={{ letter: 'น', type: 'live', sound: 'n', pronunciation: 'နောအသတ်' }}
  />
);

describe('SameSoundCard', () => {
  it('lists the letters that sound like the final', () => {
    render(<ul role="list">{card}</ul>);

    const letters = within(screen.getByRole('list', { name: 'แม่กน: sounds like น' })).getAllByRole('listitem');

    expect(letters.map((letter) => letter.textContent)).toEqual(['ญ', 'ณ']);
    expect(screen.getByText('n')).toBeInTheDocument();
  });

  describe('given the page is in Burmese', () => {
    it("shows the final's Burmese name", () => {
      render(inBurmese(<ul role="list">{card}</ul>));

      expect(screen.getByText('နောအသတ်')).toHaveAttribute('lang', 'my');
    });
  });
});
