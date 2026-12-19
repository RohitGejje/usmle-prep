const nextJest = require('next/jest')

const createJestConfig = nextJest({ dir: './' })

module.exports = createJestConfig({
  testEnvironment: 'jest-environment-jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/$1' },
  // tests/ holds Playwright specs; those run with `npm run test:e2e`
  testPathIgnorePatterns: ['/node_modules/', '/.next/', '<rootDir>/tests/'],
})
