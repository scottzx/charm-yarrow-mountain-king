import { execSync } from "node:child_process";
import { existsSync, renameSync } from "node:fs";

execSync("npx vite build --config vite.xhs.config.ts", {
  stdio: "inherit",
  cwd: "/workspace",
});

if (existsSync("/workspace/dist-xhs/xhs.html")) {
  renameSync("/workspace/dist-xhs/xhs.html", "/workspace/dist-xhs/index.html");
}

execSync(
  `python3 - <<'PY'
import os, zipfile
root = "/workspace/dist-xhs"
out = "/workspace/public/diancha-xhs.zip"
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for dirpath, _, files in os.walk(root):
        for name in files:
            full = os.path.join(dirpath, name)
            z.write(full, os.path.relpath(full, root))
print("wrote", out, os.path.getsize(out), "bytes")
PY`,
  { stdio: "inherit" },
);

console.log("packed public/diancha-xhs.zip");
