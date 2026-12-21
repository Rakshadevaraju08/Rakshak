import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('App root routing', () => {
  it('renders Citizen SOS placeholder on /', async () => {
    render(<App />);
    expect(await screen.findByText(/Rakshak — Citizen SOS/i)).toBeInTheDocument();
  });
});
