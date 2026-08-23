declare module "*.css";
declare module "*.svg" {
  import React from "react";
  const SvgComponent: React.FC<React.SVGProps<SVGSVGElement> & { width?: number | string; height?: number | string }>;
  export default SvgComponent;
}
