const { getDefaultConfig } = require('expo/metro-config');
const { withUniwindConfig } = require('uniwind/metro');

const config = getDefaultConfig(__dirname);

/**
 * SVG-as-component support.
 *
 * Allows importing `.svg` files directly as React components, e.g.
 *
 *   import LogoMark from '@/assets/Unifera.svg';
 *   <LogoMark width={36} height={36} />
 *
 * Mirrors the Appwrite-Native project setup (react-native-svg-transformer).
 *
 * How this composes with `withUniwindConfig` below:
 *
 *   • Uniwind overrides `transformerPath` (the Metro transform WORKER) with
 *     its own worker that delegates to the standard Expo babel worker for
 *     non-CSS files. That babel worker respects `babelTransformerPath` for
 *     per-file-type transformation, so our override below is preserved.
 *
 *   • `withUniwindConfig` does `...config$1.resolver` and only appends
 *     `"css"` to `sourceExts` and removes `"css"` from `assetExts` — so our
 *     `svg` additions/removals below survive the spread.
 *
 * The net effect: `.svg` files flow through `react-native-svg-transformer`
 * (which itself delegates to the default babel transformer for non-SVG
 * files), and `.css` files flow through uniwind's CSS pipeline. Both
 * pipelines coexist without conflict.
 */
const { transformer, resolver } = config;
config.transformer = {
  ...transformer,
  babelTransformerPath: require.resolve('react-native-svg-transformer'),
};
config.resolver = {
  ...resolver,
  // Stop treating `.svg` as a static asset blob — Metro must transform it.
  assetExts: resolver.assetExts.filter((ext) => ext !== 'svg'),
  // Treat `.svg` as a transformable source module so the SVG transformer runs.
  sourceExts: [...resolver.sourceExts, 'svg'],
};

module.exports = withUniwindConfig(config, {
  cssEntryFile: './global.css',
  polyfills: { rem: 14 },
});
