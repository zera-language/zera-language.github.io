import type { DocPage, DocSection } from './types';
import type { Locale } from '../i18n/types';

const arabicSections: Record<string, (page: DocPage) => DocSection[]> = {
  'intro/what-is-zera': () => [
    {
      id: 'recommended-path',
      title: 'مسار مقترح للمبتدئين',
      blocks: [
        { type: 'list', ordered: true, items: [
          'استخدم Playground لتجربة اللغة والتحقق من أفكارك دون إعداد محلي.',
          'تعلم المتغيرات والقيم والدوال، ثم انتقل إلى التحكم في سير التنفيذ.',
          'ارجع إلى Language Reference وStandard Library Reference عندما تحتاج إلى سلوك دقيق أو اسم API محدد.',
        ] },
        { type: 'callout', title: 'نصيحة', text: 'لا تحتاج إلى معرفة كيفية بناء اللغة كي تكتب برامج Zera. ركز على السلوك الذي تراه في برنامجك وعلى الأدوات العامة التي تستخدمها.' },
      ],
    },
    {
      id: 'overview', title: 'نظرة عامة', blocks: [
        { type: 'p', text: 'Zera لغة برمجة عالية المستوى ذات صياغة واضحة، مناسبة للبرامج النصية والوحدات القابلة لإعادة الاستخدام والتطبيقات الصغيرة. تجمع بين القيم الديناميكية والدوال والوحدات والمكتبة القياسية في نموذج عملي يمكن تعلمه تدريجياً.' },
        { type: 'callout', title: 'ما الذي يمكنك بناؤه؟', text: 'يمكنك كتابة أدوات سطر الأوامر، معالجة النصوص والبيانات، تنظيم البرامج في وحدات، التعامل مع الملفات والأخطاء، وتجربة البرامج مباشرة في المتصفح عبر Playground.' },
      ],
    },
    {
      id: 'core-capabilities', title: 'القدرات الأساسية في الإصدار 1.0.0', blocks: [
        { type: 'list', items: [
          'كتل واضحة تبدأ بـ : وتنتهي بـ end دون الحاجة إلى الفواصل المنقوطة.',
          'نصوص UTF-8، معرّفات Unicode، string interpolation باستخدام ${expr}، وraw strings باستخدام backticks.',
          'دوال من الدرجة الأولى، closures، قيم افتراضية، ومعاملات ...rest.',
          'أصناف ووراثة ومحددات وصول public وprotected وprivate.',
          'معالجة منظمة للأخطاء عبر try وcatch وfinally وthrow.',
          'نظام وحدات ومكتبة قياسية من 12 وحدة، مع دعم للبرمجة غير المتزامنة حيث تكون متاحة.',
        ] },
        { type: 'code', title: 'hello.zera', code: 'import lang\n\nlet name = "Zera"\nprint("Hello from ${name} ${lang.VERSION} on ${lang.PLATFORM}!")', runnable: true },
      ],
    },
  ],
  'intro/installation': () => [
    { id: 'native-build', title: 'التوفر الحالي ونموذج الترخيص', blocks: [
      { type: 'p', text: 'نواة لغة Zera مغلقة المصدر حالياً وتُوزّع كثنائيات جاهزة عبر صفحة الإصدارات الرسمية (/releases) ومستودع الإصدارات العام zera-language/zera (مع خطة لفتح المصدر مستقبلاً فور استقرار اللغة)، وهي متاحة أيضاً للتجربة الفورية في المتصفح عبر Playground المبني على WebAssembly.' },
      { type: 'code', title: 'terminal', language: 'bash', code: '# عند تثبيت حزمة التوزيع الرسمية محلياً\nzera hello.zera' },
      { type: 'callout', title: 'التضمين والحزم والمحررات', text: 'تتضمّن التوزيعات المثبتة ملف zera.h داخل مجلد include والمكتبات الديناميكية (zera.dll وlibzera.dll.a وlibzera.so وlibzera.dylib) لدعم التضمين في C/C++ وبناء الحزم الأصلية عبر zpm دون الحاجة لسورس النواة. كما تبقى الحزم (zera-language/packages) وإضافات المحررات (zera-language/editors) مفتوحة المصدر.' },
    ] },
    { id: 'playground-and-packages', title: 'Playground والحزم', blocks: [
      { type: 'p', text: 'يتيح Playground كتابة أمثلة Zera وتشغيلها داخل المتصفح. أما zpm فيتطلب توزيعاً محلياً يتضمن zera وzpm؛ وتشرح صفحات الحزم أوامره دون اعتبار الحزمة بديلاً عن runtime اللغة.' },
    ] },
  ],
  'intro/first-program': () => [
    { id: 'hello-world', title: 'ابدأ بسطر واحد', blocks: [
      { type: 'p', text: 'يمكن أن يبدأ برنامج Zera بجملة واحدة. احفظ المثال في hello.zera أو جرّبه مباشرة في Playground.' },
      { type: 'code', title: 'hello.zera', code: 'print("Hello, Zera!")', runnable: true },
      { type: 'p', text: 'تعرض print النص بين القوسين. بعد نجاح المثال، أضف متغيراً ودالة لترى كيف ينمو البرنامج خطوةً خطوة.' },
      { type: 'code', title: 'greet.zera', code: 'let name = "Zera"\n\nfn greet(person):\n    return "Hello, ${person}!"\nend\n\nprint(greet(name))', runnable: true },
    ] },
  ],
  'intro/running-programs': () => [
    { id: 'cli-usage', title: 'خيارات سطر الأوامر', blocks: [
      { type: 'p', text: 'استخدم zera لتشغيل ملف .zera. تساعدك --check و--json على فحص الشيفرة وإخراج التشخيصات، بينما ينفذ --eval شيفرة قصيرة مباشرة. تعرض --version الإصدار وتعرض --help جميع الخيارات.' },
      { type: 'code', title: 'zera --help', language: 'text', code: 'Usage: zera [options] [script.zera [args...]]\n\n  -c, --check           Parse without executing\n  --json                Emit JSON diagnostics\n  -e, --eval code       Evaluate inline source\n  -v, --version         Show version\n  -h, --help            Show help' },
    ] },
    { id: 'exit-codes', title: 'رموز الخروج', blocks: [
      { type: 'table', headers: ['الرمز', 'الحالة'], rows: [
        ['0', 'نجح البرنامج دون أخطاء غير معالجة'],
        ['64', 'خيارات CLI غير صحيحة أو معامل مفقود'],
        ['65', 'خطأ في الرموز أو الصياغة أو دلالة التجميع'],
        ['70', 'استثناء أثناء التشغيل أو فشل قراءة ملف'],
      ] },
    ] },
  ],
  'guide/variables': () => [
    { id: 'let-declarations', title: 'تعريف المتغيرات باستخدام let', blocks: [
      { type: 'p', text: 'استخدم let لتعريف متغير قابل للتغيير. إذا حذفت القيمة الابتدائية فستكون القيمة Null. يمكن تعريف عدة متغيرات أو إسنادها في تعبير واحد.' },
      { type: 'callout', title: 'مهم', text: 'في الإسناد المتوازي تُقيّم الجهة اليمنى أولاً، لذلك يمكن تبديل قيمتين دون متغير مؤقت.' },
      { type: 'code', title: 'variables.zera', code: 'let x = 10\nlet empty\nlet a, b, c = 1, 2, 3\n\n# Parallel swap evaluated right-hand-side first\na, b = b, a\nprint(x, empty, a, b, c)', runnable: true },
    ] },
  ],
  'guide/data-types': () => [
    { id: 'type-system', title: 'أنواع القيم الديناميكية', blocks: [
      { type: 'p', text: 'تحدد type(x) نوع القيمة أثناء التشغيل. استخدم predicates مثل isString وisArray للتحقق من النوع قبل تنفيذ العمليات الخاصة به.' },
      { type: 'table', headers: ['اسم type(x)', 'الوصف', 'مثال', 'Predicate'], rows: [
        ['Null', 'غياب قيمة', 'Null', 'isNull(x)'], ['Bool', 'قيمة منطقية', 'True, False', 'isBool(x)'], ['Int', 'عدد صحيح، وقد يدعم القيم الكبيرة', '42, 10**50', 'isInt(x)'], ['Float', 'عدد عشري', '3.14', 'isFloat(x)'], ['String', 'نص UTF-8 غير قابل للتغيير', '"hello"', 'isString(x)'], ['Array', 'قائمة مرتبة قابلة للتغيير', '[1, "two"]', 'isArray(x)'], ['Map', 'قاموس منظم بالمفاتيح', '{"a": 1}', 'isMap(x)'], ['Range', 'تتابع عددي', '1..5', 'isRange(x)'], ['Function', 'دالة أو closure أو lambda', 'fn(x): return x end', 'isFunction(x)'], ['Class', 'تعريف صنف', 'class Vec2: end', 'isClass(x)'], ['Instance', 'كائن من صنف', 'new Vec2()', 'isInstance(x)'], ['Module', 'مساحة أسماء مستوردة', 'import math', 'isModule(x)'], ['Handle', 'مرجع لمورد أصلي يديره المضيف', 'fs.open(...).handle', 'isHandle(x)'],
      ] },
    ] },
  ],
  'guide/strings': () => [
    { id: 'string-literals', title: 'النصوص العادية وraw وinterpolated', blocks: [
      { type: 'p', text: 'النصوص في Zera غير قابلة للتغيير وتدعم UTF-8. اختر الصيغة التي تناسبك: double quotes للنصوص ذات escapes وinterpolation، single quotes للنصوص دون interpolation، وbackticks للنصوص الخام.' },
      { type: 'list', items: [
        'تدعم double-quoted strings escapes مثل \\n و\\t و\\uXXXX و${expr}.',
        'تدعم single-quoted strings escapes، لكنها لا تفسر ${...} كـ interpolation.',
        'تتجاهل backtick raw strings معظم backslash escapes مع إبقاء interpolation متاحة.',
        'تعمل len(s) وs[i] على codepoints في UTF-8 بدلاً من التعامل مع bytes مباشرة.',
      ] },
      { type: 'code', title: 'strings.zera', code: 'let lang = "Zera"\nlet raw = `C:\\Users\\${lang}`\nlet uni = "مرحبا 🌍"\nprint(raw)\nprint(len(uni), uni[0], "zera".upper())', runnable: true },
    ] },
  ],
};

