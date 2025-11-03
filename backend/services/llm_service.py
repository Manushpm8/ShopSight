"""
LLM Service for intelligent search and insights generation
Uses OpenAI GPT-4o-mini for fast, cost-effective processing
"""
import os
import json
from typing import Dict, List, Any, Optional
from openai import OpenAI
from pydantic import BaseModel

# Check if API key is set
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
if not OPENAI_API_KEY:
    print("⚠️  WARNING: OPENAI_API_KEY not set. LLM features will be disabled.")
    print("   Set it with: export OPENAI_API_KEY='your-key-here'")
    client = None
else:
    client = OpenAI(api_key=OPENAI_API_KEY)


# Structured output schemas
class SearchQueryParse(BaseModel):
    """Structured output for search query parsing"""
    product_type: str | None = None
    product_group: str | None = None
    section: str | None = None
    color: str | None = None
    keywords: List[str] = []


class Insight(BaseModel):
    """Single insight structure"""
    type: str  # "trend", "anomaly", "recommendation"
    title: str
    description: str


class InsightsGeneration(BaseModel):
    """Structured output for insights generation"""
    summary: str
    insights: List[Insight]


class LLMService:
    """Service for LLM operations"""
    
    @staticmethod
    def parse_search_query(query: str) -> Dict[str, Any]:
        """
        Parse natural language search query into structured attributes
        
        Args:
            query: Natural language search (e.g., "red running shoes for women")
            
        Returns:
            Structured search parameters
            
        Raises:
            RuntimeError: If OPENAI_API_KEY is not configured
        """
        # Require API key
        if not client:
            raise RuntimeError("OPENAI_API_KEY not configured. Please set the environment variable and restart the server.")
        
        system_prompt = """Extract product attributes from the search query.
        Focus on: product type, section (Womens/Mens/Sport), color, and keywords."""
        
        # Use structured outputs with Pydantic schema
        response = client.beta.chat.completions.parse(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Parse: {query}"}
            ],
            response_format=SearchQueryParse,
            temperature=0.3,
            max_tokens=300
        )
        
        # Convert Pydantic model to dict
        parsed = response.choices[0].message.parsed
        result = parsed.model_dump()
        result["original_query"] = query
        return result
    
    @staticmethod
    def generate_insights(
        product_name: str,
        sales_data: List[Dict[str, Any]],
        total_sales: int,
        total_revenue: float
    ) -> Dict[str, Any]:
        """
        Generate AI insights from sales data
        
        Args:
            product_name: Product name
            sales_data: Historical sales data points
            total_sales: Total units sold
            total_revenue: Total revenue
            
        Returns:
            Insights and summary
        """
        # Prepare data summary for LLM
        data_summary = {
            "product": product_name,
            "total_sales": total_sales,
            "total_revenue": round(total_revenue, 2),
            "num_data_points": len(sales_data),
            "date_range": {
                "start": sales_data[0]["date"] if sales_data else None,
                "end": sales_data[-1]["date"] if sales_data else None
            }
        }
        
        # Find peaks and trends
        if len(sales_data) >= 3:
            sales_counts = [d["sales_count"] for d in sales_data]
            max_sales = max(sales_counts)
            max_idx = sales_counts.index(max_sales)
            avg_sales = sum(sales_counts) / len(sales_counts)
            
            data_summary["peak"] = {
                "date": sales_data[max_idx]["date"],
                "sales": max_sales
            }
            data_summary["average_sales"] = round(avg_sales, 1)
        
        # Require API key
        if not client:
            raise RuntimeError("OPENAI_API_KEY not configured. Please set the environment variable and restart the server.")
        
        system_prompt = """You are an e-commerce analytics AI assistant.
        Analyze sales data and provide:
        1. A brief summary (2-3 sentences)
        2. 2-4 specific insights (trends, anomalies, or recommendations)
        
        For each insight, choose type: "trend", "anomaly", or "recommendation"
        Be specific and actionable in your insights."""
        
        # Use structured outputs with Pydantic schema
        response = client.beta.chat.completions.parse(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Analyze this product's sales data:\n{json.dumps(data_summary, indent=2)}"}
            ],
            response_format=InsightsGeneration,
            temperature=0.7,
            max_tokens=800
        )
        
        # Convert Pydantic model to dict
        parsed = response.choices[0].message.parsed
        return parsed.model_dump()
    
    @staticmethod
    def interpret_query(query: str) -> str:
        """
        Generate a human-readable interpretation of the search query
        
        Args:
            query: Original search query
            
        Returns:
            Friendly interpretation string
            
        Raises:
            RuntimeError: If OPENAI_API_KEY is not configured
        """
        # Require API key
        if not client:
            raise RuntimeError("OPENAI_API_KEY not configured. Please set the environment variable and restart the server.")
        
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "system",
                    "content": "Convert search queries into friendly interpretations. Keep it brief (1 sentence)."
                },
                {
                    "role": "user",
                    "content": f"User searched for: '{query}'\n\nProvide a friendly interpretation like 'Looking for [description]'"
                }
            ],
            temperature=0.5,
            max_tokens=100
        )
        
        return response.choices[0].message.content.strip()
    
    @staticmethod
    def ask_agent(
        question: str,
        context: Dict[str, Any],
        conversation_history: List[Dict[str, str]] = None
    ) -> str:
        """
        AI Agent that answers questions about a product using provided context
        
        Args:
            question: User's question
            context: Product and sales context
            conversation_history: Previous messages in the conversation
            
        Returns:
            AI-generated answer
            
        Raises:
            RuntimeError: If OPENAI_API_KEY is not configured
        """
        # Require API key
        if not client:
            raise RuntimeError("OPENAI_API_KEY not configured. Please set the environment variable and restart the server.")
        
        system_prompt = """You are an AI analytics agent for ShopSight, an e-commerce analytics platform.

You help users understand product performance through natural conversation.

You have access to:
- Product details (name, type, category, color, description)
- Sales history (units sold, revenue, date ranges)
- Performance metrics (peaks, averages, totals)
- Recent sales periods (temporal breakdown by date)
- Top performing periods (highest sales dates)

Guidelines:
- Provide clear, actionable insights
- Use specific numbers and dates from the data when available
- Reference temporal patterns (e.g., "sales peaked in October 2020")
- Be concise but informative (2-4 sentences typically)
- Suggest follow-up questions or related insights when appropriate
- Use a friendly, professional tone

Always reference actual data from the context provided, especially dates and periods when discussing trends."""

        # Build messages
        messages = [{"role": "system", "content": system_prompt}]
        
        # Add conversation history if provided
        if conversation_history:
            messages.extend(conversation_history)
        
        # Add current question with context
        user_message = f"""Context:
{json.dumps(context, indent=2)}

Question: {question}"""
        
        messages.append({"role": "user", "content": user_message})
        
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=messages,
            temperature=0.7,
            max_tokens=500
        )
        
        return response.choices[0].message.content.strip()

