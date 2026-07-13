# Customer Churn Prediction

Predicting which customers are likely to cancel their subscription, so a retention team can act *before* they leave — not after.

## Problem Statement

**Customer churn is a major challenge for subscription-based businesses because losing existing customers directly affects revenue and increases the cost of acquiring new customers. This project develops a machine learning model to identify customers who are at high risk of churning before they leave, enabling the company to implement targeted retention strategies and improve long-term customer loyalty.**

## Dataset

- **Source:** [Telco Customer Churn (Kaggle)](https://www.kaggle.com/datasets/blastchar/telco-customer-churn)
- **Size:** 7,043 customers, 21 features
- **Target:** `Churn` (Yes/No)

## Approach

1. **EDA** — explored churn distribution, churn rate by contract type/tenure/payment method, feature correlations
2. **Cleaning & Feature Engineering** — fixed a hidden data-type issue in `TotalCharges`, encoded categorical variables, engineered 3 new features (`tenure_group`, `avg_monthly_spend`, `num_services`)
3. **Class Imbalance** — applied SMOTE on the training set only (dataset was ~73/27 imbalanced)
4. **Modeling** — compared Logistic Regression, Random Forest, and XGBoost; tuned the best model with GridSearchCV
5. **Explainability** — used SHAP to identify and visualize the top churn drivers, both overall and per-customer
6. **Business Framing** — translated model output into an estimated USD impact of a targeted retention campaign

## Key Results

| Model | ROC-AUC | Recall (Churn class) |
|---|---|---|
| Logistic Regression | 0.829 | 0.68 |
| Random Forest | 0.819 | 0.62 |
| XGBoost (tuned) | **0.839** | **0.68** |

**Top churn drivers (via SHAP):**

1. **Tenure** – Customers with shorter tenure are significantly more likely to churn, while long-term customers tend to remain loyal.
2. **Internet Service (Fiber Optic)** – Customers using Fiber Optic Internet show a higher likelihood of churning than those using other internet services.
3. **Contract Type** – Customers on month-to-month contracts are at a higher risk of churn, whereas one-year and two-year contracts greatly reduce churn risk.
4. **Payment Method (Electronic Check)** – Customers paying through Electronic Check have a higher probability of leaving the company.
5. **Number of Services** – Customers subscribed to multiple services are generally less likely to churn, indicating stronger customer engagement.

## Business Impact

> By targeting the top 20% highest-risk customers identified by the tuned XGBoost model with a retention campaign, we estimate a campaign cost of 14,050 USD while retaining 84 customers. This could preserve nearly 84,300 USD in customer lifetime value, resulting in an estimated net benefit of 70,250 USD. These results demonstrate that using machine learning to focus retention efforts on high-risk customers is significantly more cost-effective than offering discounts to every customer, leading to better resource utilization and higher business profitability.

## How to Run

```bash
# Clone the repo
git clone https://github.com/rounakghosh345123/churn-prediction.git
cd churn-prediction

# Set up environment (Anaconda)
conda create -n churn python=3.10 -y
conda activate churn
pip install -r requirements.txt

# Run the notebook
jupyter notebook churn_project_trial.ipynb

# Run the app
streamlit run app.py
``` 

## Live Demo

🔗 [Try the app here](https://churn-prediction-qffknrtvw5yxztu9vv4aqz.streamlit.app/)

## Screenshots

**Model performance — ROC curve comparison:**
![ROC Curve](roc_curve.png)

**SHAP summary plot — top churn drivers:**
![SHAP Summary](shap_summary.png)

**Live app — high-risk customer (88.2% churn probability):**
![High Risk Example](app_high_risk.png)

**Live app — low-risk customer (7% churn probability):**
![Low Risk Example](app_low_risk.png)

## Tech Stack

Python · pandas · scikit-learn · XGBoost · imbalanced-learn (SMOTE) · SHAP · Streamlit
