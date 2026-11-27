import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Search, SlidersHorizontal, Sparkles } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router'
import { categories, courses } from './HomePage'

export default function CoursesPage() {
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return courses.filter((course) => {
      const matchesCategory = category === 'All' || course.category === category
      const searchable = [course.code, course.title, course.category, course.description, ...course.skills].join(' ').toLowerCase()
      return matchesCategory && (!normalized || searchable.includes(normalized))
    })
  }, [category, query])

  return (
    <main className="courses-page">
      <header className="courses-nav">
        <Link to="/" className="brand" aria-label="Return to CSC Nambiyur homepage">
          <span className="brand-mark">CSC</span>
          <span>Computer Education <small>Nambiyur</small></span>
        </Link>
        <Link to="/" className="back-home"><ArrowLeft size={16} /> Back to story</Link>
      </header>

      <section className="courses-hero">
        <div className="course-orbit" aria-hidden="true" />
        <div className="container">
          <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><Sparkles size={14} /> Course explorer</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, ease: [0.22, 1, 0.36, 1] }}>
            Find the program<br /><em>built for your next step.</em>
          </motion.h1>
          <motion.p className="courses-intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .18 }}>
            Search all 19 CSC Nambiyur programs by skill, subject or course code—then compare only what matters to you.
          </motion.p>
        </div>
      </section>

      <section className="course-browser">
        <div className="container">
          <div className="browser-toolbar">
            <label className="course-search">
              <Search size={18} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Python, Tally, full stack..." />
            </label>
            <div className="result-count"><SlidersHorizontal size={15} /> {filtered.length} programs</div>
          </div>
          <div className="filters" role="tablist" aria-label="Filter courses by category">
            {categories.map((item) => (
              <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>
            ))}
          </div>

          <motion.div className="course-grid explorer-grid" layout>
            <AnimatePresence mode="popLayout">
              {filtered.map((course) => (
                <motion.article
                  layout
                  className="course-card"
                  key={course.code}
                  initial={{ opacity: 0, scale: .97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: .97 }}
                  transition={{ duration: .3 }}
                >
                  <div className="course-meta"><span>{course.code}</span><i>{course.duration}</i></div>
                  <div>
                    <p className="course-category">{course.category}</p>
                    <h3>{course.title}</h3>
                    <p className="course-description">{course.description}</p>
                  </div>
                  <div className="skill-row">{course.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
                  <a className="course-enquire" href={`https://wa.me/917010633411?text=${encodeURIComponent(`Hello CSC Nambiyur, I would like to know more about ${course.code} — ${course.title}.`)}`} target="_blank" rel="noreferrer">
                    Ask about this course <ArrowRight size={15} />
                  </a>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>

          {!filtered.length && (
            <div className="empty-courses">
              <Search size={28} />
              <h2>No exact match yet.</h2>
              <p>Try another skill or view every program.</p>
              <button onClick={() => { setQuery(''); setCategory('All') }}>Show all courses</button>
            </div>
          )}
        </div>
      </section>

      <footer className="courses-footer">
        <div className="container">
          <p>Not sure which course fits?</p>
          <a href="https://wa.me/917010633411" target="_blank" rel="noreferrer">Get free career counseling <ArrowRight size={17} /></a>
        </div>
      </footer>
    </main>
  )
}
