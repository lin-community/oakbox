# oakbox (橡盒) `v0.2.3`

**100% Pure-Lin (`[pure]`) two-in-one CLI and library** (`simbox` dual-core parity):

- **Half A · Linux-without-Mac iOS/macOS & Multi-Device Orchestrator**: built on `sysinfo@0.2.0`, `ssh@0.2.0`, and `vmm@0.2.0` for zero-VM iPhone simulator orchestration (`x86Sim`), SwiftUI-on-Linux (`xtool`), macOS KVM VMs (QMP/QCOW2), `turbo` cgroup v2 warm-pool, `host tune` auditing, plus Android (`adb`), OpenHarmony (`hdc`), and paired team Mac routing (dev/test on Linux; `sign`/`archive`/`release`/`kmp-link`/`xcode-asset` immutably routed to genuine Apple hardware).
- **Half B · 19-Tool AI Deterministic Verification Sandbox (`oakbox mcp`)**: content-addressed world snapshots, isolated forks, deterministic virtual clocks, loopback-only fault injection proxy, pure-Lin binary SQLite3 + WAL & `bplist00` semantic diffing, SHA-256-pinned invariant oracles, 1-minimal `ddmin` trace shrinking, and monotone history bisection.

10 acyclic subpackages, zero C FFI, zero external runtime dependencies, zero CDN links.

> **Verification boundary**: Only the `local` driver has live end-to-end verification on macOS / Linux / Windows CI. `linux-x86sim`, `linux-kvm-vm` (live `x86Sim`/`reims-vgpu`/`xtool`/QEMU KVM boot and cgroup v2 `freeze`), `android`, `mac-native`, `harmony`, `qemu-vm`, and physical iPhone flows are currently verified via **offline protocol / parser / mock / loopback tests**.

## Architecture (10 Acyclic Subpackages, Zero FFI)

| Package | Responsibility |
| --- | --- |
| `oakbox.kernel` | 13-step routing policy + immutable Apple-hardware guardrails, append-only CRC32+SHA-256 `FileJournal` device leases with revision/generation fencing, constant-time digest-only `GrantStore`, safe archive preflight & canonical dual hashing (`BLAKE3` + `SHA-256`). |
| `oakbox.world` | `OakError`, `.oaktrace` NDJSON codec, `VirtualClock` (with atomic `AdvanceIfExpected` CAS), `Redactor` + opaque/binary classifier, `<digest>.oakworld` `WorldStore`, `MultiWorld` atomic cuts, SplitMix64 SQLite WAL `CrashPlan`, `FaultEngine` (4,096 ring + cursor-gap), `CassetteRecorder` / `CassetteMatcher`, loopback HTTP/TCP `FaultProxy` / `TcpRelay` / `ReplayServer`, QMP JSON + `icount` RR `IcountLedger`. |
| `oakbox.verify` | Pure-Lin SQLite3 + WAL reader & read-only query evaluator, XML & `bplist00` Apple Plist parser, unified semantic `DiffWorlds` / `DiffPngBytes`, SHA-256-pinned `.oakspec` oracle (10 invariant kinds), differential `RunEquiv`, 1-minimal `ddmin` `ShrinkTrace`, and monotone `BisectHistory`. |
| `oakbox.drivers` | Unified `SandboxDriver` contract (`local`, `android`, `mac-native`, `harmony`, `qemu-vm`, `linux-x86sim`, `linux-kvm-vm`), host toolchain probing (`ProbeHostDrivers`), kernel-delegated `DriverRoute`, and `PlayMotion` sensor replay. |
| `oakbox.fabric` | `oakbox.toml` v1 parser & `FabricInit`, `FabricNodes`/`Route`/`Plan`/`Up`/`Status`/`Down`, `WorkflowList`/`Run`, dual-hashed `ArtifactStore`, `EvaluateSweep` + zero-CDN `RenderSweepHtml`, tamper-evident `.oakstate` archives, and `simlock`/`maestro`/`agent-device` interop helpers. |
| `oakbox.mesh` | Fail-closed `smart-http` `MeshBroker`, outbound-polling `MeshWorkerClient` (zero inbound ports), `0600` digest-only node store, one-time join codes, and RFC 9110 `ETag` / `304 Not Modified` frame sync. |
| `oakbox.mcp_server` | Newline-delimited JSON-RPC 2.0 MCP stdio server (`lin-community/mcp`, 1 MiB max line) exposing all 19 tools with `content`, `structuredContent`, `isError`, and automatic `Redactor` output scrubbing. |
| `oakbox.engine` | Pinned upstream engine baselines (`x86sim`, `reims-vgpu`, `xtool`, `qemu`), fail-closed SHA-256 install plans, atomic directory swaps with rollback, shared-lib argv inspection (`ldd`/`otool -L`), and `sysinfo@0.2.0` + `vmm@0.2.0` host virtualization auditing & zero-root shader-cache tuning. |
| `oakbox.x86sim` | Plain-word simulator presets (`iphone`, `ipad`, `watch`, `tv`, `vision`, `duo`), dry-run setup planning (never downloads Apple software), safe direct-argv builders, real PNG non-blank screenshot verification (`lin-community/image`), and `TurboPool` cgroup v2 freeze/thaw + `vmm` Mach-O 64-bit preflight. |
| `oakbox.vm_dev` | `vmm@0.2.0` VM profile registry & QCOW2 backing-chain validation, QMP `standby`/`wake`/`snapshot` session control, `ssh@0.2.0` config resolution & `MuxPool` `xcrun simctl` dispatch, SwiftUI-on-Linux scaffolding (`xtool`), policy-guarded `physical-ios`, and SHA-256 tamper-evident `acceptance` receipts. |

