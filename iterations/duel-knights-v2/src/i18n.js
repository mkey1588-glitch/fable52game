/* Bilingual localization dictionary (English & Simplified Chinese) for Duel Knights V3. */
let lang='en';
export const getLang=()=>lang;
export function setLang(next){lang=next==='zh'?'zh':'en';return lang;}

const STR={
  en:{
    title:'Duel Knights',
    modeDuel:'Single duel',modeLists:'The lists',modePractice:'Practice yard',
    yourKnight:'Your knight',yourFoe:'Your foe',theLists:'The lists',
    chooseArena:'Choose your battleground',
    diffSquire:'Squire',diffKnight:'Knight',diffWarlord:'Warlord',
    enterRing:'Enter the ring',enterLists:'Enter the lists',returnLists:'Return to the lists',enterPractice:'Enter practice yard',
    practiceNote:'Non-lethal training ring · Toggle dummy drills (1–6), parry timing bar (G), infinite stamina (I), or cursor lock (Tab)',
    howBtn:'How to fight',setBtn:'Settings',langToggle:'中文',
    health:'Health',power:'Power',speed:'Speed',guard:'Guard',
    focusHint:'Q · Focus',focusedHint:'Q · Focused',
    helpKb:'<b>WASD</b> move · <b>Mouse</b> aim · <b>LMB</b> light · <b>RMB</b> heavy · <b>Space</b> block / parry · <b>Shift</b> dodge · <b>Q</b> focus · <b>M</b> mute',
    helpKbPractice:'<b>WASD</b> move · <b>LMB/J</b> light · <b>RMB/K</b> heavy · <b>Space</b> parry · <b>Tab</b> cursor · <b>1–6</b> drill · <b>G</b> guide · <b>I</b> stam · <b>R</b> reset',
    helpPad:'<b>LS</b> move · <b>RS</b> aim · <b>RB/X</b> light · <b>RT/Y</b> heavy · <b>LB/LT</b> block / parry · <b>A/B</b> dodge · <b>R3</b> focus · <b>Start</b> pause',
    helpPadPractice:'<b>LS</b> move · <b>RB/X</b> light · <b>RT/Y</b> heavy · <b>LB/LT</b> parry · <b>D-Pad ◄►</b> drill · <b>D-Pad ▲</b> guide · <b>D-Pad ▼</b> reset · <b>Start</b> pause',
    howTitle:'How to fight',howTag:'First to three rounds',howBack:'Back',
    pauseTitle:'Paused',pauseTag:'The ring waits',resume:'Return to the ring',pauseSet:'Settings',quit:'Leave the fight',
    setTitle:'Settings',setTag:'Kept in this browser',vol:'Volume',sens:'Mouse speed',gfx:'Graphics',langLabel:'Language',
    qAuto:'Auto',qHigh:'High',qMedium:'Medium',qLow:'Low',muted:'Muted',
    setNote:'Auto starts at full detail and lowers it by itself if the picture begins to stutter.<br>Your settings, last picks, language and each knight’s record are remembered between visits.',
    setBack:'Back',wipe:'Erase saved data',wipeConfirm:'Erase settings and records? Click again',
    victory:'Victory',defeat:'Defeat',champion:'Champion',listsYours:'The lists are yours',
    onward:'Onward',seeLists:'See the lists',again:'Fight again',home:'Home',
    roundsWon:'Rounds won',blowsLanded:'Blows landed',parries:'Parries',blocks:'Blocks',dmgDealt:'Damage dealt',
    listsTitle:'The Lists',listsOut:'You are out',toRing:'To the ring',leaveNow:'Leave for now',enterAgain:'Enter again',
    qf:'Quarter-final',sf:'Semi-final',fn:'Final',
    colQf:'Quarter-finals',colSf:'Semi-finals',colFn:'Final',
    tbd:'To be decided',bye:'No challenger',you:'You',champTag:'Champion',
    practiceLabel:'Practice Yard',roundWord:'Round',finalRound:'Final round',firstToThree:'First to three',
    fightBanner:'Fight',roundWon:'Round won',roundLost:'Round lost',
    reigningChamp:'Reigning champion',yourChamp:'Your champion',vacantTitle:'The title is vacant',winToTake:'Win the lists to take it',
    newlyCrowned:'Newly crowned',keptTitle:'Has kept the title {n}',
    listsBlurb:'Eight seats and three fights: the Courtyard, the Cloister, then the Crucible. Each bout wears your armour—mend plate, hone steel, or take a knight’s blessing between rounds.',
    beforeYou:'Before you:',beforeThem:'Before them:',enteredWon:'Entered {e} · won {w}',
    abandon:'Abandon',nextUp:'next',
    openingVigil:'Opening Vigil · Choose 1 of 3 Blessings',
    pavilionRest:'Pavilion Rest · Choose Your Strategy',
    activeBlessings:'Active Blessings',
    armorLabel:'Armor Integrity',honedTag:'Honed Blade +15% DMG',
    chooseBlessingSub:'Pick 1 of 3 Blessings',
    upcomingFoeAffix:'Upcoming foe traits:',
    heavyIncoming:'Heavy strike incoming — watch the flash…',
    parryNow:'SPACE · PARRY NOW ({s}s window)',
    parryMastered:'Parry! ({ms}ms / {pw}ms) — Riposte!',
    earlyBlock:'Early by {ms}ms — tap Space closer to impact',
    guardedHint:'Guarded — release and tap Space right before impact to parry',
    feintGood:'Feint! Heavy aborted into guard',
    round1Tip:'Parry Window: tap SPACE within {s}s before a blow lands — watch the red-gold flash',
    practiceInitTip:'Practice guide active — parry window 0.20s on Space, press 1–6 or D-Pad to switch drills',
    guideOn:'Parry timing guide ON',guideOff:'Parry timing guide OFF',practiceReset:'Practice yard reset',
    dummyDrill:'Dummy drill: {d}',
    ptbIdle:'Timing Bar · Awaiting enemy swing',ptbWind:'Windup ({ms}ms)',ptbWin:'PARRY WINDOW NOW!',ptbLight:'Light Strike ({ms}ms)',
    lockBtn:'Tab Free Cursor',unlockBtn:'Tab Lock Cursor',
    drills:{idle:'1 Passive',light:'2 Light',heavy:'3 Heavy',mix:'4 Feint Mix',guard:'5 Guard',spar:'6 Spar'},
    guideBtn:'G Guide',infBtn:'I Inf Stamina',resetBtn:'R Reset',
    slots:{l1:'First light blow',l2:'Second light blow',l3:'Third light blow',heavy:'Heavy attack'},
    weapons:{Longsword:'Longsword',Mace:'Mace',Spear:'Spear','War axe':'War axe'},
    callouts:{Parry:'Parry',Riposte:'Riposte','Guard broken':'Guard broken',Clash:'Clash',Deflected:'Deflected','Scorched!':'Scorched!','Magma surge!':'Magma surge!','Lethal blow':'Lethal blow','Lethal hazard':'Lethal hazard'},
    howKeys:[
      ['W A S D','Move — you face where the mouse aims'],
      ['Left click','Light attack — swords, spear and axe chain three blows, mace two'],
      ['Right click','Heavy attack — slow, crushes guards. Tap Space mid-windup to feint'],
      ['Space','Block. Raise it just before impact (0.20s) to parry'],
      ['Shift','Dodge toward your movement keys'],
      ['Q','Focus (lock facing onto your foe)'],
      ['P · M','Pause · mute'],
    ],
    howFoot:'Every action costs stamina — an empty bar breaks your guard. Weapons only wound what they actually touch.<br>Watch for the red-gold blade flash and rising tone on enemy heavy strikes: tap Space within the 0.20s parry window right before impact to stagger them open for a Riposte.<br>Courtyard braziers sear foes cornered into flames, Cloister pillars block lunges and deflect wide swings, and Crucible fissures rumble before erupting in magma.<br>In the Lists, rest between bouts to mend armor, whet your blade (+15% dmg), or draw 1 of 3 blessings. In Practice Yard, press 1–6 (or D-Pad) for drills, G for timing bar, Tab to free cursor.',
  },
  zh:{
    title:'骑士决斗',
    modeDuel:'单人决斗',modeLists:'比武大会',modePractice:'自由训练场',
    yourKnight:'我方骑士',yourFoe:'敌方骑士',theLists:'比武大会',
    chooseArena:'选择竞技场',
    diffSquire:'侍从',diffKnight:'骑士',diffWarlord:'战神',
    enterRing:'步入决斗场',enterLists:'报名比武大会',returnLists:'返回锦标赛',enterPractice:'进入训练场',
    practiceNote:'非致死木桩训练 · 1–6 切换招式钻研，G 开启弹反时间轴，I 无限耐力，Tab 解锁鼠标',
    howBtn:'战斗指南',setBtn:'设置',langToggle:'EN',
    health:'生命',power:'威力',speed:'速度',guard:'防御',
    focusHint:'Q · 锁定视角',focusedHint:'Q · 已锁定',
    helpKb:'<b>WASD</b> 移动 · <b>鼠标</b> 转向 · <b>左键</b> 轻击 · <b>右键</b> 重击 · <b>空格</b> 格挡/弹反 · <b>Shift</b> 闪避 · <b>Q</b> 锁定 · <b>M</b> 静音',
    helpKbPractice:'<b>WASD</b> 移动 · <b>左键/J</b> 轻击 · <b>右键/K</b> 重击 · <b>空格</b> 弹反 · <b>Tab</b> 解锁鼠标 · <b>1–6</b> 钻研 · <b>G</b> 时间轴 · <b>I</b> 无限耐 · <b>R</b> 重置',
    helpPad:'<b>左摇杆</b> 移动 · <b>右摇杆</b> 视角 · <b>RB/X</b> 轻击 · <b>RT/Y</b> 重击 · <b>LB/LT</b> 格挡/弹反 · <b>A/B</b> 闪避 · <b>R3</b> 锁定 · <b>Start</b> 暂停',
    helpPadPractice:'<b>左摇杆</b> 移动 · <b>RB/X</b> 轻击 · <b>RT/Y</b> 重击 · <b>LB/LT</b> 弹反 · <b>十字键◄►</b> 钻研 · <b>十字键▲</b> 时间轴 · <b>十字键▼</b> 重置 · <b>Start</b> 暂停',
    howTitle:'战斗指南',howTag:'五局三胜制',howBack:'返回',
    pauseTitle:'已暂停',pauseTag:'决斗场静候归来',resume:'返回决斗',pauseSet:'设置',quit:'离开战斗',
    setTitle:'设置',setTag:'自动保存于本浏览器',vol:'音量',sens:'鼠标灵敏度',gfx:'画质',langLabel:'语言',
    qAuto:'自动',qHigh:'高',qMedium:'中',qLow:'低',muted:'已静音',
    setNote:'“自动”画质会以最高细节启动，并在掉帧时自动降档以保证流畅。<br>你的设置、上次选人、语言偏好与每位骑士的战绩都会自动保存。',
    setBack:'返回',wipe:'清除存档数据',wipeConfirm:'确认清除所有设置与战绩？再次点击确认',
    victory:'胜利',defeat:'败北',champion:'冠军加冕',listsYours:'比武大会已尽归于你',
    onward:'继续征程',seeLists:'查看赛程表',again:'再战一局',home:'返回主页',
    roundsWon:'胜场',blowsLanded:'命中次数',parries:'成功弹反',blocks:'格挡次数',dmgDealt:'造成伤害',
    listsTitle:'比武大会',listsOut:'遗憾出局',toRing:'上场迎战',leaveNow:'暂离赛场',enterAgain:'再次挑战',
    qf:'八强赛',sf:'半决赛',fn:'总决赛',
    colQf:'八强赛',colSf:'半决赛',colFn:'总决赛',
    tbd:'待定',bye:'轮空',you:'你',champTag:'卫冕冠军',
    practiceLabel:'自由训练场',roundWord:'回合',finalRound:'决胜局',firstToThree:'五局三胜',
    fightBanner:'开战',roundWon:'回合胜利',roundLost:'回合失利',
    reigningChamp:'现任冠军',yourChamp:'你的冠军',vacantTitle:'冠军宝座虚位以待',winToTake:'赢得比武大会即可加冕',
    newlyCrowned:'新晋加冕',keptTitle:'已成功卫冕 {n} 次',
    listsBlurb:'八席三战：灰烬庭院、星陨回廊、龙焰熔炉。每战皆会损耗护甲，战间可选择修补板甲、磨砺兵刃或祈求骑士赐福。',
    beforeYou:'前任冠军：',beforeThem:'往届冠军：',enteredWon:'参赛 {e} 次 · 夺冠 {w} 次',
    abandon:'放弃本次征程',nextUp:'即将迎战',
    openingVigil:'战前祈祷 · 3 选 1 骑士赐福',
    pavilionRest:'战间营地休整 · 选择一项策略',
    activeBlessings:'已持有赐福',
    armorLabel:'护甲完好度',honedTag:'已磨砺 +15% 攻击伤害',
    chooseBlessingSub:'或从下方抽取 3 选 1 骑士赐福',
    upcomingFoeAffix:'下场对手强化词条：',
    heavyIncoming:'敌方重击蓄力中 — 留意刀刃闪烁…',
    parryNow:'空格 · 立即弹反！（{s}秒窗口）',
    parryMastered:'完美弹反！（{ms}ms / {pw}ms）— 处决反击！',
    earlyBlock:'早按了 {ms}ms — 请在刀锋临身瞬间再按空格',
    guardedHint:'普通格挡 — 请松开格挡并在命中前瞬按空格弹反',
    feintGood:'变招取消！重击已转入防御',
    round1Tip:'弹反窗口：在攻击命中前 {s} 秒内轻按空格 — 注意重击红转金星闪光与提示音',
    practiceInitTip:'训练引导已开启 — 弹反窗 0.20s（空格），按 1–6 或手柄十字键切换木桩模式',
    guideOn:'弹反时间轴与提示：开启',guideOff:'弹反时间轴与提示：关闭',practiceReset:'训练场已重置',
    dummyDrill:'木桩模式：{d}',
    ptbIdle:'弹反时间轴 · 等待敌方出招',ptbWind:'起手蓄力 ({ms}ms)',ptbWin:'黄金弹反窗！立即按空格',ptbLight:'轻击出招 ({ms}ms)',
    lockBtn:'Tab 释放鼠标',unlockBtn:'Tab 锁定视角',
    drills:{idle:'1 静止木桩',light:'2 轻击连段',heavy:'3 重击练习',mix:'4 佯攻变招',guard:'5 持盾防御',spar:'6 实战陪练'},
    guideBtn:'G 时间轴',infBtn:'I 无限耐力',resetBtn:'R 重置',
    slots:{l1:'第一段轻击',l2:'第二段轻击',l3:'第三段轻击',heavy:'重击'},
    weapons:{Longsword:'长剑',Mace:'钉头锤',Spear:'长矛','War axe':'战斧'},
    callouts:{Parry:'弹反！',Riposte:'处决反击！','Guard broken':'破防！',Clash:'拼刀！',Deflected:'打柱弹刀！','Scorched!':'火盆灼烧！','Magma surge!':'岩浆喷涌！','Lethal blow':'致命一击','Lethal hazard':'致命险境'},
    howKeys:[
      ['W A S D','移动 — 面向随鼠标方向转动'],
      ['鼠标左键','轻击 — 剑/矛/斧可三连斩，锤为两连击'],
      ['鼠标右键','重击 — 缓慢但可重创防御；蓄力中按空格可假动作取消'],
      ['空格 Space','格挡；在攻击命中前 0.20 秒内抬盾可触发弹反'],
      ['Shift','向移动方向翻滚闪避（含无敌帧）'],
      ['Q','锁定视角（自动面向对手）'],
      ['P · M','暂停 · 静音'],
    ],
    howFoot:'所有动作都会消耗耐力，耐力耗尽会触发破防硬直；兵器挥砍仅对实际触碰部位生效。<br>留意敌方重击起手的红转金星芒与升调提示音：在命中前 0.20 秒窗口内按下空格即可弹反并触发处决反击。<br>三座竞技场机制各异：灰烬庭院火盆灼烧逼角、星陨回廊圣柱卡位弹刀、龙焰熔炉裂隙间歇喷发岩浆。<br>比武大会战间可在营地修甲、磨刀（+15% 伤害）或 3 选 1 获取骑士赐福；训练场按 1–6（或手柄十字键）切钻研，G 开关弹反时间轴，Tab 自由释放鼠标。',
  },
};

