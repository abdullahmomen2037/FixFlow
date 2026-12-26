// Ported by Studio from the agreed design .studio/designs/parts/footer.html; wired with the app's brand and
// the colour-mode switch. The markup, classes and CSS are the design's.
import { useT } from "../../lib/i18n/LocalizationProvider";
import { ThemeSwitch } from "./ThemeSwitch";
import "./FooterPart.css";

export function FooterPart({ tagline, brand, initials }: { tagline: string; brand: string; initials: string; onNavigate?: (path: string) => void }) {
  const { t } = useT();
  return (
    <div className="studio-part-footer" data-part-root="footer" style={{ display: "contents" }}>
      <footer className="ff-footer">
        <div className="ds-bar">
          <span className="ff-footer-brand">
            <span className="ff-footer-mark" aria-hidden="true">{initials}</span>
            <span className="ds-brand-text">{brand}</span>
          </span>
          {" "}
          <span className="ff-footer-line">{tagline}</span>
          {" "}
          <span className="ds-spacer" />
          <ThemeSwitch className="ds-only-wide" />
          <span className="ds-only-narrow"><ThemeSwitch /></span>
          <span className="sr-only">{t("theme.label")}</span>
        </div>
      </footer>
    </div>
  );
}
