import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Chart.js configuration
ChartJS.defaults.color = '#6b7280';
ChartJS.defaults.font.family = 'Inter, system-ui, sans-serif';

// Common chart options
const commonOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      titleColor: '#ffffff',
      bodyColor: '#ffffff',
      borderColor: '#374151',
      borderWidth: 1,
      cornerRadius: 8,
      displayColors: false,
      padding: 12,
    },
  },
  scales: {
    x: {
      grid: {
        display: false,
      },
      ticks: {
        color: '#6b7280',
        font: {
          size: 12,
        },
      },
    },
    y: {
      grid: {
        color: '#e5e7eb',
        borderDash: [2, 4],
      },
      ticks: {
        color: '#6b7280',
        font: {
          size: 12,
        },
        callback: function(value: any) {
          return '$' + value.toLocaleString();
        },
      },
    },
  },
};

// Area Chart Component
const AreaChartComponent: React.FC<{
  data: Array<{ _id: string; total: number; count: number }>;
  className?: string;
}> = ({ data, className }) => {
  const chartData = {
    labels: data.map(item => item._id),
    datasets: [
      {
        label: 'Revenue',
        data: data.map(item => item.total),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#3b82f6',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  return (
    <div className={className} style={{ height: '300px' }}>
      <Line data={chartData} options={commonOptions} />
    </div>
  );
};

// Bar Chart Component
const BarChartComponent: React.FC<{
  data: Array<{ period: string; revenue: number; orders: number; avgOrder: number }>;
  className?: string;
}> = ({ data, className }) => {
  const chartData = {
    labels: data.map(item => item.period),
    datasets: [
      {
        label: 'Revenue',
        data: data.map(item => item.revenue),
        backgroundColor: '#10b981',
        borderRadius: 4,
        borderSkipped: false,
      },
      {
        label: 'Orders',
        data: data.map(item => item.orders),
        backgroundColor: '#f59e0b',
        borderRadius: 4,
        borderSkipped: false,
      },
    ],
  };

  const options = {
    ...commonOptions,
    plugins: {
      ...commonOptions.plugins,
      legend: {
        display: true,
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          color: '#6b7280',
        },
      },
    },
    scales: {
      ...commonOptions.scales,
      x: {
        ...commonOptions.scales.x,
        ticks: {
          ...commonOptions.scales.x.ticks,
          maxRotation: 45,
          minRotation: 45,
        },
      },
    },
    // Add bar width control
    datasets: {
      bar: {
        barPercentage: 0.6, // Controls bar width (0.6 = 60% of available space)
        categoryPercentage: 0.8, // Controls space between categories
      },
    },
  };

  return (
    <div className={className} style={{ height: '300px' }}>
      <Line data={chartData} options={options} />
    </div>
  );
};

// Doughnut Chart Component (for Order Status)
const DoughnutChartComponent: React.FC<{
  data: { [key: string]: number };
  className?: string;
}> = ({ data, className }) => {
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
  
  // Calculate total for percentage calculations
  const total = Object.values(data).reduce((sum, value) => sum + value, 0);
  
  const chartData = {
    labels: Object.keys(data),
    datasets: [
      {
        data: Object.values(data),
        backgroundColor: colors,
        borderColor: '#ffffff',
        borderWidth: 2,
        cutout: '60%',
        hoverOffset: 8, // Makes segments pop out on hover
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          color: '#6b7280',
          generateLabels: (chart: any) => {
            const data = chart.data;
            if (data.labels.length && data.datasets.length) {
              return data.labels.map((label: string, i: number) => {
                const value = data.datasets[0].data[i];
                const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0';
                return {
                  text: `${label}: ${value} (${percentage}%)`,
                  fillStyle: colors[i],
                  strokeStyle: colors[i],
                  lineWidth: 0,
                  pointStyle: 'circle',
                  hidden: false,
                  index: i,
                };
              });
            }
            return [];
          },
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#374151',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        padding: 12,
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.parsed;
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0';
            return `${label}: ${value} orders (${percentage}%)`;
          },
          title: (tooltipItems: any) => {
            return `Order Status: ${tooltipItems[0].label}`;
          },
        },
      },
    },
    scales: {
      x: {
        display: false,
      },
      y: {
        display: false,
      },
    },
    interaction: {
      intersect: false,
      mode: 'nearest' as const,
    },
    animation: {
      animateRotate: true,
      animateScale: true,
    },
  };

  return (
    <div className={className} style={{ height: '300px' }}>
      <Doughnut data={chartData} options={options} />
    </div>
  );
};

