/**
 * Lisbon Landmark Passport data, camera presets, and pure navigation/teleport math.
 */

export const CAMERA_PRESETS = [
  { id: 'flyby', labelKey: 'presetFlyby', dist: 240, altOffset: 75, yawOffset: 0.35, pitch: -0.06, fov: 58 },
  { id: 'orbit', labelKey: 'presetOrbit', dist: 165, altOffset: 52, yawOffset: 0.9, pitch: -0.04, fov: 56 },
  { id: 'high', labelKey: 'presetHigh', dist: 380, altOffset: 185, yawOffset: 0.25, pitch: -0.14, fov: 64 },
  { id: 'low', labelKey: 'presetLow', dist: 190, altOffset: 28, yawOffset: 0.0, pitch: 0.02, fov: 60 }
];

export const LANDMARKS = [
  {
    id: 'ponte25',
    category: 'bridge',
    featured: true,
    x: -1500, z: 530, r: 230, baseY: 70, approachYaw: 0.45,
    en: { name: '25 de Abril Bridge', district: 'Alcântara / Tejo', note: 'Red suspension towers spanning the Tejo since 1966. Try flying underneath the steel deck.' },
    zh: { name: '4月25日大桥', district: '阿尔坎塔拉 / 特茹河', note: '1966年通车的红色悬索大桥，钢铁桥面下方的航道是绝佳的穿桥飞行路线。' }
  },
  {
    id: 'torre',
    category: 'monument',
    featured: true,
    x: -3050, z: 66, r: 130, baseY: 20, approachYaw: -0.85,
    en: { name: 'Belém Tower', district: 'Belém', note: '16th-century river fortress standing in the tide where Age of Discovery caravels set sail.' },
    zh: { name: '贝伦塔', district: '贝伦区', note: '矗立在河口的16世纪曼努埃尔式石塔堡垒，昔日大航海船队由此启航。' }
  },
  {
    id: 'cristo',
    category: 'monument',
    featured: true,
    x: -1250, z: 1235, r: 150, baseY: 115, approachYaw: -2.55,
    en: { name: 'Cristo Rei', district: 'Almada South Bank', note: 'Arms open wide above the south bank cliffs since 1959, gazing back across Lisboa.' },
    zh: { name: '里斯本大耶稣像', district: '南岸阿尔马达悬崖', note: '1959年落成于特茹河南岸悬崖之巅，张开双臂遥望里斯本老城。' }
  },
  {
    id: 'castelo',
    category: 'district',
    featured: true,
    x: 400, z: -430, r: 120, baseY: 95, approachYaw: 2.35,
    en: { name: 'Alfama & Castelo de São Jorge', district: 'Alfama', note: 'Moorish battlements crowning Alfama’s terracotta maze of alleys and miradouros.' },
    zh: { name: '阿尔法玛老城与圣若热城堡', district: '阿尔法玛老城', note: '红瓦屋顶与蜿蜒街巷层层攀上山丘，山顶的摩尔古城墙守望全城。' }
  },
  {
    id: 'jeronimos',
    category: 'monument',
    featured: true,
    x: -2730, z: -262, r: 150, baseY: 32, approachYaw: -0.25,
    en: { name: 'Jerónimos Monastery', district: 'Belém', note: 'Limestone cloisters begun in 1501, carved like lace beside Belém’s gardens.' },
    zh: { name: '热罗尼莫斯修道院', district: '贝伦区', note: '始建于1501年的宏伟石灰岩修道院，宛如石雕蕾丝般坐落于贝伦花园旁。' }
  },
  {
    id: 'padrao',
    category: 'monument',
    featured: true,
    x: -2700, z: 44, r: 120, baseY: 28, approachYaw: -1.1,
    en: { name: 'Padrão dos Descobrimentos', district: 'Belém', note: 'A stone ship prow poised at the water’s edge with Henry the Navigator at the bow.' },
    zh: { name: '发现者纪念碑', district: '贝伦水岸', note: '如同一艘整装待发的石质船艏，航海家恩里克王子领航立于特茹河畔。' }
  },
  {
    id: 'comercio',
    category: 'district',
    featured: true,
    x: 0, z: -80, r: 130, baseY: 22, approachYaw: 0.0,
    en: { name: 'Praça do Comércio', district: 'Baixa', note: 'The grand yellow arcaded square opening straight onto the river Tejo.' },
    zh: { name: '商业广场', district: '庞巴尔下城', note: '面向特茹河敞开的明黄色拱廊广场，自古便是里斯本迎接远航归来的门户。' }
  },
  {
    id: 'arco',
    category: 'monument',
    featured: true,
    x: 0, z: -190, r: 15, baseY: 16, approachYaw: 0.0,
    en: { name: 'Arco da Rua Augusta', district: 'Baixa', note: 'The ceremonial triumphal arch. Fly low and steady right through the arch!' },
    zh: { name: '奥古斯塔街凯旋门', district: '庞巴尔下城', note: '连接商业广场与下城步行街的凯旋门——降低高度即可驾机穿门而过！' }
  },
  {
    id: 'se',
    category: 'monument',
    featured: true,
    x: 300, z: -185, r: 90, baseY: 48, approachYaw: 2.1,
    en: { name: 'Sé de Lisboa (Alfama)', district: 'Alfama', note: 'Lisbon’s 1147 Romanesque cathedral with twin fortress towers in lower Alfama.' },
    zh: { name: '里斯本主教座堂 (阿尔法玛)', district: '阿尔法玛老城', note: '始建于1147年的罗曼式主教堂，双塔如堡垒般矗立在阿尔法玛坡道上。' }
  },
  {
    id: 'panteao',
    category: 'monument',
    featured: true,
    x: 820, z: -330, r: 90, baseY: 54, approachYaw: -2.2,
    en: { name: 'National Pantheon', district: 'Alfama East', note: 'A luminous white dome rising above Santa Clara and eastern Alfama.' },
    zh: { name: '国家先贤祠', district: '阿尔法玛东侧', note: '耗时284年建成的洁白穹顶建筑，在阿尔法玛东麓阳光下格外耀眼。' }
  },
  {
    id: 'aqueduto',
    category: 'monument',
    featured: true,
    x: -1350, z: -1150, r: 150, baseY: 68, approachYaw: 0.9,
    en: { name: 'Águas Livres Aqueduct', district: 'Campolide', note: 'Monumental stone arches striding across the Alcântara valley since the 1740s.' },
    zh: { name: '自由水渠', district: '坎波利德', note: '横跨山谷的宏伟石拱引水渠，经历1755年大地震依然屹立不倒。' }
  },
  {
    id: 'oceanario',
    category: 'monument',
    featured: true,
    x: 2606, z: -1962, r: 120, baseY: 26, approachYaw: -2.1,
    en: { name: 'Oceanário de Lisboa', district: 'Parque das Nações', note: 'A glass-and-stone ocean pavilion moored like a ship in the eastern basin.' },
    zh: { name: '里斯本海洋馆', district: '万国公园', note: '宛如泊在东岸水池中的现代船舶，欧洲最具代表性的海洋生态馆之一。' }
  },
  {
    id: 'pontevg',
    category: 'bridge',
    featured: true,
    x: 3520, z: -2871, r: 230, baseY: 45, approachYaw: -1.7,
    en: { name: 'Vasco da Gama Bridge', district: 'Mar da Palha', note: 'Twelve-kilometre white ribbon curving across the broad Tejo estuary.' },
    zh: { name: '达伽马大桥', district: '稻草海湾', note: '全长超过十二公里的白色跨海长桥，优雅弧线伸向远方薄雾。' }
  },
  {
    id: 'pena',
    category: 'monument',
    featured: true,
    x: -6700, z: -3640, r: 180, baseY: 220, approachYaw: -0.7,
    en: { name: 'Palácio da Pena', district: 'Serra de Sintra', note: 'Romanticist red-and-yellow turrets perched high in Sintra’s forested peaks.' },
    zh: { name: '佩纳宫', district: '辛特拉山巅', note: '红黄相间的浪漫主义童话城堡，傲立在辛特拉郁郁葱葱的山峰云端。' }
  },
  {
    id: 'roca',
    category: 'coast',
    featured: true,
    x: -8640, z: -3320, r: 180, baseY: 95, approachYaw: -1.2,
    en: { name: 'Cabo da Roca', district: 'Atlantic Coast', note: 'Mainland Europe’s westernmost cliff and lighthouse: where the land ends and the sea begins.' },
    zh: { name: '罗卡角', district: '大西洋西岸', note: '欧洲大陆最西端的悬崖灯塔——“陆止于此，海始于斯”。' }
  },
  {
    id: 'aeroporto',
    category: 'district',
    featured: true,
    x: 1250, z: -3000, r: 240, baseY: 55, approachYaw: 0.35,
    en: { name: 'Lisbon Airport', district: 'Portela Plateau', note: 'Line up on the long runway, throttle back, and settle smoothly onto your wheels.' },
    zh: { name: '里斯本机场', district: '波尔特拉高地', note: '对准长跑道低空平飞并松开加速，即可优雅降落休息。' }
  },
  {
    id: 'maat',
    category: 'monument',
    featured: false,
    x: -2150, z: 6, r: 110, baseY: 18, approachYaw: -0.4,
    en: { name: 'MAAT Museum', district: 'Belém', note: 'Undulating white-tiled museum curving along the riverbank beside the old power station.' },
    zh: { name: 'MAAT 艺术建筑与科技馆', district: '贝伦河岸', note: '白色瓷砖铺就的波浪形现代展馆，紧邻老发电厂与特茹河水岸。' }
  },
  {
    id: 'rossio',
    category: 'district',
    featured: false,
    x: 0, z: -560, r: 90, baseY: 24, approachYaw: 0.0,
    en: { name: 'Rossio Square', district: 'Baixa', note: 'Wave-patterned calçada pavement in the lively heart of downtown Lisboa.' },
    zh: { name: '罗西奥广场', district: '庞巴尔下城', note: '铺满黑白海浪纹碎石路面的下城中心广场。' }
  },
  {
    id: 'justa',
    category: 'monument',
    featured: false,
    x: -115, z: -400, r: 70, baseY: 45, approachYaw: 0.5,
    en: { name: 'Santa Justa Lift', district: 'Baixa', note: 'Neo-Gothic iron elevator tower linking Baixa to Carmo hill since 1902.' },
    zh: { name: '圣胡斯塔升降机', district: '庞巴尔下城', note: '1902年建成的铁艺垂直升降塔，连接下城街道与卡尔莫高地。' }
  },
  {
    id: 'carmo',
    category: 'monument',
    featured: false,
    x: -180, z: -410, r: 60, baseY: 50, approachYaw: 0.8,
    en: { name: 'Carmo Convent', district: 'Chiado', note: 'Open-sky Gothic arches preserved as a silent memorial to the 1755 earthquake.' },
    zh: { name: '卡尔莫修道院遗址', district: '希亚多', note: '1755年大地震后保留至今的露天哥特式石拱廊。' }
  },
  {
    id: 'graca',
    category: 'viewpoint',
    featured: false,
    x: 560, z: -770, r: 80, baseY: 75, approachYaw: 2.5,
    en: { name: 'Miradouro da Graça', district: 'Alfama / Graça', note: 'Pine-shaded terrace overlooking the castle, Baixa, and the red bridge.' },
    zh: { name: '格拉萨观景台', district: '阿尔法玛 / 格拉萨', note: '松树掩映的山坡露台，将圣若热城堡与特茹河大桥尽收眼底。' }
  },
  {
    id: 'estrela',
    category: 'monument',
    featured: false,
    x: -880, z: -615, r: 100, baseY: 52, approachYaw: 0.7,
    en: { name: 'Basílica da Estrela', district: 'Estrela', note: 'Twin bell towers and white dome crowned above Estrela’s leafy park.' },
    zh: { name: '埃什特雷拉圣殿', district: '埃什特雷拉', note: '建于1790年的白色双塔圆顶教堂，前方是绿意盎然的公园。' }
  },
  {
    id: 'marques',
    category: 'monument',
    featured: false,
    x: -250, z: -1230, r: 80, baseY: 42, approachYaw: 0.15,
    en: { name: 'Marquês de Pombal', district: 'Avenida da Liberdade', note: 'Monumental column at the roundabout crowning Avenida da Liberdade.' },
    zh: { name: '庞巴尔侯爵广场', district: '自由大道', note: '自由大道顶端的环岛纪念柱，铭记重建里斯本的庞巴尔侯爵。' }
  },
  {
    id: 'eduardo',
    category: 'viewpoint',
    featured: false,
    x: -345, z: -1520, r: 110, baseY: 75, approachYaw: 0.1,
    en: { name: 'Parque Eduardo VII', district: 'Avenidas Novas', note: 'Geometric boxwood parterres sloping down a sweeping vista to the Tejo.' },
    zh: { name: '爱德华七世公园', district: '新大道区', note: '规整的绿篱草坪顺山坡延伸，直望商业广场与特茹河。' }
  },
  {
    id: 'campo',
    category: 'monument',
    featured: false,
    x: 250, z: -1900, r: 100, baseY: 56, approachYaw: 0.4,
    en: { name: 'Campo Pequeno', district: 'Avenidas Novas', note: 'Neo-Mudéjar red brick arena crowned with turquoise onion domes.' },
    zh: { name: '小广场斗牛场', district: '新大道区', note: '1892年启用的红砖圆形建筑，顶部点缀着蓝色洋葱穹顶。' }
  },
  {
    id: 'luz',
    category: 'district',
    featured: false,
    x: -1300, z: -2500, r: 160, baseY: 60, approachYaw: 0.6,
    en: { name: 'Estádio da Luz', district: 'Benfica', note: 'Red stands beneath four sweeping white steel arches.' },
    zh: { name: '光明球场', district: '本菲卡', note: '四道白色巨拱托起的红色看台，里斯本标志性的足球圣殿。' }
  },
  {
    id: 'alvalade',
    category: 'district',
    featured: false,
    x: -300, z: -2720, r: 160, baseY: 60, approachYaw: -0.3,
    en: { name: 'Estádio José Alvalade', district: 'Alvalade', note: 'Emerald stands and four tall corner masts in northern Lisboa.' },
    zh: { name: '阿尔瓦拉德球场', district: '阿尔瓦拉德', note: '绿色看台与四根高耸桅杆相映的北城体育场。' }
  },
  {
    id: 'monsanto',
    category: 'viewpoint',
    featured: false,
    x: -1950, z: -1350, r: 170, baseY: 145, approachYaw: 1.1,
    en: { name: 'Monsanto Forest Park', district: 'Monsanto', note: 'Lisbon’s green lung of pine hills rising west of the city centre.' },
    zh: { name: '蒙桑托森林公园', district: '蒙桑托山', note: '里斯本西部面积最大的松林绿肺与制高点。' }
  },
  {
    id: 'moinhos',
    category: 'viewpoint',
    featured: false,
    x: -2950, z: -700, r: 90, baseY: 85, approachYaw: 0.6,
    en: { name: 'Moinhos de Santana', district: 'Restelo', note: 'Two 18th-century white windmills catching the Atlantic breeze above Belém.' },
    zh: { name: '圣安娜风车山', district: '雷斯特洛', note: '贝伦上方山坡上的两座18世纪白色石风车，至今仍在随风转动。' }
  },
  {
    id: 'torrevg',
    category: 'monument',
    featured: false,
    x: 2652, z: -2770, r: 120, baseY: 95, approachYaw: -2.0,
    en: { name: 'Torre Vasco da Gama', district: 'Parque das Nações', note: '145-metre white mast and steel sail built for Expo ’98.' },
    zh: { name: '达伽马塔', district: '万国公园', note: '1998年世博会建造的145米帆船造型高塔，俯瞰东岸水色。' }
  },
  {
    id: 'bugio',
    category: 'coast',
    featured: false,
    x: -4500, z: 1050, r: 130, baseY: 32, approachYaw: -0.9,
    en: { name: 'Farol do Bugio', district: 'Tejo Bar', note: 'Circular sea fort and lighthouse standing guard where river meets ocean.' },
    zh: { name: '布吉奥海上灯塔', district: '特茹河入海口', note: '孤立在河口沙洲上的圆形古堡与灯塔，迎接着大西洋海浪。' }
  },
  {
    id: 'cacilhas',
    category: 'coast',
    featured: false,
    x: -285, z: 1030, r: 110, baseY: 22, approachYaw: 3.1,
    en: { name: 'Cacilhas Ferry Pier', district: 'Almada', note: 'Little red lighthouse and riverfront crane on the sunny south bank.' },
    zh: { name: '卡西亚斯渡口', district: '南岸阿尔马达', note: '南岸标志性的小巧红灯塔与老造船厂吊机。' }
  },
  {
    id: 'caparica',
    category: 'coast',
    featured: false,
    x: -3170, z: 2050, r: 200, baseY: 30, approachYaw: -2.4,
    en: { name: 'Costa da Caparica', district: 'Atlantic South', note: 'Endless golden sands and Atlantic surf stretching south of the estuary.' },
    zh: { name: '卡帕里卡海岸', district: '南大西洋岸', note: '绵延数公里的金色沙滩与白浪，里斯本市民的夏日海滨。' }
  },
  {
    id: 'jamor',
    category: 'district',
    featured: false,
    x: -4350, z: -470, r: 140, baseY: 45, approachYaw: -0.6,
    en: { name: 'Estádio Nacional (Jamor)', district: 'Oeiras', note: 'Stone horseshoe stadium nestled inside a pine valley.' },
    zh: { name: '国家体育场 (雅莫尔)', district: '奥埃拉什', note: '隐藏在松林山谷中的马蹄形大理石体育场。' }
  },
  {
    id: 'juliao',
    category: 'coast',
    featured: false,
    x: -5290, z: 438, r: 130, baseY: 26, approachYaw: -1.1,
    en: { name: 'São Julião da Barra', district: 'Oeiras Coast', note: 'Star-shaped 16th-century coastal fortress guarding the river mouth.' },
    zh: { name: '圣胡利昂堡垒', district: '奥埃拉什海岸', note: '16世纪星形海防要塞，扼守特茹河汇入大西洋的咽喉。' }
  },
  {
    id: 'estoril',
    category: 'coast',
    featured: false,
    x: -6480, z: 150, r: 150, baseY: 34, approachYaw: -1.0,
    en: { name: 'Estoril Gardens', district: 'Estoril', note: 'Palm-lined seaside gardens and historic casino terrace on the Riviera.' },
    zh: { name: '埃斯托里尔', district: '葡萄牙蔚蓝海岸', note: '棕榈花园与海滨赌场露台相伴的优雅海湾度假地。' }
  },
  {
    id: 'cascais',
    category: 'coast',
    featured: false,
    x: -7080, z: 240, r: 190, baseY: 30, approachYaw: -1.2,
    en: { name: 'Cascais Bay', district: 'Cascais', note: 'Fishing boats, citadel walls, and the striped Santa Marta lighthouse.' },
    zh: { name: '卡斯凯什湾', district: '卡斯凯什', note: '停满彩船的海湾、古城堡与蓝白条纹灯塔交织的海滨小镇。' }
  },
  {
    id: 'boca',
    category: 'coast',
    featured: false,
    x: -7302, z: 352, r: 75, baseY: 24, approachYaw: -1.4,
    en: { name: 'Boca do Inferno', district: 'Cascais Cliffs', note: 'Dramatic sea arch carved by Atlantic swells into limestone cliffs.' },
    zh: { name: '地狱之口海蚀拱门', district: '卡斯凯什峭壁', note: '大西洋惊涛拍打石灰岩峭壁而成的天然海蚀拱门。' }
  },
  {
    id: 'guincho',
    category: 'coast',
    featured: false,
    x: -8160, z: -1650, r: 220, baseY: 30, approachYaw: -0.2,
    en: { name: 'Praia do Guincho', district: 'Sintra-Cascais Coast', note: 'Wild sand dunes, strong ocean gusts, and windsurfer sails.' },
    zh: { name: '金舒海滩', district: '辛特拉西岸', note: '狂风、沙丘与白浪共舞的大西洋冲浪胜地。' }
  },
  {
    id: 'tires',
    category: 'district',
    featured: false,
    x: -6200, z: -1160, r: 170, baseY: 60, approachYaw: -1.4,
    en: { name: 'Cascais Airfield (Tires)', district: 'São Domingos de Rana', note: 'Cozy regional runway on the plateau—great for touch-and-go landings.' },
    zh: { name: '卡斯凯什小型机场', district: '蒂雷什高地', note: '适合双翼机优雅起降的西郊小型通用航空跑道。' }
  },
  {
    id: 'queluz',
    category: 'monument',
    featured: false,
    x: -5350, z: -2500, r: 160, baseY: 65, approachYaw: -0.9,
    en: { name: 'Palácio de Queluz', district: 'Queluz', note: 'Rococo pastel-pink and blue summer palace with clipped formal gardens.' },
    zh: { name: '克卢什宫', district: '克卢什', note: '1747年动工的洛可可风格粉蓝夏宫，配有几何修剪的御花园。' }
  },
  {
    id: 'mouros',
    category: 'monument',
    featured: false,
    x: -6935, z: -3490, r: 120, baseY: 205, approachYaw: -0.6,
    en: { name: 'Castelo dos Mouros', district: 'Serra de Sintra', note: '8th-century stone ramparts snaking across the misty Sintra ridge.' },
    zh: { name: '摩尔人城堡', district: '辛特拉山脊', note: '建于8至9世纪的古老石砌城墙，如巨龙般蜿蜒在辛特拉山脊上。' }
  },
  {
    id: 'sintra',
    category: 'district',
    featured: false,
    x: -6760, z: -4060, r: 150, baseY: 145, approachYaw: -0.4,
    en: { name: 'Sintra Village', district: 'Sintra', note: 'Historic mountain town famous for the National Palace’s twin white conical chimneys.' },
    zh: { name: '辛特拉小镇', district: '辛特拉', note: '因王宫那对33米高白色锥形大烟囱而闻名的山谷童话小镇。' }
  },
  {
    id: 'azenhas',
    category: 'coast',
    featured: false,
    x: -8170, z: -4345, r: 140, baseY: 50, approachYaw: -0.5,
    en: { name: 'Azenhas do Mar', district: 'Sintra Coast', note: 'Whitewashed village cascading down a sea cliff above a natural tidal pool.' },
    zh: { name: '阿泽尼亚什杜马尔', district: '辛特拉北海岸', note: '顺着陡峭海崖倾泻而下的白色村落，山脚藏着一座天然海水泳池。' }
  }
];

