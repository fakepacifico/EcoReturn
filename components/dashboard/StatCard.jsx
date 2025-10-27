import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";

export default function StatCard({ title, value, subtitle, icon: Icon, color = "emerald", trend }) {
  const colorClasses = {
    emerald: "from-emerald-500 to-green-600 shadow-emerald-500/20",
    blue: "from-blue-500 to-cyan-600 shadow-blue-500/20",
    amber: "from-amber-500 to-orange-600 shadow-amber-500/20",
    purple: "from-purple-500 to-pink-600 shadow-purple-500/20",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-gray-50/50">
        <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${colorClasses[color]} opacity-5 rounded-full blur-2xl`} />
        <div className="p-6 relative">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
              <p className="text-3xl font-bold text-gray-900">{value}</p>
            </div>
            <div className={`p-3 rounded-xl bg-gradient-to-br ${colorClasses[color]} shadow-lg`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
          </div>
          {subtitle && (
            <p className="text-sm text-gray-500">{subtitle}</p>
          )}
          {trend && (
            <div className="mt-2 flex items-center gap-1 text-sm">
              <span className="text-emerald-600 font-medium">{trend}</span>
              <span className="text-gray-500">vs last month</span>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}