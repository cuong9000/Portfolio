#!/bin/bash
# Installed once outside public_html. Only static files are pulled on subsequent runs.
set -eu
umask 077
export PATH="/usr/local/bin:/usr/bin:/bin:/usr/local/cpanel/bin:$PATH"
base="$HOME/.portfolio"
root="$HOME/public_html"
repo=cuong9000/Portfolio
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
step=revision
sha=$(curl -fsSL --max-time 45 --retry 2 -H 'Accept: application/vnd.github.sha' "https://api.github.com/repos/$repo/commits/main")
[[ "$sha" =~ ^[0-9a-f]{40}$ ]] || exit 1
if [ "$sha" = "$(cat version 2>/dev/null)" ] && cmp -s version "$root/portfolio-version.txt"; then
  report "live-$(cat version)"
  exit 0
fi
step=download
get "https://codeload.github.com/$repo/zip/$sha" site.zip
stage=$(mktemp -d "$base/build.XXXXXXXX")
step=validate
prefix="Portfolio-$sha"
unzip -oq site.zip "$prefix/index.html" "$prefix/src/*" "$prefix/hosting/vendor/*" "$prefix/public/*" -d "$stage"
test -z "$(find "$stage" -type l -print -quit)"
tree="$stage/$prefix"
mkdir "$stage/assets"
cp "$tree"/src/*.{css,js} "$stage/assets/"
cp "$tree"/hosting/vendor/* "$stage/assets/"
cv_files=(Nguyen-Manh-Cuong-Senior-UI-UX-Designer-FDE-{EN,VI}-AI.pdf)
cp -R "$tree"/public/{media,world,dfs} "$stage/"
for name in "${cv_files[@]}"; do
  cp "$tree/public/$name" "$stage/"
  test -s "$stage/$name"
done
for folder in assets media world dfs; do
  find "$stage/$folder" -type f | grep -Ev "/$folder/[a-zA-Z0-9_-]+([.][a-zA-Z0-9_-]+)*[.](css|js|webp|woff2?|txt)$" > unexpected && exit 1
done
# Native browser modules. Never execute downloaded server-side code.
sed -i '/^@import .*@fontsource/d' "$stage/assets/style.css"
sed -i '/^import .*case\.css/d' "$stage/assets/case.js"
path="/assets/portfolio-$sha"
sed "s|/src/|$path/|g" "$tree/index.html" > "$stage/index.html"
cat > "$stage/imports" <<EOF
<script type="importmap">{"imports":{"three":"$path/three.module.min.js","three/addons/geometries/":"$path/","three/addons/utils/":"$path/"}}</script>
<link rel="stylesheet" href="$path/fonts.css">
<link rel="stylesheet" href="$path/case.css">
EOF
sed -i "/<head>/r $stage/imports" "$stage/index.html"
echo "$sha" > "$stage/version.txt"
for name in main.js case.js style.css fonts.css three.module.min.js world.js islands.js; do test -s "$stage/assets/$name"; done
test -s "$stage/index.html" && test -s "$stage/assets/language.js" || exit 1
grep -Eq '^[0-9a-f]{40}$' "$stage/version.txt"
step=backup
if [ ! -f backup/complete ]; then
  mkdir -p backup
  for name in assets dfs media world index.html "${cv_files[@]}"; do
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
  dest="$root/$folder"
  if [ "$folder" = assets ]; then dest="$root$path"; fi
  install -d -m 755 "$dest"
  for file in "$stage/$folder/"*; do
    install -m 644 "$file" "$dest/.$(basename "$file").next"
    mv -f "$dest/.$(basename "$file").next" "$dest/$(basename "$file")"
  done
done
for name in "${cv_files[@]}" index.html; do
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
report "live-$(cat version)"
find "$stage" -depth -delete
