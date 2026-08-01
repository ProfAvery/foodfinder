const nextJest = require("next/jest");

const createJestConfig = nextJest({
    dir: "./",
});

const customJestConfig = {
    moduleDirectories: ["node_modules", "<rootDir>/"],
    modulePathIgnorePatterns: [
        "<rootDir>/.next/",
        "<rootDir>/.open-next/",
        "<rootDir>/.wrangler/",
    ],
    // smoke-test specific settings
    testEnvironment: "node",
    testMatch: ["<rootDir>/__tests__/smoke/**/*.test.ts"],
};

module.exports = createJestConfig(customJestConfig);