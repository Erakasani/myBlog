import { useState, useCallback, useMemo } from "react";
import Navbar from "@/components/Navbar";
import ScrollReveal from "@/components/ScrollReveal";
import SectionHeader from "@/components/SectionHeader";
import { ArrowRight, Copy, Check, Search, BookOpen, Code, FlaskConical, ExternalLink } from "lucide-react";

/* ── Data ── */
const researchCards = [
  { title: "Deep Learning for Software Engineering", desc: "Applying neural architectures to automate and improve software development workflows." },
  { title: "Refactoring Prediction Models", desc: "Using ML to predict when and where code refactoring will improve maintainability." },
  { title: "Code Quality Analysis", desc: "Static and dynamic analysis enhanced by deep learning classifiers." },
  { title: "AI-driven Development Tools", desc: "Building intelligent IDE extensions and code review assistants." },
];

const subjects = [
  { id: "java", name: "Java", tags: ["Beginner", "Exam Prep"], notes: ["JVM architecture & memory management", "OOP pillars: encapsulation, inheritance, polymorphism", "Collections framework — ArrayList, HashMap, TreeSet", "Exception handling & custom exceptions", "Multithreading basics"], programs: ["Hello World", "Fibonacci Series", "Binary Search Tree"], interview: ["What is JVM vs JRE vs JDK?", "Explain method overloading vs overriding", "How does garbage collection work?"] },
  { id: "html", name: "HTML", tags: ["Beginner"], notes: ["Document structure: DOCTYPE, head, body", "Semantic elements: header, nav, main, footer", "Forms & input types with validation", "Tables for tabular data", "Embedding media: images, video, audio"], programs: ["Basic webpage layout", "Registration form", "Media gallery"], interview: ["What are semantic HTML elements?", "Difference between div and section?", "What is the DOM?"] },
  { id: "css", name: "CSS", tags: ["Beginner", "Important"], notes: ["Box model: margin collapse, border-box", "Flexbox vs Grid layout", "Custom properties & theming", "Responsive design with clamp()", "Transitions & animations"], programs: ["Responsive navbar", "Card grid layout", "Dark mode toggle"], interview: ["Explain the CSS box model", "When to use Flexbox vs Grid?", "What are CSS custom properties?"] },
  { id: "javascript", name: "JavaScript", tags: ["Beginner", "Advanced"], notes: ["Closures, scope chains, event loop", "Promises, async/await patterns", "Array methods: map, filter, reduce", "DOM traversal & event delegation", "ES modules & destructuring"], programs: ["Todo App", "Fetch API wrapper", "Event delegation demo"], interview: ["What is a closure?", "Explain event bubbling", "var vs let vs const?"] },
  { id: "dbms", name: "DBMS", tags: ["Exam Prep", "Important"], notes: ["Relational model: tables, keys", "SQL: SELECT, JOIN, GROUP BY", "Normalization: 1NF through BCNF", "Indexing & query optimization", "ACID properties & transactions"], programs: ["CREATE & INSERT queries", "JOIN examples", "Stored procedures"], interview: ["What is normalization?", "Explain ACID properties", "Difference between DELETE and TRUNCATE?"] },
];

const publications = [
  { title: "Deep Learning Approaches for Automated Code Refactoring", desc: "Comprehensive survey of neural methods for identifying refactoring opportunities.", year: "2024" },
  { title: "Predicting Software Defects Using Convolutional Neural Networks", desc: "Novel CNN architecture for defect prediction from code metrics.", year: "2023" },
  { title: "AI-Assisted Code Review: A Comparative Study", desc: "Evaluating transformer-based models for automated code review suggestions.", year: "2023" },
  { title: "Image Processing Techniques for Document Digitization", desc: "Applying computer vision for OCR enhancement in academic documents.", year: "2022" },
];

const codeExamples = [
  { title: "Async/Await — Fetch API", lang: "javascript", code: `async function fetchUsers() {\n  try {\n    const res = await fetch('/api/users');\n    const data = await res.json();\n    return data;\n  } catch (err) {\n    console.error('Fetch failed:', err);\n  }\n}` },
  { title: "Java — Singleton Pattern", lang: "java", code: `public class Singleton {\n  private static volatile Singleton instance;\n  private Singleton() {}\n\n  public static Singleton getInstance() {\n    if (instance == null) {\n      synchronized (Singleton.class) {\n        if (instance == null)\n          instance = new Singleton();\n      }\n    }\n    return instance;\n  }\n}` },
  { title: "SQL — Indexed Query", lang: "sql", code: `CREATE INDEX idx_student_dept\n  ON students(department);\n\nSELECT s.name, d.dept_name\n  FROM students s\n  JOIN departments d ON s.dept_id = d.id\n WHERE s.gpa > 3.5\n ORDER BY s.name;` },
];

/* ── Components ── */
const CodeBlock = ({ code, title }: { code: string; title: string }) => {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <div className="flex items-center justify-between border-b border-border bg-secondary/50 px-4 py-2">
        <span className="text-xs font-medium text-muted-foreground">{title}</span>
        <button onClick={copy} className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground active:scale-95">
          {copied ? <><Check size={12} /> Copied!</> : <><Copy size={12} /> Copy</>}
        </button>
      </div>
      <pre className="overflow-x-auto bg-foreground/[0.03] p-4 text-sm leading-relaxed text-foreground dark:bg-background">
        <code>{code}</code>
      </pre>
    </div>
  );
};

const SubjectCard = ({ subject, onClick }: { subject: typeof subjects[0]; onClick: () => void }) => (
  <ScrollReveal>
    <button
      onClick={onClick}
      className="group w-full rounded-lg border border-border bg-card p-6 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md active:scale-[0.98]"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">{subject.name}</h3>
        <ArrowRight size={16} className="text-muted-foreground transition-transform group-hover:translate-x-1" />
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {subject.tags.map((t) => (
          <span key={t} className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            {t}
          </span>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{subject.notes.length} notes · {subject.programs.length} programs · {subject.interview.length} interview Q&A</p>
    </button>
  </ScrollReveal>
);

/* ── Page ── */
const Index = () => {
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [subjectTab, setSubjectTab] = useState<"notes" | "programs" | "interview">("notes");
  const [searchQuery, setSearchQuery] = useState("");
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const [contactErrors, setContactErrors] = useState<Record<string, string>>({});
  const [contactSuccess, setContactSuccess] = useState(false);

  const activeSubject = subjects.find((s) => s.id === selectedSubject);

  const filteredResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    const results: { type: string; subject: string; text: string }[] = [];
    subjects.forEach((s) => {
      s.notes.forEach((n) => { if (n.toLowerCase().includes(q)) results.push({ type: "Note", subject: s.name, text: n }); });
      s.programs.forEach((p) => { if (p.toLowerCase().includes(q)) results.push({ type: "Program", subject: s.name, text: p }); });
      s.interview.forEach((i) => { if (i.toLowerCase().includes(q)) results.push({ type: "Interview", subject: s.name, text: i }); });
    });
    codeExamples.forEach((c) => {
      if (c.title.toLowerCase().includes(q) || c.code.toLowerCase().includes(q))
        results.push({ type: "Code", subject: "", text: c.title });
    });
    return results.slice(0, 8);
  }, [searchQuery]);

  const handleContact = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!contactForm.name.trim()) errors.name = "Name is required";
    if (!contactForm.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactForm.email)) errors.email = "Valid email is required";
    if (!contactForm.message.trim() || contactForm.message.trim().length < 10) errors.message = "Message must be at least 10 characters";
    setContactErrors(errors);
    if (Object.keys(errors).length === 0) {
      setContactSuccess(true);
      setContactForm({ name: "", email: "", message: "" });
      setTimeout(() => setContactSuccess(false), 4000);
    }
  }, [contactForm]);

  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />

      {/* Hero */}
      <header className="mx-auto max-w-content px-6 pb-12 pt-20 md:pb-20 md:pt-32">
        <ScrollReveal>
          <h1 className="max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight text-foreground md:text-[56px]">
            Erakasani Lakshmi Prasanna
          </h1>
        </ScrollReveal>
        <ScrollReveal delay={0.06}>
          <p className="mt-4 text-lg font-medium text-muted-foreground md:text-xl">
            Assistant Professor · Deep Learning & Software Refactoring Researcher
          </p>
        </ScrollReveal>
        <ScrollReveal delay={0.12}>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground" style={{ textWrap: "pretty" }}>
            Building intelligent systems to improve software quality and developer productivity.
          </p>
        </ScrollReveal>
        <ScrollReveal delay={0.18}>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#teaching" className="inline-flex items-center gap-2 rounded-md border border-foreground bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-all duration-200 hover:bg-transparent hover:text-foreground active:scale-[0.97]">
              Explore Teaching <ArrowRight size={14} />
            </a>
            <a href="#research" className="inline-flex items-center gap-2 rounded-md border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-all duration-200 hover:bg-secondary active:scale-[0.97]">
              View Research
            </a>
          </div>
        </ScrollReveal>
      </header>

      {/* Positioning */}
      <section className="mx-auto max-w-content px-6 pb-16 md:pb-24">
        <div className="grid gap-8 md:grid-cols-3">
          {[
            "Bridging Deep Learning with Software Engineering workflows",
            "Transforming code quality using intelligent systems",
            "Research-driven teaching with practical coding applications",
          ].map((text, i) => (
            <ScrollReveal key={i} delay={i * 0.06}>
              <p className="text-base leading-relaxed text-muted-foreground">{text}</p>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Credibility strip */}
      <section className="border-y border-border">
        <div className="mx-auto flex max-w-content flex-wrap items-center justify-start gap-10 px-6 py-6 md:gap-16">
          {[
            { value: "4+", label: "Publications" },
            { value: "5+", label: "Subjects Taught" },
            { value: "Focus", label: "AI & Software Engineering" },
          ].map((s, i) => (
            <ScrollReveal key={i} delay={i * 0.05}>
              <div>
                <span className="text-2xl font-bold tabular-nums text-foreground">{s.value}</span>
                <span className="ml-2 text-sm text-muted-foreground">{s.label}</span>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-content space-y-20 px-6 py-20 md:space-y-28 md:py-28">
        {/* About */}
        <section id="about" className="scroll-mt-24">
          <SectionHeader title="About" id="about-header" />
          <ScrollReveal>
            <div className="mt-8 max-w-2xl space-y-4 text-base leading-[1.7] text-muted-foreground" style={{ textWrap: "pretty" }}>
              <p>
                Assistant Professor specializing in deep learning and software engineering. Focused on applying AI techniques to improve code quality, refactoring processes, and developer efficiency.
              </p>
              <div className="mt-6">
                <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-foreground">Research Interests</h3>
                <div className="flex flex-wrap gap-2">
                  {["Deep Learning", "Software Refactoring", "AI in Software Engineering", "Image Processing"].map((r) => (
                    <span key={r} className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground">{r}</span>
                  ))}
                </div>
              </div>
              <div className="mt-6">
                <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-foreground">Teaching Philosophy</h3>
                <p>Simplifying complex concepts through structured learning and practical coding.</p>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* Featured */}
        <section>
          <SectionHeader title="Featured" id="featured" />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { icon: FlaskConical, title: "Featured Research", desc: "Deep Learning for automated code refactoring", link: "#research" },
              { icon: BookOpen, title: "Featured Teaching", desc: "Java — Object-Oriented Programming module", link: "#teaching" },
              { icon: Code, title: "Featured Code", desc: "Async/Await patterns with Fetch API", link: "#code" },
            ].map((f, i) => (
              <ScrollReveal key={i} delay={i * 0.06}>
                <a href={f.link} className="group block rounded-lg border border-border bg-card p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-md active:scale-[0.98]">
                  <f.icon size={20} className="text-primary" />
                  <h3 className="mt-3 font-semibold text-foreground">{f.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
                </a>
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* Research */}
        <section id="research" className="scroll-mt-24">
          <SectionHeader title="Research" id="research-header" />
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {researchCards.map((r, i) => (
              <ScrollReveal key={i} delay={i * 0.05}>
                <div className="rounded-lg border border-border p-6 transition-all duration-200 hover:border-primary/30">
                  <h3 className="font-semibold text-foreground">{r.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* Teaching */}
        <section id="teaching" className="scroll-mt-24">
          <SectionHeader title="Teaching Hub" id="teaching-header" />

          {/* Search */}
          <ScrollReveal>
            <div className="relative mt-8 max-w-md">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search notes, code, topics…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              {filteredResults.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-10 mt-1 rounded-lg border border-border bg-background p-2 shadow-lg">
                  {filteredResults.map((r, i) => (
                    <div key={i} className="rounded-md px-3 py-2 text-sm hover:bg-secondary">
                      <span className="mr-2 text-xs font-medium text-primary">{r.type}</span>
                      {r.subject && <span className="mr-2 text-xs text-muted-foreground">{r.subject} ·</span>}
                      <span className="text-foreground">{r.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </ScrollReveal>

          {!selectedSubject ? (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {subjects.map((s) => (
                <SubjectCard key={s.id} subject={s} onClick={() => { setSelectedSubject(s.id); setSubjectTab("notes"); }} />
              ))}
            </div>
          ) : (
            <ScrollReveal>
              <div className="mt-8">
                <button onClick={() => setSelectedSubject(null)} className="mb-4 text-sm font-medium text-primary transition-colors hover:text-primary/80 active:scale-[0.97]">
                  ← Back to subjects
                </button>
                <h3 className="text-xl font-semibold text-foreground">{activeSubject?.name}</h3>
                <div className="mt-4 flex gap-1 border-b border-border">
                  {(["notes", "programs", "interview"] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setSubjectTab(tab)}
                      className={`border-b-2 px-4 py-2 text-sm font-medium capitalize transition-colors ${
                        subjectTab === tab
                          ? "border-primary text-primary"
                          : "border-transparent text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {tab === "interview" ? "Interview Q&A" : tab}
                    </button>
                  ))}
                </div>
                <ul className="mt-6 space-y-3">
                  {(subjectTab === "notes" ? activeSubject?.notes : subjectTab === "programs" ? activeSubject?.programs : activeSubject?.interview)?.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-foreground">
                      <span className="mt-1.5 block h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          )}
        </section>

        {/* Code Library */}
        <section id="code" className="scroll-mt-24">
          <SectionHeader title="Code Library" id="code-header" />
          <div className="mt-8 space-y-6">
            {codeExamples.map((ex, i) => (
              <ScrollReveal key={i} delay={i * 0.05}>
                <CodeBlock code={ex.code} title={ex.title} />
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* Publications */}
        <section id="publications" className="scroll-mt-24">
          <SectionHeader title="Publications" id="publications-header" />
          <div className="mt-8 space-y-0">
            {publications.map((pub, i) => (
              <ScrollReveal key={i} delay={i * 0.04}>
                <div className="group flex items-start gap-4 border-b border-border py-5 transition-colors hover:bg-secondary/30">
                  <span className="mt-0.5 shrink-0 text-xs font-medium tabular-nums text-muted-foreground">{pub.year}</span>
                  <div>
                    <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">{pub.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{pub.desc}</p>
                  </div>
                  <ExternalLink size={14} className="mt-1 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* Resources */}
        <section id="resources" className="scroll-mt-24">
          <SectionHeader title="Student Resources" id="resources-header" />
          <ScrollReveal>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {["Notes", "Assignments", "Lab Materials"].map((type) => (
                <div key={type} className="rounded-lg border border-border p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
                  <h3 className="font-semibold text-foreground">{type}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">Browse {type.toLowerCase()} organized by subject and topic.</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {subjects.map((s) => (
                      <span key={s.id} className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground">{s.name}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </section>

        {/* Contact */}
        <section id="contact" className="scroll-mt-24">
          <SectionHeader title="Contact" id="contact-header" />
          <ScrollReveal>
            <form onSubmit={handleContact} className="mt-8 max-w-md space-y-4" noValidate>
              <div>
                <input
                  type="text"
                  placeholder="Name"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  className={`w-full rounded-lg border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring ${contactErrors.name ? "border-destructive" : "border-border"}`}
                />
                {contactErrors.name && <p className="mt-1 text-xs text-destructive">{contactErrors.name}</p>}
              </div>
              <div>
                <input
                  type="email"
                  placeholder="Email"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  className={`w-full rounded-lg border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring ${contactErrors.email ? "border-destructive" : "border-border"}`}
                />
                {contactErrors.email && <p className="mt-1 text-xs text-destructive">{contactErrors.email}</p>}
              </div>
              <div>
                <textarea
                  placeholder="Message"
                  rows={4}
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  className={`w-full resize-none rounded-lg border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring ${contactErrors.message ? "border-destructive" : "border-border"}`}
                />
                {contactErrors.message && <p className="mt-1 text-xs text-destructive">{contactErrors.message}</p>}
              </div>
              <button type="submit" className="rounded-md border border-foreground bg-foreground px-6 py-2.5 text-sm font-medium text-background transition-all duration-200 hover:bg-transparent hover:text-foreground active:scale-[0.97]">
                Send Message
              </button>
              {contactSuccess && (
                <p className="text-sm font-medium text-primary">Your message has been sent successfully.</p>
              )}
            </form>
          </ScrollReveal>
        </section>
      </div>

      {/* Footer */}
      <footer className="border-t border-border py-10 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Erakasani Lakshmi Prasanna. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Index;
