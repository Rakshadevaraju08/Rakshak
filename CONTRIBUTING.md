# Contributing to Rakshak

## 1. Branching Workflow
```text
main (protected)
└── develop (integration branch)
    ├── feature/member-1-<topic>
    ├── feature/member-2-<topic>
    ├── feature/member-3-<topic>
    ├── feature/member-4-<topic>
    └── feature/member-5-<topic>
```

## 2. Rules
- **No direct commits** to `main` or `develop`. Always branch off `develop`.
- **Rebase regularly:** `git fetch origin && git rebase origin/develop` before opening or updating a PR.
- **Linked Issue:** Every PR description must contain `Closes #<issue_number>`.
- **Conventional Commits:** Use `feat:`, `fix:`, `docs:`, `test:`, `chore:`, or `refactor:` prefixes.
- **No Secrets:** Never commit `.env`, API keys, or credentials. Keep `.env.example` updated.
- **Contract Changes:** Any change to `contracts/` or `05_SHARED_API_CONTRACTS.md` requires review from all affected module owners.
