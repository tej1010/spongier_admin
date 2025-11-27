import Button from '../../../ui/button'
import { Edit, User } from "lucide-react";
import { Tooltip as ReactTooltip } from 'react-tooltip'
import 'react-tooltip/dist/react-tooltip.css'
import { S3_PREFIX } from '../../../constants';
import { StatusBadge } from '../../statusBedge';

export default function CommonCard(props) {
  const { data, onEdit, video, grade, subject } = props
  const description = data?.sDescription || ""
  const tooltipId = `desc-tooltip-${data?._id || data?.sName || data?.sTitle}`

  return (
    <div className="w-full transition-all duration-300 hover:scale-[1.02] pb-4">
      <div className="h-full flex flex-col bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-gray-200 transition-all duration-300 overflow-hidden">
        {/* Image Section */}
        {!grade && (data?.sThumbnailUrl || data?.sImage) ? (
          <div className="relative w-full aspect-video overflow-hidden bg-gray-50">
            <img
              src={data.sThumbnailUrl ? S3_PREFIX + data.sThumbnailUrl : S3_PREFIX + data?.sImage}
              alt={data?.sName || data?.sTitle || 'Image'}
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://via.placeholder.com/800x450?text=Image+Not+Available';
              }}
            />
            <div className="absolute top-2 right-2">
              <StatusBadge status={data?.eStatus} className="text-xs px-2 py-1 rounded-full" />
            </div>
          </div>
        ) : !grade && (video || subject) ? (
          <div className="relative w-full aspect-video overflow-hidden bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center">
            <div className="absolute top-2 right-2">
              <StatusBadge status={data?.eStatus} className="text-xs px-2 py-1 rounded-full" />
            </div>
          </div>
        ) : null}

        {/* Content Section */}
        <div className="p-4 flex-1 flex flex-col">
          <div className="mb-3">
            {/* Title and Status Badge for grade (no image) */}
            {grade && (
              <div className="flex items-start justify-between gap-2 mb-3">
                <h3 className="font-semibold text-gray-900 text-lg line-clamp-1 flex-1">
                  {data?.sName || data?.sTitle || ''}
                </h3>
                <StatusBadge status={data?.eStatus} className="text-xs px-2 py-1 rounded-full" />
              </div>
            )}

            {/* Title only for items with images */}
            {!grade && (
              <h3 className="font-semibold text-gray-900 text-lg mb-1 line-clamp-1">
                {data?.sName || data?.sTitle || ''}
              </h3>
            )}

            {/* Description */}
            {description && (
              <p
                className="text-gray-600 text-sm line-clamp-2 mb-2 cursor-pointer"
                data-tooltip-id={tooltipId}
                data-tooltip-content={description}
              >
                {description}
              </p>
            )}
            {description?.length > 0 && (
              <ReactTooltip
                id={tooltipId}
                place="top"
                className="!bg-white !text-gray-800 !text-xs !rounded-lg !shadow-md !p-2"
                style={{ maxWidth: "300px", lineHeight: "1.4" }}
              />
            )}
          </div>

          <div className="mt-auto">
            {/* Order and Teacher Info */}
            <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
              <span className="bg-gray-100 px-2 py-1 rounded">
                Order: <span className="font-medium text-gray-700">{data?.iOrder}</span>
              </span>
              {data?.sTeacher && (
                <div className="flex items-center gap-1 bg-blue-50 text-blue-600 px-2 py-1 rounded">
                  <User className="w-3 h-3" />
                  <span className="text-xs font-medium">{data.sTeacher}</span>
                </div>
              )}
            </div>

            {/* Edit Button */}
            <Button
              variant="outline"
              size="sm"
              icon={Edit}
              className="w-full justify-center group"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(e);
              }}
            >
              <span className="group-hover:translate-x-1 transition-transform">
                Edit
              </span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
