import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js'
import { BarChart3 } from 'lucide-react'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

export default function RevenueChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="glass-card p-8 text-center text-iki-drift">
        <BarChart3 size={48} className="mx-auto mb-4 opacity-30" />
        <p>No sales data available yet</p>
      </div>
    )
  }

  const labels = data.map(d => d.product_name)
  const revenue = data.map(d => parseFloat(d.total_revenue))
  const quantities = data.map(d => parseInt(d.total_quantity_sold))

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Revenue ($)',
        data: revenue,
        backgroundColor: 'rgba(196, 120, 91, 0.7)',
        borderColor: 'rgba(196, 120, 91, 1)',
        borderWidth: 1,
        borderRadius: 8,
        barPercentage: 0.6,
      },
      {
        label: 'Units Sold',
        data: quantities,
        backgroundColor: 'rgba(123, 142, 106, 0.7)',
        borderColor: 'rgba(123, 142, 106, 1)',
        borderWidth: 1,
        borderRadius: 8,
        barPercentage: 0.6,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#5C5752',
          padding: 20,
          usePointStyle: true,
          pointStyleWidth: 10,
          font: { family: 'Inter', size: 12 },
        },
      },
      tooltip: {
        backgroundColor: '#FFFFFF',
        titleColor: '#2D2A26',
        bodyColor: '#5C5752',
        borderColor: '#E8E3DD',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 12,
        titleFont: { family: 'Inter', weight: '600' },
        bodyFont: { family: 'Inter' },
      },
    },
    scales: {
      x: {
        ticks: { color: '#9A948D', font: { family: 'Inter', size: 11 } },
        grid: { display: false },
      },
      y: {
        ticks: { color: '#9A948D', font: { family: 'Inter', size: 11 } },
        grid: { color: 'rgba(232, 227, 221, 0.6)' },
      },
    },
  }

  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-3 mb-6">
        <BarChart3 size={20} className="text-iki-sage" />
        <h2 className="text-lg font-bold text-iki-ink">Revenue Analytics</h2>
      </div>
      <div className="h-80">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  )
}
