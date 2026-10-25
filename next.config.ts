import type { NextConfig } from "next";
import withFlowbiteReact from "flowbite-react/plugin/nextjs";

const nextConfig: NextConfig = {
  serverExternalPackages: ["xjs-node"]
};

export default withFlowbiteReact(nextConfig);