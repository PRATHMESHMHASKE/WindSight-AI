-- Seed sample data for wind turbine monitoring system
-- This provides realistic test data for development and demonstration

-- Insert sample turbines
INSERT INTO turbines (name, location, model, capacity_kw, installation_date, status) VALUES
('WT-001', 'North Field Alpha', 'Vestas V90-3.0', 3000, '2020-03-15', 'operational'),
('WT-002', 'North Field Alpha', 'Vestas V90-3.0', 3000, '2020-03-20', 'operational'),
('WT-003', 'North Field Beta', 'GE 2.5-120', 2500, '2019-11-10', 'maintenance'),
('WT-004', 'South Ridge', 'Siemens SWT-2.3-108', 2300, '2021-01-25', 'operational'),
('WT-005', 'South Ridge', 'Siemens SWT-2.3-108', 2300, '2021-02-01', 'fault'),
('WT-006', 'East Valley', 'Nordex N117/2400', 2400, '2020-08-12', 'operational');

-- Insert recent sensor readings (last 24 hours)
INSERT INTO sensor_readings (turbine_id, timestamp, wind_speed, wind_direction, power_output, rotor_speed, nacelle_temperature, gearbox_temperature, generator_temperature, vibration_x, vibration_y, vibration_z, blade_pitch_angle, yaw_angle) VALUES
-- WT-001 readings
(1, NOW() - INTERVAL '1 hour', 12.5, 245, 2850.5, 18.2, 45.3, 52.1, 48.7, 0.0012, 0.0008, 0.0015, 8.5, 245.2),
(1, NOW() - INTERVAL '2 hours', 11.8, 242, 2650.2, 17.5, 44.8, 51.3, 47.9, 0.0011, 0.0009, 0.0014, 9.2, 242.1),
(1, NOW() - INTERVAL '3 hours', 13.2, 248, 2950.8, 19.1, 46.1, 53.2, 49.5, 0.0013, 0.0007, 0.0016, 7.8, 248.3),

-- WT-002 readings
(2, NOW() - INTERVAL '1 hour', 12.1, 243, 2780.3, 17.9, 45.1, 51.8, 48.2, 0.0010, 0.0008, 0.0013, 8.8, 243.5),
(2, NOW() - INTERVAL '2 hours', 11.5, 240, 2580.7, 17.2, 44.5, 50.9, 47.6, 0.0012, 0.0009, 0.0015, 9.5, 240.8),

-- WT-003 readings (in maintenance)
(3, NOW() - INTERVAL '1 hour', 0.0, 0, 0.0, 0.0, 25.2, 28.1, 26.8, 0.0001, 0.0001, 0.0001, 90.0, 0.0),

-- WT-004 readings
(4, NOW() - INTERVAL '1 hour', 10.8, 238, 2150.4, 16.5, 42.3, 48.7, 45.9, 0.0009, 0.0007, 0.0012, 10.2, 238.7),

-- WT-005 readings (fault condition)
(5, NOW() - INTERVAL '1 hour', 8.5, 235, 850.2, 12.1, 58.7, 75.3, 68.9, 0.0025, 0.0032, 0.0028, 15.8, 235.2),

-- WT-006 readings
(6, NOW() - INTERVAL '1 hour', 11.9, 241, 2320.6, 17.8, 43.8, 50.2, 47.1, 0.0011, 0.0008, 0.0014, 9.1, 241.4);

-- Insert sample defects
INSERT INTO defects (turbine_id, defect_type, severity, description, detected_at, confidence_score, status) VALUES
(5, 'gearbox', 'high', 'Elevated gearbox temperature detected - potential bearing wear', NOW() - INTERVAL '2 hours', 0.87, 'open'),
(3, 'blade', 'medium', 'Minor blade imbalance detected during routine inspection', NOW() - INTERVAL '1 day', 0.72, 'investigating'),
(1, 'bearing', 'low', 'Slight increase in vibration levels - monitoring required', NOW() - INTERVAL '3 days', 0.65, 'open'),
(2, 'electrical', 'medium', 'Power output fluctuation detected', NOW() - INTERVAL '5 days', 0.78, 'resolved');

-- Insert maintenance records
INSERT INTO maintenance_records (turbine_id, maintenance_type, component, description, scheduled_date, completed_date, technician, cost, downtime_hours, status) VALUES
(3, 'preventive', 'gearbox', 'Scheduled gearbox oil change and inspection', CURRENT_DATE, NULL, 'John Smith', 2500.00, NULL, 'in_progress'),
(1, 'predictive', 'bearing', 'Replace main shaft bearing based on vibration analysis', CURRENT_DATE + INTERVAL '7 days', NULL, NULL, 8500.00, NULL, 'scheduled'),
(2, 'corrective', 'electrical', 'Repair power converter issue', CURRENT_DATE - INTERVAL '2 days', CURRENT_DATE - INTERVAL '1 day', 'Sarah Johnson', 3200.00, 8.5, 'completed'),
(4, 'preventive', 'blade', 'Annual blade inspection and cleaning', CURRENT_DATE + INTERVAL '14 days', NULL, NULL, 1200.00, NULL, 'scheduled');

-- Insert ML predictions
INSERT INTO predictions (turbine_id, prediction_type, component, predicted_date, confidence_score, model_version, input_data) VALUES
(5, 'failure_prediction', 'gearbox', CURRENT_DATE + INTERVAL '15 days', 0.89, 'v2.1.3', '{"temperature_trend": "increasing", "vibration_pattern": "abnormal"}'),
(1, 'maintenance_window', 'bearing', CURRENT_DATE + INTERVAL '30 days', 0.76, 'v2.1.3', '{"vibration_increase": 0.15, "operating_hours": 8760}'),
(6, 'performance_forecast', 'generator', CURRENT_DATE + INTERVAL '7 days', 0.82, 'v1.8.2', '{"weather_forecast": "favorable", "historical_performance": "optimal"}');
