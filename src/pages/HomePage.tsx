import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Boxes, Braces, Check, Code2, Download, Languages, Package, Play, Search, ShieldCheck, Sparkles, Terminal } from 'lucide-react';
import { ZeraLogo } from '../components/ZeraLogo';
import { ZeraCodeBlock } from '../components/ZeraCodeBlock';
import { apiMeta, showcaseExamples } from '../lib/apiData';
import { useAppContext } from '../i18n/I18nContext';

const featureData = [
  { icon: Code2, en: 'Readable syntax', ar: 'صياغة سهلة القراءة', enDesc: 'Explicit blocks, expressive control flow, and no ceremony around simple programs.', arDesc: 'كتل واضحة وتحكم تعبيري في سير التنفيذ دون تعقيد غير ضروري.', to: '/docs/guide/statements' },
  { icon: Languages, en: 'UTF-8 strings', ar: 'نصوص UTF-8', enDesc: 'Work with Unicode text, interpolation, raw strings, indexing, and practical string methods.', arDesc: 'تعامل مع النصوص العالمية وinterpolation وraw strings وطرائق النصوص.', to: '/docs/guide/strings' },
  { icon: Sparkles, en: 'Useful data types', ar: 'أنواع بيانات عملية', enDesc: 'Numbers, Arrays, Maps, Ranges, functions, classes, and modules for real programs.', arDesc: 'أعداد وقوائم وخرائط ونطاقات ودوال وأصناف ووحدات لبناء برامج فعلية.', to: '/docs/guide/data-types' },
  { icon: Braces, en: 'Functions that compose', ar: 'دوال قابلة لإعادة الاستخدام', enDesc: 'First-class functions, closures, defaults, rest parameters, and concise lambdas.', arDesc: 'دوال من الدرجة الأولى وClosures وقيم افتراضية و...rest وLambdas مختصرة.', to: '/docs/guide/functions' },
  { icon: ShieldCheck, en: 'Errors you can handle', ar: 'أخطاء يمكنك التعامل معها', enDesc: 'Use try, catch, finally, and typed exceptions to make failure paths explicit.', arDesc: 'استخدم try وcatch وfinally والاستثناءات المحددة لتنظيم حالات الفشل.', to: '/docs/guide/error-handling' },
  { icon: Boxes, en: 'A focused standard library', ar: 'مكتبة قياسية مركزة', enDesc: 'Explore modules for files, JSON, paths, math, time, randomness, and system utilities.', arDesc: 'استكشف وحدات الملفات وJSON والمسارات والرياضيات والوقت والعشوائية والنظام.', to: '/stdlib' },
];

