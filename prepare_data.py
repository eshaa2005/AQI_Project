import os
import json
import pandas as pd
import numpy as np
import joblib

os.makedirs('src/data', exist_ok=True)

# 1. Load Mumbai data & Model
df_mumbai = pd.read_csv('Mumbai_AQI_Weather_HCHO_2025.csv')
model_dict = joblib.load('mumbai_aqi_hcho_model.joblib')
rf_model = model_dict['model']
rf_features = model_dict['features']

# Calculate predictions for all Mumbai rows
X_mumbai = df_mumbai[rf_features]
df_mumbai['Predicted_AQI'] = rf_model.predict(X_mumbai)
df_mumbai['Residual'] = df_mumbai['AQI'] - df_mumbai['Predicted_AQI']

def get_cpcb_category(aqi):
    if aqi <= 50:
        return 'Good'
    elif aqi <= 100:
        return 'Satisfactory'
    elif aqi <= 200:
        return 'Moderate'
    elif aqi <= 300:
        return 'Poor'
    elif aqi <= 400:
        return 'Very Poor'
    else:
        return 'Severe'

df_mumbai['AQI_Category'] = df_mumbai['AQI'].apply(get_cpcb_category)

# Save mumbai daily series
mumbai_records = []
for _, r in df_mumbai.iterrows():
    mumbai_records.append({
        'date': str(r['Date']),
        'aqi': round(float(r['AQI']), 1),
        'predicted_aqi': round(float(r['Predicted_AQI']), 1),
        'residual': round(float(r['Residual']), 1),
        'persistence_aqi': round(float(r['AQI_previous_day']), 1),
        'category': r['AQI_Category'],
        'pollutants': str(r['Prominent_Pollutants']),
        't2m': round(float(r['t2m']), 2),
        'd2m': round(float(r['d2m']), 2),
        'wind_speed': round(float(r['wind_speed']), 2),
        'u10': round(float(r['u10']), 2),
        'v10': round(float(r['v10']), 2),
        'hcho': float(r['HCHO']),
        'hcho_sci': f"{float(r['HCHO']):.6f}"
    })

with open('src/data/mumbai_daily_series.json', 'w') as f:
    json.dump(mumbai_records, f, indent=2)

# 2. Process Maharashtra Monthly HCHO
df_mh = pd.read_csv('Maharashtra_HCHO_Monthly_2025.csv')

