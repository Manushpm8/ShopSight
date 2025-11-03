"use client";

import { useState, useRef } from 'react';
import { AlertCircle, ShoppingBag, TrendingUp, Users, BarChart3, Sparkles, LineChart } from 'lucide-react';
import SearchBar from '@/components/SearchBar';
import SalesChart from '@/components/SalesChart';
import InsightsPanel from '@/components/InsightsPanel';
import ForecastChart from '@/components/ForecastChart';
import SegmentCards from '@/components/SegmentCards';
import LoadingSpinner from '@/components/LoadingSpinner';
import ProductImage from '@/components/ProductImage';
import AIAgent from '@/components/AIAgent';
import {
  searchProducts,
  getSalesHistory,
  getInsights,
  getForecast,
  getSegments,
  Product,
  SalesHistory,
  InsightsResponse,
  ForecastResponse,
  SegmentationResponse,
} from '@/lib/api';

export default function Home() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [queryInterpretation, setQueryInterpretation] = useState<string>('');
  
  const [salesData, setSalesData] = useState<SalesHistory | null>(null);
  const [insights, setInsights] = useState<InsightsResponse | null>(null);
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [segments, setSegments] = useState<SegmentationResponse | null>(null);
  
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Ref for scrolling to analytics section
  const analyticsRef = useRef<HTMLDivElement>(null);

  const handleSearch = async (query: string) => {
    setIsSearching(true);
    setError(null);
    setSelectedProduct(null);
    setSalesData(null);
    setInsights(null);
    setForecast(null);
    setSegments(null);
    setQueryInterpretation(''); // Clear old interpretation immediately

    try {
      const result = await searchProducts(query);
      setSearchResults(result.products);
      setQueryInterpretation(result.query_interpretation);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to search products. Make sure the backend is running.');
      console.error('Search error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleProductSelect = async (product: Product) => {
    setSelectedProduct(product);
    setIsLoadingData(true);
    setError(null);

    try {
      // Fetch all data in parallel
      const [salesResult, insightsResult, forecastResult, segmentsResult] = await Promise.all([
        getSalesHistory(product.article_id),
        getInsights(product.article_id),
        getForecast(product.article_id),
        getSegments(product.article_id),
      ]);

      setSalesData(salesResult);
      setInsights(insightsResult);
      setForecast(forecastResult);
      setSegments(segmentsResult);
      
      // Scroll to analytics section after content loads
      setTimeout(() => {
        if (analyticsRef.current) {
          analyticsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load product data');
      console.error('Data loading error:', err);
    } finally {
      setIsLoadingData(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-lg border-b border-slate-700/50 shadow-xl">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl shadow-lg">
              <ShoppingBag className="text-white" size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                ShopSight
          </h1>
              <p className="text-sm text-slate-400">AI-Powered E-commerce Analytics</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Search Section */}
        <div className="mb-8">
          <SearchBar onSearch={handleSearch} isLoading={isSearching} />
          
          {queryInterpretation && (
            <div className="mt-4 text-center">
              <p className="text-slate-400 italic">
                {queryInterpretation}
              </p>
            </div>
          )}
        </div>

        {/* Loading State */}
        {isSearching && (
          <LoadingSpinner message="Searching products with AI..." size="lg" />
        )}

        {/* Error State */}
        {error && (
          <div className="mb-8 p-6 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-3 backdrop-blur-sm">
            <AlertCircle className="text-red-400 mt-1" size={20} />
            <div>
              <h3 className="font-semibold text-red-300 mb-1">Error</h3>
              <p className="text-red-200">{error}</p>
            </div>
          </div>
        )}

        {/* Search Results */}
        {!isSearching && !selectedProduct && queryInterpretation && (
          <div className="mb-8">
            {searchResults.length > 0 ? (
              <>
                <h2 className="text-xl text-slate-100 font-bold mb-4">Search Results ({searchResults.length})</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {searchResults.map((product) => (
                    <button
                      key={product.article_id}
                      onClick={() => handleProductSelect(product)}
                      className="flex gap-4 p-4 bg-slate-800/50 backdrop-blur-sm rounded-xl border-2 border-slate-700/50 
                               hover:border-cyan-500 hover:shadow-xl hover:shadow-cyan-500/20 transition-all duration-200 text-left group"
                    >
                      <ProductImage
                        imageUrl={product.image_url}
                        productName={product.name}
                        size="sm"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-100 mb-2 group-hover:text-cyan-400 transition-colors">{product.name}</h3>
                        <div className="text-sm text-slate-400 space-y-1">
                          <p>{product.product_type} • {product.section}</p>
                          {product.color && <p className="text-xs">Color: {product.color}</p>}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl shadow-lg border border-slate-700/50 p-12 text-center">
                <div className="max-w-md mx-auto">
                  <div className="mb-4 text-slate-600">
                    <ShoppingBag size={64} className="mx-auto" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-100 mb-2">No Products Found</h3>
                  <p className="text-slate-400 mb-4">
                    We couldn't find any products with sales data matching your search.
                  </p>
                  <p className="text-sm text-slate-500">
                    Try different keywords or browse our example searches above.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Product Analytics */}
        {selectedProduct && (
          <div ref={analyticsRef} className="space-y-6">
            {/* Back Button */}
            {searchResults.length > 0 && (
              <button
                onClick={() => setSelectedProduct(null)}
                className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-medium transition-colors group"
              >
                <span className="group-hover:-translate-x-1 transition-transform">←</span>
                <span>Back to Results ({searchResults.length} products)</span>
              </button>
            )}
            
            {/* Product Header */}
            <div className="bg-gradient-to-br from-slate-800/80 to-slate-800/50 backdrop-blur-lg rounded-xl shadow-xl border border-slate-700/50 p-6">
              <div className="flex flex-col md:flex-row gap-6">
                <ProductImage
                  imageUrl={selectedProduct.image_url}
                  productName={selectedProduct.name}
                  size="lg"
                  className="shadow-xl ring-2 ring-slate-700/50"
                />
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-slate-100 mb-3">{selectedProduct.name}</h2>
                  <div className="flex flex-wrap gap-2 text-sm mb-3">
                    <span className="px-3 py-1 bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-full">
                      {selectedProduct.product_type}
                    </span>
                    <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full">
                      {selectedProduct.section}
                    </span>
                    {selectedProduct.color && (
                      <span className="px-3 py-1 bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded-full">
                        {selectedProduct.color}
                      </span>
                    )}
                  </div>
                  {selectedProduct.description && (
                    <p className="text-slate-300 leading-relaxed">{selectedProduct.description}</p>
                  )}
                </div>
              </div>
            </div>

            {isLoadingData ? (
              <LoadingSpinner message="Loading analytics data..." size="lg" />
            ) : (
              <div className="space-y-6">
                {/* Analytics Grid - Main Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column: AI Agent (Sticky) */}
                  <div className="lg:col-span-1">
                    <div className="lg:sticky lg:top-6 lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
                      <AIAgent 
                        articleId={selectedProduct.article_id}
                        productName={selectedProduct.name}
                      />
                    </div>
                  </div>

                  {/* Right Column: Analytics Sections */}
                  <div className="lg:col-span-2 space-y-8">
                    {/* Sales Performance Section */}
                    {salesData && (
                      <div className="animate-fadeIn">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-cyan-500/20 rounded-lg">
                            <BarChart3 className="text-cyan-400" size={24} />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-slate-100">Sales Performance</h3>
                            <p className="text-sm text-slate-400">Historical sales data and trends</p>
                          </div>
                        </div>
                        <SalesChart data={salesData} />
                      </div>
                    )}

                    {/* AI Insights Section */}
                    {insights && (
                      <div className="animate-fadeIn">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-purple-500/20 rounded-lg">
                            <Sparkles className="text-purple-400" size={24} />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-slate-100">AI Insights</h3>
                            <p className="text-sm text-slate-400">Smart analytics & recommendations</p>
                          </div>
                        </div>
                        <InsightsPanel insights={insights} />
                      </div>
                    )}

                    {/* Demand Forecast Section */}
                    {forecast && (
                      <div className="animate-fadeIn">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-emerald-500/20 rounded-lg">
                            <LineChart className="text-emerald-400" size={24} />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-slate-100">Demand Forecast</h3>
                            <p className="text-sm text-slate-400">Predicted future sales</p>
                          </div>
                        </div>
                        <ForecastChart forecast={forecast} />
                      </div>
                    )}

                    {/* Customer Segments Section */}
                    {segments && (
                      <div className="animate-fadeIn">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-orange-500/20 rounded-lg">
                            <Users className="text-orange-400" size={24} />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-slate-100">Customer Segments</h3>
                            <p className="text-sm text-slate-400">Audience breakdown & characteristics</p>
                          </div>
                        </div>
                        <SegmentCards segmentation={segments} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Welcome State - Only show if user hasn't searched yet */}
        {!selectedProduct && !isSearching && searchResults.length === 0 && !error && !queryInterpretation && (
          <div className="text-center py-20">
            <div className="inline-block p-6 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 rounded-3xl mb-6">
              <ShoppingBag className="text-cyan-400" size={64} />
            </div>
            <h2 className="text-3xl font-bold text-slate-100 mb-3">
              Welcome to ShopSight
            </h2>
            <p className="text-slate-400 max-w-md mx-auto text-lg">
              Search for any product to see AI-powered analytics including sales history, 
              forecasts, and customer insights.
            </p>
        </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-20 bg-slate-800/50 backdrop-blur-lg border-t border-slate-700/50 py-6">
        <div className="container mx-auto px-6 text-center text-sm text-slate-400">
          <p>ShopSight Demo • Built with Next.js, FastAPI, and OpenAI</p>
        </div>
      </footer>
    </div>
  );
}
