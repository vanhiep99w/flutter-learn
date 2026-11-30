import type { ReactNode } from 'react';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions } from '@/lib/layout.shared';
import { source } from '@/lib/source';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsLayout
      {...baseOptions()}
      tree={source.pageTree}
      sidebar={{ collapsible: true }}
      containerProps={{
        className: 'px-0',
        // Keep Fumadocs' five named grid tracks but give unused sidebar space to the article.
        style: { gridTemplateColumns: '0 var(--fd-sidebar-col) minmax(0, 1fr) var(--fd-toc-width) 0' },
      }}
    >
      {children}
    </DocsLayout>
  );
}
