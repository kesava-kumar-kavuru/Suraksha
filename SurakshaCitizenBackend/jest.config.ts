import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  // Look for tests in __tests__ folders or *.test.ts files
  testMatch: ['**/__tests__/**/*.test.ts', '**/?(*.)+(spec|test).ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  roots: ['<rootDir>/src'],
  clearMocks: true,
  // Increase timeout a bit for HTTP
  testTimeout: 10000,
};

export default config;
