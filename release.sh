#!/bin/sh
# Ставит новый номер версии в index.html и version.txt, затем коммит и отправка.
# Без этого открытые у игроков игры не узнают об обновлении.
# Запуск: ./release.sh "что изменилось"
set -e
cd "$(dirname "$0")"
v=$(date -u +%Y%m%d-%H%M%S)
sed -i "s/^const VER='[^']*';/const VER='$v';/" index.html
grep -q "^const VER='$v';" index.html
printf '%s\n' "$v" > version.txt
git add -A
git commit -m "$1"
git push origin HEAD:main
echo "версия $v"