const KNIGHTS={
  caldwin:{zh:{name:'卡德温爵士',title:'苍穹骑士',blurb:'稳健扎实的剑盾骑士。三段连斩衔接流畅，盾防可靠，攻守兼备。',fall:'苍穹战旗已然降下',win:'苍穹战旗屹立不倒'}},
  varkos:{zh:{name:'瓦尔科斯',title:'灰烬之王',blurb:'体魄宽厚而沉稳。重劈威力惊人且极难破防。',fall:'灰烬之王轰然倒地',win:'王冠依旧冰冷耀眼'}},
  ysolde:{zh:{name:'伊索尔德',title:'荆棘刺客',blurb:'出剑迅捷、闪避低耗、处决致命，重击可从极远距离突刺，但身板较脆。',fall:'荆棘已被斩断',win:'她的剑快过你的盾牌'}},
  brann:{zh:{name:'布兰',title:'碎钟重锤手',blurb:'体型庞大、出招沉重。重锤每一击都剧烈削减敌方护盾耐力并可穿盾渗血。',fall:'碎钟者归于沉寂',win:'丧钟为你而鸣'}},
  oriel:{zh:{name:'奥丽尔女爵',title:'誓日圣盾',blurb:'不知疲倦的盾卫。单次斩击较轻，但盾防极坚且处决反击伤害全场最高。',fall:'圣日已然西沉',win:'黎明照亮你的败局'}},
  corvin:{zh:{name:'科尔文',title:'绞架渡鸦',blurb:'放弃盾牌双手持矛。超长突刺将敌人拒于剑距之外，被近身贴脸则较脆弱。',fall:'渡鸦折翼坠地',win:'群鸦将分食败者'}},
  sigrun:{zh:{name:'西格伦',title:'红獠牙',blurb:'极致的进攻狂战士。战斧对肉体杀伤极深，但攻击距离短、耗耐高且防御薄弱。',fall:'红獠牙已被折断',win:'斧刃之下再无生还'}},
};

