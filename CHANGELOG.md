# Changelog

## 0.1.0 - 2026-02-12

- Initial MVP for Strapi v5.
- Added sync service for one/many UIDs with dry-run/apply modes.
- Added secure admin endpoint `POST /content-manager-layout-sync/layout-sync/run`.
- Added admin permission `plugin::content-manager-layout-sync.sync`.
- Added minimal admin UI to trigger sync and inspect output.
- Added unit tests for layout merge/order algorithm.
