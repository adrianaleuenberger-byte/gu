import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App-Grundgerüst', () => {
  it('zeigt die Projektübersicht und den lokalen Datenhinweis', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'GU Bauplanung' })).toBeTruthy();
    expect(screen.getByText(/keine Projektdaten in die Cloud hochgeladen/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Projekt öffnen' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'BKP-Stamm' })).toBeTruthy();
  });
});
