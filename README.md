# Dame

Play German checkers, English checkers or international draughts against a bot or another player online. Train and benchmark bots in your browser. Switch between German and English with **DE / EN**. Your browser remembers the choice.

[Play online](https://netreal.de/dame/)

**Online play:** Publish a game offer from the home page. Select **Waiting players** to see available games. The host plays White and starts automatically when someone joins. Use separate browser profiles to test locally.

## Run locally

Copy the project into `htdocs/dame/`, start Apache in XAMPP and open [http://localhost/dame/](http://localhost/dame/).

Requires PHP 8.1+. No database required.

## Hosting

Use HTTPS and configure defaults in `config.php`. Set `DAME_DATA_DIR` to a private, writable directory outside the web root. Games and chat expire after one hour of inactivity. Run `php online/cleanup.php` via cron for cleanup without traffic.

## Tests

With Node.js and PHP on your path, run `node test.js`, `node ui.cjs` and `node online/test.cjs`.
