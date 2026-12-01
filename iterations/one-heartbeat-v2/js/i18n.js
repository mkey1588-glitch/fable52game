/*
 * i18n.js — all text, in English and Arabic.
 * In Arabic strings, {عربي|English} marks a medical term: it is shown as the Arabic name with
 * its English name beside it.
 */
(function (root) {
  'use strict';

  var EN = {
    title: 'One heartbeat',
    subtitle: 'An interactive model of the cardiac cycle',
    loading: 'Building the heart from code…',
    conditions: { normal: 'Normal', af: 'Atrial fibrillation', chb: 'Complete heart block', as: 'Aortic stenosis', mr: 'Mitral regurgitation', vsd: 'Ventricular septal defect' },
    condShort: { normal: 'Normal', af: 'Atrial fib', chb: 'Heart block', as: 'Aortic stenosis', mr: 'Mitral regurg', vsd: 'VSD' },
    view: { whole: 'Whole', cut: 'Cut open', ghost: 'See-through' },
    layers: { blood: 'Blood', elec: 'Electrical signal', labels: 'Labels' },
    cutDepth: 'Cut depth', resetView: 'Reset view',
    hintView: 'Drag to rotate · scroll to zoom · Shift-drag to move · click a part',
    play: 'Play', pause: 'Pause', step: 'Next phase', speed: 'Speed',
    rate: { normal: 'Heart rate', af: 'Average ventricular rate', chb: 'Sinus (atrial) rate', as: 'Heart rate', mr: 'Heart rate', vsd: 'Heart rate' },
    bpm: '/min', sound: 'Sound', soundOn: 'Sound on', soundOff: 'Sound off',
    simplifies: 'What this model simplifies',
    whatChanges: 'What changes ▾', hideChanges: 'Hide ▴',
    close: 'Close',
    disclaimer: 'For learning only. This is a teaching model, not a medical device, and it must not be used for diagnosis or treatment.',
    phaseNow: 'Phase', valves: 'Valves', open: 'open', closed: 'closed',
    valveNames: { mv: 'Mitral', tv: 'Tricuspid', av: 'Aortic', pv: 'Pulmonary' },
    phases: [
      { name: 'Atrial contraction', also: 'atrial systole', text: 'The atria squeeze and top up the ventricles. The P wave has just passed.' },
      { name: 'Isovolumetric contraction', also: 'left-side valves both closed', text: 'The ventricles start to squeeze. The inlet valves have just shut and the outlet valves have not opened yet, so pressure climbs but no blood leaves.' },
      { name: 'Rapid ejection', also: 'ventricular systole', text: 'Ventricular pressure passes the pressure in the arteries. The aortic and pulmonary valves open and blood rushes out.' },
      { name: 'Reduced ejection', also: 'ventricular systole', text: 'Blood is still leaving, but more slowly as the ventricles begin to recover. This is where the T wave appears.' },
      { name: 'Isovolumetric relaxation', also: 'left-side valves both closed', text: 'The ventricles relax. The aortic valve shuts, then the pulmonary valve an instant later, and pressure falls fast with no change in volume.' },
      { name: 'Rapid filling', also: 'early diastole', text: 'Ventricular pressure drops below atrial pressure. The mitral and tricuspid valves open and blood pours in.' },
      { name: 'Slow filling', also: 'diastasis', text: 'Filling slows to a trickle while the heart rests. This is the phase that shrinks most when the heart speeds up.' }
    ],
    path: { title: 'Signal', sa: 'SA node', atria: 'Atria', avn: 'AV node', his: 'Bundle of His', purk: 'Purkinje fibres', vent: 'Ventricles' },
    pathNote: {
      delay: 'held in the AV node for about a tenth of a second, so the ventricles finish filling first',
      block: 'blocked at the AV node: nothing gets through',
      chaos: 'chaotic waves in the atria; the AV node lets some through at irregular intervals',
      escape: 'a backup pacemaker in the ventricle fires on its own; the signal spreads slowly through muscle',
      plateau: 'ventricles fully activated and squeezing (ST segment)', recover: 'ventricles resetting for the next beat (T wave)', rest: 'waiting for the next beat'
    },
    chart: {
      ecg: 'ECG', ecgNote: 'one schematic lead', pressure: 'Left-side pressure', volume: 'Left ventricle volume', sounds: 'Heart sounds',
      lv: 'Left ventricle', ao: 'Aorta', la: 'Left atrium', mmHg: 'mmHg', mL: 'mL', mV: '1 mV', sec: '1 s',
      MC: 'mitral closes', AO: 'aortic opens', AC: 'aortic closes', MO: 'mitral opens', murmur: 'murmur', now: 'now'
    },
    vitals: {
      rate: 'Ventricular rate', atrialRate: 'Atrial rate', bp: 'Aortic pressure', sv: 'Stroke volume', fwdSv: 'Forward SV', ef: 'Ejection fraction', co: 'Output',
      lvPeak: 'LV peak pressure', rvPeak: 'RV peak pressure', grad: 'Mean gradient', mrFrac: 'Regurg. fraction', qpQs: 'Qp:Qs shunt',
      perMin: '/min', mmHg: 'mmHg', mL: 'mL', lmin: 'L/min', model: 'model values'
    },
    delta: {
      title: 'vs Normal (75/min)', baseline: 'Baseline match', vsNormal: 'Δ vs Normal',
      bp: 'BP', co: 'CO', sv: 'Fwd SV', ef: 'EF', lvPeak: 'LV peak', rvPeak: 'RV peak', laMean: 'LA mean', regurg: 'Regurg', qpQs: 'Qp:Qs'
    },
    scrub: {
      hint: 'Click or drag chart to scrub cardiac cycle', active: 'Scrubbing',
      backToLive: 'Return to live', instant: 'Instant', history: 'Buffer'
    },
    timing: {
      title: 'One beat', sys: 'Pumping', sysAlso: 'systole', dia: 'Resting', diaAlso: 'diastole', ms: 'ms',
      ref: 'at 75/min', versus: 'vs 75/min', note: 'When the heart speeds up, the resting phase shrinks far more than the pumping phase.'
    },
    blood: {
      oxy: 'Oxygen-rich', deoxy: 'Oxygen-poor',
      note: 'Blue is a drawing convention. Real oxygen-poor blood is dark red, never blue.',
      route: 'Body → right atrium → right ventricle → lungs → left atrium → left ventricle → body'
    },
    info: { title: 'Selected part', none: 'Click any part of the heart to see what it is and what it does.' },
    condCard: {
      normal: { what: 'A healthy heart in sinus rhythm: each beat starts in the SA node.', motion: '', flow: '', ecg: '', sound: '' },
      af: {
        what: 'The atria have lost their organised beat. Chaotic electrical waves make them quiver, and the AV node passes impulses to the ventricles at irregular intervals.',
        motion: 'The atria quiver instead of contracting. The ventricles beat irregularly.',
        flow: 'There is no atrial top-up and the filling time changes every beat, so each beat pumps a different amount.',
        ecg: 'No P waves, a fine wavy baseline, and QRS complexes at irregular intervals.',
        sound: 'The first heart sound changes in loudness from beat to beat.'
      },
      chb: {
        what: 'No impulse gets through the AV node. The atria follow the SA node, while a slow backup pacemaker in the ventricles keeps them beating on their own.',
        motion: 'Atria and ventricles beat independently: the atria at the sinus rate, the ventricles at about 36 a minute in this model.',
        flow: 'The slow ventricular rate lowers the output. When the atria squeeze against closed valves, blood is pushed back into the veins.',
        ecg: 'P waves and QRS complexes are each regular but unrelated to each other. The QRS is wide because the beat starts inside the ventricle.',
        sound: 'The first heart sound changes in loudness. Moving the rate slider changes the atria only.'
      },
      as: {
        what: 'The aortic valve is stiff and narrowed, so the left ventricle has to produce much more pressure to push blood through it.',
        motion: 'The aortic cusps barely open. The left ventricle has a thick wall and a smaller cavity.',
        flow: 'A narrow, fast jet crosses the valve. During ejection, pressure in the ventricle is far above pressure in the aorta, and the aortic pressure rises slowly.',
        ecg: 'Tall QRS with ST and T-wave changes of left ventricular hypertrophy, drawn here as they appear in the left-sided leads.',
        sound: 'A harsh murmur during ejection that swells and fades. The second heart sound is softer.'
      },
      mr: {
        what: 'The mitral valve fails to seal during systole, so part of the left ventricle\'s stroke volume jets backward into the left atrium.',
        motion: 'The mitral leaflets leave a systolic gap. Both the left atrium and left ventricle dilate from chronic volume load.',
        flow: 'While some blood exits into the aorta, a high-velocity regurgitant jet sprays backward into the left atrium, creating a tall V wave in atrial pressure.',
        ecg: 'Increased QRS voltage from left-ventricular volume overload with mild repolarisation changes.',
        sound: 'A blowing holosystolic murmur spanning from S1 to S2.'
      },
      vsd: {
        what: 'An opening in the interventricular septum allows high-pressure left-ventricular blood to shunt into the right ventricle during systole.',
        motion: 'A defect is visible in the upper septum; both ventricles handle extra volume load.',
        flow: 'Oxygen-rich blood shunts left-to-right across the septum, raising pulmonary flow above systemic flow (Qp:Qs > 1) and elevating right-ventricular pressure.',
        ecg: 'Combined ventricular hypertrophy voltage pattern from biventricular volume overload.',
        sound: 'A harsh holosystolic murmur loudest across systole between S1 and S2.'
      },
      labels: { motion: 'Motion', flow: 'Flow', ecg: 'ECG', sound: 'Sound' }
    },
    parts: {
      1: ['Left ventricle', 'The thick-walled main pump. It pushes oxygen-rich blood through the aortic valve to the whole body.'],
      2: ['Right ventricle', 'A thinner-walled pump. It sends oxygen-poor blood through the pulmonary valve to the lungs, at much lower pressure than the left side.'],
      3: ['Left atrium', 'Receives oxygen-rich blood coming back from the lungs. It passes that blood through the mitral valve into the left ventricle.'],
      4: ['Right atrium', 'Receives oxygen-poor blood returning from the body. It passes that blood through the tricuspid valve into the right ventricle.'],
      5: ['Interventricular septum', 'The muscular wall between the two ventricles. It keeps the two bloodstreams apart and carries the bundle branches down toward the apex.'],
      6: ['Aorta', 'The body\'s largest artery. It carries oxygen-rich blood from the left ventricle to every organ, and its stretchy wall keeps pressure up between beats.'],
      7: ['Pulmonary trunk and arteries', 'Carry oxygen-poor blood from the right ventricle to the lungs. They are the only arteries drawn blue, because of what they carry.'],
      8: ['Superior vena cava', 'The large vein that brings oxygen-poor blood from the head, arms and upper body. It empties into the right atrium.'],
      9: ['Inferior vena cava', 'The large vein that brings oxygen-poor blood from the abdomen and legs. It empties into the right atrium from below.'],
      10: ['Pulmonary veins', 'Four veins that bring oxygen-rich blood from the lungs to the left atrium. They are the only veins that carry oxygen-rich blood.'],
      11: ['Mitral valve', 'Two leaflets between the left atrium and left ventricle. It opens to let the ventricle fill and snaps shut when the ventricle contracts, which makes most of the first heart sound.'],
      12: ['Tricuspid valve', 'Three leaflets between the right atrium and right ventricle. It opens for filling and closes when the right ventricle contracts.'],
      13: ['Aortic valve', 'Three cup-shaped cusps at the exit of the left ventricle. It opens during ejection and closes when the ventricle relaxes, which makes most of the second heart sound.'],
      14: ['Pulmonary valve', 'Three cusps at the exit of the right ventricle. It opens during ejection and closes just after the aortic valve.'],
      15: ['SA node (sinoatrial node)', 'The heart\'s natural pacemaker, in the wall of the right atrium. It fires on its own and each firing starts one heartbeat.'],
      16: ['AV node (atrioventricular node)', 'The only normal electrical route from the atria to the ventricles. It holds the signal for about a tenth of a second so the ventricles can finish filling.'],
      17: ['Bundle of His', 'A short cable of fast-conducting fibres leaving the AV node. It carries the signal through the insulating ring between atria and ventricles into the septum.'],
      18: ['Bundle branches', 'The left and right branches run down either side of the septum. They deliver the signal to both ventricles at almost the same moment.'],
      19: ['Purkinje fibres', 'A fast network lining the inside of both ventricles. It spreads the signal so the muscle contracts together, starting near the apex.'],
      20: ['Papillary muscles and chordae', 'Small muscles tied to the valve leaflets by thin cords. They tighten during contraction to stop the mitral and tricuspid leaflets from flipping backward.'],
      21: ['Coronary arteries', 'The heart\'s own blood supply, running over its surface. The muscle of the left ventricle receives most of its flow while the heart is relaxed.']
    },
    simplifyIntro: 'This is a teaching model. It keeps the timing, the order of valve events, the pressures and the ECG in line with standard physiology, and it simplifies the following.',
    simplifyList: [
      ['Layout', 'The heart is opened out the way textbook diagrams draw it, so one flat cut shows all four chambers and all four valves. In a real chest the right ventricle lies in front, the left atrium at the back, the heart is turned to the left, and the right pulmonary veins are short.'],
      ['Shape', 'The heart is built from smooth mathematical shapes, not from a scan of a person. Thin structures (atrial walls, vessel walls, valve leaflets) are drawn thicker than they are so they stay visible. Only the main coronary arteries are shown; cardiac veins and the pericardium are left out.'],
      ['Wall motion', 'Each chamber is drawn at the volume the simulation gives it, using a simple squeeze toward its axis plus the downward pull of the valve plane. The twisting of the left ventricle is not shown.'],
      ['Circulation', 'Pressures, volumes and flows come from a lumped model: each chamber is a muscle whose stiffness changes in time, each vessel bed is a single elastic compartment, and valves open and close from the pressure difference. The numbers are those of a typical resting adult, not measurements. Fine detail of real pressure tracings is missing or reduced: the small c wave of atrial pressure is absent and the notch in aortic pressure at valve closure is smaller than in a recording. Breathing is not modelled, so the second heart sound does not split with inspiration.'],
      ['Phases', 'The seven phases are named from the left side of the heart. The right side runs a few hundredths of a second differently, as in a real heart: the tricuspid valve closes just after the mitral, the pulmonary valve opens a little before the aortic and closes a little after it.'],
      ['No reflexes', 'The rate slider changes only how often the pacemaker fires, like pacing the heart. A real body also changes how hard the heart squeezes, how fast it relaxes, the tone of the vessels and how much blood returns. So at high rates the output of this model falls sooner than it would in a healthy person who is exercising.'],
      ['Timing against rate', 'The length of electrical and mechanical systole follows a square-root rule (the Bazett relation for the QT interval). Real hearts vary, and the rule is less accurate at very slow and very fast rates.'],
      ['ECG', 'One schematic lead, built from smooth waves tied to the conduction events. It is not a 12-lead recording. Atrial repolarisation and the U wave are not drawn. In aortic stenosis, the hypertrophy pattern is shown as it looks in the left-sided leads.'],
      ['Conduction', 'The signal crosses the atria as a smooth wave; separate internodal pathways are not drawn. The Purkinje network is generated by the program to show the idea, not copied from anatomy, and conduction times inside the ventricles are approximate.'],
      ['Heart sounds', 'The sounds are synthesised thumps triggered at the moment the model\'s valves close. They do not reproduce the true sound of a heart, extra sounds (S3, S4) or changes with breathing. In slow motion the sounds are not stretched.'],
      ['Conditions', 'Each condition is one typical example. Atrial fibrillation: irregular ventricular response only, with no clot formation or long-term change. Complete heart block: a ventricular backup rhythm fixed at about 36 a minute with a wide QRS; in real patients the backup rate and shape depend on where it arises. Aortic stenosis: a fixed severe narrowing with a thickened ventricle already in place. Mitral regurgitation: a fixed systolic regurgitant orifice into a compliant left atrium. Ventricular septal defect: a fixed muscular-membranous defect with left-to-right shunting.'],
      ['Blood', 'Each dot stands for a fixed volume of blood carried by the model\'s flows along guide paths. Real flow swirls. Blue for oxygen-poor blood is a drawing convention.']
    ],
    keys: 'Keys: Space play/pause · → next phase · 1–6 conditions',
    viewLabel: 'View', showLabel: 'Show', simplifiesShort: 'What it simplifies',
    prompt: 'Prompt', promptTitle: 'The prompt behind this page',
    promptIntro: 'This whole page was built with Fable from this one prompt. Copy it and try it yourself.',
    copy: 'Copy prompt', copied: 'Copied',
    themeLight: 'Switch to light', themeDark: 'Switch to dark',
    builtBy: 'Built live by Bader', orismLink: 'Learn to build with AI at Orism',
    mouseOverChart: 'P wave: atria activate (depolarise) · QRS: ventricles activate · T wave: ventricles reset (repolarise)',
    s1: 'S1', s2: 'S2'
  };

  var AR = {
    title: 'نبضة واحدة',
    subtitle: 'نموذج تفاعلي للدورة القلبية',
    loading: 'يُبنى القلب الآن من الكود…',
    conditions: { normal: 'طبيعي', af: '{الرجفان الأذيني|Atrial fibrillation}', chb: '{الإحصار القلبي التام|Complete heart block}', as: '{تضيّق الصمام الأبهري|Aortic stenosis}', mr: '{ارتجاع الصمام التاجي|Mitral regurgitation}', vsd: '{عيب الحاجز البطيني|VSD}' },
    condShort: { normal: 'طبيعي', af: '{الرجفان الأذيني|AF}', chb: '{الإحصار التام|Heart block}', as: '{تضيّق الأبهري|Aortic stenosis}', mr: '{ارتجاع التاجي|MR}', vsd: '{ثقب الحاجز|VSD}' },
    view: { whole: 'كامل', cut: 'مقطع مفتوح', ghost: 'شفاف' },
    layers: { blood: 'الدم', elec: 'الإشارة الكهربائية', labels: 'الأسماء' },
    cutDepth: 'عمق القطع', resetView: 'إعادة العرض',
    hintView: 'اسحب للتدوير · مرّر للتكبير · Shift مع السحب للتحريك · اضغط على أي جزء',
    play: 'تشغيل', pause: 'إيقاف مؤقت', step: 'المرحلة التالية', speed: 'السرعة',
    rate: { normal: 'معدل النبض', af: 'متوسط معدل البطينين', chb: 'معدل الأذينين (الجيبي)', as: 'معدل النبض', mr: 'معدل النبض', vsd: 'معدل النبض' },
    bpm: '/دقيقة', sound: 'الصوت', soundOn: 'الصوت يعمل', soundOff: 'الصوت متوقف',
    simplifies: 'ما الذي يبسّطه هذا النموذج',
    whatChanges: 'ما الذي يتغيّر ▾', hideChanges: 'إخفاء ▴',
    close: 'إغلاق',
    disclaimer: 'للتعلّم فقط. هذا نموذج تعليمي وليس جهازًا طبيًا، ولا يُستخدم للتشخيص أو العلاج.',
    phaseNow: 'المرحلة', valves: 'الصمامات', open: 'مفتوح', closed: 'مغلق',
    valveNames: { mv: '{التاجي|Mitral}', tv: '{ثلاثي الشرفات|Tricuspid}', av: '{الأبهري|Aortic}', pv: '{الرئوي|Pulmonary}' },
    phases: [
      { name: '{انقباض الأذينين|Atrial contraction}', also: 'atrial systole', text: 'ينقبض الأذينان ويُكملان امتلاء البطينين. موجة P مرّت للتو.' },
      { name: '{الانقباض متساوي الحجم|Isovolumetric contraction}', also: 'صماما الجهة اليسرى مغلقان', text: 'يبدأ البطينان بالانقباض. صمامات الدخول انغلقت للتو وصمامات الخروج لم تنفتح بعد، فيرتفع الضغط ولا يخرج الدم.' },
      { name: '{القذف السريع|Rapid ejection}', also: 'ventricular systole', text: 'يتجاوز ضغط البطينين ضغط الشرايين، فينفتح الصمامان الأبهري والرئوي ويندفع الدم إلى الخارج.' },
      { name: '{القذف البطيء|Reduced ejection}', also: 'ventricular systole', text: 'ما زال الدم يخرج لكن بسرعة أقل، والبطينان يبدآن بالاستعادة. هنا تظهر موجة T.' },
      { name: '{الارتخاء متساوي الحجم|Isovolumetric relaxation}', also: 'صماما الجهة اليسرى مغلقان', text: 'يرتخي البطينان. ينغلق الصمام الأبهري ثم الرئوي بعده بلحظة، وينخفض الضغط بسرعة من دون تغيّر في الحجم.' },
      { name: '{الامتلاء السريع|Rapid filling}', also: 'early diastole', text: 'ينخفض ضغط البطينين عن ضغط الأذينين، فينفتح الصمامان التاجي وثلاثي الشرفات ويتدفق الدم إلى الداخل.' },
      { name: '{الامتلاء البطيء|Slow filling}', also: 'diastasis', text: 'يتباطأ الامتلاء والقلب في راحة. هذه هي المرحلة التي تقصر أكثر من غيرها حين يتسارع القلب.' }
    ],
    path: { title: 'الإشارة', sa: '{العقدة الجيبية الأذينية|SA node}', atria: '{الأذينان|Atria}', avn: '{العقدة الأذينية البطينية|AV node}', his: '{حزمة هيس|Bundle of His}', purk: '{ألياف بوركنجي|Purkinje fibres}', vent: '{البطينان|Ventricles}' },
    pathNote: {
      delay: 'تتأخر الإشارة في العقدة الأذينية البطينية نحو عُشر ثانية، ليكتمل امتلاء البطينين أولًا',
      block: 'الإشارة محجوبة عند العقدة الأذينية البطينية: لا يمرّ شيء',
      chaos: 'موجات فوضوية في الأذينين، والعقدة الأذينية البطينية تمرّر بعضها على فترات غير منتظمة',
      escape: 'ناظمة احتياطية في البطين تطلق الإشارة وحدها، فتنتشر ببطء عبر العضلة',
      plateau: 'البطينان مُفعَّلان بالكامل وينقبضان (القطعة ST)', recover: 'البطينان يستعدّان للنبضة التالية (موجة T)', rest: 'بانتظار النبضة التالية'
    },
    chart: {
      ecg: '{تخطيط القلب|ECG}', ecgNote: 'اشتقاق واحد تخطيطي', pressure: 'ضغط الجهة اليسرى', volume: 'حجم البطين الأيسر', sounds: 'أصوات القلب',
      lv: 'البطين الأيسر', ao: 'الأبهر', la: 'الأذين الأيسر', mmHg: 'ملم زئبق', mL: 'مل', mV: '1 ملي فولت', sec: '1 ث',
      MC: 'انغلاق التاجي', AO: 'انفتاح الأبهري', AC: 'انغلاق الأبهري', MO: 'انفتاح التاجي', murmur: 'نفخة', now: 'الآن'
    },
    vitals: {
      rate: 'معدل البطينين', atrialRate: 'معدل الأذينين', bp: 'ضغط الأبهر', sv: '{حجم الضربة|Stroke volume}', fwdSv: '{الضربة الأمامية|Forward SV}', ef: '{الكسر القذفي|Ejection fraction}', co: '{النتاج القلبي|Output}',
      lvPeak: 'أعلى ضغط في البطين الأيسر', rvPeak: 'أعلى ضغط في البطين الأيمن', grad: 'فرق الضغط عبر الصمام', mrFrac: '{نسبة الارتجاع|Regurg. fraction}', qpQs: '{نسبة التحويل|Qp:Qs}',
      perMin: '/دقيقة', mmHg: 'ملم زئبق', mL: 'مل', lmin: 'لتر/دقيقة', model: 'قيم النموذج'
    },
    delta: {
      title: 'مقارنة بالطبيعي (75/دقيقة)', baseline: 'مطابق للطبيعي', vsNormal: 'Δ مقارنة بالطبيعي',
      bp: 'الضغط', co: 'النتاج', sv: 'الضربة الأمامية', ef: 'الكسر القذفي', lvPeak: 'ذروة الأيسر', rvPeak: 'ذروة الأيمن', laMean: 'متوسط الأذين الأيسر', regurg: 'الارتجاع', qpQs: 'Qp:Qs'
    },
    scrub: {
      hint: 'اضغط أو اسحب المخطط لتفحّص أي لحظة في الدورة القلبية', active: 'وضع التمرير الزمني',
      backToLive: 'العودة للبث الحي', instant: 'اللحظة', history: 'الذاكرة'
    },
    timing: {
      title: 'نبضة واحدة', sys: 'الضخ', sysAlso: '{الانقباض|systole}', dia: 'الراحة', diaAlso: '{الانبساط|diastole}', ms: 'ملي ثانية',
      ref: 'عند 75/دقيقة', versus: 'مقارنةً بـ 75/دقيقة', note: 'حين يتسارع القلب، تقصر مرحلة الراحة أكثر بكثير من مرحلة الضخ.'
    },
    blood: {
      oxy: 'غني بالأكسجين', deoxy: 'قليل الأكسجين',
      note: 'اللون الأزرق اصطلاح في الرسم فقط. الدم قليل الأكسجين أحمر داكن في الحقيقة، وليس أزرق أبدًا.',
      route: 'الجسم ← الأذين الأيمن ← البطين الأيمن ← الرئتان ← الأذين الأيسر ← البطين الأيسر ← الجسم'
    },
    info: { title: 'الجزء المحدد', none: 'اضغط على أي جزء من القلب لتعرف اسمه ووظيفته.' },
    condCard: {
      normal: { what: 'قلب سليم بنظم جيبي: كل نبضة تبدأ من العقدة الجيبية الأذينية.', motion: '', flow: '', ecg: '', sound: '' },
      af: {
        what: 'فقد الأذينان نبضهما المنتظم. موجات كهربائية فوضوية تجعلهما يرتجفان، والعقدة الأذينية البطينية تمرّر الإشارات إلى البطينين على فترات غير منتظمة.',
        motion: 'الأذينان يرتجفان بدل أن ينقبضا. البطينان ينبضان بلا انتظام.',
        flow: 'لا توجد دفعة أذينية تُكمل الامتلاء، وزمن الامتلاء يتغيّر مع كل نبضة، فتضخ كل نبضة كمية مختلفة.',
        ecg: 'لا توجد موجات P، وخط القاعدة متموّج تموّجًا دقيقًا، ومركّبات QRS تأتي على فترات غير منتظمة.',
        sound: 'تتغيّر شدة صوت القلب الأول من نبضة إلى أخرى.'
      },
      chb: {
        what: 'لا تمرّ أي إشارة عبر العقدة الأذينية البطينية. الأذينان يتبعان العقدة الجيبية الأذينية، وناظمة احتياطية بطيئة في البطينين تُبقيهما ينبضان وحدهما.',
        motion: 'الأذينان والبطينان ينبضان كلٌّ بمفرده: الأذينان بالمعدل الجيبي، والبطينان بنحو 36 نبضة في الدقيقة في هذا النموذج.',
        flow: 'بطء البطينين يقلّل النتاج القلبي. وحين ينقبض الأذينان والصمامات مغلقة، يُدفع الدم راجعًا إلى الأوردة.',
        ecg: 'موجات P منتظمة ومركّبات QRS منتظمة، لكن لا علاقة بينهما. ومركّب QRS عريض لأن النبضة تبدأ من داخل البطين.',
        sound: 'تتغيّر شدة صوت القلب الأول. وتحريك شريط المعدل يغيّر معدل الأذينين فقط.'
      },
      as: {
        what: 'الصمام الأبهري متيبّس وضيّق، فيضطر البطين الأيسر إلى توليد ضغط أعلى بكثير ليدفع الدم عبره.',
        motion: 'شرفات الصمام الأبهري تكاد لا تنفتح. جدار البطين الأيسر سميك وتجويفه أصغر.',
        flow: 'يمرّ الدم عبر الصمام في تيار ضيّق سريع. في أثناء القذف يكون ضغط البطين أعلى بكثير من ضغط الأبهر، ويرتفع ضغط الأبهر ببطء.',
        ecg: 'مركّب QRS مرتفع مع تغيّرات في ST وموجة T تدل على تضخّم البطين الأيسر، مرسومة كما تظهر في الاشتقاقات اليسرى.',
        sound: 'نفخة خشنة في أثناء القذف تشتد ثم تخفت. وصوت القلب الثاني أضعف.'
      },
      mr: {
        what: 'لا ينغلق الصمام التاجي بإحكام أثناء الانقباض، فيرتد جزء من دم البطين الأيسر عائدًا إلى الأذين الأيسر.',
        motion: 'تبقى فجوة انقباضية بين وريقتي الصمام التاجي، ويتوسّع الأذين والبطين الأيسران بسبب فرط الحمل الحجمي.',
        flow: 'ينطلق تيار ارتجاعي سريع من البطين الأيسر إلى الأذين الأيسر أثناء الانقباض، رافعًا موجة V في ضغط الأذين الأيسر.',
        ecg: 'ارتفاع فولتية QRS نتيجة فرط الحمل الحجمي للبطين الأيسر مع تغيّرات طفيفة في عودة الاستقطاب.',
        sound: 'نفخة نافخة شاملة للانقباض تمتد من S1 إلى S2.'
      },
      vsd: {
        what: 'فتحة في الحاجز بين البطينين تسمح بمرور الدم عالي الضغط من البطين الأيسر إلى البطين الأيمن أثناء الانقباض.',
        motion: 'تظهر فتحة في أعلى الحاجز، ويتحمّل البطينان حملًا حجميًا إضافيًا.',
        flow: 'يتحوّل الدم الغني بالأكسجين من اليسار إلى اليمين عبر الحاجز، فيزداد الجريان الرئوي مقارنةً بالجهازي (Qp:Qs > 1) ويرتفع ضغط البطين الأيمن.',
        ecg: 'علامات تضخّم ثنائي البطينين نتيجة فرط الحمل الحجمي.',
        sound: 'نفخة خشنة شاملة للانقباض بين S1 و S2.'
      },
      labels: { motion: 'الحركة', flow: 'الجريان', ecg: '{التخطيط|ECG}', sound: 'الصوت' }
    },
    parts: {
      1: ['{البطين الأيسر|Left ventricle}', 'المضخة الرئيسية ذات الجدار السميك. يدفع الدم الغني بالأكسجين عبر الصمام الأبهري إلى الجسم كله.'],
      2: ['{البطين الأيمن|Right ventricle}', 'مضخة جدارها أرقّ. يرسل الدم قليل الأكسجين عبر الصمام الرئوي إلى الرئتين، بضغط أقل كثيرًا من ضغط الجهة اليسرى.'],
      3: ['{الأذين الأيسر|Left atrium}', 'يستقبل الدم الغني بالأكسجين العائد من الرئتين. ثم يمرّره عبر الصمام التاجي إلى البطين الأيسر.'],
      4: ['{الأذين الأيمن|Right atrium}', 'يستقبل الدم قليل الأكسجين العائد من الجسم. ثم يمرّره عبر الصمام ثلاثي الشرفات إلى البطين الأيمن.'],
      5: ['{الحاجز بين البطينين|Interventricular septum}', 'الجدار العضلي بين البطينين. يفصل بين مجريَي الدم ويحمل فرعَي الحزمة نزولًا نحو قمة القلب.'],
      6: ['{الأبهر|Aorta}', 'أكبر شرايين الجسم. يحمل الدم الغني بالأكسجين من البطين الأيسر إلى كل الأعضاء، وجداره المرن يحافظ على الضغط بين النبضات.'],
      7: ['{الجذع الرئوي والشرايين الرئوية|Pulmonary trunk and arteries}', 'تحمل الدم قليل الأكسجين من البطين الأيمن إلى الرئتين. وهي الشرايين الوحيدة التي تُرسم بالأزرق، بسبب ما تحمله.'],
      8: ['{الوريد الأجوف العلوي|Superior vena cava}', 'الوريد الكبير الذي يعيد الدم قليل الأكسجين من الرأس والذراعين وأعلى الجسم. يصبّ في الأذين الأيمن.'],
      9: ['{الوريد الأجوف السفلي|Inferior vena cava}', 'الوريد الكبير الذي يعيد الدم قليل الأكسجين من البطن والساقين. يصبّ في الأذين الأيمن من الأسفل.'],
      10: ['{الأوردة الرئوية|Pulmonary veins}', 'أربعة أوردة تعيد الدم الغني بالأكسجين من الرئتين إلى الأذين الأيسر. وهي الأوردة الوحيدة التي تحمل دمًا غنيًا بالأكسجين.'],
      11: ['{الصمام التاجي|Mitral valve}', 'وريقتان بين الأذين الأيسر والبطين الأيسر. ينفتح ليمتلئ البطين وينغلق بقوة حين ينقبض، وانغلاقه يصنع معظم صوت القلب الأول.'],
      12: ['{الصمام ثلاثي الشرفات|Tricuspid valve}', 'ثلاث وريقات بين الأذين الأيمن والبطين الأيمن. ينفتح عند الامتلاء وينغلق حين ينقبض البطين الأيمن.'],
      13: ['{الصمام الأبهري|Aortic valve}', 'ثلاث شرفات على شكل جيوب عند مخرج البطين الأيسر. ينفتح في أثناء القذف وينغلق حين يرتخي البطين، وانغلاقه يصنع معظم صوت القلب الثاني.'],
      14: ['{الصمام الرئوي|Pulmonary valve}', 'ثلاث شرفات عند مخرج البطين الأيمن. ينفتح في أثناء القذف وينغلق بعد الصمام الأبهري بقليل.'],
      15: ['{العقدة الجيبية الأذينية|SA node}', 'ناظمة القلب الطبيعية، في جدار الأذين الأيمن. تطلق الإشارة من تلقاء نفسها، وكل إشارة تبدأ نبضة واحدة.'],
      16: ['{العقدة الأذينية البطينية|AV node}', 'الطريق الكهربائي الطبيعي الوحيد من الأذينين إلى البطينين. تؤخّر الإشارة نحو عُشر ثانية ليكتمل امتلاء البطينين.'],
      17: ['{حزمة هيس|Bundle of His}', 'كابل قصير من ألياف سريعة التوصيل يخرج من العقدة الأذينية البطينية. يحمل الإشارة عبر الحلقة العازلة بين الأذينين والبطينين إلى الحاجز.'],
      18: ['{فرعا الحزمة|Bundle branches}', 'الفرعان الأيسر والأيمن ينزلان على جانبَي الحاجز. يوصلان الإشارة إلى البطينين في اللحظة نفسها تقريبًا.'],
      19: ['{ألياف بوركنجي|Purkinje fibres}', 'شبكة سريعة تبطّن البطينين من الداخل. تنشر الإشارة لتنقبض العضلة معًا، ابتداءً من قرب قمة القلب.'],
      20: ['{العضلات الحليمية والحبال الوترية|Papillary muscles and chordae}', 'عضلات صغيرة مربوطة بوريقات الصمامين بحبال رفيعة. تشدّ في أثناء الانقباض فتمنع وريقات الصمامين التاجي وثلاثي الشرفات من الانقلاب إلى الخلف.'],
      21: ['{الشرايين التاجية|Coronary arteries}', 'تروية القلب نفسه، وتمتد على سطحه. عضلة البطين الأيسر تتلقى معظم دمها والقلب مرتخٍ.']
    },
    simplifyIntro: 'هذا نموذج تعليمي. يُبقي التوقيت وترتيب حركة الصمامات والضغوط وتخطيط القلب مطابقة لعلم وظائف الأعضاء المعتمد، ويبسّط ما يلي.',
    simplifyList: [
      ['الترتيب', 'القلب مبسوط كما ترسمه الكتب، ليُظهر قطع مستوٍ واحد الحجرات الأربع والصمامات الأربعة. في الصدر الحقيقي يقع البطين الأيمن في الأمام والأذين الأيسر في الخلف، والقلب ملتفّ نحو اليسار، والأوردة الرئوية اليمنى قصيرة.'],
      ['الشكل', 'القلب مبني من أشكال رياضية ملساء، لا من تصوير شخص حقيقي. الأجزاء الرقيقة (جدران الأذينين وجدران الأوعية ووريقات الصمامات) مرسومة أسمك من حقيقتها لتبقى ظاهرة. تظهر الشرايين التاجية الرئيسية فقط، ولا تظهر أوردة القلب ولا التامور.'],
      ['حركة الجدار', 'كل حجرة تُرسم بالحجم الذي تعطيه المحاكاة، بانقباض بسيط نحو محورها مع انسحاب مستوى الصمامات نحو القمة. التواء البطين الأيسر غير ظاهر.'],
      ['الدورة الدموية', 'الضغوط والأحجام والجريان تأتي من نموذج مبسّط: كل حجرة عضلة تتغيّر صلابتها مع الزمن، وكل شبكة أوعية حيّز مرن واحد، والصمامات تنفتح وتنغلق بحسب فرق الضغط. الأرقام تمثّل بالغًا عاديًا في الراحة وليست قياسات. بعض التفاصيل الدقيقة في منحنيات الضغط الحقيقية غائبة أو أصغر: الموجة c الصغيرة في ضغط الأذين غير موجودة، والثلمة في ضغط الأبهر عند انغلاق الصمام أصغر مما في التسجيل الحقيقي. التنفس غير ممثَّل، فلا ينقسم صوت القلب الثاني مع الشهيق.'],
      ['المراحل', 'المراحل السبع مسمّاة بحسب الجهة اليسرى من القلب. الجهة اليمنى تختلف عنها بأجزاء قليلة من مئة من الثانية، كما في القلب الحقيقي: ينغلق الصمام ثلاثي الشرفات بعد التاجي بقليل، وينفتح الصمام الرئوي قبل الأبهري بقليل وينغلق بعده بقليل.'],
      ['لا منعكسات', 'شريط المعدل يغيّر فقط عدد مرات إطلاق الناظمة، كما في تنظيم ضربات القلب بجهاز. الجسم الحقيقي يغيّر أيضًا قوة الانقباض وسرعة الارتخاء وتوتّر الأوعية وكمية الدم العائدة. لذلك ينخفض نتاج هذا النموذج عند المعدلات العالية أبكر مما يحدث عند شخص سليم يمارس الرياضة.'],
      ['التوقيت والمعدل', 'طول الانقباض الكهربائي والميكانيكي يتبع قاعدة الجذر التربيعي (علاقة بازيت لفترة QT). القلوب الحقيقية تتفاوت، والقاعدة أقل دقة عند المعدلات البطيئة جدًا والسريعة جدًا.'],
      ['تخطيط القلب', 'اشتقاق واحد تخطيطي، مبني من موجات ملساء مربوطة بأحداث التوصيل. ليس تخطيطًا من 12 اشتقاقًا. عودة استقطاب الأذينين وموجة U غير مرسومتين. في تضيّق الأبهري يظهر نمط التضخّم كما يبدو في الاشتقاقات اليسرى.'],
      ['التوصيل', 'تعبر الإشارة الأذينين كموجة ملساء، والمسارات بين العقدتين غير مرسومة منفصلة. شبكة بوركنجي يولّدها البرنامج لتوضيح الفكرة وليست منقولة عن التشريح، وأزمنة التوصيل داخل البطينين تقريبية.'],
      ['أصوات القلب', 'الأصوات نبضات صوتية مصنوعة بالكود، تُطلق لحظة انغلاق صمامات النموذج. لا تحاكي الصوت الحقيقي للقلب ولا الأصوات الإضافية (S3 و S4) ولا التغيّر مع التنفس. وفي الحركة البطيئة لا تُمدَّد الأصوات.'],
      ['الحالات', 'كل حالة مثال واحد نموذجي. الرجفان الأذيني: استجابة بطينية غير منتظمة فقط، بلا تكوّن جلطات ولا تغيّرات طويلة الأمد. الإحصار القلبي التام: نظم احتياطي بطيني ثابت عند نحو 36 في الدقيقة مع QRS عريض، وفي المرضى يختلف المعدل والشكل بحسب مكان نشوئه. تضيّق الأبهري: تضيّق شديد ثابت مع بطين سميك الجدار من البداية. ارتجاع التاجي: فتحة ارتجاع ثابتة نحو أذين أيسر مرن. عيب الحاجز البطيني: تحويلة ثابتة من اليسار إلى اليمين.'],
      ['الدم', 'كل نقطة تمثّل حجمًا ثابتًا من الدم يحمله جريان النموذج على مسارات إرشادية. الجريان الحقيقي فيه دوّامات. واللون الأزرق للدم قليل الأكسجين اصطلاح في الرسم.']
    ],
    keys: 'المفاتيح: المسافة تشغيل/إيقاف · → المرحلة التالية · 1–6 الحالات',
    viewLabel: 'العرض', showLabel: 'إظهار', simplifiesShort: 'ما الذي يبسّطه',
    prompt: 'البرومبت', promptTitle: 'البرومبت الذي بنى هذه الصفحة',
    promptIntro: 'بُنيت هذه الصفحة كلها باستخدام Fable من هذا البرومبت وحده. انسخه وجرّبه بنفسك.',
    copy: 'انسخ البرومبت', copied: 'تم النسخ',
    themeLight: 'الوضع الفاتح', themeDark: 'الوضع الداكن',
    builtBy: 'بناها بدر في بث مباشر', orismLink: 'تعلّم البناء بالذكاء الاصطناعي مع اورسم',
    mouseOverChart: 'موجة P: تفعيل الأذينين (زوال الاستقطاب) · مركّب QRS: تفعيل البطينين · موجة T: عودة البطينين إلى حالة الراحة (عودة الاستقطاب)',
    s1: 'S1', s2: 'S2'
  };

  var ZH = {
    title: '一次心跳',
    subtitle: '心脏心动周期交互式三维模型',
    loading: '正在由代码构建三维心脏…',
    conditions: { normal: '正常心律', af: '心房颤动', chb: '完全性房室传导阻滞', as: '主动脉瓣狭窄', mr: '二尖瓣反流', vsd: '室间隔缺损' },
    condShort: { normal: '正常', af: '房颤', chb: '传导阻滞', as: '主动脉狭窄', mr: '二尖瓣反流', vsd: '室间隔缺损' },
    view: { whole: '完整', cut: '剖面', ghost: '透视' },
    layers: { blood: '血流', elec: '电传导', labels: '标注' },
    cutDepth: '剖切深度', resetView: '重置视角',
    hintView: '拖拽旋转 · 滚轮缩放 · Shift+拖拽平移 · 点击部位查看说明',
    play: '播放', pause: '暂停', step: '下一期', speed: '倍速',
    rate: { normal: '心率', af: '平均心室率', chb: '窦性(心房)率', as: '心率', mr: '心率', vsd: '心率' },
    bpm: '次/分', sound: '心音', soundOn: '心音开启', soundOff: '心音静音',
    simplifies: '模型简化说明',
    whatChanges: '病理改变详情 ▾', hideChanges: '收起 ▴',
    close: '关闭',
    disclaimer: '仅供教学演示使用，非医疗器械，不可用于临床诊断或治疗。',
    phaseNow: '心动时相', valves: '瓣膜状态', open: '开放', closed: '关闭',
    valveNames: { mv: '二尖瓣', tv: '三尖瓣', av: '主动脉瓣', pv: '肺动脉瓣' },
    phases: [
      { name: '心房收缩期', also: 'atrial systole', text: '心房收缩将剩余血液挤入心室。心电图 P 波刚刚完成。' },
      { name: '等容收缩期', also: '左侧瓣膜均关闭', text: '心室开始收缩，房室瓣刚关闭而半月瓣尚未打开，心室内压急剧升高但容积不变。' },
      { name: '快速射血期', also: 'ventricular systole', text: '心室内压超过动脉压，主动脉瓣与肺动脉瓣冲开，血液高速射向动脉。' },
      { name: '减慢射血期', also: 'ventricular systole', text: '心室开始复极恢复，血液继续射出但流速减慢。此时心电图出现 T 波。' },
      { name: '等容舒张期', also: '左侧瓣膜均关闭', text: '心室舒张，主动脉瓣与肺动脉瓣先后关闭，心室内压骤降而容积保持不变。' },
      { name: '快速充盈期', also: 'early diastole', text: '心室内压降至低于心房压，二尖瓣与三尖瓣开放，血液快速涌入心室。' },
      { name: '减慢充盈期', also: 'diastasis', text: '心室接近充盈，血流减缓并进入舒张休息期。心率加快时此期缩短最明显。' }
    ],
    path: { title: '电传导', sa: '窦房结', atria: '心房肌', avn: '房室结', his: '希氏束', purk: '浦肯野纤维', vent: '心室肌' },
    pathNote: {
      delay: '冲动在房室结延搁约 0.1 秒，等待心室完成充分充盈',
      block: '电信号在房室结被完全阻断，无法下传心室',
      chaos: '心房肌呈无序颤动，房室结仅不规则地筛选下传部分冲动',
      escape: '心室起搏点自主发出缓慢逸搏冲动，经心肌缓慢扩布',
      plateau: '心室完全除极并处于收缩平台期（ST 段）', recover: '心室肌复极恢复，准备下一次搏动（T 波）', rest: '静息等待下一次窦性冲动'
    },
    chart: {
      ecg: '心电图', ecgNote: '单导联示意波形', pressure: '左心压力曲线', volume: '左室容积', sounds: '心音图',
      lv: '左心室', ao: '主动脉', la: '左心房', mmHg: 'mmHg', mL: 'mL', mV: '1 mV', sec: '1 秒',
      MC: '二尖瓣关闭', AO: '主动脉瓣开放', AC: '主动脉瓣关闭', MO: '二尖瓣开放', murmur: '杂音', now: '当前'
    },
    vitals: {
      rate: '心室率', atrialRate: '心房率', bp: '主动脉血压', sv: '每搏输出量', fwdSv: '前向搏出量', ef: '射血分数', co: '心输出量',
      lvPeak: '左室峰值压', rvPeak: '右室峰值压', grad: '平均跨瓣压差', mrFrac: '反流分数', qpQs: '肺体分流比 Qp:Qs',
      perMin: '次/分', mmHg: 'mmHg', mL: 'mL', lmin: 'L/min', model: '模型计算值'
    },
    delta: {
      title: '对比正常基线 (75 次/分)', baseline: '处于正常基线', vsNormal: 'Δ 对比正常',
      bp: '血压', co: '心输出量', sv: '前向搏出', ef: '射血分数', lvPeak: '左室峰值', rvPeak: '右室峰值', laMean: '左房均压', regurg: '反流比', qpQs: 'Qp:Qs'
    },
    scrub: {
      hint: '点击或拖动波形图可定格并回溯任意心动瞬间', active: '波形回溯中',
      backToLive: '返回实时', instant: '时刻', history: '缓冲区'
    },
    timing: {
      title: '单次心动', sys: '收缩期', sysAlso: 'systole', dia: '舒张期', diaAlso: 'diastole', ms: 'ms',
      ref: '75次/分基准', versus: '对比 75 次/分', note: '心率加快时，舒张期（休息）的缩短幅度远大于收缩期（泵血）。'
    },
    blood: {
      oxy: '富氧动脉血', deoxy: '缺氧静脉血',
      note: '蓝色仅为医学图示惯例，真实缺氧血液呈暗红色而非蓝色。',
      route: '体循环 → 右心房 → 右心室 → 肺循环 → 左心房 → 左心室 → 体循环'
    },
    info: { title: '选中结构', none: '点击三维心脏的任意部位查看其名称与生理功能。' },
    condCard: {
      normal: { what: '健康窦性心律：每次心跳均由窦房结规律发起并依次传导。', motion: '', flow: '', ecg: '', sound: '' },
      af: {
        what: '心房失去有序收缩，呈快速紊乱颤动；房室结不规则地向心室下传冲动。',
        motion: '心房肌高频微颤而不收缩，心室搏动节律绝对不齐。',
        flow: '缺少心房辅助充盈且每次舒张时间不等，导致每搏输出量逐拍波动。',
        ecg: 'P 波消失，基线呈现细小紊乱 f 波，QRS 波群间距绝对不规则。',
        sound: '第一心音强弱不等。'
      },
      chb: {
        what: '窦房结冲动在房室结完全受阻；心房跟随窦性节律，心室由低位缓慢逸搏点独立驱动。',
        motion: '房室各自独立跳动：心房随滑块频率跳动，心室维持约 36 次/分缓慢节律。',
        flow: '心室率过慢显著降低心输出量；当心房恰逢房室瓣关闭时收缩，血液会向静脉反流。',
        ecg: 'P 波与 QRS 波群各自规律但互不相关（房室分离）；室性逸搏 QRS 宽大畸形。',
        sound: '第一心音强弱随房室关系变化；心率滑块仅调节心房率。'
      },
      as: {
        what: '主动脉瓣僵硬钙化、瓣口狭窄，左心室必须产生极高压力才能将血液泵入主动脉。',
        motion: '主动脉瓣叶仅微弱张开，左心室壁代偿性肥厚、心腔变小。',
        flow: '高速射流穿过狭窄瓣口；射血期左室压远高于主动脉压，形成显著跨瓣压差，主动脉压上升缓慢。',
        ecg: '呈现左室肥厚高电压及 ST-T 继发性改变（左胸导联表现）。',
        sound: '射血期粗糙的菱形递增-递减杂音；第二心音减弱。'
      },
      mr: {
        what: '心室收缩期二尖瓣叶闭合不全，部分左室血液经瓣口高速反流回左心房。',
        motion: '收缩期二尖瓣叶间留有闭合裂隙，左房与左室因容量负荷过重而扩张。',
        flow: '收缩期前向主动脉射血减少，同时出现射向左心房的反流束，使左房压出现高大 V 波。',
        ecg: '左室容量负荷过重导致 QRS 电压增高并伴轻度复极改变。',
        sound: '全收缩期吹风样杂音，占据 S1 至 S2 全程。'
      },
      vsd: {
        what: '室间隔存在缺损，收缩期高压左心室血液经缺损向左向右分流进入右心室。',
        motion: '室间隔上部可见缺损口，左右心室均承受额外容量负荷。',
        flow: '富氧血自左室分流至右室，使肺循环血流量大于体循环（Qp:Qs > 1），右室峰值压升高。',
        ecg: '双心室容量负荷增加表现为双室高电压特征。',
        sound: '粗糙的全收缩期杂音，贯通 S1 与 S2 之间。'
      },
      labels: { motion: '机械运动', flow: '血流动力学', ecg: '心电表现', sound: '心音杂音' }
    },
    parts: {
      1: ['左心室', '壁厚有力的主泵腔，将富氧血经主动脉瓣泵向全身体循环。'],
      2: ['右心室', '室壁较薄，以较低压力将缺氧血经肺动脉瓣泵入肺循环进行氧合。'],
      3: ['左心房', '接收来自肺静脉的富氧血，并在舒张期经二尖瓣送入左心室。'],
      4: ['右心房', '接收来自上下腔静脉的全身缺氧回心血，经三尖瓣送入右心室。'],
      5: ['室间隔', '分隔左右心室的肌性间隔，阻隔两股血流并承载左右束支下行至心尖。'],
      6: ['主动脉', '人体最大动脉，将左心室射出的富氧血输送至全身各器官，其弹性管壁在舒张期维持血压。'],
      7: ['肺动脉干及左右肺动脉', '将右心室的缺氧血送往双肺；因输送缺氧血而按惯例绘为蓝色。'],
      8: ['上腔静脉', '收集头颈及上肢缺氧静脉血并汇入右心房的大静脉。'],
      9: ['下腔静脉', '收集腹盆及下肢缺氧静脉血并从下方汇入右心房的大静脉。'],
      10: ['肺静脉', '四条将肺部氧合后的富氧血带回左心房的静脉，是体内唯一输送富氧血的静脉。'],
      11: ['二尖瓣', '位于左房室口的两片瓣叶，舒张期开放充盈，收缩期迅速关闭并产生第一心音的主要成分。'],
      12: ['三尖瓣', '位于右房室口的三片瓣叶，舒张期开放引流，右室收缩时关闭防止反流。'],
      13: ['主动脉瓣', '位于左室流出道的三枚半月瓣，射血时冲开、舒张时迅速闭合，产生第二心音的主要成分。'],
      14: ['肺动脉瓣', '位于右室流出道的三枚半月瓣，射血期开放，在主动脉瓣关闭后瞬间闭合。'],
      15: ['窦房结', '位于右心房壁的心脏天然起搏器，自主规律发放电冲动启动每一次心跳。'],
      16: ['房室结', '正常情况下心房传向心室的唯一电通路，在此延搁约 0.1 秒以确保心室先充分充盈。'],
      17: ['希氏束', '自房室结发出的快速传导纤维束，穿过房室纤维环将电冲动传入室间隔。'],
      18: ['左右束支', '沿室间隔两侧下行的传导束支，将冲动几乎同步送达左右心室。'],
      19: ['浦肯野纤维网', '分布于心室内膜下的高速传导网络，使心室肌自心尖向上协同收缩。'],
      20: ['乳头肌与腱索', '通过细腱索牵拉房室瓣叶的小块心肌，在心室收缩时拉紧瓣叶防止其向心房翻脱。'],
      21: ['冠状动脉', '走行于心脏表面的自身供血动脉，左室心肌主要在心脏舒张期获得冠脉灌注。']
    },
    simplifyIntro: '本作品为生理教学模型，核心时相、瓣膜启闭顺序、压力与心电波形均遵循标准生理学规律，并对以下方面进行了简化：',
    simplifyList: [
      ['剖面布局', '采用教材常见的平面展开构型，以便单个切面同时展示四个腔室与四个瓣膜；真实胸腔中心脏向左前下方旋转，右心室居前而左心房居后。'],
      ['几何形态', '心脏由代码中的有向距离场数学曲面生成，而非真实医学扫描重建；心房壁、瓣叶等薄层结构适当加厚以保证清晰可见。'],
      ['心室壁运动', '各腔室按流体动力学求解的实时容积沿轴向与径向收缩，并伴随瓣环下移，未展示心肌螺旋扭转运动。'],
      ['循环动力学', '压力、容积与流量由闭环集中参数常微分方程模型求解，反映典型静息成年人状态；省略呼吸对心音分裂的影响及部分微细压力切迹。'],
      ['时相命名', '七个心动时相以左心事件为基准命名；右心瓣膜实际存在数毫秒至数十毫秒的生理性先后差异，模型中已一并体现。'],
      ['自主神经反射', '心率滑块仅改变起搏频率，未模拟交感增强心肌收缩力与血管张力的代偿反射，因此极高心率下模型心输出量下降得更早。'],
      ['心率与时程', '电与机械收缩期长度随心率按平方根关系（Bazett 公式）缩放，在极慢或极快心率下存在一定近似。'],
      ['心电图', '为与传导事件严格同步的单导联示意波形，并非 12 导联体表心电图；未绘制心房复极波与 U 波。'],
      ['传导系统', '心房除极简化为平滑波前传播，浦肯野网络为程序化生成的示意拓扑结构。'],
      ['心音合成', '所有心音与杂音均由 Web Audio API 实时代码合成，触发时刻严格锁定瓣膜关闭瞬间；慢放模式下不拉伸单次心音时值。'],
      ['病理状态', '六种状态均为典型代表案例：房颤仅体现不规则心室反应；完全阻滞采用固定 36 次/分室性逸搏；主动脉狭窄为固定重度狭窄伴肥厚；二尖瓣反流为固定收缩期反流口；室间隔缺损为固定左向右分流。'],
      ['血流粒子', '每个红/蓝粒子代表固定体积的血液，按实时流量积分推进；蓝色仅用于教学区分缺氧静脉血。']
    ],
    keys: '快捷键：空格 播放/暂停 · → 下一期 · 1–6 切换病理',
    viewLabel: '视图', showLabel: '图层', simplifiesShort: '模型简化',
    prompt: '提示词', promptTitle: '构建本页面的初始提示词',
    promptIntro: 'V1 原型由以下单条英文提示词生成；V2 在此基础上完成了离线化、简体中文适配、波形回溯、新病例与血流动力学对比升级。',
    copy: '复制提示词', copied: '已复制',
    themeLight: '切换浅色', themeDark: '切换深色',
    builtBy: '模型原作：Bader', orismLink: 'One Heartbeat · 离线教学版 V2',
    mouseOverChart: 'P 波：心房除极 · QRS 波群：心室除极 · T 波：心室复极恢复',
    s1: 'S1', s2: 'S2'
  };

  var DICT = { en: EN, zh: ZH, ar: AR };
  var lang = 'en';

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  /* turn {term|English} into markup; plain text otherwise */
  function html(s) {
    return esc(s).replace(/\{([^|}]+)\|([^}]+)\}/g, function (m, ar, en) {
      return '<span class="term">' + ar + ' <bdi class="en" dir="ltr">' + en + '</bdi></span>';
    });
  }
  /* safe DOM rendering without innerHTML */
  function renderMarkup(parent, s) {
    while (parent.firstChild) parent.removeChild(parent.firstChild);
    var str = String(s), re = /\{([^|}]+)\|([^}]+)\}/g, last = 0, m;
    while ((m = re.exec(str)) !== null) {
      if (m.index > last) parent.appendChild(document.createTextNode(str.slice(last, m.index)));
      var sp = document.createElement('span');
      sp.className = 'term';
      sp.appendChild(document.createTextNode(m[1] + ' '));
      var bdi = document.createElement('bdi');
      bdi.className = 'en';
      bdi.dir = 'ltr';
      bdi.textContent = m[2];
      sp.appendChild(bdi);
      parent.appendChild(sp);
      last = re.lastIndex;
    }
    if (last < str.length) parent.appendChild(document.createTextNode(str.slice(last)));
    return parent;
  }
  /* plain text for canvas labels: local name only, or "Local (English)" when both=true */
  function plain(s, both) {
    return String(s).replace(/\{([^|}]+)\|([^}]+)\}/g, function (m, ar, en) { return both ? ar + ' (' + en + ')' : ar; });
  }
  function get(path) {
    var o = DICT[lang], parts = path.split('.');
    for (var i = 0; i < parts.length; i++) { if (o === undefined || o === null) return path; o = o[parts[i]]; }
    return o === undefined ? path : o;
  }

  root.I18N = {
    setLang: function (l) { lang = DICT[l] ? l : 'en'; },
    lang: function () { return lang; },
    rtl: function () { return lang === 'ar'; },
    t: get, html: function (path) { return html(get(path)); }, plain: function (path, both) { return plain(get(path), both); },
    markup: html, renderMarkup: renderMarkup, renderPath: function (parent, path) { return renderMarkup(parent, get(path)); },
    strip: plain, dict: DICT
  };
})(typeof self !== 'undefined' ? self : this);
