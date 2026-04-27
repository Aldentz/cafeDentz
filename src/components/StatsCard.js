'use client';

export default function StatsCard({ title, value, icon, color = 'primary', delay = 0 }) {
  const colorMap = {
    primary: 'from-primary to-primary-light',
    secondary: 'from-secondary to-pink-300',
    accent: 'from-accent to-accent-light',
    success: 'from-success to-emerald-400',
    warning: 'from-warning to-amber-400',
    danger: 'from-danger to-red-400',
    info: 'from-info to-blue-400',
  };

  return (
    <div
      className="animate__animated animate__fadeInUp bg-white rounded-2xl p-6 shadow-sm border border-border hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-text-secondary text-sm font-medium mb-1">{title}</p>
          <p className="text-2xl font-bold text-text-primary">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colorMap[color]} flex items-center justify-center text-white text-xl shadow-lg`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
