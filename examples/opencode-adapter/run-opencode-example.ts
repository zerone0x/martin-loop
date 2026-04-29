import { createAgentCliAdapter } from "@martin/adapters";
import { createFileRunStore, runMartin } from "@martin/core";

const model = process.env.OPENCODE_MODEL ?? "opencode/grok-code-fast-1";

const adapter = createAgentCliAdapter({
  command: "opencode",
  adapterIdSuffix: "opencode",
  label: "OpenCode CLI adapter",
  model,
  workingDirectory: process.cwd(),
  supportsJsonOutput: false,
  argsBuilder: (prompt) => ["run", "--model", model, prompt]
});

await runMartin({
  adapter,
  store: createFileRunStore({ rootDir: ".martin-runs" }),
  request: {
    id: "opencode-example-001",
    previousAttempts: [],
    context: {
      objective: "Tighten the README wording for one section",
      workspaceId: "ws_opencode_example",
      projectId: "proj_opencode_example",
      repoRoot: process.cwd(),
      verificationPlan: ["pnpm test"],
      maxIterations: 2,
      budget: {
        maxUsd: 1,
        softLimitUsd: 0.5,
        maxTokens: 10000
      },
      allowedPaths: ["README.md", "docs/oss/**"],
      deniedPaths: [".env", "**/*.pem", "apps/control-plane/**"]
    }
  }
});
