import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

// Pure checks for reading "for sale" or "for rent" from a chat message.
const dir = await mkdtemp(join(tmpdir(), 'estatein-listing-intent-'));
try {
  const out = join(dir, 'intent.mjs');
  await build({ entryPoints: ['lib/listing-intent.ts'], outfile: out, bundle: true, platform: 'node', format: 'esm', logLevel: 'silent' });
  const { wantedListingType: wanted } = await import(pathToFileURL(out));
  const expect = (value, messages) => { for (const message of messages) assert.equal(wanted(message), value, message); };

  expect('sale', [
    'Liệt kê chi tiết các nhà đang bán kèm link', 'Giá bán bao nhiêu?', 'Tôi muốn mua nhà ở Đà Nẵng', 'Bán nhà mặt tiền',
    'co nha nao dang ban khong', 'Houses for sale in Da Nang', 'I want to buy a villa', 'Maisons à vendre', 'Casas en venta', '販売中の物件',
  ]);
  expect('rent', [
    'Có nhà nào cho thuê ở Đà Nẵng không?', 'Giá thuê bao nhiêu?', 'Cần mướn nhà', 'co nha cho thue khong', 'toi muon thue can ho',
    'Any house for rent?', 'Appartement à louer', 'Busco casa en alquiler', '賃貸物件はありますか', 'Nhà cho thuê trong bán kính 5 km',
    'Thuê mặt bằng để buôn bán',
  ]);
  expect(null, [
    'Có những căn nào?', 'Mua hay thuê đều được', 'Houses for sale or rent', 'Tìm nhà trong bán kính 5 km', 'Villa ở bán đảo Sơn Trà',
    'Mặt bằng buôn bán được không?', 'cam on ban nha', 'toi can ban tu van', 'Thuế trước bạ bao nhiêu?', 'Bạn ơi cho hỏi diện tích',
  ]);
  console.log('PASS: sale and rent requests are recognised; ambiguous messages are not filtered.');
} finally { await rm(dir, { recursive: true, force: true }); }
