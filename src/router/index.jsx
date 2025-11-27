import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { allRoutes } from '../shared/constants'
import { privateLoader, publicLoader } from '../shared/utils'

// Layouts
const AuthLayout = lazy(() => import('../layouts/authLayout'))
const PrivateLayout = lazy(() => import('../layouts/privateLayout'))

// Public Routes
const Login = lazy(() => import('../app/public/auth/login'))
const ForgotPassword = lazy(() => import('../app/public/auth/forgotPassword'))
const ResetPassword = lazy(() => import('../app/public/auth/resetPassword'))

// Private Routes
// const Dashboard = lazy(() => import('../app/private/dashboard'))
const CourseManagement = lazy(() => import('../app/private/courseManagement'))
const StudentManagement = lazy(() => import('../app/private/studentManagement'))
const CourseGrade = lazy(() => import('../shared/components/course/cardSections/grade'))
const CourseSubject = lazy(() => import('../shared/components/course/cardSections/subject'))
const CourseTerm = lazy(() => import('../shared/components/course/cardSections/term'))
const CourseVideo = lazy(() => import('../shared/components/course/cardSections/video'))
const CourseResources = lazy(() => import('../shared/components/course/cardSections/resources'))
const ParentManagement = lazy(() => import('../app/private/parentManagement'))
const ContentManagement = lazy(() => import('../app/private/contentManagement'))
const SchoolManagement = lazy(() => import('../app/private/schoolManagement'))
const MyAccount = lazy(() => import('../app/private/myAccount'))
const Quiz = lazy(() => import('../app/private/quiz'))
const QuizCardList = lazy(() => import('../shared/components/quiz/cardList'))
const QuizDetails = lazy(() => import('../shared/components/quiz/details'))

export const routes = (queryClient) =>
  createBrowserRouter([
    {
      element: <AuthLayout />,
      loader: publicLoader,
      children: [
        { path: allRoutes.login, element: <Login /> },
        { path: allRoutes.forgotPassword, element: <ForgotPassword /> },
        { path: allRoutes.resetPassword, element: <ResetPassword /> },
        { path: '*', element: <Navigate to={allRoutes.login} /> }
      ]
    },
    {
      element: <PrivateLayout />,
      loader: () => privateLoader(queryClient),
      children: [
        // { path: allRoutes.dashboard, element: <Dashboard /> },
        { path: allRoutes.studentManagement, element: <StudentManagement /> },
        { path: allRoutes.parentManagement, element: <ParentManagement /> },
        { path: allRoutes.schoolManagement, element: <SchoolManagement /> },
        { path: allRoutes.courseManagement, element: <CourseManagement />,
          children: [
            { path: allRoutes.courseManagement, element: <CourseGrade /> },
            { path: allRoutes.courseSubjects, element: <CourseSubject /> },
            { path: allRoutes.courseTerms, element: <CourseTerm /> },
            { path: allRoutes.courseVideos, element: <CourseVideo /> },
            { path: allRoutes.courseResources, element: <CourseResources /> },
          ]
        },
        { path: allRoutes.contentManagement, element: <ContentManagement /> },
        { path: allRoutes.myAccount, element: <MyAccount /> },
        { path: allRoutes.quiz, element: <Quiz />,
          children: [
            { path: allRoutes.quiz, element: <QuizCardList /> },
            { path: allRoutes.quizDetails, element: <QuizDetails /> },
          ]
        }
        // { path: '*', element: <Navigate to={allRoutes.dashboard} /> }
      ]
    }
  ])
