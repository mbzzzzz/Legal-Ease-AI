import { motion } from 'framer-motion'
// import GlowButton from './components/GlowButton'
import AnimatedCard from './components/AnimatedCard'
import MagneticButton from './components/MagneticButton'
import Logo from './components/Logo'
import GlassAurora from './components/GlassAurora'
import ContractBackground from './components/ContractBackground'
import SurveyBanner from './components/SurveyBanner'
import Footer from './components/Footer'

export default function App() {
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-white via-white to-white">
      <GlassAurora />
      <ContractBackground />
      
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6">
        <Logo />
        <MagneticButton
          label="Launch App"
          onClick={() => (window.location.href = '/app')}
          className="border-brand text-brand"
        />
      </header>

      <main className="mx-auto max-w-6xl px-4">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="glass rounded-3xl px-6 py-12 text-center md:px-8 md:py-14"
        >
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/60 px-4 py-2 text-xs text-neutral-600">
            <span className="h-2 w-2 rounded-full bg-brand" /> New — Contract analysis in seconds
          </div>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-neutral-900 md:text-6xl">
            <motion.span initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              Effortless contract analysis.
            </motion.span>
            <motion.span className="block accent" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
              Clarity in seconds.
            </motion.span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-neutral-600">
            Instant upload. Instant answers. Instant download.
          </p>
          <div className="mt-8 inline-block">
            <MagneticButton
              label="Launch App"
              onClick={() => {
                const main = document.querySelector('main')
                if (main) {
                  main.animate([
                    { opacity: 1, transform: 'translateY(0px)' },
                    { opacity: 0, transform: 'translateY(-6px)' },
                  ], { duration: 180, easing: 'ease-out' })
                }
                setTimeout(() => { window.location.href = '/app' }, 160)
              }}
              className="border-brand text-white bg-brand !border-none shadow-lg shadow-brand/30"
            />
          </div>
        </motion.section>

        <section className="mt-12 grid gap-3 sm:gap-4 md:grid-cols-3">
          {["Upload Contracts","AI-Powered Review","Get Instant Answers"].map((title) => (
            <AnimatedCard key={title} className="transition-transform hover:-translate-y-0.5" >
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-neutral-600">Beautiful motion, crystal-clear output, designed for speed and trust.</p>
            </AnimatedCard>
          ))}
        </section>

        <section className="mt-12 grid gap-4 md:grid-cols-3">
          <div className="glass rounded-2xl p-6">
            <div className="text-sm font-semibold">1. Upload your document</div>
            <p className="mt-2 text-sm text-neutral-600">Drag-and-drop or click to upload your contract as PDF.</p>
          </div>
          <div className="glass rounded-2xl p-6">
            <div className="text-sm font-semibold">2. Review instant AI analysis</div>
            <p className="mt-2 text-sm text-neutral-600">Risks and issues appear with animated clarity.</p>
          </div>
          <div className="glass rounded-2xl p-6">
            <div className="text-sm font-semibold">3. Download annotated file</div>
            <p className="mt-2 text-sm text-neutral-600">Export a clean, annotated PDF immediately.</p>
          </div>
        </section>

        <section className="mt-12">
          <div className="glass flex flex-col items-center justify-between gap-4 rounded-2xl p-6 text-center md:flex-row md:text-left">
            <div>
              <div className="text-lg font-semibold">Help shape LegalEase AI—fill out our user survey!</div>
              <p className="mt-1 text-sm text-neutral-600">Two minutes. Your feedback steers our roadmap.</p>
            </div>
            <a href="#" target="_blank" className="rounded-xl bg-brand px-5 py-2 text-sm font-medium text-white shadow-lg shadow-brand/20">Open Survey</a>
          </div>
        </section>

        <Footer />
      </main>
      
      <SurveyBanner />
    </div>
  )
}
