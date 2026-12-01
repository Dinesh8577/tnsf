# TNSF Web App

Admin web application for the Tamil Nadu Science Forum (TNSF). It provides authentication, user and membership management, products, subscriptions, payments, location masters (country / state / district), Thulir registration forms, and a dashboard with charts and reports.

## Table of Contents
- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [Available Scripts](#available-scripts)
- [Environment Variables](#environment-variables)
- [Tools and Libraries Used](#tools-and-libraries-used)
- [Project Structure](#project-structure)
- [State Management Flow](#state-management-flow)
- [Coding Standard](#coding-standard)
- [Git Workflow](#git-workflow)
- [Troubleshooting](#troubleshooting)

## Prerequisites
- [Node.js](https://nodejs.org/) `>= 24.11.1` (see `engines` in `package.json`) and npm
- [Git](https://git-scm.com/)
- [Visual Studio Code](https://code.visualstudio.com/)

## Environment Setup
1. Clone the repository:
   ```
   git clone <repository-url>
   cd tnsf_webapp
   ```
2. Open the folder in VS Code: `File` > `Open Folder...`.
3. Open a terminal and install dependencies:
   ```
   npm install
   ```
4. Create a `.env` file in the project root (see [Environment Variables](#environment-variables)).
5. Start the development server:
   ```
   npm start
   ```
   Vite serves the app at http://localhost:5173 by default.

## Available Scripts
| Command         | Description                                          |
| --------------- | ---------------------------------------------------- |
| `npm start`     | Starts the Vite dev server                           |
| `npm run dev`   | Runs ESLint, then starts the Vite dev server         |
| `npm run build` | Creates a production build (`dist/`)                 |
| `npm run lint`  | Lints `.js`, `.ts`, `.jsx`, `.tsx` files with ESLint |

> `npm test` and `npm run eject` are inherited from Create React App and do not work with Vite.

## Environment Variables
Vite only exposes variables prefixed with `VITE_`. Check `src/services/axios.ts` for the names actually used.

| Variable            | Description                 |
| ------------------- | --------------------------- |
| `VITE_API_BASE_URL` | Base URL of the backend API |

Example `.env`:
```
VITE_API_BASE_URL=http://localhost:8000/api
```

## Tools and Libraries Used
| Dependency                | Version    | Purpose                    |
| ------------------------- | ---------- | -------------------------- |
| react / react-dom         | ^19.2.4    | UI library                 |
| typescript                | ^4.9.5     | Type safety                |
| vite                      | ^7.3.1     | Build tool and dev server  |
| @vitejs/plugin-react      | ^5.1.2     | React support for Vite     |
| react-router-dom          | ^6.18.0    | Routing                    |
| redux                     | ^5.0.1     | State container            |
| react-redux               | ^9.2.0     | React bindings for Redux   |
| redux-saga                | ^1.4.2     | Side-effect handling       |
| axios                     | ^1.13.4    | HTTP client                |
| antd                      | 5.21.0     | UI components              |
| react-toastify            | ^10.0.6    | Notifications              |
| highcharts / highcharts-react-official | ^12.5.0 / ^3.2.3 | Dashboard charts |
| exceljs, file-saver       | ^4.4.0 / ^2.0.5 | Excel export          |
| pdfmake                   | ^0.3.3     | PDF export                 |
| react-icons               | ^5.3.0     | Icons                      |
| react-idle-timer          | ^5.7.2     | Session timeout detection  |
| react-highlight-words     | ^0.21.0    | Table search highlighting  |
| eslint                    | ^9.29.0    | Linting                    |

## Project Structure
```
tnsf_webapp/
├── public/
├── package.json
└── src/
    ├── index.tsx          # Entry point (Redux Provider + App)
    ├── App.tsx            # Root component
    ├── actions/           # Action creators
    │   └── constants/     # Action type constants
    ├── assets/            # Global styles and images
    ├── components/        # Reusable components (layout, loader, pagination,
    │   │                  #   permissionRoute, sessionTimeout, charts, ...)
    │   ├── thulirForm/    # Multi-step Thulir form components
    │   └── users/         # User-related components
    ├── pages/             # Page-level screens
    │   ├── dashBoard.tsx
    │   ├── account/
    │   ├── district/
    │   ├── members/
    │   ├── products/
    │   ├── state/
    │   ├── subscription/
    │   └── users/
    ├── reducers/          # Redux reducers (combined in index.ts)
    ├── routes/            # Route definitions
    │   └── routeGuard/    # Protected route guards
    ├── sagas/             # Redux-Saga watchers/workers (root in index.ts)
    ├── services/          # API calls (axios instance in axios.ts)
    ├── store/             # Redux store configuration
    └── types/             # TypeScript interfaces and types
```

## State Management Flow
Each module (auth, category, country, district, membership, payments, product, state, subscribe, thulirForm, user) follows the same flow:

```
Component/Page
   → dispatches action (actions/<module>Action.ts, constants in actions/constants)
   → saga (sagas/<module>Saga.tsx) calls service (services/<module>Service.ts)
   → service uses the shared axios instance (services/axios.ts)
   → saga dispatches STARTED / SUCCESS / FAILED action
   → reducer (reducers/<module>Reducer.ts) updates the store
   → component re-renders from the updated state
```

To add a new module, create the matching files in `actions`, `actions/constants`, `reducers`, `sagas`, `services`, `types`, and `pages`, then register the reducer in `reducers/index.ts` and the saga in `sagas/index.ts`.

## Coding Standard
### Naming Convention
Any folder, function, file, or variable name should be meaningful, self-explanatory, and represent the functionality implemented. Module-wise folders are named after the module, in singular. Module-wise files start with the module name followed by the functionality.

1. **Folders:** camel case. Example: `userModule`
2. **React components:** Pascal case. Example: `UserDetail`
3. **File names:** camel case. Example: `userDetail`
4. **Function names:** camel case. Event handlers start with `handle`. Example: `handleOnChange`
5. **Variable names:** camel case. Example: `userId`
6. **Action constants:** `MODULE_FUNCTIONALITY_STATUS`. Example: `BIBLE_GET_DETAIL_STARTED`
7. **Action functions:** camel case, `moduleFunctionality`. Example: `bibleGetDetail`

### React Component / Page Structure
1. Start with import statements: external packages first, then project files.
2. Declare an interface for the needed methods and global state variables before the component.
3. Derive the component props from the interface and pass the required methods/state as arguments.
4. Initialize global (Redux) state variables first.
5. Declare and initialize local state variables next.
6. Write page-specific functions and event handlers next.
7. Write the code that processes updated Redux state and re-renders the UI (effects) next.
8. Write the returned UI components last.

## Git Workflow
- Create a branch from the development branch: `feature/<module>-<description>`.
- Keep commits small, with meaningful messages.
- Run `npm run lint` before pushing.
- Open a pull request for review before merging.

## Troubleshooting
- **Dependency errors:** delete `node_modules` and `package-lock.json`, then run `npm install`.
- **Wrong Node version:** run `node -v` and install a version that satisfies `engines`.
- **Port already in use:** run `npm start -- --port 3000`.
- **Env variable is `undefined`:** make sure it is prefixed with `VITE_` and restart the dev server.