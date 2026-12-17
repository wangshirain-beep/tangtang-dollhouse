import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const deployDir = path.join(root, 'deploy-dist');

async function buildApp(entryRel, templateRel, outFiles, label) {
  const result = await esbuild.build({
    entryPoints: [path.join(root, entryRel)],
    bundle: true,
    format: 'iife',
    target: ['es2020'],
    minify: true,
    write: false,
    sourcemap: false,
  });

  const jsCode = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  new vm.Script(jsCode, { filename: `${label}.bundle.js` });

  const template = fs.readFileSync(path.join(root, templateRel), 'utf8');
  const marker = '<!--__APP_SCRIPT__-->';
  const idx = template.indexOf(marker);
  if (idx === -1) throw new Error(`Template marker not found in ${templateRel}`);

  const finalHtml =
    template.slice(0, idx) +
    '<script>\n' +
    jsCode +
    '\n</script>' +
    template.slice(idx + marker.length);

  for (const outRel of outFiles) {
    const p = path.join(root, outRel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, finalHtml, 'utf8');
  }
  const kb = (Buffer.byteLength(finalHtml, 'utf8') / 1024).toFixed(1);
  console.log(`Built & syntax-verified [${label}] (${kb} KB) -> ${outFiles.join(', ')}`);
}

async function buildAll() {
  fs.mkdirSync(deployDir, { recursive: true });

  // 1. Portal Homepage -> index.html + deploy-dist/index.html + 棠棠的娃娃屋主页.html
  const portalHtml = fs.readFileSync(path.join(root, 'src', 'portal.html'), 'utf8');
  for (const p of ['index.html', '棠棠的娃娃屋主页.html', 'deploy-dist/index.html']) {
    fs.writeFileSync(path.join(root, p), portalHtml, 'utf8');
  }
  console.log(`Built [portal] (${(Buffer.byteLength(portalHtml, 'utf8') / 1024).toFixed(1)} KB)`);

  // 2. House 1 -> house1.html + 棠棠的娃娃屋.html + deploy-dist/house1.html
  await buildApp(
    'src/main.js',
    'src/template.html',
    ['house1.html', '棠棠的娃娃屋.html', 'deploy-dist/house1.html'],
    'house1'
  );

  // 3. House 2 -> house2.html + 棠棠的娃娃屋2代.html + deploy-dist/house2.html
  await buildApp(
    'src2/main.js',
    'src2/template.html',
    ['house2.html', '棠棠的娃娃屋2代.html', 'deploy-dist/house2.html'],
    'house2'
  );
}

buildAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
