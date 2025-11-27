import { Edit } from 'lucide-react';
import Button from '../../../ui/button';
import PropTypes from 'prop-types';
import { StatusBadge } from '../../statusBedge';
import { S3_PREFIX } from '../../../constants';

const BannerCard = ({ d, onEdit }) => {
  return (
    <div className="w-full transition-all duration-300 hover:scale-[1.02] pb-4" key={d?.id}>
      <div className="h-full flex flex-col bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-gray-200 transition-all duration-300 overflow-hidden">
        {/* Image Section */}
        <div className="relative w-full aspect-video overflow-hidden bg-gray-50">
          <img
            src={S3_PREFIX + d?.sImageUrl}
            alt={d?.sTitle || 'Banner'}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://via.placeholder.com/800x450?text=Image+Not+Available';
            }}
          />
          <div className="absolute top-2 right-2">
            <StatusBadge status={d?.eStatus} className="text-xs px-2 py-1 rounded-full" />
          </div>
        </div>

        {/* Content Section */}
        <div className="p-4 flex-1 flex flex-col">
          <div className="mb-3">
            <h3 className="font-semibold text-gray-900 text-lg mb-1 line-clamp-1">
              {d?.sTitle}
            </h3>
            {d?.sSubtitle && (
              <p className="text-gray-600 text-sm line-clamp-2 mb-2">
                {d?.sSubtitle}
              </p>
            )}
          </div>

          <div className="mt-auto">
            <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
              <span className="bg-gray-100 px-2 py-1 rounded">
                Order: <span className="font-medium text-gray-700">{d?.iOrder}</span>
              </span>
              {d?.eKey && (
                <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded text-xs font-medium capitalize">
                  {d.eKey}
                </span>
              )}
            </div>

            <Button
              variant="outline"
              size="sm"
              icon={Edit}
              className="w-full justify-center group"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(d);
              }}
            >
              <span className="group-hover:translate-x-1 transition-transform">
                Edit Banner
              </span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BannerCard;

BannerCard.propTypes = {
  d: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    sImageUrl: PropTypes.string,
    sTitle: PropTypes.string,
    sSubtitle: PropTypes.string,
    eStatus: PropTypes.string,
    eKey: PropTypes.string,
    iOrder: PropTypes.number,
  }).isRequired,
  onEdit: PropTypes.func.isRequired,
};