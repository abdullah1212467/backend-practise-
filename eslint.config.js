import js from "@eslint/js";

export default [
    js.configs.recommended,

    {
        files: ["**/*.js"],

        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",

            globals: {
                process: "readonly",
                console: "readonly",
                __dirname: "readonly",
                __filename: "readonly",
                Buffer: "readonly",
                setTimeout: "readonly",
                clearTimeout: "readonly",
            },
        },

        rules: {
            "no-unused-vars": "warn",
            "no-console": "off",
            "no-undef": "error",
            semi: ["error", "always"],
            quotes: ["error", "double"],
        },
    },
];
