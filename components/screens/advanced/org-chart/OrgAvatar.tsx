import React from "react";
import { AppAvatar } from "@/components/common/AppAvatar";

type OrgAvatarProps = {
  /** Appwrite user $id — when provided, fetches the user's photo via Avatars.getPhotoURL. */
  userId?: string;
  /** Full name — used for Avatars.getPhotoURL name override AND initials fallback. */
  name?: string;
  initials: string;
  bgColor: string;
  size?: number;
  textColor?: string;
};

/**
 * OrgAvatar — renders an org-chart user's avatar.
 *
 * Uses Appwrite Avatars.getPhotoURL when a userId is provided (the org-chart
 * always has the user's $id, so this is the preferred path). Falls back to
 * rendered initials if no userId is passed or the photo fails to load.
 *
 * The bgColor is preserved as the initials-circle color so the layout looks
 * consistent whether or not the photo loads.
 */
const OrgAvatar = ({
  userId,
  name,
  initials,
  bgColor,
  size = 36,
  textColor = "#FFFFFF",
}: OrgAvatarProps) => {
  return (
    <AppAvatar
      userId={userId}
      name={name}
      initials={initials}
      bgColor={bgColor}
      textColor={textColor}
      size={size}
    />
  );
};

export default OrgAvatar;
