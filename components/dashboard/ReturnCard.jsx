import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Package, MapPin, Calendar, DollarSign, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

const statusColors = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  matched: "bg-blue-100 text-blue-800 border-blue-200",
  completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  cancelled: "bg-gray-100 text-gray-800 border-gray-200",
};

const conditionColors = {
  "Like New": "bg-emerald-100 text-emerald-700",
  "Lightly Used": "bg-blue-100 text-blue-700",
  "Good": "bg-amber-100 text-amber-700",
  "Fair": "bg-orange-100 text-orange-700",
};

export default function ReturnCard({ returnRequest, onViewDetails }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-white overflow-hidden">
        <div className="flex flex-col md:flex-row">
          {returnRequest.image_url && (
            <div className="md:w-48 h-48 bg-gray-100 overflow-hidden">
              <img 
                src={returnRequest.image_url} 
                alt={returnRequest.product_name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            </div>
          )}
          <div className="flex-1 p-6">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-1">{returnRequest.product_name}</h3>
                {returnRequest.brand && (
                  <p className="text-sm text-gray-500">{returnRequest.brand}</p>
                )}
              </div>
              <Badge className={`${statusColors[returnRequest.status]} border font-medium`}>
                {returnRequest.status}
              </Badge>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              <Badge variant="outline" className="text-xs">
                <Package className="w-3 h-3 mr-1" />
                {returnRequest.product_category}
              </Badge>
              <Badge className={conditionColors[returnRequest.condition]}>
                {returnRequest.condition}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <DollarSign className="w-4 h-4 text-emerald-600" />
                <span className="font-semibold text-gray-900">${returnRequest.original_price}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span>{returnRequest.location_city}, {returnRequest.location_state}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600 col-span-2">
                <Calendar className="w-4 h-4 text-purple-600" />
                <span>{format(new Date(returnRequest.created_date), "MMM d, yyyy")}</span>
              </div>
            </div>

            {returnRequest.description && (
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">{returnRequest.description}</p>
            )}

            <Button 
              onClick={() => onViewDetails(returnRequest)}
              className="w-full md:w-auto bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white shadow-lg shadow-emerald-500/30"
            >
              View Details <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}