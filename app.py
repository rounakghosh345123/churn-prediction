import streamlit as st
import pandas as pd
import numpy as np
import joblib

# ---------- Load saved model, scaler, and expected column structure ----------
model = joblib.load('churn_model.pkl')
scaler = joblib.load('scaler.pkl')
model_columns = joblib.load('model_columns.pkl')

st.set_page_config(page_title="Customer Churn Predictor", page_icon="📉")
st.title("📉 Customer Churn Risk Predictor")
st.write("Enter a customer's details to estimate their probability of churning.")

# ---------- Input widgets ----------
st.subheader("Customer Details")

col1, col2 = st.columns(2)

with col1:
    gender = st.selectbox("Gender", ["Male", "Female"])
    senior_citizen = st.selectbox("Senior Citizen", ["No", "Yes"])
    partner = st.selectbox("Has Partner", ["No", "Yes"])
    dependents = st.selectbox("Has Dependents", ["No", "Yes"])
    tenure = st.slider("Tenure (months)", 0, 72, 12)
    phone_service = st.selectbox("Phone Service", ["No", "Yes"])
    paperless_billing = st.selectbox("Paperless Billing", ["No", "Yes"])
    monthly_charges = st.number_input("Monthly Charges ($)", 0.0, 200.0, 70.0)

with col2:
    contract = st.selectbox("Contract Type", ["Month-to-month", "One year", "Two year"])
    internet_service = st.selectbox("Internet Service", ["DSL", "Fiber optic", "No"])
    payment_method = st.selectbox("Payment Method", [
        "Electronic check", "Mailed check", "Bank transfer (automatic)", "Credit card (automatic)"
    ])
    multiple_lines = st.selectbox("Multiple Lines", ["No", "Yes", "No phone service"])
    online_security = st.selectbox("Online Security", ["No", "Yes", "No internet service"])
    online_backup = st.selectbox("Online Backup", ["No", "Yes", "No internet service"])
    device_protection = st.selectbox("Device Protection", ["No", "Yes", "No internet service"])
    tech_support = st.selectbox("Tech Support", ["No", "Yes", "No internet service"])
    streaming_tv = st.selectbox("Streaming TV", ["No", "Yes", "No internet service"])
    streaming_movies = st.selectbox("Streaming Movies", ["No", "Yes", "No internet service"])

total_charges = monthly_charges * tenure if tenure > 0 else monthly_charges

# ---------- Build a raw input row matching the ORIGINAL dataset's column names ----------
raw_input = {
    'gender': 1 if gender == "Male" else 0,
    'SeniorCitizen': 1 if senior_citizen == "Yes" else 0,
    'Partner': 1 if partner == "Yes" else 0,
    'Dependents': 1 if dependents == "Yes" else 0,
    'tenure': tenure,
    'PhoneService': 1 if phone_service == "Yes" else 0,
    'PaperlessBilling': 1 if paperless_billing == "Yes" else 0,
    'MonthlyCharges': monthly_charges,
    'TotalCharges': total_charges,
    'MultipleLines': multiple_lines,
    'InternetService': internet_service,
    'OnlineSecurity': online_security,
    'OnlineBackup': online_backup,
    'DeviceProtection': device_protection,
    'TechSupport': tech_support,
    'StreamingTV': streaming_tv,
    'StreamingMovies': streaming_movies,
    'Contract': contract,
    'PaymentMethod': payment_method,
}

raw_df = pd.DataFrame([raw_input])

# ---------- Recreate the SAME feature engineering steps used in training ----------
# 1. tenure_group
def tenure_bucket(t):
    if t <= 12:
        return '0-12'
    elif t <= 24:
        return '12-24'
    elif t <= 48:
        return '24-48'
    else:
        return '48+'

raw_df['tenure_group'] = raw_df['tenure'].apply(tenure_bucket)

# 2. avg_monthly_spend
raw_df['avg_monthly_spend'] = np.where(
    raw_df['tenure'] > 0,
    raw_df['TotalCharges'] / raw_df['tenure'],
    raw_df['MonthlyCharges']
)

# 3. num_services — count "Yes" answers among the 6 add-on service questions
service_answers = [multiple_lines, online_security, online_backup,
                    device_protection, tech_support, streaming_tv, streaming_movies]
raw_df['num_services'] = sum(1 for ans in service_answers if ans == "Yes")

# ---------- One-hot encode categorical columns, same as training ----------
multi_cat_cols = ['MultipleLines', 'InternetService', 'OnlineSecurity', 'OnlineBackup',
                   'DeviceProtection', 'TechSupport', 'StreamingTV', 'StreamingMovies',
                   'Contract', 'PaymentMethod', 'tenure_group']

encoded_df = pd.get_dummies(raw_df, columns=multi_cat_cols)

# ---------- Align columns with what the model expects ----------
# Any column the model saw during training but is missing here (because this customer's
# category wasn't the one that survived one-hot encoding) gets filled with 0.
# Any extra column gets dropped. Order is forced to match model_columns exactly.
final_input = encoded_df.reindex(columns=model_columns, fill_value=0)

# ---------- Scale numeric features using the SAME scaler fitted during training ----------
numeric_features = ['tenure', 'MonthlyCharges', 'TotalCharges', 'avg_monthly_spend', 'num_services']
final_input[numeric_features] = scaler.transform(final_input[numeric_features])

# ---------- Predict ----------
if st.button("Predict Churn Risk"):
    proba = model.predict_proba(final_input)[0][1]
    percent = proba * 100

    if percent >= 60:
        risk_label = "🔴 High Risk"
    elif percent >= 30:
        risk_label = "🟡 Medium Risk"
    else:
        risk_label = "🟢 Low Risk"

    st.subheader("Prediction Result")
    st.metric("Churn Probability", f"{percent:.1f}%")
    st.write(f"**Risk Level:** {risk_label}")

    st.progress(min(int(percent), 100))

    if percent >= 60:
        st.warning("This customer shows a high likelihood of churning. Consider a retention offer.")
    elif percent >= 30:
        st.info("Moderate churn risk — monitor this customer.")
    else:
        st.success("Low churn risk.")
