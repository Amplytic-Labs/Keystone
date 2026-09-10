import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { Avatars } from "react-native-appwrite";
import { appwriteClient } from "@/components/common/SessionProvider";

/**
 * AppAvatar — uses Appwrite Avatars.getPhotoURL for the photo source,
 * falls back to rendered initials.
 *
 * Why getPhotoURL (not getPhoto):
 *  - getPhoto() returns an ArrayBuffer — works but requires manual blob
 *    conversion and a base64 data URL on React Native. Adds complexity.
 *  - getPhotoURL() returns a plain URL string. With credentials, Appwrite
 *    resolves the user's best-available avatar (OAuth2 identity photo →
 *    Gravatar → Libravatar → Appwrite Initials → static fallback). We can
 *    pass that URL directly to expo-image's `source` prop — zero blob work.
 *
 * Passing userId:
 *  - For the currently-logged-in user: pass userId="current()".
 *    Appwrite then resolves the photo from everything known about that
 *    user (identity photos, email, name).
 *  - For OTHER users (e.g. in an org chart or profile view): pass their
 *    Appwrite user $id. Their identity photo + email + name are used.
 *  - If you only have the user's email or name (no $id), pass emailHash
 *    (SHA256 of lowercase-trimmed email) or name — Appwrite will resolve
 *    Gravatar/Libravatar/Initials from those alone. The session user is
 *    kept OUT of the chain when emailHash/name is provided, so the
 *    requested user's avatar isn't shadowed by the session user's photo.
 *
 * Reference: https://appwrite.io/docs/references/cloud/client-web/avatars#getPhoto
 * Available since react-native-appwrite@0.35.0.
 */

const avatars = new Avatars(appwriteClient);

type AppAvatarProps = {
  /** Appwrite user $id, OR "current()" for the session user. */
  userId?: string;
  /**
   * SHA256 hash of lowercase + trimmed email. Use this when you don't have
   * the user's $id (e.g. for a notification sender you only know by email).
   * Mutually exclusive with userId for resolution — Appwrite will NOT mix
   * the session user into the chain when emailHash is passed.
   */
  emailHash?: string;
  /** Full name to render initials from (overrides user's name). */
  name?: string;
  /** Initials to display as fallback if no photo resolves. */
  initials: string;
  /** Background color for the initials fallback circle. */
  bgColor: string;
  /** Text color for initials in the fallback circle. */
  textColor?: string;
  /** Diameter of the avatar in pixels. */
  size?: number;
};

function buildPhotoUrl(opts: {
  userId?: string;
  emailHash?: string;
  name?: string;
  size: number;
}): string | null {
  // If neither userId nor emailHash nor name is provided, we have nothing
  // to resolve from — skip the URL entirely and use the initials fallback.
  if (!opts.userId && !opts.emailHash && !opts.name) return null;

  try {
    // The installed react-native-appwrite@0.35.0 ships only the deprecated
    // positional overload (params-style overload is on the roadmap).
    // Signature: getPhotoURL(width, height, quality, output, rating,
    //                       userId, emailHash, name) -> URL
    // Quality defaults to 100, output defaults to "png", rating to "g".
    // We pass undefined for those so Appwrite uses its documented defaults.
    const url = avatars.getPhotoURL(
      opts.size * 2, // width — 2x for retina sharpness
      opts.size * 2, // height
      undefined,    // quality — SDK default 100
      undefined,    // output — SDK default png (keeps transparency for circular mask)
      undefined,    // rating — SDK default "g" (general, safest for HR app)
      opts.userId === "current()" ? "current()" : opts.userId,
      opts.emailHash,
      opts.name
    );
    return url.toString();
  } catch {
    // SDK threw — fall back to initials.
    return null;
  }
}

export function AppAvatar({
  userId,
  emailHash,
  name,
  initials,
  bgColor,
  textColor = "#FFFFFF",
  size = 36,
}: AppAvatarProps) {
  const photoUrl = React.useMemo(
    () => buildPhotoUrl({ userId, emailHash, name, size }),
    [userId, emailHash, name, size]
  );

  const [imageFailed, setImageFailed] = React.useState(false);
  // Reset failure flag if the URL changes (e.g. user navigates to a
  // different profile).
  React.useEffect(() => {
    setImageFailed(false);
  }, [photoUrl]);

  const showImage = photoUrl && !imageFailed;
  const finalInitials = (initials || "?").slice(0, 2).toUpperCase();

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: showImage ? "transparent" : bgColor,
        },
      ]}
    >
      {showImage ? (
        <Image
          source={{ uri: photoUrl! }}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
          }}
          // Cache aggressively — these URLs are stable per user.
          cachePolicy="memory-disk"
          // Fall back to initials on ANY load error (network, 404, Appwrite
          // quota, malformed URL). The onError handler flips imageFailed
          // to true, which renders the initials circle on next paint.
          onError={() => setImageFailed(true)}
          // Don't show a placeholder spinner — the initials circle is the
          // placeholder, so the user sees a complete avatar immediately
          // and the photo fades in when ready.
          transition={150}
        />
      ) : (
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: Math.round(size * 0.35),
            color: textColor,
          }}
        >
          {finalInitials}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
});

export default AppAvatar;
