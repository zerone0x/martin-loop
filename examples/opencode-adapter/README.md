# OpenCode adapter example

This example shows how to run MartinLoop with OpenCode through the generic agent CLI adapter. It is intentionally configuration-only: it does not include secrets, assumes you already have the `opencode` CLI installed and authenticated, and keeps verifier/budget settings small for a safe first run.

> Note: the public `martin` CLI currently exposes built-in `claude` and `codex` engine shortcuts. Until an `--engine opencode` shortcut is added, use the generic `createAgentCliAdapter` API shown below.

## Adapter setup

```ts
import { createAgentCliAdapter } from "@martin/adapters";
import { createFileRunStore, runMartin } from "@martin/core";

const adapter = createAgentCliAdapter({
  command: "opencode",
  adapterIdSuffix: "opencode",
  label: "OpenCode CLI adapter",
  model: "opencode/grok-code-fast-1",
  workingDirectory: process.cwd(),
  supportsJsonOutput: false,
  argsBuilder: (prompt) => ["run", "--model", "opencode/grok-code-fast-1", prompt]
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
```

If your OpenCode installation uses a different invocation shape, adjust `argsBuilder` only. The adapter contract still handles verifier execution, budget accounting, evidence capture, and failure classification.

## Example run command

Save the setup above as `examples/opencode-adapter/run-opencode-example.ts`, then run it from a repo checkout with your normal package runner:

```bash
pnpm tsx examples/opencode-adapter/run-opencode-example.ts
```

## Expected JSONL output

MartinLoop writes run records under the configured store directory. A successful attempt includes records shaped like:

```jsonl
{"type":"attempt_started","runId":"opencode-example-001","attempt":1,"adapter":"opencode"}
{"type":"verifier_finished","runId":"opencode-example-001","attempt":1,"passed":true,"command":"pnpm test"}
{"type":"run_completed","runId":"opencode-example-001","status":"completed","stopReason":"verified"}
```

Review the full ledger and artifacts after each run:

```bash
find .martin-runs -maxdepth 3 -type f | sort
```

## Safety checklist

- Use a low `maxUsd`, `softLimitUsd`, `maxTokens`, and `maxIterations` for the first OpenCode run.
- Keep `verificationPlan` deterministic and repo-local.
- Restrict `allowedPaths` and `deniedPaths` so the adapter cannot drift outside the example scope.
- Do not commit provider credentials; authenticate OpenCode through its normal local credential flow.
