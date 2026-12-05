import { motion, useReducedMotion } from "framer-motion"

export const EASE = [0.16, 1, 0.3, 1]

/**
 * Fade-and-rise a block the first time it scrolls into view.
 * Respects the user's reduced-motion preference.
 */
export const Reveal = ({
  as = "div",
  children,
  className,
  delay = 0,
  y = 26,
  amount = 0.25,
  once = true,
  ...rest
}) => {
  const reduceMotion = useReducedMotion()
  const Tag = motion[as] || motion.div

  return (
    <Tag
      initial={reduceMotion ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount }}
      transition={{
        duration: reduceMotion ? 0.01 : 0.7,
        delay: reduceMotion ? 0 : delay,
        ease: EASE,
      }}
      className={className}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/** Parent that staggers its StaggerItem children when it enters the viewport. */
export const StaggerGroup = ({
  children,
  className,
  delay = 0,
  stagger = 0.1,
  amount = 0.2,
  ...rest
}) => (
  <motion.div
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount }}
    variants={{
      hidden: {},
      visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
    }}
    className={className}
    {...rest}
  >
    {children}
  </motion.div>
)

/** Child of StaggerGroup. Extra motion props (e.g. whileHover) are forwarded. */
export const StaggerItem = ({ children, className, y = 22, ...rest }) => {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      variants={{
        hidden: reduceMotion ? { opacity: 1 } : { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: reduceMotion ? 0.01 : 0.6, ease: EASE },
        },
      }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  )
}
