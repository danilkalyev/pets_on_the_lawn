# Графика 6_1

В игру подключены сезонные фоны, персонажи, кадры анимации, дерево и предметы из переданного пользователем `6_1.zip`. Исходные PNG сохранены без изменения в `public/art/` под латинскими именами. Области кадров задаются в `src/art.ts`; Canvas выбирает нужную часть листа при отрисовке. Сглаживание отключено. Кадры и зоны взаимодействия используют общую систему координат карты 480 × 480.

## Стиль, заданный пользователем

Detailed 2D pixel art, retro 16-bit aesthetic, crisp and clearly defined chunky pixels, consistent pixel size, dark brown pixelated outlines, hand-crafted pixel textures, simplified expressive shapes, subtle dithering, layered pixel shading, carefully selected color palette, rich and vibrant natural colors, bright clear daylight, balanced contrast, warm neutral highlights, soft short pixelated shadows, high visual readability, charming nostalgic aesthetic, polished game graphics, no smooth gradients, no anti-aliasing, no blur, no photorealism, no 3D rendering, no cinematic lighting, no dark atmosphere, no sunset tint.

## Бырдыч

Исходный лист `Бырдыч.png` содержал полупрозрачную цветную подложку. Отдельный спрайт `public/art/byrdych.png` подготовлен встроенным imagegen с прозрачным фоном. Исходные PNG из архива не перезаписывались; дополнительный слой дерева описан ниже.

Промпт для отдельного спрайта:

> Edit target: the attached sprite sheet. Extract ONLY one small dog-pike hybrid creature from the TOP ROW, SECOND sprite (the first small fish immediately to the right of the large portrait). Recreate it as a SINGLE clean isolated game sprite, facing LEFT, full body and tail visible, on a genuinely transparent background. Preserve its recognizable dog muzzle, floppy ear, elongated pike body, olive green scales, dorsal fin, dark brown pixel outlines, expressive dark eye. Detailed 2D pixel art, retro 16-bit aesthetic, crisp clearly defined chunky pixels of consistent size, subtle dithering and layered pixel shading, rich natural colors, bright clear daylight, warm neutral highlights, high readability. Keep the original character design. NO sheet, NO extra poses, NO bubbles, NO shadow, NO floor, NO background glow, NO gradients, NO blur, NO antialiasing, NO text. One sprite only. Leave transparent padding around its outline.

Вся карта видна целиком, без камеры и приближения. Высота кадров ходьбы фиксирована и совпадает со стоячим кадром. Состояние заданий и валюта не зависят от рисунков. Идентификаторы NPC и предметов сохранены.

## Сбор исходных плодов

`public/art/mandarin-tree-harvested.png` — дополнительный прозрачный слой 1312 × 1199, подготовленный встроенным imagegen из оригинального дерева. Оригинальный `mandarin-tree.png` сохранён. До сбора рисуется оригинал; после сбора в пределах выбранного плода показывается листва из нового слоя. Координаты 11 плодов на каждом дереве задаются в `src/orchard.ts`, замена и кэширование — в `src/treeArt.ts`.

Точный промпт:

> Edit target: the attached isolated pixel-art mandarin tree. Produce a fruitless layer for THIS EXACT game sprite, to reveal foliage after the existing fruit is harvested. Remove ALL orange mandarins from the crown and from the ground, filling only their former areas with matching dark green/olive pixel leaves and the appropriate continuation of branch or grass. Preserve the exact silhouette, tree trunk shape, branch positions, white blossom positions, roots and rocks, pixel palette, pixel size, bright daylight shading and the original overall composition and padding as closely as possible. Keep the tree centered and fully visible, front-facing. Truly transparent background. No new objects, no orange pixels/fruit anywhere, no text, no glow, no shadow plane. Crisp chunky retro 16-bit pixel-art with dark brown outlines, no blur, no smooth gradients, no anti-aliasing. Keep the source image aspect ratio and original layout; this needs to align with the original sprite.

Мостик, открытая калитка и упаковочный стол перерисованы средствами Canvas в `src/gardenProps.ts`. Девятичастная деревянная рамка всех кнопок — исходный SVG `public/ui/button-wood.svg` с `shape-rendering="crispEdges"`.
