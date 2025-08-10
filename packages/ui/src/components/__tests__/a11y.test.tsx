import { render } from '@testing-library/react';
import React from 'react';
import { axe } from 'jest-axe';
import { Button } from '../Button';
import { TextInput } from '../TextInput';

describe('Accessibility', () => {
  it('Button has no a11y violations', async () => {
    const { container } = render(<Button>Label</Button>);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('TextInput has no a11y violations', async () => {
    const { container } = render(<TextInput label="Name" placeholder="Your name" />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
