# Firebase and Vercel setup checklist

## 1. Set up Firebase

- [ ] Sign in to the [Firebase console](https://console.firebase.google.com/) and create a project.
- [ ] In **Project settings**, add a web app (the `</>` icon). Copy the web app's `firebaseConfig` values.
- [ ] Open **Build > Firestore Database** and create a database. Choose a location appropriate for your project.
- [ ] In the Firestore **Rules** tab, replace the existing rules with the contents of [firestore.rules](./firestore.rules), then click **Publish**. Do not leave the database in test mode.

## 2. Connect and test locally

- [ ] Copy [.env.example](./.env.example) to a new file named `.env.local` in the project root.
- [ ] Fill in these values from `firebaseConfig`:

  ```text
  NEXT_PUBLIC_FIREBASE_API_KEY=<apiKey>
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=<authDomain>
  NEXT_PUBLIC_FIREBASE_PROJECT_ID=<projectId>
  NEXT_PUBLIC_FIREBASE_APP_ID=<appId>
  ```

- [ ] With Node.js 20.9 or newer installed, run `npm install`, then `npm run dev`. Open the URL shown in the terminal.
- [ ] Create a list and a task. Refresh the page and check that the task is still there.

The Firebase web configuration is public. Never put service account keys or other secrets in `NEXT_PUBLIC_` variables, and do not commit `.env.local`.

## 3. Deploy on Vercel

- [ ] Push the project to GitHub.
- [ ] Sign in to [Vercel](https://vercel.com/), select **Add New > Project**, and import the GitHub repository.
- [ ] In the project settings, add the four `NEXT_PUBLIC_FIREBASE_*` environment variables above with the same values as `.env.local` for the deployment environment.
- [ ] Deploy the project. If you add or change variables after a deployment, redeploy so the new values are included.
- [ ] Open the Vercel URL and confirm the app loads.

## 4. Test sharing

- [ ] On the first device, create a list and add a task. Copy its share code.
- [ ] Open the Vercel URL on a second device and join the list using the code.
- [ ] Complete the task on the second device. Refresh the first device and confirm the completed state remains visible.
- [ ] Record the Vercel URL and the expected and actual test results for the assignment.

Anyone with a list's code can view and edit it. Share codes only with trusted people and use test data, not sensitive information. See [README.md](./README.md) for the architecture and remaining assignment requirements.
