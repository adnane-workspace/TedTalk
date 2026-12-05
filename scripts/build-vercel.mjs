import { copyFile, mkdir, readdir } from 'node:fs/promises';

const project = new URL('../', import.meta.url);
const output = new URL('dist/', project);
const assetsDirectory = new URL('assets/', output);
const pages = ['index.html', 'style.css', 'show.js'];
const assets = [
  'al-haouz-relief.jpg',
  'deck.js',
  'Design sans titre.mp4',
  'five-minutes-careers.png',
  'human-network-illustrations.png',
  'image1.png',
  'image2.png',
  'image3.png',
  'noto-naskh-arabic.ttf',
  'noto-naskh-arabic-OFL.txt',
  'qarawiyyin-courtyard.jpg',
  'souk-poster.jpg',
  'supply-chain-illustrations.png',
];

await mkdir(assetsDirectory, { recursive: true });
for (const [directory, allowed] of [
  [output, [...pages, 'assets']],
  [assetsDirectory, assets],
]) {
  const extra = (await readdir(directory)).filter(name => !allowed.includes(name));
  if (extra.length) {
    throw new Error('Unexpected files in the Vercel output: ' + extra.join(', '));
  }
}

for (const file of [...pages, ...assets.map(name => 'assets/' + name)]) {
  await copyFile(new URL(file, project), new URL(file, output));
}
console.log('Vercel static output ready in dist/');
