import { render, screen } from '@testing-library/react';

import MostlyUsedTag from '.';

describe('MostlyUsedTag', () => {
  it('says the finals are mostly used', () => {
    render(<MostlyUsedTag />);

    expect(screen.getByText('Mostly used')).toBeInTheDocument();
  });
});
