# Claude Control Center

A local dashboard and background service for watching the Claude Code sessions running on your machine, and for answering their permission prompts and questions from your phone. It runs entirely on your computer and never reads conversation content.

## Repository layout

```
claude-control-center/
└── code/               The service: HTTP server, CLI (ccc), hook scripts, dashboard UI
    ├── bin/ccc.mjs     Command-line installer and manager
    ├── src/            TypeScript sources
    ├── dist/           Compiled server (TypeScript output)
    ├── hooks/          Hook scripts that Claude Code runs and that report to the service
    └── public/         Dashboard (plain HTML, CSS, JavaScript; no build step)
```

`code/src/` holds the TypeScript sources and `code/dist/` the compiled server, so the service runs without a build step. After changing the sources, run `npm run build` (or `npm run typecheck`) in `code/`.

## Features

- Live list of every Claude Code session owned by your user: project, working directory, state, uptime, CPU and memory
- Session registry with states: working, waiting for permission, waiting for a question, idle, exited
- Approve or deny permission requests from the dashboard, with risk flags for things like `sudo`, recursive deletes and force pushes
- Answer questions Claude asks (the AskUserQuestion tool) remotely
- Resume ended sessions in a terminal window
- Phone pairing over your local network or Tailscale
- Audit log of every decision

Nothing is approved automatically. A request that goes unanswered expires and Claude falls back to its normal terminal prompt.

## Prerequisites

- Linux (process discovery reads `/proc`; the service installs as a systemd user unit)
- Node.js 20 or newer
- Claude Code installed and on your `PATH` (needed for Resume)
- Optional: Tailscale, to reach the dashboard from your phone away from home

## Setup

### Install as a background service

```bash
cd code
npm install                       # installs the Agent SDK dependency
npm pack                          # creates claude-control-center-<version>.tgz
npm install -g ./claude-control-center-0.1.0.tgz
ccc install                       # registers and starts the systemd user service, prints a phone pairing URL
```

Open http://127.0.0.1:8600 on the machine, or scan the pairing URL on your phone.

### Run directly, without the service

```bash
cd code
npm install
CCC_DATA_DIR=./data node dist/server.js
```

### The `ccc` command

| Command | Purpose |
| --- | --- |
| `ccc install [--hooks\|--no-hooks]` | Install and start the service. `--hooks` also registers the Claude Code hooks (your settings file is backed up first). |
| `ccc start`, `ccc stop`, `ccc restart` | Control the service |
| `ccc status` | Service status |
| `ccc logs [-f]` | View or follow logs |
| `ccc pair` | Print the phone pairing URL |
| `ccc doctor` | Check Node, Claude Code, data directory, service and hooks |
| `ccc hooks install`, `ccc hooks remove` | Add or remove the hooks in `~/.claude/settings.json` |
| `ccc uninstall [--hooks] [--purge]` | Remove the service. `--purge` also deletes stored data. |

### Hooks

Remote approvals, session tracking and remote answers need Claude Code hooks. They are opt-in and only affect sessions started after you enable them:

```bash
ccc hooks install
```

The full list of hooks and what each one forwards is in `code/hooks/hooks.manifest.json`. The long README in [`code/README.md`](code/README.md) explains the permission, lifecycle and question flows in detail.

## Environment variables

All optional, and read from the process environment (there is no `.env` loader). See [`code/.env.example`](code/.env.example) for the full list with defaults.

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8600` | Dashboard port |
| `HOST` | loopback plus Tailscale | Override the bind address |
| `CCC_DATA_DIR` | `~/.local/share/claude-control-center` | Auth secret, registry, audit logs |
| `CCC_CLAUDE_BIN` | found on `PATH` | Claude Code executable used for Resume |
| `CCC_TERMINAL_BIN` | `gnome-terminal` | Terminal used to open resumed sessions |
| `CCC_URL` | `http://127.0.0.1:8600` | Where the hooks send events |
| `CCC_WAIT_MS` | `60000` | How long a permission prompt waits for the dashboard |
| `CCC_QUESTION_WAIT_MS` | `120000` | Same, for questions |

## Security notes

- The dashboard binds to loopback and, if present, your Tailscale interface. It is not exposed to the wider network.
- Phone access uses a pairing secret stored in the data directory.
- Hooks forward metadata only. Prompt text and assistant replies are stripped before anything leaves the hook.
