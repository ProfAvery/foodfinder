const nextJest = require("next/jest");

const createJestConfig = nextJest({
    dir: "./",
});

const customJestConfig = {
    moduleDirectories: ["node_modules", "<rootDir>/"],
    testEnvironment: "jest-environment-jsdom",
    // exclude smoke tests from the default test suite
    testPathIgnorePatterns: [
        "<rootDir>/__tests__/smoke/",
    ],
};

module.exports = createJestConfig(customJestConfig);
