import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HelpPage } from '../pages/HelpPage';

describe('HelpPage (/help)', () => {
  it('renders all sections, tel:112 link, and toggles accordion', () => {
    render(<HelpPage />);

    expect(screen.getByRole('link', { name: /Call 112/i })).toHaveAttribute('href', 'tel:112');
    expect(screen.getByRole('button', { name: 'How to Use' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Privacy and Data' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('button', { name: 'Your Consent' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Emergency Contacts' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'FAQs' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Emergency Guidance' })).toBeInTheDocument();

    const privacyBtn = screen.getByRole('button', { name: 'Privacy and Data' });
    fireEvent.click(privacyBtn);
    expect(privacyBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/OpenStreetMap/i)).toBeInTheDocument();
  });
});
