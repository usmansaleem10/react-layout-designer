import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { DesignerLabels } from '../labels.js';
import { cn } from '../lib/cn.js';
import type { LayoutSection, Target } from '../model/types.js';
import type { LayoutDesignerClassNames } from './types.js';

export type RenderSectionPreview = (section: LayoutSection, target: Target) => ReactNode;

interface PreviewProps {
  sections: readonly LayoutSection[];
  target: Target;
  labels: DesignerLabels;
  renderSection: RenderSectionPreview;
  highlightKey: string | null;
  classNames: LayoutDesignerClassNames;
  dir: 'ltr' | 'rtl';
}

const sectionHeading =
  'rld:mb-[calc(var(--mm)*1)] rld:text-[0.85em] rld:font-semibold rld:tracking-wide rld:text-paper-muted rld:uppercase';

/**
 * A4 page at true aspect ratio (210 x 297 mm), scaled to the available width with
 * container query units: `--mm` is one millimetre of paper at the current scale.
 */
export function PaperPreview({
  sections,
  labels,
  renderSection,
  highlightKey,
  classNames,
  dir,
}: PreviewProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const [overflowing, setOverflowing] = useState(false);
  const visible = sections.filter((section) => section.print.show);

  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    const measure = () => {
      setOverflowing(page.scrollHeight > page.clientHeight + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(page);
    for (const child of Array.from(page.children)) observer.observe(child);
    return () => {
      observer.disconnect();
    };
  }, [sections]);

  return (
    <div className="rld:@container rld:mx-auto rld:w-full rld:max-w-[min(100%,calc((100dvh-8rem)*210/297))]">
      <div
        ref={pageRef}
        dir={dir}
        data-testid="paper-page"
        aria-label={labels.previewPrintCaption}
        role="document"
        style={{ '--mm': 'calc(100cqi / 210)' } as CSSProperties}
        className={cn(
          'rld:relative rld:aspect-[210/297] rld:w-full rld:overflow-hidden rld:rounded-sm rld:bg-paper rld:text-paper-foreground rld:shadow-card rld:ring-1 rld:ring-border',
          'rld:p-[calc(var(--mm)*15)] rld:text-[calc(var(--mm)*3.4)] rld:leading-snug',
          classNames.page,
        )}
      >
        {visible.length === 0 ? (
          <p className="rld:pt-[calc(var(--mm)*40)] rld:text-center rld:text-paper-muted">
            {labels.previewEmpty}
          </p>
        ) : (
          <div className="rld:flex rld:flex-col rld:gap-[calc(var(--mm)*4)]">
            {visible.map((section) => (
              <section
                key={section.key}
                data-preview-key={section.key}
                aria-label={section.heading}
                style={{
                  textAlign: section.print.align,
                  minHeight:
                    section.print.heightMm === null
                      ? undefined
                      : `calc(var(--mm) * ${section.print.heightMm})`,
                }}
                className={cn(
                  'rld:flex rld:flex-col rld:rounded-[calc(var(--mm)*0.8)] rld:outline-offset-[calc(var(--mm)*1.2)]',
                  'rld:motion-safe:transition-[outline-color] rld:motion-safe:duration-(--rld-motion-duration)',
                  highlightKey === section.key
                    ? 'rld:outline-2 rld:outline-primary rld:outline-dashed'
                    : 'rld:outline-2 rld:outline-transparent',
                  classNames.previewSection,
                )}
              >
                {section.heading.trim() !== '' && (
                  <h3 className={sectionHeading}>{section.heading}</h3>
                )}
                <div>{renderSection(section, 'print')}</div>
                {section.print.heightMm !== null && (
                  <div aria-hidden className="rld:min-h-0 rld:flex-1 rld:paper-ruled" />
                )}
              </section>
            ))}
          </div>
        )}
        {overflowing && (
          <p className="rld:absolute rld:inset-x-0 rld:bottom-0 rld:bg-linear-to-t rld:from-paper rld:from-60% rld:to-transparent rld:pt-[calc(var(--mm)*10)] rld:pb-[calc(var(--mm)*4)] rld:text-center rld:text-[0.85em] rld:text-paper-muted">
            {labels.previewOverflow}
          </p>
        )}
      </div>
    </div>
  );
}

/** Card-style preview of how the sections appear in the app. */
export function ScreenPreview({
  sections,
  labels,
  renderSection,
  highlightKey,
  classNames,
  dir,
}: PreviewProps) {
  const visible = sections.filter((section) => section.ui.show);
  return (
    <div
      dir={dir}
      data-testid="screen-preview"
      className={cn('rld:mx-auto rld:grid rld:w-full rld:max-w-xl rld:gap-3', classNames.screen)}
    >
      {visible.length === 0 ? (
        <p className="rld:py-10 rld:text-center rld:text-muted-foreground">{labels.previewEmpty}</p>
      ) : (
        visible.map((section) => (
          <section
            key={section.key}
            data-preview-key={section.key}
            aria-label={section.heading}
            style={{ textAlign: section.ui.align }}
            className={cn(
              'rld:rounded-xl rld:border rld:bg-card rld:p-4 rld:text-card-foreground rld:shadow-card',
              'rld:motion-safe:transition-colors rld:motion-safe:duration-(--rld-motion-duration)',
              highlightKey === section.key ? 'rld:border-primary' : 'rld:border-border',
              classNames.previewSection,
            )}
          >
            {section.heading.trim() !== '' && (
              <h3 className="rld:mb-1.5 rld:text-xs rld:font-medium rld:text-muted-foreground">
                {section.heading}
              </h3>
            )}
            <div>{renderSection(section, 'ui')}</div>
          </section>
        ))
      )}
    </div>
  );
}