const arabicGuideMeta: Record<string, { title: string; summary: string; note: string }> = {
  'guide/constants': { title: 'الثوابت', summary: 'تعريف قيم ثابتة لا يمكن إعادة إسنادها.', note: 'استخدم const للقيم التي يجب أن تبقى ثابتة طوال نطاقها. يتطلب التعريف قيمة ابتدائية، وتمنع Zera إعادة الإسناد أو التعديل المركب عليها.' },
  'guide/booleans': { title: 'القيم المنطقية والحقيقة', summary: 'True وFalse وقواعد logical operators وtruthiness.', note: 'تستخدم Zera True وFalse للقيم المنطقية. عند استخدام قيمة داخل if أو while، تطبق اللغة قواعد truthiness لتحديد ما إذا كانت القيمة تعتبر صحيحة.' },
  'guide/numbers': { title: 'الأعداد', summary: 'الأعداد الصحيحة والكبيرة والأعداد العشرية في Zera.', note: 'تتعامل Zera مع Int وBigInt للحسابات الصحيحة الدقيقة، ومع Float للقيم العشرية. اختر نوع العملية بعناية، خصوصاً عند استخدام / و// و%.' },
  'guide/operators': { title: 'المعاملات', summary: 'المعاملات الحسابية والمنطقية والمقارنة والنطاقات.', note: 'المعامل هو الرمز الذي يحدد عملية بين قيمتين أو أكثر. توضح صفحة المرجع ترتيب الأولوية، بينما تعرض هذه الصفحة كيفية استخدام المعاملات في برامج عملية.' },
  'guide/expressions': { title: 'التعبيرات', summary: 'ترتيب تقييم التعبيرات وshort-circuiting والفهرسة.', note: 'التعبير هو جزء من البرنامج ينتج قيمة. تفهم قواعد التقييم هذه متى يتم تنفيذ كل جزء، وكيف تعمل and وor دون تنفيذ الجهة غير اللازمة.' },
  'guide/statements': { title: 'الجمل والكتل', summary: 'أشكال الجمل وكتل : ... end وبنية الأسطر.', note: 'تصف الجملة إجراءً تنفذه Zera، بينما تجمع الكتلة عدة جمل في نطاق واضح. تبدأ الكتل بـ : وتنتهي بـ end.' },
  'guide/conditions': { title: 'الشروط وMatch', summary: 'التفرع باستخدام if وelif وelse وmatch وcase.', note: 'تسمح الشروط للبرنامج باختيار مسار مختلف حسب قيمة أو حالة. استخدم if للحالات العامة وmatch عندما تقارن قيمة بعدة أنماط واضحة.' },
  'guide/loops': { title: 'الحلقات', summary: 'استخدام while وdo/while وfor/in وbreak وcontinue.', note: 'تكرر الحلقة مجموعة تعليمات. اختر while للحالة، وfor/in للمرور على مجموعة أو Range، واستخدم break وcontinue للتحكم في التكرار.' },
  'guide/functions': { title: 'الدوال وArrow Lambdas', summary: 'الدوال المسماة والمجهولة و=> recursion وcallables.', note: 'الدالة تجمع خطوات قابلة لإعادة الاستخدام. يمكن تمرير الدوال كقيم، وإنشاء anonymous functions أو arrow lambdas للعمليات القصيرة.' },
  'guide/parameters': { title: 'المعاملات: Defaults وRest', summary: 'المعاملات المطلوبة والقيم الافتراضية ومعامل ...rest.', note: 'تحدد parameters البيانات التي تستقبلها الدالة. توضع القيم الافتراضية بعد المعاملات المطلوبة، ويجمع ...rest القيم الإضافية في Array.' },
  'guide/return-values': { title: 'القيم المعادة', summary: 'القيمة Null الافتراضية وreturn المبكر وعلاقة finally.', note: 'تعيد الدالة قيمة إلى المكان الذي استدعاها. إذا انتهت دون return صريح تكون القيمة Null، ويمكن لـ finally تنفيذ التنظيف قبل مغادرة الدالة.' },
  'guide/closures': { title: 'Closures', summary: 'التقاط القيم من النطاق المحيط وربطها بعمر الدالة.', note: 'الـ Closure هي دالة تحتفظ بالوصول إلى القيم الموجودة في النطاق الذي أنشئت فيه، حتى عند استخدامها لاحقاً في مكان آخر.' },
  'guide/structs': { title: 'Structs والبيانات المنظمة', summary: 'تمثيل السجلات والبيانات المنظمة باستخدام Classes وMaps.', note: 'لا تحتاج Zera إلى كلمة struct منفصلة لتنظيم البيانات. استخدم Class عندما تحتاج سلوكاً وطرائق، أو Map عندما تحتاج سجلاً مرناً من المفاتيح والقيم.' },
  'guide/classes': { title: 'الأصناف ومحددات الوصول', summary: 'تعريف الأصناف والحقول والمنشئ ومحددات public وprotected وprivate.', note: 'يصف Class نوعاً من الكائنات يجمع البيانات والسلوك. استخدم visibility modifiers لتحديد الأجزاء التي يمكن الوصول إليها من خارج الصنف.' },
  'guide/objects': { title: 'الكائنات وإنشاؤها', summary: 'إنشاء instances باستخدام new وترتيب تهيئة الحقول وinit().', note: 'ينشئ new كائناً من Class. تُهيأ الحقول ثم يعمل init() إذا عرّفه الصنف، وبعد ذلك يصبح الكائن جاهزاً لاستدعاء methods.' },
  'guide/methods': { title: 'الطرائق', summary: 'Instance methods وbound methods وself.', note: 'الطريقة Method دالة مرتبطة بكائن. داخل الطريقة يشير self إلى الكائن الحالي، ويمكن حفظ bound method وتمريرها كقيمة قابلة للاستدعاء.' },
  'guide/inheritance': { title: 'الوراثة', summary: 'الوراثة المفردة باستخدام of وsuper وinstanceof.', note: 'تسمح الوراثة لصنف فرعي بإعادة استخدام سلوك صنف أساسي. استخدم super للوصول إلى سلوك الصنف الأساسي، وinstanceof للتحقق من العلاقة.' },
  'guide/modules': { title: 'الوحدات والمكتبات والحزم', summary: 'عزل النطاقات وتخزين الوحدات وترتيب البحث في stdlib والحزم.', note: 'تنظم Modules البرامج الكبيرة إلى ملفات ذات نطاقات مستقلة. تساعدك المكتبات والحزم على إعادة استخدام الوظائف دون نسخ الشيفرة.' },
  'guide/imports': { title: 'Imports', summary: 'صيغ استيراد الوحدات والملفات والمكتبات والأسماء الانتقائية.', note: 'يضيف import وحدة أو ملفاً إلى البرنامج. يمكن استخدام aliases أو استيراد أسماء محددة، مع إبقاء identifiers كما هي في الشيفرة.' },
  'guide/async-event-loop': { title: 'Async/Await وEvent Loop', summary: 'المهام غير المتزامنة والمؤقتات والإلغاء ومعالجة أخطاء المهام.', note: 'تسمح البرمجة غير المتزامنة بانتظار عملية دون تجميد بقية البرنامج. استخدم async لتعريف العملية وawait لانتظار نتيجتها، وفق APIs المتاحة في asyncio.' },
  'guide/error-handling': { title: 'معالجة الأخطاء', summary: 'استخدام try وcatch وfinally والاستثناءات المخصصة.', note: 'تعالج الاستثناءات الحالات غير العادية دون إنهاء البرنامج فوراً. ضع العملية في try، والتعامل مع الخطأ في catch، والتنظيف الضروري في finally.' },
  'guide/scope-and-lifetime': { title: 'النطاق والعمر', summary: 'النطاق المعجمي وعمر القيم والوحدات والكائنات.', note: 'يحدد scope أين يمكن استخدام الاسم. افهم حدود الكتلة والوحدة حتى لا تعتمد على اسم خارج مكانه، واترك Zera تدير عمر القيم التي لم تعد مستخدمة.' },
};

