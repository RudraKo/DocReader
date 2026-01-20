# TACTICAL HUD V1 - MVP

A static, keyboard-first tactical HUD interface for mission briefings and code analysis.

## 🚀 Constraints & Scope
- **Theme**: Call of Duty–style Hacker HUD (Dark, Monospace, Sharp Edges).
- **Tech Stack**: Pure HTML/CSS/JS (No Frameworks).
- **Interaction**: Keyboard-first (Enter to advance, A/B/C to decide).
- **Resolution**: Centered container, max-width 640px, non-scrollable.

## 🕹️ User Flow (Strict)
1.  **BOOT**: System initialization (1.5s).
2.  **SEARCH**: Enter mission designation (e.g., `read_csv`).
3.  **BRIEFING**: Typewriter readout of the objective.
4.  **PROBLEM**: Analysis of the code error/anomaly.
5.  **DECISION**: Multiple Choice Protocol.
    *   **Correct Option**: Advances to **EXECUTION**.
    *   **Incorrect Option**: Forces reroute to **INTEL**.
6.  **INTEL**: Provides hints/analysis (only on failure/branching).
7.  **EXECUTION**: Final resolution and success message.
8.  **LOOP**: Returns to **SEARCH**.

## 🎮 Controls
- **ENTER**: Advance screen / Submit Search.
- **A / B / C**: Select options on Decision Screen.
- **Mouse**: Click options (supported but secondary).

## 📂 File Structure
- `index.html`: Static markup for all screens (toggled via JS).
- `styles.css`: CSS Variables and strict theme rules.
- `script.js`: State management, typewriter logic, and mission loader.
- `missions.json`: Static data source for missions.

## 🛑 Lock Rules
- No new features.
- No UI redesigns.
- No logical refactors.
- Bug fixes only.
