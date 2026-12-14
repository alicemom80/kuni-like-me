// 그림 주소: public/images/<종류>/<이름>.webp
const FOLDERS = Object.freeze({
  background: 'backgrounds', character: 'characters', prop: 'props', icon: 'icons',
  sticker: 'stickers', scene: 'scenes', card: 'cards', comic: 'comics', ui: 'ui', step: 'steps',
});

export function artUrl(kind, name) {
  const folder = FOLDERS[kind];
  if (!folder) throw new Error(`[art] 없는 그림 종류입니다: ${kind}`);
  return `${import.meta.env.BASE_URL}images/${folder}/${name}.webp`;
}