export function HomePage() {
  const { locale } = useAppContext();
  const isAr = locale === 'ar';
  const heroExample = showcaseExamples[0] || { id: 'hello', code: 'print("Hello from Zera")', file: 'hello.zera' };
  const examples = showcaseExamples.slice(1, 3).filter(Boolean);
  const [activeExampleId, setActiveExampleId] = useState(examples[0]?.id || heroExample.id);
  const activeExample = examples.find((example) => example.id === activeExampleId) || examples[0] || heroExample;

  const learningPath = isAr
    ? [
        { number: '01', icon: BookOpen, title: 'ابدأ من الصفر', description: 'تعلم المفاهيم الأساسية خطوة بخطوة، من أول متغير إلى أول دالة.', to: '/docs/intro/first-program', action: 'ابدأ التعلم' },
        { number: '02', icon: Play, title: 'جرّب الفكرة', description: 'اكتب برنامج Zera وشغّله مباشرة في المتصفح عبر Playground.', to: '/playground', action: 'افتح Playground' },
        { number: '03', icon: Search, title: 'ارجع إلى المرجع', description: 'ابحث عن دالة أو طريقة أو قاعدة صياغة عندما تحتاج إلى إجابة دقيقة.', to: '/docs', action: 'تصفح المرجع' },
      ]
    : [
        { number: '01', icon: BookOpen, title: 'Start from zero', description: 'Learn the fundamentals progressively, from your first variable to your first function.', to: '/docs/intro/first-program', action: 'Start learning' },
        { number: '02', icon: Play, title: 'Try the idea', description: 'Write a Zera program and run it directly in your browser with the Playground.', to: '/playground', action: 'Open Playground' },
        { number: '03', icon: Search, title: 'Look it up', description: 'Find a function, method, or syntax rule when you need a precise answer.', to: '/docs', action: 'Browse reference' },
      ];

  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="container home-hero-grid">
          <div className="home-hero-copy">
            <div className="home-kicker"><ZeraLogo size={20} /><span>ZERA {apiMeta.version} · {isAr ? 'توثيق رسمي' : 'Official documentation'}</span></div>
            <h1>{isAr ? 'تعلم Zera. ابنِ برامج واضحة.' : 'Learn Zera. Build with clarity.'}</h1>
            <p className="home-hero-lead">{isAr ? 'Zera لغة برمجة عملية ذات صياغة واضحة، مصممة لتساعدك على تعلم البرمجة وكتابة البرامج القابلة للفهم باستخدام الدوال والبيانات والوحدات والمكتبة القياسية.' : 'Zera is a practical programming language with readable syntax, designed to help you learn programming and write understandable programs with functions, data, modules, and a focused standard library.'}</p>
            <div className="home-actions"><Link to="/docs/intro/first-program" className="btn btn-primary"><span>{isAr ? 'ابدأ التعلم' : 'Start learning'}</span><ArrowRight size={16} /></Link><Link to="/releases" className="btn"><Download size={15} /><span>{isAr ? `تنزيل v${apiMeta.version}` : `Download v${apiMeta.version}`}</span></Link><Link to="/playground" className="btn"><Play size={15} /><span>{isAr ? 'جرّب في المتصفح' : 'Try in the browser'}</span></Link></div>
            <div className="home-proof-row"><span><Check size={14} /> {isAr ? 'أمثلة قابلة للتشغيل' : 'Runnable examples'}</span><span><Check size={14} /> {isAr ? 'توثيق عربي وإنجليزي' : 'English & Arabic docs'}</span><span><Check size={14} /> {isAr ? 'مرجع API كامل' : 'Complete API reference'}</span></div>
          </div>
          <div className="home-hero-code"><div className="home-code-label"><span className="home-window-dots"><i /><i /><i /></span><span>{heroExample.file || 'hello.zera'}</span><span className="home-code-version">Zera {apiMeta.version}</span></div><ZeraCodeBlock code={heroExample.code} fileName="" lineNumbers runnable /></div>
        </div>
      </section>

      <section className="home-stats" aria-label={isAr ? 'حقائق عن Zera' : 'Zera at a glance'}><div className="container home-stats-grid"><div><strong>1.0.0</strong><span>{isAr ? 'إصدار اللغة الحالي' : 'current language version'}</span></div><div><strong>12</strong><span>{isAr ? 'وحدة قياسية' : 'standard modules'}</span></div><div><strong>40</strong><span>{isAr ? 'كلمة محجوزة' : 'reserved keywords'}</span></div><div><strong>326</strong><span>{isAr ? 'مثالاً تم التحقق منه' : 'verified examples'}</span></div></div></section>

      <section className="home-section home-section-tight"><div className="container"><div className="home-section-heading"><span className="home-section-eyebrow">{isAr ? 'مسار واضح' : 'A clear path'}</span><h2>{isAr ? 'كل ما تحتاجه للبدء' : 'Everything you need to get started'}</h2><p>{isAr ? 'تعلم، جرّب، ثم ارجع إلى المرجع عندما تحتاج إلى التفاصيل.' : 'Learn, experiment, and return to the reference when you need the details.'}</p></div><div className="home-path-grid">{learningPath.map((item) => { const Icon = item.icon; return <Link to={item.to} className="home-path-card" key={item.number}><div className="home-path-top"><span>{item.number}</span><Icon size={19} /></div><h3>{item.title}</h3><p>{item.description}</p><span className="home-card-link">{item.action}<ArrowRight size={14} /></span></Link>; })}</div></div></section>

      <section className="home-section home-section-muted"><div className="container"><div className="home-section-heading"><span className="home-section-eyebrow">{isAr ? 'لماذا Zera؟' : 'Why Zera?'}</span><h2>{isAr ? 'أدوات بسيطة، إمكانيات حقيقية' : 'Simple tools, real capabilities'}</h2><p>{isAr ? 'تجمع Zera بين أساسيات سهلة التعلم وميزات تساعدك على تنظيم برامج أكبر.' : 'Zera combines an approachable core with the features you need to organize larger programs.'}</p></div><div className="home-feature-grid">{featureData.map((feature) => { const Icon = feature.icon; return <article className="home-feature-card" key={feature.en}><div className="home-feature-icon"><Icon size={19} /></div><h3>{isAr ? feature.ar : feature.en}</h3><p>{isAr ? feature.arDesc : feature.enDesc}</p><Link to={feature.to}>{isAr ? 'اقرأ الدليل ←' : 'Read the guide →'}</Link></article>; })}</div></div></section>

      <section className="home-section"><div className="container home-example-layout"><div className="home-section-heading home-example-heading"><span className="home-section-eyebrow">{isAr ? 'في الممارسة' : 'In practice'}</span><h2>{isAr ? 'اكتب كوداً مفهوماً من أول يوم' : 'Write understandable code from day one'}</h2><p>{isAr ? 'شاهد كيف تتعاون الدوال والنطاقات والنصوص في برنامج صغير، ثم شغّل المثال بنفسك.' : 'See how functions, ranges, and strings work together in a small program, then run the example yourself.'}</p><Link to="/playground" className="btn btn-primary"><Terminal size={15} />{isAr ? 'افتح Playground' : 'Open Playground'}</Link></div><div className="home-example-panel"><div className="home-example-tabs">{examples.map((example) => <button type="button" key={example.id} className={activeExample.id === example.id ? 'active' : ''} onClick={() => setActiveExampleId(example.id)}>{example.title}</button>)}</div><ZeraCodeBlock code={activeExample.code} fileName={activeExample.file} lineNumbers runnable /></div></div></section>

      <section className="home-section home-section-muted"><div className="container"><div className="home-section-heading"><span className="home-section-eyebrow">{isAr ? 'استكشف المنظومة' : 'Explore the ecosystem'}</span><h2>{isAr ? 'من التعلم إلى البناء' : 'From learning to building'}</h2></div><div className="home-resource-grid"><Link to="/releases" className="home-resource-card"><Download size={21} /><div><h3>{isAr ? 'الإصدارات والتنزيل' : 'Releases & Downloads'}</h3><p>{isAr ? 'حمّل الإصدارات الرسمية لـ Windows وLinux وmacOS.' : 'Download official prebuilt binaries for Windows, Linux, and macOS.'}</p></div><ArrowRight size={16} /></Link><Link to="/docs" className="home-resource-card"><BookOpen size={21} /><div><h3>{isAr ? 'التوثيق' : 'Documentation'}</h3><p>{isAr ? 'دليل اللغة والمرجع والأمثلة العملية.' : 'Language guides, reference pages, and practical examples.'}</p></div><ArrowRight size={16} /></Link><Link to="/stdlib" className="home-resource-card"><Boxes size={21} /><div><h3>{isAr ? 'المكتبة القياسية' : 'Standard Library'}</h3><p>{isAr ? 'اكتشف الوحدات والدوال والطرائق المتاحة.' : 'Discover available modules, functions, and methods.'}</p></div><ArrowRight size={16} /></Link><Link to="/packages" className="home-resource-card"><Package size={21} /><div><h3>{isAr ? 'الحزم' : 'Packages'}</h3><p>{isAr ? 'تصفح الحزم والتكاملات المتاحة لـ Zera.' : 'Browse available Zera packages and integrations.'}</p></div><ArrowRight size={16} /></Link></div></div></section>

      <section className="home-final-cta"><div className="container home-final-inner"><div><span className="home-section-eyebrow">ZERA {apiMeta.version}</span><h2>{isAr ? 'جاهز لكتابة برنامجك الأول؟' : 'Ready to write your first program?'}</h2><p>{isAr ? 'ابدأ بالدرس الأول، أو افتح Playground وجرّب الفكرة مباشرة.' : 'Start with the first lesson, or open the Playground and try an idea immediately.'}</p></div><div className="home-actions"><Link to="/docs/intro/first-program" className="btn btn-primary">{isAr ? 'ابدأ الآن' : 'Get started'}<ArrowRight size={16} /></Link><Link to="/docs" className="btn">{isAr ? 'تصفح المرجع' : 'Browse the reference'}</Link></div></div></section>
    </main>
  );
}
