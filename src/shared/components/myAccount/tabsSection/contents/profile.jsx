import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, Edit } from 'lucide-react';
import Card from '../../../../ui/card';
import Button from '../../../../ui/button';
import Input from '../../../../ui/input';
import { updateProfile } from '../../../../../api/auth';
import { showToast } from '../../../../ui/toaster/showToast';
import { EMAIL_REG_EXP, PHONE_REGEX } from '../../../../constants';
import { useOutletContext } from 'react-router-dom';

const Profile = () => {
  const queryClient = useQueryClient();
  const { user } = useOutletContext();
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const { mutate: updateProfileMutation, isPending: isUpdating } = useMutation({
    mutationFn: updateProfile,
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: ['getUserDetail'] });
      setIsEditingProfile(false);
      showToast(res?.data?.message, 's');
    },
    onError: (error) => { showToast(error?.response?.data?.message, 'e'); } });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      sName: '',
      sEmail: '',
      sMobNum: '',
      sLocation: '',
    }
  });

  useEffect(() => {
    if (user) {
      reset({
        sName: user.sName || '',
        sEmail: user.sEmail || '',
        sMobNum: user.sMobNum || '',
        sLocation: user.sLocation || '',
      });
    }
  }, [user, reset]);

  const onSubmit = (data) => {
    updateProfileMutation(data);
  };

  const handleCancel = () => {
    reset({
      sName: user?.sName || '',
      sEmail: user?.sEmail || '',
      sMobNum: user?.sMobNum || '',
      sLocation: user?.sLocation || '',
    });
    setIsEditingProfile(false);
  };

  return (
    <Card title="Profile Information" subtitle="Update your personal information">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex justify-end">
          {isEditingProfile ? (
            <div className="flex space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isUpdating}
                className="min-w-[100px]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                icon={Save}
                disabled={isUpdating}
                isLoading={isUpdating}
                className="min-w-[140px]"
              >
                {isUpdating ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="primary"
              icon={Edit}
              onClick={() => setIsEditingProfile(true)}
              className="min-w-[140px]"
            >
              Edit Profile
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            {isEditingProfile ? (
              <Input
                label="Full Name"
                {...register('sName', { required: 'Name is required' })}
                error={errors.sName}
                required
              />
            ) : (
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Full Name</p>
                <p className="text-gray-900">{user?.sName || 'N/A'}</p>
              </div>
            )}
          </div>

          <div>
            {isEditingProfile ? (
              <Input
                label="Email Address"
                type="email"
                {...register('sEmail', {
                  required: 'Email is required',
                  pattern: {
                    value: EMAIL_REG_EXP,
                    message: 'Invalid email address'
                  }
                })}
                error={errors.sEmail}
                required
              />
            ) : (
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Email Address</p>
                <p className="text-gray-900">{user?.sEmail || 'N/A'}</p>
              </div>
            )}
          </div>

          <div>
            {isEditingProfile ? (
              <Input
                label="Phone Number"
                type="tel"
                {...register('sMobNum', {
                  required: 'Phone number is required',
                  pattern: {
                    value: PHONE_REGEX,
                    message: 'Please enter a valid 10-digit phone number'
                  }
                })}
                error={errors.sMobNum}
                required
              />
            ) : (
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Phone Number</p>
                <p className="text-gray-900">{user?.sMobNum || 'N/A'}</p>
              </div>
            )}
          </div>

          <div>
            {isEditingProfile ? (
              <Input
                label="Location"
                {...register('sLocation', {
                  required: 'Location is required',
                })}
                error={errors.sLocation}
                required
              />
            ) : (
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Location</p>
                <p className="text-gray-900">{user?.sLocation || 'N/A'}</p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Role
            </label>
            <p className="text-gray-900">{user?.eType}</p>
          </div>

          {/* <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Department
            </label>
            {isEditingProfile ? (
              <input
                type="text"
              // value={profileData.department}
              // onChange={(e) => setProfileData({ ...profileData, department: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          ) : (
            <p className="text-gray-900">CSE</p>
          )}
          </div> */}
        </div>
      </form>
    </Card>
  )
}

export default Profile