# Satellite-Based AQI Estimation and HCHO Hotspot Detection for Maharashtra

> **Atmospheric Remote Sensing & Air Quality Intelligence Prototype**  
> **Project Title:** *Development of Surface AQI and Identification of HCHO Hotspots over India Using Satellite Data*  
> **Geographic Focus:** Maharashtra, India (Full Calendar Year 2025)

---

## 1. Executive Summary & Objective

In India, air-quality monitoring is overwhelmingly concentrated in major urban metropolises. Out of the **35 administrative districts in Maharashtra, 23 districts possess zero active continuous ambient air quality monitoring stations (CAAQMS)** in the empirical baseline dataset. Over 60 million residents live in rural, agrarian, and tribal regions where surface Air Quality Index (AQI) values cannot be obtained from ground instrumentation.

The primary objective of this project is to investigate how **satellite-derived atmospheric remote sensing (Copernicus Sentinel-5P TROPOMI)**, **meteorological reanalysis (ECMWF ERA5)**, and **machine learning algorithms (Random Forest ensembles)** can bridge this monitoring divide.

The central research inquiry explored is:
> **“Select a rural or unmonitored location in Maharashtra and explore whether available environmental data can help estimate its air quality.”**

Rather than presenting an unverified, fabricated prediction, this application acts as an **interactive atmospheric intelligence and research prototype** that rigorously evaluates data availability, highlights scientific guardrails, and demonstrates why urban-calibrated models require specific adaptations before they can be safely applied to rural terrain.

---

## 2. Real Datasets & Artifacts Used

The application directly ingests, computes with, and visualizes the four project files:

| File Name | Records | Columns | Coverage | Description |
| :--- | :---: | :---: | :---: | :--- |
| **`Maharashtra_HCHO_Monthly_2025.csv`** | 420 | 17 | 35 Districts (Jan–Dec 2025) | Monthly Sentinel-5P TROPOMI Level-3 tropospheric formaldehyde (HCHO) total vertical column density in $\text{mol/m}^2$, satellite swath count, and official GeoJSON district polygons. |
| **`Mumbai_AQI_Weather_HCHO_2025.csv`** | 364 | 13 | Mumbai Urban Cluster (2025) | Daily ground-truth CPCB AQI, prominent pollutants, ERA5 meteorology ($t_{2m}$, $d_{2m}$, $u_{10}$, $v_{10}$, wind speed), autoregressive lag-1 AQI, and matched monthly HCHO. |
| **`Maharashtra_HCHO_Hotspots_2025.csv`** | 35 | 7 | Statewide Summary | District-level annual mean HCHO, seasonal minimums, maximums, standard deviations, cumulative satellite granules, and statewide hotspot rankings. |
| **`mumbai_aqi_hcho_model.joblib` & `model_results.json`** | Model Artifact | 7 Features | Mumbai Calibration | Pre-trained Scikit-Learn `RandomForestRegressor` and out-of-sample benchmark metrics evaluating model gains from satellite HCHO. |

---

## 3. Key Scientific Findings & Attribution

### A. Model Performance Benchmark (from `model_results.json`)

| Model Variant | Test MAE | Test RMSE | $R^2$ Score | Key Takeaway |
| :--- | :---: | :---: | :---: | :--- |
| **Persistence Baseline (Lag-1)** | 15.44 | 21.95 | 0.667 | Predicts today's AQI as yesterday's measured ground AQI. |
| **Random Forest (Without HCHO)** | 16.02 | 20.76 | 0.702 | Meteorological covariates ($t_{2m}$, $d_{2m}$, $u_{10}$, $v_{10}$, wind) + Lag-1 AQI. |
| **Random Forest (With Satellite HCHO)** | **14.99** | **20.30** | **0.715** | Adding satellite HCHO **reduces MAE by 1.03 points** and boosts $R^2$ to 0.715. |

### B. Feature Importance Decomposition (from `mumbai_aqi_hcho_model.joblib`)

Analysis of Gini-impurity reduction reveals the crucial architectural reality:

