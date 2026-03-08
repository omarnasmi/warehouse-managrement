import React from 'react';

interface StatsCardProps {
  title: string;
  data: string | number;
  isError?: boolean;
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, data, isError, icon: Icon }) => {
  return (
    <div className={`bg-base-100 rounded-lg shadow-sm p-4 ${isError ? 'border border-red-500' : ''}`}>
      <div className="flex items-center gap-3">
        {Icon && <div className="text-primary"><Icon /></div>}
        <div>
          <p className="text-sm text-base-content/60">{title}</p>
          <p className="text-2xl font-bold text-base-content">{data}</p>
        </div>
      </div>
    </div>
  );
};

export default StatsCard;