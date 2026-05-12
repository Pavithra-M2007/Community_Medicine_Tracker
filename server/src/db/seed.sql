-- ============================================================
-- MedTrack Full Seed Data — 60+ medicines, real pharmacies
-- ============================================================

-- Admin user (password: Admin@123)
INSERT INTO users (name, email, password_hash, role, is_active, is_verified) VALUES
('Admin User', 'admin@medtrack.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iK2i', 'admin', true, true)
ON CONFLICT (email) DO NOTHING;

-- Pharmacy owner accounts (password: Owner@123)
INSERT INTO users (name, email, password_hash, role, is_active, is_verified) VALUES
('Rajesh Kumar', 'owner1@medtrack.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iK2i', 'pharmacy_owner', true, true),
('Priya Sharma', 'owner2@medtrack.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iK2i', 'pharmacy_owner', true, true),
('Suresh Patel', 'owner3@medtrack.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iK2i', 'pharmacy_owner', true, true),
('Anita Singh', 'owner4@medtrack.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iK2i', 'pharmacy_owner', true, true),
('Mohammed Ali', 'owner5@medtrack.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iK2i', 'pharmacy_owner', true, true)
ON CONFLICT (email) DO NOTHING;

-- ============================================================
-- 60+ MEDICINES across all categories
-- ============================================================
INSERT INTO medicines (name, generic_name, manufacturer, category, dosage_form, strength, description, requires_prescription) VALUES
-- Analgesics / Pain Relief
('Paracetamol 500mg', 'Acetaminophen', 'Sun Pharma', 'Analgesic', 'Tablet', '500mg', 'Used for mild to moderate pain and fever relief.', false),
('Paracetamol 650mg', 'Acetaminophen', 'Cipla', 'Analgesic', 'Tablet', '650mg', 'Extended release formula for sustained pain relief.', false),
('Ibuprofen 400mg', 'Ibuprofen', 'Abbott', 'NSAID', 'Tablet', '400mg', 'Anti-inflammatory for pain, fever and inflammation.', false),
('Ibuprofen 200mg', 'Ibuprofen', 'Mankind', 'NSAID', 'Tablet', '200mg', 'Mild anti-inflammatory and analgesic.', false),
('Diclofenac 50mg', 'Diclofenac Sodium', 'Novartis', 'NSAID', 'Tablet', '50mg', 'For arthritis, muscle pain and inflammation.', true),
('Aspirin 75mg', 'Acetylsalicylic Acid', 'Bayer', 'Antiplatelet', 'Tablet', '75mg', 'Low dose for cardiovascular protection.', false),
('Tramadol 50mg', 'Tramadol HCl', 'Zydus', 'Opioid Analgesic', 'Capsule', '50mg', 'For moderate to severe pain.', true),
('Ketorolac 10mg', 'Ketorolac Tromethamine', 'Sun Pharma', 'NSAID', 'Tablet', '10mg', 'Short-term management of moderate to severe pain.', true),

-- Antibiotics
('Amoxicillin 250mg', 'Amoxicillin', 'Cipla', 'Antibiotic', 'Capsule', '250mg', 'Broad-spectrum penicillin antibiotic.', true),
('Amoxicillin 500mg', 'Amoxicillin', 'Sun Pharma', 'Antibiotic', 'Capsule', '500mg', 'For bacterial infections of ear, nose, throat.', true),
('Azithromycin 250mg', 'Azithromycin', 'Pfizer', 'Antibiotic', 'Tablet', '250mg', 'Macrolide antibiotic for respiratory infections.', true),
('Azithromycin 500mg', 'Azithromycin', 'Cipla', 'Antibiotic', 'Tablet', '500mg', 'For community-acquired pneumonia and sinusitis.', true),
('Ciprofloxacin 500mg', 'Ciprofloxacin HCl', 'Bayer', 'Antibiotic', 'Tablet', '500mg', 'Fluoroquinolone for urinary and respiratory infections.', true),
('Doxycycline 100mg', 'Doxycycline Hyclate', 'Pfizer', 'Antibiotic', 'Capsule', '100mg', 'For acne, malaria prevention and bacterial infections.', true),
('Metronidazole 400mg', 'Metronidazole', 'Abbott', 'Antibiotic', 'Tablet', '400mg', 'For anaerobic bacterial and protozoal infections.', true),
('Cefixime 200mg', 'Cefixime', 'Lupin', 'Antibiotic', 'Tablet', '200mg', 'Third-generation cephalosporin antibiotic.', true),
('Clarithromycin 500mg', 'Clarithromycin', 'Abbott', 'Antibiotic', 'Tablet', '500mg', 'For respiratory tract and skin infections.', true),

