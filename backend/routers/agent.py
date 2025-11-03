"""
AI Agent Router - Conversational analytics agent
Provides contextual insights about products through natural conversation
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from services.data_processor import data_processor
from services.llm_service import LLMService
import json

router = APIRouter(prefix="/agent", tags=["agent"])


class Message(BaseModel):
    """Chat message"""
    role: str  # "user" or "assistant"
    content: str


class AgentRequest(BaseModel):
    """Request for AI agent"""
    article_id: str
    question: str
    conversation_history: List[Message] = []


class AgentResponse(BaseModel):
    """Response from AI agent"""
    answer: str
    context_used: Dict[str, Any]


@router.post("/ask", response_model=AgentResponse)
async def ask_agent(request: AgentRequest):
    """
    Ask the AI agent a question about a product
    
    The agent has access to:
    - Product details (name, type, color, description)
    - Sales history (trends, peaks, totals)
    - Customer segments (if available)
    - Any prior conversation context
    """
    try:
        # Get product context
        if request.article_id not in data_processor.products:
            raise HTTPException(status_code=404, detail="Product not found")
        
        product = data_processor.products[request.article_id]
        
        # Get sales history for context
        sales_history = data_processor.get_sales_history(request.article_id)
        
        # Prepare context for the LLM
        context = {
            "product": {
                "name": product.get('name'),
                "type": product.get('product_type'),
                "group": product.get('product_group'),
                "color": product.get('color'),
                "section": product.get('section'),
                "description": product.get('description')
            },
            "sales": {
                "total_units": sales_history.get('total_sales', 0),
                "total_revenue": round(sales_history.get('total_revenue', 0), 2),
                "data_points_count": len(sales_history.get('data_points', [])),
                "date_range": {
                    "start": sales_history['data_points'][0]['date'] if sales_history.get('data_points') else None,
                    "end": sales_history['data_points'][-1]['date'] if sales_history.get('data_points') else None
                }
            }
        }
        
        # Calculate some basic insights from the data
        if sales_history.get('data_points'):
            sales_counts = [d['sales_count'] for d in sales_history['data_points']]
            revenues = [d['revenue'] for d in sales_history['data_points']]
            
            context['sales']['peak_sales'] = max(sales_counts) if sales_counts else 0
            context['sales']['average_sales_per_week'] = round(sum(sales_counts) / len(sales_counts), 1) if sales_counts else 0
            context['sales']['average_revenue_per_week'] = round(sum(revenues) / len(revenues), 2) if revenues else 0
            
            # Find peak period
            if sales_counts:
                max_idx = sales_counts.index(max(sales_counts))
                context['sales']['peak_period'] = sales_history['data_points'][max_idx]['date']
            
            # Include actual temporal data (recent periods for context)
            # Send last 10 periods for detailed analysis without overwhelming the LLM
            context['sales']['recent_periods'] = sales_history['data_points'][-10:] if len(sales_history['data_points']) > 10 else sales_history['data_points']
            
            # Also include top 5 best performing periods
            sorted_by_sales = sorted(sales_history['data_points'], key=lambda x: x['sales_count'], reverse=True)
            context['sales']['top_performing_periods'] = sorted_by_sales[:5]
        
        # Generate response using LLM
        answer = LLMService.ask_agent(
            question=request.question,
            context=context,
            conversation_history=[msg.model_dump() for msg in request.conversation_history]
        )
        
        return AgentResponse(
            answer=answer,
            context_used=context
        )
        
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Agent error: {str(e)}")

