-- SahaCare Seed Data for Niger Healthcare System
-- Niger-specific regions, departments, and initial data

-- Insert Niger's 8 regions
INSERT INTO regions (name_french, name_hausa, code) VALUES
('Agadez', 'Agadez', 'AG'),
('Diffa', 'Diffa', 'DF'),
('Dosso', 'Dosso', 'DS'),
('Maradi', 'Maradi', 'MR'),
('Niamey', 'Niamey', 'NI'),
('Tahoua', 'Tahoua', 'TH'),
('Tillabéri', 'Tillabéri', 'TL'),
('Zinder', 'Zinder', 'ZD');

-- Insert key departments (subset of 63 total departments)
INSERT INTO departments (region_id, name_french, name_hausa, code) VALUES
-- Niamey region
((SELECT id FROM regions WHERE code = 'NI'), 'Niamey', 'Niamey', 'NI01'),

-- Dosso region  
((SELECT id FROM regions WHERE code = 'DS'), 'Dosso', 'Dosso', 'DS01'),
((SELECT id FROM regions WHERE code = 'DS'), 'Boboye', 'Boboye', 'DS02'),
((SELECT id FROM regions WHERE code = 'DS'), 'Dogondoutchi', 'Dogondoutchi', 'DS03'),
((SELECT id FROM regions WHERE code = 'DS'), 'Gaya', 'Gaya', 'DS04'),
((SELECT id FROM regions WHERE code = 'DS'), 'Loga', 'Loga', 'DS05'),

-- Tahoua region
((SELECT id FROM regions WHERE code = 'TH'), 'Tahoua', 'Tahoua', 'TH01'),
((SELECT id FROM regions WHERE code = 'TH'), 'Abalak', 'Abalak', 'TH02'),
((SELECT id FROM regions WHERE code = 'TH'), 'Birni-N''Konni', 'Birni-N''Konni', 'TH03'),
((SELECT id FROM regions WHERE code = 'TH'), 'Bouza', 'Bouza', 'TH04'),
((SELECT id FROM regions WHERE code = 'TH'), 'Illéla', 'Illéla', 'TH05'),
((SELECT id FROM regions WHERE code = 'TH'), 'Keita', 'Keita', 'TH06'),
((SELECT id FROM regions WHERE code = 'TH'), 'Madaoua', 'Madaoua', 'TH07'),
((SELECT id FROM regions WHERE code = 'TH'), 'Tchin-Tabaraden', 'Tchin-Tabaraden', 'TH08'),

-- Zinder region
((SELECT id FROM regions WHERE code = 'ZD'), 'Zinder', 'Zinder', 'ZD01'),
((SELECT id FROM regions WHERE code = 'ZD'), 'Kantché', 'Kantché', 'ZD02'),
((SELECT id FROM regions WHERE code = 'ZD'), 'Magaria', 'Magaria', 'ZD03'),
((SELECT id FROM regions WHERE code = 'ZD'), 'Matameye', 'Matameye', 'ZD04'),
((SELECT id FROM regions WHERE code = 'ZD'), 'Mirriah', 'Mirriah', 'ZD05'),

-- Maradi region
((SELECT id FROM regions WHERE code = 'MR'), 'Maradi', 'Maradi', 'MR01'),
((SELECT id FROM regions WHERE code = 'MR'), 'Aguie', 'Aguie', 'MR02'),
((SELECT id FROM regions WHERE code = 'MR'), 'Dakoro', 'Dakoro', 'MR03'),
((SELECT id FROM regions WHERE code = 'MR'), 'Guidan-Roumdji', 'Guidan-Roumdji', 'MR04'),
((SELECT id FROM regions WHERE code = 'MR'), 'Madarounfa', 'Madarounfa', 'MR05'),
((SELECT id FROM regions WHERE code = 'MR'), 'Mayahi', 'Mayahi', 'MR06'),
((SELECT id FROM regions WHERE code = 'MR'), 'Tessaoua', 'Tessaoua', 'MR07'),

