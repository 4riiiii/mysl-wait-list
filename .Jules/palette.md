## 2025-05-15 - [Avoid System Cursor Suppression]
**Learning:** Suppressing the system cursor (`cursor: none`) without a pixel-perfect, highly performant replacement creates a significant accessibility barrier. Even with a replacement, users often prefer the familiarity and zero-latency of the system cursor.
**Action:** Always prefer the system cursor. If a custom cursor is required for "delight", ensure it is an enhancement that follows the system cursor rather than replacing it, or provide a toggle to restore the system default.

## 2025-05-15 - [Form Accessibility and Dynamic Feedback]
**Learning:** Visual-only error messages (like floating text) are often invisible to screen readers unless explicitly linked using `aria-describedby` and given an appropriate role like `alert`.
**Action:** When adding inline validation or error messages, always use `aria-invalid` on the input and `aria-describedby` to link the error text, ensuring the text has `role="alert"` if it appears dynamically.
