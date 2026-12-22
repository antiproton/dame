# Dame

Play German checkers, English checkers or international draughts against a bot or another player online. Train and benchmark bots in your browser. Switch between German and English with **DE / EN**. Your browser remembers the choice.

[Play online](https://netreal.de/dame/)

## Run locally

Requires PHP 8.1+ and a modern browser. No database or package installation needed.

```sh
php -S localhost:8000
```

Open [localhost:8000](http://localhost:8000). To test multiplayer, join the same lobby from two browser profiles.

## Hosting

Use HTTPS and configure defaults in `config.php`. Set `DAME_DATA_DIR` to a private, writable directory outside the web root. Games and chat expire after one hour of inactivity. Run `php online/cleanup.php` via cron for cleanup without traffic.

## Tests

With Node.js and PHP on your path, run `node test.js`, `node ui.cjs` and `node online/test.cjs`.
