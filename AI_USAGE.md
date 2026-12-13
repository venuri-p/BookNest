# 🤖 AI Usage Documentation – BookNest

## 1. AI Tools Used

**Tool:** ChatGPT

ChatGPT was used as a supporting tool during the development and documentation of BookNest.

The main purposes of using AI were:

- Understanding React Native, Expo, and related development concepts.
- Getting explanations of Redux Toolkit, RTK Query, API integration, and local data persistence.
- Reviewing the project structure and identifying ways to keep the code organized.
- Getting assistance with preparing project documentation, including `README.md` and `AGENTS.md`.
- Understanding implementation approaches and troubleshooting development-related questions.

AI was used as an assistant, not as a replacement for understanding or verifying the application code.

## 2. Example of Correcting AI-Generated Output

### Example: Navigation Architecture

**AI-generated suggestion:**

While preparing the `AGENTS.md` documentation, the initial AI-generated version suggested using **Expo Router** for application navigation.

**Problem identified:**

After reviewing the existing BookNest source code, I found that the application was already using **React Navigation**, not Expo Router.

The project contains navigation files such as:

- `src/navigation/RootNavigator.tsx`
- `src/navigation/AuthNavigator.tsx`
- `src/navigation/HomeNavigator.tsx`
- `src/navigation/MainTabNavigator.tsx`
- `src/navigation/types.ts`

These files demonstrate the existing React Navigation architecture.

**Correction made:**

I changed the AI-generated instructions to specify React Navigation and removed the Expo Router instructions.

**Why I made this correction:**

Introducing Expo Router would have contradicted the existing project architecture and could have encouraged unnecessary changes to the navigation system.

I therefore kept the documentation consistent with the actual implementation.

This example demonstrates why AI-generated suggestions should be checked against the existing source code rather than accepted without verification.

## 3. Reviewing and Verifying AI Suggestions

AI-generated explanations and documentation were treated as suggestions that required verification.

During this process:

- Existing source files were reviewed to understand the actual implementation.
- Technology and library descriptions were checked against `package.json`.
- The folder structure was compared with the actual repository.
- Navigation and state-management descriptions were aligned with the implemented architecture.
- Suggested changes were considered in relation to the assignment requirements.

## 4. Personal Responsibility

Although AI tools supported the development and documentation process, I am responsible for the final application and the code submitted.

I understand that:

- AI-generated code and explanations may contain incorrect assumptions.
- Suggestions must be checked against the actual application.
- I should be able to explain the purpose of the technologies and libraries used.
- I am responsible for testing and verifying the final implementation.

**The final implementation and documentation are reviewed and validated against the BookNest project rather than relying blindly on AI-generated output.**