-- Agadez region
((SELECT id FROM regions WHERE code = 'AG'), 'Agadez', 'Agadez', 'AG01'),
((SELECT id FROM regions WHERE code = 'AG'), 'Arlit', 'Arlit', 'AG02'),
((SELECT id FROM regions WHERE code = 'AG'), 'Bilma', 'Bilma', 'AG03'),

-- Tillabéri region
((SELECT id FROM regions WHERE code = 'TL'), 'Tillabéri', 'Tillabéri', 'TL01'),
((SELECT id FROM regions WHERE code = 'TL'), 'Filingué', 'Filingué', 'TL02'),
((SELECT id FROM regions WHERE code = 'TL'), 'Kollo', 'Kollo', 'TL03'),
((SELECT id FROM regions WHERE code = 'TL'), 'Ouallam', 'Ouallam', 'TL04'),
((SELECT id FROM regions WHERE code = 'TL'), 'Say', 'Say', 'TL05'),
((SELECT id FROM regions WHERE code = 'TL'), 'Téra', 'Téra', 'TL06'),

-- Diffa region
((SELECT id FROM regions WHERE code = 'DF'), 'Diffa', 'Diffa', 'DF01'),
((SELECT id FROM regions WHERE code = 'DF'), 'Bosso', 'Bosso', 'DF02'),
((SELECT id FROM regions WHERE code = 'DF'), 'Goudoumaria', 'Goudoumaria', 'DF03'),
((SELECT id FROM regions WHERE code = 'DF'), 'Maine-Soroa', 'Maine-Soroa', 'DF04'),
((SELECT id FROM regions WHERE code = 'DF'), 'N''Gourti', 'N''Gourti', 'DF05'),
((SELECT id FROM regions WHERE code = 'DF'), 'N''Guigmi', 'N''Guigmi', 'DF06');

-- Insert main clinic
INSERT INTO clinics (name, address, region_id, department_id, phone, email) VALUES
('Centre de Santé SahaCare Niamey', 'Quartier Plateau, Avenue de la République, Niamey', 
 (SELECT id FROM regions WHERE code = 'NI'), 
 (SELECT id FROM departments WHERE code = 'NI01'),
 '+227 20 72 34 56', 'contact@sahacare.ne'),
('Centre de Santé SahaCare Dosso', 'Centre-ville Dosso, Route Nationale 1', 
 (SELECT id FROM regions WHERE code = 'DS'), 
 (SELECT id FROM departments WHERE code = 'DS01'),
 '+227 20 65 12 34', 'dosso@sahacare.ne'),
('Centre de Santé SahaCare Tahoua', 'Quartier Administratif, Tahoua', 
 (SELECT id FROM regions WHERE code = 'TH'), 
 (SELECT id FROM departments WHERE code = 'TH01'),
 '+227 20 61 23 45', 'tahoua@sahacare.ne');

