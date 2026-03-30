## ADDED Requirements

### Requirement: Matrix Rendering Grid
The system SHALL render a custom SVGs heatmap grid for habit contribution visualization mapping 26 columns and 7 rows.

#### Scenario: Dashboard Grid Display
- **WHEN** the user navigates to the dashboard
- **THEN** a responsive and symmetric 6-month contribution mosaic is shown using memoized cell rendering.

### Requirement: Heuristic Intensity Algorithm
The system SHALL colorize individual cells using a 5-tier intensity map based on commit density.

#### Scenario: Calculate Intensity Level
- **WHEN** evaluating a cell's color
- **THEN** it applies the formula scaling the date's commits against the habit's maximum historical commits.
