"""
Insights Router - LLM-generated insights from sales data
"""
from fastapi import APIRouter, HTTPException
from models.schemas import InsightsResponse, Insight
from services.llm_service import LLMService
from services.data_processor import data_processor
from datetime import datetime

router = APIRouter()


@router.get("/{article_id}", response_model=InsightsResponse)
async def get_insights(article_id: str):
    """
    Generate AI-powered insights for a product (LLM-POWERED)
    
    Flow:
    1. Fetch real sales data
    2. Analyze patterns (peaks, trends, anomalies)
    3. Generate human-readable insights with LLM
    4. Return structured insights
    """
    try:
        # Get product info
        product = data_processor.get_product_info(article_id)
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        
        # Get sales data
        sales_data = data_processor.get_sales_history(article_id, 'week')
        
        if not sales_data['data_points']:
            raise HTTPException(
                status_code=404,
                detail="No sales data available to generate insights"
            )
        
        # Generate insights with LLM
        llm_result = LLMService.generate_insights(
            product_name=product.get('name', 'Unknown'),
            sales_data=sales_data['data_points'],
            total_sales=sales_data['total_sales'],
            total_revenue=sales_data['total_revenue']
        )
        
        # Convert to Insight models
        insights = []
        for ins in llm_result.get('insights', []):
            insights.append(Insight(
                type=ins.get('type', 'trend'),
                title=ins.get('title', 'Insight'),
                description=ins.get('description', ''),
                confidence=ins.get('confidence', 0.8),
                metadata=ins.get('metadata')
            ))
        
        return InsightsResponse(
            article_id=article_id,
            insights=insights,
            summary=llm_result.get('summary', 'No summary available'),
            generated_at=datetime.now()
        )
        
    except HTTPException:
        raise
    except RuntimeError as e:
        # API key not configured - return 503 Service Unavailable
        print(f"Configuration error: {e}")
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        print(f"Insights generation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

