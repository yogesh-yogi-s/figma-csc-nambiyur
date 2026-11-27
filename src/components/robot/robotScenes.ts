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
    x: 0.86, y: 0.73, mobileX: 0.82, mobileY: 0.78, scale: 1,
    expression: 'curious', helper: 'Show me the programs', href: '/courses',
  },
  tension: {
    x: 0.91, y: 0.45, mobileX: 0.84, mobileY: 0.76, scale: 0.95,
    expression: 'empathetic', helper: 'See how CSC changes this', href: '#solution',
  },
  solution: {
    x: 0.9, y: 0.34, mobileX: 0.83, mobileY: 0.74, scale: 0.94,
    expression: 'focused', helper: 'Find a program for me', href: '/courses',
  },
  programs: {
    x: 0.1, y: 0.72, mobileX: 0.84, mobileY: 0.76, scale: 0.96,
    expression: 'curious', helper: 'Open all 19 programs', href: '/courses',
  },
  journey: {
    x: 0.2, y: 0.56, mobileX: 0.84, mobileY: 0.77, scale: 0.88,
    expression: 'focused', helper: 'Help me choose my first step', href: '#contact',
  },
  proof: {
    x: 0.9, y: 0.58, mobileX: 0.84, mobileY: 0.74, scale: 0.94,
    expression: 'proud', helper: 'Meet the people behind CSC', href: '#stories',
  },
  stories: {
    x: 0.91, y: 0.48, mobileX: 0.84, mobileY: 0.75, scale: 0.91,
    expression: 'listening', helper: 'Start your own story', href: '#contact',
  },
  contact: {
    x: 0.9, y: 0.27, mobileX: 0.84, mobileY: 0.72, scale: 0.94,
    expression: 'inviting', helper: 'Start free counseling', href: '#counseling-name',
  },
  footer: {
    x: 0.9, y: 0.76, mobileX: 0.84, mobileY: 0.79, scale: 0.84,
    expression: 'sleepy', helper: 'Back to the beginning', href: '#top',
  },
}

export function isRobotSection(value: string): value is RobotSection {
  return value in robotScenes
}
