"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { scrollToElement } from "@/lib/scroll";

interface SiteHeaderProps {
  onOpenChapters: () => void;
}

const NAV_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "Story", href: "#chapter-1" },
  { label: "About", href: "#about" },
] as const;

export function SiteHeader({ onOpenChapters }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => menuRef.current?.close();

  const navigate = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    closeMenu();
    requestAnimationFrame(() => scrollToElement(href.slice(1)));
  };

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to story content
      </a>
      <header className={`site-header${scrolled ? " is-scrolled" : ""}`} aria-label="Primary">
        <a
          className="wordmark"
          href="#home"
          onClick={(event) => navigate(event, "#home")}
        >
          <span className="wordmark__mark" aria-hidden="true">
            侍
          </span>
          <span className="wordmark__text">
            <span className="wordmark__main">LAST RONIN</span>{" "}
            <span className="wordmark__sub">A Samurai Legend</span>
          </span>
        </a>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} onClick={(event) => navigate(event, item.href)}>
              {item.label}
            </a>
          ))}
          <button type="button" className="nav-chapters" onClick={onOpenChapters} aria-haspopup="dialog">
            Chapters
          </button>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-button chapter-button"
            onClick={onOpenChapters}
            aria-label="Open chapter navigation"
            aria-haspopup="dialog"
          >
            <Menu size={19} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-button mobile-menu-button"
            onClick={() => menuRef.current?.showModal()}
            aria-label="Open navigation menu"
            aria-haspopup="dialog"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      <dialog ref={menuRef} className="nav-dialog" aria-labelledby="mobile-nav-title">
        <div className="nav-dialog__inner">
          <div className="nav-dialog__head">
            <p id="mobile-nav-title" className="nav-dialog__title">
              Navigate the legend
            </p>
            <button type="button" className="icon-button" onClick={closeMenu} aria-label="Close navigation menu">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile navigation">
            <ul className="nav-dialog__links">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a href={item.href} onClick={(event) => navigate(event, item.href)}>
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    requestAnimationFrame(onOpenChapters);
                  }}
                >
                  Chapters
                </button>
              </li>
            </ul>
          </nav>
          <p className="nav-dialog__meta">Six chapters · One path · A final choice</p>
        </div>
      </dialog>
    </>
  );
}
