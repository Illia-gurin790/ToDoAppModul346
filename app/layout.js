import "./globals.css";

export const metadata = {
  title: "Together | Shared to-do lists",
  description: "A simple to-do list to share with your people.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