DISTRICT_METADATA = {
    'Mumbai city': {'zone': 'Konkan', 'type': 'Urban / Mega Coastal', 'cpcb_stations': 10, 'hq': 'Mumbai'},
    'Mumbai Suburban': {'zone': 'Konkan', 'type': 'Urban / Dense Coastal', 'cpcb_stations': 11, 'hq': 'Bandra'},
    'Garhchiroli': {'zone': 'Vidarbha', 'type': 'Rural / Forest & Tribal Belt', 'cpcb_stations': 0, 'hq': 'Gadchiroli'},
    'Chandrapur': {'zone': 'Vidarbha', 'type': 'Industrial / Coal & Thermal Belt', 'cpcb_stations': 2, 'hq': 'Chandrapur'},
    'Raigarh': {'zone': 'Konkan', 'type': 'Coastal / Semi-Industrial', 'cpcb_stations': 1, 'hq': 'Alibag'},
    'Gondiya': {'zone': 'Vidarbha', 'type': 'Rural / Forest & Paddy Belt', 'cpcb_stations': 0, 'hq': 'Gondia'},
    'Bhandara': {'zone': 'Vidarbha', 'type': 'Rural / Lakes & Rice Bowl', 'cpcb_stations': 0, 'hq': 'Bhandara'},
    'Thane': {'zone': 'Konkan', 'type': 'Urban / Industrial Corridor', 'cpcb_stations': 4, 'hq': 'Thane'},
    'Ratnagiri': {'zone': 'Konkan', 'type': 'Rural / Coastal Agro & Forest', 'cpcb_stations': 0, 'hq': 'Ratnagiri'},
    'Nagpur': {'zone': 'Vidarbha', 'type': 'Urban / Central Logistics Hub', 'cpcb_stations': 3, 'hq': 'Nagpur'},
    'Sindhudurg': {'zone': 'Konkan', 'type': 'Rural / Eco-Sensitive Coastal', 'cpcb_stations': 0, 'hq': 'Oros'},
    'Yavatmal': {'zone': 'Vidarbha', 'type': 'Rural / Agrarian Cotton Belt', 'cpcb_stations': 0, 'hq': 'Yavatmal'},
    'Wardha': {'zone': 'Vidarbha', 'type': 'Rural / Agro-Industrial', 'cpcb_stations': 0, 'hq': 'Wardha'},
    'Kolhapur': {'zone': 'Western Maharashtra', 'type': 'Semi-Urban / Sugar Belt', 'cpcb_stations': 1, 'hq': 'Kolhapur'},
    'Amravati': {'zone': 'Vidarbha', 'type': 'Semi-Urban / Satpura Forests', 'cpcb_stations': 1, 'hq': 'Amravati'},
    'Pune': {'zone': 'Western Maharashtra', 'type': 'Urban / Tech & Manufacturing', 'cpcb_stations': 8, 'hq': 'Pune'},
    'Satara': {'zone': 'Western Maharashtra', 'type': 'Rural / Highland & Valleys', 'cpcb_stations': 0, 'hq': 'Satara'},
    'Nandurbar': {'zone': 'Northern Maharashtra', 'type': 'Rural / Tribal Borderland', 'cpcb_stations': 0, 'hq': 'Nandurbar'},
    'Jalgaon': {'zone': 'Northern Maharashtra', 'type': 'Semi-Urban / Banana & Agro', 'cpcb_stations': 1, 'hq': 'Jalgaon'},
    'Akola': {'zone': 'Vidarbha', 'type': 'Semi-Urban / Cotton Trading', 'cpcb_stations': 1, 'hq': 'Akola'},
    'Washim': {'zone': 'Vidarbha', 'type': 'Rural / Rainfed Agriculture', 'cpcb_stations': 0, 'hq': 'Washim'},
    'Dhule': {'zone': 'Northern Maharashtra', 'type': 'Rural / Agro-Industrial', 'cpcb_stations': 0, 'hq': 'Dhule'},
    'Solapur': {'zone': 'Western Maharashtra', 'type': 'Semi-Urban / Textile & Sugar', 'cpcb_stations': 1, 'hq': 'Solapur'},
    'Ahmednagar': {'zone': 'Western Maharashtra', 'type': 'Rural / Agrarian & Dairy', 'cpcb_stations': 0, 'hq': 'Ahilyanagar'},
    'Nanded': {'zone': 'Marathwada', 'type': 'Semi-Urban / Godavari Basin', 'cpcb_stations': 1, 'hq': 'Nanded'},
    'Hingoli': {'zone': 'Marathwada', 'type': 'Rural / Drought-Prone Agro', 'cpcb_stations': 0, 'hq': 'Hingoli'},
    'Buldana': {'zone': 'Vidarbha', 'type': 'Rural / Agro & Lonar Basin', 'cpcb_stations': 0, 'hq': 'Buldhana'},
    'Parbhani': {'zone': 'Marathwada', 'type': 'Rural / Agrarian University', 'cpcb_stations': 0, 'hq': 'Parbhani'},
    'Latur': {'zone': 'Marathwada', 'type': 'Semi-Urban / Trade Hub', 'cpcb_stations': 1, 'hq': 'Latur'},
    'Jalna': {'zone': 'Marathwada', 'type': 'Rural / Steel & Seed Capital', 'cpcb_stations': 0, 'hq': 'Jalna'},
    'Aurangabad': {'zone': 'Marathwada', 'type': 'Urban / Heritage & Auto Hub', 'cpcb_stations': 2, 'hq': 'Chhatrapati Sambhajinagar'},
    'Sangli': {'zone': 'Western Maharashtra', 'type': 'Rural / Turmeric & Grape Belt', 'cpcb_stations': 0, 'hq': 'Sangli'},
    'Bid': {'zone': 'Marathwada', 'type': 'Rural / Rainfed Agrarian', 'cpcb_stations': 0, 'hq': 'Beed'},
    'Nashik': {'zone': 'Northern Maharashtra', 'type': 'Urban / Grape & Industrial', 'cpcb_stations': 2, 'hq': 'Nashik'},
    'Osmanabad': {'zone': 'Marathwada', 'type': 'Rural / Dryland Agriculture', 'cpcb_stations': 0, 'hq': 'Dharashiv'}
}