export const LANDMARK_MAP = new Map(LANDMARKS.map(l => [l.id, l]));

const WORLD_BOUNDS = { xMin: -9000, xMax: 4000, zMin: -4600, zMax: 2350, yMin: 12, yMax: 920 };

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function normalizeAngle(rad) {
  return ((rad + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
}

/**
 * Compute bearing, relative heading angle, distance, and 8-wind cardinal key
 * from plane `(px, pz, pyaw)` to target `(tx, tz)`.
 */
export function computeBearingAndDistance(px, pz, pyaw, tx, tz) {
  const dx = tx - px;
  const dz = tz - pz;
  const dist = Math.hypot(dx, dz);
  // In Cozy Lisbon: yaw=0 faces -Z (North), yaw=PI/2 faces +X (East)
  const bearingRad = Math.atan2(dx, -dz);
  const relativeRad = normalizeAngle(bearingRad - pyaw);
  const deg = ((bearingRad * 180 / Math.PI) + 360) % 360;
  const dirs = ['dirN', 'dirNE', 'dirE', 'dirSE', 'dirS', 'dirSW', 'dirW', 'dirNW'];
  const cardinalKey = dirs[Math.round(deg / 45) % 8];
  return {
    distanceMeters: Math.round(dist),
    bearingRad,
    relativeRad,
    cardinalKey
  };
}

/**
 * Compute a safe, scenic teleport pose approaching the landmark for a given preset.
 */
export function computeTeleportPose(landmark, presetId = 'flyby', terrainY = null) {
  const preset = CAMERA_PRESETS.find(p => p.id === presetId) || CAMERA_PRESETS[0];
  const yaw = (landmark.approachYaw || 0) + preset.yawOffset;
  const fwdX = Math.sin(yaw);
  const fwdZ = -Math.cos(yaw);
  const x = clamp(landmark.x - fwdX * preset.dist, WORLD_BOUNDS.xMin, WORLD_BOUNDS.xMax);
  const z = clamp(landmark.z - fwdZ * preset.dist, WORLD_BOUNDS.zMin, WORLD_BOUNDS.zMax);
  const groundRef = Number.isFinite(terrainY) ? Math.max(terrainY, landmark.baseY || 0) : (landmark.baseY || 20);
  const y = clamp(groundRef + preset.altOffset, WORLD_BOUNDS.yMin, WORLD_BOUNDS.yMax);
  return {
    x,
    y,
    z,
    yaw: normalizeAngle(yaw),
    pitch: preset.pitch,
    fov: preset.fov
  };
}

/**
 * Check if the plane is within discovery radius of any unvisited landmarks.
 */
export function checkLandmarkProximity(px, pz, agl, landmarks, visitedMap) {
  const newlyVisited = [];
  for (const lm of landmarks) {
    if (visitedMap[lm.id]) continue;
    if (lm.id === 'arco' && agl > 26) continue;
    const d = Math.hypot(px - lm.x, pz - lm.z);
    if (d <= lm.r) {
      newlyVisited.push(lm.id);
    }
  }
  return newlyVisited;
}
