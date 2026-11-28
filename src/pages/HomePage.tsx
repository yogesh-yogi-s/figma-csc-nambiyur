import { FormEvent, useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowDown,
  Award,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  ExternalLink,
  Camera,
  Laptop,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Star,
  Sparkles,
  Target,
  Users,
  X,
} from 'lucide-react'
import { AnimatePresence, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { Link } from 'react-router'

type Course = {
  code: string
  title: string
  duration: string
  category: string
  description: string
  skills: string[]
}

export const courses: Course[] = [
  { code: 'DCA · Tally', title: 'Diploma in Computer Application', duration: '6 Months', category: 'Accounting & Tally', description: 'Accounting and office automation for the needs of modern organisations.', skills: ['MS Office', 'TallyPrime', 'Accounting'] },
  { code: 'DCA · Programming', title: 'Diploma in Computer Application', duration: '6 Months', category: 'Programming & IT', description: 'A practical entry into programming and object-oriented application development.', skills: ['C++', 'Python', 'MS Office'] },
  { code: 'ADAD', title: 'Advanced Diploma in AI & Data Science', duration: '4 Months', category: 'Data & AI', description: 'Future-ready foundations in artificial intelligence and data science.', skills: ['AI', 'Data Science', 'Analytics'] },
  { code: 'ADDA', title: 'Advanced Diploma in Data Analytics', duration: '4 Months', category: 'Data & AI', description: 'Analyze and visualize data for effective, evidence-led decision making.', skills: ['Analytics', 'Visualization', 'Insights'] },
  { code: 'DCC', title: 'Diploma in Cloud Computing', duration: '4 Months', category: 'Programming & IT', description: 'A strong foundation in cloud services, storage, clustering and deployment.', skills: ['Cloud', 'Storage', 'Deployment'] },
  { code: 'DBDA', title: 'Diploma in Big Data Analytics', duration: '4 Months', category: 'Data & AI', description: 'Manage, process and visualize large datasets with modern data tools.', skills: ['Hadoop', 'Spark', 'SQL'] },
  { code: 'DFJD', title: 'Diploma in Full Stack Java Developer', duration: '4 Months', category: 'Full Stack', description: 'End-to-end Java web development across front-end, back-end and databases.', skills: ['Java', 'Web Apps', 'Database'] },
  { code: 'DFPD', title: 'Diploma in Full Stack Python Developer', duration: '4 Months', category: 'Full Stack', description: 'Build complete modern websites using Python and web frameworks.', skills: ['Python', 'Front-end', 'Back-end'] },
  { code: 'HDFD', title: 'Honours Diploma in Full Stack Developer', duration: '1 Year', category: 'Full Stack', description: 'Advanced problem-solving, web frameworks and database management.', skills: ['MERN/MEAN', 'Projects', 'DBMS'] },
  { code: 'DPFD', title: 'Diploma in PHP Full Stack Developer', duration: '4 Months', category: 'Full Stack', description: 'Create dynamic websites and full-stack applications with PHP.', skills: ['PHP', 'Web Apps', 'Database'] },
  { code: 'ADMS', title: 'Advanced Diploma in MERN / MEAN Stack', duration: '4 Months', category: 'Full Stack', description: 'Modern JavaScript development for responsive, scalable web applications.', skills: ['MongoDB', 'React/Angular', 'Node.js'] },
  { code: 'HDCA · Programming', title: 'Honours Diploma in Computer Application', duration: '1 Year', category: 'Programming & IT', description: 'A software-industry pathway into programming, design and web development.', skills: ['Programming', 'Web', 'Graphics'] },
  { code: 'HDCA · Tally', title: 'Honours Diploma in Computer Application', duration: '1 Year', category: 'Accounting & Tally', description: 'Programming and computerised accounting in one career-focused course.', skills: ['TallyPrime', 'Programming', 'GST'] },
  { code: 'CCA · TallyPrime', title: 'Certified Course in TallyPrime', duration: '3 Months', category: 'Accounting & Tally', description: 'Professional accounting and GST through live, industry-based simulations.', skills: ['TallyPrime', 'GST', 'Live Projects'] },
  { code: 'CCAE', title: 'Certified Course in Advanced Excel', duration: '2 Months', category: 'Office & Design', description: 'Advanced Excel functions and macro programming for professional reporting.', skills: ['Excel', 'Macros', 'Reporting'] },
  { code: 'ADCA', title: 'Advanced Diploma in Computer Application', duration: '6 Months', category: 'Programming & IT', description: 'Java and Python foundations for software, web, data and app careers.', skills: ['Java', 'Python', 'OOP'] },
  { code: 'ADPP', title: 'Advanced Diploma in Professional Programming', duration: '4 Months', category: 'Programming & IT', description: 'Advanced programming techniques for effective internet applications.', skills: ['C', 'Data Structures', 'Python'] },
  { code: 'ADJP', title: 'Advanced Diploma in Java Programming', duration: '4 Months', category: 'Programming & IT', description: 'Build the skills required for robust enterprise application development.', skills: ['Java', 'OOP', 'Enterprise Apps'] },
  { code: 'DMO', title: 'Diploma in MS Office', duration: '4 Months', category: 'Office & Design', description: 'Master Word, Excel, PowerPoint and practical office productivity.', skills: ['Word', 'Excel', 'PowerPoint'] },
]

const testimonials = [
  {
    name: 'Yogesh',
    course: 'HDFD',
    quote: 'The CSC class provides quality education with well-structured teaching methods. The faculty delivers lessons effectively, making concepts easy to understand. The learning environment is positive and supportive, helping students stay engaged. Overall, it’s a great place for learning and improving skills.',
    href: 'https://g.co/kgs/znBDSYT',
  },
  {
    name: 'Nethra',
    course: 'HDFD',
    quote: 'I had a great learning experience in CSC Nambiyur. The faculties are well knowledged and make learning more fun. Their motive is to provide good practical knowledge on computer. They care for each aspirant and make them understand even a single topic.',
    href: 'https://g.co/kgs/9tsEmMy',
  },
  {
    name: 'Kamali',
    course: 'HDFD',
    quote: 'I am currently studying at CSC and learning Full Stack Development. This course has been really helpful in enriching my knowledge and improving my coding skills. The teaching approach is practical and easy to follow, which makes learning more effective.',
    href: 'https://maps.app.goo.gl/o4XveN67N4TJrw6L6',
  },
]

export const categories = ['All', 'Programming & IT', 'Full Stack', 'Data & AI', 'Accounting & Tally', 'Office & Design']

function Reveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const cameraY = useTransform(scrollYProgress, [0, 0.5, 1], reducedMotion ? [0, 0, 0] : [58, 0, -34])
  const cameraRotateX = useTransform(scrollYProgress, [0, 0.5, 1], reducedMotion ? [0, 0, 0] : [5, 0, -2])
  const cameraRotateY = useTransform(scrollYProgress, [0, 0.5, 1], reducedMotion ? [0, 0, 0] : [delay % 0.2 ? -1.4 : 1.4, 0, 0])

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ y: cameraY, rotateX: cameraRotateX, rotateY: cameraRotateY, transformPerspective: 1200 }}
      initial={{ opacity: 0, filter: 'blur(10px)', scale: 0.97 }}
      whileInView={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

function CinematicHero() {
  const heroRef = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()
  const pointerX = useMotionValue(50)
  const pointerY = useMotionValue(42)
  const glowX = useSpring(pointerX, { stiffness: 45, damping: 18 })
  const glowY = useSpring(pointerY, { stiffness: 45, damping: 18 })
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const contentY = useTransform(scrollYProgress, [0, 1], [0, reducedMotion ? 0 : -130])
  const contentScale = useTransform(scrollYProgress, [0, 1], [1, reducedMotion ? 1 : 0.88])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0])
  const orbitRotate = useTransform(scrollYProgress, [0, 1], [0, reducedMotion ? 0 : 72])
  const orbitScale = useTransform(scrollYProgress, [0, 1], [1, reducedMotion ? 1 : 1.35])

  return (
    <section
      ref={heroRef}
      className="hero"
      id="top"
      data-robot-section="hero"
      onPointerMove={(event) => {
        if (reducedMotion) return
        const bounds = event.currentTarget.getBoundingClientRect()
        pointerX.set(((event.clientX - bounds.left) / bounds.width) * 100)
        pointerY.set(((event.clientY - bounds.top) / bounds.height) * 100)
      }}
    >
      <motion.div
        className="hero-light"
        aria-hidden="true"
        style={{
          background: useTransform(
            [glowX, glowY],
            ([x, y]) => `radial-gradient(circle at ${x}% ${y}%, rgba(245,158,11,.16), transparent 34%)`,
          ),
        }}
      />
      <div className="hero-grain" aria-hidden="true" />
      <div className="star-field" aria-hidden="true">{Array.from({ length: 28 }, (_, index) => <i key={index} />)}</div>
      <motion.div className="orbital" aria-hidden="true" style={{ rotate: orbitRotate, scale: orbitScale }}>
        <span /><span />
      </motion.div>
      <motion.div className="container hero-content" style={{ y: contentY, scale: contentScale, opacity: contentOpacity }}>
        <motion.p className="eyebrow" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .25, duration: .7 }}>
          <Sparkles size={14} /> Computer education, reimagined in Nambiyur
        </motion.p>
        <h1>
          <span><motion.i initial={{ y: '110%', rotate: 2 }} animate={{ y: 0, rotate: 0 }} transition={{ delay: .35, duration: 1, ease: [0.16, 1, 0.3, 1] }}>Your future in tech</motion.i></span>
          <span className="gold-line"><motion.i initial={{ y: '110%', rotate: -2 }} animate={{ y: 0, rotate: 0 }} transition={{ delay: .5, duration: 1, ease: [0.16, 1, 0.3, 1] }}>starts right here.</motion.i></span>
        </h1>
        <motion.div className="hero-bottom" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .85, duration: .8 }}>
          <p>Industry-relevant programming, data, accounting and office skills—taught through practical learning, right here in Nambiyur.</p>
          <motion.a className="primary-button" href="#story" whileHover={{ y: -4, scale: 1.03 }} whileTap={{ scale: .97 }}>
            Start Your Story <ArrowRight size={18} />
          </motion.a>
        </motion.div>
      </motion.div>
      <motion.a className="scroll-cue" href="#story" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.35 }}>
        Scroll to discover <motion.span animate={reducedMotion ? {} : { y: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity }}><ArrowDown size={15} /></motion.span>
      </motion.a>
    </section>
  )
}

function Metric({ value, label, suffix = '' }: { value: number; label: string; suffix?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!inView) return
    const started = performance.now()
    const duration = 1400
    let frame = 0
    const tick = (now: number) => {
      const progress = Math.min((now - started) / duration, 1)
      setCount(Math.round(value * (1 - Math.pow(1 - progress, 3))))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, value])

  const display = value === 250000 ? `${(count / 100000).toFixed(2)}L` : value === 5 ? (count ? '5.0' : '0.0') : count

  return (
    <div ref={ref} className="metric">
      <div className="metric-value">{display}{suffix}</div>
      <p>{label}</p>
    </div>
  )
}

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const featuredCourses = courses.filter((course) => ['HDFD', 'ADCA', 'CCA · TallyPrime'].includes(course.code))

  function submitCounseling(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const message = `Hello CSC Nambiyur, I would like free career counseling.%0AName: ${encodeURIComponent(String(form.get('name')))}%0APhone: ${encodeURIComponent(String(form.get('phone')))}%0AInterested in: ${encodeURIComponent(String(form.get('interest')))}`
    setSubmitted(true)
    window.open(`https://wa.me/917010633411?text=${message}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <main>
      <motion.header className="nav-wrap" initial={{ opacity: 0, x: '-50%', y: -30 }} animate={{ opacity: 1, x: '-50%', y: 0 }} transition={{ delay: .08, duration: .75, ease: [0.16, 1, 0.3, 1] }}>
        <nav className="nav-shell">
          <a href="#top" className="brand" aria-label="CSC Nambiyur home">
            <span className="brand-mark">CSC</span>
            <span>Computer Education <small>Nambiyur</small></span>
          </a>
          <div className="nav-links">
            <a href="#story">Story</a>
            <Link to="/courses">Programs</Link>
            <a href="#journey">Journey</a>
            <a href="#contact">Contact</a>
          </div>
          <motion.a className="nav-cta" href="#contact" whileHover={{ scale: 1.03, x: 2 }} whileTap={{ scale: 0.98 }}>
            Book Free Counseling <ArrowRight size={15} />
          </motion.a>
          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">
            {menuOpen ? <X /> : <Menu />}
          </button>
        </nav>
        <AnimatePresence>
          {menuOpen && (
            <motion.div className="mobile-menu" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
              <a onClick={() => setMenuOpen(false)} href="#story">Story<ChevronRight size={17} /></a>
              <Link onClick={() => setMenuOpen(false)} to="/courses">Programs<ChevronRight size={17} /></Link>
              <a onClick={() => setMenuOpen(false)} href="#journey">Journey<ChevronRight size={17} /></a>
              <a onClick={() => setMenuOpen(false)} href="#contact">Contact<ChevronRight size={17} /></a>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <CinematicHero />

      <section className="section tension" id="story" data-robot-section="tension">
        <div className="container">
          <Reveal><p className="section-index">01 / The tension</p></Reveal>
          <div className="tension-grid">
            <Reveal className="tension-title">
              <h2 data-robot-target="tension-heading">Talent is everywhere.<br /><em>Opportunity shouldn’t feel far away.</em></h2>
            </Reveal>
            <Reveal className="tension-copy" delay={0.12}>
              <p>Too many learners are left with outdated theory, too little lab confidence, and the belief that a serious tech career begins only after leaving home.</p>
              <p className="muted">CSC Nambiyur was introduced to change that equation—making quality, practical computer education accessible to rural youth.</p>
            </Reveal>
          </div>
          <Reveal className="story-image">
            <img src="/images/csc-lab-story.png" alt="A student learning in a focused computer lab environment" />
            <div className="image-caption"><span>Confidence begins at the keyboard.</span><span>Nambiyur · Tamil Nadu</span></div>
          </Reveal>
        </div>
      </section>

      <section className="section solution" id="solution" data-robot-section="solution">
        <div className="container split-layout">
          <div className="sticky-copy">
            <p className="section-index">02 / The turning point</p>
            <h2>Learn by doing.<br />Grow with guidance.</h2>
            <p>From first click to final project, every learner gets the environment, structure and human support to move forward with confidence.</p>
            <a className="text-link" href="#programs">Explore all programs <ArrowRight size={17} /></a>
          </div>
          <div className="pillar-stack">
            {[
              { icon: <Users />, number: '01', title: 'Personal attention', copy: 'Small batch sizes help every student receive individual guidance and support.' },
              { icon: <Laptop />, number: '02', title: 'Practical lab learning', copy: 'Modern infrastructure, live simulations and real-world projects turn theory into capability.' },
              { icon: <Award />, number: '03', title: 'Recognized certification', copy: 'Industry-relevant certifications strengthen job prospects and make progress visible.' },
              { icon: <Target />, number: '04', title: 'Career direction', copy: 'Mentorship, placement support and guidance help learners build a clearer future in IT.' },
            ].map((pillar, index) => (
              <Reveal key={pillar.number} delay={index * 0.05}>
                <article className="pillar-card">
                  <div className="pillar-top"><span>{pillar.icon}</span><i>{pillar.number}</i></div>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.copy}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section programs" id="programs" data-robot-section="programs">
        <div className="container">
          <Reveal className="section-head">
            <div><p className="section-index">03 / The craft</p><h2>Choose your<br />way forward.</h2></div>
            <p>Three standout pathways to begin exploring. The complete catalog now lives in a focused course finder, built for easy comparison.</p>
          </Reveal>
          <div className="featured-course-stage">
            <div className="featured-track" aria-hidden="true">
              <span>Featured pathways</span><i /><span>Practical learning</span><i /><span>Career-ready skills</span>
            </div>
            <div className="featured-course-grid">
              {featuredCourses.map((course, index) => (
                <motion.article
                  className="course-card"
                  key={course.code}
                  initial={{ opacity: 0, y: 38, rotate: index === 1 ? 0 : index === 0 ? -1.5 : 1.5 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: .7, delay: index * .12, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -10, rotate: 0, transition: { duration: .25 } }}
                >
                  <div className="course-meta"><span>{course.code}</span><i>{course.duration}</i></div>
                  <div>
                    <p className="course-category">{course.category}</p>
                    <h3>{course.title}</h3>
                    <p className="course-description">{course.description}</p>
                  </div>
                  <div className="skill-row">{course.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
                </motion.article>
              ))}
            </div>
          </div>
          <Reveal className="course-explorer-link" delay={0.18}>
            <Link to="/courses">
              <span className="explorer-icon"><Compass size={24} /></span>
              <span><small>All 19 programs</small>Open the course explorer</span>
              <ArrowRight size={22} />
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="section journey" id="journey" data-robot-section="journey">
        <div className="container">
          <Reveal className="section-head">
            <div><p className="section-index">04 / The journey</p><h2>From unsure<br />to unstoppable.</h2></div>
            <p>A four-stage pathway designed to turn curiosity into practical, career-ready momentum.</p>
          </Reveal>
          <div className="journey-line">
            {[
              ['01', 'Career Counseling', 'Find the course that fits your interests, starting point and goals.'],
              ['02', 'Hands-On Lab Mastery', 'Learn through guided practice in a modern, supportive lab environment.'],
              ['03', 'Real-World Projects', 'Apply your skills through live simulations and practical project work.'],
              ['04', 'Certification & Career Launch', 'Complete your recognized certification and move ahead with career guidance.'],
            ].map(([number, title, copy], index) => (
              <Reveal className="journey-step" key={number} delay={index * 0.1}>
                <span className="step-dot">{number}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section proof" id="proof" data-robot-section="proof">
        <div className="container">
          <Reveal><p className="section-index">05 / Proof in motion</p><h2 className="proof-heading">Small-town access.<br /><span>Serious ambition.</span></h2></Reveal>
          <div className="metrics-grid">
            <Metric value={2024} label="CSC Education introduced to Nambiyur" />
            <Metric value={19} suffix="+" label="Career-focused programs in the catalog" />
            <Metric value={5} label="Rating across the featured student stories" />
            <Metric value={250000} suffix="+" label="Tally learners trained, as cited in the course curriculum" />
          </div>
        </div>
      </section>

      <section className="section voices" id="stories" data-robot-section="stories">
        <div className="container">
          <Reveal><p className="section-index">06 / Human stories</p></Reveal>
          <div className="leadership-grid">
            <Reveal className="founder-portrait">
              <img src="/images/founder.png" alt="Mr. T. Iyamperumal, founder of CSC Education" />
              <span>Founder · CSC Education</span>
            </Reveal>
            <Reveal className="founder-story" delay={0.1}>
              <div className="quote-mark">“</div>
              <h2>Education should make opportunity feel closer.</h2>
              <p>Mr. T. Iyamperumal is the visionary Founder of CSC Education in Nambiyur, Tamil Nadu. With a deep passion for teaching and technology, he established CSC to provide affordable, high-quality computer education to rural students.</p>
              <strong>Mr. T. Iyamperumal</strong>
            </Reveal>
          </div>
          <Reveal className="branch-story">
            <div className="branch-portraits">
              <img src="/images/mohamed-habzar.jpeg" alt="Mr. Mohamed Habzar, Branch Head" />
              <img src="/images/safrin.jpeg" alt="Mrs. Safrin, co-founder of CSC Nambiyur" />
            </div>
            <div>
              <p className="section-index">The Nambiyur chapter</p>
              <h3>Led locally. Built for local ambition.</h3>
              <p>Mr. Mohamed Habzar and Mrs. Safrin introduced CSC Education to Nambiyur in 2024. Their mission is to transform lives through digital education, bridge the digital divide in rural India, and give every learner the knowledge, confidence and skills to succeed in today’s tech-driven world.</p>
              <div className="name-pills"><span>Mr. Mohamed Habzar · Branch Head</span><span>Mrs. Safrin · Co-founder</span></div>
            </div>
          </Reveal>
          <div className="testimonial-head"><h2>In their own words.</h2><a href="https://maps.app.goo.gl/7PE1RUpeRSsNKqaSA" target="_blank" rel="noreferrer">All Google reviews <ExternalLink size={15} /></a></div>
          <div className="testimonial-grid">
            {testimonials.map((item, index) => (
              <Reveal key={item.name} delay={index * 0.08}>
                <article className="testimonial">
                  <div className="stars">{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={15} fill="currentColor" />)}</div>
                  <blockquote>“{item.quote}”</blockquote>
                  <footer><span>{item.name}<small>{item.course} student</small></span><a href={item.href} target="_blank" rel="noreferrer" aria-label={`Read ${item.name}'s review`}><ArrowRight size={18} /></a></footer>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section closing" id="contact" data-robot-section="contact">
        <div className="container">
          <Reveal><p className="section-index">07 / Your next chapter</p><h2>Let’s create<br /><em>your story.</em></h2></Reveal>
          <div className="contact-grid">
            <Reveal className="contact-details">
              <p>Tell us where you want to go. We’ll help you find the right first step with free career counseling.</p>
              <div className="contact-actions">
                <a href="tel:+917010633411"><Phone size={19} /><span>Call us<small>+91 70106 33411</small></span></a>
                <a href="https://wa.me/917010633411" target="_blank" rel="noreferrer"><MessageCircle size={19} /><span>WhatsApp<small>Start a conversation</small></span></a>
                <a href="https://www.google.com/maps/dir/?api=1&destination=11.355166862351043,77.31931428227846" target="_blank" rel="noreferrer"><MapPin size={19} /><span>Visit the branch<small>Kumar Jewelry Complex, First Floor, Nambiyur 638458, Erode, Tamil Nadu, India</small></span></a>
              </div>
              <div className="timing-note"><BookOpen size={18} /><span><strong>Planning your visit?</strong> Call the branch to confirm today’s counseling and batch timings.</span></div>
            </Reveal>
            <Reveal delay={0.12}>
              <form className="counseling-form" onSubmit={submitCounseling}>
                <div className="form-kicker"><span>Free counseling request</span><span>01—03</span></div>
                <label>Your name<input id="counseling-name" required name="name" placeholder="How should we address you?" /></label>
                <label>Phone number<input required name="phone" type="tel" placeholder="+91" /></label>
                <label>What are you interested in?
                  <select name="interest" defaultValue="">
                    <option value="" disabled>Select an area</option>
                    {categories.slice(1).map((category) => <option key={category}>{category}</option>)}
                    <option>Not sure yet — I need guidance</option>
                  </select>
                </label>
                <button type="submit">{submitted ? <><Check size={18} /> Opened in WhatsApp</> : <>Request a callback <ArrowRight size={18} /></>}</button>
                <small>Submitting opens WhatsApp with your details. No data is stored on this website.</small>
              </form>
            </Reveal>
          </div>
        </div>
      </section>

      <footer className="site-footer" data-robot-section="footer">
        <div className="container footer-grid">
          <div className="brand footer-brand"><span className="brand-mark">CSC</span><span>Computer Education <small>Nambiyur</small></span></div>
          <p>Affordable, industry-relevant computer education for Nambiyur’s next generation.</p>
          <div className="socials">
            <a href="tel:+917010633411" aria-label="Call CSC Nambiyur"><Phone size={17} /></a>
            <a href="https://wa.me/917010633411" target="_blank" rel="noreferrer" aria-label="WhatsApp CSC Nambiyur"><MessageCircle size={17} /></a>
            <a href="https://www.instagram.com/csc_nambiyur?igsh=MXFoejJjb3Ewazhlaw==" target="_blank" rel="noreferrer" aria-label="Instagram"><Camera size={17} /></a>
          </div>
        </div>
        <div className="container footer-bottom"><span>© 2025 CSC Nambiyur. All rights reserved.</span><span>kinginfotechcsc@gmail.com</span></div>
      </footer>
    </main>
  )
}
