export const SUPPORTED_LANGS = ['en', 'zh'];

export const I18N = {
  en: {
    brand: 'Hidden Layers',
    introTitle: 'Hidden Layers',
    introLede: 'One butterfly behind glass. Six small worlds.',
    introEnter: 'Enter',
    introWatch: 'just watch',
    introOr: 'or',
    watch: 'Watch',
    sound: 'Sound',
    keys: 'Keys',
    on: 'on',
    off: 'off',
    loadingFirst: 'Rendering layer',
    loadingNext: 'Rendering next layer',
    keepScrolling: 'Keep scrolling',
    keepSwiping: 'Keep swiping',
    keepFlying: 'Keep flying',
    next: 'Next',
    speedTimes: '{n}× speed',
    coachScrollDesktop: 'Scroll to fly',
    coachScrollTouch: 'Swipe up to fly',
    coachHold: 'Hold to fly',
    coachSteerDesktop: 'Move to steer',
    coachSteerTouch: 'Drag to steer',
    coachSideDesktop: 'Use the mouse to move left or right',
    coachSideTouch: 'Drag sideways to move left or right',
    coachFasterDesktop: 'Press S to go faster',
    coachFasterTouch: 'Swipe up to go faster',
    hiddenNote: 'Interface hidden. Press H to bring it back.',
    v2LangLabel: 'EN / 中文',
    v2QualityLabel: 'Quality',
    v2QualityLow: 'Low',
    v2QualityMed: 'Med',
    v2QualityHigh: 'High',
    v2QualityHint: 'Adaptive DPR & Blur',
    v2FieldNotes: 'Field Notes',
    v2ExportCard: 'Specimen PNG',
    v2ExportRaw: 'Raw Frame',
    v2GlideLabel: 'Glide',
    v2GlideTip: 'Drag vertically to glide through this layer',
    v2PausedBadge: 'Paused (background)',
    v2DrawerTitle: 'Conservatory Specimen Archive',
    v2DrawerSubtitle: 'Greta oto · Optical & Botanical Field Notes',
    v2TabNavigator: '01–06 Layers',
    v2TabSpecimen: 'Specimen & Wing',
    v2JumpLayer: 'Enter Layer',
    v2CurrentLayer: 'Active',
    v2Explored: 'Explored',
    v2Unlocked: 'Unlocked',
    v2VisitedCount: '{n} / 6 Tiers Visited',
    v2CellsCount: '{n} / 19 Wing Cells Lit',
    v2LoopClosed: 'Cycle Complete · Loop Cell 19 Lit',
    v2OpticalLabel: 'Optical Physics',
    v2BotanicalLabel: 'Botanical / Spatial Notes',
    v2WingSpecsTitle: 'Greta oto (Glasswing) Optical Anatomy',
    v2WingSpecsBody:
      'Transparent wing membranes use irregular chitin nanopillars (~150–250 nm) to create a graded refractive index, suppressing Fresnel glare below 2% while amber-black pigment margins frame each vein cell.',
    v2WingLegend: '19 Vein Cells · 3 Discoveries per Layer + Loop Closure Cell',
    v2CaptureSuccess: 'Saved HUD-free specimen PNG',
    v2CaptureRawSuccess: 'Saved HUD-free raw frame PNG',
    v2CaptureFailed: 'Capture unavailable until scene renders',
    v2ExportModeCard: 'Plate Card',
    v2ExportModeRaw: 'Raw Frame',
    v2Close: 'Close',
    v2DownloadAgain: 'Download PNG',
    v2FpsUnit: 'fps',
    layers: {
      conservatory: {
        number: '01',
        title: 'Conservatory',
        theme: 'Perception',
        latin: 'Greta oto · Ficus & Monstera',
        optical: 'Condensation refraction, Fresnel pane glare & 3-tap motion-blurred shadow projection (bfShadow).',
        botanical: 'Procedural Monstera fenestration, Nephrolepis fern fronds, Areca palms & Phalaenopsis orchids inside misted Victorian ironwork.',
        lore: 'Behind fogged glass panes, leaves exist first as refracted silhouettes and moving shadows before the wing learns the boundary.',
        cells: ['Shadow on the Wall', 'Glass Boundary', 'Resting Twin']
      },
      latent: {
        number: '02',
        title: 'Latent',
        theme: 'Meaning',
        latin: 'Nectar UV Manifold · Point Cloud',
        optical: 'UV-fluorescent nectar guides visible only to compound eyes, scattered across depth-sorted latent manifolds.',
        botanical: 'Abstracted floral bullseyes, fern plumes, and a distant cold tungsten light separated from organic warmth.',
        lore: 'Memory here stores no photographs—only affordances: where nectar glows in ultraviolet, and where the cold glass ends.',
        cells: ['UV Floral Mark', 'Glass Edge', 'Cold Lamp']
      },
      corpus: {
        number: '03',
        title: 'Corpus',
        theme: 'Memory',
        latin: 'Nocturnal Ripples · Multi-Generation',
        optical: 'Planar water-surface specular ripples, star reflection bokeh, and caption-aware depth-of-field rack.',
        botanical: 'Night reeds and open black water carrying trails written by earlier migrations across more than one lifetime.',
        lore: 'Those who crossed left the route inscribed in the current; no single wing finishes the crossing alone.',
        cells: ['First Ripple', 'Written Wake', 'Setting Moon']
      },
      descent: {
        number: '04',
        title: 'Descent',
        theme: 'Learning',
        latin: 'Dorsal Light Response · Terrain',
        optical: 'Atmospheric scattering sky dome vs. artificial point-lamp gradient trap and terrain contour shading.',
        botanical: 'Low coastal scrub, wind-bent grasses, and a solitary lantern mistaken for the sun.',
        lore: 'Keeping the brightest sky on its back always kept the butterfly level—until an artificial lamp bent the gradient inward.',
        cells: ['Slope Lean', 'Dorsal Sky', 'False Sun']
      },
      loom: {
        number: '05',
        title: 'Loom',
        theme: 'Attention',
        latin: 'Silk Topology · Dewdrop Bokeh',
        optical: 'Multi-pass soft-focus silk filaments, dewdrop caustics, and gaze-weighted line tension.',
        botanical: 'Suspended cobweb geometry anchored from one origin, beaded with morning conservatory dew.',
        lore: 'Before wings there was thread. Whatever receives attention pulls taut; everything outside the cone slackens into mist.',
        cells: ['First Thread', 'Taut Strand', 'Single Anchor']
      },
      mirror: {
        number: '06',
        title: 'Mirror',
        theme: 'Self',
        latin: 'Chrysalis Histolysis · Emergence',
        optical: 'Raymarched translucent chrysalis interior, fluid scattering, and full-glasshouse specular reflection.',
        botanical: 'Imaginal wing discs surviving dissolution inside the pupal case before opening onto the same glass panes.',
        lore: 'Inside the chrysalis almost everything turned liquid—except the imaginal discs that grew into clear wings facing glass.',
        cells: ['Pupal Skin', 'Liquid Phase', 'Glass Reflection']
      }
    }
  },
  zh: {
    brand: '隐层温室',
    introTitle: '隐层温室',
    introLede: '一只困在玻璃温室里的透翅蝶，与它身下的六重微世界。',
    introEnter: '进入温室',
    introWatch: '静默观览',
    introOr: '或',
    watch: '自动观览',
    sound: '环境声景',
    keys: '快捷键',
    on: '开',
    off: '关',
    loadingFirst: '正在构筑当前层',
    loadingNext: '正在构筑下一层',
    keepScrolling: '继续滚动以飞越',
    keepSwiping: '继续上滑以飞越',
    keepFlying: '继续长按飞行',
    next: '前往',
    speedTimes: '{n}× 飞行速度',
    coachScrollDesktop: '滚动滚轮飞行',
    coachScrollTouch: '向上滑动飞行',
    coachHold: '长按屏幕或空格飞行',
    coachSteerDesktop: '移动光标转向',
    coachSteerTouch: '拖动指尖转向',
    coachSideDesktop: '左右移动光标调整航向',
    coachSideTouch: '左右滑动调整航向',
    coachFasterDesktop: '按 S 键加速飞行',
    coachFasterTouch: '上滑切换飞行速度',
    hiddenNote: '界面已隐藏，按 H 键恢复显示。',
    v2LangLabel: '中文 / EN',
    v2QualityLabel: '画质档位',
    v2QualityLow: '流畅',
    v2QualityMed: '均衡',
    v2QualityHigh: '高清',
    v2QualityHint: '动态分辨率与景深控制',
    v2FieldNotes: '博物手记',
    v2ExportCard: '导出标本卡',
    v2ExportRaw: '纯净原画',
    v2GlideLabel: '纵深滑轨',
    v2GlideTip: '上下拖动滑轨，平顺穿梭当前温室层',
    v2PausedBadge: '后台已休眠省电',
    v2DrawerTitle: '温室博物志与透翅蝶档案馆',
    v2DrawerSubtitle: '宽纹黑脉绡蝶 Greta oto · 光学与植物学注记',
    v2TabNavigator: '01–06 温室层级',
    v2TabSpecimen: '透翅标本与翅脉',
    v2JumpLayer: '跃迁至此层',
    v2CurrentLayer: '当前所在',
    v2Explored: '已探索',
    v2Unlocked: '已解锁',
    v2VisitedCount: '已踏足 {n} / 6 层',
    v2CellsCount: '已点亮 {n} / 19 枚翅室',
    v2LoopClosed: '循环闭合 · 第 19 枚环路翅室已点亮',
    v2OpticalLabel: '光学成像机理',
    v2BotanicalLabel: '植物与空间构筑',
    v2WingSpecsTitle: '透翅蝶（Greta oto）纳米光学解剖',
    v2WingSpecsBody:
      '透明翅膜表面覆盖约 150–250 纳米的不规则几丁质纳米柱，形成渐变折射率抗反射层，将镜面反射抑制在 2% 以下；外缘橙黑鳞片则如窗框般勾勒出 19 枚翅室。',
    v2WingLegend: '19 枚翅室 · 每层 3 处隐藏感知发现 + 第 19 枚闭环翅室',
    v2CaptureSuccess: '已导出无 HUD 标本明信片 PNG',
    v2CaptureRawSuccess: '已导出无 HUD 纯净原画 PNG',
    v2CaptureFailed: '场景尚未渲染完成，暂无法抓取',
    v2ExportModeCard: '博物标本卡',
    v2ExportModeRaw: '无边框原画',
    v2Close: '关闭',
    v2DownloadAgain: '重新保存 PNG',
    v2FpsUnit: '帧/秒',
    layers: {
      conservatory: {
        number: '01',
        title: '温室',
        theme: '感知',
        latin: 'Greta oto · 龟背竹与蝴蝶兰',
        optical: '玻璃凝露折射、菲涅耳反射，以及三采样运动模糊投影（bfShadow）。',
        botanical: '在雾气氤氲的维多利亚铁艺温室中，程序化生长的龟背竹孔叶、肾蕨、散尾葵与蝴蝶兰。',
        lore: '隔着起雾的玻璃窗，叶片最初只是折射的剪影与墙上随风晃动的影子，直到翅膀触碰到边界。',
        cells: ['墙上之影', '玻璃边界', '静栖同类']
      },
      latent: {
        number: '02',
        title: '潜空间',
        theme: '意义',
        latin: '紫外花蜜流形 · 点云场',
        optical: '仅复眼可见的紫外荧光蜜标，悬浮于按深度排序的潜空间粒子流形中。',
        botanical: '抽象化的花冠靶纹、蕨类羽叶，以及一盏与有机暖意截然分离的冷色调孤灯。',
        lore: '这里不保存花园的照片，只保存每件事物的用处：紫外光下的花蜜指引，以及玻璃从边缘到边缘的冷意。',
        cells: ['紫外花纹', '平滑玻璃缘', '冷光孤灯']
      },
      corpus: {
        number: '03',
        title: '语料库',
        theme: '记忆',
        latin: '夜水波纹 · 跨代迁徙',
        optical: '镜面水波高光、星辉散景与随字幕呼吸的动态景深切换。',
        botanical: '夜色芦苇与黑色水面，水中铭刻着跨越数代生命才得以完成的迁徙航迹。',
        lore: '先渡水者把路径写进波纹里；启程的个体无一能独自抵达对岸，跨越需要不止一次生命。',
        cells: ['初识水纹', '水中旧迹', '西沉之月']
      },
      descent: {
        number: '04',
        title: '下降',
        theme: '学习',
        latin: '背光趋性 · 梯度地形',
        optical: '大气散射穹顶与人造点光源梯度陷阱的对抗，以及等高线地形着色。',
        botanical: '低矮的海岸灌丛、风中伏草，以及一盏被误认为太阳的孤独灯火。',
        lore: '我只需感受哪一侧更亮并把最亮的光留给脊背，就能保持平衡——直到后来才发现，那并非太阳。',
        cells: ['梯度倾斜', '背向天光', '错认之日']
      },
      loom: {
        number: '05',
        title: '织机',
        theme: '注意力',
        latin: '丝线拓扑 · 晨露散景',
        optical: '多通道柔焦丝线光晕、露珠焦散与随注视锥动态变化的张力场。',
        botanical: '自单一点垂悬而下的蛛丝几何网络，缀满温室清晨凝结的微露。',
        lore: '在拥有翅膀之前，我先拥有丝线。我望向何处，何处便骤然绷紧；其余一切则缓缓松弛消散。',
        cells: ['初纺之丝', '注视张力', '唯一锚点']
      },
      mirror: {
        number: '06',
        title: '镜室',
        theme: '自我',
        latin: '蛹期溶蚀 · 破茧羽化',
        optical: '光线步进渲染的半透明蛹壳内腔、流体散射与玻璃温室的镜面自映。',
        botanical: '蛹期组织溶解液化之际，少数未曾消融的成虫盘最终长成透明的双翼，映出面前的玻璃。',
        lore: '在有眼睛分辨房间之前，室内的微光早已落在皮肤上；当我终于能看见时，映入眼帘的仍是玻璃。',
        cells: ['蛹壳触觉', '液态重组', '玻璃自映']
      }
    }
  }
};

