import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';

export const siteTitle = 'Học Flutter SDK và Dart';
export const siteDescription = 'Lộ trình tiếng Việt từ cú pháp Dart đến xây dựng, kiểm thử và phát hành ứng dụng bằng Flutter SDK.';
export const firstLesson = '/docs/nen-tang/flutter-va-dart/';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: { title: siteTitle, url: '/docs/' },
  };
}
