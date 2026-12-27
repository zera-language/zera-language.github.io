import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Boxes,
  Code2,
  Package,
  ShieldCheck,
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
          title: 'صياغة واضحة ومقروءة',
          desc: 'كتل برمجية نظيفة بدون فواصل منقوطة، مع دعم متكامل لترميز UTF-8 وتضمين النصوص.',
          to: '/docs/guide/variables',
          linkLabel: 'دليل الصياغة ←',
        },
        {
          icon: <Sparkles size={16} color="var(--accent)" />,
          title: 'حسابات دقيقة بلا حدود',
          desc: 'أرقام صحيحة تتوسع تلقائياً للأعداد الكبيرة دون فيضان أو فقدان للدقة.',
          to: '/docs/guide/data-types',
          linkLabel: 'أنواع البيانات ←',
        },
        {
          icon: <ShieldCheck size={16} color="var(--accent)" />,
          title: 'كائنية التوجه وضوابط وصول',
          desc: 'أصناف ووراثة وأغلفة دوال مع فرض فعلي لمحددات الوصول الخاصة والمحمية.',
          to: '/docs/guide/classes',
          linkLabel: 'البرمجة الكائنية ←',
        },
        {
          icon: <Boxes size={16} color="var(--accent)" />,
          title: 'قابلة للتضمين والتشغيل في المتصفح',
          desc: 'مصممة للعمل كبرنامج مستقل أو داخل تطبيقات C، مع تشغيل فوري عبر WebAssembly.',
          to: '/docs/intro/what-is-zera',
          linkLabel: 'تعرّف أكثر ←',
        },
      ]
    : [
        {
          icon: <Code2 size={16} color="var(--accent)" />,
          title: 'Clear, Readable Syntax',
          desc: 'Semicolon-free block structure, native UTF-8 text handling, and natural string interpolation.',
          to: '/docs/guide/variables',
          linkLabel: 'Language Guide →',
        },
        {
          icon: <Sparkles size={16} color="var(--accent)" />,
          title: 'Exact Large Numbers',
          desc: 'Seamless arbitrary-precision integer arithmetic when calculations grow beyond machine integers.',
          to: '/docs/guide/data-types',
          linkLabel: 'Data Types →',
        },
        {
          icon: <ShieldCheck size={16} color="var(--accent)" />,
          title: 'Objects, Closures & Safety',
          desc: 'First-class functions, inheritance, structured exceptions, and enforced member visibility.',
          to: '/docs/guide/classes',
          linkLabel: 'Classes & OOP →',
        },
        {
          icon: <Boxes size={16} color="var(--accent)" />,
          title: 'Portable & Embeddable',
          desc: 'Runs cleanly as a standalone language, embeds into host applications, and executes in WebAssembly.',
          to: '/docs/intro/what-is-zera',
          linkLabel: 'Learn More →',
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
          title: 'مدير الحزم (قريباً)',
          desc: 'منظومة مستقبلية لنشر الحزم وإدارة الاعتماديات، قيد التطوير حالياً.',
          to: '/packages',
          linkLabel: 'عرض الحالة ←',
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
          title: 'Package Manager (Coming Soon)',
          desc: 'Future registry and dependency tooling for sharing Zera libraries, currently under development.',
          to: '/packages',
          linkLabel: 'View Status →',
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

      {/* Short Introduction */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>{isAr ? 'ما هي لغة Zera؟' : 'Why Zera'}</h2>
          </div>
          <p className="intro-prose">
            {isAr
              ? 'صُممت Zera لتكون لغة حديثة واضحة الملامح: قواعد متسقة تحافظ على مقروئية الشيفرة، وسلوك وقت تشغيل صريح يقلل المفاجآت. سواء كنت تكتب سكريبتاً سريعاً أو تضيف لغة برمجة داخل تطبيقك، تمنحك Zera تجربة برمجية متوازنة بين البساطة والانضباط.'
              : 'Zera is designed around clarity over cleverness. Its syntax favors explicit blocks, predictable scoping, and straightforward types rather than hidden magic—giving developers a calm, productive language for standalone scripts, embedded scripting, and browser execution.'}
          </p>
        </div>
      </section>

      {/* Selected Language Features (4 cards) */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>{isAr ? 'خصائص مختارة' : 'Key Characteristics'}</h2>
            <p>
              {isAr
                ? 'ركائز أساسية تشكل تجربة البرمجة بلغة Zera.'
                : 'A focused set of design choices that shape the Zera developer experience.'}
            </p>
          </div>
          <div className="card-grid-2">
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
              <Link to="/docs/tutorials/getting-started">
                {isAr ? 'المزيد من الأمثلة ←' : 'More examples →'}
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
          <div className="card-grid-2">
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
