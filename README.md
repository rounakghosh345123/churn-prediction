# Customer Churn Prediction

An end-to-end machine learning project that estimates which Telco customers may cancel their service, helping customer-success teams prioritize thoughtful, targeted retention outreach.

The project includes two dashboards:

| Dashboard | Description | Link |
|---|---|---|
| **Streamlit model dashboard** | Python-backed application using the trained XGBoost model, scaler, and model feature schema | [Open Streamlit dashboard](https://churn-prediction-qffknrtvw5yxztu9vv4aqz.streamlit.app/) |
| **Vercel retention dashboard** | Browser-native customer-success workspace built with HTML, CSS, and vanilla JavaScript | [Open Vercel dashboard](https://churn-prediction-pied.vercel.app/) |

## Project Overview

Customer churn affects recurring revenue and increases the cost of replacing existing customers. This project uses customer account details, service subscriptions, contract information, billing, and tenure to identify churn risk and support retention decisions.

The analysis uses the Telco Customer Churn dataset and covers:

- Exploratory analysis of churn rates across customer and service segments
- Data cleaning and categorical feature encoding
- Feature engineering for tenure bands, average monthly spend, and active services
- Training-set-only SMOTE to address class imbalance
- Logistic Regression, Random Forest, and tuned XGBoost comparison
- SHAP-based model explainability and customer-level business framing

Predictions are estimates to help prioritize customer conversations; they should not replace customer context or be treated as certainty.

## Dataset

- **Source:** [Telco Customer Churn dataset](https://www.kaggle.com/datasets/blastchar/telco-customer-churn)
- **Size:** 7,043 customers and 21 original features
- **Target:** `Churn` (`Yes` / `No`)

## Model Results

| Model | ROC-AUC | Churn recall |
|---|---:|---:|
| Logistic Regression | 0.829 | 0.68 |
| Random Forest | 0.819 | 0.62 |
| Tuned XGBoost | **0.839** | **0.68** |

The project’s SHAP analysis highlights tenure, Fiber optic internet, contract type, electronic-check payment, and number of subscribed services as important churn signals.

The business-impact analysis estimates that targeting the highest-risk 20% of customers could retain 84 customers, preserve approximately $84,300 in customer lifetime value, and produce an estimated net benefit of $70,250 after campaign costs. These figures are project estimates, not guaranteed outcomes.

## Dashboards

### 1. Streamlit model dashboard

The original Python dashboard loads:

- `churn_model.pkl`
- `scaler.pkl`
- `model_columns.pkl`

It applies the project's feature engineering and one-hot encoding, aligns the resulting row to the model's training schema, scales the numeric fields, and displays the model's churn probability. Its risk bands are:

- **High:** 60% or above
- **Medium:** 30% to below 60%
- **Low:** below 30%

**Live link:** [churn-prediction-qffknrtvw5yxztu9vv4aqz.streamlit.app](https://churn-prediction-qffknrtvw5yxztu9vv4aqz.streamlit.app/)

### 2. Vercel retention dashboard

The new dashboard is a static customer-success workspace with account inputs, a churn-risk gauge, revenue-at-risk estimate, tenure segment, active add-on count, risk signals, and suggested outreach prompts.

- `index.html` — dashboard layout and customer inputs
- `styles.css` — responsive light-theme customer-success design
- `app.js` — interactive inputs, live risk estimate, risk factors, and reset controls

The browser dashboard requires no Python, Streamlit, React, or backend. A browser cannot directly execute the Python/XGBoost pickle, so its client-side score is a transparent heuristic based on the project's documented churn drivers—not the trained model prediction. Use the Streamlit dashboard for predictions from the serialized model.

**Live link:** [churn-prediction-pied.vercel.app](https://churn-prediction-pied.vercel.app/)

## Repository Structure

```text
.
├── index.html                         # Static Vercel retention dashboard
├── styles.css                         # Dashboard styling
├── app.js                             # Browser interaction and heuristic score
├── app.py                              # Streamlit model dashboard
├── churn_model.pkl                    # Trained churn classifier
├── scaler.pkl                          # Numeric feature scaler
├── model_columns.pkl                   # Ordered encoded model columns
├── churn_project_trial.ipynb           # Data and modelling workflow
├── data/                               # Source customer churn data
├── vercel.json                         # Static Vercel deployment config
├── requirements.txt                    # Python dependencies
└── README.md
```

## Run Locally

### Static dashboard

Open `index.html` in a browser or run a local static server:

```bash
npx serve .
```

### Streamlit dashboard

```bash
git clone https://github.com/rounakghosh345123/churn-prediction.git
cd churn-prediction

conda create -n churn python=3.10 -y
conda activate churn
pip install -r requirements.txt
streamlit run app.py
```

### Notebook

```bash
jupyter notebook churn_project_trial.ipynb
```

## Tech Stack

**Machine learning:** Python, pandas, NumPy, scikit-learn, XGBoost, imbalanced-learn, SHAP  
**Original dashboard:** Streamlit  
**Static dashboard:** HTML, CSS, vanilla JavaScript  
**Deployment:** Streamlit Community Cloud and Vercel  
**Dataset:** Telco Customer Churn
