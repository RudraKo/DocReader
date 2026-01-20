/**
 * TACTICAL HUD V1 - MVP LOGIC (HARDENED)
 * SCOPE: STATIC SINGLE-PAGE APP, PRE-DEFINED MISSIONS ONLY.
 * 
 * MVP BOUNDARY:
 * - NO External Libraries
 * - NO Complex State Management
 * - NO User Accounts
 */

// State Definitions
const STATES = {
    BOOT: 'screen-boot',
    SEARCH: 'screen-mission-select',
    BRIEFING: 'screen-briefing',
    PROBLEM: 'screen-problem',
    DECISION: 'screen-decision',
    INTEL: 'screen-intel',
    EXECUTION: 'screen-execution',
    ERROR: 'SYSTEM_ERROR' // Distinct from screen-problem to prevent typewriter break
};

let currentState = STATES.BOOT;
let missionsData = null;
let currentMission = null;
let isTyping = false;
let currentStreak = 0; // STREAK TRACKER

// Global Error Trap
window.onerror = function (msg, url, line) {
    console.error('CRITICAL:', msg);
    showError("CRITICAL SYSTEM FAILURE");
    return true; // Suppress default
};

// Init
document.addEventListener('DOMContentLoaded', () => {
    fetch('missions.json')
        .then(res => {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.json();
        })
        .then(data => {
            if (!data) throw new Error("EMPTY DATASET");
            missionsData = data;
        })
        .catch(err => {
            console.error('SYSTEM ERROR:', err);
            // Delay error show slightly to ensure DOM ready or Boot visible
            setTimeout(() => showError("DATA LINK SEVERED"), 1000);
        });

    // Start Boot Sequence
    setTimeout(() => {
        // Only transition if we haven't hit a critical error already
        if (currentState === STATES.BOOT) transitionTo(STATES.SEARCH);
    }, 1500);
});

// Error Handling Function
function showError(cause) {
    // Force transition to Problem screen container
    // Manually override content since transitionTo might try to load mission data

    // Hide all
    Object.values(STATES).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
    });

    const screen = document.getElementById('screen-problem');
    if (screen) {
        screen.classList.remove('hidden');

        // Hijack the header
        const header = screen.querySelector('h2');
        if (header) header.innerText = "SYSTEM ERROR";

        // Hijack content
        const content = document.getElementById('problem-content');
        if (content) {
            content.innerHTML = `
                <p class="text-danger">CAUSE: ${cause || "UNKNOWN"}</p>
                <div style="margin-top: 2rem;">
                    <button id="error-reset-btn" class="option text-accent" style="background:transparent; border:1px solid currentColor; width:100%;">
                        [ REBOOT SYSTEM ]
                    </button>
                </div>
            `;

            // Bind reset
            const btn = document.getElementById('error-reset-btn');
            if (btn) btn.onclick = () => window.location.reload();
        }
    }
    currentState = STATES.ERROR;
    isTyping = false;
}

// Typewriter Effect
async function typeWriter(element, lines, delay = 20) {
    if (!element) return;
    isTyping = true;
    element.innerHTML = '';

    try {
        if (!lines || lines.length === 0) return; // Safety

        for (const line of lines) {
            if (currentState === STATES.ERROR) break; // Break if error occurred

            const p = document.createElement('p');
            p.classList.add('typing');
            element.appendChild(p);

            let text = String(line || '');
            if (text.startsWith('ERROR:') || text.startsWith('TYPE_ERROR:') || text.startsWith('WARNING:') || text.startsWith('AUDIT FAILED:')) p.classList.add('text-danger');
            if (text.startsWith('PATCH APPLIED:') || text.startsWith('TARGET ACQUIRED.') || text.startsWith('VALUES COMPUTED.') || text.startsWith('NULLS ELIMINATED.')) p.classList.add('text-accent');

            for (let i = 0; i < text.length; i++) {
                if (currentState === STATES.ERROR) break;
                p.textContent += text[i];
                await new Promise(r => setTimeout(r, delay));
            }

            p.classList.remove('typing');
            await new Promise(r => setTimeout(r, 100));
        }
    } catch (e) {
        console.error("Typewriter fail", e);
    }
    isTyping = false;
}

// Render Logic
function prepareMissionData(key) {
    try {
        if (!key) return false;
        if (!missionsData) return false;

        // Safety check for key existence AND validity
        if (!missionsData.hasOwnProperty(key)) return false;

        const m = missionsData[key];
        if (!m || !m.briefing || !m.question) return false; // Basic structural check

        currentMission = m;

        const decisionQ = document.getElementById('decision-question');
        const decisionOpts = document.getElementById('decision-options');

        if (decisionQ) decisionQ.innerText = m.question || "AWAITING ORDER";

        if (decisionOpts && m.options && Array.isArray(m.options)) {
            decisionOpts.innerHTML = m.options.map((opt, i) => {
                const letter = String.fromCharCode(65 + i);
                return `<div class="option" data-idx="${i}">
                    <span class="text-accent">[${letter}]</span> ${opt}
                </div>`;
            }).join('');
        }

        return true;
    } catch (e) {
        return false;
    }
}

