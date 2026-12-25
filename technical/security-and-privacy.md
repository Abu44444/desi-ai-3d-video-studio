# SECURITY, PRIVACY & COST SAFEGUARDS

**Document:** Security and Privacy Requirements  
**Version:** 1.0  
**Status:** DRAFT — AWAITING USER REVIEW  
**Related:** [Technical Architecture](architecture-overview.md)

## 1. SECURITY PRINCIPLES

- Collect and store only data needed for the production workflow.
- Never commit API keys, passwords, access tokens, cookies, or recovery codes to GitHub.
- Never put secrets in prompts, source code, issue comments, screenshots, or exported project files.
- Use a trusted secret manager or platform-provided secure secret storage if API credentials are introduced.
- Do not request or store third-party account passwords.
- Use least-privilege permissions for integrations.
- Revoke credentials that are exposed or no longer needed.

## 2. USER FILES AND MEDIA

- Treat imported files as untrusted input.
- Validate file type, size, and metadata before processing.
- Avoid executing imported files or embedded scripts.
- Preserve original assets; process copies for transformations.
- Do not upload user media to a third party without making the destination and purpose clear.
- Record storage location and access limitations honestly.
- Provide a way to export project metadata and identify media files that are not included in the export.

## 3. PRIVACY

- Do not collect personal information about people appearing in media unless required and authorized.
- Avoid public repository commits of private or identifying material.
- Keep private project assets out of public GitHub repositories.
- Do not assume a repository is private; verify its visibility before adding sensitive content.
- Respect applicable rights and consent for voices, faces, music, and other source materials.

## 4. COST CONTROL

- Default to no paid operation.
- Show estimated costs only when supported by current evidence.
- Separate estimate, quoted price, and actual charge.
- Require explicit user approval before paid API calls, paid generation, or chargeable retries.
- Do not automatically retry an operation that may charge the user.
- Track free-tier quotas only when the provider exposes reliable current information.

## 5. DATA LOSS AND BACKUP

- Proposed MVP persistence is IndexedDB through Dexie; it remains device/browser-local.
- Local browser storage may be cleared, unavailable, evicted, or lost with device/browser changes.
- Provide explicit metadata JSON and ZIP export with optional media before relying on local persistence.
- Never claim cloud sync or automatic backup until implemented and tested.
- Keep a separate backup of irreplaceable approved reference assets.
- Test restoration from a backup, not just creation of one.
- Show users which media files are omitted from metadata-only exports.

## 6. ACCESS AND APPROVAL AUDIT

For sensitive or chargeable actions, record:
- User authorization scope.
- Action requested.
- Tool/provider.
- Whether the action was chargeable.
- Approval event and timestamp.
- Result or failure.

Do not treat general project permission as permanent approval for every future paid transaction.

## 7. MVP SECURITY CHECKS

- No secrets committed to repository.
- No credentials stored in plain project JSON.
- Import validation in place before processing files.
- Public/private repository visibility checked before sensitive assets are committed.
- User can export project data.
- Paid actions are blocked until explicit approval.
- External integrations disclose the data they send.

**END — SECURITY, PRIVACY & COST SAFEGUARDS v1.0**