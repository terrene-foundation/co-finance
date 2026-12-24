# Workspaces

A workspace is a folder for one assignment or project. It keeps your instructions, the research, the drafts and the final version together.

**`briefs/` is your folder.** You write the assignment description there. Your drafts go in `03-drafts/`. Claude writes the other files.

## Quick Start

```bash
# 1. Copy the template
cp -r workspaces/_template workspaces/my-project
```

2. Open `workspaces/my-project/briefs/01-assignment-brief.md` and describe your assignment.
3. In Claude Code, work through the phases:

| Phase | Command | Folder in the workspace | You decide |
| ----- | ------- | ----------------------- | ---------- |
| 01 Analyze | `/analyze` | `01-research/`, `sources/`, `02-outline/` | Is the direction right? |
| 02 Plan | `/todos` | `todos/active/` | Do you approve the plan? |
| 03 Execute | `/assignment` | `03-drafts/`, `todos/completed/` | What is your argument? |
| 04 Review | `/challenge` | `04-review/`, `05-output/` | Which changes do you make? |
| 05 Learn | `/learn` | none (writes to `.claude/`) | What do you want to keep? |
| 06 Deliver | `/deliver` | `05-output/` | Is it ready to submit? |

Other commands: `/ws` shows the status. `/wrapup` saves notes before you stop.

## Good to know

- You can add more files to `briefs/` at any time, for example `02-professor-feedback.md`. The phase commands read all of them.
- You can repeat a phase. For example, go back to `/assignment` after `/challenge`.
- `/wrapup` writes `.session-notes` in the workspace. At the next start, a hook tells Claude to read this file.
- Claude uses the workspace that changed last. To choose another one, give its name: `/ws my-project`.
