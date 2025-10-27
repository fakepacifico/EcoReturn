import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { GitMerge, Zap, Loader2, Check, X } from "lucide-react";
import { motion } from "framer-motion";

import MatchCard from "../components/dashboard/MatchCard";

export default function Matches() {
  const queryClient = useQueryClient();
  const [isMatching, setIsMatching] = useState(false);

  const { data: returns } = useQuery({
    queryKey: ['returns'],
    queryFn: () => base44.entities.ReturnRequest.list('-created_date', 100),
    initialData: [],
  });

  const { data: buyers } = useQuery({
    queryKey: ['buyers'],
    queryFn: () => base44.entities.BuyerInterest.list('-created_date', 100),
    initialData: [],
  });

  const { data: matches, isLoading: matchesLoading } = useQuery({
    queryKey: ['matches'],
    queryFn: () => base44.entities.Match.list('-created_date', 50),
    initialData: [],
  });

  const updateMatchMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Match.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
    },
  });

  const handleAccept = async (match) => {
    await updateMatchMutation.mutateAsync({
      id: match.id,
      data: { status: 'accepted' }
    });
  };

  const handleReject = async (match) => {
    await updateMatchMutation.mutateAsync({
      id: match.id,
      data: { status: 'rejected' }
    });
  };

  const runMatchingAlgorithm = async () => {
    setIsMatching(true);
    
    try {
      const pendingReturns = returns.filter(r => r.status === 'pending');
      const activeBuyers = buyers.filter(b => b.status === 'active');

      for (const returnReq of pendingReturns) {
        for (const buyer of activeBuyers) {
          // Check if categories match
          if (!buyer.interested_categories?.includes(returnReq.product_category)) {
            continue;
          }

          // Check if price is within budget
          if (returnReq.original_price > buyer.max_price) {
            continue;
          }

          // Check if condition is acceptable
          if (buyer.preferred_condition?.length > 0 && 
              !buyer.preferred_condition.includes(returnReq.condition)) {
            continue;
          }

          // Simple distance estimation (in real app, use geolocation API)
          const distance = Math.floor(Math.random() * 100) + 5;

          if (distance > buyer.max_distance_miles) {
            continue;
          }

          // Calculate match score
          let score = 100;
          score -= (distance / buyer.max_distance_miles) * 20; // Distance penalty
          score -= ((returnReq.original_price / buyer.max_price) * 10); // Price penalty
          if (returnReq.condition === "Like New") score += 10;

          // Calculate discounted price (30-50% off)
          const discount = 0.3 + (Math.random() * 0.2);
          const priceOffered = returnReq.original_price * (1 - discount);

          // Calculate CO2 saved (assume 2kg per 100 miles of traditional return shipping)
          const co2Saved = (200 - distance) / 100 * 2;

          // Check if match already exists
          const existingMatch = matches.find(
            m => m.return_request_id === returnReq.id && m.buyer_interest_id === buyer.id
          );

          if (!existingMatch) {
            await base44.entities.Match.create({
              return_request_id: returnReq.id,
              buyer_interest_id: buyer.id,
              match_score: Math.round(score),
              estimated_distance_miles: distance,
              price_offered: Math.round(priceOffered * 100) / 100,
              co2_saved_kg: Math.round(co2Saved * 10) / 10,
              status: 'pending',
            });
          }
        }
      }

      queryClient.invalidateQueries({ queryKey: ['matches'] });
    } catch (error) {
      console.error('Error running matching algorithm:', error);
    }

    setIsMatching(false);
  };

  const pendingMatches = matches.filter(m => m.status === 'pending');
  const acceptedMatches = matches.filter(m => m.status === 'accepted');
  const completedMatches = matches.filter(m => m.status === 'completed');

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                Smart Matches ⚡
              </h1>
              <p className="text-gray-600">AI-powered matching between returners and buyers</p>
            </div>
            <Button
              onClick={runMatchingAlgorithm}
              disabled={isMatching}
              className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 shadow-lg"
            >
              {isMatching ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Finding Matches...
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5 mr-2" />
                  Run Matching Algorithm
                </>
              )}
            </Button>
          </div>
        </motion.div>

        <Alert className="mb-6 border-purple-200 bg-purple-50">
          <GitMerge className="h-4 w-4 text-purple-600" />
          <AlertDescription className="text-purple-900">
            Our algorithm considers location, price, category, and condition to find the best matches automatically!
          </AlertDescription>
        </Alert>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 border-0 shadow-lg bg-gradient-to-br from-amber-50 to-orange-50">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Pending Matches</h3>
            <p className="text-3xl font-bold text-amber-600">{pendingMatches.length}</p>
          </Card>
          <Card className="p-6 border-0 shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Accepted Matches</h3>
            <p className="text-3xl font-bold text-blue-600">{acceptedMatches.length}</p>
          </Card>
          <Card className="p-6 border-0 shadow-lg bg-gradient-to-br from-emerald-50 to-green-50">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Completed</h3>
            <p className="text-3xl font-bold text-emerald-600">{completedMatches.length}</p>
          </Card>
        </div>

        {matchesLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <Card key={i} className="p-6 animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </Card>
            ))}
          </div>
        ) : matches.length === 0 ? (
          <Card className="p-12 text-center border-2 border-dashed">
            <GitMerge className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No matches yet</h3>
            <p className="text-gray-500 mb-4">Run the matching algorithm to find matches between returners and buyers!</p>
            <Button
              onClick={runMatchingAlgorithm}
              disabled={isMatching}
              className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
            >
              <Zap className="w-4 h-4 mr-2" />
              Run Algorithm
            </Button>
          </Card>
        ) : (
          <div className="space-y-6">
            {pendingMatches.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Pending Matches</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pendingMatches.map(match => {
                    const returnReq = returns.find(r => r.id === match.return_request_id);
                    const buyer = buyers.find(b => b.id === match.buyer_interest_id);
                    return (
                      <MatchCard
                        key={match.id}
                        match={match}
                        returnRequest={returnReq}
                        buyerInterest={buyer}
                        onAccept={handleAccept}
                        onReject={handleReject}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {acceptedMatches.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Accepted Matches</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {acceptedMatches.map(match => {
                    const returnReq = returns.find(r => r.id === match.return_request_id);
                    const buyer = buyers.find(b => b.id === match.buyer_interest_id);
                    return (
                      <MatchCard
                        key={match.id}
                        match={match}
                        returnRequest={returnReq}
                        buyerInterest={buyer}
                        onAccept={handleAccept}
                        onReject={handleReject}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {completedMatches.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Completed Matches</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {completedMatches.map(match => {
                    const returnReq = returns.find(r => r.id === match.return_request_id);
                    const buyer = buyers.find(b => b.id === match.buyer_interest_id);
                    return (
                      <MatchCard
                        key={match.id}
                        match={match}
                        returnRequest={returnReq}
                        buyerInterest={buyer}
                        onAccept={handleAccept}
                        onReject={handleReject}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}