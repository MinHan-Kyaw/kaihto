import { render, screen } from '@testing-library/react';

import FormTag from '.';

describe('FormTag', () => {
  it("names how the vowel's form differs before a final", () => {
    render(
      <>
        <FormTag form="change" />
        <FormTag form="loss" />
      </>
    );

    expect(screen.getByText('Changes form')).toHaveAttribute('data-form', 'change');
    expect(screen.getByText('Drops out')).toHaveAttribute('data-form', 'loss');
  });
});
