# GitHub Issue Import Guide (`gh` CLI)

## Prerequisites Verified
- `gh` CLI installed (`v2.108.0`)
- Authenticated as `Rakshadevaraju08`
- Target repository: `Rakshadevaraju08/Rakshak`

> [!IMPORTANT]
> **Do not run issue creation** until the user approves the final issue list and provides the GitHub username mapping for `Member 1` through `Member 5`.

## Idempotent Import (PowerShell)
Once approved, run:
```powershell
$existing = gh issue list --repo Rakshadevaraju08/Rakshak --limit 200 --json title | ConvertFrom-Json | Select-Object -ExpandProperty title
$data = Get-Content .\issues.json | ConvertFrom-Json
foreach ($issue in $data.issues) {
    $fullTitle = "[$($issue.key)] $($issue.title)"
    if ($existing -contains $fullTitle) {
        Write-Host "SKIP (exists): $fullTitle"
        continue
    }
    $labels = $issue.labels -join ","
    gh issue create --repo Rakshadevaraju08/Rakshak --title $fullTitle --body "Module: $($issue.member) | Priority: $($issue.priority) | Dependencies: $($issue.dependencies -join ', ')" --label $labels
}
```