-- Antihistamines / Allergy
('Cetirizine 10mg', 'Cetirizine HCl', 'UCB', 'Antihistamine', 'Tablet', '10mg', 'Non-drowsy antihistamine for allergies.', false),
('Loratadine 10mg', 'Loratadine', 'Schering', 'Antihistamine', 'Tablet', '10mg', 'For hay fever, hives and allergic rhinitis.', false),
('Fexofenadine 120mg', 'Fexofenadine HCl', 'Sanofi', 'Antihistamine', 'Tablet', '120mg', 'Non-sedating antihistamine for seasonal allergies.', false),
('Chlorpheniramine 4mg', 'Chlorpheniramine Maleate', 'GSK', 'Antihistamine', 'Tablet', '4mg', 'For cold, allergy and hay fever symptoms.', false),
('Montelukast 10mg', 'Montelukast Sodium', 'MSD', 'Antileukotriene', 'Tablet', '10mg', 'For asthma and allergic rhinitis prevention.', true),

-- Gastrointestinal
('Omeprazole 20mg', 'Omeprazole', 'AstraZeneca', 'PPI', 'Capsule', '20mg', 'Proton pump inhibitor for acid reflux and ulcers.', false),
('Pantoprazole 40mg', 'Pantoprazole Sodium', 'Wyeth', 'PPI', 'Tablet', '40mg', 'For gastroesophageal reflux disease.', false),
('Rabeprazole 20mg', 'Rabeprazole Sodium', 'Eisai', 'PPI', 'Tablet', '20mg', 'For duodenal ulcers and GERD.', true),
('Ranitidine 150mg', 'Ranitidine HCl', 'GSK', 'H2 Blocker', 'Tablet', '150mg', 'Reduces stomach acid production.', false),
('Domperidone 10mg', 'Domperidone', 'Janssen', 'Antiemetic', 'Tablet', '10mg', 'For nausea, vomiting and gastroparesis.', false),
('Ondansetron 4mg', 'Ondansetron HCl', 'GSK', 'Antiemetic', 'Tablet', '4mg', 'For nausea and vomiting from chemotherapy.', true),
('Loperamide 2mg', 'Loperamide HCl', 'Janssen', 'Antidiarrheal', 'Capsule', '2mg', 'For acute and chronic diarrhea.', false),
('Lactulose 10g/15ml', 'Lactulose', 'Solvay', 'Laxative', 'Syrup', '10g/15ml', 'For constipation and hepatic encephalopathy.', false),

-- Cardiovascular
('Atorvastatin 10mg', 'Atorvastatin Calcium', 'Pfizer', 'Statin', 'Tablet', '10mg', 'Lowers cholesterol and reduces cardiovascular risk.', true),
('Atorvastatin 20mg', 'Atorvastatin Calcium', 'Pfizer', 'Statin', 'Tablet', '20mg', 'For hypercholesterolemia and prevention of CVD.', true),
('Rosuvastatin 10mg', 'Rosuvastatin Calcium', 'AstraZeneca', 'Statin', 'Tablet', '10mg', 'For high cholesterol and triglycerides.', true),
('Amlodipine 5mg', 'Amlodipine Besylate', 'Pfizer', 'Calcium Channel Blocker', 'Tablet', '5mg', 'For hypertension and angina.', true),
('Losartan 50mg', 'Losartan Potassium', 'MSD', 'ARB', 'Tablet', '50mg', 'For hypertension and diabetic nephropathy.', true),
('Metoprolol 25mg', 'Metoprolol Succinate', 'AstraZeneca', 'Beta Blocker', 'Tablet', '25mg', 'For hypertension, angina and heart failure.', true),
('Clopidogrel 75mg', 'Clopidogrel Bisulfate', 'Sanofi', 'Antiplatelet', 'Tablet', '75mg', 'Prevents blood clots in heart disease.', true),

-- Diabetes
('Metformin 500mg', 'Metformin HCl', 'Bristol-Myers', 'Antidiabetic', 'Tablet', '500mg', 'First-line treatment for type 2 diabetes.', true),
('Metformin 1000mg', 'Metformin HCl', 'Sun Pharma', 'Antidiabetic', 'Tablet', '1000mg', 'Extended release for better glycemic control.', true),
('Glimepiride 2mg', 'Glimepiride', 'Sanofi', 'Sulfonylurea', 'Tablet', '2mg', 'Stimulates insulin secretion in type 2 diabetes.', true),
('Sitagliptin 100mg', 'Sitagliptin Phosphate', 'MSD', 'DPP-4 Inhibitor', 'Tablet', '100mg', 'For type 2 diabetes management.', true),
('Insulin Glargine 100IU/ml', 'Insulin Glargine', 'Sanofi', 'Insulin', 'Injection', '100IU/ml', 'Long-acting basal insulin for diabetes.', true),