function updateStreakDisplay() {
    const el = document.getElementById('streak-counter');
    if (el) {
        el.innerText = currentStreak;
        // Visual feedback
        if (currentStreak > 0) {
            el.classList.remove('text-danger');
            el.classList.add('text-accent');
        } else {
            el.classList.remove('text-accent');
            el.classList.add('text-muted'); // Neutral on 0
        }
    }
}

// State Transition
async function transitionTo(newState) {
    if (!newState) return;

    // Streak Update Check
    if (newState === STATES.SEARCH) {
        updateStreakDisplay();
    }

    // Reset any Hijacked Error State if returning to Search (Though error requires reload usually)
    // But for Problem Screen reuse, we must ensure it looks correct
    if (newState === STATES.PROBLEM) {
        const header = document.querySelector('#screen-problem h2');
        if (header) {
            header.innerText = "ANOMALY_DETECTED";
            header.classList.remove('text-accent');
            header.classList.add('text-danger');
        }
    }

    Object.values(STATES).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
    });

    const screen = document.getElementById(newState);
    if (!screen) return;

    screen.classList.remove('hidden');
    currentState = newState;

    const m = currentMission;

    switch (newState) {
        case STATES.SEARCH:
            isTyping = false;
            const input = document.getElementById('mission-input');
            if (input) {
                input.value = '';
                input.classList.remove('text-danger'); // Clear error style
                input.focus();
            }
            break;

        case STATES.BRIEFING:
            if (m && m.briefing) {
                const el = document.getElementById('briefing-content');
                await typeWriter(el, m.briefing);
            }
            break;

        case STATES.PROBLEM:
            if (m) {
                const el = document.getElementById('problem-content');
                const lines = [];
                if (m.problem_code) lines.push(m.problem_code);
                if (m.alerts && Array.isArray(m.alerts)) lines.push(...m.alerts);

                // Fallback if empty to prevent blocking
                if (lines.length === 0) lines.push("ERROR: DATA STREAM CORRUPTED", "MANUAL OVERRIDE REQUIRED");

                await typeWriter(el, lines);
            }
            break;

        case STATES.DECISION:
            isTyping = false;
            break;

        case STATES.INTEL:
            if (m) {
                const el = document.getElementById('intel-content');
                const lines = [...(m.intel || [])];
                if (m.fix_code) lines.push("REC: " + m.fix_code);
                await typeWriter(el, lines);
            }
            break;

        case STATES.EXECUTION:
            if (m && m.resolution) {
                const el = document.getElementById('execution-content');
                await typeWriter(el, m.resolution);
            }
            break;
    }
}

// Logic: Handle Decision
function makeDecision(idx) {
    if (!currentMission || !currentMission.options) return;
    if (currentState === STATES.ERROR) return;

    if (idx < 0 || idx >= currentMission.options.length) return; // Bounds check

    const choice = currentMission.options[idx];
    const isCorrect = choice === currentMission.correct_option;

    if (isCorrect) {
        currentStreak++;
        transitionTo(STATES.EXECUTION);
    } else {
        // Loss Aversion: Reset
        currentStreak = 0;
        transitionTo(STATES.INTEL);
    }
}

// Input Handling
document.addEventListener('keydown', (e) => {
    if (currentState === STATES.ERROR) return; // Block everything in error state
    if (isTyping) return;

    if (currentState === STATES.SEARCH) {
        if (e.key === 'Enter') {
            const input = document.getElementById('mission-input');
            if (!input) return;

            const val = input.value.trim();
            if (!val) {
                // Empty input handling -> blink err
                input.classList.add('text-danger');
                setTimeout(() => input.classList.remove('text-danger'), 500);
                return;
            }

            if (prepareMissionData(val)) {
                transitionTo(STATES.BRIEFING);
            } else {
                input.classList.add('text-danger');
                input.value = 'PROTOCOL_INVALID';
                setTimeout(() => {
                    input.value = '';
                    input.classList.remove('text-danger');
                }, 800);
            }
        }
    }

    else if (currentState === STATES.DECISION) {
        const key = e.key.toUpperCase();
        if (['A', 'B', 'C', 'D'].includes(key)) {
            const idx = key.charCodeAt(0) - 65;
            makeDecision(idx);
        }
    }

    else {
        // MVP: Linear advancement via Enter
        if (e.key === 'Enter') {
            const next = getNextLinearState(currentState);
            if (next) transitionTo(next);
        }
    }
});

document.body.addEventListener('click', (e) => {
    if (currentState === STATES.ERROR) return;
    if (currentState === STATES.DECISION) {
        const opt = e.target.closest('.option');
        if (opt) {
            const idx = parseInt(opt.dataset.idx);
            if (!isNaN(idx)) makeDecision(idx);
        }
    }
});

function getNextLinearState(current) {
    switch (current) {
        case STATES.BRIEFING: return STATES.PROBLEM;
        case STATES.PROBLEM: return STATES.DECISION;
        case STATES.INTEL: return STATES.EXECUTION;
        case STATES.EXECUTION: return STATES.SEARCH;
        default: return null;
    }
}
