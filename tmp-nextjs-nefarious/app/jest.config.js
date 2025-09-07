/** @type {import('jest').Config} */
const nextJest = require('next/jest');
const createJestConfig = nextJest({ dir: './' });

module.exports = async () => {
	const jestConfig = await createJestConfig();

	// Grab the existing patterns, or default to an empty array
	const existingIgnore = Array.isArray(jestConfig.transformIgnorePatterns)
		? jestConfig.transformIgnorePatterns
		: [];

	return {
		...jestConfig,
		testEnvironment: 'node',
		extensionsToTreatAsEsm: ['.ts', '.tsx'],
		globals: {
			'ts-jest': { useESM: true },
		},
		transform: {
			'^.+\\.(ts|tsx)$': ['ts-jest', { useESM: true }],
			'^.+\\.[jt]sx?$': 'babel-jest',
		},
		transformIgnorePatterns: [
			// Keep any patterns Next already applied
			...existingIgnore,
			// But don’t ignore @ctrl/transmission
			'node_modules/(?!(?:@ctrl/transmission)/)',
		],
		moduleNameMapper: {
			'^@/(.*)$': '<rootDir>/src/$1',
		},
	};
};
