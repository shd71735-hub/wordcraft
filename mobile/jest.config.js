module.exports = {
  preset: 'jest-expo',
  testMatch: ['**/__tests__/**/*.test.[jt]s?(x)'],
  moduleNameMapper: {
    '^expo-wordcraft-engine$': '<rootDir>/../modules/expo-wordcraft-engine/src/index.ts',
  },
};
