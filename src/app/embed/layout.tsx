/**
 * LMS içinde gömülü ekranlar. Kök üstbilgi SiteHeader tarafından /embed altında basılmaz.
 * Dar (360px) ve ~900px iframe'ler için sıkı kenar boşluğu.
 */
export default function EmbedLayout({ children }: { children: React.ReactNode }) {
  return <div className="px-3 py-3">{children}</div>;
}
