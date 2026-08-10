
---
Task ID: 8
Agent: main
Task: Split register into 2 screens (invited Employee / owner-Admin), picked via a detached bottom sheet on login. Remove OAuth from every screen. Employee register uses HeroUI InputOTP "With placeholder" variant. Admin register shows loading toast ("Creating Account" -> "OTP send") then opens an OTP bottom sheet copied from HeroUI's with-otp-input.tsx example.

Work Log:
- Pulled user's latest changes from origin/feature/stitch-hrms-screens (fast-forward; stashed 3 conflicting files first).
- Located the cloned HeroUI repo at /home/z/my-project/workspace/heroui-native. Read 4 reference files directly:
  • example/src/components/bottom-sheet/multi-step-detached.tsx (detached bottom sheet pattern)
  • example/src/components/bottom-sheet/with-otp-input.tsx (OTP bottom sheet — to copy verbatim)
  • example/src/components/toast/loading-toast.tsx (loading-data toast — to copy verbatim)
  • example/src/app/(home)/components/input-otp.tsx (InputOTP variants — picked "With placeholder")
- Modified app/(auth)/login.jsx:
  • Removed the entire SSO row + the SsoButton helper (OAuth is no longer in the plan).
  • Removed the @react-native-vector-icons/ionicons import + the `foreground` and `separatorColor` token lookups (no longer needed after SSO removal).
  • Replaced the "Create one" Pressable's onPress from `router.push('/(auth)/register')` to `setIsRegisterSheetOpen(true)` — opens a local detached bottom sheet instead of navigating.
  • Added a <BottomSheet> at the end of the screen with `detached`, `bottomInset={insets.bottom + 12}`, `className="mx-4"`, `backgroundClassName="rounded-4xl"`, `contentContainerClassName="pb-4 pt-0"`, `handleIndicatorClassName="h-0"` — lifted directly from multi-step-detached.tsx.
  • The bottom sheet shows 2 vertically-stacked RegisterOptionCard options: "I am an invited Employee" (-> /(auth)/employee-register) and "I am an owner / Admin" (-> /(auth)/admin-register). Each card has a green brand-gradient icon tile + title + subtitle + chevron. Cancel button at the bottom.
- Deleted app/(auth)/register.jsx — replaced by the two new register screens.
- Created app/(auth)/employee-register.jsx:
  • Same paywall background + frosted card + GREEN brand as the old register.
  • Headline "Accept your invite." + subtext "Enter your work email and the 6-digit verification code from your invite."
  • Fields: Work Email (Input) + Verification code (InputOTP).
  • InputOTP is the "With placeholder" variant from HeroUI's example — verbatim: `variant="secondary"`, `maxLength={6}`, `placeholder="——————"`, single <InputOTP.Group> with render-prop children mapping over `slots`. This is exactly the pattern from example/src/app/(home)/components/input-otp.tsx lines 111-141.
  • Resend code button below the OTP (ghost variant, no-op for now).
  • "Verify & Continue" green button — simulates verification + redirects to /(tabs).
  • No OAuth. No password field. No employee ID. No invite code.
- Created app/(auth)/admin-register.jsx:
  • Same paywall background + frosted card + GREEN brand.
  • Headline "Create your workspace." + subtext about being the owner.
  • Fields: Full Name + User Name (two-up row), Admin Email, Password (with eye toggle + strength meter).
  • Terms checkbox.
  • "Create account" green button.
  • SUBMIT FLOW (the key behaviour):
    1. validate() — same pattern as old register.
    2. toast.show({ id: 'creating-account-toast', placement: 'top', duration: 'persistent', component: renderCreatingAccountToast(true) }) — shows the loading toast at the TOP with the "Creating Account" label.
    3. await new Promise(resolve => setTimeout(resolve, 2000)) — simulates API call.
    4. toast.show() again with the SAME id but renderCreatingAccountToast(false) — flips the toast to its success state ("OTP send" + green checkmark). The CreatingAccountToast component's internal useEffect auto-hides it after 750ms.
    5. setIsOtpSheetOpen(true) — opens the OTP bottom sheet.
  • <OtpBottomSheet> rendered at the end of the screen, controlled by isOtpSheetOpen. onVerified callback does router.replace('/(tabs)').
  • No OAuth. No SSO row.
- Created components/auth/OtpBottomSheet.jsx:
  • Copied + adapted from example/src/components/bottom-sheet/with-otp-input.tsx.
  • Differences: drives isOpen/onOpenChange from parent (vs self-managed in the example), shows admin email instead of phone number, onVerified callback redirects to /(tabs).
  • Same Avatar + checkmark glyph (using Feather "check" via withUniwind instead of AppText ✓), same InputOTP layout (6 digits, two groups of 3 with InputOTP.Separator), same 60s resend timer, same success/warning toasts on verify/resend.
  • Skipped `useBottomSheetAwareHandlers` + `KeyboardController.dismiss()` because react-native-keyboard-controller isn't installed in HRMS. The OTP input itself works fine without these — they only handle keyboard avoidance inside the bottom sheet (nice-to-have, not required).
- Created components/auth/CreatingAccountToast.jsx:
  • Copied + adapted from example/src/components/toast/loading-toast.tsx.
  • Differences: loading label is "Creating Account" (was "Loading..."), success label is "OTP send" (was "Loaded successfully"), does NOT use the upstream `useSharedState` cross-component hook — the parent passes `isLoading` as a prop directly via the component closure.
  • Same visual treatment: round pill, muted-vs-success icon chip, LinearTransition springify().mass(2) for the width morph, isSwipeable={false}, auto-hide 750ms after loading flips to false.
  • Width tuned to fit "Creating Account" (170px loading state, 140px success state) so the label doesn't clip.
- Verified all 5 new/modified files parse cleanly with babel-preset-expo (had to remove one TypeScript `as` cast in CreatingAccountToast.jsx — the `as` cast syntax isn't supported in .jsx files even though type annotations are).
- Verified `InputOTP`, `Avatar`, `useToast`, `BottomSheet`, `ToastComponentProps`, `InputOTPRef` are all exported from heroui-native (grep against node_modules/heroui-native/lib/typescript/src).
- Verified no stale references to the deleted /(auth)/register route (only a doc comment in login.jsx remains).

Stage Summary:
- Auth flow now has 3 screens: login, employee-register, admin-register (the old register.jsx is deleted).
- Login's "Create one" button no longer navigates — it opens a DETACHED bottom sheet (HeroUI pattern) with 2 vertically-stacked options that route to the two register screens.
- OAuth / SSO row removed from EVERY screen (was only on login + the old register; the new register screens never had it).
- Employee register: email + InputOTP "With placeholder" variant (verbatim from HeroUI example). Verify & Continue → /(tabs).
- Admin register: 4 fields (full name, user name, admin email, password). Submit shows a persistent loading toast at the top with "Creating Account" → flips to "OTP send" after 2s → opens OTP bottom sheet. OTP bottom sheet is copied from HeroUI's with-otp-input.tsx with resend timer + toasts. On verify → /(tabs).
- All new files parse cleanly. No new dependencies added (react-native-keyboard-controller intentionally NOT added — the OTP bottom sheet works without it, just without keyboard-aware snap).
