"use client";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
export default function ThemeSwitch() {
  const { setTheme } = useTheme();
  return (
    <button
      className="theme-switch"
      onClick={() =>
        setTheme(
          document.documentElement.classList.contains("dark")
            ? "light"
            : "dark",
        )
      }
    >
      <span className="to-dark">
        <Moon size={18} />
        <span className="sr-only">Use dark mode</span>
      </span>
      <span className="to-light">
        <Sun size={18} />
        <span className="sr-only">Use light mode</span>
      </span>
    </button>
  );
}
