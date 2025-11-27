import { Mail, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../../shared/ui/button';
import { useMutation } from '@tanstack/react-query';
import { forgotPassword } from '../../../api/auth';
import { allRoutes, EMAIL_REG_EXP } from '../../../shared/constants';
import Input from '../../../shared/ui/input';
import { useForm } from 'react-hook-form';
import { showToaster } from '../../../shared/utils';
import Logo from '../../../assets/images/spongein-logo.svg';

const ForgotPassword = () => {
    const {
        register,
        setValue,
        handleSubmit,
        formState: { errors }
    } = useForm()

    const { mutate, isPending } = useMutation({
        mutationKey: ['forgotPasswordMutation'],
        mutationFn: forgotPassword,
        onSuccess: () => {
            showToaster({ msg: 'Password reset link sent successfully', eType: 's' })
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
            <h1 className="text-3xl font-bold text-gray-200">Forgot Password</h1>
            <p className="text-gray-300 mt-2">Enter your email to receive a password reset link.</p>
          </div>

          <div className="bg-[#151414] rounded-2xl shadow-xl p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <Input
                label="Email Address"
                placeholder="Enter email address"
                icon={Mail}
                labelClassName="!text-gray-200" inputClassName="!bg-[#201E1E] !border-[#4F4A4A] !text-white focus:!border-white focus:!ring-0"
                {...register("sEmail", {
                                required: "Email address is required",
                                pattern: {
                                    value: EMAIL_REG_EXP,
                                    message: "Please enter a valid email",
                                },
                                onBlur: (e) => {
                                    const lower = e.target.value.trim().toLowerCase();
                                    setValue("sEmail", lower, { shouldValidate: lower === '' ? false : true });
                                },
                            })}
                error={errors?.sEmail}
                        />
              <Button variant="primary" size="lg" className="w-full" type="submit" isLoading={isPending} disabled={isPending}>Send Reset Link</Button>
            </form>

            <div className="mt-6">
              <Link to={allRoutes.login} className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 font-medium">
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back to login
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
};

export default ForgotPassword;