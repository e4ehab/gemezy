<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.


## Code Architecture, Modularity & Optimization Guidelines

From now on, follow a modular and component-based development approach across the entire project.

**Core Principle: Never put all functionality, logic, and UI implementation into a single page or file when they can be separated into reusable, independent modules.**

The goal is to make the codebase cleaner, easier to understand, maintain, debug, optimize, and extend.

### 1. Separate Functionality into Dedicated Files

Whenever implementing a new functionality, feature, or complex logic, create a dedicated file for it instead of writing everything directly inside the page.

Depending on the functionality, use the appropriate structure:

- **Components:** Reusable UI elements and independent sections of a page.
- **Hooks:** Custom React hooks for reusable state management and client-side logic.
- **Utilities:** Helper functions, formatting, calculations, and shared logic.
- **Services:** API requests, external integrations, and business logic.
- **Server Actions:** Server-side operations and database interactions.
- **Types:** Shared TypeScript interfaces, types, and definitions.
- **Constants:** Static values, configurations, and shared options.

### 2. Keep Pages Clean and Lightweight

Pages should primarily handle:
- Importing the required components and functionality.
- Organizing the page layout.
- Passing the required props.
- Connecting the different modules together.

Avoid placing large amounts of business logic, complex state management, API operations, or extensive UI implementations directly inside page files.

Instead, move these responsibilities into dedicated modules and import them into the page.

### 3. Follow Single Responsibility Principle

Every file should have a clear and specific responsibility.

For example:
- A component should focus on rendering its UI.
- A hook should manage a specific piece of reusable client-side logic.
- A service should handle a specific business operation.
- A utility should perform a specific reusable task.

Avoid creating unnecessarily large files that handle multiple unrelated responsibilities.

### 4. Reusability

Before implementing functionality, check whether:
- Similar functionality already exists elsewhere in the project.
- An existing component or hook can be reused.
- The new functionality could be useful in other parts of the application.

Avoid duplicating code. Extract shared functionality into reusable modules when appropriate.

### 5. Performance Optimization

Modularization should also support performance optimization.

- Avoid unnecessary component re-renders.
- Avoid unnecessary client-side JavaScript.
- Keep server-side logic on the server whenever possible.
- Use dynamic imports or lazy loading for genuinely heavy components when beneficial.
- Avoid loading unnecessary dependencies.
- Keep client components as small as reasonably possible.
- Avoid turning server components into client components without a clear reason.

Do not assume that splitting files automatically improves performance. Optimize based on actual rendering and loading requirements.

### 6. Maintain Existing Project Architecture

Before creating or modifying files:
- Inspect the existing project structure.
- Follow the established naming conventions.
- Place files in the appropriate feature or shared directory.
- Respect existing import aliases.
- Follow the existing separation between client-side and server-side code.

Do not introduce unnecessary folders or architectural complexity.

### 7. Important Development Rules

- Do not write an entire feature inside one massive file.
- Do not duplicate existing functionality.
- Do not create abstractions for extremely simple, one-time operations when they add unnecessary complexity.
- Keep files focused, readable, and maintainable.
- Use clear and descriptive file names.
- Preserve existing functionality and behavior when refactoring.
- Keep TypeScript types explicit and properly organized.

### 8. Before Completing Any Task

Review the implementation and verify:

1. Is the page file clean and easy to understand?
2. Has complex functionality been extracted into dedicated files?
3. Are components and hooks reusable where appropriate?
4. Is there any duplicated logic?
5. Are server-side and client-side responsibilities properly separated?
6. Can another developer easily understand and modify the implementation?

**Final Rule:** Build features as independent, organized modules that are connected through clean imports. Pages should act as composition layers, not containers for the entire application's implementation.

<!-- END:nextjs-agent-rules -->
