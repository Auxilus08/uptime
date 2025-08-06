/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially useful
 * for Docker builds.
 */
import "./src/env.js";

/** @type {import("next").NextConfig} */
const config = {
  // Explicitly specify the source directory
  pageExtensions: ['js', 'jsx', 'ts', 'tsx'],
  // Move serverComponentsExternalPackages to root level
  serverExternalPackages: ['@prisma/client'],
};

export default config;