-- Respiratory
('Salbutamol 100mcg', 'Salbutamol Sulfate', 'GSK', 'Bronchodilator', 'Inhaler', '100mcg', 'Relieves bronchospasm in asthma and COPD.', true),
('Budesonide 200mcg', 'Budesonide', 'AstraZeneca', 'Corticosteroid', 'Inhaler', '200mcg', 'Preventive inhaler for asthma.', true),
('Montelukast 5mg', 'Montelukast Sodium', 'MSD', 'Antileukotriene', 'Chewable Tablet', '5mg', 'For children with asthma and allergic rhinitis.', true),
('Theophylline 200mg', 'Theophylline', 'Abbott', 'Bronchodilator', 'Tablet', '200mg', 'For asthma and COPD.', true),

-- Vitamins & Supplements
('Vitamin D3 1000IU', 'Cholecalciferol', 'Pfizer', 'Supplement', 'Softgel', '1000IU', 'For vitamin D deficiency and bone health.', false),
('Vitamin D3 60000IU', 'Cholecalciferol', 'Sun Pharma', 'Supplement', 'Capsule', '60000IU', 'Weekly dose for severe vitamin D deficiency.', false),
('Vitamin B12 500mcg', 'Cyanocobalamin', 'Cipla', 'Supplement', 'Tablet', '500mcg', 'For B12 deficiency and nerve health.', false),
('Vitamin C 500mg', 'Ascorbic Acid', 'Himalaya', 'Supplement', 'Tablet', '500mg', 'Antioxidant and immune system support.', false),
('Folic Acid 5mg', 'Folic Acid', 'Sun Pharma', 'Supplement', 'Tablet', '5mg', 'For folate deficiency and pregnancy.', false),
('Iron + Folic Acid', 'Ferrous Sulfate + Folic Acid', 'Abbott', 'Supplement', 'Tablet', '150mg+0.5mg', 'For iron deficiency anemia in pregnancy.', false),
('Calcium + Vitamin D3', 'Calcium Carbonate + Cholecalciferol', 'Pfizer', 'Supplement', 'Tablet', '500mg+250IU', 'For bone health and osteoporosis prevention.', false),
('Omega-3 1000mg', 'Fish Oil', 'Himalaya', 'Supplement', 'Softgel', '1000mg', 'For heart health and inflammation.', false),
('Zinc 50mg', 'Zinc Sulfate', 'Cipla', 'Supplement', 'Tablet', '50mg', 'For immune support and wound healing.', false),

-- Thyroid
('Levothyroxine 50mcg', 'Levothyroxine Sodium', 'Abbott', 'Thyroid Hormone', 'Tablet', '50mcg', 'For hypothyroidism treatment.', true),
('Levothyroxine 100mcg', 'Levothyroxine Sodium', 'Abbott', 'Thyroid Hormone', 'Tablet', '100mcg', 'For hypothyroidism and thyroid cancer.', true),

-- Skin / Topical
('Hydrocortisone 1% Cream', 'Hydrocortisone', 'GSK', 'Corticosteroid', 'Cream', '1%', 'For eczema, dermatitis and skin inflammation.', false),
('Clotrimazole 1% Cream', 'Clotrimazole', 'Bayer', 'Antifungal', 'Cream', '1%', 'For fungal skin infections.', false),
('Mupirocin 2% Ointment', 'Mupirocin', 'GSK', 'Antibiotic', 'Ointment', '2%', 'For bacterial skin infections and impetigo.', true),

-- Eye / Ear
('Ciprofloxacin Eye Drops', 'Ciprofloxacin HCl', 'Alcon', 'Antibiotic', 'Eye Drops', '0.3%', 'For bacterial eye infections.', true),
('Sodium Cromoglicate Eye Drops', 'Sodium Cromoglicate', 'Bausch', 'Antiallergic', 'Eye Drops', '2%', 'For allergic conjunctivitis.', false),

