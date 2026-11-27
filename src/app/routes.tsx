import { createBrowserRouter } from 'react-router'
import CoursesPage from '../pages/CoursesPage'
import HomePage from '../pages/HomePage'

export const router = createBrowserRouter([
  { path: '/', Component: HomePage },
  { path: '/courses', Component: CoursesPage },
  { path: '*', Component: HomePage },
])
