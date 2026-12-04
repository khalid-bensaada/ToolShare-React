module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  moduleNameMapper: {
    '^axios$': 'axios/dist/node/axios.cjs',
    '^(\\.{1,2}/)+config$': '<rootDir>/src/__mocks__/config.js',
    '\\.css$': '<rootDir>/src/__mocks__/style.js',
  },
};
