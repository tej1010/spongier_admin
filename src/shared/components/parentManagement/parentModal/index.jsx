import { useEffect } from 'react';
import { X, User, Users, MapPin } from 'lucide-react';
import Button from '../../../ui/button';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addUser,
  updateUser,
  getUsersList
} from '../../../../api/userManagement/index.jsx';
import ControlledSelect from '../../../ui/select/controlledSelect.jsx';
import Input from '../../../ui/input/index.jsx';
import { showToast } from '../../../ui/toaster/showToast';

const AddParentModal = ({ isOpen, onClose, parent, onSuccess }) => {
  const queryClient = useQueryClient();
  const isEdit = !!parent;

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch: _watch,
    setValue: _setValue,
    register,
  } = useForm({
    defaultValues: {
      sName: '',
      sEmail: '',
      sPhone: '',
      sPassword: '',
      linkedStudents: [],
      address: '',
      city: '',
      state: '',
      pincode: '',
      status: 'active',
      alternatePhone: '',
      occupation: '',
      relationship: '',
      parentEmailId: '',
      emergencyContact: '',
      preferredLanguage: 'english',
    },
  });

  const { data: studentsOptions = [], isLoading: studentsLoading, error: studentsError } = useQuery({
    queryKey: ['students'],
    queryFn: async () => {
      try {
        const res = await getUsersList({ role: 'student', isFullResponse: true });
        let students = [];
        if (res?.data?.data?.results) {
          students = res.data.data.results;
        }
        const options = students.map(student => {
          const id = student._id || student.id;
          const name = student.sName || student.name || student.fullName || `Student ${id}`;
          return {
            value: id,
            label: name
          };
        }).filter(option => option.value && option.label);

        return options;
      } catch {
        throw new Error('Failed to fetch students');
      }
    },
    enabled: isOpen,
    retry: 2,
  });

  // Mutations
  const addMutation = useMutation({
    mutationFn: addUser,
    onSuccess: (res) => {
      queryClient.invalidateQueries(['parents-list']);
      onSuccess && onSuccess();
      const message = res?.data?.message || 'Parent added successfully';
      showToast(message, 's');
      onClose();
    },
    onError: (error) => {
      const msg = error?.response?.data?.message || error?.message || 'Failed to add parent';
      showToast(msg, 'e');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, body }) => updateUser(id, body),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['parents-list']);
      queryClient.invalidateQueries(['students']); // Also invalidate students since parent-child relationships changed
      onSuccess && onSuccess();
      const message = res?.data?.message || 'Parent updated successfully';
      showToast(message, 's');
      onClose();
    },
    onError: (error) => {
      const msg = error?.response?.data?.message;
      showToast(msg, 'e');
    },
  });

  useEffect(() => {
    if (isEdit && parent) {
      let linkedStudentIds = [];

      // Check for aChildren first (from API response)
      if (parent.aChildren && Array.isArray(parent.aChildren)) {
        linkedStudentIds = parent.aChildren.map(child => child._id || child.id || child);
      } else if (parent.children && Array.isArray(parent.children)) {
        linkedStudentIds = parent.children.map(child => child._id || child.id || child);
      } else if (parent.linkedStudents && Array.isArray(parent.linkedStudents)) {
        linkedStudentIds = parent.linkedStudents.map(student => student._id || student.id || student);
      } else if (parent.oUserDetails?.children && Array.isArray(parent.oUserDetails.children)) {
        linkedStudentIds = parent.oUserDetails.children.map(child => child._id || child.id || child);
      }

      reset({
        sName: parent.sName || parent.name || '',
        sEmail: parent.sEmail || parent.email || '',
        sPhone: parent.sPhone || parent.phone || '',
        linkedStudents: linkedStudentIds,
        alternatePhone: parent.oUserDetails?.alternatePhone || parent.alternatePhone || '',
        occupation: parent.oUserDetails?.occupation || parent.occupation || '',
        address: parent.oAddress?.address || parent.address || '',
        city: parent.oAddress?.city || parent.city || '',
        state: parent.oAddress?.state || parent.state || '',
        pincode: parent.oAddress?.pincode || parent.pincode || '',
        relationship: parent.oUserDetails?.relationship || parent.relationship || '',
        parentEmailId: parent.oUserDetails?.parentEmailId || parent.parentEmailId || '',
        emergencyContact: parent.oUserDetails?.emergencyContact || parent.emergencyContact || '',
        preferredLanguage: parent.oUserDetails?.preferredLanguage || parent.preferredLanguage || 'english',
        status: parent.eStatus || parent.status || 'active',
      });
    } else {
      reset({
        sName: '',
        sEmail: '',
        sPhone: '',
        sPassword: '',
        linkedStudents: [],
        address: '',
        city: '',
        state: '',
        pincode: '',
        status: 'active',
        alternatePhone: '',
        occupation: '',
        relationship: '',
        parentEmailId: '',
        emergencyContact: '',
        preferredLanguage: 'english',
      });
    }
  }, [isEdit, parent, reset]);

  const buildFormData = (data) => {
    const {
      sName,
      sEmail,
      sPhone,
      sPassword,
      linkedStudents,
      address,
      city,
      state,
      pincode,
      status,
      alternatePhone,
      occupation,
      relationship,
      parentEmailId,
      emergencyContact,
      preferredLanguage,
    } = data;

    // Normalize linkedStudents to ensure it's an array of valid ID strings
    // ControlledSelect already returns array of IDs, but we handle edge cases (empty/null values, object fallback)
    const normalizedLinkedStudents = Array.isArray(linkedStudents)
      ? linkedStudents
          .map(student => {
            // Handle objects (fallback for edge cases)
            if (student && typeof student === 'object') {
              return student.value || student._id || student.id;
            }
            // Convert to string and filter falsy values
            return student ? String(student) : null;
          })
          .filter(Boolean) // Removes null, undefined, empty strings, etc.
      : [];

    const formData = {
      sName,
      sEmail,
      sPhone,
      eRole: 'parent',
      eStatus: status,
      bTermsAndConditions: true,
      oUserDetails: {
        alternatePhone: alternatePhone || '',
        occupation: occupation || '',
        relationship: relationship || '',
        parentEmailId: parentEmailId || '',
        emergencyContact: emergencyContact || '',
        preferredLanguage: preferredLanguage || 'english',
      },
      aChildren: normalizedLinkedStudents, // Store linked students in aChildren array (API expects aChildren, not children)

      // Address object
      oAddress: {
        address: address || '',
        city: city || '',
        state: state || '',
        pincode: pincode || '',
      }
    };

    // Include password for new users or when updating password
    if (!isEdit || (isEdit && sPassword)) {
      formData.sPassword = sPassword;
    }

    return formData;
  };

  const onSubmit = (data) => {
    const formData = buildFormData(data);

    if (isEdit) {
      updateMutation.mutate({
        id: parent._id || parent.id,
        body: formData
      });
    } else {
      addMutation.mutate(formData);
    }
  };

  const handleClose = () => {
    // Reset form to default values
    reset({
      sName: '',
      sEmail: '',
      sPhone: '',
      sPassword: '',
      linkedStudents: [],
      address: '',
      city: '',
      state: '',
      pincode: '',
      status: 'active',
      alternatePhone: '',
      occupation: '',
      relationship: '',
      parentEmailId: '',
      emergencyContact: '',
      preferredLanguage: 'english',
    });
    // Close the modal
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">{isEdit ? 'Edit Parent' : 'Add New Parent'}</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <User className="w-5 h-5 mr-2" />
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                <Input
                  type="text"
                  {...register('sName', { required: 'Name is required' })}
                  placeholder="Enter parent's full name"
                />
                {errors.sName && <p className="text-red-500 text-sm mt-1">{errors.sName.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Relationship</label>
                <Input
                  type="text"
                  {...register('relationship', {
                    maxLength: { value: 50, message: 'Relationship must be under 50 characters' }
                  })}
                  placeholder="e.g., Father, Mother, Guardian"
                />

              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
                <Input
                  type="email"
                  {...register('sEmail', {
                    required: 'Email is required',
                    pattern: { value: /\S+@\S+\.\S+/, message: 'Email is invalid' },
                  })}
                  placeholder="parent@email.com"
                />
                {errors.sEmail && <p className="text-red-500 text-sm mt-1">{errors.sEmail.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Parent Email ID</label>
                <Input
                  type="email"
                  {...register('parentEmailId')}
                  placeholder="Additional parent email (optional)"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Primary Phone *</label>
                <Input
                  type="tel"
                  {...register('sPhone', { required: 'Phone is required' })}
                  placeholder="+91 9876543210"
                />
                {errors.sPhone && <p className="text-red-500 text-sm mt-1">{errors.sPhone.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Alternate Phone</label>
                <Input
                  type="tel"
                  {...register('alternatePhone')}
                  placeholder="+91 9876543210"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Occupation</label>
                <Input
                  type="text"
                  {...register('occupation')}
                  placeholder="e.g., Software Engineer, Teacher"
                />
              </div>
              {!isEdit && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Password *</label>
                  <Input
                    type="password"
                    {...register('sPassword', {
                      required: 'Password is required',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters'
                      }
                    })}
                    placeholder="Password"
                  />
                  {errors.sPassword && <p className="text-red-500 text-sm mt-1">{errors.sPassword.message}</p>}
                </div>
              )}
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Address *</label>
                <textarea
                  {...register('address', { required: 'Address is required' })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter complete address"
                />
                {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                  <Input
                    type="text"
                    {...register('city')}
                    placeholder="City"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
                  <Input
                    type="text"
                    {...register('state')}
                    placeholder="State"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">PIN Code</label>
                  <Input
                    type="text"
                    {...register('pincode')}
                    placeholder="PIN Code"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Linked Students - Enhanced Section with Debug Info */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Linked Students
            </h3>
            <div className="space-y-2">
              <label className="text-sm text-gray-600 mb-3 block">Select students to link with this parent:</label>

              <ControlledSelect
                name="linkedStudents"
                control={control}
                options={studentsOptions}
                placeholder={
                  studentsLoading
                    ? "Loading students..."
                    : studentsError
                      ? "Error loading students"
                      : studentsOptions.length === 0
                        ? "No students available"
                        : "Select students..."
                }
                rules={{}}
                error={errors.linkedStudents}
                isMulti={true}
                isLoading={studentsLoading}
                isDisabled={studentsLoading || studentsOptions.length === 0}
                menuPortalTarget={document.body}
                styles={{
                  menuPortal: (base) => ({ ...base, zIndex: 9999 })
                }}
              />

              {studentsError && (
                <p className="text-red-500 text-sm mt-1">
                  Failed to load students: {studentsError.message}
                </p>
              )}
            </div>
          </div>

          {/* Additional Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Additional Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Emergency Contact</label>
                <Input
                  type="tel"
                  {...register('emergencyContact')}
                  placeholder="+91 9876543210"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Language</label>
                <Input
                  type="text"
                  {...register('preferredLanguage')}
                  placeholder="e.g., English, Hindi, Regional Language"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-3 pt-6 border-t">
            <Button variant="outline" onClick={handleClose} type="button">
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || addMutation.isLoading || updateMutation.isLoading}>
              {isEdit ? 'Update Parent' : 'Add Parent'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddParentModal;