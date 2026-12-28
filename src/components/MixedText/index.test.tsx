import { render, screen } from '@testing-library/react';

import MixedText from '.';

describe('MixedText', () => {
  it('marks each Thai run and leaves the other text as it is', () => {
    const { container } = render(<MixedText text="When อะ takes ย, it sounds like ไ." />);

    expect(container).toHaveTextContent('When อะ takes ย, it sounds like ไ.');
    expect(screen.getAllByText(/./, { selector: '[lang="th"]' }).map((run) => run.textContent)).toEqual(['อะ', 'ย', 'ไ']);
  });
});
