import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Package, DollarSign, Plus, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Alert, AlertDescription } from "@/components/ui/alert";

const categories = ["Electronics", "Clothing", "Home & Garden", "Books", "Toys", "Sports", "Beauty", "Other"];
const conditions = ["Like New", "Lightly Used", "Good", "Fair"];

export default function FindProducts() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    interested_categories: [],
    preferred_brands: [],
    max_price: "",
    preferred_condition: [],
    location_city: "",
    location_state: "",
    location_zip: "",
    max_distance_miles: "50",
    buyer_name: "",
    buyer_email: "",
    buyer_phone: "",
  });

  const { data: returns, isLoading: returnsLoading } = useQuery({
    queryKey: ['returns'],
    queryFn: () => base44.entities.ReturnRequest.filter({ status: 'pending' }, '-created_date', 50),
    initialData: [],
  });

  const { data: buyerInterests } = useQuery({
    queryKey: ['buyerInterests'],
    queryFn: () => base44.entities.BuyerInterest.list('-created_date', 20),
    initialData: [],
  });

  const createInterestMutation = useMutation({
    mutationFn: (data) => base44.entities.BuyerInterest.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buyerInterests'] });
      setShowForm(false);
      setFormData({
        interested_categories: [],
        preferred_brands: [],
        max_price: "",
        preferred_condition: [],
        location_city: "",
        location_state: "",
        location_zip: "",
        max_distance_miles: "50",
        buyer_name: "",
        buyer_email: "",
        buyer_phone: "",
      });
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    createInterestMutation.mutate({
      ...formData,
      max_price: parseFloat(formData.max_price),
      max_distance_miles: parseFloat(formData.max_distance_miles),
      status: "active",
    });
  };

  const toggleCategory = (category) => {
    setFormData(prev => ({
      ...prev,
      interested_categories: prev.interested_categories.includes(category)
        ? prev.interested_categories.filter(c => c !== category)
        : [...prev.interested_categories, category]
    }));
  };

  const toggleCondition = (condition) => {
    setFormData(prev => ({
      ...prev,
      preferred_condition: prev.preferred_condition.includes(condition)
        ? prev.preferred_condition.filter(c => c !== condition)
        : [...prev.preferred_condition, condition]
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                Find Products 🔍
              </h1>
              <p className="text-gray-600">Browse available returns or register your interests</p>
            </div>
            <Button
              onClick={() => setShowForm(!showForm)}
              className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 shadow-lg"
            >
              <Plus className="w-5 h-5 mr-2" />
              {showForm ? 'Hide Form' : 'Register Interest'}
            </Button>
          </div>
        </motion.div>

        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8"
            >
              <Card className="border-0 shadow-xl overflow-hidden">
                <form onSubmit={handleSubmit}>
                  <div className="p-8 space-y-6">
                    <Alert className="border-blue-200 bg-blue-50">
                      <Sparkles className="h-4 w-4 text-blue-600" />
                      <AlertDescription className="text-blue-900">
                        Set your preferences and we'll notify you when matching products become available!
                      </AlertDescription>
                    </Alert>

                    <div>
                      <Label className="text-gray-700 font-medium mb-3 block">Interested Categories *</Label>
                      <div className="flex flex-wrap gap-2">
                        {categories.map(cat => (
                          <Badge
                            key={cat}
                            onClick={() => toggleCategory(cat)}
                            className={`cursor-pointer transition-all ${
                              formData.interested_categories.includes(cat)
                                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            }`}
                          >
                            {cat}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label className="text-gray-700 font-medium mb-3 block">Preferred Condition</Label>
                      <div className="flex flex-wrap gap-2">
                        {conditions.map(cond => (
                          <Badge
                            key={cond}
                            onClick={() => toggleCondition(cond)}
                            className={`cursor-pointer transition-all ${
                              formData.preferred_condition.includes(cond)
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            }`}
                          >
                            {cond}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="max_price" className="text-gray-700 font-medium">Maximum Price ($) *</Label>
                        <Input
                          id="max_price"
                          type="number"
                          step="0.01"
                          value={formData.max_price}
                          onChange={(e) => setFormData({...formData, max_price: e.target.value})}
                          placeholder="0.00"
                          required
                          className="mt-2"
                        />
                      </div>

                      <div>
                        <Label htmlFor="max_distance_miles" className="text-gray-700 font-medium">Max Distance (miles)</Label>
                        <Input
                          id="max_distance_miles"
                          type="number"
                          value={formData.max_distance_miles}
                          onChange={(e) => setFormData({...formData, max_distance_miles: e.target.value})}
                          placeholder="50"
                          className="mt-2"
                        />
                      </div>

                      <div>
                        <Label htmlFor="location_city" className="text-gray-700 font-medium">City *</Label>
                        <Input
                          id="location_city"
                          value={formData.location_city}
                          onChange={(e) => setFormData({...formData, location_city: e.target.value})}
                          placeholder="San Francisco"
                          required
                          className="mt-2"
                        />
                      </div>

                      <div>
                        <Label htmlFor="location_zip" className="text-gray-700 font-medium">ZIP Code *</Label>
                        <Input
                          id="location_zip"
                          value={formData.location_zip}
                          onChange={(e) => setFormData({...formData, location_zip: e.target.value})}
                          placeholder="94102"
                          required
                          className="mt-2"
                        />
                      </div>

                      <div>
                        <Label htmlFor="buyer_email" className="text-gray-700 font-medium">Email *</Label>
                        <Input
                          id="buyer_email"
                          type="email"
                          value={formData.buyer_email}
                          onChange={(e) => setFormData({...formData, buyer_email: e.target.value})}
                          placeholder="buyer@example.com"
                          required
                          className="mt-2"
                        />
                      </div>

                      <div>
                        <Label htmlFor="buyer_phone" className="text-gray-700 font-medium">Phone</Label>
                        <Input
                          id="buyer_phone"
                          type="tel"
                          value={formData.buyer_phone}
                          onChange={(e) => setFormData({...formData, buyer_phone: e.target.value})}
                          placeholder="(555) 123-4567"
                          className="mt-2"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 px-8 py-4 flex justify-end gap-3">
                    <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={createInterestMutation.isPending}
                      className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700"
                    >
                      {createInterestMutation.isPending ? 'Saving...' : 'Save Interest'}
                    </Button>
                  </div>
                </form>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Available Returns */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Available Returns</h2>

            {returnsLoading ? (
              <div className="grid md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map(i => (
                  <Card key={i} className="p-6 animate-pulse">
                    <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </Card>
                ))}
              </div>
            ) : returns.length === 0 ? (
              <Card className="p-12 text-center border-2 border-dashed">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No products available</h3>
                <p className="text-gray-500">Check back later or register your interest to get notified!</p>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {returns.map(returnReq => (
                  <motion.div
                    key={returnReq.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <Card className="hover:shadow-lg transition-shadow duration-300">
                      {returnReq.image_url && (
                        <div className="h-48 bg-gray-100 overflow-hidden">
                          <img 
                            src={returnReq.image_url} 
                            alt={returnReq.product_name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">{returnReq.product_name}</h3>
                        <div className="flex flex-wrap gap-2 mb-3">
                          <Badge variant="outline">{returnReq.product_category}</Badge>
                          <Badge className="bg-emerald-100 text-emerald-700">{returnReq.condition}</Badge>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-gray-600">
                            <DollarSign className="w-4 h-4 text-emerald-600" />
                            <span className="font-semibold">${returnReq.original_price}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <MapPin className="w-4 h-4 text-blue-600" />
                            <span>{returnReq.location_city}</span>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Your Interests */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Your Interests</h2>
            {buyerInterests.length === 0 ? (
              <Card className="p-8 text-center border-2 border-dashed">
                <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-sm font-semibold text-gray-900 mb-2">No interests yet</h3>
                <p className="text-xs text-gray-500 mb-4">Register your first interest</p>
                <Button
                  onClick={() => setShowForm(true)}
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Get Started
                </Button>
              </Card>
            ) : (
              <div className="space-y-4">
                {buyerInterests.map(interest => (
                  <Card key={interest.id} className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-gray-900">Interest #{interest.id.slice(0, 8)}</h3>
                      <Badge className={interest.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-800'}>
                        {interest.status}
                      </Badge>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="text-gray-500">Categories:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {interest.interested_categories?.map(cat => (
                            <Badge key={cat} variant="outline" className="text-xs">{cat}</Badge>
                          ))}
                        </div>
                      </div>
                      <div className="text-gray-600">
                        <span className="text-gray-500">Max Price:</span> ${interest.max_price}
                      </div>
                      <div className="text-gray-600">
                        <span className="text-gray-500">Location:</span> {interest.location_city}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}