export type RobotSection =
  | 'hero'
  | 'tension'
  | 'solution'
  | 'programs'
  | 'journey'
  | 'proof'
  | 'stories'
  | 'contact'
  | 'footer'

export type RobotScene = {
  x: number
  y: number
  mobileX: number
  mobileY: number
  scale: number
  expression: 'curious' | 'empathetic' | 'focused' | 'proud' | 'listening' | 'inviting' | 'sleepy'
  helper: string
  href: string
}

export const robotScenes: Record<RobotSection, RobotScene> = {
  hero: {
    x: 0.82, y: 0.7, mobileX: 0.7, mobileY: 0.74, scale: 1,
    expression: 'curious', helper: 'Show me the programs', href: '/courses',
  },
  tension: {
    x: 0.86, y: 0.45, mobileX: 0.28, mobileY: 0.7, scale: 0.95,
    expression: 'empathetic', helper: 'See how CSC changes this', href: '#solution',
  },
  solution: {
    x: 0.85, y: 0.34, mobileX: 0.7, mobileY: 0.68, scale: 0.94,
    expression: 'focused', helper: 'Find a program for me', href: '/courses',
  },
  programs: {
    x: 0.14, y: 0.72, mobileX: 0.28, mobileY: 0.72, scale: 0.96,
    expression: 'curious', helper: 'Open all 19 programs', href: '/courses',
  },
  journey: {
    x: 0.2, y: 0.56, mobileX: 0.7, mobileY: 0.72, scale: 0.88,
    expression: 'focused', helper: 'Help me choose my first step', href: '#contact',
  },
  proof: {
    x: 0.86, y: 0.58, mobileX: 0.3, mobileY: 0.66, scale: 0.94,
    expression: 'proud', helper: 'Meet the people behind CSC', href: '#stories',
  },
  stories: {
    x: 0.86, y: 0.48, mobileX: 0.7, mobileY: 0.7, scale: 0.91,
    expression: 'listening', helper: 'Start your own story', href: '#contact',
  },
  contact: {
    x: 0.85, y: 0.27, mobileX: 0.3, mobileY: 0.66, scale: 0.94,
    expression: 'inviting', helper: 'Start free counseling', href: '#counseling-name',
  },
  footer: {
    x: 0.84, y: 0.74, mobileX: 0.7, mobileY: 0.72, scale: 0.84,
    expression: 'sleepy', helper: 'Back to the beginning', href: '#top',
  },
}

export function isRobotSection(value: string): value is RobotSection {
  return value in robotScenes
}
