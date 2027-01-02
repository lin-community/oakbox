# oakbox（橡盒）`v0.2.2`

**100% 纯 Lin（`[pure]`）一盒两用 CLI 与库**（完整对标 `simbox` 双主线）：

- **A 面 · Linux 免 Mac 跑 iOS/macOS 与多端设备编排**：基于 `sysinfo@0.2.0`、`ssh@0.2.0`、`vmm@0.2.0` 提供零 VM iPhone 模拟器编排（`x86Sim`）、SwiftUI-on-Linux（`xtool`）、macOS KVM 虚拟机（QMP/QCOW2）、`turbo` cgroup v2 温池、`host tune` 宿主机调优，以及 Android（`adb`）、OpenHarmony（`hdc`）与真 Mac 合规路由（开发/测试放 Linux，签名/归档/发布强制路由真实 Apple 硬件）。
- **B 面 · 19 工具 AI 确定性验证沙盒（`oakbox mcp`）**：提供内容寻址世界快照、隔离分叉、确定性虚拟时钟、仅限回环的故障注入代理、纯 Lin 二进制 SQLite3 + WAL 与 `bplist00` 语义 Diff、SHA-256 锁定不变量预言机、1-极小 `ddmin` 轨迹最小化与单调历史二分定位。

全仓由 10 个无环子包构成，零 C FFI、零外部运行时依赖、零 CDN 外链。

> **实测边界声明**：当前 `local` 驱动已在 macOS / Linux / Windows CI 完成真机端到端验证；`linux-x86sim`、`linux-kvm-vm`（真实 `x86Sim`/`reims-vgpu`/`xtool`/QEMU KVM 启动与 cgroup v2 `freeze`）、`android`、`mac-native`、`harmony`、`qemu-vm` 及物理 iPhone 联调目前为**离线协议 / 解析器 / Mock / 回环测试通过**。

## 架构概览（10 个严格无环子包 DAG，零 FFI）

| 子包 | 核心能力 |
| --- | --- |
| `oakbox.kernel` | 13 种 `StepKind` 路由策略与不可变 Apple 硬件护栏、CRC32+SHA-256 追加式 `FileJournal` 设备租约（revision/generation 围栏）、常量时间仅摘要 `GrantStore`、安全归档预检与规范 JSON 双哈希（`BLAKE3` + `SHA-256`）。 |
| `oakbox.world` | `OakError`、`.oaktrace` NDJSON 编解码、`VirtualClock`（含原子 CAS `AdvanceIfExpected`）、`Redactor` 敏感信息脱敏与不透明载荷分类、`<digest>.oakworld` `WorldStore`、`MultiWorld` 多参与者原子切分、SplitMix64 SQLite WAL `CrashPlan`、`FaultEngine`（4,096 环形缓冲与游标断层检测）、`CassetteRecorder` / `CassetteMatcher`、回环 HTTP/TCP `FaultProxy` / `TcpRelay` / `ReplayServer`，以及 QMP JSON + `icount` RR `IcountLedger`。 |
| `oakbox.verify` | 纯 Lin SQLite3 + WAL 读取器与只读查询求值器、XML 与 `bplist00` Plist 解析、统一语义 `DiffWorlds` / `DiffPngBytes`、SHA-256 锁定 `.oakspec` 预言机（10 类不变量）、差分等价验证 `RunEquiv`、1-极小 `ddmin` `ShrinkTrace`、单调历史二分 `BisectHistory`。 |
| `oakbox.drivers` | 统一 `SandboxDriver` 契约（`local`、`android`、`mac-native`、`harmony`、`qemu-vm`、`linux-x86sim`、`linux-kvm-vm`）、宿主机工具链探测 `ProbeHostDrivers`、内核委托 `DriverRoute` 与 `PlayMotion` 传感器回放。 |
| `oakbox.fabric` | `oakbox.toml` v1 解析与 `FabricInit`、`FabricNodes`/`Route`/`Plan`/`Up`/`Status`/`Down`、`WorkflowList`/`Run`、双哈希 `ArtifactStore`、`EvaluateSweep` + 零 CDN `RenderSweepHtml`、防篡改 `.oakstate` 夹具包，以及 `simlock`/`maestro`/`agent-device` 互操作助手。 |
| `oakbox.mesh` | 默认拒绝（fail-closed）`smart-http` `MeshBroker`、零入站端口出站轮询 `MeshWorkerClient`、`0600` 仅摘要节点存储、一次性 join code，以及 RFC 9110 `ETag` / `304 Not Modified` 帧同步。 |
| `oakbox.mcp_server` | 基于 `lin-community/mcp` 的行分隔 JSON-RPC 2.0 MCP stdio 服务器（1 MiB 最大行长），暴露全部 19 个工具，统一返回 `content` + `structuredContent` + `isError` 并自动经 `Redactor` 脱敏。 |
| `oakbox.engine` | 上游引擎兼容基线（`x86sim`、`reims-vgpu`、`xtool`、`qemu`）、SHA-256 fail-closed 安装计划、原子目录切换与回滚、动态库检查（`ldd`/`otool -L`），以及基于 `sysinfo@0.2.0` + `vmm@0.2.0` 的宿主机虚拟化审计与零 root 着色器缓存调优。 |
| `oakbox.x86sim` | 口语化设备预设（`iphone`、`ipad`、`watch`、`tv`、`vision`、`duo`）、只读 dry-run 安装规划（绝不下载 Apple 软件）、安全直传 `argv` 构造器、`lin-community/image` 真 PNG 非空白截图校验，以及 `TurboPool` cgroup v2 冻结/解冻与 `vmm` Mach-O 64 位预检。 |
| `oakbox.vm_dev` | `vmm@0.2.0` VM 规格注册与 QCOW2 后备链校验、QMP `standby`/`wake`/`snapshot` 会话控制、`ssh@0.2.0` 配置解析与 `MuxPool` `xcrun simctl` 调度、`xtool` SwiftUI 脚手架、受策略护栏保护的 `physical-ios` 与防篡改 SHA-256 `acceptance` 验收凭据。 |

