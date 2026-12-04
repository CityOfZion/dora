export default {
  'src/**/*.{ts,tsx}': ['prettier --write', 'eslint --max-warnings=0'],
  'src/**/*.{js,css,scss,json,yaml}': 'prettier --write',
}