const MOVES={
  Crownsplitter:{zh:{name:'碎冠重劈',tip:'蓄力极慢但极为致命，两记即可劈碎盾牌防御'}},
  'The Long Thorn':{zh:{name:'长荆突刺',tip:'先礼敬后超远距突刺，需侧闪躲避剑锋'}},
  Daybreak:{zh:{name:'破晓盾击',tip:'以盾猛撞击退敌人并大幅清空其防御耐力'}},
  'Boar\u2019s Sweep':{zh:{name:'野猪横扫',tip:'宽幅平扫战斧，覆盖身前大范围扇区'}},
};

const ARENAS_I18N={
  courtyard:{zh:{name:'灰烬庭院',tag:'古老试炼场',mechanic:'内场灼烧火盆',description:'火光照耀的石砌校场，内圈四座战火盆会灼烧并击退被逼入其中的骑士。'}},
  starfall:{zh:{name:'星陨回廊',tag:'坠星圣殿',mechanic:'星界圣柱卡位',description:'云海之上的残破圣所。四根星界石柱可卡位躲避突刺，但横扫过近会被弹刀。'}},
  wyrmfire:{zh:{name:'龙焰熔炉',tag:'眠龙之下',mechanic:'间歇岩浆地裂',description:'深渊熔岩上的巨龙锻炉。地表符文裂隙会在剧烈震颤后周期性喷发龙焰。'}},
};

