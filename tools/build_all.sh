#!/bin/sh
# 從原始版本重建前台 index.html 與後台 admin.html（依序套用 Phase 0 → 3）
# 用法：sh tools/build_all.sh <原始後台 admin.html> <後台輸出路徑>
set -e
cd "$(dirname "$0")/.."
python3 tools/phaseD/keep_data.py save /tmp/fw-keep-data.json
# 基底是 2.0 剛複製時的首頁（commit 0770be6），存成檔案，淺層 clone 或搬 repo 也能重建
cp tools/base/index.base.html index.html
python3 tools/phase0/build_index.py index.html
python3 tools/phase1/build_index_p1.py index.html
python3 tools/phase2/build_index_p2.py index.html
python3 tools/phase3/build_index_p3.py index.html
python3 tools/phase4/build_index_p4.py index.html
python3 tools/phase5/build_index_p5.py index.html
python3 tools/phase6/build_index_p6.py index.html
python3 tools/phaseD/build_index_d.py index.html
python3 tools/phaseE/build_index_e.py index.html
python3 tools/phaseD/keep_data.py restore /tmp/fw-keep-data.json
python3 tools/phaseD/site_url.py index.html
python3 tools/phaseE/split_assets.py index.html
if [ -n "$1" ]; then python3 tools/phase0/build_admin.py "$1" "$2"; python3 tools/phaseD/build_admin_gh.py "$2" admin; fi
python3 tools/phase6/presskit.py
node tools/phase0/test-fw-core.js
