"""Compatibility launcher for the React textbook's local Vite server."""
from pathlib import Path
import shutil
import subprocess
import sys


def main():
    root = Path(__file__).resolve().parent
    npm = shutil.which("npm")
    if not npm:
        sys.exit("Install Node.js 22.12+ (or Node 24), then run npm install in this folder.")
    if not (root / "node_modules" / "vite").exists():
        sys.exit("Run npm install in this folder first, then reopen the textbook.")
    command = [npm, "start"]
    if "--no-browser" not in sys.argv:
        command += ["--", "--open", "/#lesson/1"]
    # Keep port 4173: changing the origin makes existing browser notes inaccessible.
    try:
        return subprocess.call(command, cwd=root)
    except KeyboardInterrupt:
        return 0


if __name__ == "__main__":
    sys.exit(main())