## CLI Quickstart

Build the standalone pure-Lin binary:

```bash
lin build --opt speed -o oakbox ./cmd/oakbox
```

Run the self-contained end-to-end demo and host readiness check:

```bash
./oakbox demo --json
./oakbox doctor --profile macos26-x64 --json
./oakbox profiles --json
./oakbox host tune --profile macos26-x64 --json
./oakbox setup iphone --dry-run --json
```

Linux-without-Mac iOS/macOS orchestration (`v0.2.3`):

```bash
# Engine baselines, host virtualization audit & zero-root shader cache
./oakbox engine status --json
./oakbox engine install --backend x86sim --dry-run --json
./oakbox host tune --profile macos26-x64 --apply --dir .oakbox --json

# Plain-word simulator setup, SwiftUI scaffolding (xtool), TurboPool & VM lifecycle
./oakbox new HelloOak --dir ./work --json
./oakbox run ./work/HelloOak --device iphone --dry-run --json
./oakbox turbo status --json
./oakbox vm create --name mac26 --profile macos26-x64 --json
./oakbox vm standby --name mac26 --json
./oakbox vm wake --name mac26 --json
./oakbox drivers overlay --profile macos27-arm64 --json
./oakbox acceptance verify --revision rev-020 --json
```

Common workflows:

```bash
# 1. Seal an immutable content-addressed world snapshot & fork it
./oakbox snap ./app-state --epoch-ms 1000 --json
./oakbox fork <64-hex-digest> experiment-1 --json

# 2. Diff two worlds semantically (SQLite3+WAL, JSON, TOML, YAML, Plist, PNG, HTTP)
./oakbox diff ./baseline ./candidate --json

# 3. Create & verify a SHA-256-pinned .oakspec invariant file
./oakbox init-spec . --json
./oakbox verify ./oakbox.oakspec ./candidate --baseline ./baseline --json

# 4. Differential equivalence, 1-minimal ddmin shrinking, and monotone bisection
./oakbox equiv --base-world ./base --work-dir ./work \
  --baseline-program ./old-app --candidate-program ./new-app --json
./oakbox shrink --base-world ./base --work-dir ./work \
  --trace ./trace.json --program ./repro-runner --retries 2 --json
./oakbox bisect ./history.json ./oakbox.oakspec --baseline ./base --json

# 5. Declarative oakbox.toml fabric, .oakstate fixtures, and zero-CDN sweep HTML
./oakbox fabric init . --name my-app --json
./oakbox fabric plan verify --json
./oakbox workflow run verify --json
./oakbox sweep oakbox.toml --html-out sweep-report.html --json
./oakbox state capture ./fixture ./fixture.oakstate --json
./oakbox state inspect ./fixture.oakstate --json
```

