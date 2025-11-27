import { useQuery } from "@tanstack/react-query";
import BannerCard from "./bannerCard";
import { getBannersData } from "../../../../api/contentManagement";
import AddContentModal from "../modal";
import useModal from '../../../ui/modal/useModal';

const BannerSection = () => {
  const { open } = useModal();
  const { data } = useQuery({
    queryKey: ['getBannersData'],
    queryFn: getBannersData,
    select: (data) => data?.data?.data?.results,
  });

  const handleEdit = (banner) => {
    open(AddContentModal, {
      isEdit: true,
      editData: banner,
    });
  };

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-4 !mt-10">
      {data?.map((d) => (
        <BannerCard
          key={d?._id}
          d={d}
          onEdit={handleEdit}
        />
      ))}
    </div>
  );
};

export default BannerSection;