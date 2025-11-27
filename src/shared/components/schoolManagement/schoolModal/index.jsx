import { useEffect } from 'react';
import { X, GraduationCap, User, Phone, MapPin, Building } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addUser, updateUser } from '../../../../api/userManagement';
import Button from '../../../ui/button';
import Input from '../../../ui/input';
import { Select } from '../../../ui/filtersAndSearch';
import { AFFILIATION_BOARDS, AVAILABLE_FACILITIES, SCHOOL_TYPES } from '../../../constants/enums';
import { showToast } from '../../../ui/toaster/showToast';

const AddSchoolModal = ({ isOpen, onClose, school, onSuccess }) => {
  const queryClient = useQueryClient();
  const isEdit = !!school;

  const {
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    register,
    watch,
    setValue,
  } = useForm({
    defaultValues: {
      sSchool: '',
      sEmail: '',
      sPhone: '',
      website: '',
      sPassword: '',
      principalEmail: '',
      principalPhone: '',
      vicePrincipalName: '',
      vicePrincipalEmail: '',
      establishedYear: '',
      schoolType: '',
      affiliationBoard: '',
      totalStudents: '',
      totalTeachers: '',
      facilities: [],
      description: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      eStatus: 'active',
    },
  });

  const facilitiesValue = watch('facilities');

  const addMutation = useMutation({
    mutationFn: addUser,
    onSuccess: (res) => {
      queryClient.invalidateQueries(['schools-list']);
      onSuccess && onSuccess();
      const message = res?.data?.message || 'School added successfully';
      showToast(message, 's');
      onClose();
    },
    onError: (error) => {
      const msg = error?.response?.data?.message || error?.message || 'Failed to add school';
      showToast(msg, 'e');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, body }) => updateUser(id, body),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['schools-list']);
      onSuccess && onSuccess();
      const message = res?.data?.message || 'School updated successfully';
      showToast(message, 's');
      onClose();
    },
    onError: (error) => {
      const msg = error?.response?.data?.message || error?.message || 'Failed to update school';
      showToast(msg, 'e');
    },
  });

  useEffect(() => {
    if (isEdit && school) {
      reset({
        sSchool: school.sSchool || '',
        sEmail: school.sEmail || '',
        sPhone: school.sPhone || '',
        website: school.oUserDetails?.website || '',
        sPassword: school?.sPassword || '',
        sName: school.sName || '',
        principalEmail: school.oUserDetails?.principalEmail || '',
        principalPhone: school.oUserDetails?.principalPhone || '',
        vicePrincipalName: school.oUserDetails?.vicePrincipalName || '',
        vicePrincipalEmail: school.oUserDetails?.vicePrincipalEmail || '',
        establishedYear: school.oUserDetails?.establishedYear || '',
        schoolType: school.oUserDetails?.schoolType || '',
        affiliationBoard: school.oUserDetails?.affiliationBoard || '',
        totalStudents: school.oUserDetails?.totalStudents || '',
        totalTeachers: school.oUserDetails?.totalTeachers || '',
        facilities: school.oUserDetails?.facilities || [],
        description: school.oUserDetails?.description || '',
        // Address fields
        address: school.oAddress?.address || '',
        city: school.oAddress?.city || '',
        state: school.oAddress?.state || '',
        pincode: school.oAddress?.pincode || '',
        // Status
        eStatus: school.eStatus || 'active',
      });
    } else {
      reset({
        sSchool: '',
        sEmail: '',
        sPhone: '',
        website: '',
        sPassword: '',
        sName: '',
        principalEmail: '',
        principalPhone: '',
        vicePrincipalName: '',
        vicePrincipalEmail: '',
        establishedYear: '',
        schoolType: '',
        affiliationBoard: '',
        totalStudents: '',
        totalTeachers: '',
        facilities: [],
        description: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        eStatus: 'active',
      });
    }
  }, [isEdit, school, reset]);

  const buildFormData = (data) => {
    const {
      sName,
      sSchool,
      sEmail,
      sPhone,
      sPassword,
      website,
      principalEmail,
      principalPhone,
      vicePrincipalName,
      vicePrincipalEmail,
      establishedYear,
      schoolType,
      affiliationBoard,
      totalStudents,
      totalTeachers,
      facilities,
      description,
      address,
      city,
      state,
      pincode,
      eStatus,
    } = data;

    const formData = {
      sName,
      sSchool,
      sEmail,
      sPhone,
      eRole: 'teacher',
      eStatus,
      bTermsAndConditions: true,

      oUserDetails: {
        website: website || '',
        principalEmail: principalEmail || '',
        principalPhone: principalPhone || '',
        vicePrincipalName: vicePrincipalName || '',
        vicePrincipalEmail: vicePrincipalEmail || '',
        establishedYear: establishedYear || '',
        schoolType: schoolType || '',
        affiliationBoard: affiliationBoard || '',
        totalStudents: totalStudents ? parseInt(totalStudents) : null,
        totalTeachers: totalTeachers ? parseInt(totalTeachers) : null,
        facilities: facilities || [],
        description: description || '',
      },

      oAddress: {
        address: address || '',
        city: city || '',
        state: state || '',
        pincode: pincode || '',
      }
    };

    // Include password only when adding a new school (not in edit mode)
    if (!isEdit && sPassword) {
      formData.sPassword = sPassword;
    }

    return formData;
  };

  const onSubmit = (data) => {
    const formData = buildFormData(data);

    if (isEdit) {
      updateMutation.mutate({
        id: school._id || school.id,
        body: formData
      });
    } else {
      addMutation.mutate(formData);
    }
  };

  const handleFacilityToggle = (facility) => {
    const currentFacilities = facilitiesValue || [];
    const newFacilities = currentFacilities.includes(facility)
      ? currentFacilities.filter(f => f !== facility)
      : [...currentFacilities, facility];
    setValue('facilities', newFacilities);
  };

  const handleClose = () => {
    // Reset form to default values
    reset({
      sSchool: '',
      sEmail: '',
      sPhone: '',
      website: '',
      sPassword: '',
      sName: '',
      principalEmail: '',
      principalPhone: '',
      vicePrincipalName: '',
      vicePrincipalEmail: '',
      establishedYear: '',
      schoolType: '',
      affiliationBoard: '',
      totalStudents: '',
      totalTeachers: '',
      facilities: [],
      description: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      eStatus: 'active',
    });
    // Close the modal
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            {isEdit ? 'Edit School' : 'Add New School'}
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Building className="w-5 h-5 mr-2" />
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  School Name *
                </label>
                <Input
                  type="text"
                  {...register('sSchool', { required: 'School name is required' })}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.sSchool ? 'border-red-300' : 'border-gray-300'
                    }`}
                  placeholder="Enter school name"
                />
                {errors.sSchool && <p className="text-red-500 text-sm mt-1">{errors.sSchool.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  School Type
                </label>
                <Select
                  options={SCHOOL_TYPES}
                  value={SCHOOL_TYPES.find(option => option.value === watch('schoolType'))}
                  onChange={(selected) => setValue('schoolType', selected?.value || '')}
                  className="w-full"
                  placeholder="Select school type"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Affiliation Board
                </label>
                <Select
                  options={AFFILIATION_BOARDS}
                  value={AFFILIATION_BOARDS.find(option => option.value === watch('affiliationBoard'))}
                  onChange={(selected) => setValue('affiliationBoard', selected?.value || '')}
                  className="w-full"
                  placeholder="Select affiliation board"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Established Year
                </label>
                <Input
                  type="number"
                  {...register('establishedYear')}
                  placeholder="e.g., 1985"
                  min="1800"
                  max={new Date().getFullYear()}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Website
                </label>
                <Input
                  type="url"
                  {...register('website')}
                  placeholder="https://www.schoolname.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password *
                </label>
                <Input
                  type="password"
                  {...register('sPassword', { required: 'Password is required' })}
                  placeholder="Enter password"
                />
                {errors.sPassword && <p className="text-red-500 text-sm mt-1">{errors.sPassword.message}</p>}
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Phone className="w-5 h-5 mr-2" />
              Contact Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <Input
                  type="tel"
                  {...register('sPhone', { required: 'Phone number is required' })}
                  placeholder="+91 11-12345678"
                />
                {errors.sPhone && <p className="text-red-500 text-sm mt-1">{errors.sPhone.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <Input
                  type="email"
                  {...register('sEmail', {
                    required: 'Email is required',
                    pattern: { value: /\S+@\S+\.\S+/, message: 'Email is invalid' }
                  })}
                  placeholder="info@schoolname.com"
                />
                {errors.sEmail && <p className="text-red-500 text-sm mt-1">{errors.sEmail.message}</p>}
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <MapPin className="w-5 h-5 mr-2" />
              Address Information
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address *
                </label>
                <Input
                  type="textarea"
                  {...register('address', { required: 'Address is required' })}
                  rows={3}
                  placeholder="Enter complete address"
                />
                {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    City *
                  </label>
                  <Input
                    type="text"
                    {...register('city', { required: 'City is required' })}
                    placeholder="City"
                  />
                  {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    State *
                  </label>
                  <Input
                    type="text"
                    {...register('state', { required: 'State is required' })}
                    placeholder="State"
                  />
                  {errors.state && <p className="text-red-500 text-sm mt-1">{errors.state.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    PIN Code *
                  </label>
                  <Input
                    type="text"
                    {...register('pincode', { required: 'PIN code is required' })}
                    placeholder="PIN Code"
                  />
                  {errors.pincode && <p className="text-red-500 text-sm mt-1">{errors.pincode.message}</p>}
                </div>
              </div>
            </div>
          </div>

          {/* Principal Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <User className="w-5 h-5 mr-2" />
              Principal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Principal Name *
                </label>
                <Input
                  type="text"
                  {...register('sName', { required: 'Principal name is required' })}
                  placeholder="Principal's full name"
                />
                {errors.sName && <p className="text-red-500 text-sm mt-1">{errors.sName.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Principal Email *
                </label>
                <Input
                  type="email"
                  {...register('principalEmail', {
                    required: 'Principal email is required',
                    pattern: { value: /\S+@\S+\.\S+/, message: 'Principal email is invalid' }
                  })}
                  placeholder="principal@schoolname.com"
                />
                {errors.principalEmail && <p className="text-red-500 text-sm mt-1">{errors.principalEmail.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Principal Phone
                </label>
                <Input
                  type="tel"
                  {...register('principalPhone')}
                  placeholder="+91 9876543210"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vice Principal Name
                </label>
                <Input
                  type="text"
                  {...register('vicePrincipalName')}
                  placeholder="Vice Principal's name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vice Principal Email
                </label>
                <Input
                  type="email"
                  {...register('vicePrincipalEmail')}
                  placeholder="vp@schoolname.com"
                />
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <GraduationCap className="w-5 h-5 mr-2" />
              School Statistics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total Students
                </label>
                <Input
                  type="number"
                  {...register('totalStudents')}
                  placeholder="Number of students"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total Teachers
                </label>
                <Input
                  type="number"
                  {...register('totalTeachers')}
                  placeholder="Number of teachers"
                  min="0"
                />
              </div>
            </div>
          </div>

          {/* Facilities */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Facilities</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {AVAILABLE_FACILITIES.map(facility => (
                <label key={facility} className="flex items-center space-x-2 p-2 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={(facilitiesValue || []).includes(facility)}
                    onChange={() => handleFacilityToggle(facility)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{facility}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Description</h3>
            <textarea
              {...register('description')}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Brief description about the school..."
            />
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-3 pt-6 border-t">
            <Button variant="outline" onClick={handleClose} type="button">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit(onSubmit)}
              disabled={isSubmitting || addMutation.isLoading || updateMutation.isLoading}
            >
              {isEdit ? 'Update School' : 'Add School'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddSchoolModal;