---
description: Update project progress and generate ClickUp summaries
---

# Update Progress Workflow

This workflow automates the analysis of the project and the updating of the `PROJECT_PROGRESS.md` document.

## Steps

1. **Analyze Project**
   Use the `project_analyzer` skill to scan the codebase for latest changes, approach, and bugs.

2. **Read Current Progress**
   View the existing `PROJECT_PROGRESS.md` to identify the previous state.

3. **Generate Update**
   Synthesize the new analysis with the previous progress to create an updated version of `PROJECT_PROGRESS.md`.

4. **Update File**
   Overwriting `PROJECT_PROGRESS.md` with the new content.

5. **Summarize for ClickUp**
   Display the final "ClickUp Update Summary" to the user for easy copy-pasting.

// turbo
6. **Self-Check**
   Run `ls -l PROJECT_PROGRESS.md` to ensure the file was updated.
