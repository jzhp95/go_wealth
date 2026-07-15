#!/usr/bin/env bash
#
# 本地打包脚本 —— 只能产出「当前运行系统」的安装包 / 可执行文件。
#   在 macOS 上运行  → 产出 .app / .dmg
#   在 Windows 上运行 → 产出 .exe / .msi(用 Git Bash 或 WSL 执行)
#
# 想「同时」得到 Windows + Mac 的包,请用 GitHub Actions:
#   见 .github/workflows/build.yml
#
# 用法:
#   ./build.sh              # 打当前系统、当前架构
#   ./build.sh --universal  # 仅 macOS:打 arm64 + x86_64 通用二进制(需 rustup)
#
set -euo pipefail

cd "$(dirname "$0")"

UNIVERSAL=0
[[ "${1:-}" == "--universal" ]] && UNIVERSAL=1

# 保证依赖已安装
if [[ ! -d node_modules ]]; then
  echo "==> 安装前端依赖 (pnpm install)"
  pnpm install
fi

OS="$(uname -s)"
case "$OS" in
  Darwin)
    if [[ "$UNIVERSAL" == "1" ]]; then
      echo "==> macOS 通用二进制打包 (universal-apple-darwin)"
      if ! command -v rustup >/dev/null 2>&1; then
        echo "!! 未检测到 rustup,无法做 universal 构建。"
        echo "!! Homebrew 版 rustc 不支持多目标;请改用 rustup 安装 Rust,或去掉 --universal。"
        exit 1
      fi
      rustup target add aarch64-apple-darwin x86_64-apple-darwin
      pnpm tauri build --target universal-apple-darwin
      echo "==> 产物目录: src-tauri/target/universal-apple-darwin/release/bundle/"
    else
      echo "==> macOS 本机架构打包"
      pnpm tauri build
      echo "==> 产物目录: src-tauri/target/release/bundle/"
    fi
    ;;
  MINGW*|MSYS*|CYGWIN*)
    echo "==> Windows 打包"
    pnpm tauri build
    echo "==> 产物目录: src-tauri\\target\\release\\bundle\\"
    ;;
  Linux)
    echo "==> Linux 打包(注意:无法在 Linux 上产出 Windows/Mac 包)"
    pnpm tauri build
    echo "==> 产物目录: src-tauri/target/release/bundle/"
    ;;
  *)
    echo "!! 未识别的系统: $OS"
    exit 1
    ;;
esac

echo "==> 完成 ✅"
