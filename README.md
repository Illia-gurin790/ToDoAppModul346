# Together

Together helps people manage tasks alone or with others. Create a list, add tasks, and share its code so someone on another device can see and update the same list. Vercel hosts the Next.js app; Cloud Firestore stores and synchronizes the lists without running your own database.

For a step-by-step setup checklist, see [TASKS.md](./TASKS.md).

## Set up Firebase

1. Create a Firebase project and register a web app in its project settings.
2. Create a Cloud Firestore database. In its **Rules** tab, replace the rules with the contents of `firestore.rules` and publish them. Do not leave Firestore in test mode.
3. Copy `.env.example` to `.env.local` and fill in the values from the Firebase web app's configuration. These values identify the project and are public; do not put service account credentials or other secrets in `NEXT_PUBLIC_` variables.
4. With Node.js 20.9 or newer installed, run `npm install` and then `npm run dev`. Open the local URL printed by Next.js.

Create a list and keep its 32-character code. Lists are remembered in the current browser; the code is needed to access one from another browser or after clearing browser storage. Anyone who knows a code can read, add, complete, and delete tasks in that list. Codes are bearer secrets: share them only with trusted people. There are no accounts, membership management, revocation, or recovery. The rules prevent listing all lists, validate writes, and require knowledge of the random list ID, but cannot stop a code holder from sharing it. Use only test data, not sensitive information. Firebase usage and billing limits still apply.

## Deploy and demonstrate

1. Push the repository to GitHub and import it into Vercel.
2. Add the four `NEXT_PUBLIC_FIREBASE_*` variables from `.env.local` in the Vercel project settings, then deploy or redeploy. Never commit `.env.local`.
3. Open the Vercel URL on two devices. Create a list and task on the first, copy its code, and join on the second. Complete the task on the second device, then refresh the first: the completion must remain visible.

Vercel builds and hosts the app. The browser sends list and task data directly to Firestore, which persists it and sends live updates to subscribed browsers; the share code identifies and grants access to the list. Firebase operates the database, while you configure the project and rules. Vercel operates the hosting, while you configure the deployment and environment variables. Check the current Firebase and Vercel free-tier limits before presenting, since usage limits can change.

For the assignment, record the actual Vercel URL and your two-device test result, and draw or photograph an architecture card with these data flows. These require your own cloud accounts and devices.
