import { RefTool, type RefEntry } from '../../components/reftool';

const ENTRIES: RefEntry[] = [
 {
  "title": "Clone a repository",
  "code": "git clone <url>",
  "desc": "Download a repository and its history.",
  "group": "Basics",
  "keywords": "git"
 },
 {
  "title": "Status",
  "code": "git status",
  "desc": "Show changed, staged and untracked files.",
  "group": "Basics",
  "keywords": "git"
 },
 {
  "title": "Stage files",
  "code": "git add <file>  /  git add .",
  "desc": "Stage changes for the next commit.",
  "group": "Basics",
  "keywords": "git"
 },
 {
  "title": "Commit",
  "code": "git commit -m \"message\"",
  "desc": "Record staged changes.",
  "group": "Basics",
  "keywords": "git"
 },
 {
  "title": "Commit all tracked",
  "code": "git commit -am \"message\"",
  "desc": "Stage tracked changes and commit in one step.",
  "group": "Basics",
  "keywords": "git"
 },
 {
  "title": "Push",
  "code": "git push origin <branch>",
  "desc": "Upload commits to the remote.",
  "group": "Remote",
  "keywords": "git"
 },
 {
  "title": "Pull",
  "code": "git pull",
  "desc": "Fetch and merge remote changes.",
  "group": "Remote",
  "keywords": "git"
 },
 {
  "title": "Fetch",
  "code": "git fetch origin",
  "desc": "Download remote changes without merging.",
  "group": "Remote",
  "keywords": "git"
 },
 {
  "title": "Add remote",
  "code": "git remote add origin <url>",
  "desc": "Link a local repo to a remote.",
  "group": "Remote",
  "keywords": "git"
 },
 {
  "title": "List remotes",
  "code": "git remote -v",
  "desc": "Show remote names and URLs.",
  "group": "Remote",
  "keywords": "git"
 },
 {
  "title": "Create branch",
  "code": "git branch <name>",
  "desc": "Create a branch at the current commit.",
  "group": "Branches",
  "keywords": "git"
 },
 {
  "title": "Switch branch",
  "code": "git switch <name>",
  "desc": "Move to an existing branch.",
  "group": "Branches",
  "keywords": "git"
 },
 {
  "title": "Create + switch",
  "code": "git switch -c <name>",
  "desc": "Create and switch in one step.",
  "group": "Branches",
  "keywords": "git"
 },
 {
  "title": "List branches",
  "code": "git branch -a",
  "desc": "Local and remote-tracking branches.",
  "group": "Branches",
  "keywords": "git"
 },
 {
  "title": "Delete branch",
  "code": "git branch -d <name>",
  "desc": "Delete a merged branch (-D forces).",
  "group": "Branches",
  "keywords": "git"
 },
 {
  "title": "Merge branch",
  "code": "git merge <name>",
  "desc": "Merge another branch into the current one.",
  "group": "Branches",
  "keywords": "git"
 },
 {
  "title": "Rebase",
  "code": "git rebase main",
  "desc": "Replay your commits on top of main.",
  "group": "Branches",
  "keywords": "git"
 },
 {
  "title": "Log (compact)",
  "code": "git log --oneline --graph --all",
  "desc": "Visual one-line history.",
  "group": "History",
  "keywords": "git"
 },
 {
  "title": "Show a commit",
  "code": "git show <hash>",
  "desc": "Diff and metadata of one commit.",
  "group": "History",
  "keywords": "git"
 },
 {
  "title": "Diff unstaged",
  "code": "git diff",
  "desc": "Changes not yet staged.",
  "group": "History",
  "keywords": "git"
 },
 {
  "title": "Diff staged",
  "code": "git diff --staged",
  "desc": "Changes staged for commit.",
  "group": "History",
  "keywords": "git"
 },
 {
  "title": "Blame",
  "code": "git blame <file>",
  "desc": "Who changed each line, and when.",
  "group": "History",
  "keywords": "git"
 },
 {
  "title": "Undo last commit (keep changes)",
  "code": "git reset --soft HEAD~1",
  "desc": "Move HEAD back, keep changes staged.",
  "group": "Undo",
  "keywords": "git"
 },
 {
  "title": "Discard file changes",
  "code": "git restore <file>",
  "desc": "Restore file to the last committed version.",
  "group": "Undo",
  "keywords": "git"
 },
 {
  "title": "Unstage",
  "code": "git restore --staged <file>",
  "desc": "Remove from staging, keep edits.",
  "group": "Undo",
  "keywords": "git"
 },
 {
  "title": "Revert a commit",
  "code": "git revert <hash>",
  "desc": "New commit that undoes an old one (safe for shared history).",
  "group": "Undo",
  "keywords": "git"
 },
 {
  "title": "Amend last commit",
  "code": "git commit --amend",
  "desc": "Fix the last commit message/content.",
  "group": "Undo",
  "keywords": "git"
 },
 {
  "title": "Stash changes",
  "code": "git stash push -m \"wip\"",
  "desc": "Shelve uncommitted changes.",
  "group": "Stash",
  "keywords": "git"
 },
 {
  "title": "Restore stash",
  "code": "git stash pop",
  "desc": "Re-apply the latest stash and drop it.",
  "group": "Stash",
  "keywords": "git"
 },
 {
  "title": "Tag a release",
  "code": "git tag -a v1.0 -m \"Release\" && git push origin v1.0",
  "desc": "Annotated tag, pushed to remote.",
  "group": "Tags",
  "keywords": "git"
 },
 {
  "title": "Cherry-pick",
  "code": "git cherry-pick <hash>",
  "desc": "Copy one commit onto the current branch.",
  "group": "History",
  "keywords": "git"
 },
 {
  "title": "Clean untracked",
  "code": "git clean -fd",
  "desc": "Delete untracked files/dirs (careful!).",
  "group": "Undo",
  "keywords": "git"
 },
 {
  "title": "Config identity",
  "code": "git config --global user.name \"Name\"",
  "desc": "Set commit author name (also user.email).",
  "group": "Config",
  "keywords": "git"
 },
 {
  "title": "Ignore file locally",
  "code": "echo \"file\" >> .git/info/exclude",
  "desc": "Ignore without committing .gitignore.",
  "group": "Config",
  "keywords": "git"
 }
];

export default function GitCheatsheet() {
  return <RefTool entries={ENTRIES} placeholder="Search git commands — e.g. undo, branch, stash…" />;
}
