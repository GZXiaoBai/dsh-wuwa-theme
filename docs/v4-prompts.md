# 西西与五人合照原画

本页记录内置 ImageGen 生成图集时使用的提示词。以下文件名对应绘制时的工作底稿，发布仓库只提供成品与来源说明。所有表情和工作照都为静态同人插画。原有四人的参考来自 v3 角色库。西西参考[社区表情包](https://www.taptap.cn/moment/783679961415290094)的脸型、神态与[角色立绘](https://wiki.biligame.com/wutheringwaves/共鸣者/西格莉卡)的服饰。外部原图未打包。这些来源仅作美术对照。

如需重新绘制，需按下方文件名把原始图集放入 `art/v4/`，运行 `node scripts/art-v4.mjs` 切片，再运行 `node scripts/gallery-v4.mjs` 检查角色、合影与观鸟插画。常规构建直接使用 assets 内的成品 WebP，无需重新出图或联网取图。透明图按图集内实际留白裁切。像素图来自独立像素稿，保留硬透明边界，缩至单人 64×64、合照 240×96、观鸟照 144×96。

## 提示词

### proof.png

参考图依次为 meme.jpg、look.png、preview.webp。透明背景。

This is a high-end chibi Chinese meme sticker asset sheet for a static software theme. Fan drawing of Sigrika 西格莉卡 (Wuthering Waves). First reference is her face & identity. Second reference is official costume only. Third image shows the OTHER FOUR friends in our icon family (left half is hand style, right half is pixel style). Draw ONLY Sigrika. Make an original drawing in the same chubby 1.35-head-tall, tiny seated chibi proportions and confident espresso-dark contours as the other friends, huge wide round face. Orange tangerine hair, asymmetrical chunky blunt bangs with two crossed gold clips over viewer-right brow, white headkerchief with a white pointed 4-petal star/flower on both sides above purple bows, two thick orange segmented pigtails and thin front braids, shiny violet eyes with warm amber fade at bottom, a tiny mouth, blush. White dress, violet ombre capelets, gold diamond clasp. Keep these details consistent across EVERY cell. Zero text, no labels, no grids, no shadows, no white sticker stroke, genuinely transparent cutout. Graphic and readable at 32px. Keep each character fully inside its cell with 10 percent clear margins on all sides. No overlaps, no tangencies, no shared props. Very wide horizontal 3:1 aspect canvas, EXACTLY 3 same-size separate bust sticker emotes in ONE row, centered at x 1/6, 1/2, 5/6, big heads, ample spacing, hand-drawn pastel gouache cel coloring like left half of third reference. LEFT smiling sweetly at viewer holding little orange fruit; MIDDLE curious skeptical sideways glance to left with raised eyebrow holding cute camera under chin, RIGHT pouty pursed lips, huge teary watery eyes, rubbing eye with one tiny fist.

### proofPx.png

参考图依次为 proof.png、preview.webp。透明背景。

The first reference establishes the exact appearance of Sigrika 西格莉卡. Only draw her. Use the other four chibi in the second reference only to match the art style. Keep her tangerine double segmented pigtails, thin front braids, white star flowers and purple bows, white head scarf, violet-gold iris and crossed gold hairpin, gold diamond at neck, white/purple cape, HUGE head tiny body across all cells. Bold, iconic, readable emotions. These are software icons on genuine transparent background. No text, no cell borders, no shared props, no scenery. Center each full sticker in its own equal rectangular grid cell with at least 10% clear margin on each side, no overlaps. Draw a new authentic, very low resolution hand-plotted 16-bit RPG pixel-art sprite atlas, 60x60 actual pixels per character, large square pixels, uniform stepped dark outlines, minimum 1px highlights, clustered pixel shading in a reduced SNES palette. No smoothing, no gradients. Use the right half of last reference for pixel style. Recreate the first reference's 3 different poses with props exactly as an evenly spaced horizontal 3:1 transparent strip of 3 separate square cells. 1 row by 3 columns, cute smile holding orange, sideways questioning with camera, tears rolling rubbing eye.

### poses.png

参考图依次为 proof.png、preview.webp。透明背景。

The first reference establishes the exact appearance of Sigrika 西格莉卡. Only draw her. Use the other four chibi in the second reference only to match the art style. Keep her tangerine double segmented pigtails, thin front braids, white star flowers and purple bows, white head scarf, violet-gold iris and crossed gold hairpin, gold diamond at neck, white/purple cape, HUGE head tiny body across all cells. Bold, iconic, readable emotions. These are software icons on genuine transparent background. No text, no cell borders, no shared props, no scenery. Center each full sticker in its own equal rectangular grid cell with at least 10% clear margin on each side, no overlaps. Hand-drawn sticker anime cel art with warm subtle gouache texture, like in reference 1. An exact 4 by 4 grid, sixteen separate square sticker icons. All identical sizes; enforce precise grid, fully spaced. Square canvas. In reading order:
ROW 1: 1 peeking over white ledge with two hands and eyes looking up; 2 asleep on lilac pillow eyes shut; 3 focused typing on blue laptop; 4 has raised little hand and question mark.
ROW 2: 1 hugging mail envelope with red seal; 2 shocked sweating with orange-red warning triangle; 3 winking and holding a green check badge; 4 using magnifying glass to inspect little black beetle.
ROW 3: 1 hugging a shiny pink heart, blushing; 2 reading open navy book; 3 sipping steaming hot cocoa; 4 gasping mouth open with golden exclamation mark.
ROW 4: 1 annoyed pout with puffed cheeks and crossed arms; 2 pointing upward to a glowing lightbulb; 3 laughing with a gold star; 4 curious looking at glowing floating lilac diamond rune held in her hands.

### posesPx.png

参考图依次为 poses.png、proofPx.png。透明背景。

Draw a new authentic, very low resolution hand-plotted 16-bit RPG pixel-art sprite atlas, 60x60 actual pixels per character, large square pixels, uniform stepped dark outlines, minimum 1px highlights, clustered pixel shading in a reduced SNES palette. No smoothing, no gradients. Use the right half of last reference for pixel style. Faithfully translate every sticker from reference 1 into the style of reference 2. Strictly preserve first image 4 columns x 4 rows, all 16 Sigrika stickers and same expressions props and order in each cell. Each full character centered in their own cell with clear transparent gutters. No text, no shadows or glow, just transparent cutouts.

### work.png

参考图依次为 proof.png、preview.webp。透明背景。

The first reference establishes the exact appearance of Sigrika 西格莉卡. Only draw her. Use the other four chibi in the second reference only to match the art style. Keep her tangerine double segmented pigtails, thin front braids, white star flowers and purple bows, white head scarf, violet-gold iris and crossed gold hairpin, gold diamond at neck, white/purple cape, HUGE head tiny body across all cells. Bold, iconic, readable emotions. These are software icons on genuine transparent background. No text, no cell borders, no shared props, no scenery. Center each full sticker in its own equal rectangular grid cell with at least 10% clear margin on each side, no overlaps. Hand-drawn sticker anime cel art with warm subtle gouache texture, like in reference 1. A wide 3:2 image consisting of an EXACT 3 column by 2 row grid of SIX independent equal square icons, no text, no gridlines.
Top row: 1 hugging big round mandarin with leaf on head, eyes closed in delight; 2 beaming as she shows open ornithology field guide with pink bird on pages; 3 winking as she shows up a square instant photograph of blue tail feathers and one giant sweatdrop on head.
Bottom row: 1 writing with feather quill on golden notebook, tongue out in concentration; 2 drowsy beside golden crescent moon night light, looking up into stars; 3 joyful waving goodbye with her little golden travel backpack.

### workPx.png

参考图依次为 work.png、proofPx.png。透明背景。

Draw a new authentic, very low resolution hand-plotted 16-bit RPG pixel-art sprite atlas, 60x60 actual pixels per character, large square pixels, uniform stepped dark outlines, minimum 1px highlights, clustered pixel shading in a reduced SNES palette. No smoothing, no gradients. Use the right half of last reference for pixel style. Preserve same 6 expressions and poses from first image, and exactly THREE columns by TWO rows. Reference 2 is the pixel look to use. Please draw no background whatsoever, completely transparent alpha outside the sticker silhouettes, no gradient, no glow, no shadows.

### teama.png

参考图依次为 daily.webp、proof.png、daily.webp。透明背景。

Create an original wide transparent atlas of FOUR different five-person group stickers. EXACT 2 columns x 2 rows, four horizontal stickers of the same size with transparent margins between. Output wide landscape 2.5:1 canvas. Each cell is 2.5:1, has a full horizontal group photo, head to desk. Each photo contains EXACTLY FIVE chibis in one row side by side touching shoulders, faces visible, adorable, huge heads, tiny hands. Look at the FIRST reference (the existing four), ADD Sigrika from second reference on their RIGHT. Left to right in EVERY photo: 1 lavender hair pale blue curls, black star headband, purple bun crescent clip, holding tiny teddy. 2 gray-green hair bob blunt bangs, sleepy eyes, red dress. 3 blonde with white wide-brim hat blue clip and blue tie. 4 bright candy pink ponytail golden eyes cyan orbit with star. 5 orange twin braids white bandana white flower clips and purple capelet holding a camera. Preserve all five, no twins. Transparent cutout all around each compact, lively group. No frames, no white stroke, no watermarks, no text at all, no floating elements outside group. Keep generous outer and central margins so all 4 images can be cut apart by a clear gutter. Never let any hair or props touch a cell edge. Hand-drawn, expressive cel coloring and warm dark brown outlines, as in first ref. TOP LEFT: group selfie! right orange girl winks holding camera, friends smile and make victory signs. TOP RIGHT: busy behind three dark-blue laptops, each has a different expression of concentration. BOTTOM LEFT: relaxing tea party with pink teapot cups and tangerines, everybody laughing. BOTTOM RIGHT: fell asleep on a long cushion, tiny crescent moon desk light, eyes closed, sleeping on hands, cozy.

### teamaPx.png

参考图依次为 teama.png、daily.webp。透明背景。

Translate the FIRST reference image to chunky 16-bit 90s RPG pixel art like second reference. Exact 2 rows x 2 columns of four independent wide group portrait cutouts. Keep the 5 characters visible in EVERY group in exact same order, not four, including orange twin braids and white headband on far right. Preserve all different expressions actions and props from first reference. Canvas aspect ~2.5:1, extremely crisp square pixels. Each group has 240x96 actual pixels. No glow, no shadows, no writing, no gradients, no borders, fully transparent background and transparent clear spacing between and around groups, generous safe margin.

### teamb.png

参考图依次为 daily.webp、proof.png、daily.webp。透明背景。

Create an original wide transparent atlas of FOUR different five-person group stickers. EXACT 2 columns x 2 rows, four horizontal stickers of the same size with transparent margins between. Output wide landscape 2.5:1 canvas. Each cell is 2.5:1, has a full horizontal group photo, head to desk. Each photo contains EXACTLY FIVE chibis in one row side by side touching shoulders, faces visible, adorable, huge heads, tiny hands. Look at the FIRST reference (the existing four), ADD Sigrika from second reference on their RIGHT. Left to right in EVERY photo: 1 lavender hair pale blue curls, black star headband, purple bun crescent clip, holding tiny teddy. 2 gray-green hair bob blunt bangs, sleepy eyes, red dress. 3 blonde with white wide-brim hat blue clip and blue tie. 4 bright candy pink ponytail golden eyes cyan orbit with star. 5 orange twin braids white bandana white flower clips and purple capelet holding a camera. Preserve all five, no twins. Transparent cutout all around each compact, lively group. No frames, no white stroke, no watermarks, no text at all, no floating elements outside group. Keep generous outer and central margins so all 4 images can be cut apart by a clear gutter. Never let any hair or props touch a cell edge. Hand-drawn, expressive cel coloring and warm dark brown outlines, as in first ref. TOP LEFT: Morning standup huddled around a paper map with compass and colored markers, orange girl points upwards. TOP RIGHT: Code review with big magnifying lens in green haired girl's hand, laptop and tiny bug, looking worried and interested. BOTTOM LEFT: A big strawberry cake with five candles, five friends holding little forks, sparkling eyes. BOTTOM RIGHT: waving goodbye carrying backpacks, tulips, orange girl with luggage, golden hour, joyful.

### teambPx.png

参考图依次为 teamb.png、daily.webp。透明背景。

Translate the FIRST reference image to chunky 16-bit 90s RPG pixel art like second reference. Exact 2 rows x 2 columns of four independent wide group portrait cutouts. Keep the 5 characters visible in EVERY group in exact same order, not four, including orange twin braids and white headband on far right. Preserve all different expressions actions and props from first reference. Canvas aspect ~2.5:1, extremely crisp square pixels. Each group has 240x96 actual pixels. No glow, no shadows, no writing, no gradients, no borders, fully transparent background and transparent clear spacing between and around groups, generous safe margin.

### birds.png

参考图依次为 daily.webp、proof.png。完整画面。

Produce a single illustrated 3:2 landscape atlas of exactly TWELVE different landscape postcard illustrations in a perfectly regular 3 COLUMN by 4 ROW grid, NO space or borders. Each miniature horizontal postcard is a standalone full-bleed illustration, ratio slightly wider than 3:2. Center compositions within cells; never cross into another. NO text, lettering, labels, interface or numbers. Original sweet and funny bird photos in a fantasy field notebook. Painterly decorative backgrounds, chunky stylized clouds and leaves, engaging foreground silhouettes, theatrical colors, vibrant atmospheric light, high-end children's book charm. Let the viewer feel the camera in every shot! Do not put any people in the first 9 cells.
Row 1: (1) a big round orange white songbird on a blossom twig at dawn, (2) turquoise kingfisher above a sparkling river, (3) tiny pale yellow songbird holding fluffy dandelion seed tufts in green field.
Row 2: (4) two cranes flying together into glowing orange sunset, (5) sleepy purple owl with huge eyes on a branch under starry moonlit indigo sky, (6) fluffy red-breasted little bird in snowy fir branches.
Row 3: funny failed photos. (7) back view close up only cute blue feathered bird rump and tail visible hiding face in bush, (8) bird escaping frame leaving one wing high right, drifting feathers in empty pale blue sky, (9) soft mysterious silhouette of bird behind foggy glass with raindrops in warm mist.
Row 4 has chibis: (10) only the blonde in wide white hat from ref 1 peeking from bottom with little chick on hat, (11) only the lavender-haired girl with teddy from ref 1 hiding behind tree with one eye showing and a wren, (12) group portrait with all four girls in first reference + orange twin braids fifth girl in second reference posing and smiling at the camera. All faces fully inside the last cell. Use hand-painted gouache, warm textured colors and luminous highlights. Canvas exactly 3 columns by 4 rows, overall square-ish or landscape 1.125:1 (three across, four down).

### birdsPx.png

参考图依次为 birds.png。完整画面。

Redraw this exact atlas as authentic 16-bit SNES pixel art, landscape 1.125 aspect. Preserve EXACTLY 3 columns by 4 rows, 12 scenes, same order, equal sizes and composition. Flood fill all cells, no gutters. Dramatic bright palette, square blocky visible stepped pixels, very low resolution retro 108 x 72 per scene, dither and clustered shading, no smoothing, no gradient. No text. Be sure to retain the five faces in the bottom right cell, and the bird on the hat of the blonde.
