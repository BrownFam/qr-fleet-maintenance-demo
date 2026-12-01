import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { Shell } from "@/components/shell";
import { FleetProvider } from "@/components/use-fleet";
import "./globals.css";

const bootErrorScript = `
(function () {
  function show(text) {
    var el = document.getElementById("boot-error");
    if (!el) {
      el = document.createElement("div");
      el.id = "boot-error";
      el.setAttribute("role", "alert");
      el.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:99999;background:#c8102e;color:#fff;padding:12px 16px;font:600 15px/1.4 system-ui,sans-serif";
      (document.body || document.documentElement).appendChild(el);
    }
    el.textContent = text;
  }
  window.onerror = function (message, source, line, col, error) {
    var detail = error && error.message ? error.message : message;
    show(String(detail));
  };
  window.addEventListener("unhandledrejection", function (event) {
    var reason = event.reason;
    var detail = reason && reason.message ? reason.message : String(reason);
    show(detail);
  });
})();
`;

const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Fleet Service",
  description: "Scan a machine tag and open its service history.",
  applicationName: "Fleet Service",
  appleWebApp: { capable: true, title: "Fleet Service", statusBarStyle: "black-translucent" },
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
};

export const viewport: Viewport = {
  themeColor: "#1c1917",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body className="font-sans antialiased">
        <script dangerouslySetInnerHTML={{ __html: bootErrorScript }} />
        <FleetProvider>
          <Shell>{children}</Shell>
        </FleetProvider>
      </body>
    </html>
  );
}
