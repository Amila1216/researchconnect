# ResearchConnect

A responsive academic mentorship frontend for the university project. Built with React, Vite, Lucide icons and component-specific CSS. The interface follows the supplied ResearchConnect mockups. The same mentor identity is used across search, requests, dashboards and conversations.

## Run locally

Install Node.js 22.12 or later, then open a terminal in the folder containing package.json.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. No API key or environment file is needed.

| Command | Result |
| --- | --- |
| `npm run build` | Production files in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run standalone` | Open `standalone/index.html` directly in a browser for a single-file demo |
| `npm run format` | Format the JSX, JavaScript and CSS sources |
| `npx playwright install chromium` | Install the browser used for the end-to-end suite |
| `npm test` | Run the Chromium tests against the app in a local Vite server |

To use an existing Chromium executable for testing, set the optional CHROMIUM_PATH environment variable. Hash routes support static hosting in a subdirectory.

## Walk through the demo

1. Open **Find a Mentor** and choose **Request Guidance** for Dr. Anjali Rathnayake. Select an area, enter your question and expected support, then send it.
2. Open **View My Requests**. The request is pending. You can attach sample files and inspect the request details.
3. Use the account menu to switch to **Mentor**. The selected mentor receives the demo request. Review it and choose **Accept**.
4. Under **Active Mentees**, open the new conversation and send a message. Switch to **Student** and open **Messages** to see it.
5. Choose **Admin** in the account menu to review a mentor application, change the chart period or inspect reported conversations.
6. To start again, log out and use **Login → Reset demo data**. This clears local demo records and attachments in the current browser.

| Route | View |
| --- | --- |
| `#/` | Home, getting started and upcoming workshops |
| `#/mentors` | Directory with filters, sorting and grid or list views |
| `#/areas` | Searchable research areas |
| `#/mentors/anjali` | Mentor profile, guidance form and attachments |
| `#/resources` | Search, bookmarks, research guides and workshop registration |
| `#/register` and `#/login` | Registration and demo role selection |
| `#/student` | Requests, mentors, saved resources and profile |
| `#/mentor` | Request decisions, mentees, completion and availability |
| `#/messages` | Conversations, files, blocking and reports |
| `#/admin` | Activity, verification, directories, requests, reports and settings |

## Demo boundaries

Use fictional information and test documents only. Login selects a role without authenticating the visitor. The registration password is validated locally and discarded. Researchers share the student portal. A mentor application is added to the local review queue and opens a sample mentor account. Checking a verification record changes demo review status and statistics. The six public mentor profiles are seeded separately.

Changes persist in localStorage and attachments in IndexedDB, subject to browser storage settings. Use one tab to switch roles. There is no backend, database server, email delivery, real-time cross-device messaging or server-side access control. People, dates, statistics, workshops and example messages are illustrative. External research services open in separate tabs and require internet access.

## Code layout

- `src/main.jsx` and `src/Header.jsx` handle routing, shared state, notifications and role switching.
- `src/data.js` and `src/learning.js` hold sample profiles, requests, directory data and learning content.
- `src/files.js` manages local attachments. `src/Modal.jsx` provides shared dialogs.
- `src/Home.jsx`, `Auth.jsx`, `Discovery.jsx`, `Resources.jsx`, `Dashboards.jsx`, `Messages.jsx` and `Admin.jsx` implement the screens.
- `src/images/` holds the visual assets taken from the supplied mockups. Roboto and Outfit load locally from Fontsource.
- `tests/portal.spec.js` covers registration, switching roles, requests, chat, resources, admin review, discovery and responsive layouts.

Before real deployment, connect authenticated account sessions, server-side role and relationship checks, persistent data and protected file storage. Replace demo identities, workshop listings and metrics with approved content.