-- Neurological / Psychiatric
('Alprazolam 0.25mg', 'Alprazolam', 'Pfizer', 'Benzodiazepine', 'Tablet', '0.25mg', 'For anxiety and panic disorders.', true),
('Sertraline 50mg', 'Sertraline HCl', 'Pfizer', 'SSRI', 'Tablet', '50mg', 'For depression, OCD and anxiety disorders.', true),
('Gabapentin 300mg', 'Gabapentin', 'Pfizer', 'Anticonvulsant', 'Capsule', '300mg', 'For neuropathic pain and epilepsy.', true)
ON CONFLICT DO NOTHING;

-- ============================================================
-- PHARMACIES — Real Indian cities with actual coordinates
-- ============================================================
INSERT INTO pharmacies (owner_id, name, address, city, state, pincode, phone, email, latitude, longitude, is_approved, is_active, rating, total_ratings, operating_hours)
SELECT u.id, p.name, p.address, p.city, p.state, p.pincode, p.phone, p.email, p.latitude, p.longitude, true, true, p.rating, p.total_ratings, p.operating_hours::jsonb
FROM (VALUES
  ('owner1@medtrack.com', 'Apollo Pharmacy - Connaught Place', '14 Connaught Place, Block A', 'New Delhi', 'Delhi', '110001', '+91-11-23456789', 'apollo.cp@medtrack.com', 28.6315, 77.2167, 4.5, 128, '{"open":"08:00","close":"22:00","days":["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]}'),
  ('owner2@medtrack.com', 'MedPlus Pharmacy - Karol Bagh', 'Shop 12, Ajmal Khan Road, Karol Bagh', 'New Delhi', 'Delhi', '110005', '+91-11-28765432', 'medplus.kb@medtrack.com', 28.6519, 77.1909, 4.2, 89, '{"open":"09:00","close":"21:00","days":["Mon","Tue","Wed","Thu","Fri","Sat"]}'),
  ('owner3@medtrack.com', 'Wellness Forever - Lajpat Nagar', '23 Central Market, Lajpat Nagar II', 'New Delhi', 'Delhi', '110024', '+91-11-29876543', 'wellness.ln@medtrack.com', 28.5677, 77.2433, 4.0, 67, '{"open":"09:00","close":"21:30","days":["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]}'),
  ('owner4@medtrack.com', 'Jan Aushadhi Kendra - Dwarka', 'Sector 10, Dwarka', 'New Delhi', 'Delhi', '110075', '+91-11-25678901', 'janaushadhi.dwarka@medtrack.com', 28.5921, 77.0460, 4.3, 156, '{"open":"08:30","close":"20:30","days":["Mon","Tue","Wed","Thu","Fri","Sat"]}'),
  ('owner5@medtrack.com', 'Netmeds Pharmacy - Rohini', 'Plot 45, Sector 7, Rohini', 'New Delhi', 'Delhi', '110085', '+91-11-27654321', 'netmeds.rohini@medtrack.com', 28.7041, 77.1025, 3.9, 43, '{"open":"10:00","close":"22:00","days":["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]}'),
  ('owner1@medtrack.com', 'Apollo Pharmacy - Andheri West', 'Shop 3, Versova Road, Andheri West', 'Mumbai', 'Maharashtra', '400058', '+91-22-26789012', 'apollo.andheri@medtrack.com', 19.1136, 72.8697, 4.6, 203, '{"open":"08:00","close":"23:00","days":["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]}'),
  ('owner2@medtrack.com', 'MedPlus - Bandra West', '15 Hill Road, Bandra West', 'Mumbai', 'Maharashtra', '400050', '+91-22-26543210', 'medplus.bandra@medtrack.com', 19.0596, 72.8295, 4.4, 178, '{"open":"09:00","close":"22:00","days":["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]}'),
  ('owner3@medtrack.com', 'Wellness Pharmacy - Powai', 'Hiranandani Gardens, Powai', 'Mumbai', 'Maharashtra', '400076', '+91-22-25678901', 'wellness.powai@medtrack.com', 19.1197, 72.9051, 4.1, 92, '{"open":"09:00","close":"21:00","days":["Mon","Tue","Wed","Thu","Fri","Sat"]}'),
  ('owner4@medtrack.com', 'Cipla Pharmacy - Koramangala', '80 Feet Road, 4th Block, Koramangala', 'Bengaluru', 'Karnataka', '560034', '+91-80-25678901', 'cipla.koramangala@medtrack.com', 12.9352, 77.6245, 4.7, 312, '{"open":"08:00","close":"22:00","days":["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]}'),
  ('owner5@medtrack.com', 'Apollo Pharmacy - Indiranagar', '100 Feet Road, Indiranagar', 'Bengaluru', 'Karnataka', '560038', '+91-80-25432109', 'apollo.indiranagar@medtrack.com', 12.9784, 77.6408, 4.5, 267, '{"open":"08:00","close":"23:00","days":["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]}'),
  ('owner1@medtrack.com', 'MedPlus - T Nagar', '45 Usman Road, T Nagar', 'Chennai', 'Tamil Nadu', '600017', '+91-44-24567890', 'medplus.tnagar@medtrack.com', 13.0418, 80.2341, 4.3, 145, '{"open":"09:00","close":"21:30","days":["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]}'),
  ('owner2@medtrack.com', 'Wellness Forever - Anna Nagar', '2nd Avenue, Anna Nagar', 'Chennai', 'Tamil Nadu', '600040', '+91-44-26543210', 'wellness.annanagar@medtrack.com', 13.0850, 80.2101, 4.2, 98, '{"open":"09:00","close":"21:00","days":["Mon","Tue","Wed","Thu","Fri","Sat"]}'),
  ('owner3@medtrack.com', 'Apollo Pharmacy - Banjara Hills', 'Road No 12, Banjara Hills', 'Hyderabad', 'Telangana', '500034', '+91-40-23456789', 'apollo.banjarahills@medtrack.com', 17.4126, 78.4483, 4.6, 234, '{"open":"08:00","close":"22:00","days":["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]}'),
  ('owner4@medtrack.com', 'Jan Aushadhi - Hitech City', 'Cyber Towers, Hitech City', 'Hyderabad', 'Telangana', '500081', '+91-40-23210987', 'janaushadhi.hitechcity@medtrack.com', 17.4435, 78.3772, 4.0, 76, '{"open":"09:00","close":"21:00","days":["Mon","Tue","Wed","Thu","Fri","Sat"]}'),
  ('owner5@medtrack.com', 'MedPlus - Salt Lake', 'Sector V, Salt Lake City', 'Kolkata', 'West Bengal', '700091', '+91-33-23456789', 'medplus.saltlake@medtrack.com', 22.5726, 88.4312, 4.1, 87, '{"open":"09:00","close":"21:00","days":["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]}')
) AS p(owner_email, name, address, city, state, pincode, phone, email, latitude, longitude, rating, total_ratings, operating_hours)
JOIN users u ON u.email = p.owner_email
ON CONFLICT DO NOTHING;

