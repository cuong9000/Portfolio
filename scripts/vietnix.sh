#!/bin/bash
# Installed once outside public_html. Only static files are pulled on subsequent runs.
set -eu
umask 077
export PATH="/usr/local/bin:/usr/bin:/bin:/usr/local/cpanel/bin:$PATH"
base="$HOME/.portfolio"
root="$HOME/public_html"
repo=https://github.com/cuong9000/Portfolio
cd "$base"
exec 9>deploy.lock
flock -n 9 || exit 0
test -f "$root/wp-config.php" && test -d "$root/wp-content" || exit 1
step=start
report(){
  echo "$1" > "$base/state"
  install -m 644 "$base/state" "$root/portfolio-sync.txt"
}
trap 'code=$?; if [ "$code" != 0 ]; then report "waiting-$step"; fi; exit "$code"' EXIT
get(){ curl -fsSL --proto '=https' --proto-redir '=https' --max-time 90 --retry 1 "$1" -o "$2"; }
step=release
url="$repo/releases/download/production"
if ! get "$url/site.sha256" next.sha256; then
  url=https://raw.githubusercontent.com/cuong9000/Portfolio/production-package
  get "$url/site.sha256" next.sha256
fi
grep -Eq '^[a-f0-9]{64}  site\.zip$' next.sha256
if cmp -s next.sha256 current.sha256 && cmp -s version "$root/portfolio-version.txt"; then
  report "live-$(cat version)"
  exit 0
fi
step=download
get "$url/site.zip" site.zip
sha256sum -c next.sha256
stage=$(mktemp -d "$base/build.XXXXXXXX")
step=validate
unzip -Z1 site.zip | grep -Ev '^((assets|media|world|dfs)/([a-zA-Z0-9_.-]+\.(css|js|webp|woff2?))?|index.html|Nguyen-Manh-Cuong-CV.pdf|version.txt)$' > unexpected && exit 1
unzip -oq site.zip -d "$stage"
test -z "$(find "$stage" -type l -print -quit)"
test -s "$stage/index.html" && test -s "$stage/Nguyen-Manh-Cuong-CV.pdf" || exit 1
grep -Eq '^[0-9a-f]{40}$' "$stage/version.txt"
step=backup
if [ ! -f backup/complete ]; then
  mkdir -p backup
  for name in assets dfs media world index.html Nguyen-Manh-Cuong-CV.pdf; do
    if [ -e "$root/$name" ]; then step=path-conflict; exit 1; fi
  done
  (
    cd "$root"
    tar -czf "$base/backup/wordpress.tar.gz" wp-* index.php
  )
  gzip -t backup/wordpress.tar.gz
  step=database
  if command -v wp >/dev/null; then
    wp --path="$root" --skip-plugins --skip-themes db export "$base/backup/wordpress.sql"
  else
    /usr/local/bin/php -r '
      define("SHORTINIT", true);
      require $argv[1]."/wp-load.php";
      if (!defined("DB_NAME")) exit(1);
      putenv("MYSQL_PWD=".DB_PASSWORD);
      $args=["mysqldump","--single-transaction","--quick","--no-tablespaces","--skip-lock-tables","--host=".DB_HOST,"--user=".DB_USER,DB_NAME];
      passthru(implode(" ", array_map("escapeshellarg", $args)), $status);
      exit($status);
    ' "$root" > backup/wordpress.sql
  fi
  test -s backup/wordpress.sql
  grep -qi 'CREATE TABLE' backup/wordpress.sql
  if [ -f "$root/.htaccess" ]; then cp "$root/.htaccess" backup/htaccess; fi
  touch backup/complete
fi
step=publish
for folder in assets media world dfs; do
  test ! -L "$root/$folder"
  install -d -m 755 "$root/$folder"
  for file in "$stage/$folder/"*; do
    install -m 644 "$file" "$root/$folder/.$(basename "$file").next"
    mv -f "$root/$folder/.$(basename "$file").next" "$root/$folder/$(basename "$file")"
  done
done
for name in Nguyen-Manh-Cuong-CV.pdf index.html; do
  install -m 644 "$stage/$name" "$root/.$name.next"
  mv -f "$root/.$name.next" "$root/$name"
done
if ! grep -qs '^# Portfolio entry' "$root/.htaccess"; then
  { echo '# Portfolio entry'; echo 'DirectoryIndex index.html index.php'; if [ -f "$root/.htaccess" ]; then cat "$root/.htaccess"; fi; } > htaccess.next
  install -m 644 htaccess.next "$root/.htaccess.next"
  mv "$root/.htaccess.next" "$root/.htaccess"
fi
cp "$stage/version.txt" version
install -m 644 version "$root/portfolio-version.txt"
cp next.sha256 current.sha256
report "live-$(cat version)"
find "$stage" -depth -delete
