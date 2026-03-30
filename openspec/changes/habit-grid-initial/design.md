## Context

Habit Grid is a completely free, local-first React Native application focusing on user data sovereignty, with no proprietary backend services. The UI requires a distinctive, highly stylized code editor/terminal aesthetic. This design establishes the initial foundational application architecture and systems.

## Goals / Non-Goals

**Goals:**
- Implement a Vertical Slice Architecture (VSA).
- Establish high-performance local SQLite data persistence.
- Create a complex custom SVG heatmap visualization matrix.
- Ensure 100% offline functionality and local-first data processing.
- Implement decentralized data synchronization with Google Drive via a restricted application data folder.

**Non-Goals:**
- Cloud-hosted backend or centralized API for storing user data.
- Subscription models, monetization features, or tracking limits.
- Cross-user social features, leaderboards, or sharing capabilities.

## Decisions

- **Architecture:** Vertical Slice Architecture (VSA) over Clean/Onion Architecture. This maximizes development velocity, eliminates the cognitive overload of traversing complex folder hierarchies, and aligns with CQRS by keeping Commands and Queries encapsulated within feature slices.
- **Data Persistence:** `expo-sqlite` (JSI interface) over AsyncStorage or WatermelonDB. AsyncStorage is too slow for complex aggregation queries; ORMs introduce unnecessary overhead. The JSI architecture allows zero-latency UI updates.
- **Relational Schema:** Third normal form with a two-table structure (`habits` and `habit_logs`) to support instantaneous aggregation. The schema mandates a composite unique index on `(habit_id, log_date)` to enable idempotent `INSERT... ON CONFLICT` operations.
- **UI & Theming:** Custom components using a global Theme Provider Context over a heavy UI library to strictly control the "Terminal" and "cyberpunk" aesthetic, relying on Space Grotesk and Inter fonts.
- **Heatmap Rendering:** `react-native-svg` over existing charting libraries. Existing libraries lack the programmatic flexibility needed for custom 5-tier intensity color scaling. `react-native-svg` allows precise definition of aspect ratios, spacing, and fills.
- **Cloud Sync:** Direct Google Drive API using the restricted `https://www.googleapis.com/auth/drive.appdata` scope. This provisions a hidden, isolated "Application Data Folder" guaranteeing user data sovereignty without demanding overreaching file permissions.

## Risks / Trade-offs

- **Risk:** Rendering 365 unique SVG rectangles simultaneously causing severe frame drops.
  **Mitigation:** Heavily utilize React's memoization techniques (`React.memo` with highly specific custom equality functions) ensuring components bypass rendering unless their specific commit count mutates.
- **Risk:** Forceful app termination during Google Drive hydration cycle leading to database corruption.
  **Mitigation:** Execute data restoration strictly within an atomic SQL transaction that drops existing tables and executes mass bulk inserts only committing upon complete traversal.
- **Risk:** Complex temporal querying across locations resulting in timezone bugs.
  **Mitigation:** Store all log dates strictly as ISO 8601 calendar date strings (YYYY-MM-DD), completely devoid of timezone metadata.
