import { PropsWithChildren } from 'react'
import { motion } from 'framer-motion'

type RevealListProps = PropsWithChildren<{ className?: string }>

export default function RevealList({ className, children }: RevealListProps) {
  return (
    <motion.ul
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-10%' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
      className={className}
    >
      {Array.isArray(children)
        ? children.map((child, i) => (
            <motion.li key={i} variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}>{child}</motion.li>
          ))
        : children}
    </motion.ul>
  )
}


