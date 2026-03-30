## ADDED Requirements

### Requirement: Local SQLite Database
The system SHALL utilize `expo-sqlite` and store data in a local database with `habits` and `habit_logs` tables.

#### Scenario: Database initialization
- **WHEN** the application boots up
- **THEN** it establishes a synchronous connection and initializes tables if they don't exist.

### Requirement: Idempotent Log Mutations
The system SHALL support idempotent insertions to `habit_logs` using `INSERT... ON CONFLICT DO UPDATE`.

#### Scenario: Log completion twice
- **WHEN** the user attempts to log a habit twice on the same `log_date`
- **THEN** the commit count is incremented, avoiding duplicate rows.
