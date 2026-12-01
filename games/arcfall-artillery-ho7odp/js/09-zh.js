/* Arcfall · Chinese interface. Loaded in order by index.html; the files share one global scope (see CLAUDE.md). */
'use strict';
/* ---------- chinese ---------- */
/* PF.lang 'zh' shows the game in Chinese. Every piece of text goes through L(): the DOM through a MutationObserver
   (the English stays in node.__en so switching back works), the battlefield through wrapped fillText/strokeText.
   Keys have numbers replaced by '#'; parts joined by ' · ' are translated one by one; RX handles sentences built
   from parts. Fighter names stay in English. */
const ZH={
/* header, home, menus */
'Home':'主页','How to play':'玩法','Sound on':'音效开','Sound off':'音效关','Music on':'音乐开','Music off':'音乐关','Effects auto':'画质自动','Effects high':'画质高','Effects low':'画质低','Full screen':'全屏','Menu':'菜单',
'Turn-based artillery on a crumbling sky island. Read the wind, set your angle, and knock the other fighter out or drop it through the floor.':'在摇摇欲坠的空岛上打回合制炮战。看风向、调角度，把对手打倒或者让它从地面掉下去。',
'Tutorial':'教学','A guided first match: aim, power, wind, moving and supers in about two minutes.':'跟着引导打第一局：瞄准、力度、风、移动和大招，大约两分钟。',
'Online':'联机','Quick join a public room, or play friends with a room code or link. Up to three a side, with computer players to fill seats.':'快速加入公共房间，或用房间码、链接和朋友一起玩。每边最多三人，空位可由电脑补上。',
'Quick match':'快速对战','Pick fighters, map and rules. Play the computer or a friend on this screen.':'选角色、地图和规则，和电脑或身边的朋友对战。',
'Campaign':'战役','Two chapters of tougher opponents, each ending in a boss fight.':'两个章节、对手越来越强的关卡，结尾各有一场 Boss 战。',
'Challenges':'挑战','Short puzzles with a turn limit and one way to win.':'限定回合、只有一种解法的小谜题。',
'Daily & profile':'每日与资料','Daily bonus and missions, your stats, and achievements that pay coins.':'每日奖励和任务、你的数据，以及能领金币的成就。',
'Wardrobe':'衣橱','Spend coins on colours and hats for your fighters.':'花金币给角色买颜色和帽子。',
'Progress is saved in this browser only, so it can reset if you clear site data or switch device.':'进度只保存在这个浏览器里，清除网站数据或换设备后会丢失。',
'coins':'金币','# coins':'# 金币','Campaign #/# · Challenges #/#':'战役 #/# · 挑战 #/#',
'QUICK MATCH':'快速对战','← Home':'← 主页','Mode':'模式','vs Computer':'对战电脑','# Players':'# 人对战','# Players':'# 人对战','Rules':'规则','Classic':'经典','King of the Hill':'山丘之王','Boss Raid':'Boss 讨伐','Brawl':'大乱斗',
'Teams':'队伍','# v #':'# v #','Match':'赛制','Single round':'单局','Best of #':'# 局制','Difficulty':'难度','Easy':'简单','Normal':'普通','Hard':'困难','Map':'地图','Setting':'场景','Random':'随机','Weather':'天气','Weather on':'有天气','Calm':'无天气',
'You':'你','Computer':'电脑','Player #':'玩家 #','CPU #':'电脑 #','Ally':'队友','Rivals':'对手们','Titan':'泰坦','Heroes':'英雄队','Target':'靶子','Decoy':'诱饵',
'START MATCH':'开始对战','pick two':'选两个','You (allies are random)':'你（队友随机）','(rivals are random)':'（对手随机）',
'Knock out every enemy fighter.':'打倒所有敌方角色。','Score a point each time one of your fighters ends its turn on the hill. First to # wins, or knock everyone out.':'你的角色在山顶区域结束回合就得 1 分。先到 # 分获胜，或者打倒所有人。',
'You and two computer allies against one giant Titan, picked on the right. It fires twice and enrages every third turn.':'你和两个电脑队友对抗右边选的巨型泰坦。它每回合开两炮，每三回合暴怒一次。',
'Every fighter for itself: you against three random computer fighters.':'各自为战：你对抗三个随机电脑角色。',
'Each setting has its own ground rule. Random picks one every round.':'每个场景都有自己的地面规则。随机会在每局挑一个。',
/* settings and maps */
'Sunny Meadow':'阳光草地','Frostfall':'霜降雪原','Sunscorch Dunes':'烈日沙丘','Cinder Reach':'余烬熔岩','Neon City':'霓虹城市','Coral Deep':'珊瑚深海','Candy Hills':'糖果山','Lunar Base':'月球基地',
'Rolling Hills':'起伏丘陵','Twin Isles':'双子岛','High Peak':'高峰','Shattered':'碎裂之地','The Bridge':'大桥','The Canyon':'峡谷','Floating Isles':'漂浮岛屿','Two Tiers':'双层台地','The Tower':'高塔',
'Standard ground, no special rule.':'普通地面，没有特殊规则。','Icy ground: fighters slide after moving or being hit.':'冰面：角色移动或被击中后会滑行。','Soft sand: craters are #% bigger.':'软沙：弹坑大 #%。',
'Craters stay on fire for a few turns and burn fighters that start a turn in them.':'弹坑会燃烧几回合，在火里开始回合的角色会被烧伤。',
'Charged air: every fighter starts the round with one super step.':'带电空气：每个角色开局自带一格大招。','Deep water: shots slow down as they fly, and the tide rises from turn #.':'深水：炮弹飞行中会减速，第 # 回合开始涨潮。',
'Soft cake: craters are #% bigger.':'松软蛋糕：弹坑大 #%。','Low gravity: shots fly higher and further, and fighters float.':'低重力：炮弹飞得更高更远，角色也会飘。',
/* HUD */
'Shots':'射击','Shot #':'射击 #','Super':'大招','ready':'就绪','Items':'道具','Angle':'角度','ANGLE':'角度','Power':'力度','POWER':'力度','Move':'移动','Fuel':'燃料','HOLD TO FIRE':'按住开火','Move left':'向左移动','Move right':'向右移动','Raise angle':'抬高角度','Lower angle':'降低角度',
'Dual':'双发','Teleport':'传送','Repair':'修理','Shield':'护盾','Bridge':'木桥','Wind vane':'风向标','Overdrive':'超载','Beacon':'信标','Wind lock':'风向锁',
'Fire the selected shot twice. Adds delay.':'把选中的射击发射两次，会增加延迟。','Your next shot moves you to where it lands.':'下一发炮弹落在哪，你就传送到哪。','Restore # health. Uses your turn.':'恢复 # 点生命，消耗你的回合。',
'Absorbs #% of incoming damage until it has soaked #. Uses your turn.':'吸收 #% 的伤害，直到累计吸收 #，消耗你的回合。','Your next shot builds a plank bridge where it lands.':'下一发炮弹在落点搭一座木桥。',
'Drops a fake copy of your fighter in front of you. Does not use your turn.':'在你面前放一个假的分身，不消耗回合。','Re-rolls the wind. Does not use your turn.':'重新随机风向，不消耗回合。',
'Your next shot deals #% more damage.':'下一发伤害提高 #%。','Your next shot plants a beacon; you warp to it when your next turn starts.':'下一发种下信标，下回合开始时你会瞬移过去。','Keeps the wind as it is for the next three turns. Does not use your turn.':'接下来三回合风向不变，不消耗回合。',
'Winning':'获胜条件','Knock out every enemy fighter, or dig the ground out from under them so they fall. In a best-of match you spend gold between rounds.':'打倒所有敌方角色，或者把它们脚下的地面炸掉让它们掉下去。多局赛制中，每局之间可以花金币。',
'Bridge: builds a plank bridge where this shot lands. No damage.':'木桥：在这发炮弹的落点搭木桥，没有伤害。','Teleport: you move to where this shot lands. No damage.':'传送：你会移动到这发炮弹的落点，没有伤害。',
'Fired twice.':'发射两次。','# HP':'# 生命','# HP.':'# 生命。',
'WIND':'风','WIND #':'风 #','NEXT UP':'接下来','NOW':'现在','YOUR TURN':'你的回合','TIME':'超时','Slide to fine-tune the angle':'滑动微调角度',
/* battlefield words */
'DIRECT HIT!':'正中目标！','K.O.!':'击倒！','FELL!':'坠落！','SHOVED':'击退','PULLED':'拉近','DRAINED':'吸取','ZAPPED':'电击','SLOWED':'减速','SOAKED':'浸湿','ROOTED':'缠绕','HOOKED!':'钩住！','SPIKED!':'扎到！','BURNED!':'烧伤！','POOF':'噗',
'SHIELD UP':'护盾展开','SHIELD -#':'护盾 -#','VANISHED':'隐身','SWAPPED!':'交换！','BOING!':'嘣！','WHOOSH!':'呼！','BOOSTED! +#%':'加速！+#%','IGNITED! +#%':'点燃！+#%','FIRE TORNADO!':'火焰龙卷风！','FROZEN OUT!':'冻住了！',
'SUPER READY':'大招就绪','+# HP':'+# 生命','+# DUAL':'+# 双发','+# TELEPORT':'+# 传送','+# SHIELD':'+# 护盾','+# BRIDGE':'+# 木桥','+# DECOY':'+# 诱饵','+# WIND VANE':'+# 风向标','+# OVERDRIVE':'+# 超载','+# BEACON':'+# 信标','+# WIND LOCK':'+# 风向锁',
'WIND LOCKED':'风向锁定','LOCKED #':'锁定 #','SUBMERGED':'淹没','ENRAGED':'暴怒','CPU':'电脑','AWAY':'离开','HILL':'山顶','ECHO ×#':'回声 ×#','Sudden death!':'突然死亡！','Wind shift!':'风向突变！',
'Tornado!':'龙卷风！','Fire tornado!':'火焰龙卷风！','Rain: slippery ground':'下雨：地面湿滑','Lightning storm!':'雷暴！','Fog rolls in':'起雾了','Meteor shower!':'流星雨！',
'Earthquake!':'地震！','Low gravity!':'低重力！','Aurora: supers charge twice as fast':'极光：大招充能翻倍','Blizzard: snow piles up':'暴雪：积雪越来越厚','Eclipse: darkness falls':'日食：黑暗降临',
'TAP TO DIVE':'点击俯冲','TAP TO DROP (#)':'点击投弹（#）','Tutorial':'教学',
/* elements and tags (super cut-ins) */
'FIRE':'火','WIND':'风','EARTH':'土','THUNDER':'雷','ICE':'冰','FORCE':'力','VOID':'虚空','NATURE':'自然','WATER':'水','STAR':'星','WARP':'传送','TIDE':'潮','LIGHT':'光','MAGNET':'磁','SOUND':'音',
'WALL + HEAL':'墙 + 治疗','VANISH':'隐身','HEALS ALLIES':'治疗队友','SLOWS':'减速','DRAINS':'吸血','KNOCKBACK':'击退','PULLS':'拉近','BURNS':'燃烧','SWAP':'交换','BUILDS':'建造','TRAPS':'陷阱','DIVE':'俯冲','BOMBS':'投弹','RAIN':'弹雨',
'GRAPPLE':'钩拉','REELS IN':'收线','GROWS TREES':'种树','REFRACTS':'折射','FORCE FIELD':'力场','MAGNETISES':'磁吸','ECHOES':'回声','CHAIN BOLT':'连锁闪电','SPLITS':'分裂','SPREAD':'扇射','BOUNCES':'弹跳','DRILLS':'钻地','ROLLS':'滚动','AIR BONUS':'滞空加成',
/* fighter descriptions */
'Armoured turtle-fox. Thick shell, heavy acorns.':'披甲龟狐。外壳厚，橡果重。','Gliding squirrel. Fast, and wind bends its shots twice as much.':'滑翔松鼠。速度快，风对它炮弹的影响是两倍。',
'Mole with steel claws. Eats the ground out from under you.':'钢爪鼹鼠。专门挖空你脚下的地面。','Calls lightning down where its shot lands.':'在炮弹落点召唤闪电。',
'Ice penguin. Chilled fighters wait longer for their turn.':'冰企鹅。被冻住的角色要等更久才轮到。','Frog whose shots bounce off the ground before they blow.':'青蛙，炮弹会在地上弹跳后才爆炸。',
'Octopus with a gravity orb. Throws fighters around, ideally off the edge.':'拿重力球的章鱼。把角色甩来甩去，最好甩下悬崖。','Sprout that drains health from what it hits and can patch up friends.':'嫩芽，能吸取命中目标的生命，也能治疗队友。',
'Fire salamander. Leaves the ground burning.':'火蝾螈。让地面燃烧。','Otter with a water cannon. Shoves fighters and puts out fires.':'背水炮的水獭。能击退角色、扑灭火焰。',
'Porcupine. Fans of spines up close, traps on the ground.':'豪猪。近身扇形射刺，地上布陷阱。','Beaver with a sling. Builds ground instead of removing it.':'拿弹弓的河狸。会造地形而不是炸掉。',
'Chameleon trickster. Swaps places and disappears.':'变色龙捣蛋鬼。会交换位置、会隐身。','Owl that drops star seeds. Rewards timing and high lobs.':'投掷星星种子的猫头鹰。讲究时机和高抛。',
'Walrus deckhand with a chain anchor. Drags fighters around the map.':'带铁锚的海象水手。能把角色拖来拖去。','Hedgehog gardener. Grows trees for cover, and the trees burst later.':'刺猬园丁。种树当掩体，树过一会儿会炸开。',
'Crystal fox. Its light beams ignore most of the wind and split off the ground.':'水晶狐。光束几乎不受风影响，碰到地面会分裂。','Robot magpie. Its magnetic fields push enemy shots away.':'机器喜鹊。磁场会推开敌人的炮弹。','Bat DJ. Its blasts ring out again a turn later.':'DJ 蝙蝠。爆炸会在一回合后再响一次。',
'Health':'生命','Speed':'速度','Firepower':'火力',
/* shot names */
'Slug':'重弹','Twin':'双子弹','Breaker':'破坏者','Dart':'飞镖','Scatter':'散射','Tempest':'暴风','Auger':'钻头','Tunneler':'掘进弹','Sinkhole':'天坑','Spark':'火花','Skybolt':'天雷','Storm':'风暴',
'Icicle':'冰锥','Chill':'冰冻','Whiteout':'白茫茫','Skip':'弹跳弹','Hopscotch':'跳房子','Pinball':'弹珠台','Shove':'推击','Drag':'拖拽','Singularity':'奇点','Siphon':'虹吸','Patch':'修补','Feast':'盛宴',
'Flare':'焰弹','Wildfire':'野火','Inferno':'炼狱','Splash':'水花','Roller':'浪卷','Flood':'洪水','Volley':'齐射','Caltrops':'铁蒺藜','Needle storm':'针雨','Mud ball':'泥球','Dam':'水坝','Fortress':'堡垒',
'Flick':'弹指','Swap':'换位','Vanish':'隐身','Starfall':'星落','Dive':'俯冲','Constellation':'星座','Grapple':'钩拉','Undertow':'暗流','Seed':'种子','Sapling':'树苗','Overgrowth':'疯长',
'Ray':'光线','Refract':'折射','Spectrum':'光谱','Bolt':'磁弹','Repulsor':'斥力场','Attractor':'吸引器','Ping':'声波','Reverb':'混响','Resonance':'共鸣',
/* shot descriptions */
'One heavy acorn. Reliable damage.':'一颗沉重的橡果，伤害稳定。','Two acorns, the second lands a little short.':'两颗橡果，第二颗落点稍近。','Super. A huge blast and a huge crater.':'大招。巨大的爆炸和巨大的弹坑。',
'Light, sharp, and carried hard by the wind.':'轻而锋利，受风影响很大。','Splits into three at the top of its arc.':'飞到最高点时分成三发。','Super. Splits into five at the top of its arc.':'大招。飞到最高点时分成五发。',
'Modest damage, very wide crater.':'伤害一般，弹坑很宽。','Drills through the ground, then explodes.':'钻进地里，然后爆炸。','Super. Removes a massive chunk of terrain.':'大招。炸掉一大块地形。',
'A plain charged round.':'普通的带电炮弹。','Small hit, then lightning strikes straight down.':'小伤害，随后闪电垂直劈下。','Super. Three lightning strikes side by side.':'大招。三道并排的闪电。',
'A sharp shard. Solid damage.':'锋利的冰片，伤害稳定。','Light damage, but adds # delay to anything it hits.':'伤害低，但命中目标会增加 # 延迟。','Super. Splits into three shards that each add # delay.':'大招。分成三片冰，每片增加 # 延迟。',
'Bounces once, then explodes on the next hit.':'弹一次，下次落地时爆炸。','Bounces three times with a small blast at every landing.':'弹三次，每次落地都有小爆炸。','Super. Five heavy blasts, one at every landing.':'大招。五次重爆，每次落地一次。',
'Blast that throws nearby fighters away from it.':'把附近角色炸飞的爆炸。','Implosion that yanks nearby fighters toward it.':'把附近角色拉过来的内爆。','Super. A huge pull with a deep crater at the centre.':'大招。超强吸力，中间炸出深坑。',
'Heals you for #% of the damage it deals.':'按造成伤害的 #% 为你回血。','Heals your own fighters in the blast by #. Barely scratches enemies.':'为爆炸范围内的己方角色回复 #，几乎不伤敌人。','Super. A big hit that returns #% of its damage as health.':'大招。高伤害，并把 #% 伤害转为生命。',
'Solid hit that leaves the crater on fire.':'伤害稳定，弹坑会燃烧。','Light hit, but fire spreads along the ground both ways.':'伤害低，但火会沿地面向两边蔓延。','Super. Huge blast, wide fire, and it sets any tornado alight.':'大招。巨大爆炸、大片火焰，还能点燃龙卷风。',
'Pushes nearby fighters back and douses fire.':'击退附近角色并扑灭火焰。','A wave that rolls along the ground until it hits something.':'沿地面滚动的水浪，碰到东西才停。','Super. A big wave that soaks fighters, adding # delay.':'大招。大浪浸湿角色，增加 # 延迟。',
'Five spines in a fan. Strong up close.':'五根刺扇形射出，近距离很强。','Scatters four spines that hurt enemies who walk over them.':'撒下四根刺，敌人踩到会受伤。','Super. Nine spines rain down over a wide strip.':'大招。九根刺落在一大片区域。',
'A plain, solid hit.':'普通而扎实的一击。','Builds a mound of earth where it lands.':'在落点堆起一座土丘。','Super. Raises a wall in front of you and heals #. Any power will do.':'大招。在你面前立起一堵墙并回复 #。力度随意。',
'Fast and flat, barely moved by wind.':'又快又平，几乎不受风影响。','Trades places with the fighter it hits.':'和被击中的角色交换位置。','Super. You turn invisible until you next fire or get hit. Any power will do.':'大招。隐身，直到你下次开火或被击中。力度随意。',
'Hits harder the longer it flies, up to +#%.':'飞得越久伤害越高，最多 +#%。','Press fire again in flight to drop it straight down.':'飞行中再按开火，让它垂直落下。','Super. Press fire up to three times in flight to drop a star each time.':'大招。飞行中最多按三次开火，每次落下一颗星。',
'A heavy anchor. Solid damage.':'沉重的铁锚，伤害稳定。','Hooks the nearest fighter and drags them about # towards you. On bare ground it hauls you there instead.':'钩住最近的角色，把它往你这边拖大约 #。打在空地上则把你自己拉过去。','Super. A crushing blow that reels in every enemy around it.':'大招。沉重一击，并把周围所有敌人都拉过来。',
'A hard seed. Solid damage.':'坚硬的种子，伤害稳定。','Grows a tree where it lands: cover that bursts for # after four turns.':'在落点长出一棵树：可当掩体，四回合后炸开造成 #。','Super. A big hit that roots enemies (+# delay) and leaves two trees.':'大招。高伤害，缠住敌人（+# 延迟），并留下两棵树。',
'A light beam on a low, floaty arc that the wind barely moves.':'弹道低平飘逸的光束，几乎不受风影响。','Hits the ground, then splits into two beams that bounce up and blast again.':'打到地面后分成两道光束弹起再爆炸。','Super. Three beams in a tight fan, barely moved by wind.':'大招。三道紧密扇形光束，几乎不受风影响。',
'A charged bolt. Solid damage.':'带磁的弹头，伤害稳定。','Light damage, and a magnetic field that pushes enemy shots away for three turns.':'伤害低，留下持续三回合、推开敌方炮弹的磁场。','Super. Drags fighters, crates and barrels to where it lands, then crushes them.':'大招。把角色、箱子和油桶吸到落点，然后一起压碎。',
'A sharp sound wave. Solid damage.':'尖锐的声波，伤害稳定。','Explodes, then blasts the same spot again for # when the next turn starts.':'爆炸后，下回合开始时在同一位置再炸一次，造成 #。','Super. A big blast that echoes again on each of the next two turns.':'大招。大爆炸，接下来两回合各回响一次。',
/* shot stats */
'# +traps':'# + 陷阱','# up to +#%':'# 最多 +#%','mound':'土丘','tree':'种树','wall, heal #':'墙，回复 #','invisible':'隐身','swap #':'交换 #','+# heal':'+# 治疗',
/* shop */
'Plating':'装甲','Hot Loads':'强装药','Fuel Tank':'油箱','Capacitor':'电容器',
'+#% health for the rest of the match':'本场比赛生命 +#%','+#% damage for the rest of the match':'本场比赛伤害 +#%','+#% movement for the rest of the match':'本场比赛移动 +#%','Super starts one step charged, for the rest of the match':'本场比赛大招开局自带一格',
'One extra Dual next round':'下一局多一个双发','One extra Teleport next round':'下一局多一个传送','One extra Repair next round':'下一局多一个修理','One extra Shield next round':'下一局多一个护盾',
'A shot that builds a plank bridge where it lands':'在落点搭木桥的一发炮弹','A fake copy of your fighter that draws fire':'吸引火力的假分身','Re-roll the wind once, without using your turn':'重新随机一次风向，不消耗回合',
'One extra Overdrive next round: a shot with +#% damage':'下一局多一个超载：一发伤害 +#%','One extra Beacon next round: shoot it, and warp there when your next turn starts':'下一局多一个信标：打出去，下回合开始时瞬移过去','One extra Wind lock next round: the wind stays as it is for three turns':'下一局多一个风向锁：三回合内风向不变',
'NEXT ROUND':'下一局','WAITING FOR OTHERS…':'等待其他人…','gold':'金币','max':'已满','Ready for the next round.':'准备好下一局了。','Shopping…':'正在购物…','Saved its gold this round.':'这局没花钱。',
/* results */
'VICTORY':'胜利','DEFEAT':'失败','DRAW':'平局','MATCH WON':'赢得比赛','MATCH LOST':'输掉比赛','STAGE CLEARED':'关卡通过','STAGE FAILED':'关卡失败','CHALLENGE CLEARED':'挑战成功','CHALLENGE FAILED':'挑战失败','TUTORIAL COMPLETE':'教学完成',
'PLAY AGAIN':'再来一局','NEXT STAGE':'下一关','Damage dealt':'造成伤害','Best hit':'最高一击','Accuracy':'命中率','Knockouts':'击倒数','Round over':'本局结束','Match over':'比赛结束',
'You are the last fighter standing.':'你是最后站着的角色。','Your party brought down the Titan.':'你的队伍打倒了泰坦。','The Titan crushed your party.':'泰坦击溃了你的队伍。','You held the hill.':'你守住了山顶。','The computer held the hill.':'电脑守住了山顶。',
'Both sides went down together.':'双方同归于尽。','Your team won the round.':'你的队伍赢了这局。','The other team won the round.':'对方队伍赢了这局。',
'You know the basics: angle, power, wind, moving, turn order and supers.':'你已经掌握基础：角度、力度、风、移动、出手顺序和大招。',
'The computer outlasted you. Watch the wind dial and use the white marker on the power bar to adjust from your last shot.':'电脑撑得比你久。留意风向表，并参考力度条上的白色标记来调整上一发。',
'Your team knocked out both computer fighters.':'你的队伍打倒了两个电脑角色。','Head back to the room to play again, with the same fighter or a new one.':'回到房间可以再来一局，用原来的角色或换一个。',
'You watched this one. You can join the next match from the room.':'这局你在观战，可以在房间里加入下一场。',
/* campaign, challenges */
'CAMPAIGN':'战役','CHALLENGES':'挑战','Pick your fighter, then take the stages in order. Each first clear pays coins.':'选好角色，按顺序挑战关卡。每关首次通过都有金币。','cleared':'已通过','locked':'未解锁','BOSS':'BOSS','CHAPTER #':'第 # 章',
'First Steps':'初次登场','Frozen Lake':'冰封湖','The Gap':'深渊缺口','Thunder Peak':'雷霆峰','Dune Diggers':'沙丘挖掘者','Broken Sky':'破碎天空','Cinder Bridge':'余烬之桥','The Abyss King':'深渊之王',
'Neon Nights':'霓虹之夜','Coral Tide':'珊瑚潮','Sugar Quake':'糖霜地震','Hill of Lights':'光之山丘','Floating Grid':'漂浮网格','The Lunar Titan':'月球泰坦',
'The target never shoots back. You have a fixed fighter and a turn limit.':'靶子不会还手。角色固定，回合有限。',
'One Shot':'一发入魂','The target has # health. You get one turn.':'靶子有 # 生命，你只有一回合。','Mind the Gap':'小心缺口','Throw the target off its island within # turns. Damage alone will not do it.':'在 # 回合内把靶子扔下它的小岛。光靠伤害不行。',
'Ride the Storm':'乘风破浪','Use the tornado boost to remove # health in # turns.':'借龙卷风加成，在 # 回合内打掉 # 生命。','Undermine':'釜底抽薪','The target stands on the bridge. Drop it within # turns.':'靶子站在桥上。在 # 回合内让它掉下去。',
'Gale Force':'狂风','Wind #, two turns, # health to remove.':'风力 #，两回合，要打掉 # 生命。','Overboard':'落水','Drag the target off its island with Grapple within # turns.':'在 # 回合内用钩拉把靶子拖下小岛。',
'Double Tap':'连击','Remove # health in # turns. Reverb hits once now and once when the next turn starts.':'在 # 回合内打掉 # 生命。混响现在炸一次，下回合开始时再炸一次。','Light Show':'灯光秀','Your super is ready. Remove # health in # turns.':'你的大招已就绪。在 # 回合内打掉 # 生命。',
/* profile, missions, achievements */
'DAILY & PROFILE':'每日与资料','Today':'今天','Daily bonus · day # in a row':'每日奖励 · 连续第 # 天','CLAIM +#':'领取 +#','done':'已完成','Missions change at midnight. Every finished match counts: quick match, campaign, challenges and online.':'任务每天午夜更新。每场打完的比赛都算：快速对战、战役、挑战和联机。',
'Come back tomorrow for more; the bonus grows each day in a row, up to #.':'明天再来领吧；连续登录奖励每天递增，最多 #。','Your stats':'你的数据','Matches':'比赛','Wins':'胜场','Losses':'败场','# wins · # losses':'# 胜 · # 负','not played':'没玩过','#/# won':'#/# 胜',
'Achievements':'成就','Play # matches':'打 # 场比赛','Win # matches':'赢 # 场比赛','Deal # damage':'造成 # 伤害','Knock out # fighters':'打倒 # 个角色','Finish an online match':'打完一场联机比赛','Win a match on Hard':'在困难难度赢一场','Land a hit of # or more':'打出一次 # 以上的伤害',
'Win a Boss Raid':'赢一场 Boss 讨伐','Win a King of the Hill match':'赢一场山丘之王','Win a Brawl':'赢一场大乱斗','Win with Anchor, Seedling, Prism, Magnet or Echo':'用 Anchor、Seedling、Prism、Magnet 或 Echo 赢一场',
'First win':'首胜','Win any match.':'赢任意一场比赛。','Ten up':'十连胜利','Win # matches.':'赢 # 场比赛。','Veteran':'老兵','Hard as nails':'铁骨铮铮','Win a quick match on Hard.':'在困难难度赢一场快速对战。',
'Campaign cleared':'战役通关','Finish both chapters of the campaign.':'通关战役的两个章节。','Puzzle master':'解谜大师','Clear every challenge.':'通过所有挑战。','Out in the world':'走向世界','Win an online match.':'赢一场联机比赛。',
'Full roster':'全员出击','Win a match with every fighter.':'用每个角色都赢一场。','Heavy hitter':'重拳出击','Deal # or more with one shot.':'一发打出 # 以上伤害。','Demolition':'拆迁队','Deal # damage in one match.':'一场比赛造成 # 伤害。',
'Clean sweep':'横扫','Knock out # fighters in one match.':'一场比赛打倒 # 个角色。','Hat collector':'帽子收藏家','Own # hats.':'拥有 # 顶帽子。','Regular':'常客','Play on # days in a row.':'连续 # 天来玩。',
'Titan slayer':'屠泰坦者','Win a Boss Raid.':'赢一场 Boss 讨伐。','King of the hill':'山丘之王','Win a King of the Hill match.':'赢一场山丘之王。','Last one standing':'最后的幸存者','Win a Brawl.':'赢一场大乱斗。',
'New blood':'新鲜血液','Win a match with each of Anchor, Seedling, Prism, Magnet and Echo.':'分别用 Anchor、Seedling、Prism、Magnet 和 Echo 各赢一场。','Chapter two':'第二章','Clear the Abyss King and open chapter #.':'打败深渊之王，开启第 # 章。',
/* wardrobe */
'WARDROBE':'衣橱','Colour':'颜色','Hat':'帽子','wearing':'穿戴中','Classic':'经典','Meadow':'草地','Lagoon':'泻湖','Berry':'莓果','No hat':'不戴帽子','Party hat':'派对帽','Flower':'花朵','Propeller cap':'螺旋桨帽','Top hat':'礼帽','Halo':'光环','Crown':'王冠',
'Colours belong to one fighter. Hats can be worn by any of them. They show on fighters you control.':'颜色只属于一个角色，帽子所有角色都能戴。它们会显示在你控制的角色身上。',
/* online */
'ONLINE':'联机','QUICK JOIN':'快速加入','CREATE ROOM':'创建房间','JOIN':'加入','Room code':'房间码','CODE':'房间码','Your name':'你的名字','Your fighter':'你的角色','Copy code':'复制房间码','Copy invite link':'复制邀请链接','Share':'分享',
'READY':'准备','NOT READY':'取消准备','Switch team':'换队','Switch to Blue team':'换到蓝队','Switch to Orange team':'换到橙队','Orange team · #/#':'橙队 · #/#','Blue team · #/#':'蓝队 · #/#','Nobody yet':'还没有人','+ Computer player':'+ 电脑玩家','(host)':'（房主）','you':'你','away':'离开',
'Quick join puts you in a public room with whoever else is looking. To play friends, create a room and share the code or invite link.':'快速加入会把你放进有其他人在找对手的公共房间。想和朋友玩，就创建房间并分享房间码或邀请链接。',
'Waiting for players to join…':'等待玩家加入…','Both teams need at least one player.':'两队都至少需要一名玩家。','Everyone is ready.':'所有人都准备好了。','A match is in progress.':'比赛进行中。',
'Connected. Pick a fighter and a team, then press Ready.':'已连接。选好角色和队伍，然后点准备。','A match is in progress: you are watching, and you join in when it ends.':'比赛正在进行：你先观战，结束后再加入。','Watching the match in progress.':'正在观战。','Back in the match.':'已回到比赛。',
'classic rules':'经典规则','Boss Raid (everyone against a computer Titan)':'Boss 讨伐（所有人对抗电脑泰坦）','Brawl (every player for themselves)':'大乱斗（各自为战）','random map':'随机地图','single round':'单局','best of #':'# 局制','public':'公共',
'Nice shot!':'好球！','Oops':'哎呀','Ha ha':'哈哈','Wow':'哇','GG':'GG','Hurry up':'快点',
/* help */
'HOW TO PLAY':'玩法','Aim and fire':'瞄准与开火','Turn order':'出手顺序','Wind':'风','Crates and props':'箱子与道具','Touch controls':'触屏操作','Got it':'知道了',
'Every action adds delay, and whoever has the least delay goes next. Light shots can earn you two turns in a row. Supers and Dual cost the most.':'每个动作都会增加延迟，延迟最少的角色下一个出手。轻型射击有时能让你连续两回合，大招和双发代价最高。',
'The badge at the top shows direction and strength. It changes every turn and bends every shot. White streaks blow the same way.':'顶部的徽章显示风向和风力。它每回合都会变，影响每一发炮弹。白色气流的方向和风一致。',
'Walk into a parachute crate to take what is inside. Red barrels explode, mushrooms bounce shots, and ice pillars block one hit.':'走到降落伞箱子上就能拿到里面的东西。红色油桶会爆炸，蘑菇会把炮弹弹开，冰柱能挡一发。',
'Shield soaks #% of damage until it has absorbed #. Bridge, Decoy and Wind vane come from crates and the shop.':'护盾吸收 #% 伤害，直到累计吸收 #。木桥、诱饵和风向标来自箱子和商店。',
'Dual fires twice.':'双发会发射两次。','Teleport moves you to where the shot lands.':'传送会把你移到炮弹落点。','Repair heals #.':'修理回复 #。',
'A tornado spins shots up and adds #% damage (#% if it is on fire). Rain makes ground slippery, storms and meteors strike marked spots, and fog hides the middle and spoils the computer\'s aim.':'龙卷风会把炮弹卷上去并增加 #% 伤害（着火时 #%）。下雨让地面湿滑，雷暴和流星会砸向标记的位置，雾会遮住中间并让电脑瞄不准。',
'Turn your phone sideways for a bigger battlefield.':'把手机横过来，战场会更大。','Skip tutorial':'跳过教学','Next':'下一步','Full screen on iPhone':'iPhone 全屏','Add to Home Screen':'添加到主屏幕',
'Safari can\'t hide its own bars for a web page. For true full screen, tap':'Safari 无法为网页隐藏自己的工具栏。想真正全屏，请点','and play from the Arcfall icon.':'然后从 Arcfall 图标进入。','Space':'空格','or':'或',
/* help fragments around key caps */
'Shot':'射击','walk':'走路','hold':'按住','move ·':'移动 ·','shots ·':'射击 ·','to charge, release to fire ·':'蓄力，松开开火 ·',', then':'，然后',', and play from the Arcfall icon.':'，然后从 Arcfall 图标进入。',
'Controls, turn order, items and weather in two minutes.':'两分钟了解操作、出手顺序、道具和天气。',
'Up to six players, three a side; everyone presses Ready, then the host starts. Everyone needs an internet connection, and some office or school networks block browser-to-browser connections.':'最多六名玩家，每边三人；所有人点准备后由房主开始。每个人都需要联网，有些公司或学校的网络会阻止浏览器之间直连。',
'walk (uses fuel).':'走路（消耗燃料）。','change the angle. Hold':'调整角度。按住',
'to charge power and release to fire. The dashed line on the battlefield and the dark marker on the power bar show your last shot. On a touch screen, drag from your fighter towards the target and let go.':'蓄力，松开开火。战场上的虚线和力度条上的深色标记显示你的上一发。触屏上，从你的角色向目标拖动再松手。',
'are your regular shots.':'是普通射击。','is the super, ready after three of your turns. Each fighter\'s shots behave differently, so read the line under the buttons.':'是大招，你出手三回合后就绪。每个角色的射击都不一样，记得看按钮下方的说明。',
'A tornado spins shots up and adds #% damage (#% if it is on fire). Rain makes ground slippery, storms and meteors strike marked spots, and fog hides the middle.':'龙卷风会把炮弹卷上去并增加 #% 伤害（着火时 #%）。下雨让地面湿滑，雷暴和流星砸向标记的位置，雾会遮住中间。',
'items. Heavier shots add more delay, and the fighter with the least delay moves next. In # v # you command both of your fighters, and your own shots can hurt your teammate.':'道具。越重的射击延迟越多，延迟最少的角色下一个出手。在 # v # 中你同时操控两个角色，你自己的炮弹也会伤到队友。',
'The host closed the room.':'房主关闭了房间。','Lost the connection to the host.':'和房主的连接断开了。','Connection lost. Reconnecting…':'连接断开，正在重连…','Reconnecting…':'正在重连…','The connection dropped.':'连接断开了。',
'Share the code or the invite link; up to six players, three a side.':'分享房间码或邀请链接；最多六人，每边三人。','Opening a room…':'正在开启房间…','Opening a public room…':'正在开启公共房间…','Looking for an open public room…':'正在寻找开放的公共房间…',
' The match has ended.':'比赛已结束。','The games went out of sync.':'游戏不同步了。',
'Anonymous stats: on':'匿名统计：开','Anonymous stats: off':'匿名统计：关','Each finished round sends its fighters, map, rules and winner (no names, no IP address) to help balance the fighters.':'每打完一局，会发送这局的角色、地图、规则和胜者（不含名字和 IP 地址），用来平衡角色强度。',
/* accounts, ranking, chat, watching */
'Account':'账号','Sign in with a name and PIN to keep your coins, wardrobe and progress on any device, and to get a ranking.':'用名字和 PIN 登录，就能在任何设备上保留金币、衣橱和进度，并参加排名。',
'Name':'名字','PIN (#-# digits)':'PIN（#-# 位数字）','SIGN IN':'登录','Create account':'创建账号','Sign out':'退出登录','Current PIN':'当前 PIN','New PIN':'新 PIN','Change PIN':'修改 PIN',
'Enter a name and a PIN.':'请输入名字和 PIN。','Account created. Your progress is now saved online.':'账号已创建，你的进度现在会保存在线上。','PIN changed.':'PIN 已修改。','Signed out. Progress on this device is no longer saved online.':'已退出登录，这台设备上的进度不再保存到线上。',
'Names are #-# letters, numbers, _ or Chinese characters.':'名字需为 #-# 个字母、数字、下划线或汉字。','The PIN is #-# digits.':'PIN 为 #-# 位数字。','That name is taken.':'这个名字已被使用。','Wrong name or PIN.':'名字或 PIN 错误。',
'Too many sign-in attempts from here. Wait a few minutes.':'这里的登录尝试太多了，请等几分钟。','Too many new accounts from here. Try again later.':'这里新建的账号太多了，请稍后再试。','Please sign in again.':'请重新登录。','The current PIN is wrong.':'当前 PIN 错误。','No connection to the server.':'连不上服务器。','Server error.':'服务器出错了。',
'no ranked matches yet':'还没有排位赛','Your account name is your online name.':'你的账号名就是联机名字。',
'Ranking':'排行榜','RANKING':'排行榜','Ratings from ranked online matches between signed-in players.':'已登录玩家之间的联机排位赛积分。','Loading…':'加载中…',
'Ranked matches are online classic matches where every player is signed in, sides are even and there are no computer players. Ratings start at #; every list counts ranked matches only.':'排位赛是所有玩家都已登录、双方人数相同且没有电脑玩家的联机经典模式比赛。积分从 # 开始；所有榜单只统计排位赛。',
'Rating':'积分','Win rate':'胜率','Damage':'伤害','Damage per match':'场均伤害','Best win streak':'最高连胜','Win streak':'连胜','Nobody has played # ranked matches yet.':'还没有人打满 # 场排位赛。','Nobody has fired # ranked shots yet.':'还没有人在排位赛里打满 # 发。',
'No ranked matches yet. Sign in, then play an online classic match against other signed-in players.':'还没有排位赛。先登录，然后和其他已登录玩家打一场联机经典模式。','Sign in on the Daily & profile screen to get a rating.':'在“每日与资料”页面登录即可获得积分。',
' Ranked match: your rating updates once both sides have reported.':'排位赛：双方都提交结果后，你的积分会更新。','Ranked match: your rating updates once both sides have reported.':'排位赛：双方都提交结果后，你的积分会更新。',
'★ Ranked: everyone is signed in, so this match counts for the ranking.':'★ 排位赛：所有人都已登录，这场比赛计入排名。','Unranked: a match is ranked when every player is signed in, sides are even and there are no computer players.':'非排位：所有玩家都登录、双方人数相同且没有电脑玩家时才计入排名。',
'Watch':'观战','Watch a live match':'观看直播比赛','PLAY INSTEAD':'改为参战','Chat':'聊天','Say something…':'说点什么…','Say something… (Enter to send)':'说点什么…（回车发送）','Send':'发送','Type a message':'输入消息',
'Looking for a public match to watch…':'正在寻找可以观看的公共比赛…','Nobody is playing a public match right now. Try Quick join instead.':'现在没有人在打公共比赛，试试快速加入吧。',
'Red':'红队','Blue':'蓝队','Not signed in: progress is saved in this browser only.':'未登录：进度只保存在这个浏览器里。','SIGN IN / CREATE ACCOUNT':'登录 / 创建账号',
'Progress is saved in this browser only, so it can reset if you clear site data or switch device. Sign in to keep it on any device.':'进度只保存在这个浏览器里，清除网站数据或换设备后会丢失。登录账号即可在任何设备保留进度。',
'SAVE YOUR PROGRESS?':'保存你的进度？','Create an account with a name and a PIN to keep your coins, wardrobe and campaign on any device, and to appear in the ranking. You can also play without one and sign in later from Daily & profile.':'用名字和 PIN 创建账号，就能在任何设备上保留金币、衣橱和战役进度，还能上排行榜。也可以先不注册直接玩，之后在“每日与资料”里登录。',
'CREATE ACCOUNT / SIGN IN':'创建账号 / 登录','Play as guest':'以游客身份玩',
'claimed':'已领取','Fighter records':'角色战绩','Not played yet:':'还没玩过：','Sign in to keep your progress on any device and get a ranking.':'登录后进度可在任何设备保留，并能参加排名。','SAVE PIN':'保存 PIN',
'Turn-based artillery on a crumbling sky island.':'摇摇欲坠空岛上的回合制炮战。','Quick join, or play friends by code. Up to # v #.':'快速加入，或用房间码和朋友玩。最多 # v #。','The computer or a friend on this screen.':'和电脑或身边的朋友对战。','Two chapters, each ending in a boss.':'两个章节，结尾各有一场 Boss 战。','Not signed in':'未登录','SIGN IN':'登录',
/* tips */
'Anchor: Grapple drags the nearest enemy towards you. Pull them over a cliff edge, or fire at bare ground to haul yourself there.':'Anchor：钩拉会把最近的敌人拖向你。把它拉过悬崖边，或者打在空地上把自己拉过去。',
'Seedling: Sapling grows a tree you can hide behind. Each tree bursts after four turns, so plant them next to enemies.':'Seedling：树苗会长成可以躲在后面的树。每棵树四回合后炸开，所以种在敌人旁边吧。',
'Prism: its beams barely feel the wind. Refract splits off the ground, so aim it at the floor just short of a target.':'Prism：光束几乎不受风影响。折射会在地面分裂，所以瞄准目标前方一点的地面。',
'Magnet: Repulsor leaves a force field that pushes enemy shots away for three turns. Drop one in front of yourself.':'Magnet：斥力场会留下持续三回合、推开敌方炮弹的力场。在自己前面放一个吧。',
'Echo: Reverb blasts again when the next turn starts. Aim where the enemy will still be standing.':'Echo：混响会在下回合开始时再炸一次。瞄准敌人到时还站着的位置。'
};
/* sentences built from parts: [pattern, function of the matches]; t() translates a part */
const ZHRX=[
  [/^(.+)'S TURN$/,(m,t)=>t(m[1])+' 的回合'],
  [/^(.+)'S SUPER SHOT$/,(m,t)=>t(m[1])+' 的大招'],
  [/^(.+) \((.+)\) is aiming…$/,(m,t)=>t(m[1])+'（'+m[2]+'）正在瞄准…'],
  [/^(.+) is aiming…$/,(m,t)=>t(m[1])+' 正在瞄准…'],
  [/^(.+) WINS$/,(m,t)=>t(m[1])+' 获胜'],
  [/^(.+) WINS THE MATCH$/,(m,t)=>t(m[1])+' 赢得比赛'],
  [/^ROUND (\d+) · (.+)$/,(m,t)=>'第 '+m[1]+' 局 · '+t(m[2])],
  [/^(.+): (.+?), \+(\d+) delay\. (.*)$/,(m,t)=>t(m[1])+'：'+t(m[2])+'，延迟 +'+m[3]+'。'+t(m[4])],
  [/^(.+) Fired twice\.$/,(m,t)=>t(m[1])+'发射两次。'],
  [/^(.+) (\d+) HP\.$/,(m,t)=>t(m[1])+m[2]+' 生命。'],
  [/^(.+) You play (\w+)\.$/,(m,t)=>t(m[1])+'你使用 '+m[2]+'。'],
  [/^vs (\w+) and (\w+)$/,(m,t)=>'对手 '+m[1]+' 和 '+m[2]],
  [/^vs (\w+)$/,(m,t)=>m[1]==='Computer'?'对战电脑':'对手 '+m[1]],
  [/^Win a match as (\w+)$/,(m,t)=>'用 '+m[1]+' 赢一场'],
  [/^\+(\d+) (\w+)$/,(m,t)=>'+'+m[1]+' '+t(m[2])],
  [/^(\d+)\. (.+)$/,(m,t)=>m[1]+'. '+t(m[2])],
  [/^Round (\d+) · (.+) (\d+) – (\d+) (.+) · first to (\d+)(.*)$/,(m,t)=>'第 '+m[1]+' 局 · '+t(m[2])+' '+m[3]+' – '+m[4]+' '+t(m[5])+' · 先到 '+m[6]+(m[7]?m[7].replace(/· (\d+) gold/,'· $1 金币'):'')],
  [/^(.+) (\d+)  ·  HILL to (\d+)  ·  (\d+) (.+)$/,(m,t)=>t(m[1])+' '+m[2]+'  ·  山顶 '+m[3]+' 分胜  ·  '+m[4]+' '+t(m[5])],
  [/^\+1 (.+)$/,(m,t)=>'+1 '+t(m[1])],
  [/^(.+) is (back|watching)$/,(m,t)=>m[1]+(m[2]==='back'?' 回来了':' 正在观战')],
  [/^(.+) won the brawl\.$/,(m,t)=>m[1]+' 赢得了大乱斗。'],
  [/^You won with (\d+) health left\.$/,(m)=>'你以 '+m[1]+' 点剩余生命获胜。'],
  [/^You knocked out the computer with (\d+) health left\.$/,(m)=>'你以 '+m[1]+' 点剩余生命打倒了电脑。'],
  [/^You earned (\d+) coins\.$/,(m)=>'你获得了 '+m[1]+' 金币。'],
  [/^Final score (.+) after (\d+) rounds\.$/,(m)=>'最终比分 '+m[1]+'，共 '+m[2]+' 局。'],
  [/^You beat stage (\d+), (.+)\.$/,(m,t)=>'你通过了第 '+m[1]+' 关：'+t(m[2])+'。'],
  [/^Achievements?: (.+)!$/,(m)=>'成就：'+m[1]+'！'],
  [/^Achievement: (.+) \+(\d+)$/,(m,t)=>'成就：'+t(m[1])+' +'+m[2]],
  [/^The host left, so you host the room now \(code (\w+)\)\. The others are moving here\.$/,m=>'房主离开了，现在由你当房主（房间码 '+m[1]+'）。其他人正在转移过来。'],
  [/^(.+\.) Moving to (.+)'s room \((\w+)\)…$/,(m,t)=>t(m[1])+'正在转到 '+m[2]+' 的房间（'+m[3]+'）…'],
  [/^(Reconnecting to|Connecting to room) (\w+)…$/,m=>(m[1]==='Reconnecting to'?'正在重新连接 ':'正在连接房间 ')+m[2]+'…'],
  [/^No room with code (\w+)\. Check the code\.$/,m=>'没有房间码为 '+m[1]+' 的房间，请检查。'],
  [/^Room open\. (.*)$/,(m,t)=>'房间已开启。'+t(m[1])],
  [/^Signed in\. This device now uses the profile saved to (.+)\.$/,m=>'已登录，这台设备现在使用 '+m[1]+' 的存档。'],
  [/^Rating (\d+)(.*)$/,(m,t)=>'积分 '+m[1]+m[2].replace(/ · rank #(\d+)/,' · 第 $1 名').replace(' · no ranked matches yet',' · 还没有排位赛').replace(/ · (\d+) wins, (\d+) losses/,' · $1 胜 $2 负')],
  [/^You: rating (\d+)(.*)$/,m=>'你：积分 '+m[1]+m[2].replace(/ · rank #(\d+) of (\d+)/,' · 第 $1 名（共 $2 人）').replace(' · play a ranked match to get a rank',' · 打一场排位赛就有排名')],
  [/^Ranked: rating (\d+) → (\d+) \((.+)\)$/,m=>'排位：积分 '+m[1]+' → '+m[2]+'（'+m[3]+'）'],
  [/^(\d+) \(best (\d+)\)$/,m=>m[1]+'（最高 '+m[2]+'）'],
  [/^Signed in as (.+) · rating (\d+)$/,m=>'已登录：'+m[1]+' · 积分 '+m[2]],
  [/^Progress is saved to the account (.+), so it follows you to any device\.$/,m=>'进度已保存到账号 '+m[1]+'，换设备也不会丢。'],
  [/^Watching: (.+)$/,m=>'观战中：'+m[1]],
  [/^Too many wrong PINs\. This account is locked for (\d+) minutes\.$/,m=>'PIN 错误次数太多，账号锁定 '+m[1]+' 分钟。'],
  [/^(.+) is watching$/,m=>m[1]+' 正在观战'],
  [/^(.+) dropped: (\d+) s to rejoin$/,m=>m[1]+' 掉线了：'+m[2]+' 秒内可重连']
];
const zhCache=new Map(),zhLow={};for(const k in ZH)zhLow[k.toLowerCase()]=ZH[k];
let zhNames=null;
function zh1(s){
  if(!s||!/[A-Za-z]/.test(s))return s;
  if(!zhNames)zhNames=new Set(Object.values(VEH).map(v=>v.name));if(zhNames.has(s.trim()))return s; /* fighter names stay as they are (Magnet is not 磁) */
  const lead=s.match(/^\s*/)[0],trail=s.match(/\s*$/)[0],core=s.trim();if(!core)return s;
  const nums=[],key=core.replace(/\d+(\.\d+)?/g,n=>{nums.push(n);return '#';});
  let v=ZH[key]!==undefined?ZH[key]:zhLow[key.toLowerCase()];
  if(v!==undefined){let i=0;v=v.replace(/#/g,()=>nums[i++]!==undefined?nums[i-1]:'#');return lead+v+trail;}
  for(const [rx,f] of ZHRX){const m=core.match(rx);if(m)return lead+f(m,zh1)+trail;}
  /* sentences joined by ' · ' or several sentences in one string */
  if(core.includes(' · ')){const p=core.split(' · ');const q=p.map(zh1);if(q.some((x,i)=>x!==p[i]))return lead+q.join(' · ')+trail;}
  const sents=core.match(/[^.!?]+[.!?]+(\s|$)/g);if(sents&&sents.length>1&&sents.join('').length===core.length){const q=sents.map(x=>zh1(x.trim()));if(q.some((x,i)=>x!==sents[i].trim()))return lead+q.join('')+trail;}
  return s;
}
const L=s=>{if(PF.lang!=='zh'||typeof s!=='string')return s;let v=zhCache.get(s);if(v===undefined){v=zh1(s);if(zhCache.size>4000)zhCache.clear();zhCache.set(s,v);}return v;};
/* battlefield text */
(()=>{if(typeof CanvasRenderingContext2D==='undefined')return;const P=CanvasRenderingContext2D.prototype;for(const k of ['fillText','strokeText','measureText']){const o=P[k];if(typeof o!=='function')continue;P[k]=function(t,...a){return o.call(this,L(String(t)),...a);};}})();
/* page text: translate on change, remember the English */
const ZHATTR=['title','placeholder','aria-label'];
function zhNode(n){
  if(n.nodeType===3){const p=n.parentNode;if(!p||p.nodeName==='SCRIPT'||p.nodeName==='STYLE'||(p.closest&&p.closest('[data-notr]')))return;
    if(n.__zh!==undefined&&n.data===n.__zh)return;n.__en=n.data;const v=PF.lang==='zh'?L(n.data):n.data;if(v!==n.data){n.__zh=v;n.data=v;}else n.__zh=undefined;return;}
  if(n.nodeType!==1||n.nodeName==='SCRIPT'||n.nodeName==='STYLE')return;
  for(const a of ZHATTR){const v=n.getAttribute(a);if(v===null)continue;const ek='__en_'+a,zk='__zh_'+a;if(n[zk]!==undefined&&v===n[zk])continue;n[ek]=v;const t=PF.lang==='zh'?L(v):v;if(t!==v){n[zk]=t;n.setAttribute(a,t);}else n[zk]=undefined;}
  for(const c of n.childNodes)zhNode(c);
}
function zhRestore(n){
  if(n.nodeType===3){if(n.__en!==undefined&&n.data===n.__zh)n.data=n.__en;n.__zh=undefined;return;}
  if(n.nodeType!==1)return;for(const a of ZHATTR){const zk='__zh_'+a;if(n[zk]!==undefined&&n.getAttribute(a)===n[zk])n.setAttribute(a,n['__en_'+a]);n[zk]=undefined;}
  for(const c of n.childNodes)zhRestore(c);
}
let zhObs=null;
function applyLang(){
  try{document.documentElement.lang=PF.lang==='zh'?'zh-Hans':'en';}catch(e){}
  zhCache.clear();if(typeof document==='undefined'||!document.body||typeof MutationObserver==='undefined')return;
  if(zhObs)zhObs.disconnect();
  if(PF.lang==='zh'){zhNode(document.body);zhObs=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')zhNode(m.target);else if(m.type==='attributes')zhNode(m.target);else for(const a of m.addedNodes)zhNode(a);}});
    zhObs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ZHATTR});}
  else zhRestore(document.body);
  for(const id of['btnLang','tLangB']){const b=document.getElementById(id);if(b)b.textContent=PF.lang==='zh'?'EN':'中文';}
}
function toggleLang(){PF.lang=PF.lang==='zh'?'en':'zh';savePF();applyLang();}