const BOONS_I18N={
  keen_eye:{zh:{name:'鹰隼之眼',tag:'敏锐反射',desc:'弹反窗口扩大 +45%（0.29s），成功弹反额外恢复 10 点耐力。'}},
  blood_tithe:{zh:{name:'血税誓约',tag:'猩红奉献',desc:'击破敌方防御恢复 12 生命；处决反击吸取造成伤害的 30% 生命。'}},
  second_wind:{zh:{name:'回气之风',tag:'吐纳调息',desc:'耐力恢复速度 +32%，行动后回耐延迟缩短 25%。'}},
  iron_bulwark:{zh:{name:'铁壁壁垒',tag:'坚不可摧',desc:'格挡耐力消耗降低 28%，且完全免疫穿盾磨血伤害。'}},
  executioner:{zh:{name:'行刑者之刃',tag:'无情处决',desc:'处决反击伤害 +30%，重击对敌盾耐力削减 +25%。'}},
  fleet_spurs:{zh:{name:'疾风马刺',tag:'灵动步法',desc:'闪避耐力消耗降低 35%，移动速度提升 10%。'}},
  ember_temper:{zh:{name:'熔炉淬火',tag:'龙焰精钢',desc:'重击伤害 +18% 并附带 +4 穿盾伤害；受到的火焰与岩浆伤害减半。'}},
  stalwart_vow:{zh:{name:'刚毅誓言',tag:'百炼重甲',desc:'最大生命值 +22，重击起手霸体提前 25% 生效。'}},
};

