import { render, screen } from '@testing-library/react';

import { inBurmese } from '../../tests/fixtures';

import ResultWord from '.';

const mark = { mark: 'ั', thaiName: 'ไม้หันอากาศ', pronunciation: 'မိုက်ဟန်အားကတ်', pronunciationEn: 'mai-han-aa-gaat' };

describe('ResultWord', () => {
  it('shows the word alone', () => {
    const { container } = render(<ResultWord result="กัม" />);

    expect(container).toHaveTextContent(/^กัม$/);
  });

  describe('given a named mark', () => {
    it('points the name at the consonant with the mark', () => {
      render(<ResultWord result="กัน" mark={mark} />);

      const name = screen.getByText('mai-han-aa-gaat');

      expect(name).toHaveAttribute('lang', 'th-Latn');
      expect(name.closest('.relative')?.firstChild).toHaveTextContent('กั');
    });

    describe('given the page is in Burmese', () => {
      it("gives the mark's Burmese name", () => {
        render(inBurmese(<ResultWord result="กัน" mark={mark} />));

        expect(screen.getByText('မိုက်ဟန်အားကတ်')).toHaveAttribute('lang', 'my');
      });
    });
  });
});
