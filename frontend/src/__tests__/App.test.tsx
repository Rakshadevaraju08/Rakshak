import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('App root routing', () => {
  it('renders Citizen SOS shell on /', async () => {
    render(<App />);
    expect(await screen.findByText(/Rakshak SOS/i, {}, { timeout: 10000 })).toBeInTheDocument();
    expect(await screen.findByText(/Your Safety, Our Priority/i, {}, { timeout: 10000 })).toBeInTheDocument();
  }, 15000);
});
