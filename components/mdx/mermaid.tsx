'use client';

import { useEffect, useId, useState } from 'react';
import { useTheme } from 'next-themes';

export function Mermaid({ chart }: { chart: string }) {
  const id = useId().replaceAll(':', '');
  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = useState<string>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function render() {
      const { default: mermaid } = await import('mermaid');
      if (cancelled) return;
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        fontFamily: 'inherit',
        theme: resolvedTheme === 'dark' ? 'dark' : 'default',
      });
      const output = await mermaid.render(`mermaid-${id}`, chart);
      if (!cancelled) setSvg(output.svg);
    }

    setSvg(undefined);
    setFailed(false);
    if (resolvedTheme) void render().catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [chart, id, resolvedTheme]);

  if (failed) return <p role="status">Không thể hiển thị sơ đồ Mermaid.</p>;
  if (!svg) return <p role="status">Đang tải sơ đồ Mermaid…</p>;
  return <div className="my-4 overflow-x-auto" dangerouslySetInnerHTML={{ __html: svg }} />;
}
