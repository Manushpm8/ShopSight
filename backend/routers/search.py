"""
Search Router - LLM-powered product search
"""
from fastapi import APIRouter, HTTPException
from models.schemas import SearchRequest, SearchResult, Product
from services.llm_service import LLMService
from services.data_processor import data_processor

router = APIRouter()


@router.post("/", response_model=SearchResult)
async def search_products(request: SearchRequest):
    """
    Natural language product search using LLM
    
    Flow:
    1. Parse query with LLM to extract structured attributes
    2. Search products using extracted criteria
    3. Return results with interpretation
    """
    try:
        # Step 1: Parse query with LLM
        parsed = LLMService.parse_search_query(request.query)
        
        # Step 2: Search products
        # Ensure we always have keywords - use parsed keywords or fall back to query terms
        keywords = parsed.get('keywords', [])
        if not keywords:
            # If LLM didn't extract keywords, use the original query words
            keywords = [word.strip() for word in request.query.lower().split() if len(word.strip()) > 2]
        
        search_params = {
            'keywords': keywords,
            'product_type': parsed.get('product_type'),
            'section': parsed.get('section'),
            'color': parsed.get('color'),
            'limit': request.limit
        }
        
        # Remove None values
        search_params = {k: v for k, v in search_params.items() if v is not None}
        
        products = data_processor.search_products(**search_params)
        
        # Step 3: Generate friendly interpretation
        interpretation = LLMService.interpret_query(request.query)
        
        # Add note about sales data filtering
        if products:
            interpretation = f"{interpretation}"
        
        # Convert to Product models
        product_list = []
        for p in products:
            product_list.append(Product(
                article_id=p['article_id'],
                name=p.get('name', 'Unknown'),
                product_type=p.get('product_type', 'Unknown'),
                product_group=p.get('product_group', 'Unknown'),
                color=p.get('color'),
                section=p.get('section'),
                description=p.get('description'),
                image_url=p.get('image_url')
            ))
        
        return SearchResult(
            products=product_list,
            query_interpretation=interpretation,
            total_results=len(product_list)
        )
        
    except RuntimeError as e:
        # API key not configured - return 503 Service Unavailable
        print(f"Configuration error: {e}")
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        print(f"Search error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

