import { Outlet } from 'react-router-dom'
import Loader from '../../shared/ui/loader'
import { Suspense } from 'react'

const AuthLayout = () => {
  return (
    <Suspense fallback={<Loader fullScreen={true} color="red" />}>
      <Outlet />
    </Suspense>
  )
}

export default AuthLayout