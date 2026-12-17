/* eslint @typescript-eslint/no-var-requires: "off" */
const path = require('path')

const buildEslintCommand = filenames =>
  `next lint --fix --file ${filenames
    .map(f => `"${path.relative(process.cwd(), f)}"`)
    .join(' --file ')}`

const prettierCommand = filenames => [
  `yarn eslint --fix ${filenames.map(f => `"${f}"`).join(' ')}`,
  `yarn prettier --write ${filenames.map(f => `"${f}"`).join(' ')}`
]

module.exports = {
  '*.{js,jsx,ts,tsx}': [buildEslintCommand, prettierCommand]
}
