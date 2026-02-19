import { cardCls } from "../lib/ui";

export default function SkeletonCard() {
  return (
    <div className={`${cardCls} p-4 animate-pulse`}>
      <div className="h-40 bg-gray-100 rounded-xl mb-3" />
      <div className="h-4 bg-gray-100 rounded w-3/4 mb-2" />
      <div className="h-3 bg-gray-100 rounded w-1/3 mb-4" />
      <div className="h-6 bg-gray-100 rounded w-1/4" />
    </div>
  );
}