-- Insert system admin user
INSERT INTO users (username, email, password_hash, first_name, last_name, phone, role, clinic_id, preferred_language) VALUES
('admin', 'admin@sahacare.ne', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewReHze78BhL6MCW', 
 'Administrateur', 'Système', '+227 90 12 34 56', 'admin', 
 (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'french');

-- Insert doctors
INSERT INTO users (username, email, password_hash, first_name, last_name, phone, role, clinic_id, preferred_language) VALUES
('dr.mahamane', 'ibrahim.mahamane@sahacare.ne', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewReHze78BhL6MCW', 
 'Ibrahim', 'Mahamane', '+227 90 23 45 67', 'doctor', 
 (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'hausa'),
('dr.ousmane', 'fatima.ousmane@sahacare.ne', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewReHze78BhL6MCW', 
 'Fatima', 'Ousmane', '+227 90 34 56 78', 'doctor', 
 (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'french'),
('dr.garba', 'amadou.garba@sahacare.ne', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewReHze78BhL6MCW', 
 'Amadou', 'Garba', '+227 90 45 67 89', 'doctor', 
 (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'hausa');

-- Insert doctors details
INSERT INTO doctors (user_id, specialization, license_number, consultation_fee) VALUES
((SELECT id FROM users WHERE username = 'dr.mahamane'), 'Médecine Générale', 'NE-MG-001', 5000.00),
((SELECT id FROM users WHERE username = 'dr.ousmane'), 'Pédiatrie', 'NE-PD-001', 7000.00),
((SELECT id FROM users WHERE username = 'dr.garba'), 'Gynécologie', 'NE-GY-001', 8000.00);

-- Insert staff users
INSERT INTO users (username, email, password_hash, first_name, last_name, phone, role, clinic_id, preferred_language) VALUES
('receptionist', 'accueil@sahacare.ne', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewReHze78BhL6MCW', 
 'Fatima', 'Réceptionniste', '+227 90 11 22 33', 'receptionist', 
 (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'french'),
('pharmacist', 'pharmacie@sahacare.ne', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewReHze78BhL6MCW', 
 'Moussa', 'Pharmacien', '+227 90 44 55 66', 'pharmacist', 
 (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'hausa');

-- Insert services
INSERT INTO services (name_french, name_hausa, description_french, description_hausa, base_price, duration_minutes) VALUES
('Consultation générale', 'Dubawa ta yau da kullum', 'Consultation médicale générale', 'Dubawan likita na yau da kullun', 5000.00, 30),
('Consultation pédiatrique', 'Dubawa ta yara', 'Consultation spécialisée pour enfants', 'Dubawa ta musamman don yara', 7000.00, 45),
('Consultation gynécologique', 'Dubawan mata', 'Consultation spécialisée pour femmes', 'Dubawa ta musamman don mata', 8000.00, 45),
('Vaccination', 'Rigakafi', 'Administration de vaccins', 'Ba da rigakafi', 3000.00, 15),
('Contrôle prénatal', 'Duban ciki', 'Suivi de grossesse', 'Biyan ciki', 6000.00, 30),
('Urgence', 'Gaggawa', 'Consultation d''urgence', 'Dubawa ta gaggawa', 10000.00, 60);

-- Insert common medications for Niger
INSERT INTO medications (name, generic_name, category, description, unit_type, manufacturer) VALUES
('Paracétamol 500mg', 'Paracétamol', 'Antalgique', 'Antidouleur et antipyrétique', 'tablet', 'PharmaCorp Niger'),
('Amoxicilline 1g', 'Amoxicillin', 'Antibiotique', 'Antibiotique à large spectre', 'capsule', 'MediSupply Niamey'),
('Ibuprofène 400mg', 'Ibuprofen', 'Anti-inflammatoire', 'Anti-inflammatoire non stéroïdien', 'tablet', 'PharmaCorp Niger'),
('Metformine 850mg', 'Metformin', 'Antidiabétique', 'Traitement du diabète type 2', 'tablet', 'HealthDist Africa'),
('Losartan 50mg', 'Losartan', 'Antihypertenseur', 'Traitement de l''hypertension', 'tablet', 'MediSupply Niamey'),
('Oméprazole 20mg', 'Omeprazole', 'Antiulcéreux', 'Protection gastrique', 'capsule', 'PharmaCorp Niger'),
('Artemether/Lumefantrine', 'Artemether/Lumefantrine', 'Antipaludéen', 'Traitement du paludisme', 'tablet', 'WHO/UNICEF Niger'),
('Fer + Acide Folique', 'Iron + Folic Acid', 'Supplément', 'Prévention de l''anémie', 'tablet', 'UNICEF Niger'),
('ORS (Sels de réhydratation)', 'Oral Rehydration Salts', 'Réhydratation', 'Traitement de la diarrhée', 'sachet', 'WHO Niger'),
('Cotrimoxazole', 'Trimethoprim/Sulfamethoxazole', 'Antibiotique', 'Antibiotique prophylactique', 'tablet', 'MSF Niger'),
('Zinc 20mg', 'Zinc Sulfate', 'Supplément', 'Traitement de la diarrhée infantile', 'tablet', 'UNICEF Niger'),
('Albendazole 400mg', 'Albendazole', 'Antiparasitaire', 'Traitement des vers intestinaux', 'tablet', 'WHO Niger'),
('Vitamine A', 'Retinol', 'Vitamine', 'Supplément vitaminique', 'capsule', 'UNICEF Niger'),
('BCG Vaccin', 'BCG Vaccine', 'Vaccin', 'Vaccin contre la tuberculose', 'injection', 'Institut Pasteur Dakar'),
('Pentavalent', 'DPT-HepB-Hib', 'Vaccin', 'Vaccin 5 en 1', 'injection', 'GAVI Niger');

-- Insert pharmacy inventory for main clinic
INSERT INTO pharmacy_inventory (medication_id, clinic_id, batch_number, supplier, current_stock, minimum_threshold, unit_cost, unit_price, expiry_date, last_restocked) VALUES
((SELECT id FROM medications WHERE name = 'Paracétamol 500mg'), (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'PAR2024001', 'PharmaCorp Niger', 450, 100, 150.00, 200.00, '2025-12-01', '2024-02-15 10:00:00+00'),
((SELECT id FROM medications WHERE name = 'Amoxicilline 1g'), (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'AMX2024001', 'MediSupply Niamey', 45, 50, 300.00, 450.00, '2024-11-15', '2024-01-20 14:00:00+00'),
((SELECT id FROM medications WHERE name = 'Ibuprofène 400mg'), (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'IBU2024001', 'PharmaCorp Niger', 0, 30, 180.00, 250.00, '2025-08-20', '2024-01-10 09:00:00+00'),
((SELECT id FROM medications WHERE name = 'Metformine 850mg'), (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'MET2024001', 'HealthDist Africa', 120, 60, 250.00, 350.00, '2025-06-30', '2024-02-01 11:00:00+00'),
((SELECT id FROM medications WHERE name = 'Losartan 50mg'), (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'LOS2024001', 'MediSupply Niamey', 25, 40, 400.00, 600.00, '2024-12-15', '2024-01-15 16:00:00+00'),
((SELECT id FROM medications WHERE name = 'Oméprazole 20mg'), (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'OME2024001', 'PharmaCorp Niger', 80, 50, 200.00, 300.00, '2025-09-01', '2024-02-10 13:00:00+00'),
((SELECT id FROM medications WHERE name = 'Artemether/Lumefantrine'), (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'ART2024001', 'WHO/UNICEF Niger', 200, 50, 800.00, 1200.00, '2025-03-01', '2024-01-25 08:00:00+00'),
((SELECT id FROM medications WHERE name = 'ORS (Sels de réhydratation)'), (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'ORS2024001', 'WHO Niger', 500, 100, 50.00, 100.00, '2026-01-01', '2024-02-05 12:00:00+00');

-- Insert sample patients
INSERT INTO patients (patient_number, first_name, last_name, date_of_birth, gender, phone, emergency_contact, region_id, department_id, address, profession, preferred_language, medical_history, allergies, created_by, clinic_id) VALUES
('P000001', 'Aminatou', 'Abdou', '1992-03-15', 'F', '+227 91 23 45 67', '+227 92 34 56 78', 
 (SELECT id FROM regions WHERE code = 'NI'), (SELECT id FROM departments WHERE code = 'NI01'),
 'Quartier Terminus, Rue de l''Indépendance, Niamey', 'Commerçante', 'hausa', 'Hypertension artérielle', 'Pénicilline',
 (SELECT id FROM users WHERE username = 'receptionist'), (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey')),
('P000002', 'Ibrahim', 'Mahaman', '1979-11-22', 'M', '+227 92 34 56 78', '+227 93 45 67 89',
 (SELECT id FROM regions WHERE code = 'DS'), (SELECT id FROM departments WHERE code = 'DS01'),
 'Centre-ville Dosso, Avenue de la Paix', 'Agriculteur', 'hausa', 'Diabète type 2', 'Aucune',
 (SELECT id FROM users WHERE username = 'receptionist'), (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey')),
('P000003', 'Zeinabou', 'Issoufou', '1996-07-08', 'F', '+227 93 45 67 89', '+227 94 56 78 90',
 (SELECT id FROM regions WHERE code = 'TH'), (SELECT id FROM departments WHERE code = 'TH01'),
 'Quartier Nouveau Marché, Tahoua', 'Enseignante', 'french', 'Enceinte - 2ème trimestre', 'Aspirine',
 (SELECT id FROM users WHERE username = 'receptionist'), (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey')),
('P000004', 'Moussa', 'Garba', '1969-01-30', 'M', '+227 94 56 78 90', '+227 95 67 89 01',
 (SELECT id FROM regions WHERE code = 'ZD'), (SELECT id FROM departments WHERE code = 'ZD01'),
 'Quartier Zengou, Zinder', 'Mécanicien', 'hausa', 'Arthrose, HTA', 'Ibuprofène',
 (SELECT id FROM users WHERE username = 'receptionist'), (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey')),
('P000005', 'Fatima', 'Ousmane', '1998-09-12', 'F', '+227 95 67 89 01', '+227 96 78 90 12',
 (SELECT id FROM regions WHERE code = 'MR'), (SELECT id FROM departments WHERE code = 'MR01'),
 'Quartier Sabon Gari, Maradi', 'Infirmière', 'french', 'Aucun', 'Aucune',
 (SELECT id FROM users WHERE username = 'receptionist'), (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'));

-- Insert sample appointments
INSERT INTO appointments (appointment_number, patient_id, doctor_id, service_id, clinic_id, appointment_date, duration_minutes, status, priority, notes, total_cost, payment_status, created_by) VALUES
('RDV000001', 
 (SELECT id FROM patients WHERE patient_number = 'P000001'), 
 (SELECT id FROM doctors WHERE user_id = (SELECT id FROM users WHERE username = 'dr.mahamane')),
 (SELECT id FROM services WHERE name_french = 'Consultation générale'),
 (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'),
 '2024-02-24 08:30:00+00', 30, 'confirmed', 'normal', 'Contrôle tension artérielle', 5000.00, 'paid',
 (SELECT id FROM users WHERE username = 'receptionist')),
('RDV000002',
 (SELECT id FROM patients WHERE patient_number = 'P000002'),
 (SELECT id FROM doctors WHERE user_id = (SELECT id FROM users WHERE username = 'dr.ousmane')),
 (SELECT id FROM services WHERE name_french = 'Vaccination'),
 (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'),
 '2024-02-24 09:00:00+00', 15, 'confirmed', 'normal', 'Vaccination antipneumococcique', 3000.00, 'paid',
 (SELECT id FROM users WHERE username = 'receptionist')),
('RDV000003',
 (SELECT id FROM patients WHERE patient_number = 'P000003'),
 (SELECT id FROM doctors WHERE user_id = (SELECT id FROM users WHERE username = 'dr.garba')),
 (SELECT id FROM services WHERE name_french = 'Contrôle prénatal'),
 (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'),
 '2024-02-24 09:30:00+00', 45, 'pending', 'high', 'Suivi grossesse 2ème trimestre', 6000.00, 'unpaid',
 (SELECT id FROM users WHERE username = 'receptionist')),
('RDV000004',
 (SELECT id FROM patients WHERE patient_number = 'P000004'),
 (SELECT id FROM doctors WHERE user_id = (SELECT id FROM users WHERE username = 'dr.mahamane')),
 (SELECT id FROM services WHERE name_french = 'Consultation générale'),
 (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'),
 '2024-02-24 10:15:00+00', 30, 'confirmed', 'normal', 'Contrôle diabète et arthrose', 5000.00, 'partial',
 (SELECT id FROM users WHERE username = 'receptionist')),
('RDV000005',
 (SELECT id FROM patients WHERE patient_number = 'P000005'),
 (SELECT id FROM doctors WHERE user_id = (SELECT id FROM users WHERE username = 'dr.ousmane')),
 (SELECT id FROM services WHERE name_french = 'Consultation générale'),
 (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'),
 '2024-02-24 11:00:00+00', 30, 'urgent', 'urgent', 'Consultation d''urgence - fièvre élevée', 5000.00, 'unpaid',
 (SELECT id FROM users WHERE username = 'receptionist'));

-- Insert sample prescriptions
INSERT INTO prescriptions (prescription_number, patient_id, doctor_id, appointment_id, diagnosis, status, valid_until, pharmacy_id, total_cost, insurance_covered, patient_owes, notes, created_by) VALUES
('ORD000001',
 (SELECT id FROM patients WHERE patient_number = 'P000001'),
 (SELECT id FROM doctors WHERE user_id = (SELECT id FROM users WHERE username = 'dr.mahamane')),
 (SELECT id FROM appointments WHERE appointment_number = 'RDV000001'),
 'Hypertension artérielle avec diabète type 2', 'active', '2024-05-15',
 (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'),
 8500.00, 6000.00, 2500.00, 'Contrôle tension artérielle toutes les 2 semaines',
 (SELECT id FROM users WHERE username = 'dr.mahamane')),
('ORD000002',
 (SELECT id FROM patients WHERE patient_number = 'P000002'),
 (SELECT id FROM doctors WHERE user_id = (SELECT id FROM users WHERE username = 'dr.ousmane')),
 (SELECT id FROM appointments WHERE appointment_number = 'RDV000002'),
 'Infection respiratoire aiguë', 'completed', '2024-03-04',
 (SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'),
 4500.00, 3000.00, 0.00, 'Traitement terminé avec succès',
 (SELECT id FROM users WHERE username = 'dr.ousmane'));

-- Insert prescription medications
INSERT INTO prescription_medications (prescription_id, medication_id, dosage, frequency, duration, quantity_prescribed, quantity_dispensed, instructions) VALUES
((SELECT id FROM prescriptions WHERE prescription_number = 'ORD000001'),
 (SELECT id FROM medications WHERE name = 'Losartan 50mg'),
 '1 comprimé', '1 fois/jour', '3 mois', 90, 30, 'Prendre le matin à jeun'),
((SELECT id FROM prescriptions WHERE prescription_number = 'ORD000001'),
 (SELECT id FROM medications WHERE name = 'Metformine 850mg'),
 '1 comprimé', '2 fois/jour', '3 mois', 180, 60, 'Prendre pendant les repas'),
((SELECT id FROM prescriptions WHERE prescription_number = 'ORD000002'),
 (SELECT id FROM medications WHERE name = 'Amoxicilline 1g'),
 '1 gélule', '3 fois/jour', '10 jours', 30, 30, 'Finir tout le traitement'),
((SELECT id FROM prescriptions WHERE prescription_number = 'ORD000002'),
 (SELECT id FROM medications WHERE name = 'Paracétamol 500mg'),
 '1 comprimé', 'Si besoin', '10 jours', 20, 20, 'Maximum 4 comprimés par jour');

-- Insert system settings
INSERT INTO system_settings (clinic_id, setting_key, setting_value, setting_type, description) VALUES
((SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'max_appointments_per_day', '50', 'number', 'Nombre maximum de RDV par jour'),
((SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'appointment_duration_default', '30', 'number', 'Durée par défaut des RDV (minutes)'),
((SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'auto_backup_enabled', 'true', 'boolean', 'Sauvegarde automatique activée'),
((SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'sms_notifications_enabled', 'true', 'boolean', 'Notifications SMS activées'),
((SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'maintenance_mode', 'false', 'boolean', 'Mode maintenance'),
((SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'data_retention_days', '2555', 'number', 'Rétention données (7 ans = 2555 jours)'),
((SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'orange_niger_api_key', 'demo_key_orange_niger', 'string', 'Clé API Orange Niger SMS'),
((SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'airtel_money_api_key', 'demo_key_airtel_money', 'string', 'Clé API Airtel Money'),
((SELECT id FROM clinics WHERE name = 'Centre de Santé SahaCare Niamey'), 'moov_money_api_key', 'demo_key_moov_money', 'string', 'Clé API Moov Money');