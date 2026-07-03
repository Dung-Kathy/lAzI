import { execSync } from "node:child_process";

const ports = [3000, 8787];

function freePortWindows(port) {
  let out = "";
  try {
    out = execSync(`netstat -ano | findstr ":${port}"`, { encoding: "utf8" });
  } catch {
    return;
  }

  const pids = new Set();
  for (const line of out.split(/\r?\n/)) {
    if (!line.includes("LISTENING")) continue;
    const pid = line.trim().split(/\s+/).at(-1);
    if (pid && pid !== "0") pids.add(pid);
  }

  for (const pid of pids) {
    try {
      execSync(`taskkill /PID ${pid} /F`, { stdio: "ignore" });
      console.log(`Freed port ${port} (PID ${pid})`);
    } catch {
      // Process may have already exited.
    }
  }
}

function freePortUnix(port) {
  try {
    execSync(`lsof -ti tcp:${port} | xargs -r kill -9`, { stdio: "ignore", shell: true });
    console.log(`Freed port ${port}`);
  } catch {
    // Nothing listening.
  }
}

for (const port of ports) {
  if (process.platform === "win32") freePortWindows(port);
  else freePortUnix(port);
}
