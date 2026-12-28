// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { resolve } from "node:path";
import type { Plugin } from "vite";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/tanstack/vite";

// Work around @lovable.dev/mcp-js comparing Vite's POSIX-normalized config.root
// against path.resolve() output using platform separators on Windows.
const rawMcpPlugin = mcpPlugin() as Plugin;
const windowsSafeMcpPlugin: Plugin = {
  ...rawMcpPlugin,
  configResolved(config) {
    const hook = rawMcpPlugin.configResolved;
    const fn = typeof hook === "function" ? hook : hook?.handler;
    return fn?.call(this, { ...config, root: resolve(config.root) });
  },
};

export default defineConfig({
  plugins: [windowsSafeMcpPlugin],
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
