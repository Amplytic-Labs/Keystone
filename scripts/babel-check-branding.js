// Verify that every modified .jsx file parses cleanly with babel-preset-expo.
// Catches syntax errors BEFORE committing.
const path = require('path');
const babel = require('@babel/core');

const files = [
  'app/(auth)/login.jsx',
  'app/(auth)/employee-register.jsx',
  'app/(auth)/admin-register.jsx',
  'app/index.jsx',
  'components/blocks/ScreenHeader.jsx',
  'app/(tabs)/org-chart.jsx',
  'app/(tabs)/profile.jsx',
  'app/employee-profile.jsx',
  'metro.config.js',
];

const projectRoot = process.cwd();
let failures = 0;

for (const rel of files) {
  const file = path.join(projectRoot, rel);
  try {
    babel.transformFileSync(file, {
      presets: ['babel-preset-expo'],
      babelrc: false,
      configFile: path.join(projectRoot, 'babel.config.js'),
      filename: file,
    });
    console.log(`OK   ${rel}`);
  } catch (err) {
    failures++;
    console.error(`FAIL ${rel}: ${err.message}`);
  }
}

process.exit(failures === 0 ? 0 : 1);
