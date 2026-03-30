## ADDED Requirements

### Requirement: Google Drive Authentication
The system SHALL authenticate using OAuth 2.0 PKCE requesting specifically the restricted `drive.appdata` scope.

#### Scenario: Authenticate Cloud
- **WHEN** the user opts to backup data
- **THEN** the OAuth flow safely requests access to the hidden application data folder only.

### Requirement: Monolithic Database Export and Hydration
The system SHALL serialize the `habits` and `habit_logs` database into a single JSON payload to overwrite the backup.

#### Scenario: Restore from Backup
- **WHEN** the user initiates data restoration
- **THEN** the system fetches the JSON payload and repopulates the local SQLite tables inside an atomic transaction.
