import { spawnSync } from "node:child_process";

function runDocker(args) {
  return spawnSync("docker", args, {
    encoding: "utf8",
    timeout: 5000,
    windowsHide: true,
  });
}

function fail() {
  console.error(
    "Integration tests require an available local Docker runtime. No container was started and no database was contacted.",
  );
  process.exit(1);
}

const version = runDocker(["--version"]);
if (version.error || version.status !== 0) {
  fail();
}

if (process.env.DOCKER_HOST && process.env.DOCKER_CONTEXT) {
  fail();
}

let dockerHost = process.env.DOCKER_HOST;
if (!dockerHost) {
  let context = process.env.DOCKER_CONTEXT;
  if (!context) {
    const currentContext = runDocker(["context", "show"]);
    if (currentContext.error || currentContext.status !== 0) {
      fail();
    }
    context = currentContext.stdout.trim();
  }

  const inspectedContext = runDocker([
    "context",
    "inspect",
    context,
    "--format",
    '{{(index .Endpoints "docker").Host}}',
  ]);
  if (inspectedContext.error || inspectedContext.status !== 0) {
    fail();
  }
  dockerHost = inspectedContext.stdout.trim();
}

const isLocalPipe = /^(npipe:\/\/|unix:\/\/)/i.test(dockerHost);
const isLoopbackTcp =
  /^tcp:\/\/(localhost|127(?:\.\d{1,3}){3}|\[::1\])(?::\d+)?$/i.test(
    dockerHost,
  );
if (!isLocalPipe && !isLoopbackTcp) {
  fail();
}

const daemon = runDocker(["info", "--format", "{{.ServerVersion}}"]);
if (daemon.error || daemon.status !== 0 || !daemon.stdout.trim()) {
  fail();
}
