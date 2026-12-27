$ErrorActionPreference = 'Stop'
$base = Split-Path $PSScriptRoot -Parent
$rows = @(
  '00-main|main|TODO.md'
  '01-passive-tree|feature/passive-tree|build/passive-tree/HANDOFF.md'
  '02-mechanics|feature/mechanics|research/mechanics/HANDOFF.md'
  '03-ascendancy|feature/ascendancy|build/ascendancy/HANDOFF.md'
  '04-skills|feature/skills|build/skills/HANDOFF.md'
  '05-equipment|feature/equipment|build/equipment/HANDOFF.md'
  '06-defence|feature/defence|build/defence/HANDOFF.md'
  '07-testing|feature/testing|tests/HANDOFF.md'
)
foreach ($row in $rows) {
  $name, $branch, $file = $row.Split('|')
  $dir = if ($branch -eq 'main') { $base } else { Join-Path "$base-worktrees" $name }
  $top = git -C $dir rev-parse --show-toplevel
  if (!$top -or ([IO.Path]::GetFullPath($top) -ne $dir)) { throw "Path: $dir" }
  if ((git -C $dir branch --show-current) -ne $branch) { throw "Branch: $dir" }
  $gitDir = git -C $dir rev-parse --path-format=absolute --git-common-dir
  if ([IO.Path]::GetFullPath($gitDir) -ne (Join-Path $base '.git')) { throw "Repository: $dir" }
  foreach ($item in @('AGENTS.md','BUILD.md','README.md','TODO.md',"prompts/$name.md",$file)) {
    if (!(Test-Path -LiteralPath (Join-Path $dir $item) -PathType Leaf)) { throw "$dir/$item" }
  }
  $changes = @(git -C $dir status --porcelain)
  if ($LASTEXITCODE) { throw "Status: $dir" }
  "OK $branch changes=$($changes.Count)"
}
