import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Package, Sparkles, Upload } from "lucide-react";
import { motion } from "framer-motion";
import { Alert, AlertDescription } from "@/components/ui/alert";

const categories = ["Electronics", "Clothing", "Home & Garden", "Books", "Toys", "Sports", "Beauty", "Other"];
const conditions = ["Like New", "Lightly Used", "Good", "Fair"];

export default function CreateReturn() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isUploading, setIsUploading] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(currentUser => {
      setUser(currentUser);
      setFormData(prev => ({
        ...prev,
        returner_name: currentUser.full_name || "",
        returner_email: currentUser.email || "",
      }));
    }).catch(() => {});
  }, []);

  const [formData, setFormData] = useState({
    product_name: "",
    product_category: "",
    brand: "",
    original_price: "",
    condition: "",
    reason: "",
    description: "",
    image_url: "",
    location_address: "",
    location_city: "",
    location_state: "",
    location_zip: "",
    returner_name: "",
    returner_email: "",
    returner_phone: "",
  });

  const createReturnMutation = useMutation({
    mutationFn: (data) => base44.entities.ReturnRequest.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['returns'] });
      navigate(createPageUrl("Dashboard"));
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    createReturnMutation.mutate({
      ...formData,
      original_price: parseFloat(formData.original_price),
      status: "pending",
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData(prev => ({ ...prev, image_url: file_url }));
    } catch (error) {
      console.error("Error uploading image:", error);
    }
    setIsUploading(false);
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Button
            variant="ghost"
            onClick={() => navigate(createPageUrl("Dashboard"))}
            className="mb-4 hover:bg-emerald-50"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>

          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Create Return Request</h1>
              <p className="text-gray-600">List your product and find a nearby buyer</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Alert className="mb-6 border-emerald-200 bg-emerald-50">
            <Sparkles className="h-4 w-4 text-emerald-600" />
            <AlertDescription className="text-emerald-900">
              Our smart matching algorithm will automatically find nearby buyers interested in your product!
            </AlertDescription>
          </Alert>

          <form onSubmit={handleSubmit}>
            <Card className="border-0 shadow-xl overflow-hidden">
              <div className="p-8 space-y-8">
                {/* Product Information */}
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Package className="w-5 h-5 text-emerald-600" />
                    Product Information
                  </h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <Label htmlFor="product_name" className="text-gray-700 font-medium">Product Name *</Label>
                      <Input
                        id="product_name"
                        value={formData.product_name}
                        onChange={(e) => setFormData({...formData, product_name: e.target.value})}
                        placeholder="e.g., iPhone 13 Pro"
                        required
                        className="mt-2"
                      />
                    </div>

                    <div>
                      <Label htmlFor="product_category" className="text-gray-700 font-medium">Category *</Label>
                      <Select
                        value={formData.product_category}
                        onValueChange={(value) => setFormData({...formData, product_category: value})}
                        required
                      >
                        <SelectTrigger className="mt-2">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="brand" className="text-gray-700 font-medium">Brand</Label>
                      <Input
                        id="brand"
                        value={formData.brand}
                        onChange={(e) => setFormData({...formData, brand: e.target.value})}
                        placeholder="e.g., Apple"
                        className="mt-2"
                      />
                    </div>

                    <div>
                      <Label htmlFor="original_price" className="text-gray-700 font-medium">Original Price ($) *</Label>
                      <Input
                        id="original_price"
                        type="number"
                        step="0.01"
                        value={formData.original_price}
                        onChange={(e) => setFormData({...formData, original_price: e.target.value})}
                        placeholder="0.00"
                        required
                        className="mt-2"
                      />
                    </div>

                    <div>
                      <Label htmlFor="condition" className="text-gray-700 font-medium">Condition *</Label>
                      <Select
                        value={formData.condition}
                        onValueChange={(value) => setFormData({...formData, condition: value})}
                        required
                      >
                        <SelectTrigger className="mt-2">
                          <SelectValue placeholder="Select condition" />
                        </SelectTrigger>
                        <SelectContent>
                          {conditions.map(cond => (
                            <SelectItem key={cond} value={cond}>{cond}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="md:col-span-2">
                      <Label htmlFor="reason" className="text-gray-700 font-medium">Reason for Return</Label>
                      <Input
                        id="reason"
                        value={formData.reason}
                        onChange={(e) => setFormData({...formData, reason: e.target.value})}
                        placeholder="e.g., Wrong size, Changed mind"
                        className="mt-2"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <Label htmlFor="description" className="text-gray-700 font-medium">Description</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        placeholder="Additional details about the product..."
                        rows={3}
                        className="mt-2"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <Label className="text-gray-700 font-medium">Product Image</Label>
                      <div className="mt-2 flex items-center gap-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => document.getElementById('image-upload').click()}
                          disabled={isUploading}
                          className="hover:bg-emerald-50"
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          {isUploading ? 'Uploading...' : 'Upload Image'}
                        </Button>
                        <input
                          id="image-upload"
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                        {formData.image_url && (
                          <img src={formData.image_url} alt="Preview" className="w-20 h-20 object-cover rounded-lg" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Location Information */}
                <div className="border-t pt-8">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Location Information</h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <Label htmlFor="location_address" className="text-gray-700 font-medium">Street Address</Label>
                      <Input
                        id="location_address"
                        value={formData.location_address}
                        onChange={(e) => setFormData({...formData, location_address: e.target.value})}
                        placeholder="123 Main St"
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
                      <Label htmlFor="location_state" className="text-gray-700 font-medium">State/Province</Label>
                      <Input
                        id="location_state"
                        value={formData.location_state}
                        onChange={(e) => setFormData({...formData, location_state: e.target.value})}
                        placeholder="CA"
                        className="mt-2"
                      />
                    </div>

                    <div>
                      <Label htmlFor="location_zip" className="text-gray-700 font-medium">ZIP/Postal Code *</Label>
                      <Input
                        id="location_zip"
                        value={formData.location_zip}
                        onChange={(e) => setFormData({...formData, location_zip: e.target.value})}
                        placeholder="94102"
                        required
                        className="mt-2"
                      />
                    </div>
                  </div>
                </div>

                {/* Contact Information - Pre-filled */}
                <div className="border-t pt-8">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Contact Information</h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="returner_name" className="text-gray-700 font-medium">Full Name</Label>
                      <Input
                        id="returner_name"
                        value={formData.returner_name}
                        onChange={(e) => setFormData({...formData, returner_name: e.target.value})}
                        placeholder="John Doe"
                        className="mt-2"
                      />
                    </div>

                    <div>
                      <Label htmlFor="returner_email" className="text-gray-700 font-medium">Email *</Label>
                      <Input
                        id="returner_email"
                        type="email"
                        value={formData.returner_email}
                        onChange={(e) => setFormData({...formData, returner_email: e.target.value})}
                        placeholder="john@example.com"
                        required
                        className="mt-2"
                        disabled
                      />
                    </div>

                    <div>
                      <Label htmlFor="returner_phone" className="text-gray-700 font-medium">Phone</Label>
                      <Input
                        id="returner_phone"
                        type="tel"
                        value={formData.returner_phone}
                        onChange={(e) => setFormData({...formData, returner_phone: e.target.value})}
                        placeholder="(555) 123-4567"
                        className="mt-2"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 px-8 py-6 flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(createPageUrl("Dashboard"))}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createReturnMutation.isPending}
                  className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 shadow-lg"
                >
                  {createReturnMutation.isPending ? 'Creating...' : 'Create Return Request'}
                </Button>
              </div>
            </Card>
          </form>
        </motion.div>
      </div>
    </div>
  );
}