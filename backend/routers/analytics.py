"""
Analytics Router - Historical sales data and forecasts
"""
from fastapi import APIRouter, HTTPException, Query
from models.schemas import (
    SalesHistoryResponse,
    SalesDataPoint,
    ForecastResponse,
    ForecastDataPoint,
    SegmentationResponse,
    CustomerSegment
)
from services.data_processor import data_processor
from datetime import datetime, timedelta
import random

router = APIRouter()


@router.get("/sales/{article_id}", response_model=SalesHistoryResponse)
async def get_sales_history(
    article_id: str,
    granularity: str = Query('week', regex='^(day|week|month)$')
):
    """
    Get historical sales data for a product (REAL DATA)
    
    Args:
        article_id: Product article ID
        granularity: Time aggregation (day, week, month)
    """
    try:
        # Get product info
        product = data_processor.get_product_info(article_id)
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        
        # Get sales history
        sales_data = data_processor.get_sales_history(article_id, granularity)
        
        if not sales_data['data_points']:
            raise HTTPException(status_code=404, detail="No sales data found for this product")
        
        # Build response
        data_points = [
            SalesDataPoint(**dp) for dp in sales_data['data_points']
        ]
        
        date_range = {
            'start': data_points[0].date if data_points else 'N/A',
            'end': data_points[-1].date if data_points else 'N/A'
        }
        
        return SalesHistoryResponse(
            article_id=article_id,
            product_name=product.get('name', 'Unknown'),
            data_points=data_points,
            total_sales=sales_data['total_sales'],
            total_revenue=sales_data['total_revenue'],
            date_range=date_range,
            is_augmented=sales_data.get('is_augmented', False),
            augmentation_reason=sales_data.get('augmentation_reason')
        )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Analytics error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/forecast/{article_id}", response_model=ForecastResponse)
async def get_forecast(article_id: str, days: int = Query(30, ge=7, le=90)):
    """
    Get sales forecast for a product (MOCKED)
    
    This is a mock implementation. In production, this would use:
    - Time series models (ARIMA, Prophet, LSTM)
    - Historical patterns and seasonality
    - External factors (marketing, trends)
    """
    try:
        # Get recent sales to base mock on
        sales_data = data_processor.get_sales_history(article_id, 'week')
        
        if not sales_data['data_points'] or sales_data['total_sales'] == 0:
            # Generate completely random forecast if no data
            base_sales = random.randint(10, 50)
        else:
            # Use average from real data
            avg_sales = sales_data['total_sales'] / len(sales_data['data_points'])
            base_sales = int(avg_sales)
        
        # Generate mock forecast
        forecast_points = []
        today = datetime.now()
        
        for i in range(days):
            date = today + timedelta(days=i+1)
            
            # Add some trend and randomness
            trend = 1.0 + (i / days) * 0.2  # Slight upward trend
            noise = random.uniform(0.8, 1.2)
            
            predicted = int(base_sales * trend * noise)
            confidence_range = int(predicted * 0.3)
            
            forecast_points.append(ForecastDataPoint(
                date=date.strftime('%Y-%m-%d'),
                predicted_sales=predicted,
                confidence_lower=max(0, predicted - confidence_range),
                confidence_upper=predicted + confidence_range
            ))
        
        return ForecastResponse(
            article_id=article_id,
            forecast_points=forecast_points,
            method="mocked_trend_extrapolation"
        )
        
    except Exception as e:
        print(f"Forecast error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/segments/{article_id}", response_model=SegmentationResponse)
async def get_customer_segments(article_id: str):
    """
    Get customer segmentation for a product (MOCKED)
    
    This is a mock implementation. In production, this would use:
    - Customer clustering (K-means, DBSCAN)
    - RFM analysis (Recency, Frequency, Monetary)
    - Behavioral patterns
    - Demographics from purchase history
    """
    try:
        # Get product to customize segments
        product = data_processor.get_product_info(article_id)
        
        # Mock segments based on product type
        section = product.get('section', 'Unknown') if product else 'Unknown'
        
        # Define mock segments with realistic data
        if 'Women' in section or 'Ladies' in section:
            segments = [
                CustomerSegment(
                    segment_name="Fashion Enthusiasts",
                    percentage=35.0,
                    characteristics=[
                        "Age 25-34",
                        "High purchase frequency",
                        "Trend-conscious",
                        "Social media engaged"
                    ],
                    avg_purchase_value=89.50
                ),
                CustomerSegment(
                    segment_name="Budget Conscious Shoppers",
                    percentage=28.0,
                    characteristics=[
                        "Age 18-45",
                        "Price sensitive",
                        "Sale shoppers",
                        "Practical choices"
                    ],
                    avg_purchase_value=45.20
                ),
                CustomerSegment(
                    segment_name="Quality Seekers",
                    percentage=22.0,
                    characteristics=[
                        "Age 35-50",
                        "Premium preferences",
                        "Brand loyal",
                        "Lower frequency, higher value"
                    ],
                    avg_purchase_value=125.75
                ),
                CustomerSegment(
                    segment_name="Occasional Buyers",
                    percentage=15.0,
                    characteristics=[
                        "Age varies",
                        "Infrequent purchases",
                        "Specific needs",
                        "Gift shoppers"
                    ],
                    avg_purchase_value=67.30
                )
            ]
        else:
            # Generic segments
            segments = [
                CustomerSegment(
                    segment_name="Regular Customers",
                    percentage=40.0,
                    characteristics=[
                        "Frequent shoppers",
                        "Brand familiar",
                        "Mixed demographics"
                    ],
                    avg_purchase_value=72.50
                ),
                CustomerSegment(
                    segment_name="Value Hunters",
                    percentage=35.0,
                    characteristics=[
                        "Deal seekers",
                        "Price conscious",
                        "Sale shoppers"
                    ],
                    avg_purchase_value=48.90
                ),
                CustomerSegment(
                    segment_name="Premium Buyers",
                    percentage=25.0,
                    characteristics=[
                        "Quality focused",
                        "Higher spending",
                        "Brand loyal"
                    ],
                    avg_purchase_value=115.20
                )
            ]
        
        return SegmentationResponse(
            article_id=article_id,
            segments=segments,
            method="mocked_demographic_clustering"
        )
        
    except Exception as e:
        print(f"Segmentation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

