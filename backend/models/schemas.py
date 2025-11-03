"""
Pydantic models for request/response schemas
"""
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime


class Product(BaseModel):
    """Product information"""
    article_id: str
    name: str
    product_type: str
    product_group: str
    color: Optional[str] = None
    section: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None


class SearchRequest(BaseModel):
    """Search request from user"""
    query: str = Field(..., description="Natural language search query")
    limit: int = Field(10, ge=1, le=50, description="Maximum number of results")


class SearchResult(BaseModel):
    """Search result containing products"""
    products: List[Product]
    query_interpretation: str
    total_results: int


class SalesDataPoint(BaseModel):
    """Single data point for sales chart"""
    date: str
    sales_count: int
    revenue: float


class SalesHistoryResponse(BaseModel):
    """Historical sales data for a product"""
    article_id: str
    product_name: str
    data_points: List[SalesDataPoint]
    total_sales: int
    total_revenue: float
    date_range: Dict[str, str]
    is_augmented: bool = False  # True if data was synthetically generated due to sparse real data
    augmentation_reason: Optional[str] = None


class Insight(BaseModel):
    """AI-generated insight"""
    type: str  # "trend", "anomaly", "prediction", "recommendation"
    title: str
    description: str
    confidence: float = Field(ge=0.0, le=1.0)
    metadata: Optional[Dict[str, Any]] = None


class InsightsResponse(BaseModel):
    """Collection of insights for a product"""
    article_id: str
    insights: List[Insight]
    summary: str
    generated_at: datetime


class ForecastDataPoint(BaseModel):
    """Forecasted sales data point"""
    date: str
    predicted_sales: int
    confidence_lower: int
    confidence_upper: int


class ForecastResponse(BaseModel):
    """Sales forecast (mocked)"""
    article_id: str
    forecast_points: List[ForecastDataPoint]
    method: str = "mocked"


class CustomerSegment(BaseModel):
    """Customer segment information"""
    segment_name: str
    percentage: float
    characteristics: List[str]
    avg_purchase_value: float


class SegmentationResponse(BaseModel):
    """Customer segmentation (mocked)"""
    article_id: str
    segments: List[CustomerSegment]
    method: str = "mocked"