// Line Chart Component
const LineChartComponent: React.FC<{
  data: Array<{ _id: string; total: number; count: number }>;
  className?: string;
}> = ({ data, className }) => {
  const chartData = {
    labels: data.map(item => item._id),
    datasets: [
      {
        label: 'Revenue',
        data: data.map(item => item.total),
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        fill: false,
        tension: 0.4,
        pointBackgroundColor: '#8b5cf6',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  return (
    <div className={className} style={{ height: '300px' }}>
      <Line data={chartData} options={commonOptions} />
    </div>
  );
};

// Dual Axis Chart Component (Revenue and Orders on same chart)
const DualAxisChartComponent: React.FC<{
  data: Array<{ 
    period: string; 
    revenue: number; 
    orders: number; 
    avgOrder: number;
  }>;
  className?: string;
}> = ({ data, className }) => {
  const chartData = {
    labels: data.map(item => item.period),
    datasets: [
      {
        label: 'Revenue',
        data: data.map(item => item.revenue),
        borderColor: '#3b82f6', // Blue
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: false,
        tension: 0.4,
        pointBackgroundColor: '#3b82f6',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        borderWidth: 2,
        yAxisID: 'y', // Primary Y-axis
      },
      {
        label: 'Orders',
        data: data.map(item => item.orders),
        borderColor: '#10b981', // Green
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: false,
        tension: 0.4,
        pointBackgroundColor: '#10b981',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        borderWidth: 2,
        yAxisID: 'y1', // Secondary Y-axis
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          color: '#6b7280',
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#374151',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        padding: 12,
        callbacks: {
          label: (context: any) => {
            const label = context.dataset.label;
            const value = context.parsed;
            
            if (label === 'Revenue') {
              return `${label}: $${value.toLocaleString()}`;
            } else {
              return `${label}: ${value.toLocaleString()}`;
            }
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#6b7280',
          font: {
            size: 12,
          },
        },
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        grid: {
          color: '#e5e7eb',
          borderDash: [2, 4],
        },
        ticks: {
          color: '#3b82f6',
          font: {
            size: 12,
          },
          callback: function(value: any) {
            return '$' + value.toLocaleString();
          },
        },
        title: {
          display: true,
          text: 'Revenue ($)',
          color: '#3b82f6',
        },
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          color: '#10b981',
          font: {
            size: 12,
          },
        },
        title: {
          display: true,
          text: 'Orders (Count)',
          color: '#10b981',
        },
      },
    },
  };

  return (
    <div className={className} style={{ height: '300px' }}>
      <Line data={chartData} options={options} />
    </div>
  );
};

// Product Performance Trends Chart Component (Multi-line chart)
const SaleStatisticsChartComponent: React.FC<{
  data: Array<{ 
    month: string; 
    sales: number; 
    visitors: number; 
    products: number;
    productCount?: number;
  }>;
  className?: string;
}> = ({ data, className }) => {
  const chartData = {
    labels: data.map(item => item.month),
    datasets: [
      {
        label: 'Revenue',
        data: data.map(item => item.sales),
        borderColor: '#ec4899', // Pink
        backgroundColor: 'rgba(236, 72, 153, 0.1)',
        fill: false,
        tension: 0.4,
        pointBackgroundColor: '#ec4899',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        borderWidth: 2,
      },
      {
        label: 'Units Sold',
        data: data.map(item => item.visitors),
        borderColor: '#10b981', // Green
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: false,
        tension: 0.4,
        pointBackgroundColor: '#10b981',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        borderWidth: 2,
      },
      {
        label: 'Average Order',
        data: data.map(item => item.products),
        borderColor: '#3b82f6', // Blue
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: false,
        tension: 0.4,
        pointBackgroundColor: '#3b82f6',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        borderWidth: 2,
      },
      {
        label: 'Product Count',
        data: data.map(item => item.productCount || 0),
        borderColor: '#8b5cf6', // Purple
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        fill: false,
        tension: 0.4,
        pointBackgroundColor: '#8b5cf6',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          color: '#6b7280',
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#374151',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        padding: 12,
        callbacks: {
          label: (context: any) => {
            const label = context.dataset.label;
            const value = context.parsed;
            
            // Format values based on the label
            if (label === 'Revenue') {
              return `${label}: ₦${value.toLocaleString()}`;
            } else if (label === 'Average Order') {
              return `${label}: ₦${value.toFixed(2)}`;
            } else if (label === 'Product Count') {
              return `${label}: ${value.toLocaleString()}`;
            } else {
              return `${label}: ${value.toLocaleString()}`;
            }
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#6b7280',
          font: {
            size: 12,
          },
        },
      },
      y: {
        grid: {
          color: '#e5e7eb',
          borderDash: [2, 4],
        },
        ticks: {
          color: '#6b7280',
          font: {
            size: 12,
          },
          callback: function(value: any) {
            return value.toLocaleString();
          },
        },
      },
    },
    interaction: {
      intersect: false,
      mode: 'index' as const,
    },
  };

  return (
    <div className={className} style={{ height: '300px' }}>
      <Line data={chartData} options={options} />
    </div>
  );
};

// Order Trends Chart Component
const OrderTrendsChartComponent: React.FC<{
  data: Array<{ _id: string; total: number; count: number }>;
  className?: string;
}> = ({ data, className }) => {
  const chartData = {
    labels: data.map(item => item._id),
    datasets: [
      {
        label: 'Orders',
        data: data.map(item => item.count),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#ef4444',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          color: '#6b7280',
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#374151',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        padding: 12,
        callbacks: {
          label: (context: any) => {
            return `Orders: ${context.parsed} on ${context.label}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#6b7280',
          font: {
            size: 12,
          },
        },
      },
      y: {
        grid: {
          color: '#e5e7eb',
          borderDash: [2, 4],
        },
        ticks: {
          color: '#6b7280',
          font: {
            size: 12,
          },
          callback: function(value: any) {
            return value.toLocaleString();
          },
        },
      },
    },
  };

  return (
    <div className={className} style={{ height: '300px' }}>
      <Line data={chartData} options={options} />
    </div>
  );
};

// Product Performance Chart Component (Dual Axis)
const ProductPerformanceChartComponent: React.FC<{
  data: Array<{ name: string; unitsSold: number; revenue: number; revenueChange: number }>;
  className?: string;
}> = ({ data, className }) => {
  const chartData = {
    labels: data.map(item => item.name),
    datasets: [
      {
        label: 'Revenue',
        data: data.map(item => item.revenue),
        borderColor: '#3b82f6', // Blue
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: false,
        tension: 0.4,
        pointBackgroundColor: '#3b82f6',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        borderWidth: 2,
        yAxisID: 'y', // Primary Y-axis
      },
      {
        label: 'Units Sold',
        data: data.map(item => item.unitsSold),
        borderColor: '#10b981', // Green
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: false,
        tension: 0.4,
        pointBackgroundColor: '#10b981',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        borderWidth: 2,
        yAxisID: 'y1', // Secondary Y-axis
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          color: '#6b7280',
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#374151',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        padding: 12,
        callbacks: {
          label: (context: any) => {
            const label = context.dataset.label;
            const value = context.parsed;
            const product = data[context.dataIndex];
            
            if (label === 'Revenue') {
              return [
                `${label}: $${value.toLocaleString()}`,
                `Change: ${product.revenueChange >= 0 ? '+' : ''}${product.revenueChange}%`,
              ];
            } else {
              return `${label}: ${value.toLocaleString()}`;
            }
          },
          title: (tooltipItems: any) => {
            return `Product: ${tooltipItems[0].label}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#6b7280',
          font: {
            size: 11,
          },
          maxRotation: 45,
          minRotation: 45,
        },
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        grid: {
          color: '#e5e7eb',
          borderDash: [2, 4],
        },
        ticks: {
          color: '#3b82f6',
          font: {
            size: 12,
          },
          callback: function(value: any) {
            return '$' + value.toLocaleString();
          },
        },
        title: {
          display: true,
          text: 'Revenue ($)',
          color: '#3b82f6',
        },
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          color: '#10b981',
          font: {
            size: 12,
          },
        },
        title: {
          display: true,
          text: 'Units Sold (Count)',
          color: '#10b981',
        },
      },
    },
  };

  return (
    <div className={className} style={{ height: '300px' }}>
      <Bar data={chartData} options={options} />
    </div>
  );
};

// Export all components
export {
  AreaChartComponent,
  BarChartComponent,
  DoughnutChartComponent,
  LineChartComponent,
  OrderTrendsChartComponent,
  ProductPerformanceChartComponent,
  SaleStatisticsChartComponent,
  DualAxisChartComponent,
};
