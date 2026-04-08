import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Card, CardContent } from './ui/card';

export const KPICard = ({
  title,
  value,
  growth,
  icon: Icon,
  iconColor = 'bg-blue-500',
  prefix = '',
  suffix = '',
}) => {
  const isPositive = growth !== undefined && growth >= 0;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{title}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
            </p>
            {growth !== undefined && (
              <div className={`flex items-center gap-1 mt-2 text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                <span>{Math.abs(growth).toFixed(1)}%</span>
                <span className="text-gray-500 text-xs">vs last period</span>
              </div>
            )}
          </div>
          <div className={`p-3 rounded-lg ${iconColor} bg-opacity-10`}>
            <Icon className={`h-6 w-6 ${iconColor.replace('bg-', 'text-')}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
