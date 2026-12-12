// Toggle mode is opt-in; when disabled, Shift remains a hold-to-run control.
export function sprintRequested(toggleMode,latched,held){return toggleMode?latched:held;}
export function toggleSprint(latched){return !latched;}
