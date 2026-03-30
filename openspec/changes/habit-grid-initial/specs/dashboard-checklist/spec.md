## ADDED Requirements

### Requirement: Today Deployment Filter
The system SHALL filter active habits based on the `frequency_config` relative to the current local system date.

#### Scenario: View Dashboard Checklist
- **WHEN** the user opens the dashboard
- **THEN** only habits scheduled for the current day are visible on the checklist.

### Requirement: Fast Commit Handling
The system SHALL instantly persist completions via SQLite commands with optimistic UI updates.

#### Scenario: Complete Habit
- **WHEN** the user clicks the checkbox for a habit
- **THEN** the UI strikes through the title instantly and increments the database commit count.

### Requirement: Streak Calculation
The system SHALL compute current consecutive log streaks by calculating unbroken dates descending from the present day.

#### Scenario: Streak Computation
- **WHEN** computing active user streaks for a habit
- **THEN** the unbroken chain of completion determines the consecutive level shown.
