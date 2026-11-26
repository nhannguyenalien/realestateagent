import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

// Pure checks for the advisor reply shown to customers as plain text.
const dir = await mkdtemp(join(tmpdir(), 'estatein-chat-text-'));
try {
  const out = join(dir, 'chat-text.mjs');
  await build({ entryPoints: ['lib/chat-text.ts'], outfile: out, bundle: true, platform: 'node', format: 'esm', logLevel: 'silent' });
  const { cleanAdvisorText: clean } = await import(pathToFileURL(out));
  const listing = 'https://estatein-real-estate.pages.dev/properties/cho-thue-nha-388-hung-vuong-mwxft8h5';

  // A reply seen on the live site.
  assert.equal(
    clean(`Thông tin về nhà cho thuê:\n\n- **Tiêu đề**: Cho thuê nhà - 5 tầng, 6,5x20m\n- **Giá thuê**: 55 triệu đồng/tháng\n\nBạn có thể xem chi tiết tại đây: [Xem chi tiết](${listing}).`),
    'Thông tin về nhà cho thuê:\n\n- Tiêu đề: Cho thuê nhà - 5 tầng, 6,5x20m\n- Giá thuê: 55 triệu đồng/tháng\n\nBạn có thể xem chi tiết tại đây: Xem chi tiết.'
  );
  assert.equal(clean(`Xem tại ${listing}.`), 'Xem tại.');
  assert.equal(clean(`Chi tiết (${listing}) bên dưới`), 'Chi tiết bên dưới');
  assert.equal(clean(`Xem <${listing}>`), 'Xem');
  assert.equal(clean('[Details](https://realestate.schoolsai.work/properties/a_(b)/) now'), 'Details now');
  assert.equal(clean(`Link: [${listing}](${listing})`), 'Link:');
  // Links that are not our listing pages are the only copy of the address, so keep it readable.
  assert.equal(clean('[Video](https://example.com/v?id=1)'), 'Video: https://example.com/v?id=1');
  assert.equal(clean('Mở https://example.com/a_b__c'), 'Mở https://example.com/a_b__c');
  assert.equal(clean('## Kết quả\n* __Giá__: *38 tỷ*\n* Mã `A1`'), 'Kết quả\n- Giá: 38 tỷ\n- Mã A1');
  assert.equal(clean('***Nổi bật***'), 'Nổi bật');
  // Ordinary punctuation stays.
  assert.equal(clean('Kích thước 5*20 và 6*8, mã nha_pho_1'), 'Kích thước 5*20 và 6*8, mã nha_pho_1');
  // Generated images are still removed.
  assert.equal(clean('Nhà đẹp ![ảnh](https://example.com/a.png) <img src="x">'), 'Nhà đẹp');
  console.log('PASS: advisor replies are plain text without Markdown markers or raw listing links.');
} finally { await rm(dir, { recursive: true, force: true }); }
