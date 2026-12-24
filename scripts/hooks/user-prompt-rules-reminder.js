#!/usr/bin/env node
/**
 * Hook: user-prompt-rules-reminder
 * Event: UserPromptSubmit
 * Purpose: Inject critical academic rules into conversation on EVERY user message.
 *          This is the PRIMARY mechanism that survives context compression,
 *          because it runs fresh on every turn (independent of memory).
 *
 * Framework-agnostic — works with any academic finance project.
 *
 * Exit Codes:
 *   0 = success (continue)
 */

const fs = require("fs");
const path = require("path");
const {
  parseEnvFile,
  checkApiKeys,
  buildCompactSummary,
  ensureEnvFile,
} = require("./lib/env-utils");
const { buildWorkspaceSummary } = require("./lib/workspace-utils");

const TIMEOUT_MS = 3000;
const timeout = setTimeout(() => {
  console.log(JSON.stringify({ continue: true }));
  process.exit(0);
}, TIMEOUT_MS);

let input = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => (input += chunk));
process.stdin.on("end", () => {
  clearTimeout(timeout);
  try {
    const data = JSON.parse(input);
    const result = buildReminder(data);
    console.log(JSON.stringify(result));
    process.exit(0);
  } catch {
    console.log(JSON.stringify({ continue: true }));
    process.exit(0);
  }
});

function buildReminder(data) {
  const cwd = data.cwd || process.cwd();
  const prompt = data.prompt || "";

  // ── Data API keys (1 line) ────────────────────────────────────────
  const envPath = path.join(cwd, ".env");
  let envSummary = "No .env found";

  if (fs.existsSync(envPath)) {
    const env = parseEnvFile(envPath);
    const keys = checkApiKeys(env);
    envSummary = buildCompactSummary(env, {
      validations: [
        ...keys.configured,
        ...keys.missing.map((k) => ({ ...k, status: "MISSING_KEY" })),
      ],
    });
  } else {
    // Try to create .env
    ensureEnvFile(cwd);
  }

  // ── Build the reminder lines ──────────────────────────────────────
  const lines = [
    `[DATA] ${envSummary}`,
    "[COL-F] CO for Finance — academic integrity mode active.",
    "[RULES] Cite all sources. Never invent a source or a number. " +
      "Complete all analysis (no placeholders). Verify calculations and data. " +
      "Add a disclaimer to performance data and hypothetical results. " +
      "The student makes the analytical decisions. " +
      "Disclose AI assistance per institutional policy.",
  ];

  // Workspace context (survives compaction — primary anti-amnesia mechanism)
  try {
    const wsSummary = buildWorkspaceSummary(cwd);
    if (wsSummary) lines.push(`[WORKSPACE] ${wsSummary}`);
  } catch {}

  // ── Extra reminder when the message has certain words ─────────────
  const has = (words) => new RegExp(`\\b(${words})`, "i").test(prompt);

  if (has("cite|citation|reference|bibliography|apa\\b|chicago|harvard")) {
    lines.push(
      "[REMINDER] Use the required citation style (APA 7th, Chicago or Harvard). " +
        "Check author, year, title, source and DOI.",
    );
  }
  if (has("thesis|paper|essay|draft|argument")) {
    lines.push(
      "[REMINDER] Clear thesis, evidence for each claim, clear structure. " +
        "Guide the student; do not write the work for them.",
    );
  }
  if (has("exam|test\\b|quiz|practice|formula")) {
    lines.push(
      "[REMINDER] Teach the concept, not only the answer. " +
        "Show each calculation step with units.",
    );
  }

  return {
    continue: true,
    hookSpecificOutput: {
      hookEventName: "UserPromptSubmit",
      additionalContext: lines.join("\n"),
    },
  };
}