## CLI 快速上手

编译独立纯 Lin 二进制：

```bash
lin build --opt speed -o oakbox ./cmd/oakbox
```

运行内置端到端演示与宿主机环境自检：

```bash
./oakbox demo --json
./oakbox doctor --profile macos26-x64 --json
./oakbox profiles --json
./oakbox host tune --profile macos26-x64 --json
./oakbox setup iphone --dry-run --json
```

Linux 无 Mac iOS/macOS 编排示例（`v0.2.2`）：

```bash
# 引擎基线检查、宿主机虚拟化审计与零 root 着色器缓存调优
./oakbox engine status --json
./oakbox engine install --backend x86sim --dry-run --json
./oakbox host tune --profile macos26-x64 --apply --dir .oakbox --json

# 口语化模拟器规划、SwiftUI 脚手架（xtool）、TurboPool 与 VM 生命周期
./oakbox new HelloOak --dir ./work --json
./oakbox run ./work/HelloOak --device iphone --dry-run --json
./oakbox turbo status --json
./oakbox vm create --name mac26 --profile macos26-x64 --json
./oakbox vm standby --name mac26 --json
./oakbox vm wake --name mac26 --json
./oakbox drivers overlay --profile macos27-arm64 --json
./oakbox acceptance verify --revision rev-020 --json
```

常用命令示例：

```bash
# 1. 封存不可变内容寻址世界快照并创建可写分叉
./oakbox snap ./app-state --epoch-ms 1000 --json
./oakbox fork <64位十六进制摘要> experiment-1 --json

# 2. 多格式语义 Diff（SQLite3+WAL、JSON、TOML、YAML、Plist、PNG、HTTP）
./oakbox diff ./baseline ./candidate --json

# 3. 初始化并校验 SHA-256 锁定的 .oakspec 不变量规范
./oakbox init-spec . --json
./oakbox verify ./oakbox.oakspec ./candidate --baseline ./baseline --json

# 4. 差分等价验证、1-极小 ddmin 轨迹收缩、单调历史二分
./oakbox equiv --base-world ./base --work-dir ./work \
  --baseline-program ./old-app --candidate-program ./new-app --json
./oakbox shrink --base-world ./base --work-dir ./work \
  --trace ./trace.json --program ./repro-runner --retries 2 --json
./oakbox bisect ./history.json ./oakbox.oakspec --baseline ./base --json

# 5. 声明式 oakbox.toml 编排、.oakstate 夹具与零 CDN 扫描报告
./oakbox fabric init . --name my-app --json
./oakbox fabric plan verify --json
./oakbox workflow run verify --json
./oakbox sweep oakbox.toml --html-out sweep-report.html --json
./oakbox state capture ./fixture ./fixture.oakstate --json
./oakbox state inspect ./fixture.oakstate --json
```

