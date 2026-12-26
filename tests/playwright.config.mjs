/* Les réglages des essais dans un vrai navigateur (Chromium) : téléphone et ordinateur, clair et sombre. */
import { defineConfig, devices } from '@playwright/test';

/* La taille d'un iPhone, mais dans Chromium : cela ne remplace pas un essai sur un vrai iPhone. */
const { defaultBrowserType, ...telephone } = devices['iPhone 13'];
const ordinateur = { viewport: { width: 1280, height: 900 } };

export default defineConfig({
  testDir: 'parcours',
  timeout: 30000,
  forbidOnly: !!process.env.CI,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:8137/',
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    reducedMotion: 'reduce',
    actionTimeout: 5000,
    launchOptions: process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {},
  },
  webServer: { command: 'node serveur-local.mjs', port: 8137, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'téléphone clair', use: { ...telephone, colorScheme: 'light' } },
    { name: 'téléphone sombre', use: { ...telephone, colorScheme: 'dark' } },
    { name: 'ordinateur clair', use: { ...ordinateur, colorScheme: 'light' } },
    { name: 'ordinateur sombre', use: { ...ordinateur, colorScheme: 'dark' } },
  ],
});
