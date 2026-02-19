import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
import pickle
import os

# 1. Synthetic Dataset Creation
np.random.seed(42)
n_samples = 1000

data = {
    'age': np.random.randint(20, 90, n_samples),
    'systolic_bp': np.random.randint(90, 180, n_samples),
    'diastolic_bp': np.random.randint(60, 120, n_samples),
    'cholesterol': np.random.randint(150, 300, n_samples),
    'sugar': np.random.randint(70, 200, n_samples),
    'bmi': np.random.uniform(18.5, 35.0, n_samples),
    'heart_rate': np.random.randint(50, 110, n_samples),
    'smoker': np.random.randint(0, 2, n_samples),
    'diabetic': np.random.randint(0, 2, n_samples),
}

df = pd.DataFrame(data)

# Target Logic (Simplified rule-based for synthetic ground truth)
# 0: Low, 1: Moderate, 2: High
def calculate_risk(row):
    risk_score = 0
    if row['age'] > 60: risk_score += 1
    if row['systolic_bp'] > 140 or row['diastolic_bp'] > 90: risk_score += 1
    if row['cholesterol'] > 240: risk_score += 1
    if row['sugar'] > 140: risk_score += 1
    if row['bmi'] > 30: risk_score += 1
    if row['smoker'] == 1: risk_score += 1
    if row['diabetic'] == 1: risk_score += 1
    
    if risk_score <= 1: return 0
    elif risk_score <= 3: return 1
    else: return 2

df['target_risk'] = df.apply(calculate_risk, axis=1)

# 2. Train Model
X = df.drop('target_risk', axis=1)
y = df['target_risk']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)
print(f"Model Accuracy: {accuracy:.4f}")

# 3. Save Model
model_path = os.path.join(os.path.dirname(__file__), 'risk_model.pkl')
with open(model_path, 'wb') as f:
    pickle.dump(model, f)

print(f"Model saved to {model_path}")