1. **`AQI_previous_day` (74.77%):** Ground continuous station measurement.
2. **`d2m` (2m Dew Point) (14.00%):** Atmospheric moisture and monsoon rainout proxy.
3. **`u10` (Zonal Wind Vector) (4.22%):** Maritime sea breeze vs continental transport.
4. **`t2m` (2m Temperature) (2.82%):** Surface thermal heating and inversion dynamics.
5. **`v10` (Meridional Wind Vector) (1.61%):** North-south atmospheric advection.
6. **`wind_speed` (1.49%):** Boundary-layer particulate dispersion.
7. **`HCHO` (1.08%):** Tropospheric photochemical VOC column proxy.

> **Crucial Research Conclusion:**  
> While satellite HCHO yields a measurable performance boost in urban Mumbai, **74.77% of model efficacy depends on prior-day ground AQI**. In rural districts with zero ground stations, this prior-day value is absent. Naively applying the Mumbai model to rural coordinates would violate scientific integrity.

---

## 4. Application Architecture & Pages

The web application is built using **React 18, TypeScript, Tailwind CSS, Leaflet GIS, and Recharts**, organized across 6 dedicated analytical views:

### 1. Overview Dashboard
- **Statewide Map:** Interactive choropleth of Maharashtra's 35 districts.
- **Calculated KPIs:** 35 districts covered, reporting period Jan–Dec 2025, #1 hotspot: Mumbai city ($2.16 \times 10^{-4}\text{ mol/m}^2$), peak month: March 2025 ($2.40 \times 10^{-4}\text{ mol/m}^2$).
- **The Rural Monitoring Gap:** Highlighting the disparity where 23 districts have zero CAAQMS sensors.
- **Seasonal Trend Line:** Statewide spring peak vs monsoon wash-out trough.

### 2. Rural & Unmonitored Area Air-Quality Explorer (Core Feature)
- **Geographic Pinning & Validation:** Lat/Lon bounding box validation (Lat: 15.60°–22.03°N, Lon: 72.65°–80.89°E) for any location in Maharashtra.
- **Presets for Unmonitored Belts:** Direct one-click exploration of remote test sites:
  - *Aheri Tribal Block (Garhchiroli):* Teak & sal forest canopy, 0 CAAQMS, #3 statewide HCHO hotspot.
  - *Melghat Tiger Reserve (Amravati):* Satpura mountainous forest, 0 CAAQMS.
  - *Toranmal Plateau (Nandurbar):* Isolated tribal highland, 0 CAAQMS in 150km.
  - *Lonar Crater Basin (Buldana):* Rainfed rural agrarian ecosystem.
  - *Dharashiv Dryland (Osmanabad):* Semi-arid drought plateau, lowest statewide HCHO.
- **Tri-Fold Information Status System:**
  - **Observed:** Real Sentinel-5P HCHO column density series and image counts.
  - **Estimated:** Spatial polygon zonal aggregation.
  - **Unavailable:** Ground AQI, prior-day AQI, and local gridded meteorology.
- **Scientific Guardrail Dispatcher:** Automatically blocks unvalidated execution of the Mumbai model in rural zones, explaining the missing covariates and covariate shift.
- **Research Simulation Sandbox:** Allows researchers to test hypothetical meteorological scenarios while clearly stamping any output with an **UNVALIDATED PROTOTYPE SIMULATION** watermark ($\pm 20.30\text{ RMSE}$ uncertainty).
- **Future Roadmap:** 5-milestone engineering pipeline to achieve true rural AQI estimation.

### 3. Maharashtra HCHO Hotspot Analysis
- **District Choropleth:** Month-by-month temporal filtering (Annual Mean through December).
- **Multi-District Synchronized Trend:** Direct comparison of up to 5 districts across the seasonal cycle.
- **Searchable & Sortable Table:** Full 35-district ranking with instant CSV export.
- **Scientific Unit Guide:** Detailed explanation of $\text{mol/m}^2$ (total vertical column density) vs surface concentration ($\text{ppb}$ or $\mu\text{g/m}^3$).