所有命令统一遵守退出码约定：`0` 通过，`1` 语义差异/不变量失败/二分非精确/租约围栏错误，`2` 参数无效或执行错误。附加 `--json` 时向 `stdout` 输出紧凑规范 JSON，向 `stderr` 输出简洁人类摘要。

## MCP 服务器配置（`oakbox mcp`）

在支持 MCP 的客户端（Claude Code、Cursor、Codex、Antigravity 等）中添加如下 JSON 配置：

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

### 全部 19 个 MCP 工具一览

| 分类 | 工具名 | 功能说明 |
| --- | --- | --- |
| 发现 | `oakbox_discover` | 返回版本、19 个工具列表、宿主机探测、虚拟时钟与代理/回放状态 |
| 世界与故障 | `world_snap` | 将目录封存为 `<digest>.oakworld`（`BLAKE3` + `SHA-256`） |
| 世界与故障 | `world_fork` | 从不可变快照创建隔离可写分叉 |
| 世界与故障 | `fault_arm` | 启动仅限回环的 HTTP/1.1 `FaultProxy`（SplitMix64 规则 + 磁带录制） |
| 世界与故障 | `clock_advance` | 推进/设置/冻结虚拟时钟，支持 `expected_ms` 原子 CAS 拒绝过期推进 |
| 世界与故障 | `fault_events` | 按游标读取 4,096 环形事件（含断层检测）并可选导出磁带 |
| 世界与故障 | `fault_replay` | 启动本地离线 HTTP/1.1 磁带回放服务 |
| 世界与故障 | `fault_stop` | 停止当前故障代理与回放服务并可选持久化磁带 |
| 验证 | `oakbox_diff` | 跨 SQLite3+WAL/JSON/TOML/YAML/Plist/PNG/HTTP 统一语义 Diff |
| 验证 | `oakbox_verify` | 执行 SHA-256 锁定 `.oakspec`（10 类不变量） |
| 验证 | `oakbox_equiv` | 基线与候选实现的隔离差分等价验证 |
| 验证 | `oakbox_shrink` | 带重试稳定性校验的 1-极小 `ddmin` 轨迹最小化 |
| 验证 | `oakbox_bisect` | 带边界复验的单调 `history.json` 二分定位 |
| 驱动 | `driver_route` | 路由 `StepKind` 并强制执行 Apple 硬件不可变护栏 |
| 驱动 | `driver_devices` | 探测宿主机工具链，附带来源、许可与限制说明 |
| 驱动 | `driver_capture` | 在 `FileJournal` 围栏租约下捕获驱动快照 |
| 驱动 | `driver_restore` | 在离线恢复租约（stopped + cleared）下还原快照 |
| 驱动 | `driver_teardown` | 使用 revision + generation 围栏释放设备租约 |
| 驱动 | `driver_reconcile` | 清理过期租约与冷却期状态 |

## 诚实驱动能力矩阵与验证状态

