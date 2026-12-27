### Install dependencies
npm install

### Start dev server
npm run dev

### Run tests
npm test

## Deploy to the VPS

Run these commands from the repository root. The upload steps use `rsync` and the SSH host alias `gera`.

### 1. Build the site

```sh
sh scripts/rebuild_site_for_vps.sh
```

Builds the Eleventy site into `_site/` with `NODE_ENV=development` so URLs start at the domain root.

### 2. Upload the site

```sh
sh scripts/rsync_site_to_vps.sh
```

Copies the contents of `_site/` to `gera:/var/www/library/`, excluding `.DS_Store`.

### 3. Upload images

```sh
sh scripts/rsync_libstatic_to_vps.sh
```

Copies images from the sibling checkout at `../library_static/src/images/` to `gera:/var/www/library/images/`. Skips `.DS_Store`, `logo.png` and `/world/*.png`.

Both upload scripts keep extra remote files by default. **Use `--delete` with care.** It removes remote files missing from the source. On the site upload, this can delete images deployed separately.

### 4. Verify the deployment

```sh
sh scripts/verify_site_vps.sh
```

Uses `curl` to check [the live site](https://lib.stars-enjoyer.coffee/). It verifies HTTP status, page titles, content types and nonempty downloads for CSS, JavaScript, fonts and images. It reports each failure and exits with code 1 if any check fails.

To check another deployment, pass its base URL as the first argument.
