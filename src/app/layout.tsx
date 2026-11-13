import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { CircleInfo, Folder, Gamepad, Globe, Play, Save, Upload } from "pixelarticons/react";
import "./globals.css";
import { PreferenceControls, PreferencesProvider } from "@/components/ui/Preferences";
import { SiteSearch } from "@/components/ui/SiteSearch";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "emu — local console, browser player",
  description:
    "Play retro console games entirely on your device. No accounts. No uploads. Bring your own files or play free homebrew.",
};

const RAIL_ITEMS = [
  { href: "/#top-games", label: "Top games", icon: Play },
  { href: "/#catalog", label: "Game library", icon: Folder },
  { href: "/browser-games", label: "Browser games", icon: Globe },
  { href: "/#play-local", label: "Play local", icon: Save },
  { href: "/#consoles", label: "Choose a console", icon: Gamepad },
  { href: "/#how-it-works", label: "Field manual", icon: CircleInfo },
] as const;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body>
        <PreferencesProvider>
          <a className="skip-link" href="#main-content">SKIP TO CONTENT</a>
          <aside className="site-rail">
            <Link href="/" className="rail-brand" aria-label="emu home"><span>e</span></Link>
            <nav className="rail-nav" aria-label="Main navigation">
              {RAIL_ITEMS.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className="rail-link" aria-label={label} title={label}>
                  <Icon width={20} height={20} aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              ))}
            </nav>
            <span className="rail-local">LOCAL<br />PLAY</span>
          </aside>

          <div className="app-column">
            <header className="site-header">
              <div className="site-header__inner">
                <SiteSearch />
                <div className="site-header__right">
                  <Link
                    href="/#play-local"
                    className="add-game-button"
                    aria-label="Add game"
                  >
                    <Upload width={16} height={16} aria-hidden="true" />
                    <span>Add game</span>
                  </Link>
                  <PreferenceControls />
                </div>
              </div>
            </header>
            <div className="site-content">{children}</div>
            <footer className="site-footer">
              <div className="site-footer__inner">
                <p>
                  Games run locally with EmulatorJS. No accounts. No uploads. Not affiliated
                  with Nintendo, Sony, or any console manufacturer.
                </p>
                <p className="site-footer__credits">
                  <Link href="/privacy">PRIVACY</Link>
                  <span> / </span>
                  <Link href="/terms">TERMS</Link>
                  <span> / </span>
                  <Link href="/takedown">TAKEDOWN</Link>
                </p>
                <p className="site-footer__credits">
                  <a href="/emulatorjs/LICENSE">ENGINE LICENSE</a>
                  <span> / </span>
                  <a href="https://github.com/halfmage/pixelarticons">PIXELARTICONS · MIT</a>
                </p>
              </div>
            </footer>
          </div>
        </PreferencesProvider>
      </body>
    </html>
  );
}
