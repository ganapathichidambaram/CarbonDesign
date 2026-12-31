// Fail fast when a script is run with npm/yarn/bun instead of pnpm.
// npm ignores `packageManager` and generates a competing package-lock.json,
// while pnpm's node_modules layout is not interchangeable with npm's.
const agent = process.env.npm_config_user_agent ?? "";

if (!agent.startsWith("pnpm/")) {
  console.error(
    [
      "This project uses pnpm (see packageManager in package.json).",
      `Detected: ${agent || "unknown package manager"}`,
      "",
      "Enable the pinned version with Corepack, then use pnpm for every command:",
      "  corepack enable",
      "  pnpm install",
      "  pnpm dev",
      "",
      "Remove any stray package-lock.json and node_modules created by npm before retrying.",
    ].join("\n"),
  );
  process.exit(1);
}
