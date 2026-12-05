# HMD Contribution Lab — TypeScript v2.0

A local Git history and contribution-calendar lab for experimenting with Git automation, date metadata and synthetic datasets. **All generated commits are synthetic, not evidence of historical software development.** Keep the disclosure in the generated repository if you publish or share the experiment.

## Contents

- [Requirements and setup](#requirements-and-setup)
- [Existing history: clone or reuse](#existing-history-clone-or-reuse)
- [Append another batch](#append-another-batch)
- [Create a new test repository](#create-a-new-test-repository)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)

## Requirements and setup

- Windows CMD, PowerShell, macOS or Linux terminal (examples below use Windows CMD).
- Node.js 22.13+ (your Node 24.14.0 is suitable), npm, Git.
- No npm dependencies, external services or database are needed. No `npm install` required.
- GitHub authentication is needed only for cloning a private repository or publishing changes.

Extract the v2 ZIP into a new folder outside existing Git repositories. Do not overwrite the existing generated history. Open the extracted `hmd-contribution-lab-v2` directory in VS Code. Run these commands in its terminal:

```cmd
node -v
npm -v
git --version
npm test
npm run preview
```

The default preview covers 2026-11-18 through 2026-12-05 inclusive, with 5–29 synthetic commits per day (327 total), in Dubai time (UTC+04:00). Preview does not write files or commits. The same seed, dates and bounds produce the same counts.

### Two different folders

```text
Business/
  hmd-contribution-lab-v2/   # TypeScript generator; run npm here
    src/
    tests/
    package.json
    README.md
  Git Contribution/
    github-history-demo/    # existing generated Git history; run git here
      .git/
      README.md
      activity.csv
```

Your `github-contribution` remote contains the generated dataset, not the TypeScript generator. Cloning it alone does not install the generator. Use the ZIP for the source. Keep these two repositories separate. Do not initialize Git again inside the existing history folder.

## Existing history: clone or reuse

Your original history contains 327 commits and has already been pushed to the `main` branch of `https://github.com/mohamedalhamdhy/github-contribution.git`, according to your terminal output.

### Option A — reuse your current local repository (recommended)

From your generator folder, inspect the existing history:

```cmd
git -C "C:\Users\X\OneDrive\Documents\Business\Git Contribution\github-history-demo" status
git -C "C:\Users\X\OneDrive\Documents\Business\Git Contribution\github-history-demo" remote -v
git -C "C:\Users\X\OneDrive\Documents\Business\Git Contribution\github-history-demo" fetch origin
git -C "C:\Users\X\OneDrive\Documents\Business\Git Contribution\github-history-demo" merge --ff-only origin/main
git -C "C:\Users\X\OneDrive\Documents\Business\Git Contribution\github-history-demo" rev-list --count HEAD
```

Confirm `main`, a clean working tree, the expected remote and your intended history. If the merge fails, stop and inspect the differences. Do not force-reset or force-push.

### Option B — clone if you no longer have the local history

Run this from the extracted generator folder only if you do not already have a usable local copy:

```cmd
git clone https://github.com/mohamedalhamdhy/github-contribution.git github-history-demo
```

The cloned folder is ignored by the generator's `.gitignore`. Verify:

```cmd
git -C github-history-demo status
git -C github-history-demo branch --show-current
git -C github-history-demo rev-list --count HEAD
```

In the following examples, use `--repo github-history-demo` for this new clone, or replace it with the quoted full path from Option A. Do not clone into an existing directory.

## Append another batch

### 1. Choose the dates and preview

For example, December 7–13, 2026. December 6 is intentionally excluded. This is an example for use after those dates have occurred; on December 5 these dates are still in the future.

From the **generator folder**:

```cmd
npm run preview -- --start 2026-12-07 --end 2026-12-13 --min 5 --max 29 --seed dec-week-2
```

### 2. Append to the same history

After the last planned timestamp has passed (18:00 Dubai time for a multi-commit day), execute the matching command. For the existing local repository:

```cmd
npm run append -- --repo "C:\Users\X\OneDrive\Documents\Business\Git Contribution\github-history-demo" --start 2026-12-07 --end 2026-12-13 --min 5 --max 29 --seed dec-week-2
```

Or for a clone inside the generator folder:

```cmd
npm run append -- --repo github-history-demo --start 2026-12-07 --end 2026-12-13 --min 5 --max 29 --seed dec-week-2
```

Use only one of these commands. Append reuses the last commit's author name and email by default. Existing commit IDs are preserved. New commits and activity log rows are appended; the generated README records the new synthetic batch. The script does not fetch or push automatically. It refuses overlapping or earlier dates, future timestamps, non-main branches, shallow clones, dirty worktrees and unrecognized history repositories. Do not run two generators concurrently against the same target.

### 3. Verify and push the synthetic dataset

For a clone inside the generator folder:

```cmd
git -C github-history-demo status
git -C github-history-demo rev-list --count HEAD
git -C github-history-demo log -5 --format="%an %ae %aI %s"
git -C github-history-demo push origin main
```

For your existing history folder, substitute its full quoted path for `github-history-demo` in every `git -C` command. If the remote rejects the push, stop and inspect the remote history; never use `--force`.

If publishing this lab, keep the synthetic disclosure visible and do not present generated counts as genuine historical work. This is a Git metadata experiment, not a measure of productivity. GitHub may handle contribution display according to its own eligibility and visibility settings; graph changes are not guaranteed.

### 4. Future runs

Use a start date strictly later than the last recorded synthetic date. Change the dates and optionally the seed; use the same preview and append parameters for each batch. For a single-day experiment, set `--start` and `--end` to the same date. Use `append` for the existing repository, not `generate`.

## Create a new test repository

Use this only for a fresh experiment, not your existing 327-commit repository.

```cmd
npm run generate -- --output generated-history-new
```

The default identity is `Synthetic History Lab <synthetic@example.invalid>`. To configure your own identity for a disclosed dataset, supply both `--name` and `--email`. Be aware that an email in commit metadata is visible to people who can inspect the repository. You can use a dedicated GitHub noreply email rather than a personal address.

```cmd
git -C generated-history-new status
git -C generated-history-new rev-list --count HEAD
```

Optional publishing: create a separate empty GitHub repository for this test (no initial README, license or .gitignore), then add its remote and push from that specific generated repository. Replace `YOUR_USERNAME` and the repository name as appropriate:

```cmd
git -C generated-history-new remote add origin https://github.com/YOUR_USERNAME/synthetic-history-test.git
git -C generated-history-new push -u origin main
```

## Configuration

| Option | Meaning | Default |
| --- | --- | --- |
| `--start` | Inclusive first date, YYYY-MM-DD | 2026-11-18 (required for append) |
| `--end` | Inclusive final date | 2026-12-05 (required for append) |
| `--min` | Minimum synthetic commits per day | 5 |
| `--max` | Maximum synthetic commits per day | 29 |
| `--seed` | Deterministic pseudorandom seed | hmd-nov-dec-2026 |
| `--output` | New directory for generate only | generated-history |
| `--repo` | Existing repository root for append only | Required for append |
| `--name` / `--email` | Optional author identity; supply both together | Synthetic identity on generate; previous author on append |

Limits: 1–30 commits per day, up to 366 calendar days, and up to 3,000 commits per run. Default maximum is 29. Dates are UTC+04:00; commits are distributed between 09:00 and 18:00 (one-commit days use 09:00).

## Troubleshooting

| Error | Resolution |
| --- | --- |
| `not a git repository` | Git commands must target the generated repo using `git -C` or run from inside it. |
| Destination already exists | Use append for an existing recognized lab, or a fresh output directory for generate. |
| Duplicate or overlapping dates | Choose a start date strictly after the last existing date. |
| Future timestamp | Run after the last planned time or select past dates. |
| Repository is not clean | Inspect changes; do not automatically discard them. |
| Not a recognized lab / history mismatch | Do not bypass the check. Verify the original README, CSV and commit history. |
| Push rejected | Inspect the remote and local histories. Do not force-push. |
| Generation interrupted | Partial changes and commits are retained. Inspect status and log; do not blindly rerun the same range. |

## Verification

Four automated tests cover date bounds, reproducibility, timestamp ordering, append after cloning, preservation of prior commit IDs, and refusal of duplicate dates, future dates, dirty repositories and unrelated repositories. The original v1 generator was additionally used to create a disposable dataset, clone it through a local bare remote, append with v2 and push back to that remote successfully. No actual GitHub account or repository was modified by these tests. Linux/Node 22 local tests passed; Windows execution of v2 has not been independently tested.