hotspots = []
grouped = df_mh.groupby('ADM2_NAME')

for dname, group in grouped:
    grp_sorted = group.sort_values('month')
    monthly_vals = [{
        'month': r['month'],
        'mean_hcho': float(r['mean']),
        'image_count': int(r['image_count'])
    } for _, r in grp_sorted.iterrows()]
    
    ann_mean = float(group['mean'].mean())
    ann_min = float(group['mean'].min())
    ann_max = float(group['mean'].max())
    ann_std = float(group['mean'].std())
    total_imgs = int(group['image_count'].sum())
    
    meta = DISTRICT_METADATA.get(dname, {'zone': 'Maharashtra', 'type': 'District', 'cpcb_stations': 0, 'hq': dname})
    
    geo_json = json.loads(group.iloc[0]['.geo'])
    coords = []
    if geo_json['type'] == 'Polygon':
        for ring in geo_json['coordinates']: coords.extend(ring)
    elif geo_json['type'] == 'MultiPolygon':
        for poly in geo_json['coordinates']:
            for ring in poly: coords.extend(ring)
    lons = [c[0] for c in coords]
    lats = [c[1] for c in coords]
    
    hotspots.append({
        'district': dname,
        'hq': meta['hq'],
        'zone': meta['zone'],
        'type': meta['type'],
        'cpcb_stations': meta['cpcb_stations'],
        'has_cpcb_ground_truth': meta['cpcb_stations'] > 0,
        'annual_mean_hcho': ann_mean,
        'min_hcho': ann_min,
        'max_hcho': ann_max,
        'std_hcho': ann_std,
        'total_satellite_images': total_imgs,
        'centroid': [round(sum(lats)/len(lats), 4), round(sum(lons)/len(lons), 4)],
        'monthly_series': monthly_vals
    })

hotspots.sort(key=lambda x: x['annual_mean_hcho'], reverse=True)
for i, h in enumerate(hotspots):
    h['rank'] = i + 1

with open('src/data/district_hotspots.json', 'w') as f:
    json.dump(hotspots, f, indent=2)

# 3. Model Results & Metrics
with open('model_results.json') as f:
    eval_metrics = json.load(f)

feature_importances = [
    {'feature': 'AQI_previous_day', 'label': 'Previous Day Ground AQI', 'importance': 0.747654, 'observed_in_rural': False, 'source': 'CPCB Continuous Ground Station'},
    {'feature': 'd2m', 'label': '2m Dewpoint Temperature', 'importance': 0.139994, 'observed_in_rural': False, 'source': 'ERA5 Gridded Reanalysis (Requires Spatial Interpolation)'},
    {'feature': 'u10', 'label': '10m U-Wind Component (Eastward)', 'importance': 0.042211, 'observed_in_rural': False, 'source': 'ERA5 Gridded Reanalysis'},
    {'feature': 't2m', 'label': '2m Air Temperature', 'importance': 0.028213, 'observed_in_rural': False, 'source': 'ERA5 Gridded Reanalysis'},
    {'feature': 'v10', 'label': '10m V-Wind Component (Northward)', 'importance': 0.016144, 'observed_in_rural': False, 'source': 'ERA5 Gridded Reanalysis'},
    {'feature': 'wind_speed', 'label': 'Wind Speed (Scalar)', 'importance': 0.014937, 'observed_in_rural': False, 'source': 'Derived from u10, v10'},
    {'feature': 'HCHO', 'label': 'Tropospheric HCHO Column Density', 'importance': 0.010846, 'observed_in_rural': True, 'source': 'Sentinel-5P TROPOMI Satellite (Available Statewide)'}
]

