// .cjs so tsconfigRootDir can use __dirname: editors that lint from a parent folder
// (e.g. VS Code opened at the workspace root) still find this tsconfig.json.
module.exports = {
  "root": true,
  "env": {
    "browser": true,
    "es2021": true
  },
  "parser": "@typescript-eslint/parser",
  "parserOptions": {
    "project": "./tsconfig.json",
    "ecmaVersion": "latest",
    "sourceType": "module",
    "tsconfigRootDir": __dirname
  },
  "extends": [
    "airbnb",
    "airbnb/hooks",
    "airbnb-typescript"
  ],
  "plugins": [
    "@typescript-eslint"
  ],
  "settings": {
    "import/resolver": {
      "node": {
        "paths": [
          "src"
        ],
        "extensions": [
          ".ts",
          ".tsx"
        ]
      }
    }
  },
  "rules": {
    "comma-dangle": [
      "error",
      "never"
    ],
    "@typescript-eslint/comma-dangle": [
      "error",
      "never"
    ],
    "react/prop-types": 0,
    "react/require-default-props": 0,
    "react/jsx-props-no-spreading": 0,
    "react/react-in-jsx-scope": 0,
    "import/extensions": 0,
    "import/prefer-default-export": 0,
    "import/no-extraneous-dependencies": [
      "error",
      {
        "devDependencies": [
          "**/__test__/**",
          "src/test/**",
          "src/mocks/**",
          "vite.config.ts"
        ]
      }
    ],
    "max-len": 0,
    "no-plusplus": 0,
    "@typescript-eslint/no-unused-vars": 1,
    "@typescript-eslint/no-explicit-any": "warn",
    "react/function-component-definition": 0,
    "arrow-body-style": 0,
    "jsx-a11y/label-has-associated-control": [
      "error",
      {
        "assert": "either"
      }
    ]
  },
  "ignorePatterns": [
    "dist",
    "node_modules",
    "public/mockServiceWorker.js"
  ]
};
