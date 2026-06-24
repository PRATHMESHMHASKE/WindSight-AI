-- Create database schema for wind turbine monitoring system
-- This script sets up the core tables for storing turbine data, sensor readings, and maintenance records

-- Turbines table - stores basic turbine information
CREATE TABLE IF NOT EXISTS turbines (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    location VARCHAR(200) NOT NULL,
    model VARCHAR(100) NOT NULL,
    capacity_kw INTEGER NOT NULL,
    installation_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'operational' CHECK (status IN ('operational', 'maintenance', 'offline', 'fault')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sensor readings table - stores real-time sensor data
CREATE TABLE IF NOT EXISTS sensor_readings (
    id SERIAL PRIMARY KEY,
    turbine_id INTEGER REFERENCES turbines(id) ON DELETE CASCADE,
    timestamp TIMESTAMP NOT NULL,
    wind_speed DECIMAL(5,2),
    wind_direction INTEGER,
    power_output DECIMAL(8,2),
    rotor_speed DECIMAL(6,2),
    nacelle_temperature DECIMAL(5,2),
    gearbox_temperature DECIMAL(5,2),
    generator_temperature DECIMAL(5,2),
    vibration_x DECIMAL(8,4),
    vibration_y DECIMAL(8,4),
    vibration_z DECIMAL(8,4),
    blade_pitch_angle DECIMAL(5,2),
    yaw_angle DECIMAL(5,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Defects table - stores detected defects and anomalies
CREATE TABLE IF NOT EXISTS defects (
    id SERIAL PRIMARY KEY,
    turbine_id INTEGER REFERENCES turbines(id) ON DELETE CASCADE,
    defect_type VARCHAR(50) NOT NULL CHECK (defect_type IN ('bearing', 'gearbox', 'blade', 'generator', 'electrical', 'hydraulic', 'other')),
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    description TEXT,
    detected_at TIMESTAMP NOT NULL,
    confidence_score DECIMAL(3,2),
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'false_positive')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Maintenance records table - stores maintenance activities and predictions
CREATE TABLE IF NOT EXISTS maintenance_records (
    id SERIAL PRIMARY KEY,
    turbine_id INTEGER REFERENCES turbines(id) ON DELETE CASCADE,
    maintenance_type VARCHAR(50) NOT NULL CHECK (maintenance_type IN ('preventive', 'corrective', 'predictive', 'emergency')),
    component VARCHAR(50) NOT NULL,
    description TEXT,
    scheduled_date DATE,
    completed_date DATE,
    technician VARCHAR(100),
    cost DECIMAL(10,2),
    downtime_hours DECIMAL(5,2),
    status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Predictions table - stores ML model predictions
CREATE TABLE IF NOT EXISTS predictions (
    id SERIAL PRIMARY KEY,
    turbine_id INTEGER REFERENCES turbines(id) ON DELETE CASCADE,
    prediction_type VARCHAR(50) NOT NULL CHECK (prediction_type IN ('failure_prediction', 'maintenance_window', 'performance_forecast')),
    component VARCHAR(50),
    predicted_date DATE,
    confidence_score DECIMAL(3,2),
    model_version VARCHAR(20),
    input_data JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_sensor_readings_turbine_timestamp ON sensor_readings(turbine_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_defects_turbine_status ON defects(turbine_id, status);
CREATE INDEX IF NOT EXISTS idx_maintenance_turbine_date ON maintenance_records(turbine_id, scheduled_date);
CREATE INDEX IF NOT EXISTS idx_predictions_turbine_type ON predictions(turbine_id, prediction_type);
