import antfu from '@antfu/eslint-config'

const designSystemImports = {
  regex: '^(@gouv(fr|minint)/|@shallowred/formulaires-vue-dsfr)',
  message: 'The DSFR is reserved for the sites of the French State: only sites/gouv-fr and elements/ import it.',
}

const layerAliasImports = {
  regex: '^#layers/',
  message: 'A published layer imports another layer by its package path (@datagouv/algos-web/...) and its own modules by a relative path: the Vue compiler reads the types of defineProps with the tsconfig paths of the project, which do not apply to the files of a layer installed in node_modules.',
}

const frameworkImports = '^(vue|nuxt|#|~|h3|node:)'

const noStyle = 'The shared layer holds no style: compose the UI components whose props are declared in web/shared/types/ui.ts.'

export default antfu(
  {
    typescript: true,
    vue: true,
    stylistic: {
      overrides: {
        'antfu/curly': 'off',
        'curly': ['error', 'all'],
        'style/brace-style': [
          'error',
          'stroustrup',
          { allowSingleLine: false },
        ],
        'style/multiline-ternary': ['error', 'always'],
      },
    },
    toml: false,
    pnpm: false,
    markdown: false,
    ignores: [
      'contract/',
      'data/',
      'docs/',
      'engines/catala/',
      '.github/',
      '.mypy_cache/',
    ],
  },
  {
    files: ['web/**', 'sites/white-label/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [designSystemImports, layerAliasImports],
        },
      ],
    },
  },
  {
    files: ['sites/gouv-fr/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [layerAliasImports],
        },
      ],
    },
  },
  {
    files: ['sites/white-label/**'],
    rules: {
      'vue/no-restricted-class': ['error', '/^fr-/'],
    },
  },
  {
    files: ['web/catalogue/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: frameworkImports,
              message: 'The catalogue holds pure presenters from a record to a view model, kept out of the framework: it imports @datagouv/algos-core and its own files.',
            },
            designSystemImports,
          ],
        },
      ],
    },
  },
  {
    files: ['web/calculation/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: frameworkImports,
              message: 'The calculation calls a calculation service and presents its results out of the framework: it imports its own files.',
            },
            designSystemImports,
          ],
        },
      ],
    },
  },
  {
    files: ['**/routes.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: frameworkImports,
              message: 'A routes.ts file declares the routes of its layer out of the framework: the presenters and modules/view-routes.ts import it.',
            },
            designSystemImports,
          ],
        },
      ],
    },
  },
  {
    files: ['web/app/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^@datagouv/algos-core',
              message: 'Pages and components read view models from the server routes, prepared by web/catalogue.',
            },
            {
              regex: '(^|/)catalogue(/|$)',
              message: 'Pages and components read the cards and the filters of the catalogue from /api/records, prepared by web/catalogue.',
            },
            designSystemImports,
            layerAliasImports,
          ],
        },
      ],
      'vue/no-restricted-block': [
        'error',
        {
          element: 'style',
          message: 'The shared layer holds no style: each site under sites/ styles its UI components.',
        },
      ],
      'vue/no-restricted-static-attribute': [
        'error',
        ...['class', 'style'].map(key => ({ key, message: noStyle })),
      ],
      'vue/no-restricted-v-bind': [
        'error',
        ...['class', 'style'].map(argument => ({ argument, message: noStyle })),
      ],
    },
  },
  {
    files: ['web/app/utils/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: frameworkImports,
              message: 'The utils read and write the criteria of a list and select its cards in the browser, out of the framework: they import the shared UI types.',
            },
            {
              regex: '^@datagouv/algos-core|(^|/)catalogue(/|$)',
              message: 'The utils work on the view models that web/catalogue prepares, read from the server routes.',
            },
            designSystemImports,
          ],
        },
      ],
    },
  },
)