model_eval_data = {
    'benchmarks': eval_metrics,
    'model_type': 'RandomForestRegressor (n_estimators=100, criterion=squared_error)',
    'features': feature_importances,
    'hcho_impact_summary': {
        'mae_reduction': round(eval_metrics['RandomForest_without_HCHO']['MAE'] - eval_metrics['RandomForest_with_HCHO']['MAE'], 2),
        'rmse_reduction': round(eval_metrics['RandomForest_without_HCHO']['RMSE'] - eval_metrics['RandomForest_with_HCHO']['RMSE'], 2),
        'r2_gain': round(eval_metrics['RandomForest_with_HCHO']['R2'] - eval_metrics['RandomForest_without_HCHO']['R2'], 4)
    },
    'scientific_conclusion': 'Incorporating Sentinel-5P TROPOMI HCHO column density produces a measurable improvement in AQI prediction accuracy (MAE decreases from 16.02 to 14.99, R2 increases from 0.702 to 0.715). However, 74.77% of feature importance rests on AQI_previous_day, highlighting the critical architectural challenge of transferring this urban model to unmonitored rural regions where ground truth is absent.'
}

with open('src/data/model_evaluation.json', 'w') as f:
    json.dump(model_eval_data, f, indent=2)

# 4. Maharashtra Statewide Summary
monthly_trend = df_mh.groupby('month')['mean'].mean().reset_index()
monthly_trend_records = [{'month': r['month'], 'mean_hcho': float(r['mean'])} for _, r in monthly_trend.iterrows()]

month_names = {
    '2025-01': 'January', '2025-02': 'February', '2025-03': 'March',
    '2025-04': 'April', '2025-05': 'May', '2025-06': 'June',
    '2025-07': 'July', '2025-08': 'August', '2025-09': 'September',
    '2025-10': 'October', '2025-11': 'November', '2025-12': 'December'
}

max_m = monthly_trend.sort_values('mean', ascending=False).iloc[0]
min_m = monthly_trend.sort_values('mean', ascending=True).iloc[0]

mh_summary = {
    'total_districts': int(df_mh['ADM2_NAME'].nunique()),
    'reporting_period': 'January 2025 – December 2025 (Full Year)',
    'latest_month': '2025-12',
    'total_satellite_observations': int(len(df_mh)),
    'statewide_annual_mean': float(df_mh['mean'].mean()),
    'highest_district': {
        'name': hotspots[0]['district'],
        'mean': hotspots[0]['annual_mean_hcho'],
        'rank': 1
    },
    'lowest_district': {
        'name': hotspots[-1]['district'],
        'mean': hotspots[-1]['annual_mean_hcho'],
        'rank': len(hotspots)
    },
    'highest_month': {
        'month': str(max_m['month']),
        'name': f"{month_names.get(str(max_m['month']))} 2025",
        'mean': float(max_m['mean'])
    },
    'lowest_month': {
        'month': str(min_m['month']),
        'name': f"{month_names.get(str(min_m['month']))} 2025",
        'mean': float(min_m['mean'])
    },
    'monthly_trend': monthly_trend_records,
    'unmonitored_districts_count': sum(1 for h in hotspots if h['cpcb_stations'] == 0),
    'monitored_districts_count': sum(1 for h in hotspots if h['cpcb_stations'] > 0),
    'mumbai_model_mae': eval_metrics['RandomForest_with_HCHO']['MAE'],
    'mumbai_model_r2': eval_metrics['RandomForest_with_HCHO']['R2']
}

with open('src/data/maharashtra_summary.json', 'w') as f:
    json.dump(mh_summary, f, indent=2)

# Copy maharashtra_districts.geojson to src/data/
with open('maharashtra_districts.geojson') as f_in:
    geo_data = json.load(f_in)
with open('src/data/maharashtra_districts.json', 'w') as f_out:
    json.dump(geo_data, f_out)

print('SUCCESS: All data files prepared for the web app in src/data/!')
