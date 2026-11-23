#!/usr/bin/env bash
# 发版 v1.0.8：创建 Gitee release 并上传 APK。
# 用法：GITEE_TOKEN=你的私有令牌 bash tool/publish_release.sh
# 令牌需要 repo 权限；在 Gitee → 设置 → 私人令牌 生成。
set -euo pipefail

: "${GITEE_TOKEN:?先设置 GITEE_TOKEN，例如 GITEE_TOKEN=xxx bash tool/publish_release.sh}"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APK="$ROOT/build/app/outputs/flutter-apk/app-release.apk"
OWNER_REPO="frank-2312/growth_ring"
TAG="v1.0.8"
API="https://gitee.com/api/v5/repos/$OWNER_REPO"

[ -f "$APK" ] || { echo "找不到 APK：$APK（先 flutter build apk --release）" >&2; exit 1; }

# 已存在就复用，不重复创建
RELEASE_ID=$(curl -s --max-time 20 \
  "$API/releases/tags/$TAG?access_token=$GITEE_TOKEN" \
  | python -c "import json,sys; print(json.load(sys.stdin).get('id',''))" 2>/dev/null || true)

if [ -z "$RELEASE_ID" ]; then
  echo "创建 release $TAG …"
  RESP=$(curl -s --max-time 30 -X POST "$API/releases" \
    -d "access_token=$GITEE_TOKEN" \
    -d "tag_name=$TAG" \
    -d "target_commitish=$TAG" \
    -d "name=$TAG" \
    --data-urlencode "body=导出 PDF 带上日记配图；更新提醒加节流（普通版一个月一次，主版本变更单独提醒）。")
  RELEASE_ID=$(printf '%s' "$RESP" | python -c "import json,sys; print(json.load(sys.stdin).get('id',''))")
  [ -n "$RELEASE_ID" ] || { echo "创建失败：$RESP" >&2; exit 1; }
fi

echo "上传 APK 到 release $RELEASE_ID …"
RESP=$(curl -s --max-time 400 -X POST \
  "$API/releases/$RELEASE_ID/attach_files" \
  -F "access_token=$GITEE_TOKEN" \
  -F "file=@$APK")
printf '%s' "$RESP" | head -c 300
echo
echo "完成。清单里的 APK 地址："
echo "https://gitee.com/$OWNER_REPO/releases/download/$TAG/app-release.apk"
