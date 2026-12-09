import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { Callout } from 'fumadocs-ui/components/callout';
import { Card, Cards } from 'fumadocs-ui/components/card';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Mermaid } from '@/components/mdx/mermaid';
import { NavigationStackVisualizer } from '@/components/mdx/navigation-stack-visualizer';
import { D2Diagram } from '@vanhiep99w/docs-kit/components/d2';
import { D2InteractiveDiagram } from '@vanhiep99w/docs-kit/components/d2-interactive';
import { CodeWalkthrough } from '@vanhiep99w/docs-kit/components/code-walkthrough';
import { CodeDiff } from '@vanhiep99w/docs-kit/components/code-diff';
import { TerminalSession } from '@vanhiep99w/docs-kit/components/terminal-session';
import { ProtocolExchange } from '@vanhiep99w/docs-kit/components/protocol-exchange';
import { SpanWaterfall } from '@vanhiep99w/docs-kit/components/span-waterfall';

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    Callout, Card, Cards, Tab, Tabs, Step, Steps,
    Mermaid, NavigationStackVisualizer, D2Diagram, D2InteractiveDiagram, CodeWalkthrough, CodeDiff,
    TerminalSession, ProtocolExchange, SpanWaterfall,
    ...components,
  };
}
