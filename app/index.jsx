import { Redirect } from 'expo-router';

/**
 * Root entry — kicks users to the auth flow first.
 * In a real app this would check an auth token and pick
 * `/(auth)/login` vs `/(tabs)` accordingly. For now, always
 * start at login so the new premium auth screens are visible.
 */
export default function Index() {
  return <Redirect href="/(auth)/login" />;
}