const arabicSectionTitles: Record<string, string> = {
  'const-rules': 'قواعد const', 'truthiness': 'قواعد Truthiness', 'operator-overview': 'المعاملات المدعومة',
  'expression-rules': 'قواعد تقييم التعبيرات', 'block-syntax': 'صياغة الكتل الصريحة', 'branching': 'if وelif وelse وmatch',
  'loop-forms': 'while وdo/while وfor/in', 'function-forms': 'الدوال المسماة والمجهولة وArrow Lambdas',
  'defaults-rest': 'القيم الافتراضية و...rest', 'return-rules': 'قواعد return', 'capture': 'التقاط القيم في Closure',
  'class-map': 'Classes وMaps', 'visibility': 'محددات الوصول وتهيئة الحقول', 'instantiation': 'دورة إنشاء الكائن',
  'method-dispatch': 'استدعاء الطرائق والمرجع المرتبط', 'inheritance': 'الصنف الفرعي والصنف الأساسي',
  'resolution': 'ترتيب البحث وعزل النطاق', 'import-forms': 'صيغ الاستيراد المدعومة', 'async-functions': 'الدوال والمهام غير المتزامنة',
  'timeouts': 'المهل والإلغاء والأخطاء غير المعالجة', 'exceptions': 'الاستثناءات والتنظيف المنظم', 'scope': 'النطاق المعجمي وعمر القيم',
};

