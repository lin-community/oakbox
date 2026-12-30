# Third-Party Notices & Licensing Policy

`oakbox` is licensed under the Apache License, Version 2.0 (`LICENSE`).
This document provides upstream attribution for optional external tooling integrated
by `oakbox`'s orchestration layers and states `oakbox`'s strict Apple software and
hardware licensing boundaries.

## Upstream Tooling Attributions

`oakbox` orchestrates and interoperates with the following upstream open-source projects
via explicit, user-initiated CLI invocations or metadata planning. None of these binaries
are vendored into this repository:

- **x86Sim** — Linux x86_64 iOS simulator execution architecture and runtime conventions
  (`oakbox.engine`, `oakbox.x86sim`).
- **reims-vgpu** — Vulkan/Mesa virtual GPU bridge conventions for headless rendering and
  user-space shader cache acceleration (`oakbox.engine`).
- **xtool** — Cross-platform SwiftPM / SwiftUI project tooling for Linux-hosted iOS
  development workflows (`oakbox.engine`, `oakbox.vm_dev`).
- **QEMU** — Open-source machine emulator and virtualizer (QMP protocol, QCOW2 backing
  chains, KVM and deterministic TCG `icount` execution; `oakbox.vm_dev`, via
  `lin-community/vmm`).

## Pure-Lin Foundation Packages

`oakbox` is implemented 100% in Pure Lin (zero native FFI or C-ABI bindings)
and builds on the following `lin-community` packages:

- `lin-community/sysinfo` — Host virtualization, `/proc`/`/sys`, Vulkan ICD, and cgroup v2 probes
- `lin-community/ssh` — Pure-Lin SSH config parser, multiplexed session pool, SSRF-guarded port forwarding, and SHA-256 verified transfer helpers
- `lin-community/vmm` — Pure-Lin QMP codec/session, QCOW2 backing-chain validator, Mach-O header/code-signature parser, and VM profile catalog
- `lin-community/blake3`, `lin-community/image`, `lin-community/mcp`, `lin-community/smart-http`,
  `lin-community/toml`, `lin-community/yaml`, `lin-community/xml`, `lin-community/tar`, `lin-community/gzip`

## Apple Software & Hardware Licensing Notice

1. **Zero Apple Proprietary Assets Bundled or Auto-Downloaded**:
   `oakbox` does **not** bundle, redistribute, mirror, or automatically download any Apple
   binaries, Xcode toolchains, Simulator runtimes, iOS/macOS SDKs, IPSW restore images, or
   proprietary firmware. All Apple software must be legally obtained and supplied directly
   by the end user in compliance with applicable Apple Software License Agreements (SLAs).
2. **Mandatory Genuine Apple Hardware Policy**:
   `oakbox.kernel` enforces an immutable provenance guardrail requiring genuine
   Apple-branded hardware (`Provenance.AppleHardware`) for the following operations:
   - `sign` (code signing & provisioning)
   - `archive` (`.xcarchive` / `.ipa` production builds)
   - `release` (App Store / TestFlight / notarization distribution)
   - `kmp-link` (Kotlin Multiplatform Apple framework linking)
   - `xcode-asset` (Xcode Asset Catalog compilation)
3. **macOS Guest Virtualization**:
   Virtualizing macOS guests (e.g., `macos26-x64`, `macos27-arm64` profiles) is permitted
   only on genuine Apple-branded hardware in accordance with Apple's macOS Software License
   Agreement.
