import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App-Grundgerüst', () => {
  it('zeigt den Anwendungstitel und den lokalen Datenhinweis', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'GU Bauplanung' })).toBeTruthy();
    expect(screen.getByText(/nicht in die Cloud hochgeladen/i)).toBeTruthy();
    expect(screen.getByRole('status')).toBeTruthy();
  });
});
