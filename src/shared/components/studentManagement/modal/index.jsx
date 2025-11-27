import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { X, User, GraduationCap, Mail, Phone, Lock, Users } from 'lucide-react';
import { USER_ROLES } from '../../../constants/enums';
import { addUser, getUsersList, updateUser, getGrades } from '../../../../api/userManagement';
import { showToast } from '../../../ui/toaster/showToast';
import Input from '../../../ui/input';
import CustomSelect from '../../../ui/select/customSelect';
import Button from '../../../ui/button';
import { EMAIL_REG_EXP, PASSWORD_REGEX, PHONE_REGEX } from '../../../constants';

const AddStudentModal = ({ isOpen, onClose, studentData }) => {
  const queryClient = useQueryClient();
  const isEditMode = !!studentData?.id;

  // const fileInputRef = useRef(null);
  // const [avatarPreview, setAvatarPreview] = useState(null);
  // const [avatarFile, setAvatarFile] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    control,
    setValue,
  } = useForm({
    defaultValues: {
      userRole: USER_ROLES.STUDENT,
      sName: '',
      sEmail: '',
      sPhone: '',
      oUserDetails: {
        password: '',
        dateOfBirth: '',
        schoolName: '',
        grade: '',
        section: '',
        rollNumber: '',
      },
      oAddress: { address: '' },
      iSubscriptionId: '',
      aParents: [],
      parentId: '',
      emergencyContact: '',
      aChildren: [],
      bIsEmailVerified: false,
      bTermsAndConditions: true,
      // STATUS: STATUS.ACTIVE,
      bDelete: false
    }
  });

  // Set form values when studentData changes (edit mode)
  useEffect(() => {
    if (isEditMode && studentData) {
      // Set basic fields
      const basicFields = ['sName', 'sEmail', 'sPhone', 'oAddress'];
      basicFields.forEach(field => {
        if (studentData[field] !== undefined) {
          setValue(field, studentData[field] || '');
        }
      });

      // Set oUserDetails fields from incoming student
      const details = studentData?.oUserDetails || studentData?.userDetails || {};
      // Handle grade - it might be a string, object with _id, or object with id
      const gradeValue = details.grade || studentData?.grade || '';
      const resolvedGrade = typeof gradeValue === 'object'
        ? (gradeValue._id || gradeValue.id || '')
        : gradeValue;
      setValue('oUserDetails', {
        password: '',
        dateOfBirth: details.dateOfBirth || studentData?.dateOfBirth || '',
        schoolName: details.schoolName || studentData?.sSchool || '',
        grade: resolvedGrade,
        section: details.section || studentData?.section || '',
        rollNumber: details.rollNumber || studentData?.rollNumber || ''
      });

      // Parent info from aParents (take first parent if exists)
      const firstParent = Array.isArray(studentData.aParents) && studentData.aParents.length > 0 ? studentData.aParents[0] : null;
      // Normalize parent id: iParentId may be an object ({ _id }) or a string, or parent may be stored at top-level
      const resolvedParentId = firstParent?.iParentId?._id || firstParent?.iParentId || firstParent?._id || '';
      const normalizedParentId = resolvedParentId ? String(resolvedParentId) : '';
      setValue('parentId', normalizedParentId);
      // Emergency contact may live on the parent object or inside iParentId when populated
      const resolvedPhone = firstParent?.iParentId?.sPhone || firstParent?.sPhone || '';
      setValue('emergencyContact', resolvedPhone || '');

      // Set terms and conditions to true by default
      setValue('bTermsAndConditions', true);

      // Prefill password in edit mode if available (not recommended for security, but for your use case)
      if (details.password) {
        setValue('oUserDetails.password', details.password);
      }
    }
  }, [studentData, isEditMode, setValue]);

  // Fetch parents list for the select (role: parent)
  const { data: parentsResponse } = useQuery({
    queryKey: ['parents-list'],
    queryFn: () => getUsersList({ role: 'parent' }),
    enabled: !!isOpen,
  });

  const parents = Array.isArray(parentsResponse?.data?.results)
    ? parentsResponse.data.results.map((p) => ({
      id: p._id,
      name: p.sName || 'Unnamed',
      phone: p.sPhone || '',
    }))
    : [];

  const parentOptions = parents.map((p) => ({ value: p.id, label: p.name, phone: p.phone }));

  // Fetch grades list for the select
  const { data: gradesResponse, isLoading: gradesLoading, error: gradesError } = useQuery({
    queryKey: ['grades-list'],
    queryFn: () => getGrades({ isFullResponse: true }),
    enabled: !!isOpen,
  });

  const grades = Array.isArray(gradesResponse?.data?.data?.results)
    ? gradesResponse?.data?.data?.results
        ?.filter((grade) => grade?.eStatus === 'active')
        ?.map((grade) => ({
          value: grade?._id,
          label: grade?.sName || grade?.name || 'Unnamed Grade',
        }))
    : Array.isArray(gradesResponse?.data?.results)
    ? gradesResponse?.data?.results
        ?.filter((grade) => grade?.eStatus === 'active')
        ?.map((grade) => ({
          value: grade?._id,
          label: grade?.sName || grade?.name || 'Unnamed Grade',
        }))
    : [];

  const gradeOptions = grades;

  // Ensure the currently selected parent (in edit mode) is present in options
  const selectedEditParent = (() => {
    if (!isEditMode || !studentData) return null;
    const firstParent = Array.isArray(studentData.aParents) && studentData.aParents.length > 0 ? studentData.aParents[0] : null;
    if (!firstParent) return null;
    // Resolve id and label from possible shapes (populated iParentId object, string id, or direct parent object)
    const id = firstParent?.iParentId?._id || firstParent?._id || '';
    if (!id) return null;
    const label = firstParent?.iParentId?.sName || firstParent?.sName || 'Selected Parent';
    const phone = firstParent?.iParentId?.sPhone || '';
    return { value: (id), label, phone };
  })();

  const combinedParentOptions = selectedEditParent && !parentOptions.some((o) => o.value === selectedEditParent.value)
    ? [selectedEditParent, ...parentOptions]
    : parentOptions;

  const { mutate: saveStudent, isLoading } = useMutation({
    mutationFn: (data) =>
      isEditMode
        ? updateUser(studentData.id, data)
        : addUser(data),
    onSuccess: (response) => {
      showToast(response?.data?.message, 's');
      queryClient.invalidateQueries(['students']);
      handleClose();
    },
    onError: (error) => {
      showToast(error?.response?.data?.message, 'e');
    }
  });

  // const handleAvatarClick = () => {
  //   fileInputRef.current?.click();
  // };

  // const handleAvatarChange = (event) => {
  //   const file = event.target.files?.[0];
  //   if (file) {
  //     if (file.size > 5 * 1024 * 1024) {
  //       showToast('Image size should not exceed 5MB', 'e');
  //       return;
  //     }
  //     setAvatarFile(file);
  //     const reader = new FileReader();
  //     reader.onloadend = () => {
  //       setAvatarPreview(reader.result);
  //     };
  //     reader.readAsDataURL(file);
  //   }
  // };

  // const removeAvatar = () => {
  //   setAvatarFile(null);
  //   setAvatarPreview(null);
  //   if (fileInputRef.current) {
  //     fileInputRef.current.value = '';
  //   }
  // };

  const handleClose = () => {
    reset({
      sName: '',
      sEmail: '',
      sPhone: '',
      oUserDetails: {
        password: '',
        dateOfBirth: '',
        schoolName: '',
        grade: '',
        section: '',
        rollNumber: '',
      },
      parentId: '',
      emergencyContact: '',
      oAddress: { address: '' },
      subscriptionPlan: 'trial',
      bTermsAndConditions: true
    });
    // removeAvatar();
    onClose();
  };

  const onSubmit = async (data) => {
    try {
      // Validate required fields
      if (!data.sName?.trim()) {
        showToast('Name is required', 'e');
        return;
      }
      if (!data.sEmail?.trim()) {
        showToast('Email is required', 'e');
        return;
      }
      if (!data.sPhone?.trim()) {
        showToast('Phone number is required', 'e');
        return;
      }
      if (!isEditMode && !data.oUserDetails?.password) {
        showToast('Password is required', 'e');
        return;
      }

      // Prepare form data
      const oUserDetails = {
        ...data.oUserDetails,
      };

      const oAddress = {
        address: data?.oAddress?.address || '',
      };

      const hasSelectedParent = !!data.parentId;
      const hasManualParent = data.emergencyContact; // keep phone if provided
      let aParents = [];
      if (hasSelectedParent) {
        aParents = [data.parentId];
      } else if (hasManualParent) {
        aParents = [{ sRelation: '', sName: '', sPhone: data.emergencyContact || '' }];
      }

      const formData = {
        eRole: USER_ROLES.STUDENT,
        sName: data.sName?.trim(),
        sEmail: data.sEmail?.trim().toLowerCase(),
        sPassword: data.oUserDetails?.password || undefined,
        sPhone: data.sPhone?.trim(),
        oUserDetails,
        oAddress,
        iSubscriptionId: data.iSubscriptionId,
        aParents,
        aChildren: data.aChildren || [],
        bIsEmailVerified: false,
        bTermsAndConditions: data.bTermsAndConditions,
        // eStatus: eStatus.ACTIVE,
        bDelete: false
      };

      // if (avatarFile) {
      //   // You'll need to handle file upload here, possibly with FormData
      //   const fileFormData = new FormData();
      //   fileFormData.append('avatar', avatarFile);
      //   // Add logic to upload the file
      // }

      saveStudent(formData);
    } catch (error) {
      const errorMessage = error?.response?.data?.message
        || error?.message
        || 'Failed to process the form. Please check your inputs and try again.';
      showToast(errorMessage, 'e');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            {isEditMode ? 'Edit Student' : 'Add New Student'}
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {/* Profile Picture */}
          {/* <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Camera className="w-5 h-5 mr-2" />
              Profile Picture
            </h3>
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div
                  className="w-24 h-24 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-blue-400 transition-colors"
                  onClick={handleAvatarClick}
                >
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Profile preview"
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <Upload className="w-8 h-8 text-gray-400" />
                  )}
                </div>
                {avatarPreview && (
                  <button
                    type="button"
                    onClick={removeAvatar}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                  >
                    ×
                  </button>
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-600 mb-2">
                  Click to upload a profile picture (JPG, PNG, max 5MB)
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAvatarClick}
                >
                  Choose Image
                </Button>
              </div>
            </div>
          </div> */}

          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <User className="w-5 h-5 mr-2" />
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <Input
                  type="text"
                  id="sName"
                  placeholder="Enter full name"
                  icon={User}
                  error={errors.sName?.message}
                  {...register('sName', {
                    required: 'Name is required',
                    pattern: {
                      value: /^[A-Za-z\s]+$/,
                      message: 'Name should only contain letters and spaces'
                    },
                    minLength: {
                      value: 2,
                      message: 'Name must be at least 2 characters'
                    },
                    maxLength: {
                      value: 50,
                      message: 'Name cannot exceed 50 characters'
                    },
                    setValueAs: (value) => value?.trim()
                  })}
                />
                {errors.sName && (
                  <p className="mt-1 text-sm text-red-600">{errors.sName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <Input
                  type="email"
                  id="sEmail"
                  placeholder="Enter email address"
                  icon={Mail}
                  error={errors.sEmail?.message}
                  {...register('sEmail', {
                    required: 'Email is required',
                    pattern: {
                      value: EMAIL_REG_EXP,
                      message: 'Invalid email address'
                    },
                    setValueAs: (value) => value?.trim().toLowerCase()
                  })}
                />
                {errors.sEmail && (
                  <p className="mt-1 text-sm text-red-600">{errors.sEmail.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {isEditMode ? 'New Password' : 'Password *'}
                </label>
                <Input
                  type="password"
                  id="oUserDetails.password"
                  icon={Lock}
                  error={errors?.oUserDetails?.password?.message}
                  {...register('oUserDetails.password', {
                    required: !isEditMode ? 'Password is required' : false,
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters'
                    },
                    maxLength: {
                      value: 50,
                      message: 'Password cannot exceed 50 characters'
                    },
                    pattern: {
                      value: PASSWORD_REGEX,
                      message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
                    }
                  })}
                  placeholder={isEditMode ? 'Enter new password' : 'Enter password'}
                />
                {errors?.oUserDetails?.password?.message && (
                  <p className="mt-1 text-sm text-red-600">{errors?.oUserDetails?.password?.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <Input
                  type="tel"
                  id="sPhone"
                  placeholder="Enter phone number"
                  icon={Phone}
                  error={errors.sPhone?.message}
                  {...register('sPhone', {
                    required: 'Phone number is required',
                    pattern: {
                      value: PHONE_REGEX,
                      message: 'Please enter a valid 10-digit phone number'
                    },
                    setValueAs: (value) => value?.trim()
                  })}
                />
                {errors.sPhone && (
                  <p className="mt-1 text-sm text-red-600">{errors.sPhone.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date of Birth
                </label>
                <Input
                  type="date"
                  id="oUserDetails.dateOfBirth"
                  {...register('oUserDetails.dateOfBirth', {
                    validate: {
                      validDate: (value) => {
                        if (!value) return true; // Optional field
                        const selectedDate = new Date(value);
                        const today = new Date();
                        return selectedDate < today || 'Date of birth cannot be in the future';
                      },
                    }
                  })}
                />
                {errors?.oUserDetails?.dateOfBirth?.message && (
                  <p className="mt-1 text-sm text-red-600">{errors?.oUserDetails?.dateOfBirth?.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* School Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <GraduationCap className="w-5 h-5 mr-2" />
              School Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  School Name *
                </label>
                <Input
                  type="text"
                  id="oUserDetails.schoolName"
                  placeholder="Enter school name"
                  icon={GraduationCap}
                  error={errors?.oUserDetails?.schoolName?.message}
                  {...register('oUserDetails.schoolName', {
                    minLength: {
                      value: 2,
                      message: 'School name must be at least 2 characters'
                    },
                    maxLength: {
                      value: 100,
                      message: 'School name cannot exceed 100 characters'
                    }
                  })}
                />
                {errors?.oUserDetails?.schoolName?.message && (
                  <p className="mt-1 text-sm text-red-600">{errors?.oUserDetails?.schoolName?.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Grade/Class *
                </label>
                <Controller
                  control={control}
                  name="oUserDetails.grade"
                  rules={{
                    required: 'Grade is required'
                  }}
                  render={({ field }) => (
                    <CustomSelect
                      options={gradeOptions}
                      value={gradeOptions.find((option) => option.value === field.value) || null}
                      onChange={(option) => {
                        field.onChange(option ? option.value : '');
                      }}
                      placeholder={gradesLoading ? "Loading grades..." : gradesError ? "Error loading grades" : "Select Grade"}
                      isSearchable
                      isLoading={gradesLoading}
                      isDisabled={gradesLoading || gradesError}
                    />
                  )}
                />
                {errors?.oUserDetails?.grade?.message && (
                  <p className="mt-1 text-sm text-red-600">{errors?.oUserDetails?.grade?.message}</p>
                )}
                {gradesError && (
                  <p className="mt-1 text-sm text-red-600">Failed to load grades. Please try again.</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Section
                </label>
                <Input
                  type="text"
                  id="oUserDetails.section"
                  placeholder="e.g., A, B, C"
                  {...register('oUserDetails.section', {
                    pattern: {
                      value: /^[A-Za-z]$/,
                      message: 'Section should be a single letter (A-Z)'
                    }
                  })}
                />
                {errors?.oUserDetails?.section?.message && (
                  <p className="mt-1 text-sm text-red-600">{errors?.oUserDetails?.section?.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Roll Number
                </label>
                <Input
                  type="text"
                  id="oUserDetails.rollNumber"
                  placeholder="Student roll number"
                  {...register('oUserDetails.rollNumber', {
                    pattern: {
                      value: /^[0-9]+$/,
                      message: 'Roll number should contain only numbers'
                    }
                  })}
                />
                {errors?.oUserDetails?.rollNumber?.message && (
                  <p className="mt-1 text-sm text-red-600">{errors?.oUserDetails?.rollNumber?.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Parent Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Parent Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Parent/Guardian
                </label>
                <Controller
                  control={control}
                  name="parentId"
                  render={({ field }) => (
                    <CustomSelect
                      options={combinedParentOptions}
                      value={
                        combinedParentOptions.find(
                          (o) => o.value === (field.value || selectedEditParent?.value)
                        ) || null
                      }
                      onChange={(option) => {
                        const selected = option || null;
                        field.onChange(selected ? selected.value : '');
                        if (selected?.phone) {
                          setValue('emergencyContact', selected.phone);
                        }
                      }}
                      placeholder="Select Parent"
                      isSearchable
                    />
                  )}
                />
                {errors?.parentId?.message && (
                  <p className="mt-1 text-sm text-red-600">{errors?.parentId?.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Emergency Contact
                </label>
                <Input
                  type="tel"
                  id="emergencyContact"
                  placeholder="+91 9876543210"
                  {...register('emergencyContact', {
                    pattern: {
                      value: PHONE_REGEX,
                      message: 'Please enter a valid 10-digit phone number'
                    },
                    maxLength: {
                      value: 10,
                      message: 'Phone number cannot exceed 10 digits'
                    },
                    setValueAs: (value) => value?.replace(/\D/g, '').slice(0, 10) // Remove non-digits and limit to 10
                  })}
                />
                {errors?.emergencyContact?.message && (
                  <p className="mt-1 text-sm text-red-600">{errors?.emergencyContact?.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Additional Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address
                </label>
                <textarea
                  id="oAddress.address"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Student's address"
                  {...register('oAddress.address')}
                />
                {errors?.oAddress?.address?.message && (
                  <p className="mt-1 text-sm text-red-600">{errors?.oAddress?.address?.message}</p>
                )}
              </div>

              {/* <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Initial Subscription Plan
                </label>
                <select
                  id="subscriptionPlan"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  {...register('subscriptionPlan')}
                >
                  <option value="trial">Free Trial</option>
                  <option value="basic">Basic Plan</option>
                  <option value="premium">Premium Plan</option>
                  <option value="school">School Plan</option>
                </select>
              </div> */}
            </div>
          </div>

          {/* Terms and Conditions */}
          {/* <div className="pt-4">
            <div className="flex items-start">
              <div className="flex items-center h-5">
                <input
                  id="terms"
                  type="checkbox"
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  {...register('bTermsAndConditions', {
                    required: 'You must accept the terms and conditions'
                  })}
                />
              </div>
              <div className="ml-3 text-sm">
                <label htmlFor="terms" className="font-medium text-gray-700">
                  I agree to the terms and conditions
                </label>
                {errors.bTermsAndConditions && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.bTermsAndConditions.message}
                  </p>
                )}
              </div>
            </div>
          </div> */}

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-3 pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
            >
              {isLoading
                ? (isEditMode ? 'Updating...' : 'Adding...')
                : (isEditMode ? 'Update Student' : 'Add Student')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddStudentModal;