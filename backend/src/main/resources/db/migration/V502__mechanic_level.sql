-- =====================================================================
-- V502  Mechanic level (M5: AC-80)
-- LEAD = Lead / Senior, MECHANIC = Mechanic, JUNIOR = Junior / Apprentice
-- =====================================================================

ALTER TABLE mechanic
    ADD COLUMN mechanic_level VARCHAR(10) NOT NULL DEFAULT 'MECHANIC'
        CHECK (mechanic_level IN ('LEAD', 'MECHANIC', 'JUNIOR'));

UPDATE mechanic SET specialization = 'Auto Electrician' WHERE specialization = 'Electrical';