const AFFIX_I18N={
  ironwall:{en:{name:'Ironwall',desc:'Guard cost -30%, +14 HP'},zh:{name:'铁壁',desc:'格挡耗耐 -30%，生命 +14'}},
  tempest:{en:{name:'Tempest',desc:'Attack speed +10%, speed +8%, regen +20%'},zh:{name:'狂风',desc:'攻速 +10%，移速 +8%，回耐 +20%'}},
  emberblade:{en:{name:'Emberblade',desc:'Heavy DMG +18%, +4 shield chip, fire resist 50%'},zh:{name:'炽刃',desc:'重击 +18%，+4 穿盾伤，火抗 50%'}},
  juggernaut:{en:{name:'Relentless',desc:'+18 HP, earlier poise, +25% guard crush'},zh:{name:'霸岳',desc:'生命 +18，霸体提前，破盾 +25%'}},
};

const CAMP_I18N={
  repair:{en:{name:'Mend Armor',tag:'Rest & Rebind',desc:'Restore Armor Integrity to 100% and gain +8 Max HP.'},zh:{name:'修补护甲',tag:'营地整备',desc:'将护甲完好度恢复至 100%，并永久获得 +8 最大生命。'}},
  whetstone:{en:{name:'Hone Blade',tag:'Whetstone',desc:'Next bout weapon damage +15%, plus +12% Armor repair.'},zh:{name:'磨砺兵刃',tag:'砥石开锋',desc:'下场战斗全攻击伤害 +15%，并顺带修补 12% 护甲。'}},
  blessing:{en:{name:'Claim Blessing',tag:'Choose 1 of 3',desc:'Select one of the three Knight’s Blessings below.'},zh:{name:'祈求赐福',tag:'3 选 1 增益',desc:'从下方三张骑士赐福中选择一张永久生效。'}},
};