Exit codes are consistent across all commands: `0` pass, `1` semantic/diff/invariant/bisect/lease failure, `2` invalid input or execution error. Passing `--json` emits compact canonical JSON to `stdout` and concise human summaries to `stderr`.

## MCP Server Configuration (`oakbox mcp`)

Add `oakbox` to your MCP client configuration (Claude Code, Cursor, Codex, Antigravity, etc.):

```json
{
  "mcpServers": {
    "oakbox": {
      "command": "oakbox",
      "args": ["mcp", "--home", ".oakbox"]
    }
  }
}
```

### All 19 MCP Tools

| Category | Tool Name | Purpose |
| --- | --- | --- |
| Discovery | `oakbox_discover` | Report version, 19 tools, host probes, virtual clock, and active proxy/replay state |
| World & Fault | `world_snap` | Seal directory into `<digest>.oakworld` (`BLAKE3` + `SHA-256`) |
| World & Fault | `world_fork` | Create isolated writable fork from an immutable snapshot |
| World & Fault | `fault_arm` | Arm loopback-only HTTP/1.1 `FaultProxy` with SplitMix64 rules & cassette recording |
| World & Fault | `clock_advance` | Advance/set/freeze virtual clock with atomic `expected_ms` CAS |
| World & Fault | `fault_events` | Drain 4,096-event ring buffer with cursor-gap detection & optional cassette export |
| World & Fault | `fault_replay` | Start loopback offline HTTP/1.1 cassette replay server |
| World & Fault | `fault_stop` | Stop active fault proxy / replay server and optionally flush cassette |
| Verification | `oakbox_diff` | Unified semantic diff across SQLite3+WAL, JSON, TOML, YAML, Plist, PNG, HTTP |
| Verification | `oakbox_verify` | Evaluate SHA-256-pinned `.oakspec` (10 invariant kinds) |
| Verification | `oakbox_equiv` | Differential baseline vs candidate equivalence run |
| Verification | `oakbox_shrink` | 1-minimal Zeller `ddmin` trace shrinking with retry stability |
| Verification | `oakbox_bisect` | Monotone pinned `history.json` bisection with boundary recheck |
| Drivers | `driver_route` | Route `StepKind` across nodes enforcing Apple-hardware guardrails |
| Drivers | `driver_devices` | Probe host toolchains with provenance, licensing, and limits notices |
| Drivers | `driver_capture` | Capture driver snapshot under fenced `FileJournal` lease |
| Drivers | `driver_restore` | Restore snapshot under offline-restore `FileJournal` lease |
| Drivers | `driver_teardown` | Release driver lease with revision + generation fencing |
| Drivers | `driver_reconcile` | Reconcile expired leases and cooldown windows |

## Honest Driver Matrix & Verification Status

