import React from "react";
import KeystoneLogoMark from "@/assets/keystone.svg";

type KeystoneLogoProps = {
  size?: number;
};

export function KeystoneLogo({ size = 32 }: KeystoneLogoProps) {
  return <KeystoneLogoMark width={size} height={size} />;
}

export default KeystoneLogo;
