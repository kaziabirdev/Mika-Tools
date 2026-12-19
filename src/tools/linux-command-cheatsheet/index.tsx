import { RefTool, type RefEntry } from '../../components/reftool';

const ENTRIES: RefEntry[] = [
 {
  "title": "List files (long)",
  "code": "ls -la",
  "desc": "All files with permissions, owner, size.",
  "group": "Files",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Change directory",
  "code": "cd /path  \u00b7  cd ..  \u00b7  cd ~",
  "desc": "Move around the filesystem.",
  "group": "Files",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Current directory",
  "code": "pwd",
  "desc": "Print working directory.",
  "group": "Files",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Copy",
  "code": "cp -r source dest",
  "desc": "Copy files/directories recursively.",
  "group": "Files",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Move / rename",
  "code": "mv old new",
  "desc": "Move or rename.",
  "group": "Files",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Delete",
  "code": "rm file  \u00b7  rm -rf dir",
  "desc": "Remove (recursive+force for dirs \u2014 careful).",
  "group": "Files",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Make directory",
  "code": "mkdir -p a/b/c",
  "desc": "Create nested directories.",
  "group": "Files",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Find files",
  "code": "find . -name \"*.log\" -mtime -7",
  "desc": "Find by name, modified in last 7 days.",
  "group": "Search",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Search text",
  "code": "grep -rn \"pattern\" .",
  "desc": "Recursive search with line numbers.",
  "group": "Search",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Disk usage",
  "code": "du -sh * | sort -h",
  "desc": "Size of each item, sorted.",
  "group": "System",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Free disk space",
  "code": "df -h",
  "desc": "Filesystem usage, human readable.",
  "group": "System",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Memory",
  "code": "free -h",
  "desc": "RAM and swap usage.",
  "group": "System",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Processes",
  "code": "ps aux | grep name",
  "desc": "Find running processes.",
  "group": "System",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Kill process",
  "code": "kill <pid>  \u00b7  kill -9 <pid>",
  "desc": "Terminate (9 = force).",
  "group": "System",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Permissions",
  "code": "chmod 755 file  \u00b7  chmod +x script.sh",
  "desc": "Set read/write/execute bits.",
  "group": "Permissions",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Ownership",
  "code": "chown user:group file",
  "desc": "Change owner (often needs sudo).",
  "group": "Permissions",
  "keywords": "linux terminal bash"
 },
 {
  "title": "View file",
  "code": "cat file  \u00b7  less file  \u00b7  head -n 50 file",
  "desc": "Print / page / first lines.",
  "group": "Files",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Follow log",
  "code": "tail -f /var/log/syslog",
  "desc": "Stream appended lines live.",
  "group": "System",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Archive (tar.gz)",
  "code": "tar -czf out.tar.gz dir/",
  "desc": "Create compressed archive.",
  "group": "Archives",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Extract tar.gz",
  "code": "tar -xzf out.tar.gz",
  "desc": "Extract archive.",
  "group": "Archives",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Zip / unzip",
  "code": "zip -r out.zip dir/  \u00b7  unzip out.zip",
  "desc": "Create / extract zip.",
  "group": "Archives",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Download file",
  "code": "curl -LO https://example.com/file.zip",
  "desc": "Download keeping the filename.",
  "group": "Network",
  "keywords": "linux terminal bash"
 },
 {
  "title": "HTTP request",
  "code": "curl -i https://example.com",
  "desc": "Headers + body of a request.",
  "group": "Network",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Ports in use",
  "code": "ss -tulpn",
  "desc": "Listening TCP/UDP ports with processes.",
  "group": "Network",
  "keywords": "linux terminal bash"
 },
 {
  "title": "SSH connect",
  "code": "ssh user@host -p 22",
  "desc": "Remote shell.",
  "group": "Network",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Copy over SSH",
  "code": "scp file user@host:/path/",
  "desc": "Secure copy to a server.",
  "group": "Network",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Environment",
  "code": "env  \u00b7  echo $PATH  \u00b7  export X=1",
  "desc": "Show/set environment variables.",
  "group": "Shell",
  "keywords": "linux terminal bash"
 },
 {
  "title": "History",
  "code": "history  \u00b7  !!  \u00b7  Ctrl+R",
  "desc": "Past commands; repeat last; search.",
  "group": "Shell",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Pipe & redirect",
  "code": "cmd > out.txt 2>&1  \u00b7  cmd | grep x",
  "desc": "Redirect output; pipe to next command.",
  "group": "Shell",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Background job",
  "code": "cmd &  \u00b7  jobs  \u00b7  fg",
  "desc": "Run in background; list; foreground.",
  "group": "Shell",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Symlink",
  "code": "ln -s target linkname",
  "desc": "Create a symbolic link.",
  "group": "Files",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Text replace",
  "code": "sed -i 's/old/new/g' file",
  "desc": "In-place find & replace.",
  "group": "Text",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Column extract",
  "code": "awk '{print $1}' file",
  "desc": "Print first field of each line.",
  "group": "Text",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Count lines",
  "code": "wc -l file",
  "desc": "Line/word/byte counts.",
  "group": "Text",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Sort unique",
  "code": "sort file | uniq -c | sort -nr",
  "desc": "Count occurrences, most frequent first.",
  "group": "Text",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Service control",
  "code": "systemctl status|restart|enable nginx",
  "desc": "Manage systemd services.",
  "group": "System",
  "keywords": "linux terminal bash"
 },
 {
  "title": "Package install (Debian)",
  "code": "sudo apt update && sudo apt install pkg",
  "desc": "Update index and install.",
  "group": "System",
  "keywords": "linux terminal bash"
 }
];

export default function LinuxCheatsheet() {
  return <RefTool entries={ENTRIES} placeholder="Search linux commands — e.g. find, grep, ports…" />;
}
