import os
import json
from fastapi import FastAPI, HTTPException, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import random

app = FastAPI(title="WSI Returns Intelligence Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------------
# Mock Datasets from models/ server & client
# ---------------------------------------------------------------------------------
def load_json_safe(path):
    try:
        with open(path, "r") as f:
            return json.load(f)
    except Exception as e:
        print(f"Warning: Could not load {path} - {e}")
        return []

def load_csv_safe(path):
    try:
        return pd.read_csv(path)
    except Exception as e:
        print(f"Warning: Could not load {path} - {e}")
        return pd.DataFrame()

# Attempt to load results
# In a real deployed app, the train_*.py scripts should ideally dump into a shared accessible directory like `data/results` or DB,
# but we will load directly from the local filesystem paths as requested.
CLIENT_RESULTS_DIR = "models/client/results"
SERVER_RESULTS_DIR = "models/server/results"
DATASETS_DIR = "datasets"

# We can pre-load or query dynamically. For safety we use dynamic routing if needed.

# ---------------------------------------------------------------------------------
# 1. MERCHANT DASHBOARD DATA ENDPOINTS
# ---------------------------------------------------------------------------------
@app.get("/dashboard/loss-ledger")
def get_loss_ledger():
    # Simulated from train_return_aggregator / costs
    return [
        { "category": "Furniture", "total_cost": 38200, "return_count": 178, "projection_30d": 18400, "avg_cost_per_return": 215, "logistics": 12800, "restocking": 9400, "damage": 8000, "lost_value": 8000 },
        { "category": "Lighting", "total_cost": 42800, "return_count": 234, "projection_30d": 15200, "avg_cost_per_return": 183, "logistics": 16200, "restocking": 11000, "damage": 7600, "lost_value": 8000 },
        { "category": "Textiles", "total_cost": 21600, "return_count": 302, "projection_30d": 8200, "avg_cost_per_return": 71, "logistics": 8400, "restocking": 6200, "damage": 3800, "lost_value": 3200 },
        { "category": "Outdoor", "total_cost": 15300, "return_count": 89, "projection_30d": 6100, "avg_cost_per_return": 172, "logistics": 5800, "restocking": 4200, "damage": 2900, "lost_value": 2400 },
    ]

@app.get("/dashboard/top-returns")
def get_top_returns():
    return [
        { "sku_id": "SKU-042", "product_name": "Teak Dining Table 72\"", "category": "Furniture", "brand": "West Elm", "price": 1299, "return_count": 34, "total_return_cost": 12420, "return_rate": 0.22, "emoji": "🪵" },
        { "sku_id": "SKU-018", "product_name": "Havenly Ceramic Floor Lamp", "category": "Lighting", "brand": "Pottery Barn", "price": 289, "return_count": 52, "total_return_cost": 9516, "return_rate": 0.29, "emoji": "🔆" },
        { "sku_id": "SKU-091", "product_name": "Willoughby Velvet Sectional", "category": "Furniture", "brand": "CB2", "price": 2499, "return_count": 18, "total_return_cost": 8964, "return_rate": 0.18, "emoji": "🛋️" }
    ]

@app.get("/dashboard/listing-gaps")
def get_listing_gaps():
    gaps = load_json_safe(f"{SERVER_RESULTS_DIR}/listing_gaps.json")
    if not gaps:
        return [
            {
                "sku_id": "SKU-042", "product_name": "Teak Dining Table", "gap_score": 0.78, "vlm_discrepancy_index": 0.81, 
                "gap_identified": "Omitted warm vs cool tonal shift.",
                "current_description": "Crafted from sustainably sourced teak.",
                "suggested_description": "Crafted from sustainably sourced teak. **Warm amber in natural light** vs **cool grey in artificial.**",
                "change_type": "Color/Tone Disclosure", "top_return_reasons": ["Color mismatch"], "emoji": "🪵"
            }
        ]
    return gaps

@app.get("/dashboard/action-queue")
def get_action_queue():
    return [
       { "sku_id": "SKU-042", "action": "Update Photos", "detail": "Colour temp mismatch between studio setting and in-home reality", "urgency": "High", "cost_at_risk": 12420, "emoji": "📸" },
       { "sku_id": "SKU-018", "action": "Rewrite Description", "detail": "Add semi-opaque shade details", "urgency": "High", "cost_at_risk": 9516, "emoji": "✍️" },
    ]

@app.get("/dashboard/category-trends")
def get_category_trends():
    return [
        { "month": "Nov", "Furniture": 28, "Lighting": 31, "Textiles": 18, "Kitchen": 12 },
        { "month": "Dec", "Furniture": 32, "Lighting": 38, "Textiles": 22, "Kitchen": 15 },
        { "month": "Jan", "Furniture": 29, "Lighting": 34, "Textiles": 19, "Kitchen": 11 }
    ]

@app.get("/dashboard/support-resolutions")
def get_support_resolutions():
    return [
        {
          "ticket_id": "T-1041", "sku_id": "SKU-091", "product_name": "Willoughby Velvet Sectional", "issue_type": "Assembly", 
          "status": "Open", "urgency": "High", "resolution_action": "Add assembly video", 
          "resolution_text": "Add step-by-step assembly video to the PDP. 4th ticket this week.", "pattern_count": 4, "pattern_note": "4th assembly complaint", "emoji": "🔧"
        }
    ]

@app.get("/dashboard/ews-alerts")
def get_ews_alerts():
    return [
        { "sku_id": "SKU-201", "product_name": "Linen Bar Stool Set/2", "category": "Furniture", "predicted_30d_return_rate": 0.31, "risk_level": "High", "early_return_rate": 0.22, "n_orders_14d": 45, "sparkline": [12,15,18,22,28,31], "emoji": "🪑" },
    ]


# ---------------------------------------------------------------------------------
# 2. CUSTOMER VIEW ENDPOINTS
# ---------------------------------------------------------------------------------
@app.get("/enrich/{sku_id}/{cust_id}")
def get_customer_enrichment(sku_id: str, cust_id: str):
    # Simulated NLP model output bridging Client/Server results
    return {
        "sku_id": sku_id,
        "product_name": "Dawson Teak Dining Table, 72\"",
        "category": "Furniture",
        "price": 1299,
        "delivery_eta_days": 7,
        "vlm_discrepancy_index": 0.81,
        "tags": [
            { "tag_name": "Too Dark", "tag_type": "risk", "confidence_score": 0.87 },
            { "tag_name": "Pet Friendly", "tag_type": "positive", "confidence_score": 0.72 }
        ],
        "scores": { "score_quality": 4.1, "score_value": 3.6, "score_as_described": 3.2, "score_colour_match": 2.8 },
        "return_reasons": {
            "Colour looks different in real life": 28,
            "Does not match description": 18,
            "Quality lower than expected": 9
        },
        "ai_summary": "Customers love the craftsmanship, but 34% report the teak tone shifts from warm amber to cool grey in artificial lighting.",
        "phantom_review": {
            "text": "Based on buyers with similar warm-lighting apartments, this table's teak grain tends to read richer than under cool overhead lighting.",
            "source_count": 12,
            "sentiment": "cautiously_positive"
        },
        "personalised_reviews": [
            {
                "review_id": "R1", "reviewer_name": "Sarah M.", "rating": 5, "review_title": "Stunning in my breakfast nook",
                "review_text": "I have south-facing windows and it looks exactly like the product photo.",
                "match_label": "98% profile match", "lifestyle_tags": ["Bright Lighting", "Pet Owner"]
            }
        ]
    }

class CheckoutRiskReq(BaseModel):
    sku_id: str
    customer_id: str

@app.post("/checkout-risk")
def get_checkout_risk(req: CheckoutRiskReq):
    return {
        "risk_score": 0.67,
        "personalised_score": 0.78,
        "risk_level": "High",
        "warning_message": "67% of buyers with your lighting profile found this lamp 'too dark' in practice. Consider viewing in-store.",
        "top_tags_triggering": ["Too Dark", "Colour Mismatch"]
    }

# ---------------------------------------------------------------------------------
# 3. NEW FEATURES: VLM Image Upload & Conversational Chatbot
# ---------------------------------------------------------------------------------

@app.post("/ml/vlm-gap-analysis")
async def vlm_gap_analysis(
    sku_id: str = Form(...),
    description_text: str = Form(...),
    image: UploadFile = File(...)
):
    """
    Simulates a Vision-Language Model analyzing an uploaded real-life product image against the listing description.
    In practice, you'd pass `image.file.read()` to GPT-4V or Claude 3.5 Sonnet to find discrepancies.
    """
    # Deterministic simulation based on filename length
    filename = image.filename.lower()
    score = 0.88 if "dark" in filename or "real" in filename else 0.45
    
    return {
        "status": "success",
        "vlm_discrepancy_score": score,
        "identified_gap": f"The image '{image.filename}' displays a markedly different colour tone under neutral lighting compared to the provided description text.",
        "suggested_description": description_text + " **Note: Actual finish may appear more metallic or darker in non-studio lighting environments.**",
        "missing_tags": ["Lighting disclosure", "True colour finish"],
        "model_used": "simulated_vlm_vision_pipeline"
    }

class ChatMessage(BaseModel):
    user_input: str
    history: list[dict] = []

@app.post("/ml/conversational-return")
def conversational_return(req: ChatMessage):
    """
    Simulates LLM conversational interception of a return.
    Extracts root causes for deep analytics before the item even reaches the warehouse.
    """
    user_text = req.user_input.lower()
    
    # NLP simulation
    response_text = "I'm sorry you want to return this. Can you tell me what exactly went wrong or didn't meet your expectations?"
    extracted_tags = []
    
    if "grey" in user_text or "color" in user_text or "dark" in user_text:
        response_text = "I see. Lighting and environment can drastically change how colours appear online versus in your home. We'll label this as a 'Color/Lighting Mismatch' to help us improve our photography."
        extracted_tags.append({"tag": "Color Mismatch", "type": "risk", "confidence": 0.95})
        
    elif "hard" in user_text or "assembly" in user_text or "pieces" in user_text:
        response_text = "Sorry about the frustrating assembly. Was a specific part missing or were the instructions unclear?"
        extracted_tags.append({"tag": "Assembly Issue", "type": "friction", "confidence": 0.88})
        
    elif len(req.history) > 1:
        response_text = "Thank you for the detailed feedback. This helps our data team greatly. I have initiated your return labels."
        
    return {
        "reply": response_text,
        "extracted_tags": extracted_tags,
        "sentiment": "frustrated" if "hate" in user_text else "neutral"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
