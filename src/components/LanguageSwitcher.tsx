"use client";

import {useLocale} from 'next-intl';
import {usePathname, useRouter} from '@/i18n/navigation';
import {jalurDalam} from '@/lib/jalur';

export default function LanguageSwitcher({
  paths
}: {
  /**
   * Present on article and service pages, whose slugs differ per language.
   * Maps each locale to the full path (without locale prefix) the toggle
   * opens; the page picks the fallback when there is no paired page. When
   * absent, the toggle keeps the current pathname, translated by JALUR where
   * the segment differs.
   */
  paths?: Record<string, string>;
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="lang-toggle">
      {(['id', 'en'] as const).map((lang) => (
        <button
          key={lang}
          className={locale === lang ? 'active' : undefined}
          aria-current={locale === lang ? 'true' : undefined}
          aria-label={lang === 'id' ? 'Bahasa Indonesia' : 'English'}
          onClick={() => router.replace(paths?.[lang] ?? jalurDalam(lang, pathname), {locale: lang})}
        >
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