| Driver | Host Toolchain | Provenance | Verification Level | Notes & Limits |
| --- | --- | --- | --- | --- |
| `local` | Built-in Pure-Lin (`WorldStore`) | `local-host` | **Live-verified** (native + `wasm32-wasi`) | Always available, zero external binaries required |
| `linux-x86sim` | `x86sim`, `reims-vgpu`, `xtool` | `linux-emulated` | **Offline/mock-verified** (argv, PNG, `TurboPool`, Mach-O) | Linux x86_64 `dev-run`/`build`/`test`/`verify`/`boot` without Mac; user supplies runtime; **cannot** run Apple signing/release |
| `linux-kvm-vm` | `qemu-system-x86_64` + KVM + QMP + SSH | `linux-kvm` | **Offline/mock-verified** (QCOW2, QMP, `ssh.MuxPool`) | Linux KVM VM orchestration for `dev-run`/`build`/`test`/`verify`/`boot`; signing/release still requires genuine Apple hardware |
| `android` | `adb`, `emulator` | `linux-emulated` / `physical-device` | **Offline/mock-verified** (direct argv & output parsing) | Live capture/restore requires Android SDK on `PATH` and running emulator/device |
| `mac-native` | `xcrun simctl`, `xcodebuild` | `apple-hardware` | **Offline/mock-verified** (live requires macOS hardware) | **Genuine Apple hardware only**; mandatory for `sign`, `archive`, `release`, `kmp-link`, `xcode-asset` |
| `harmony` | `hdc` | `harmony-device` | **Offline/mock-verified** (direct argv & output parsing) | Live execution requires HarmonyOS SDK `hdc` on `PATH` |
| `qemu-vm` | `qemu-system-x86_64` / `aarch64` | `linux-kvm` / `linux-emulated` | **Offline/mock-verified** (QMP JSON + `icount` RR ledger) | Deterministic RR requires TCG `icount` and single vCPU |

### Apple Hardware, Upstream Attributions & Zero-Bundled-Assets Policy

In accordance with Apple's macOS and Xcode Software License Agreements, `oakbox` **never bundles or downloads** Apple software, SDKs, or simulator runtimes. `oakbox.kernel` enforces an **immutable routing guardrail**: the 5 mandatory Apple-hardware steps — `sign`, `archive`, `release`, `kmp-link`, and `xcode-asset` — always require `Provenance.AppleHardware` and fail closed with `RouteDecision.ProvenanceRefused` on `linux-x86sim`, `linux-kvm-vm`, or any other non-Apple node, regardless of user policy overrides. See [NOTICE.md](NOTICE.md) for upstream attributions (`x86Sim`, `reims-vgpu`, `xtool`, `QEMU`) and licensing boundaries.

## Security & Hygiene Guarantees

- **100% Pure-Lin (`[pure]`)**: zero `std.ffi`, zero `@Extern`, zero `@Link`, builds cleanly for `wasm32-wasi` and `x86_64-linux --no-libc`.
- **Loopback SSRF Allowlist**: `FaultProxy`, `TcpRelay`, `ReplayServer`, and default `MeshBroker` restrict targets to `127.0.0.1`, `localhost`, and `::1`.
- **Secret Redaction**: `Redactor` automatically scrubs `Authorization`, `Cookie`, `Set-Cookie`, `X-Api-Key`, `token`, `secret`, `password`, and related keys across cassettes, `.oakstate` archives, MCP tool outputs, and CLI `--json` outputs.
- **Fail-Closed Verification**: `.oakspec` and `history.json` require SHA-256 pins; `FileJournal` uses CRC32+SHA-256 hash chains and never truncates corrupt logs; `GrantStore` and `MeshBroker` store only 32-byte SHA-256 token digests compared in constant time.

## Benchmarks

Measured with `lin bench --opt speed --time 100ms --samples 3 .` (Lin `0.22.0`, `aarch64-macos`):

| Benchmark | Median | Throughput | B/op | allocs/op |
| --- | ---: | ---: | ---: | ---: |
| `BenchKernelHashDual4KB` | `5.0 us` | `787.4 MB/s` | `126 B` | `2` |
| `BenchKernelHashCanonicalJson` | `7.3 us` | `32.9 MB/s` | `1.1 KB` | `16` |
| `BenchKernelPreflightArchive64` | `38.6 us` | — | `11.2 KB` | `140` |
| `BenchWorldStoreSnap16Files` | `644.7 us` | — | `266.0 KB` | `544` |
| `BenchWorldDiffJsonSemantic` | `148.3 us` | — | `70.8 KB` | `253` |
| `BenchFaultEngineEvaluate` | `1.9 us` | — | `759 B` | `10` |
| `BenchRedactorScrubText` | `6.2 us` | `24.7 MB/s` | `1.4 KB` | `25` |
| `BenchQmpResponseParse` | `3.8 us` | `16.3 MB/s` | `1.7 KB` | `12` |

## License

Apache-2.0