const arabicReferenceMeta: Record<string, { title: string; summary: string; note: string }> = {
  'reference/types': { title: 'الأنواع والقيم', summary: 'الأنواع التي تنشئها برامج Zera وتجمعها وتقارنها وتمررها إلى الدوال.', note: 'يصف هذا المرجع السلوك الذي يراه مستخدم Zera عند التعامل مع القيم، وليس طريقة تخزينها الداخلية.' },
  'reference/syntax-rules': { title: 'قواعد الصياغة', summary: 'القواعد المعجمية وقواعد التعليقات والكتل والتعبيرات في Zera.', note: 'استخدم هذه الصفحة للتحقق من الصياغة الدقيقة عندما لا تكون متأكداً من شكل جملة أو تعبير.' },
  'reference/runtime-semantics': { title: 'دلالات التشغيل', summary: 'قواعد المساواة والتجزئة والحسابات والأخطاء كما تظهر أثناء تشغيل البرنامج.', note: 'تشرح هذه القواعد النتائج المتوقعة للعمليات والتفاعلات بين الأنواع، مع التركيز على السلوك العام القابل للملاحظة.' },
};

const arabicBuiltinMeta: Record<string, { title: string; summary: string; note: string }> = {
  'builtins/overview': { title: 'نظرة عامة على الدوال والطرائق المدمجة', summary: 'ملخص الدوال العامة والاستثناءات وطرائق Array وMap وString وRange.', note: 'هذا القسم مرجع سريع للأسماء المتاحة. افتح صفحة النوع أو الدالة للوصول إلى التوقيع والوصف والمثال.' },
  'builtins/global-functions': { title: 'الدوال العامة المدمجة', summary: 'مرجع الدوال العامة التي يمكن استدعاؤها مباشرة في برامج Zera.', note: 'تظهر أسماء الدوال والتواقيع كما تكتب في الشيفرة. لا تترجم أسماء المعاملات أو identifiers.' },
  'builtins/exceptions': { title: 'الاستثناءات المدمجة', summary: 'مرجع أصناف الاستثناءات وعلاقات الوراثة بينها.', note: 'استخدم أسماء الاستثناءات مع catch لتحديد الأخطاء التي يستطيع برنامجك التعامل معها.' },
  'builtins/array-methods': { title: 'طرائق Array', summary: 'مرجع الطرائق المتاحة على قيم Array.', note: 'تعمل هذه الطرائق على القوائم. راجع نوع القيمة والقيمة المعادة قبل تركيبها مع دوال أخرى.' },
  'builtins/map-methods': { title: 'طرائق Map', summary: 'مرجع الطرائق المتاحة على قواميس Map.', note: 'تساعدك هذه الطرائق على قراءة المفاتيح والقيم وتعديل Map أو المرور على محتواه.' },
  'builtins/string-methods': { title: 'طرائق String', summary: 'مرجع طرائق النصوص UTF-8 والاختصارات المرتبطة بها.', note: 'تحافظ الطرائق على قواعد UTF-8 الموثقة. استخدمها لمعالجة النصوص دون تغيير identifier أو اسم API.' },
  'builtins/range-methods': { title: 'طرائق Range', summary: 'مرجع الطرائق المتاحة على قيم Range.', note: 'تمثل Range تتابعاً حسابياً يمكن فحصه أو تحويله وفق السلوك الموضح في كل طريقة.' },
};

