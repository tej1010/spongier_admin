import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";

export default function Breadcrumbs({ hierarchy }) {
  const location = useLocation();
  const navigate = useNavigate();
  const pathnames = location.pathname.split("/").filter(Boolean);

  const [labels, setLabels] = useState([]);

  useEffect(() => {
    const newLabels = hierarchy.filter((item) =>
      pathnames.includes(item.key)
    );
    setLabels(newLabels);
  }, [location.pathname, hierarchy]);

  return (
    <nav className="text-sm text-gray-600 mb-4">
      <ol className="flex items-center">
        {labels.map((item, index) => {
          const idx = pathnames.findIndex((p) => p === item.key);
          const to = "/" + pathnames.slice(0, idx + 1).join("/");
          const isLast = index === labels.length - 1;

          return (
            <li key={to} className="flex items-center">
              {/* separator only between items */}
              {index > 0 && (
                <ChevronRight size={14} className="mx-2 text-gray-400" />
              )}
              {isLast ? (
                <span className="text-gray-700 font-medium">
                  {item.label}
                </span>
              ) : (
                <button
                  onClick={() => navigate(to)}
                  className="text-blue-600 hover:underline font-medium"
                >
                  {item.label}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
