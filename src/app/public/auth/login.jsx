import { useEffect, useState } from 'react';
import { Shield, Mail } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { login } from '../../../api/auth';
import Input from '../../../shared/ui/input';
import { allRoutes } from '../../../shared/constants';
import Button from '../../../shared/ui/button';
import { showToaster } from '../../../shared/utils';
import Logo from '../../../assets/images/spongein-logo.svg';

const Login = () => {
  const queryClient = useQueryClient()
  const navigate = useNavigate();
  const {
    setValue,
    register,
    handleSubmit,
    formState: { errors }
  } = useForm()

  const [isRemember, setIsRemember] = useState(false)

  const { mutate, isPending } = useMutation({
    mutationKey: ['loginMutation'],
    mutationFn: login,
    onSuccess: ({ data }) => {
      if (data?.data?.accessToken && data?.data?.refreshToken) {
        queryClient.clear()
        localStorage.setItem('accessToken', data?.data?.accessToken)
        localStorage.setItem('refreshToken', data?.data?.refreshToken)
        showToaster({ msg: data?.message, eType: 's' })
        navigate(allRoutes?.studentManagement)
      }
    }
  })

  const onSubmit = (data) => {
    if (isRemember === true) {
      localStorage.setItem('isRmbMe', data)
    } else {
      localStorage.removeItem('isRmbMe')
    }
    mutate(data)
  }

  const toggleRemember = () => {
    setIsRemember(prev => !prev)
  }

  useEffect(() => {
    const rmbMeData = localStorage.removeItem('isRmbMe')

    if (rmbMeData && rmbMeData !== undefined && rmbMeData !== null) {
      if (Object.keys(rmbMeData).length > 0) {
        setIsRemember(true)
        setValue('sEmailOrUsername', rmbMeData && rmbMeData?.sEmailOrUsername)
        setValue('sPassword', rmbMeData && rmbMeData?.sPassword)
      }
    }
  }, [setValue])

  return (
    <div className="min-h-screen bg-[#0B0A0A] flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <img src={Logo} alt="Logo" className="max-w-[180px] mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-200 mb-2">Welcome back!</h2>
          <p className="text-gray-300">Sign in to access your admin panel</p>
        </div>
        <div className="bg-[#151414] rounded-2xl shadow-xl p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Input label="Username Or Email Address" placeholder="Enter username or email address" labelClassName="!text-gray-200" inputClassName="!bg-[#201E1E] !border-[#4F4A4A] !text-white focus:!border-white focus:!ring-0" icon={Mail} {...register("sEmailOrUsername", { required: "Email address is required" })} error={errors?.sEmailOrUsername} />
            <Input label="Password" placeholder="Enter password" type="password" labelClassName="!text-gray-200" inputClassName="!bg-[#201E1E] !border-[#4F4A4A] !text-white focus:!border-white focus:!ring-0" icon={Shield} {...register("sPassword", { required: "Password is required" })} error={errors?.sPassword} />
            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={isRemember}
                  onChange={toggleRemember}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-200">Remember me</span>
              </label>
              <Link
                to={allRoutes?.forgotPassword}
                className="text-sm text-white hover:text-blue-800 font-medium transition-colors"
              >
                Forgot password?
              </Link>
            </div>
            <Button variant="primary" size="lg" className="w-full" type="submit" isLoading={isPending} disabled={isPending}>Sign In</Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login