export function getLocalizedDocPage(page: DocPage, locale: Locale): DocPage {
  if (locale !== 'ar') return page;
  const builder = arabicSections[page.slug];
  if (!builder && !arabicGuideMeta[page.slug] && !arabicReferenceMeta[page.slug] && !arabicBuiltinMeta[page.slug]) return page;
  const metadata: Record<string, { title: string; summary: string }> = {
    'intro/what-is-zera': { title: 'ما هي Zera؟', summary: 'مدخل عملي إلى لغة Zera وما يمكنك بناؤه بها.' },
    'intro/installation': { title: 'التشغيل والإعداد', summary: 'طرق تجربة Zera محلياً أو عبر Playground.' },
    'intro/first-program': { title: 'برنامجك الأول', summary: 'اكتب وشغّل أول برنامج Zera، ثم أضف متغيراً ودالة.' },
    'intro/running-programs': { title: 'تشغيل البرامج وCLI', summary: 'أوامر zera وخيارات الفحص والتشخيص ورموز الخروج.' },
    'guide/variables': { title: 'المتغيرات', summary: 'تعريف القيم القابلة للتغيير والإسناد المتوازي في Zera.' },
    'guide/data-types': { title: 'أنواع البيانات', summary: 'الأنواع والقيم التي تتعامل معها برامج Zera.' },
    'guide/strings': { title: 'النصوص', summary: 'النصوص وUTF-8 وescaping وstring interpolation.' },
  };
  if (builder) return { ...page, ...metadata[page.slug], sections: builder(page) };
  const reference = arabicReferenceMeta[page.slug];
  const builtin = arabicBuiltinMeta[page.slug];
  if (reference || builtin) {
    const localized = reference || builtin;
    return {
      ...page,
      title: localized.title,
      summary: localized.summary,
      sections: page.sections.map((section, index) => ({
        ...section,
        title: arabicSectionTitles[section.id] || section.title,
        blocks: index === 0
          ? [{ type: 'callout' as const, title: 'شرح بالعربية', text: localized.note }, ...section.blocks]
          : section.blocks,
      })),
    };
  }
  const guide = arabicGuideMeta[page.slug];
  return {
    ...page,
    title: guide.title,
    summary: guide.summary,
    sections: page.sections.map((section, index) => ({
      ...section,
      title: arabicSectionTitles[section.id] || section.title,
      blocks: index === 0
        ? [{ type: 'callout' as const, title: 'شرح بالعربية', text: guide.note }, ...section.blocks]
        : section.blocks,
    })),
  };
}

export function getLocalizedDocPages(pages: DocPage[], locale: Locale): DocPage[] {
  return pages.map((page) => getLocalizedDocPage(page, locale));
}