export const CAPTION_MAP_ZH = {
  // 01 Conservatory
  'Everything I know about leaves, I learned through glass.': '关于叶片的一切，我都是隔着玻璃学会的。',
  'There is a shape on the wall. It moves when I move.': '墙上有一个轮廓，我动，它也跟着动。',
  'One of them rests where I rest. I can count its legs.': '其中一只停在我歇息的地方，我能数清它的足节。',
  'Now I can see all of it. I am still inside.': '此刻我看见了整座温室，而我依然身在其中。',
  // 02 Latent
  'I keep no pictures of the garden. I keep what each thing is for.': '我不留存花园的图像，只记住万物各自的用途。',
  'The flower has marks on it that only eyes like mine can see.': '花瓣上印着记号，唯有像我这样的复眼才能辨识。',
  'The flat part is the glass. I know it from edge to edge.': '那片平滑无阻的边界就是玻璃，从一端到另一端我都熟悉。',
  'One light in here is cold. I have never been near it.': '这里有一束光透着冷意，我从未敢靠近它。',
  // 03 Corpus
  'I remember this water. I have never been over it.': '我记得这片水面，尽管我从未飞越过它。',
  'The ones who crossed left the way written down.': '曾经渡过去的前行者，把航路写在了水里。',
  'None of us who set out will land. It takes more than one life.': '启程的我们无一会亲自着陆，这场跨越需要不止一次生命。',
  'The moon is going down. There is one other light.': '月亮正在沉落，远处还有另一点微光。',
  // 04 Descent
  'I do not choose where to go. I feel which side is better and lean that way.': '我不刻意选择去向，只是感知哪一侧更好，便朝那边倾斜。',
  'The brightest thing is up. I keep it on my back. That has always kept me level.': '最明亮的东西总在上方，我将它留在背脊之上，向来如此保持平稳。',
  'I am doing everything right.': '我所做的一切，无一不合乎本能与章法。',
  'It was not the sun.': '那原来并不是太阳。',
  // 05 Loom
  'Before I had wings, I had thread.': '在生出翅膀之前，我先拥有丝线。',
  'Whatever I turn to pulls tight. The rest lets go.': '我转向哪一端，哪一端便瞬间绷紧；其余的便悄然松手。',
  'Every strand I laid goes back to one place.': '我铺设的每一根丝缕，最终都回溯到同一个起点。',
  'I hung everything I was from a single point.': '我曾把自己存在的一切，悬系于这唯一的一点。',
  // 06 Mirror
  'The room was on my skin before I had eyes for it.': '在长出双眸之前，这座房间的光影已先一步落在我的表皮上。',
  'Inside I was liquid. I tried shapes I had no use for.': '在茧壳内部我化作流质，试探着种种无用却必然的形态。',
  'A few parts never dissolved. The wings grew out of those.': '唯有极少数部分从未溶解——透明的翅膀正是从那里生长出来。',
  'When I could see, what I saw was glass.': '当我终于睁眼看见世界，映入眼帘的仍是玻璃。'
};

export function translateCaption(text, lang = 'en') {
  if (!text) return null;
  if (lang !== 'zh') return text;
  const trimmed = String(text).trim();
  return CAPTION_MAP_ZH[trimmed] || text;
}

export function t(lang, key, vars = null) {
  const dict = I18N[lang] || I18N.en;
  let val = dict[key] ?? I18N.en[key] ?? key;
  if (vars && typeof val === 'string') {
    for (const [k, v] of Object.entries(vars)) {
      val = val.replaceAll(`{${k}}`, String(v));
    }
  }
  return val;
}
