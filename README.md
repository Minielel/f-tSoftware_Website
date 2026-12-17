# f&t software gmbh · Websites

## Betrieb

| Host | DocumentRoot | Einstieg |
| --- | --- | --- |
| ftsoft.de | `deployment/hauptseite/` | [index.html](deployment/hauptseite/index.html) · Bereichsauswahl |
| manager-sql.de | `deployment/managersql/` | [index.html](deployment/managersql/index.html) · MANAGER SQL |

Je Host nur den Inhalt des jeweiligen Webroots ausliefern. HTTPS und `/404.html` am Server konfigurieren. Bestehende Ziele auf ftsoft.de für `/impressum/`, `/datenschutzerklaerung/` und `/FastClientft.exe` erhalten. Indexierung per `robots.txt` gesperrt.

## Lokal

ZIP vollständig entpacken und eine der beiden `index.html` im Browser öffnen. Beide Verzeichnisse nebeneinander lassen und JavaScript aktivieren. Externe Dienste benötigen Internet, E-Mail-Entwürfe einen Mailclient.

Statischer Neubau im Projektstamm mit Node.js 24 ab 24.2: `node scripts/build.mjs`, dann `node scripts/check.mjs`. Der Build ersetzt beide Webroots. Für Angular mit pnpm 11.25: `pnpm install --frozen-lockfile`, dann `pnpm start` (Ports 4200 und 4201).

[Gesamtdokumentation](docs/Gesamtdokumentation.pdf)
