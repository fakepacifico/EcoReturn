import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Leaf, MapPin, TrendingUp, Check, X } from "lucide-react";
import { motion } from "framer-motion";

const statusColors = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  accepted: "bg-blue-100 text-blue-800 border-blue-200",
  rejected: "bg-red-100 text-red-800 border-red-200",
  completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

export default function MatchCard({ match, returnRequest, buyerInterest, onAccept, onReject }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="hover:shadow-lg transition-shadow duration-300 border-0 bg-white">
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900 mb-1">
                Match Found!
              </h3>
              <p className="text-sm text-gray-500">
                {returnRequest?.product_name}
              </p>
            </div>
            <Badge className={`${statusColors[match.status]} border font-medium`}>
              {match.status}
            </Badge>
          </div>

          <div className="space-y-3 mb-4">
            <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <span className="text-sm font-medium text-gray-700">Match Score</span>
              </div>
              <span className="text-lg font-bold text-emerald-700">{match.match_score}%</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-gray-700">Distance</span>
              </div>
              <span className="text-sm font-semibold text-blue-700">~{match.estimated_distance_miles} miles</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Leaf className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-gray-700">CO₂ Saved</span>
              </div>
              <span className="text-sm font-semibold text-green-700">{match.co2_saved_kg} kg</span>
            </div>
          </div>

          <div className="border-t pt-4">
            <div className="grid grid-cols-2 gap-3 text-sm mb-4">
              <div>
                <p className="text-gray-500 mb-1">Buyer Location</p>
                <p className="font-medium text-gray-900">{buyerInterest?.location_city}</p>
              </div>
              <div>
                <p className="text-gray-500 mb-1">Price Offered</p>
                <p className="font-medium text-gray-900">${match.price_offered}</p>
              </div>
            </div>

            {match.status === 'pending' && (
              <div className="flex gap-2">
                <Button 
                  onClick={() => onAccept(match)}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Accept
                </Button>
                <Button 
                  onClick={() => onReject(match)}
                  variant="outline"
                  className="flex-1 hover:bg-red-50 hover:text-red-700 hover:border-red-300"
                >
                  <X className="w-4 h-4 mr-2" />
                  Reject
                </Button>
              </div>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}