import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  calculateRiskScore,
  calculateTotalGoldValue,
  generateExecutiveSummary,
  type ReportAnalytics
} from '../utils/reportAnalytics';

interface ReportAdvancedStatsProps {
  report: any;
  v: (name: string) => string;
}

export const ReportAdvancedStats: React.FC<ReportAdvancedStatsProps> = ({ report, v }) => {
  const stats = useMemo(() => {
    const goldItems = report.goldItems || report.gold_items || [];
    const riskScore = calculateRiskScore(report);
    const goldValue = calculateTotalGoldValue(goldItems);
    const summary = generateExecutiveSummary(report);

    return {
      riskScore,
      goldValue,
      summary,
      goldCount: goldItems.length,
      suspicionCount: report.suspicion_reasons?.length || 0,
      avgGoldWeight: goldItems.length > 0 ? 
        (goldItems.reduce((sum: number, item: any) => sum + (Number(item.weight) || 0), 0) / goldItems.length).toFixed(2) : 0
    };
  }, [report]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      style={{ backgroundColor: v('bg-card'), borderColor: v('border') }}
      className="border p-10 rounded-3xl shadow-sm space-y-8"
    >
      <div>
        <h3 style={{ color: v('gold') }} className="panel-subtitle mb-6">التحليلات المتقدمة</h3>
      </div>

      {/* Risk Score */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span style={{ color: v('text-secondary') }} className="meta-label">درجة الخطر</span>
          <span style={{ color: v('text-primary') }} className="text-2xl font-black">{stats.riskScore}/100</span>
        </div>
        <div style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border') }} className="h-2 rounded-full border overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stats.riskScore}%` }}
            transition={{ duration: 1, delay: 0.3 }}
            style={{
              backgroundColor: stats.riskScore >= 80 ? v('red') : stats.riskScore >= 50 ? v('amber') : v('gold'),
            }}
            className="h-full rounded-full"
          />
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          label="قطع ذهبية"
          value={stats.goldCount}
          icon="🏆"
          v={v}
        />
        <MetricCard
          label="أسباب الاشتباه"
          value={stats.suspicionCount}
          icon="🚩"
          v={v}
        />
        <MetricCard
          label="القيمة المقدرة"
          value={`$${stats.goldValue.toFixed(0)}`}
          icon="💰"
          v={v}
        />
        <MetricCard
          label="متوسط الوزن"
          value={`${stats.avgGoldWeight}g`}
          icon="⚖️"
          v={v}
        />
      </div>

      {/* Executive Summary */}
      <div className="space-y-3">
        <span style={{ color: v('text-secondary') }} className="meta-label">الملخص التنفيذي</span>
        <div
          style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border'), color: v('text-secondary') }}
          className="p-6 rounded-2xl border text-sm font-medium leading-relaxed whitespace-pre-wrap"
        >
          {stats.summary}
        </div>
      </div>
    </motion.section>
  );
};

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: string;
  v: (name: string) => string;
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value, icon, v }) => (
  <motion.div
    whileHover={{ scale: 1.05 }}
    style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border') }}
    className="border p-4 rounded-2xl text-center space-y-2 cursor-pointer transition-all"
  >
    <div className="text-2xl">{icon}</div>
    <div style={{ color: v('text-secondary') }} className="text-xs meta-label">{label}</div>
    <div style={{ color: v('text-primary') }} className="text-lg font-black">{value}</div>
  </motion.div>
);

export default ReportAdvancedStats;
