import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import Card from '../../../../ui/card';
import Input from '../../../../ui/input';
import { changePassword } from '../../../../../api/auth';
import { showToast } from '../../../../ui/toaster/showToast';
import Button from '../../../../ui/button';
import { useOutletContext } from 'react-router-dom';
import { PASSWORD_REGEX } from '../../../../constants';

const Password = () => {
  const { user } = useOutletContext();
  const [passwordVisibility] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      sCurrentPassword: '',
      sNewPassword: '',
      sConfirmPassword: ''
    },
    mode: 'onChange'
  });

  const { mutate } = useMutation({
    mutationFn: async (requestData) => {
      const response = await changePassword(user?._id, requestData);
      return response.data;
    },
    onSuccess: (data) => {
      showToast(data?.message, 's');
      reset();
    },
    onError: (error) => {
      showToast(error?.response?.data?.message || 'Failed to update password', 'e');
    }
  });

  const onSubmit = (data) => {
    const { sCurrentPassword, sNewPassword } = data;
    mutate({ sCurrentPassword, sNewPassword });
  };

  const newPassword = watch('sNewPassword');


  return (
    <Card title="Change Password" subtitle="Update your account password">
      <form onSubmit={handleSubmit(onSubmit)} className="max-w-md space-y-6">
        <Input
          label="Current Password"
          type={passwordVisibility.current ? 'text' : 'password'}
          placeholder="Enter current password"
          disabled={isSubmitting}
          error={errors.sCurrentPassword}
          {...register('sCurrentPassword', {
            required: 'Current password is required'
          })}
          icon={null}
          onIconClick={null}
          iconButton={false}
        />

        <Input
          label="New Password"
          type={passwordVisibility.new ? 'text' : 'password'}
          placeholder="Enter new password"
          disabled={isSubmitting}
          error={errors.sNewPassword}
          {...register('sNewPassword', {
            required: 'New password is required',
            pattern: {
              value: PASSWORD_REGEX,
              message: 'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character'
            }
          })}
          icon={null}
          onIconClick={null}
          iconButton={false}
        />

        <Input
          label="Confirm New Password"
          type={passwordVisibility.confirm ? 'text' : 'password'}
          placeholder="Confirm new password"
          disabled={isSubmitting}
          error={errors.sConfirmPassword}
          {...register('sConfirmPassword', {
            required: 'Please confirm your new password',
            validate: (value) =>
              value === newPassword || 'Passwords do not match'
          })}
          icon={null}
          onIconClick={null}
          iconButton={false}
        />

        <div className="pt-2">
          <Button
            type="submit"
            disabled={isSubmitting}
            variant="primary"
            size="md"
            isLoading={isSubmitting}
            className="w-full"
          >
            Update Password
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default Password;