## ADDED Requirements

### Requirement: Focus Spread Distribution
The system SHALL analyze the preceding 30 days to calculate percentage weight of each habit and render horizontal progress bars.

#### Scenario: Analyze Focus Distribution
- **WHEN** viewing the analytics dashboard
- **THEN** stacked progress bars correctly show the proportional effort spent per habit over the last 30 days.

### Requirement: Heuristic Risk Assessment
The system SHALL correlate historical failure density with specific days and highlight vulnerabilities.

#### Scenario: Warn of Risk Vulnerability
- **WHEN** a habit frequently fails on specific days
- **THEN** the Insights dashboard presents a card warning the user of the impending risk.
