/** @type {import('jest').Config} */
export default {
	preset: "ts-jest",
	testEnvironment: "node",

	testMatch: ["**/tests/**/*.test.ts"],

	collectCoverage: true,

	collectCoverageFrom: ["src/**/*.ts", "!src/**/*.d.ts"],
};
