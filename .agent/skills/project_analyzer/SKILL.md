---
name: project_analyzer
description: Analyzes the complete project to identify changes, updates, bugs, and current approach.
---

# Project Analyzer Skill

This skill is designed to perform a comprehensive analysis of the TrendPulse AI project and provide structured data for progress tracking.

## Instructions

### 1. Codebase Scanning
When invoked, the skill should:
- List all files in the project to identify structure.
- Check `PROJECT_PROGRESS.md` for the last recorded state.
- Compare with the current state of critical files:
  - `src/services/geminiService.ts` (Logic updates)
  - `src/App.tsx` (UI/State updates)
  - `package.json` (Dependency changes)
  - `.env` (Config changes)

### 2. Information Extraction
Extract the following:
- **Latest Changes**: Key logical or UI modifications made in the current session.
- **Approach**: The current architectural strategy (e.g., "Local generation for custom posts").
- **Bugs/Hotfixes**: Any issues identified or resolved (e.g., "429 Rate Limit fix").
- **Next Steps**: Suggestions for the next development phase.

### 3. Formatting
The output must be formatted to be compatible with `PROJECT_PROGRESS.md`, including a clear "ClickUp Update Summary" section.

## Usage Example
Invoke this skill to generate a summary of the day's work before updating the progress document.