export function t(key,vars=null){
  let s=STR[lang]?.[key]??STR.en[key]??key;
  if(vars&&typeof s==='string')for(const [k,v] of Object.entries(vars))s=s.replaceAll('{'+k+'}',String(v));
  return s;
}
export const strBlock=key=>STR[lang]?.[key]??STR.en[key];
export function knightText(c){
  const z=lang==='zh'?KNIGHTS[c.id]?.zh:null;
  return z?{...c,...z}:{...c};
}
export function arenaText(a){
  const z=lang==='zh'?ARENAS_I18N[a.id]?.zh:null;
  return z?{...a,...z}:{...a};
}
export function boonText(b){
  const z=lang==='zh'?BOONS_I18N[b.id]?.zh:null;
  return z?{...b,...z}:{...b};
}
export function affixText(a){
  const loc=AFFIX_I18N[a.id]?.[lang]||AFFIX_I18N[a.id]?.en;
  return loc?{...a,...loc}:a;
}
export function moveText(m){
  const z=lang==='zh'?MOVES[m.name]?.zh:null;
  return z?{...m,...z}:m;
}
export function campText(id){return CAMP_I18N[id]?.[lang]||CAMP_I18N[id]?.en;}
export function trCallout(txt){return STR[lang]?.callouts?.[txt]||txt;}
export function trWeapon(name){return STR[lang]?.weapons?.[name]||name;}
