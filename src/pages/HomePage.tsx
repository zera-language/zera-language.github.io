import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Boxes,
  Braces,
  Code2,
  Cpu,
  ExternalLink,
  Languages,
  Lock,
  Package,
  Puzzle,
  ShieldAlert,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { useState } from 'react';
import { ZeraLogo } from '../components/ZeraLogo';
import { ZeraCodeBlock } from '../components/ZeraCodeBlock';
import { apiMeta, showcaseExamples } from '../lib/apiData';
import { useAppContext } from '../i18n/I18nContext';

export function HomePage() {
  const { t, locale } = useAppContext();
  const isAr = locale === 'ar';

  const heroEx = showcaseExamples[0];
  const samplePool = [showcaseExamples[2], showcaseExamples[1]].filter(Boolean);
  const [activeExampleId, setActiveExampleId] = useState(samplePool[0]?.id || 'match-loops');
  const activeEx = samplePool.find((e) => e.id === activeExampleId) || samplePool[0] || heroEx;

  const features = isAr
    ? [
        {
          icon: <Code2 size={16} color="var(--accent)" />,
          title: 'صياغة واضحة دون فواصل منقوطة',
          desc: 'كتل برمجية صريحة بـ `: ... end` مع `match/case` و`do/while` وتعليقات `#* ... *#` المتداخلة.',
          to: '/docs/guide/statements',
          linkLabel: 'دليل الجمل ←',
        },
        {
          icon: <Languages size={16} color="var(--accent)" />,
          title: 'دعم أصيل لـ UTF-8 والنصوص',
          desc: 'معرّفات عالمية متعددة اللغات، وفهرسة وتقطيع حسب الحرف، وتضمين `${expr}` والسلاسل الخام.',
          to: '/docs/guide/strings',
          linkLabel: 'دليل النصوص ←',
        },
        {
          icon: <Sparkles size={16} color="var(--accent)" />,
          title: 'أعداد كبيرة وتراكيب بيانات غنية',
          desc: 'حسابات دقيقة للأعداد الصحيحة مهما كبرت مع الأعداد العشرية والقوائم والخرائط والنطاقات `..` و`...`.',
          to: '/docs/guide/data-types',
          linkLabel: 'أنواع البيانات ←',
        },
        {
          icon: <Braces size={16} color="var(--accent)" />,
          title: 'دوال وإغلاقات مرنة',
          desc: 'دوال من الدرجة الأولى ودوال مجهولة وإغلاقات معجّمية وقيم افتراضية ومعامل الباقي `...rest`.',
          to: '/docs/guide/functions',
          linkLabel: 'الدوال والإغلاقات ←',
        },
        {
          icon: <Lock size={16} color="var(--accent)" />,
          title: 'برمجة كائنية وضوابط وصول',
          desc: 'أصناف ووراثة بـ `of` واستدعاء `super` مع تطبيق فعلي لمحددات `public` و`protected` و`private`.',
          to: '/docs/guide/classes',
          linkLabel: 'الأصناف والكائنات ←',
        },
        {
          icon: <ShieldAlert size={16} color="var(--accent)" />,
          title: 'استثناءات مهيكلة ونظام وحدات',
          desc: 'كتل `try/catch/finally` ونظام `async/await` مع Event Loop ومكتبة قياسية من 12 وحدة وتضمين سهل.',
          to: '/docs/guide/error-handling',
          linkLabel: 'معالجة الأخطاء ←',
        },
      ]
    : [
        {
          icon: <Code2 size={16} color="var(--accent)" />,
          title: 'Clean Block Syntax',
          desc: 'Semicolon-free `: ... end` blocks, pattern matching with `match/case`, `do/while` loops, and nested `#* ... *#` comments.',
          to: '/docs/guide/statements',
          linkLabel: 'Control Flow →',
        },
        {
          icon: <Languages size={16} color="var(--accent)" />,
          title: 'Native UTF-8 & Strings',
          desc: 'Unicode identifiers, codepoint-aware indexing and slicing, `${expr}` string interpolation, and backtick raw strings.',
          to: '/docs/guide/strings',
          linkLabel: 'Strings & UTF-8 →',
        },
        {
          icon: <Sparkles size={16} color="var(--accent)" />,
          title: 'Arbitrary-Precision & Collections',
          desc: 'Exact large-integer arithmetic without overflow alongside floats, dynamic arrays, hash maps, and `..` / `...` ranges.',
          to: '/docs/guide/data-types',
          linkLabel: 'Data Types →',
        },
        {
          icon: <Braces size={16} color="var(--accent)" />,
          title: 'First-Class Functions & Closures',
          desc: 'Higher-order functions, concise lambdas, lexical closures, default parameter values, and `...rest` variadic arguments.',
          to: '/docs/guide/functions',
          linkLabel: 'Functions & Closures →',
        },
        {
          icon: <Lock size={16} color="var(--accent)" />,
          title: 'OOP & Visibility Controls',
          desc: 'Classes, single inheritance with `of`, `super` calls, and runtime-enforced `public`, `protected`, and `private` members.',
          to: '/docs/guide/classes',
          linkLabel: 'Classes & OOP →',
        },
        {
          icon: <ShieldAlert size={16} color="var(--accent)" />,
          title: 'Exceptions, Modules & C Plugins',
          desc: 'Structured `try/catch/finally`, Event Loop `async/await`, isolated modules, a 12-module standard library, native C plugins, and clean C embedding.',
          to: '/docs/guide/error-handling',
          linkLabel: 'Error Handling →',
        },
      ];

  const ecosystem = isAr
    ? [
        {
          icon: <BookOpen size={16} color="var(--accent)" />,
          title: 'التوثيق الكامل',
          desc: 'مرجع شامل لتعلم أساسيات اللغة وقواعدها وبنيتها والمكتبات خطوة بخطوة.',
          to: '/docs',
          linkLabel: 'تصفح التوثيق ←',
        },
        {
          icon: <Boxes size={16} color="var(--accent)" />,
          title: 'المكتبة القياسية',
          desc: 'وحدات جاهزة للرياضيات والملفات والبيانات والوقت والتنسيق والتعامل مع النظام.',
          to: '/stdlib',
          linkLabel: 'استكشف الوحدات ←',
        },
        {
          icon: <Terminal size={16} color="var(--accent)" />,
          title: 'ساحة التجربة WebAssembly',
          desc: 'اكتب شيفرة Zera ونفّذها مباشرة في المتصفح دون الحاجة لتثبيت أي أدوات.',
          to: '/playground',
          linkLabel: 'افتح ساحة التجربة ←',
        },
        {
          icon: <Package size={16} color="var(--accent)" />,
          title: 'مدير الحزم (zpm)',
          desc: 'أداة zpm مدمجة لتنزيل الحزم داخل zera_packages/ وبناء الإضافات الأصلية تلقائياً.',
          to: '/packages',
          linkLabel: 'استعراض الحزم ←',
        },
        {
          icon: <Puzzle size={16} color="var(--accent)" />,
          title: 'إضافات المحررات (VS Code و Antigravity)',
          desc: 'إضافة رسمية لتلوين الشيفرة والمقتطفات وتشغيل الملفات والتشخيص الفوري أثناء الكتابة.',
          to: '/docs/intro/editors',
          linkLabel: 'دليل المحررات ←',
        },
        {
          icon: <Cpu size={16} color="var(--accent)" />,
          title: 'التضمين عبر C99 والإضافات الأصلية',
          desc: 'ترويسة C واحدة (`include/zera.h`) لتضمين الآلة الافتراضية وبناء مكتبات أصلية سريعة.',
          to: '/docs/embedding/c-api-overview',
          linkLabel: 'دليل التضمين ←',
        },
      ]
    : [
        {
          icon: <BookOpen size={16} color="var(--accent)" />,
          title: 'Documentation',
          desc: 'Step-by-step guides, language specification, and practical examples.',
          to: '/docs',
          linkLabel: 'Read Docs →',
        },
        {
          icon: <Boxes size={16} color="var(--accent)" />,
          title: 'Standard Library',
          desc: 'Built-in modules for math, files, JSON, paths, time, randomness, and system utilities.',
          to: '/stdlib',
          linkLabel: 'Browse Stdlib →',
        },
        {
          icon: <Terminal size={16} color="var(--accent)" />,
          title: 'WebAssembly Playground',
          desc: 'Write and execute real Zera programs directly inside your browser.',
          to: '/playground',
          linkLabel: 'Open Playground →',
        },
        {
          icon: <Package size={16} color="var(--accent)" />,
          title: 'Package Manager (zpm)',
          desc: 'Built-in zpm CLI to fetch packages into zera_packages/ and build native extensions.',
          to: '/packages',
          linkLabel: 'Browse Packages →',
        },
        {
          icon: <Puzzle size={16} color="var(--accent)" />,
          title: 'Editor Extensions (VS Code & Antigravity)',
          desc: 'Syntax highlighting, async/lambda snippets, file runner, and live parser diagnostics.',
          to: '/docs/intro/editors',
          linkLabel: 'Editor Setup →',
        },
        {
          icon: <Cpu size={16} color="var(--accent)" />,
          title: 'C99 Embedding & Plugins',
          desc: 'Single-header C99 API (`include/zera.h`) to embed the VM or build native shared plugins.',
          to: '/docs/embedding/c-api-overview',
          linkLabel: 'Embedding API →',
        },
      ];

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-grid">
            <div>
              <div className="hero-eyebrow">
                <ZeraLogo size={22} />
                <span>ZERA {apiMeta.version}</span>
              </div>
              <h1>
                {isAr
                  ? 'لغة برمجة واضحة، عملية، ومصممة للبساطة.'
                  : 'A clear, practical language built for simplicity.'}
              </h1>
              <p className="hero-lead">
                {isAr
                  ? 'تجمع Zera بين سهولة القراءة ودقة التنفيذ، مع دعم مباشر للنصوص العالمية والأعداد الكبيرة والبرمجة الكائنية وتشغيل WebAssembly.'
                  : 'Zera pairs readable syntax with predictable behavior, built-in arbitrary-precision integers, structured error handling, and effortless embedding. Write clean programs without ceremony.'}
              </p>
              <div className="hero-cta">
                <Link to="/docs/intro/first-program" className="btn btn-primary">
                  <span>{t.actions.getStarted}</span>
                  <ArrowRight size={15} />
                </Link>
                <Link to="/docs" className="btn">
                  <BookOpen size={15} />
                  <span>{t.actions.documentation}</span>
                </Link>
                <Link to="/playground" className="btn">
                  <Terminal size={15} />
                  <span>{t.actions.openPlayground}</span>
                </Link>
              </div>
            </div>

            <div>
              <ZeraCodeBlock
                code={heroEx.code}
                fileName={heroEx.file}
                lineNumbers
                runnable
              />
            </div>
          </div>
        </div>
      </section>

      {/* Quick start: give new users a concrete path before the deeper manual. */}
      <section className="section">
        <div className="container">
          <div className="quickstart-panel">
            <div>
              <h2>{isAr ? 'ابدأ خلال دقيقة' : 'Start in a minute'}</h2>
              <p>
                {isAr
                  ? 'ثبّت الأدوات من المستودع، شغّل أول ملف، ثم انتقل إلى ساحة التجربة إذا أردت البدء دون إعداد محلي.'
                  : 'Build the native toolchain, run your first file, or use the browser playground when you want to experiment without local setup.'}
              </p>
              <div className="hero-cta" style={{ marginBottom: 0 }}>
                <Link to="/docs/intro/installation" className="btn btn-primary">
                  {isAr ? 'تعليمات التثبيت' : 'Installation guide'}
                </Link>
                <Link to="/docs/intro/first-program" className="btn">
                  {isAr ? 'البرنامج الأول' : 'First program'}
                </Link>
                <Link to="/playground" className="btn">
                  {isAr ? 'جرّب دون تثبيت' : 'Try without installing'}
                </Link>
              </div>
            </div>
            <pre className="quickstart-command"><code>{`git clone https://github.com/zera-language/zera.git\ncd zera\nmake\n./build/bin/zera hello.zera`}</code></pre>
          </div>
        </div>
      </section>

      {/* Short Introduction */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>{isAr ? 'عن لغة Zera' : 'About Zera'}</h2>
          </div>
          <p className="intro-prose">
            {isAr
              ? 'Zera لغة برمجة حديثة عالية المستوى مصممة لتجمع بين بساطة الكتابة وقوة الأداء وسهولة التضمين داخل التطبيقات. تعمل مباشرةً لكتابة البرامج والسكربتات المستقلة، أو كلغة مدمجة مع تطبيقات C/C++، أو داخل المتصفح عبر WebAssembly.'
              : 'Zera is a modern, high-level programming language built to combine readable syntax, predictable runtime behavior, and seamless C/C++ embedding. Use it for standalone programs and scripts, embedded application logic, native extensions, or direct execution in WebAssembly.'}
          </p>
        </div>
      </section>

      {/* Language Features */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>{isAr ? 'خصائص اللغة' : 'Language Features'}</h2>
            <p>
              {isAr
                ? 'المزايا الأساسية المتوفرة في لغة Zera لتطوير تطبيقات واضحة وقابلة للتوسع.'
                : 'Core language capabilities built into Zera for writing expressive, reliable programs.'}
            </p>
          </div>
          <div className="card-grid-3">
            {features.map((item) => (
              <div key={item.title} className="card">
                <h3>
                  {item.icon}
                  <span>{item.title}</span>
                </h3>
                <p style={{ marginBottom: '12px' }}>{item.desc}</p>
                <Link to={item.to} style={{ fontSize: '13.5px', fontWeight: 500 }}>
                  {item.linkLabel}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Code Example Showcase */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>{isAr ? 'Zera في الممارسة' : 'Zera in Practice'}</h2>
            <p>
              {isAr
                ? 'جرّب تشغيل هذه الأمثلة مباشرة أو انتقل إلى ساحة التجربة لاختبار أفكارك.'
                : 'Explore practical language patterns below, or experiment freely in the Playground.'}
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {samplePool.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  className={`btn btn-sm ${activeEx.id === ex.id ? 'btn-primary' : ''}`}
                  onClick={() => setActiveExampleId(ex.id)}
                >
                  {ex.title}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '16px', fontSize: '13.5px' }}>
              <Link to="/docs/guide/variables">
                {isAr ? 'استكشاف الدليل ←' : 'Explore Guide →'}
              </Link>
              <Link to="/playground">
                {isAr ? 'ساحة التجربة ←' : 'Try in Playground →'}
              </Link>
            </div>
          </div>

          <ZeraCodeBlock code={activeEx.code} fileName={activeEx.file} lineNumbers runnable />
        </div>
      </section>

      {/* Ecosystem Overview */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>{isAr ? 'منظومة Zera' : 'Ecosystem'}</h2>
            <p>
              {isAr
                ? 'كل ما تحتاجه لتعلم اللغة واستكشاف وحداتها وتجربتها.'
                : 'Everything you need to learn, explore, and run Zera.'}
            </p>
          </div>
          <div className="card-grid-3">
            {ecosystem.map((item) => (
              <div key={item.title} className="card">
                <h3>
                  {item.icon}
                  <span>{item.title}</span>
                </h3>
                <p style={{ marginBottom: '12px' }}>{item.desc}</p>
                <Link to={item.to} style={{ fontSize: '13.5px', fontWeight: 500 }}>
                  {item.linkLabel}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Editor Extensions Showcase */}
      <section className="section">
        <div className="container">
          <div className="quickstart-panel">
            <div>
              <h2>
                {isAr
                  ? 'إضافات المحررات (VS Code & Antigravity IDE)'
                  : 'Editor Extensions (VS Code & Antigravity IDE)'}
              </h2>
              <p>
                {isAr
                  ? 'تلوين كامل لبنية Zera (async/await، دوال السهم =>، السلاسل النصية وتداخلها، الأصناف والاستثناءات)، مع مقتطفات ذكية، تشغيل مباشر، وفحص فوري للأخطاء النحوية عبر `zera --check --json`.'
                  : 'Full TextMate grammar (async/await, arrow lambdas =>, string interpolation, classes, exceptions), snippets, one-click runner, and live parser diagnostics powered by `zera --check --json`.'}
              </p>
              <div className="hero-cta" style={{ marginBottom: 0 }}>
                <Link to="/docs/intro/editors" className="btn btn-primary">
                  <Puzzle size={15} />
                  <span>{isAr ? 'دليل إعداد المحررات' : 'Editor Setup Guide'}</span>
                </Link>
                <a
                  href="https://github.com/zera-language/editors"
                  target="_blank"
                  rel="noreferrer"
                  className="btn"
                >
                  <span>{isAr ? 'مستودع الإضافات' : 'Editors Repository'}</span>
                  <ExternalLink size={14} />
                </a>
              </div>
            </div>
            <pre className="quickstart-command"><code>{`git clone https://github.com/zera-language/editors.git\ncd editors/vscode\ncode --install-extension zera-language-1.1.0.vsix\nantigravity-ide --install-extension zera-language-1.1.0.vsix`}</code></pre>
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="section" style={{ borderBottom: 'none' }}>
        <div className="container">
          <div className="cta-panel">
            <div>
              <h2 style={{ margin: '0 0 6px', fontSize: '1.4rem' }}>
                {isAr ? 'مستعد للبدء مع Zera؟' : 'Ready to get started with Zera?'}
              </h2>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                {isAr
                  ? 'ابدأ بأول برنامج لك أو افتح التوثيق لاستكشاف اللغة بالكامل.'
                  : 'Write your first program in minutes or explore the full language manual.'}
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <Link to="/docs/intro/first-program" className="btn btn-primary">
                <span>{t.actions.getStarted}</span>
                <ArrowRight size={15} />
              </Link>
              <Link to="/docs" className="btn">
                <BookOpen size={15} />
                <span>{t.actions.documentation}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