### 4. Mumbai AQI & Weather Analysis
- **Daily Time Series:** 364 days of CPCB ground AQI with color-coded category badges (Good, Satisfactory, Moderate, Poor, Very Poor, Severe).
- **Actual vs Predicted Overlay:** Visual comparison between CPCB ground truth and Random Forest predictions.
- **Weather Relationships:** Scatter charts examining HCHO ($r = +0.757$), Dew Point ($r = -0.718$), and Wind Speed ($r = -0.445$).
- **Residual Distribution:** Symmetrical, zero-mean error distribution analysis.

### 5. Model Performance & Methodology
- **The 7-Step Atmospheric Intelligence Pipeline:** Complete workflow from satellite acquisition to model evaluation.
- **Benchmark Scorecards:** Persistence vs Weather-only vs Weather + Satellite HCHO.
- **Feature Importance Chart:** Horizontal decomposition highlighting the ground station dependency.
- **Limitations Panel:** Addressing single-city bias, monthly temporal mismatch, column vs surface differences, and rural ground truth absence.

### 6. Data Sources & Transparency
- Complete technical catalog of all 4 source files, schemas, physical measurement units, and update frequencies.
- Explicit documentation that satellite HCHO is not surface AQI.

---

## 5. Local Setup & Execution Guide

### Prerequisites
- **Node.js** (v18.0.0 or higher; v22 recommended)
- **npm** (v9.0.0 or higher)
- **Python 3.10+** (with `pandas`, `scikit-learn`, `joblib` for data pipeline re-runs)

### Installation Steps

1. **Clone or Navigate to the Workspace:**
   ```bash
   cd c:\Users\smile\OneDrive\Desktop\AQI_HCHO_Project
   ```

2. **Install Node Dependencies:**
   ```bash
   npm install
   ```

3. **Verify or Re-Run the Data Preparation Pipeline:**
   *(Extracts CSVs and model joblib into verified JSON files)*
   ```bash
   python prepare_data.py
   ```

4. **Launch the Development Server:**
   ```bash
   npm run dev
   ```
   Open your browser to: **`http://localhost:5173/`**

5. **Build for Production Bundle:**
   ```bash
   npm run build
   ```
   Outputs optimized, production-ready static assets in `dist/`.

---

## 6. Academic Defense Reference (College Panel Q&A)

- **Q: Can we predict rural AQI purely from Sentinel-5P HCHO?**  
  *A: No. HCHO is a volatile organic gas measured as a vertical column density ($\text{mol/m}^2$). CPCB AQI is dominated by particulate matter ($PM_{10}$, $PM_{2.5}$). HCHO acts as a photochemical indicator, but requires multi-sensor fusion (NO2, AOD, meteorology, land use) to estimate ground AQI.*

- **Q: Why does Garhchiroli rank #3 in HCHO despite having zero heavy industries?**  
  *A: Garhchiroli is heavily forested (teak and sal deciduous reserves). During the warm pre-monsoon spring, deciduous trees release high amounts of biogenic isoprene, which rapidly oxidizes in the atmosphere into formaldehyde, creating natural biogenic HCHO hotspots.*

- **Q: What is the primary roadblock to deploying this model across rural India?**  
  *A: Covariate dependency. The Mumbai urban model requires $AQI_{t-1}$ (prior day ground measurement) for 74.8% of its decision tree splitting. In rural India, continuous stations do not exist. Future rural architectures must use lag-free spatial models (e.g., Graph Neural Networks combining ERA5 downscaled reanalysis with satellite optical depth).*

---

## 7. License & Credits
Atmospheric Research & Remote Sensing Prototype (Maharashtra, India).  
- **Satellite Data:** Copernicus Sentinel-5P TROPOMI (ESA / EU).
- **Ground Data:** Central Pollution Control Board (CPCB) & Maharashtra Pollution Control Board (MPCB).
- **Meteorology:** ECMWF ERA5 Atmospheric Reanalysis.