-- ============================================================
-- INVENTORY — Stock each pharmacy with medicines
-- ============================================================
DO $$
DECLARE
  ph RECORD;
  med RECORD;
  stock_val INTEGER;
  sales_val DECIMAL;
  price_val DECIMAL;
  days_ago INTEGER;
  update_time TIMESTAMPTZ;
BEGIN
  FOR ph IN SELECT id FROM pharmacies WHERE is_approved = true LOOP
    FOR med IN SELECT id, category, dosage_form FROM medicines LOOP
      -- 75% chance a pharmacy has a given medicine
      IF random() > 0.25 THEN
        stock_val := (random() * 200 + 10)::INTEGER;
        sales_val := round((random() * 8 + 1)::NUMERIC, 1);
        price_val := round((random() * 200 + 15)::NUMERIC, 2);
        days_ago := (random() * 20)::INTEGER;
        update_time := NOW() - (days_ago || ' days')::INTERVAL;

        INSERT INTO inventory (pharmacy_id, medicine_id, initial_stock, current_stock, avg_daily_sales, price, last_manual_update, manually_marked_out)
        VALUES (ph.id, med.id, stock_val, stock_val, sales_val, price_val, update_time, false)
        ON CONFLICT (pharmacy_id, medicine_id) DO NOTHING;
      END IF;
    END LOOP;
  END LOOP;
END $$;

-- ============================================================
-- RATINGS — Add some ratings to pharmacies
-- ============================================================
DO $$
DECLARE
  admin_id UUID;
  ph RECORD;
BEGIN
  SELECT id INTO admin_id FROM users WHERE email = 'admin@medtrack.com';
  FOR ph IN SELECT id FROM pharmacies LOOP
    INSERT INTO ratings (user_id, pharmacy_id, score, review)
    VALUES (admin_id, ph.id, (random()*2+3)::INTEGER, 'Good service and well-stocked pharmacy.')
    ON CONFLICT (user_id, pharmacy_id) DO NOTHING;
  END LOOP;
END $$;

-- Update pharmacy ratings from ratings table
UPDATE pharmacies p SET
  rating = (SELECT COALESCE(AVG(score), 0) FROM ratings r WHERE r.pharmacy_id = p.id),
  total_ratings = (SELECT COUNT(*) FROM ratings r WHERE r.pharmacy_id = p.id);