| 驱动 | 宿主机工具链 | 来源（Provenance） | 验证级别 | 说明与限制 |
| --- | --- | --- | --- | --- |
| `local` | 内置纯 Lin（`WorldStore`） | `local-host` | **实机已验证**（原生 + `wasm32-wasi`） | 始终可用，无需外部工具 |
| `linux-x86sim` | `x86sim`、`reims-vgpu`、`xtool` | `linux-emulated` | **离线/模拟已验证**（argv、PNG、`TurboPool`、Mach-O） | Linux x86_64 无需 Mac 即可执行 `dev-run`/`build`/`test`/`verify`/`boot`；运行时由用户自备；**不可**签名/发布 |
| `linux-kvm-vm` | `qemu-system-x86_64` + KVM + QMP + SSH | `linux-kvm` | **离线/模拟已验证**（QCOW2、QMP、`ssh.MuxPool`） | Linux KVM VM 编排 `dev-run`/`build`/`test`/`verify`/`boot`；签名/归档/发布仍强制要求真实 Apple 硬件 |
| `android` | `adb`、`emulator` | `linux-emulated` / `physical-device` | **离线/模拟已验证**（直传 `argv` 与输出解析） | 实机捕获/恢复需本机 `PATH` 具备 Android SDK 与运行中模拟器/设备 |
| `mac-native` | `xcrun simctl`、`xcodebuild` | `apple-hardware` | **离线/模拟已验证**（实机需 macOS 硬件） | **仅限真实 Apple 硬件**；强制承载 `sign`、`archive`、`release`、`kmp-link`、`xcode-asset` |
| `harmony` | `hdc` | `harmony-device` | **离线/模拟已验证**（直传 `argv` 与输出解析） | 实机执行需本机 `PATH` 具备 HarmonyOS SDK `hdc` |
| `qemu-vm` | `qemu-system-x86_64` / `aarch64` | `linux-kvm` / `linux-emulated` | **离线/模拟已验证**（QMP JSON + `icount` RR 账本） | 确定性指令计数回放需 TCG `icount` 与单 vCPU |

### Apple 硬件合规、上游致谢与零捆绑资产策略

依据 Apple macOS 与 Xcode 软件许可协议，`oakbox` **绝不捆绑或自动下载**任何 Apple 软件、SDK 或模拟器运行时。`oakbox.kernel` 在内核路由层实施**不可变护栏**：`sign`、`archive`、`release`、`kmp-link`、`xcode-asset` 5 个步骤始终强制要求 `Provenance.AppleHardware`，在 `linux-x86sim`、`linux-kvm-vm` 或任何非 Apple 节点上即使策略覆盖也会以 `RouteDecision.ProvenanceRefused` 拒绝执行。上游项目致谢（`x86Sim`、`reims-vgpu`、`xtool`、`QEMU`）与许可边界详见 [NOTICE.md](NOTICE.md)。

## 安全与纯净度保障

- **100% 纯 Lin（`[pure]`）**：零 `std.ffi`、零 `@Extern`、零 `@Link`，完整通过 `wasm32-wasi` 检查与 `x86_64-linux --no-libc` 交叉编译。
- **回环 SSRF 白名单**：`FaultProxy`、`TcpRelay`、`ReplayServer` 与默认 `MeshBroker` 仅允许 `127.0.0.1`、`localhost`、`::1`。
- **自动敏感脱敏**：`Redactor` 自动清洗 HTTP 磁带、`.oakstate` 归档、MCP 工具输出与 CLI `--json` 输出中的凭据字段。
- **Fail-Closed 完整性校验**：`.oakspec` 与 `history.json` 强制校验 SHA-256 指纹；`FileJournal` 采用 CRC32+SHA-256 哈希链且损坏时不截断磁盘日志；`GrantStore` 与 `MeshBroker` 仅存储 32 字节 SHA-256 摘要并执行常量时间比对。

## 性能基准

实测命令：`lin bench --opt speed --time 100ms --samples 3 .`（Lin `0.22.0`，`aarch64-macos`）：

| 基准项 | 中位数 | 吞吐量 | B/op | allocs/op |
| --- | ---: | ---: | ---: | ---: |
| `BenchKernelHashDual4KB` | `5.0 us` | `787.4 MB/s` | `126 B` | `2` |
| `BenchKernelHashCanonicalJson` | `7.3 us` | `32.9 MB/s` | `1.1 KB` | `16` |
| `BenchKernelPreflightArchive64` | `38.6 us` | — | `11.2 KB` | `140` |
| `BenchWorldStoreSnap16Files` | `644.7 us` | — | `266.0 KB` | `544` |
| `BenchWorldDiffJsonSemantic` | `148.3 us` | — | `70.8 KB` | `253` |
| `BenchFaultEngineEvaluate` | `1.9 us` | — | `759 B` | `10` |
| `BenchRedactorScrubText` | `6.2 us` | `24.7 MB/s` | `1.4 KB` | `25` |
| `BenchQmpResponseParse` | `3.8 us` | `16.3 MB/s` | `1.7 KB` | `12` |

## 许可证

Apache-2.0
