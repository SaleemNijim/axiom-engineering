[CmdletBinding()]
param(
    [string]$RepositoryUrl = "https://github.com/SaleemNijim/axiom-engineering.git"
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$logPath = Join-Path $root 'PUSH-TO-GITHUB.log'
$transcriptStarted = $false

try {
    try {
        Start-Transcript -Path $logPath -Append -Force | Out-Null
        $transcriptStarted = $true
    } catch {
        Write-Warning "Could not start transcript logging: $($_.Exception.Message)"
    }

    function Invoke-Git {
        param([Parameter(Mandatory = $true)][string[]]$GitArgs)
        Write-Host "`n> git $($GitArgs -join ' ')" -ForegroundColor DarkGray
        & git @GitArgs
        $code = $LASTEXITCODE
        if ($code -ne 0) {
            throw "Git command failed (exit $code): git $($GitArgs -join ' ')"
        }
    }

    function Get-GitConfigValue {
        param([Parameter(Mandatory = $true)][string]$Key)
        $value = & git config --get $Key 2>$null
        if ($LASTEXITCODE -ne 0 -or $null -eq $value) { return '' }
        return (($value | Out-String).Trim())
    }

    Write-Host "Axiom Engineering - GitHub upload" -ForegroundColor Cyan
    Write-Host "Workspace: $root"
    Write-Host "Repository: $RepositoryUrl"
    Write-Host "Log: $logPath"

    if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
        throw "Git is not installed or not on PATH. Install Git for Windows, reopen PowerShell, and retry."
    }
    Invoke-Git -GitArgs @('--version')

    Set-Location $root
    if (-not (Test-Path (Join-Path $root 'CLAUDE.md')) -or -not (Test-Path (Join-Path $root 'DOCS_ROOT'))) {
        throw "Wrong folder. Run this script from the Axiom-Engineering folder containing CLAUDE.md and DOCS_ROOT."
    }

    if ($RepositoryUrl -notmatch '^https://github\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+\.git$') {
        throw "RepositoryUrl must be an HTTPS GitHub .git URL."
    }

    # Initialize the extracted workspace only if needed.
    if (-not (Test-Path (Join-Path $root '.git'))) {
        Invoke-Git -GitArgs @('init', '-b', 'main')
    } else {
        $branch = (& git branch --show-current 2>$null | Out-String).Trim()
        if ($LASTEXITCODE -ne 0) { throw 'Could not determine the current Git branch.' }
        if ($branch -ne 'main') {
            $headCheck = & git rev-parse --verify HEAD 2>$null
            $hasCommit = ($LASTEXITCODE -eq 0 -and -not [string]::IsNullOrWhiteSpace(($headCheck | Out-String).Trim()))
            if (-not $hasCommit) {
                Invoke-Git -GitArgs @('branch', '-M', 'main')
            } else {
                throw "Existing Git repository has commits on branch '$branch'. This script will not rename an existing history."
            }
        }
    }

    # Do not silently overwrite a different origin.
    $remotes = @(& git remote)
    if ($LASTEXITCODE -ne 0) { throw 'Could not inspect Git remotes.' }
    if ($remotes -contains 'origin') {
        $currentOrigin = (& git remote get-url origin | Out-String).Trim()
        if ($LASTEXITCODE -ne 0) { throw 'Could not read origin URL.' }
        if ($currentOrigin -ne $RepositoryUrl) {
            throw "Origin already points to '$currentOrigin', not '$RepositoryUrl'. Review the remote before changing it."
        }
    } else {
        Invoke-Git -GitArgs @('remote', 'add', 'origin', $RepositoryUrl)
    }

    # Ensure Git can create a commit. Configure locally only if identity is missing.
    $gitName = Get-GitConfigValue -Key 'user.name'
    $gitEmail = Get-GitConfigValue -Key 'user.email'
    if ([string]::IsNullOrWhiteSpace($gitName)) {
        $gitName = Read-Host 'Git commit author name (for example, Saleem Nijim)'
        if ([string]::IsNullOrWhiteSpace($gitName)) { throw 'Git author name was not provided.' }
        Invoke-Git -GitArgs @('config', 'user.name', $gitName)
    }
    if ([string]::IsNullOrWhiteSpace($gitEmail)) {
        Write-Host 'Use your GitHub noreply email if you do not want your personal email exposed in commit metadata.' -ForegroundColor Yellow
        $gitEmail = Read-Host 'Git commit email'
        if ([string]::IsNullOrWhiteSpace($gitEmail)) { throw 'Git author email was not provided.' }
        Invoke-Git -GitArgs @('config', 'user.email', $gitEmail)
    }

    # Stage all non-ignored project files.
    Invoke-Git -GitArgs @('add', '--all')

    Write-Host "`nStaged summary:" -ForegroundColor Cyan
    & git diff --cached --stat
    if ($LASTEXITCODE -ne 0) { throw 'Could not read staged summary.' }

    Write-Host "`nStaged files:" -ForegroundColor Cyan
    & git diff --cached --name-only
    if ($LASTEXITCODE -ne 0) { throw 'Could not read staged file list.' }

    Write-Host "`nCurrent status:" -ForegroundColor Cyan
    & git status --short --branch
    if ($LASTEXITCODE -ne 0) { throw 'Could not read Git status.' }

    Write-Host "`nSafety check: the target GitHub repository should be PRIVATE and EMPTY." -ForegroundColor Yellow
    $confirm = Read-Host "Review the staged file list. Type PUSH to commit and upload to GitHub"
    if ($confirm -cne 'PUSH') {
        Write-Host 'Cancelled. Nothing was pushed. Staged files remain local.' -ForegroundColor Yellow
        return
    }

    $headOutput = & git rev-parse --verify HEAD 2>$null
    $hasHead = ($LASTEXITCODE -eq 0 -and -not [string]::IsNullOrWhiteSpace(($headOutput | Out-String).Trim()))
    & git diff --cached --quiet
    $diffExit = $LASTEXITCODE
    if ($diffExit -eq 1) {
        Invoke-Git -GitArgs @('commit', '-m', 'chore: establish Axiom engineering workspace')
    } elseif ($diffExit -ne 0) {
        throw 'Could not determine whether staged changes exist.'
    } elseif (-not $hasHead) {
        throw 'There is no commit and no staged content. Check whether files are ignored or whether you ran the script in the wrong folder.'
    } else {
        Write-Host 'No new staged changes; the existing local commit will be pushed.' -ForegroundColor Yellow
    }

    $localHead = (& git rev-parse HEAD | Out-String).Trim()
    if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($localHead)) { throw 'Could not determine local commit SHA.' }

    Write-Host "`nPushing commit $localHead ..." -ForegroundColor Cyan
    Write-Host 'Git may open a browser window for GitHub authentication.' -ForegroundColor Yellow
    Invoke-Git -GitArgs @('push', '--set-upstream', 'origin', 'main', '--verbose')

    # Verify that GitHub's main branch points to the same commit.
    $remoteLine = & git ls-remote --heads origin refs/heads/main
    if ($LASTEXITCODE -ne 0) { throw 'Push command returned success, but remote verification failed.' }
    $remoteHead = (($remoteLine | Select-Object -First 1) -split '\s+')[0]
    if ([string]::IsNullOrWhiteSpace($remoteHead)) {
        throw 'Push completed without an error, but GitHub main branch was not found. Check GitHub repository permissions and authentication.'
    }
    if ($remoteHead -ne $localHead) {
        throw "Remote verification mismatch. Local: $localHead ; GitHub: $remoteHead"
    }

    Write-Host "`nSUCCESS: GitHub main now points to $remoteHead" -ForegroundColor Green
    Write-Host ($RepositoryUrl -replace '\.git$', '')
}
catch {
    Write-Host "`nUPLOAD FAILED: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host 'No success is assumed. Review the command immediately above this message.' -ForegroundColor Yellow
    Write-Host "Diagnostic log: $logPath" -ForegroundColor Yellow
    Write-Host 'Do not delete .git or reset the repository before reviewing the error.' -ForegroundColor Yellow
    exit 1
}
finally {
    if ($transcriptStarted) {
        try { Stop-Transcript | Out-Null } catch {}
    }
}
