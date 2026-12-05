# Local accessibility and responsive review

Playwright Chromium reviews 360, 768, and 1440-pixel layouts, light/dark themes, drawer Escape/focus restoration, model keyboard navigation, visible controls, saved content, and absence of horizontal page overflow. Component tests cover labeled composer controls, Enter/Shift+Enter/IME, and disabled states. CSS includes visible focus and reduced-motion rules. This is a focused local review, not a screen-reader or WCAG certification.

Screenshots use seeded demonstration data and blank sign-in inputs:

- [Sign-in](screenshots/sign-in.png)
- [1440 light](screenshots/workspace-1440-light.png), [768 light](screenshots/workspace-768-light.png), [360 light](screenshots/workspace-360-light.png)
- [1440 dark](screenshots/workspace-1440-dark.png), [360 dark](screenshots/workspace-360-dark.png)
- [Saved conversation](screenshots/saved-chat.png)

Visual inspection fixed mid-transition dark captures and improved light-theme text contrast. Browser version and machine details are in [performance data](performance.json); representative contrast calculations are in [contrast data](contrast.json).
