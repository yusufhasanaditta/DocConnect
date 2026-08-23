# MUST READ: Developer & AI Agent Guidelines

**CRITICAL INSTRUCTION FOR ALL AI AGENTS (CLAUDE, GPT, ANTIGRAVITY, ETC.) AND HUMAN DEVELOPERS:**
You MUST read and strictly adhere to this document before writing, modifying, or deleting any code in this repository. Failure to follow these guidelines violates the core architecture and security principles of DocConnect.

## 1. Code Quality & Architecture (Google / Amazon Standards)
- **Zero Duplication**: Do not repeat yourself (DRY). If a UI component or utility function is used more than twice, extract it into a highly reusable, pure component.
- **Lightweight & Efficient**: Write clean, concise code. Do not add unnecessary libraries (e.g., do not add Lodash if a native Array method works).
- **Cleanup Routine**: Always remove unused imports, dead code, `console.log` statements, and commented-out code blocks before finalizing your task.
- **Component Modularity**: Keep React components small. If a file exceeds 200 lines, carefully consider breaking it down into sub-components.

## 2. Security First
- **No Hardcoded Secrets**: NEVER hardcode API keys, tokens, or passwords in the source code. Always use environment variables (`.env` files, accessed via `import.meta.env` in Vite).
- **Sanitize Inputs**: All user inputs must be strictly validated and sanitized to prevent XSS and injection attacks.
- **Secure Authentication**: Authentication flows must strictly handle token storage (use HttpOnly cookies or secure local storage mechanisms).

## 3. UI/UX & Responsiveness (App-like Feel)
- **Mobile-First App Container**: The web app is designed to look exactly like a native mobile app. It is constrained to a `max-width: 440px` container. Do NOT break this container layout on desktop.
- **Premium Aesthetics**: Maintain the established design system (`Inter` font, soft shadows, vibrant gradients, micro-interactions). Every new component must meet the high-end UI standard set in the authentication flow.

## 4. Git & Version Control
- **Atomic Commits**: Commits must be small, focused, and represent a single logical change.
- **Professional Commit Messages**: Use standard conventional commits (e.g., `feat: added doctor dashboard`, `fix: corrected OTP validation loop`, `style: enhanced button hover states`).
- **Branching**: Do not commit directly to `main` for experimental features.

By reading this file, you agree to execute your tasks efficiently, safely, and cleanly. 
**PROCEED WITH YOUR TASK.**
