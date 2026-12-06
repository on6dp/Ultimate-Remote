#!/bin/sh
# fdatad (modem FreeDATA : modes de données OFDM de codec2) pour Ultimate Remote. Source (voir TIERS.md) :
#   CODEC2=…   https://github.com/drowe67/codec2   commit 310777b1c6f1af0bc7c72f5b32f80f6fd9136962 (LGPL 2.1)
# Windows x64 en plus (lib/bin/fdatad.exe) : MINGW=/chemin/xpack-mingw-w64-gcc-14.2.0-1/bin
# Usage : CODEC2=… [MINGW=…] native/freedata/build.sh
set -e
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
HERE="$ROOT/native/freedata"
C2=${CODEC2:?CODEC2=sources de codec2}
B=$(mktemp -d)
trap 'rm -rf "${B:?}"' EXIT
J=$(nproc)

# 1. codec2 (cmake) : tables de codebook et version.h ; sources de la bibliothèque
cmake -S "$C2" -B "$B/c2" -DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF -DUNITTEST=OFF >/dev/null
cmake --build "$B/c2" --target codec2 -j"$J" >/dev/null
mkdir -p "$B/c2src"
for f in $(sed -n '/set(CODEC2_SRCS/,/^)/p' "$C2/src/CMakeLists.txt" | sed '1d;$d' | tr -d ' ' | sort -u); do
  if [ -f "$C2/src/$f" ]; then cp "$C2/src/$f" "$B/c2src/"; else cp "$B/c2/src/$f" "$B/c2src/"; fi
done

# 2. codec2 + fdatad, lien statique ; $1 = préfixe du compilateur ('' ou x86_64-w64-mingw32-), $2 = sortie
build() {
  P=$1; OUT=$2; W="$B/w$P"
  mkdir -p "$W"
  cd "$W"
  CC="${P}gcc -O2 -w -std=gnu11"
  [ -n "$P" ] && CC="$CC -D_USE_MATH_DEFINES"
  for f in "$B"/c2src/*.c; do $CC -DGIT_HASH=\"310777b\" -c -I"$C2/src" -I"$B/c2/codec2" -I"$B/c2" "$f" -o "c2_$(basename "$f").o"; done
  $CC -c -I"$C2/src" -I"$B/c2/codec2" -I"$B/c2" "$HERE/fdatad.c" -o fdatad.o
  ${P}gcc -static -o "$OUT" ./*.o -lm ${P:+-lssp}
  ${P}strip "$OUT"
  cd "$ROOT"
}
build "" "$ROOT/lib/bin/fdatad"
echo "fdatad : OK"
if [ -n "${MINGW:-}" ]; then
  export PATH="$MINGW:$PATH"
  build x86_64-w64-mingw32- "$ROOT/lib/bin/fdatad.exe"
  echo "fdatad.exe : OK"
fi
