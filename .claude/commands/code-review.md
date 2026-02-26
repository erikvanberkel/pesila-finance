Run a code review on the latest uncommitted or most recent commit changes.

## Instructions

1. Determine what to review:
   - If there are uncommitted changes, review those (`git diff` + `git diff --staged`)
   - If the working tree is clean, review the most recent commit (`git diff HEAD~1..HEAD`)

2. Launch a `code-reviewer` subagent to perform a thorough review covering:
   - **Correctness**: Logic errors, off-by-one, null handling, missing edge cases
   - **Security**: Injection, auth bypass, data exposure (OWASP top 10)
   - **Consistency**: Does the code follow existing project conventions from CLAUDE.md and the codebase?
   - **Architecture**: Proper layer separation, dependency direction, CQRS patterns
   - **Tests**: Coverage gaps, missing assertions, fragile test patterns
   - **C# conventions**: `null!` in EF constructors, `Guid.CreateVersion7()`, sealed classes, etc.

3. Only report findings you are **confident** about. Skip nitpicks and style preferences.

4. Format the output as:
   - A short summary (1-2 sentences)
   - Grouped findings by severity: **Critical** > **Warning** > **Suggestion**
   - Each finding: file path, line range, description, and recommended fix

5. If there are findings, update `tasks/lessons.md` with any new patterns worth remembering.

6. If there are no significant findings, say so concisely.
