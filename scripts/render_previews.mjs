import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const shots = [
  {name: 'v2_s1_intro.png', frame: 285},
  {name: 'v2_s2_weak.png', frame: 935},
  {name: 'v2_s2_haiyue.png', frame: 1067},
  {name: 'v2_s2_void.png', frame: 1826},
  {name: 'v2_s3_header.png', frame: 2346},
  {name: 'v2_s3_fushen.png', frame: 2676},
  {name: 'v2_s4_bolt.png', frame: 3581},
  {name: 'v2_s5_ripo.png', frame: 4310},
  {name: 'v2_s5_watch.png', frame: 4610},
  {name: 'v2_s6_clash.png', frame: 5075},
  {name: 'v2_s6_split.png', frame: 5435},
  {name: 'v2_s7_fill.png', frame: 6503},
  {name: 'v2_s7_beam.png', frame: 6803},
  {name: 'v2_s8_final.png', frame: 7558},
];

const serveUrl = await bundle({
  entryPoint: path.join(root, 'src', 'index.ts'),
});

const comp = await selectComposition({
  serveUrl,
  id: 'LiuyaoReview',
});

for (const shot of shots) {
  const output = path.join(root, 'out', 'preview', shot.name);
  await renderStill({
    composition: comp,
    serveUrl,
    frame: shot.frame,
    output,
  });
  console.log('Rendered', shot.name, 'at frame', shot.frame);
}
