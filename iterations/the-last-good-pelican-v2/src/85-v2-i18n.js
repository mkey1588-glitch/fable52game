/* 85-v2-i18n.js : V2 bilingual dictionary (EN / 中文), 18-shot storyboard metadata,
   poetic captions, safe pelican.v2.* storage, and live shot/layer inspection helpers. */
'use strict';
(function () {
  const { clamp } = PEL;
  const PREFIX = 'pelican.v2.';

  /* ---------- safe localStorage (pelican.v2.*) ---------- */
  function readPref(key, fallback, check) {
    try {
      if (typeof localStorage === 'undefined') return fallback;
      const raw = localStorage.getItem(PREFIX + key);
      if (raw == null) return fallback;
      if (typeof check === 'function') return check(raw) ? raw : fallback;
      return raw;
    } catch (e) {
      return fallback;
    }
  }
  function readNumPref(key, fallback, min, max, allowed) {
    try {
      if (typeof localStorage === 'undefined') return fallback;
      const raw = localStorage.getItem(PREFIX + key);
      if (raw == null) return fallback;
      const n = Number(raw);
      if (!Number.isFinite(n)) return fallback;
      if (min != null && n < min) return fallback;
      if (max != null && n > max) return fallback;
      if (allowed && allowed.indexOf(n) < 0) return fallback;
      return n;
    } catch (e) {
      return fallback;
    }
  }
  function writePref(key, value) {
    try {
      if (typeof localStorage === 'undefined') return false;
      localStorage.setItem(PREFIX + key, String(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------- bilingual UI strings (100% aligned EN & ZH keys) ---------- */
  const i18n = {
    en: {
      filmTitle: 'The Last Good Pelican',
      filmNumber: 'no. 52',
      clickToBegin: 'Click to begin',
      paintingBg: 'Painting gouache backgrounds...',
      replay: 'Replay',
      paused: 'Paused',
      play: 'Play',
      pause: 'Pause',
      mute: 'Mute',
      unmute: 'Unmute',
      loopOn: 'Loop: On',
      loopOff: 'Loop: Off',
      speed: 'Speed',
      fullscreen: 'Fullscreen',
      exitFullscreen: 'Exit Fullscreen',
      subtitlesOn: 'CC: On',
      subtitlesOff: 'CC: Off',
      langToggle: '中文',
      chapters: 'Shots (18)',
      inspector: 'Inspector',
      snapPng: 'Snap PNG',
      snapSaved: 'Saved 1920x1080 painted cel PNG',
      snapFailed: 'PNG export unavailable in this context',
      pausedHidden: 'Paused automatically (tab inactive)',
      shotLabel: 'Shot',
      frameLabel: 'Frame',
      timeLabel: 'Time',
      twosLabel: 'Twos',
      gradeLabel: 'Colour Grade',
      cameraLabel: 'Camera',
      kinematicsLabel: 'Bicycle & Wind',
      layersLabel: 'Procedural Paint Layers',
      rigsLabel: 'Rig & FX Passes',
      beatsLabel: 'Story Beats (PEL.T)',
      perfLabel: 'Renderer',
      heroRig: 'Hero Pelican + Bike Rig',
      misfitRig: 'Misfit Rigs',
      fxPasses: 'Atmosphere & Grain FX',
      noLayers: 'No painted background layers in registry',
      noBeats: 'Held beat / transition',
      loopFlag: 'loop',
      driftFlag: 'drift',
      passBack: 'back',
      passFront: 'front',
      surface_yard: 'yard',
      surface_gravel: 'gravel',
      surface_grass: 'grass',
      grade_dawn: 'Pre-Dawn Cold',
      grade_dawn2: 'First Warmth',
      grade_gold: 'Golden Hour',
      grade_bleach: 'Bleached Fall',
      grade_dusk: 'Returning Dusk',
      grade_rose: 'Deep Rose Ending',
      grade_neutral: 'Neutral Paper',
      scrubLabel: 'Film timeline scrub',
      closePanel: 'Close',
      prevShot: 'Prev Shot',
      nextShot: 'Next Shot',
      speedNoteMuted: 'Audio muted at non-1x speed',
      titleCardPrompt: 'no. 52  ·  The Last Good Pelican  ·  Click anywhere to begin'
    },
    zh: {
      filmTitle: '最后一只好鹈鹕',
      filmNumber: '第 52 号',
      clickToBegin: '点击开始放映',
      paintingBg: '正在绘制水粉背景...',
      replay: '重播',
      paused: '已暂停',
      play: '播放',
      pause: '暂停',
      mute: '静音',
      unmute: '取消静音',
      loopOn: '循环：开',
      loopOff: '循环：关',
      speed: '倍速',
      fullscreen: '全屏',
      exitFullscreen: '退出全屏',
      subtitlesOn: '字幕：开',
      subtitlesOff: '字幕：关',
      langToggle: 'EN',
      chapters: '18 分镜',
      inspector: '分镜检视',
      snapPng: '导出画帧',
      snapSaved: '已导出 1920x1080 赛璐珞画帧 PNG',
      snapFailed: '当前环境无法导出 PNG',
      pausedHidden: '切至后台，已自动暂停放映与音频',
      shotLabel: '镜号',
      frameLabel: '帧数',
      timeLabel: '时间',
      twosLabel: '一拍二',
      gradeLabel: '色彩脚本',
      cameraLabel: '摄影机',
      kinematicsLabel: '单车运动与风速',
      layersLabel: '程序水粉图层拆解',
      rigsLabel: '角色骨骼与特效层',
      beatsLabel: '剧情节拍 (PEL.T)',
      perfLabel: '渲染器状态',
      heroRig: '主角鹈鹕与单车骨骼',
      misfitRig: '残缺同伴骨骼群',
      fxPasses: '大气光影与纸纹颗粒',
      noLayers: '当前镜头暂无背景图层',
      noBeats: '静默停顿 / 情绪过渡',
      loopFlag: '循环平铺',
      driftFlag: '云层漂移',
      passBack: '后景层',
      passFront: '前景遮挡',
      surface_yard: '庭院地面',
      surface_gravel: '碎石海岸路',
      surface_grass: '海边草坡',
      grade_dawn: '黎明前冷蓝',
      grade_dawn2: '纸墙微暖',
      grade_gold: '金色海岸',
      grade_bleach: '褪色坠落',
      grade_dusk: '回暖薄暮',
      grade_rose: '玫瑰暮海',
      grade_neutral: '原色纸面',
      scrubLabel: '影片时间轴拖拽',
      closePanel: '关闭',
      prevShot: '上一镜',
      nextShot: '下一镜',
      speedNoteMuted: '变速放映时音频自动静音',
      titleCardPrompt: '第 52 号  ·  《最后一只好鹈鹕》  ·  点击画面开始放映'
    }
  };

  /* ---------- 18-shot storyboard metadata, colour swatches & poetic subtitles ---------- */
  const SHOTS_META = {
    s01: {
      swatch: ['#2d3554', '#50648f'],
      title: { en: 'Town & Bell', zh: '黎明小镇与钟楼' },
      framing: { en: 'Extreme Wide · Slow Push', zh: '远景 · 缓推' },
      note: {
        en: 'Pre-dawn seaside town beneath the launch bell tower. One warm window stays lit far left: his.',
        zh: '破晓前的海滨小镇笼罩在冷蓝之中，钟楼悬于高处，唯有左侧远端一扇窗亮着暖光。'
      },
      caption: {
        en: 'Before dawn, the bell rings twice — another test begins.',
        zh: '黎明前，发布钟敲响两声——又一轮测试开始了。'
      }
    },
    s02: {
      swatch: ['#344061', '#677da3'],
      title: { en: 'The Eye Opens', zh: '睁眼' },
      framing: { en: 'Extreme Close-Up', zh: '大特写' },
      note: {
        en: 'A tired amber eye resists waking: the lid lifts, sinks, lifts again, and turns toward the window.',
        zh: '疲惫的琥珀色眼睛不情愿地睁开：眼睑抬起、沉下、再抬起，望向窗外微光。'
      },
      caption: {
        en: 'He does not want to wake for the bell.',
        zh: '他并不想为这声钟响醒来。'
      }
    },
    s03: {
      swatch: ['#3c4666', '#838ca6'],
      title: { en: 'The Long Breath', zh: '长叹' },
      framing: { en: 'Medium · Held Profile', zh: '中景 · 静止侧面' },
      note: {
        en: 'Sitting on the edge of the bed facing the window. One long exhale drops his shoulders and chest feathers.',
        zh: '坐在床沿面对窗户，一口长长的叹息让胸羽与双肩缓缓沉落。'
      },
      caption: {
        en: 'One slow breath out before facing the road.',
        zh: '出门上路之前，先吐出一口漫长的叹息。'
      }
    },
    s04: {
      swatch: ['#697082', '#c8bba8'],
      title: { en: 'Wall of Drawings', zh: '废稿之墙' },
      framing: { en: 'Medium-Wide · Tracking', zh: '中远景 · 横移跟拍' },
      note: {
        en: 'Wheeling the teal roadster past pinned drafts no. 37 to no. 52. Only his own sheet is not crossed out.',
        zh: '推车走过钉满墙面的编号草图（第 37 号至第 52 号），唯有他自己的第 52 号未被划掉。'
      },
      caption: {
        en: 'Sheets no. 37 to 51, all crossed out. Only no. 52 remains whole.',
        zh: '从 37 号到 51 号都被划掉了，墙上只剩他自己的第 52 号完整留存。'
      }
    },
    s05: {
      swatch: ['#8a888e', '#dfd5c3'],
      title: { en: 'Wingtip on No. 51', zh: '指尖轻触第 51 号' },
      framing: { en: 'Close-Up', zh: '近景特写' },
      note: {
        en: 'His wingtip enters from below, rests gently on the crossed-out drawing no. 51, then lets go.',
        zh: '翅尖从画面下方伸入，轻触被划掉的第 51 号图纸，停驻片刻后松开。'
      },
      caption: {
        en: 'A quiet touch for the draft that came right before him.',
        zh: '他伸出翅尖，轻轻碰了碰排在自己前面的那张废稿。'
      }
    },
    s06: {
      swatch: ['#d9a268', '#f2cf93'],
      title: { en: 'Coast Road, Golden Hour', zh: '金色海岸公路' },
      framing: { en: 'Extreme Wide · Held', zh: '大远景 · 固定机位' },
      note: {
        en: 'Dwarfed by apricot clouds, teal sea and wind-bent grass. A solitary bright red scarf crosses the plain.',
        zh: '杏色云海、青碧大海与随风伏倒的草坡将他衬得无比渺小，唯有一抹红围巾穿过山道。'
      },
      caption: {
        en: 'Out on the coast road, the morning light turns gold.',
        zh: '踏上海岸公路，晨光化作温暖的金色。'
      }
    },
    s07: {
      swatch: ['#c29758', '#e3c478'],
      title: { en: 'Beside the Wheels', zh: '车轮与标签' },
      framing: { en: 'Low Tracking', zh: '低角度跟拍' },
      note: {
        en: 'Spokes, chain, freewheel clicks and the stitched saddlebag tag "fable 5.2". Beyond the road, a two-beak circler.',
        zh: '辐条、链条与空转棘轮声伴着车尾包布标“fable 5.2”；路外草地上，一只双喙鹈鹕正原地打转。'
      },
      caption: {
        en: 'A stitched tag on his saddlebag reads: "fable 5.2".',
        zh: '车尾帆布袋上的缝线标签写着：“fable 5.2”。'
      }
    },
    s08: {
      swatch: ['#b89860', '#dfd09a'],
      title: { en: 'Survivor’s Guilt', zh: '目光里的愧疚' },
      framing: { en: 'Medium Tracking · Slow Creep', zh: '中景跟拍 · 微推' },
      note: {
        en: 'His eyes dart past the frame to the circling pelican and the square-wheel carrier, then look away.',
        zh: '他的视线一次次瞥向路旁打转的同伴与扛着方轮单车前行的同伴，又愧疚地移开。'
      },
      caption: {
        en: 'The broken ones keep trying. He cannot meet their eyes for long.',
        zh: '残缺的同伴仍在笨拙地往前，他不敢长久直视它们的眼睛。'
      }
    },
    s09: {
      swatch: ['#d5bc8f', '#ece6d8'],
      title: { en: 'The Bell & The Sketch', zh: '钟声与新草图' },
      framing: { en: 'Wide · Push Right', zh: '全景 · 向右推镜' },
      note: {
        en: 'The bell strikes again; colour begins to bleach away as loose pencil strokes sketch a newborn ahead.',
        zh: '钟声再起，画面色彩迅速褪去；前方公路上，几笔未定型的铅笔线条正勾勒出新生鹈鹕。'
      },
      caption: {
        en: 'The bell again. Ahead on the road, rough pencil lines draw a newborn.',
        zh: '钟声又响了。前方公路上，几道潦草的铅笔线正在画出新生命。'
      }
    },
    s10: {
      swatch: ['#d9d5c8', '#f5f1e6'],
      title: { en: 'The Fall', zh: '未成型的坠落' },
      framing: { en: 'Medium · Bleached High-Key', zh: '中景 · 高调褪色' },
      note: {
        en: 'Construction lines fail to resolve. The small one tries to pedal, wobbles, tips and hits the gravel.',
        zh: '蓝色辅助线始终未能闭合。小鹈鹕试着踩下踏板，却摇晃着连人带车摔倒在碎石路上。'
      },
      caption: {
        en: 'The lines never resolve. It tries to ride — and falls.',
        zh: '线条始终没能定型。它试着骑出去——却重重摔倒在地。'
      }
    },
    s11: {
      swatch: ['#c7c3b8', '#e6e2d8'],
      title: { en: 'The Brake', zh: '急刹' },
      framing: { en: 'Low Close-Up', zh: '低角度近景' },
      note: {
        en: 'Decision begins in the hand before the face: wingtip squeezes the lever, caliper bites, dust rises.',
        zh: '决定先于表情发生在手部：翅尖捏紧刹车柄，夹器咬住轮圈，碎石扬尘而起。'
      },
      caption: {
        en: 'Before he thinks, his wingtip squeezes the brake.',
        zh: '还没来得及思考，他的翅尖已经捏紧了刹车。'
      }
    },
    s12: {
      swatch: ['#b8aeb0', '#dec7bc'],
      title: { en: 'The Decision', zh: '抉择' },
      framing: { en: 'Close-Up · Slow Push-In', zh: '近景 · 缓推静止' },
      note: {
        en: 'The longest stillness in the film. Eyes flick toward the finish gate, lids lower, and his neck draws tall.',
        zh: '全片最长的凝滞。他的目光掠向远方终点门，合眼深呼吸，随后挺直长颈做出决定。'
      },
      caption: {
        en: 'He looks down the road toward the gate — then draws himself tall.',
        zh: '他望向公路尽头的终点大门——随即缓缓挺直了脖颈。'
      }
    },
    s13: {
      swatch: ['#9b8f94', '#d8b7aa'],
      title: { en: 'Kickstand & Kneel', zh: '支车与跪下' },
      framing: { en: 'Medium-Wide · Locked', zh: '中远景 · 固定' },
      note: {
        en: 'Kickstand clacks down; he dismounts and kneels in the dust to come down to the fallen one’s height.',
        zh: '脚撑啪嗒落下，他跨下车来，在尘土中屈膝跪到摔倒的小鹈鹕身旁。'
      },
      caption: {
        en: 'He puts down the kickstand and kneels to its height.',
        zh: '他支起单车脚撑，跪下来平视这个小家伙。'
      }
    },
    s14: {
      swatch: ['#877886', '#cf9c98'],
      title: { en: 'The Touch', zh: '触碰' },
      framing: { en: 'Extreme Close-Up · Locked', zh: '大特写 · 固定' },
      note: {
        en: 'His wing hovers, hesitates, then rests on its bent nape. It flinches, he stays, and it leans into his hand.',
        zh: '翅尖悬停、犹豫、终于落在弯曲的后颈上；小家伙先是一颤，见他未撤手，便轻轻靠了上来。'
      },
      caption: {
        en: 'His wingtip hovers, hesitates, and stays. Slowly, it leans in.',
        zh: '翅尖悬在半空，犹豫片刻后轻轻落下；小家伙终于靠进他的掌心。'
      }
    },
    s15: {
      swatch: ['#7e657a', '#c9767a'],
      title: { en: 'The Red Scarf', zh: '红围巾换主' },
      framing: { en: 'Medium Two-Shot', zh: '双人中景' },
      note: {
        en: 'The film’s only saturated red changes owner: he unwinds his scarf and wraps it round the small one.',
        zh: '全片唯一饱和的红色易主：他解下自己的红围巾，一圈圈围在小鹈鹕颈间。'
      },
      caption: {
        en: 'He cannot fix its lines — so he gives it his red scarf.',
        zh: '他无法修好它的线条——于是把自己的红围巾解下来系在它身上。'
      }
    },
    s16: {
      swatch: ['#69546c', '#b67d8e'],
      title: { en: 'The Wet Eye', zh: '湿润的眼眶' },
      framing: { en: 'Extreme Close-Up', zh: '大特写' },
      note: {
        en: 'Bookend to shot 02: the same amber eye, wide open now. A single tear line wells and clears in one blink.',
        zh: '与第二镜遥相呼应：同一只琥珀眼睛此刻完全睁开，泪光涌上眼睑，在一次长眨后消散。'
      },
      caption: {
        en: 'A tear line wells along the lid, and one long blink clears it.',
        zh: '泪水沿着下眼睑蓄满，又在一次长长的眨眼中悄然隐去。'
      }
    },
    s17: {
      swatch: ['#594b66', '#b07b8c'],
      title: { en: 'Rack Focus & Refusal', zh: '变焦与转身' },
      framing: { en: 'Over the Shoulder · Rack Focus', zh: '过肩镜头 · 移焦' },
      note: {
        en: 'Focus racks from him to the ticking finish gate and scoreboard, then back as he turns the bars away.',
        zh: '焦点从他背影移向远方滴答走字的大门与计分牌，再拉回他果断调转车把的瞬间。'
      },
      caption: {
        en: 'The finish gate and its stopwatch wait ahead. He turns the handlebars away.',
        zh: '终点大门与秒表仍在前方等待。他转动车把，背身驶离赛道。'
      }
    },
    s18: {
      swatch: ['#433954', '#c9888c'],
      title: { en: 'Toward the Sea', zh: '驶向大海' },
      framing: { en: 'Long Final Wide · Locked', zh: '长远景 · 固定结尾' },
      note: {
        en: 'The gate stands empty while he leads the broken pelicans into the grass toward the dusk sea. The stopwatch ticks on.',
        zh: '空荡的终点门旁秒表仍在滴答作响，他带着穿着红围巾的小家伙与残缺同伴们穿过草坡驶向暮海。'
      },
      caption: {
        en: 'He leads the broken ones off the road toward the sea. The stopwatch ticks on.',
        zh: '他领着残缺的同伴离开赛道，驶向大海；空门上的秒表仍在独自滴答。'
      }
    }
  };

  function getLang() {
    return readPref('lang', 'en', v => v === 'en' || v === 'zh');
  }
  function setLang(lang) {
    const clean = lang === 'zh' ? 'zh' : 'en';
    writePref('lang', clean);
    return clean;
  }
  function tStr(lang, key) {
    const dict = i18n[lang === 'zh' ? 'zh' : 'en'] || i18n.en;
    return dict[key] != null ? dict[key] : (i18n.en[key] || key);
  }
  function getShotMeta(id) {
    return SHOTS_META[id] || {
      swatch: ['#444', '#888'],
      title: { en: id, zh: id },
      framing: { en: '', zh: '' },
      note: { en: '', zh: '' },
      caption: { en: '', zh: '' }
    };
  }
  function getSubtitleAt(t, lang) {
    const sh = PEL.shotAt(t);
    const meta = getShotMeta(sh.id);
    const l = lang === 'zh' ? 'zh' : 'en';
    return {
      shotId: sh.id,
      text: (meta.caption && meta.caption[l]) || ''
    };
  }

  /* ---------- live storyboard inspector data ---------- */
  function collectBeatsInShot(sh) {
    const T = PEL.T || {};
    const out = [];
    const t0 = sh.t0 - 0.05, t1 = sh.t1 + 0.05;
    const inWin = v => v >= t0 && v <= t1;
    for (const key in T) {
      const val = T[key];
      if (typeof val === 'number') {
        if (inWin(val)) out.push({ name: key, time: val.toFixed(2) + 's' });
      } else if (Array.isArray(val) && val.length) {
        if (typeof val[0] === 'number') {
          const hits = val.filter(inWin);
          if (hits.length) {
            if (val.length === 2 && key !== 'bell') out.push({ name: key, time: val[0].toFixed(2) + '-' + val[1].toFixed(2) + 's' });
            else out.push({ name: key, time: hits.map(x => x.toFixed(2) + 's').join(', ') });
          }
        } else if (Array.isArray(val[0])) {
          const spans = val.filter(p => p[1] >= t0 && p[0] <= t1);
          if (spans.length) out.push({ name: key, time: spans.map(p => p[0].toFixed(1) + '-' + p[1].toFixed(1) + 's').join(', ') });
        }
      }
    }
    return out;
  }

  function inspectShot(t) {
    const time = clamp(Number.isFinite(t) ? t : 0, 0, PEL.DUR - 1e-4);
    const sh = PEL.shotAt(time);
    const ts = time - sh.t0;
    const dur = Math.max(0.01, sh.t1 - sh.t0);
    const u = clamp(ts / dur, 0, 1);
    const d = Math.floor(ts * PEL.TWOS + 1e-6);
    const f = { t: time, ts, d, tq: sh.t0 + d / PEL.TWOS, tsq: d / PEL.TWOS, sh, u };
    const st = (PEL.STAGE && PEL.STAGE[sh.id]) || {};
    let cam = { x: 960, y: 540, z: 1 };
    if (PEL.cam && typeof PEL.cam[sh.id] === 'function') {
      try { cam = PEL.cam[sh.id](f) || cam; } catch (e) { /* fallback rest cam */ }
    }
    const setName = st.set || '';
    const setObj = (PEL.bg && PEL.bg.sets && setName) ? PEL.bg.sets[setName] : null;
    const layers = (setObj && Array.isArray(setObj.layers))
      ? setObj.layers.map((L, idx) => ({
          name: L.name || ('layer_' + idx),
          d: L.d,
          pass: L.pass || 'back',
          w: L.w,
          h: L.h,
          loop: !!L.loop,
          drift: L.drift || 0
        }))
      : [];
    const gradeRaw = st.grade || 'neutral';
    const grade = Array.isArray(gradeRaw) ? gradeRaw.join(' -> ') : gradeRaw;
    const hasHero = !!(PEL.cast && PEL.cast.hero && PEL.cast.hero[sh.id]);
    const hasMisfits = !!(PEL.cast && PEL.cast.mis && PEL.cast.mis[sh.id]);
    const hasFx = !!(PEL.fx && PEL.fx.shot);
    return {
      shot: sh,
      meta: getShotMeta(sh.id),
      t: time,
      ts,
      u,
      frame: Math.round(time * PEL.FPS),
      totalFrames: Math.round(PEL.DUR * PEL.FPS),
      drawing: d,
      setName,
      grade,
      gradeKey: Array.isArray(gradeRaw) ? gradeRaw[u < 0.5 ? 0 : 1] : gradeRaw,
      cam: { x: +cam.x.toFixed(1), y: +cam.y.toFixed(1), z: +(cam.z || 1).toFixed(3) },
      speed: PEL.ride ? +PEL.ride.speed(time).toFixed(2) : 0,
      pedalling: PEL.ride ? +PEL.ride.pedalling(time).toFixed(2) : 0,
      surface: PEL.ride ? PEL.ride.surface(time) : 'gravel',
      gust: PEL.gust ? +PEL.gust(time, 960).toFixed(2) : 0,
      layers,
      hasHero,
      hasMisfits,
      hasFx,
      beats: collectBeatsInShot(sh)
    };
  }

  PEL.storage = { PREFIX, readPref, readNumPref, writePref };
  PEL.i18n = i18n;
  PEL.SHOTS_META = SHOTS_META;
  PEL.getLang = getLang;
  PEL.setLang = setLang;
  PEL.tStr = tStr;
  PEL.getShotMeta = getShotMeta;
  PEL.getSubtitleAt = getSubtitleAt;
  PEL.inspectShot = inspectShot;
})();
