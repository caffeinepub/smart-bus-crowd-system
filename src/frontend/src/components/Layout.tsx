import { Button } from "@/components/ui/button";
import {
  Bus,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export type Page = "home" | "map" | "driver" | "admin";

interface LayoutProps {
  children: React.ReactNode;
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

const NAV_ITEMS: { page: Page; label: string; icon: React.ReactNode }[] = [
  { page: "home", label: "Home", icon: <Home className="w-4 h-4" /> },
  { page: "map", label: "Live Map", icon: <MapPin className="w-4 h-4" /> },
  {
    page: "driver",
    label: "Driver Portal",
    icon: <User className="w-4 h-4" />,
  },
  {
    page: "admin",
    label: "Admin Dashboard",
    icon: <LayoutDashboard className="w-4 h-4" />,
  },
];

export function Layout({ children, currentPage, onNavigate }: LayoutProps) {
  const { identity, login, clear, isLoggingIn } = useInternetIdentity();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-border shadow-xs">
        <div className="max-w-[1140px] mx-auto px-4 h-16 flex items-center justify-between">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="flex items-center gap-2.5 font-bold text-xl text-primary hover:opacity-80 transition-opacity"
            data-ocid="nav.link"
          >
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <Bus className="w-5 h-5 text-white" />
            </div>
            <span>Smart Bus</span>
          </button>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                type="button"
                key={item.page}
                onClick={() => onNavigate(item.page)}
                data-ocid="nav.link"
                className={`relative px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  currentPage === item.page
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {item.label}
                {currentPage === item.page && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 w-5 bg-primary rounded-full"
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Auth + mobile */}
          <div className="flex items-center gap-2">
            {identity ? (
              <div className="hidden md:flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded">
                  {identity.getPrincipal().toString().slice(0, 10)}&#8230;
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clear}
                  data-ocid="nav.button"
                >
                  <LogOut className="w-3.5 h-3.5 mr-1" /> Logout
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                onClick={login}
                disabled={isLoggingIn}
                className="hidden md:flex"
                data-ocid="nav.button"
              >
                <LogIn className="w-3.5 h-3.5 mr-1" />
                {isLoggingIn ? "Connecting..." : "Login"}
              </Button>
            )}
            <button
              type="button"
              className="md:hidden p-2 rounded-md hover:bg-muted"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-border bg-white"
            >
              <div className="px-4 py-3 space-y-1">
                {NAV_ITEMS.map((item) => (
                  <button
                    type="button"
                    key={item.page}
                    onClick={() => {
                      onNavigate(item.page);
                      setMobileOpen(false);
                    }}
                    className={`flex items-center gap-2 w-full px-3 py-2.5 text-sm font-medium rounded-md ${
                      currentPage === item.page
                        ? "bg-accent text-primary"
                        : "text-muted-foreground hover:bg-muted"
                    }`}
                    data-ocid="nav.link"
                  >
                    {item.icon} {item.label}
                  </button>
                ))}
                <div className="pt-2 border-t border-border">
                  {identity ? (
                    <button
                      type="button"
                      onClick={clear}
                      className="flex items-center gap-2 w-full px-3 py-2.5 text-sm text-destructive"
                      data-ocid="nav.button"
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={login}
                      disabled={isLoggingIn}
                      className="flex items-center gap-2 w-full px-3 py-2.5 text-sm text-primary"
                      data-ocid="nav.button"
                    >
                      <LogIn className="w-4 h-4" />{" "}
                      {isLoggingIn ? "Connecting..." : "Login"}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main content */}
      <main className="max-w-[1140px] mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-white mt-12">
        <div className="max-w-[1140px] mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            <div>
              <div className="flex items-center gap-2 font-bold text-primary mb-3">
                <Bus className="w-4 h-4" /> Smart Bus
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Real-time crowd management for smarter city transit.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Passengers</h4>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li>Live Bus Map</li>
                <li>Route Recommendations</li>
                <li>Crowd Alerts</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Operators</h4>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li>Driver Portal</li>
                <li>Fleet Management</li>
                <li>Analytics</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Platform</h4>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li>Internet Computer</li>
                <li>Decentralized</li>
                <li>Open Source</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border pt-4 flex flex-col sm:flex-row justify-between items-center gap-2">
            <p className="text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()}. Built with &#10084;&#65039;
              using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
