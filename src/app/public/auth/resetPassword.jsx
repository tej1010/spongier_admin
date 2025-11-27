import { useState } from 'react';
import { Shield, CheckCircle2, AlertCircle } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import Button from '../../../shared/ui/button';
import { useMutation } from '@tanstack/react-query';
import { resetPassword } from '../../../api/auth';
import { useForm } from 'react-hook-form';
import { allRoutes, PASSWORD_REGEX } from '../../../shared/constants';
import Input from '../../../shared/ui/input';
import Logo from '../../../assets/images/spongein-logo.svg';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token') || '';
    const [isSuccess, setIsSuccess] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm()

    const { mutate, isPending } = useMutation({
        mutationKey: ['resetPasswordMutation'],
        mutationFn: resetPassword,
        onSuccess: () => {
            setIsSuccess(true)
        }
    })

    const onSubmit = (data) => {
        mutate(data)
    }

    return (
      <div className="min-h-screen bg-[#0B0A0A] flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="text-center mb-8">
            <img src={Logo} alt="Logo" className="max-w-[180px] mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-200">Reset Password</h1>
            <p className="text-gray-300 mt-2">Choose a new password for your account.</p>
          </div>

          <div className="bg-[#151414] rounded-2xl shadow-xl p-8">
            {
                        isSuccess ?
                          <div className="text-center">
                            <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-4" />
                            <h2 className="text-xl font-semibold text-gray-200 mb-2">Password reset successfully</h2>
                            <p className="text-gray-300 mb-6">You can now sign in with your new password.</p>
                            <Link to={allRoutes.login}>
                              <Button variant="primary">Go to Login</Button>
                            </Link>
                          </div>
                            :
                          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                            {!token && (
                            <div className="flex items-start p-3 rounded-md bg-yellow-50 text-yellow-700">
                              <AlertCircle className="w-5 h-5 mr-2 mt-0.5" />
                              <p className="text-sm">Missing reset token. Please use the link from your email.</p>
                            </div>
                                )}

                            <Input
                              label="New Password"
                              placeholder="Enter new password"
                              type="password"
                              labelClassName="!text-gray-200" inputClassName="!bg-[#201E1E] !border-[#4F4A4A] !text-white focus:!border-white focus:!ring-0"
                              icon={Shield}
                              {...register("sNewPassword", {
                                        required: "New password is required",
                                        minLength: { value: 8, message: "Please enter a value greater than or equal to 8" },
                                        pattern: {
                                            value: PASSWORD_REGEX,
                                            message: "Password must contain at least 1 uppercase, 1 lowercase, 1 number, and 1 special character"
                                        }
                                    })}
                              error={errors?.sNewPassword}
                                />
                            <Input
                              label="Confirm password"
                              placeholder="Enter confirm password"
                              type="password"
                              labelClassName="!text-gray-200" inputClassName="!bg-[#201E1E] !border-[#4F4A4A] !text-white focus:!border-white focus:!ring-0"
                              icon={Shield}
                              {...register("sConfirmPassword", {
                                        required: "Confirm password is required",
                                        validate: (value, f) => {
                                            return value === f?.sNewPassword || "Passwords do not match"
                                        }
                                    })}
                              error={errors?.sConfirmPassword}
                                />
                            <Button variant="primary" size="lg" className="w-full" type="submit" isLoading={isPending} disabled={isPending}>Reset Password</Button>
                          </form>
                    }
          </div>
        </div>
      </div>
    );
};

export default ResetPassword;