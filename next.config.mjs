import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  agentRules: false,
  output: 'export',
  distDir: 'dist',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default withMDX(config);
