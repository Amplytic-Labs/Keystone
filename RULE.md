oldhrms is just a trash implementation which does not matter 
its just put as reference if its ever needed .
Never use stylesheet object, Either use inline styles of uniwind className.
Try to use hero ui components as much as possible except for bottomsheet. For bottom sheet use expo ui bottom sheet. the implementation is present in auth screens of old hrms.
No pulsing or continuous or spring animations.
Must use theme colors using uniwind className. Never hardcode colors if nor needed necessarily.
No comments in the code files.
Should use hero ui componenets when ever its possible but not the bottomsheets from hero ui. You will use from expo ui from the bottom sheet. Implementation is shown on old hrms auth screens.
Always prefer TypeScript (.ts / .tsx) over JavaScript (.js / .jsx). Every change must pass `tsc --noEmit` before it is considered done.
Never use the StatusBar from `expo-status-bar`. Use the StatusBar exported by `react-native` directly. It must render with a transparent background (`backgroundColor="transparent"`, `translucent`) and switch `barStyle` between `dark-content` (light theme) and `light-content` (dark theme) based on the current theme from `useTheme()`. Use the shared `StatusBar` component in `components/common/StatusBar.tsx` everywhere — do not import `react-native`'s StatusBar ad-hoc inside screens.
Every screen MUST be wrapped in an outer `<View className="flex-1 bg-background">` that spans edge-to-edge (no safe-area on the outer View, no padding, no SafeAreaView at this level). The main content lives inside a `SafeAreaView` (from `react-native-safe-area-context`) that is a CHILD of that outer View. The inner SafeAreaView must NOT set a background color — it inherits the background from the outer View.
Screen layout pattern (mandatory):
  <View className="flex-1 bg-background">
    <SafeAreaView className="flex-1">
      {/* main content */}
    </SafeAreaView>
  </View>
Components must be modular. Never inline a reusable UI element (button, card, form, list row, header, etc.) inside a screen file. Break the screen into small named sub-components, each in its own file, and import them into the screen. Group each screen and its sub-components in their own folder under `components/screens/<group>/<screen-name>/` with an `index.ts` barrel that re-exports the main screen.
