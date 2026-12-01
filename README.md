# Học Flutter SDK và Dart

Tài liệu tiếng Việt, không phải tài liệu chính thức. Nội dung chuẩn nằm trong `content/docs/`: một trang lộ trình, 8 trang dẫn nhập và 38 bài học. Mỗi `meta.json` đặt thứ tự các mục trong sidebar. Bắt đầu ở [Flutter SDK và Dart là gì?](content/docs/nen-tang/flutter-va-dart.mdx).

## Chạy tại máy

Yêu cầu Node.js 22.18 trở lên. Không cần cài Flutter SDK để build **site tài liệu**.

```sh
npm ci
npm run dev
```

Mở <http://localhost:3000/docs/> để xem lộ trình.

## Kiểm tra và output

```sh
npm run typecheck
npm run build
npx playwright install chromium
npm run test:browser
```

Cloudflare Pages: chạy `npm run build`, output `dist/`. Search được xuất ra `dist/api/search.json` và truy vấn tĩnh từ trình duyệt; `public/_redirects` đặt đích cho URL gốc. Dùng `npm run preview` sau khi build để xem output bằng Wrangler.

## Biên soạn

Giữ URL và `meta.json` đồng bộ khi thêm hoặc đổi bài. Trong checkout bộ sưu tập, dùng skill chung `fumadocs-technical-writer` khi viết hoặc cập nhật bài học. Site hỗ trợ D2 và các thành phần giảng giải từ docs-kit; Mermaid chỉ dành cho nội dung tương thích.

Nguồn favicon: [Flutter Brand — Logomark](https://flutter.dev/brand). Flutter and the related logo are trademarks of Google LLC. We are not endorsed by or affiliated with Google LLC.
