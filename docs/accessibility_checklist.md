# ReactDev Accessibility Guidelines (WCAG 2.1 AA)

This checklist establishes mandatory standards for all components in the ReactDev UI library.

## Core Rules
1. **Focus Rings**: All interactive elements must maintain a visible focus indicator with a minimum 3:1 contrast ratio against the background.
2. **Keyboard Navigation**:
   - Modals and dialogs must implement keyboard focus trapping.
   - Dropdowns and menus must close on `Escape` key press.
   - Tabs must support arrow-key navigation.
3. **ARIA Roles**:
   - Every custom interactive component must define correct `role`, `aria-expanded`, and `aria-controls` properties.
4. **Color Contrast**:
   - Normal text requires 4.5:1 minimum contrast.
   - Large text (18pt / 24px) requires 3:1 minimum contrast.
