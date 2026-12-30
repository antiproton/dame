# Online Dame

Choose a variant and a mode on the home page. Local games resume separately for each mode and variant.

Play German checkers, English checkers or international draughts against a bot or another player online. Train and benchmark bots in your browser. Switch between German and English with **DE / EN**. Your browser remembers the choice.

[Play online](https://netreal.de/dame/)

**Online play:** Publish a game offer from the home page. Select **Waiting players** to see available games. Offers for the same variant match automatically. The first player has White, the second Red. Use separate browser profiles to test locally.

**Experimental calls:** Choose voice or video during an online game. Both players must agree again when switching modes. Use HTTPS or localhost. Direct WebRTC may expose peer IP addresses. No audio or video is stored. The protected game file temporarily holds connection details. Set `calls` or `iceServers` in `config.php`. Some networks require STUN or TURN.

## Run locally

Copy the project into `htdocs/dame/`, start Apache in XAMPP and open [http://localhost/dame/](http://localhost/dame/).

Requires PHP 8.1+. No database required.

## Hosting

Use HTTPS and configure defaults in `config.php`. Upload `data/.htaccess` and give PHP write access to `data/`. Verify that Apache returns HTTP 403 for a test file in that folder. Keep runtime files out of Git and preserve them during updates. Alternatively set `DAME_DATA_DIR` to a private directory outside the web root. On first use the default directory imports unexpired games from the previous temporary folder on the same installation. Verify the migration before removing old copies. Games and chat expire after one hour of inactivity. Run `php online/cleanup.php` via cron for cleanup without traffic.

## Tests

With Node.js and PHP on your path, run `node test.js`, `node ui.cjs` and `node online/test.cjs`.
