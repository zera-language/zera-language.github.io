#!/usr/bin/env sh
set -eu

REPO="zera-language/zera"
VERSION="${1:-latest}"

detect_os() {
  case "$(uname -s)" in
    Linux*) echo "linux" ;;
    Darwin*) echo "macos" ;;
    *)
      echo "[zera] Unsupported OS: $(uname -s)" >&2
      exit 1
      ;;
  esac
}

detect_arch() {
  case "$(uname -m)" in
    x86_64|amd64) echo "x64" ;;
    arm64|aarch64) echo "arm64" ;;
    *)
      echo "[zera] Unsupported architecture: $(uname -m)" >&2
      exit 1
      ;;
  esac
}

OS_NAME="$(detect_os)"
ARCH_NAME="$(detect_arch)"

if [ "$VERSION" = "latest" ]; then
  API_URL="https://api.github.com/repos/$REPO/releases/latest"
else
  case "$VERSION" in
    v*) TAG="$VERSION" ;;
    *) TAG="v$VERSION" ;;
  esac
  API_URL="https://api.github.com/repos/$REPO/releases/tags/$TAG"
fi

echo "[zera] Checking $REPO releases ($OS_NAME-$ARCH_NAME)..."

TMP_DIR="$(mktemp -d)"
cleanup() { rm -rf "$TMP_DIR"; }
trap cleanup EXIT

HTTP_CODE="$(curl -sSL -w "%{http_code}" -H "Accept: application/vnd.github+json" -o "$TMP_DIR/release.json" "$API_URL" || true)"
if [ "$HTTP_CODE" = "404" ]; then
  echo ""
  echo "[zera] No official release is published yet."
  echo "[zera] First official release (v1.0.0) is scheduled for September 2027."
  echo "[zera] Try Zera in your browser now: https://zera-language.github.io/playground"
  exit 0
fi
if [ "$HTTP_CODE" != "200" ]; then
  echo "[zera] Failed to query GitHub Releases (HTTP $HTTP_CODE)." >&2
  exit 1
fi

ARCHIVE_URL="$(tr ',' '\n' < "$TMP_DIR/release.json" | sed -n "s/.*\"browser_download_url\":[[:space:]]*\"\([^\"]*${OS_NAME}-${ARCH_NAME}\.tar\.gz\)\".*/\1/p" | head -n 1)"
if [ -z "$ARCHIVE_URL" ]; then
  echo "[zera] Could not find a ${OS_NAME}-${ARCH_NAME}.tar.gz asset in the requested release." >&2
  exit 1
fi

ARCHIVE_NAME="$(basename "$ARCHIVE_URL")"
SHA_URL="$(tr ',' '\n' < "$TMP_DIR/release.json" | sed -n "s/.*\"browser_download_url\":[[:space:]]*\"\([^\"]*${ARCHIVE_NAME}\.sha256\)\".*/\1/p" | head -n 1)"

echo "[zera] Downloading $ARCHIVE_NAME..."
curl -fL "$ARCHIVE_URL" -o "$TMP_DIR/$ARCHIVE_NAME"

if [ -n "$SHA_URL" ]; then
  curl -fsSL "$SHA_URL" -o "$TMP_DIR/${ARCHIVE_NAME}.sha256"
  if command -v sha256sum >/dev/null 2>&1; then
    (cd "$TMP_DIR" && sha256sum -c "${ARCHIVE_NAME}.sha256")
  elif command -v shasum >/dev/null 2>&1; then
    (cd "$TMP_DIR" && shasum -a 256 -c "${ARCHIVE_NAME}.sha256")
  fi
fi

tar -xzf "$TMP_DIR/$ARCHIVE_NAME" -C "$TMP_DIR"
STAGE_DIR="$TMP_DIR/$(basename "$ARCHIVE_NAME" .tar.gz)"
if [ ! -x "$STAGE_DIR/install.sh" ]; then
  STAGE_DIR="$(find "$TMP_DIR" -mindepth 1 -maxdepth 2 -name install.sh -exec dirname {} \; | head -n 1)"
fi

if [ -z "$STAGE_DIR" ] || [ ! -x "$STAGE_DIR/install.sh" ]; then
  echo "[zera] Missing install.sh inside archive." >&2
  exit 1
fi

sh "$STAGE_DIR/install.sh" --force
