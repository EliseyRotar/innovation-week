# Deploy su Cloudflare Pages: appunti (30/11/2026)

## Progetto creato
- Account Cloudflare `d07077b410888efab57385622fa1bdb5`, progetto Pages **`safezone-ai`** (Direct Upload, nessuna integrazione Git), indirizzo **https://safezone-ai.pages.dev**, branch di produzione `main`.
- Il nome `safezone` era preso (Cloudflare proponeva `safezone-dmw`): quel progetto è stato eliminato.
- Vecchio sito v1: Worker `safezone` su https://safezone.teamcatalyst.workers.dev. Si elimina quando la v2 è online, chiedendo conferma all'utente.

## Direct Upload via REST
Flusso preso dal sorgente di wrangler (`packages/wrangler/src/pages/upload.ts`).
1. **Hash di ogni file:** BLAKE3 di (contenuto in base64 + estensione senza punto), in esadecimale, primi 32 caratteri.
2. **Token:** `GET /accounts/{id}/pages/projects/safezone-ai/upload-token` restituisce `result.jwt`. Le chiamate dei punti 3–5 usano `Authorization: Bearer <jwt>`.
3. **File mancanti:** `POST /pages/assets/check-missing` con `{"hashes":[...]}`.
4. **Caricamento:** `POST /pages/assets/upload` con `[{key:hash, value:base64, metadata:{contentType}, base64:true}]`.
5. **Conferma:** `POST /pages/assets/upsert-hashes` con `{"hashes":[tutti]}`.
6. **Deploy:** `POST /accounts/{id}/pages/projects/safezone-ai/deployments`, in multipart, con il campo `manifest` = `{"/index.html":"<hash>",...}`, più `branch=main` e i file opzionali `_headers`, `_redirects` e `_routes.json`.

**Pages Functions:** si compilano con `npx wrangler pages functions build --outfile dist/_worker.js` (non serve il login) e si inviano come campo `_worker.js`, insieme a `_routes.json` = `{"version":1,"include":["/api/*"],"exclude":[]}`.

Alternativa: `wrangler pages deploy` con un token API dell'utente, permesso "Cloudflare Pages: Edit".

## Binding e segreti
- Si impostano con `PATCH /accounts/{id}/pages/projects/safezone-ai` e `deployment_configs.production`:
  - `env_vars` (`secret_text` o `plain_text`)
  - `kv_namespaces`
  - `d1_databases`
  - `ai_bindings`
- Per Workers AI la spec chiede `project_id`: se l'API la rifiuta, il binding si aggiunge dalla dashboard (Settings → Bindings → Workers AI).
- Dopo ogni modifica serve un **nuovo deploy**.

## Eliminare il Worker v1
- `DELETE /accounts/{id}/workers/scripts/safezone?force=true`
- `POST .../workers/scripts/safezone/subdomain {"enabled":false}` lo toglie da workers.dev.
