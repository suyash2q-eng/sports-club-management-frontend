-- Demo catalogue data for the Matchday Sports Club API (MySQL).
-- Safe to re-run: each row is inserted only if its natural key is absent.
-- This adds catalogue records only; it does not add members, payments, or registrations.

START TRANSACTION;

INSERT INTO sport (sport_name, sport_type, fees, duration, description, category)
SELECT 'Football', 'Team', 120.00, 90, 'Five-a-side and eleven-a-side matchday squads.', 'Outdoor'
WHERE NOT EXISTS (SELECT 1 FROM sport WHERE sport_name = 'Football');
INSERT INTO sport (sport_name, sport_type, fees, duration, description, category)
SELECT 'Basketball', 'Team', 80.00, 60, 'Full-court scrimmages and shooting labs.', 'Outdoor'
WHERE NOT EXISTS (SELECT 1 FROM sport WHERE sport_name = 'Basketball');
INSERT INTO sport (sport_name, sport_type, fees, duration, description, category)
SELECT 'Tennis', 'Racquet', 60.00, 60, 'Singles and doubles court sessions.', 'Racquet'
WHERE NOT EXISTS (SELECT 1 FROM sport WHERE sport_name = 'Tennis');
INSERT INTO sport (sport_name, sport_type, fees, duration, description, category)
SELECT 'Swimming', 'Individual', 50.00, 45, 'Lane coaching across all four strokes.', 'Aquatics'
WHERE NOT EXISTS (SELECT 1 FROM sport WHERE sport_name = 'Swimming');
INSERT INTO sport (sport_name, sport_type, fees, duration, description, category)
SELECT 'Athletics', 'Individual', 40.00, 60, 'Sprint blocks, endurance, and field events.', 'Track'
WHERE NOT EXISTS (SELECT 1 FROM sport WHERE sport_name = 'Athletics');
INSERT INTO sport (sport_name, sport_type, fees, duration, description, category)
SELECT 'Archery', 'Precision', 70.00, 60, 'Recurve and compound target practice.', 'Precision'
WHERE NOT EXISTS (SELECT 1 FROM sport WHERE sport_name = 'Archery');
INSERT INTO sport (sport_name, sport_type, fees, duration, description, category)
SELECT 'Volleyball', 'Team', 75.00, 60, 'Indoor sixes, serve receive, and net play.', 'Indoor'
WHERE NOT EXISTS (SELECT 1 FROM sport WHERE sport_name = 'Volleyball');
INSERT INTO sport (sport_name, sport_type, fees, duration, description, category)
SELECT 'Cycling', 'Endurance', 45.00, 90, 'Track intervals and endurance rides.', 'Outdoor'
WHERE NOT EXISTS (SELECT 1 FROM sport WHERE sport_name = 'Cycling');
INSERT INTO sport (sport_name, sport_type, fees, duration, description, category)
SELECT 'Table Tennis', 'Racquet', 40.00, 45, 'Reflex drills and league-style matches.', 'Indoor'
WHERE NOT EXISTS (SELECT 1 FROM sport WHERE sport_name = 'Table Tennis');
INSERT INTO sport (sport_name, sport_type, fees, duration, description, category)
SELECT 'Squash', 'Racquet', 55.00, 45, 'Court movement and five-game rallies.', 'Indoor'
WHERE NOT EXISTS (SELECT 1 FROM sport WHERE sport_name = 'Squash');
INSERT INTO sport (sport_name, sport_type, fees, duration, description, category)
SELECT 'Badminton', 'Racquet', 45.00, 45, 'Fast feet, smashes, and doubles rotation.', 'Indoor'
WHERE NOT EXISTS (SELECT 1 FROM sport WHERE sport_name = 'Badminton');
INSERT INTO sport (sport_name, sport_type, fees, duration, description, category)
SELECT 'Cricket', 'Team', 100.00, 120, 'Nets, fielding circuits, and match simulation.', 'Outdoor'
WHERE NOT EXISTS (SELECT 1 FROM sport WHERE sport_name = 'Cricket');

INSERT INTO coach (name, age, gender, phone, sport_id, experience)
SELECT 'Kabir Khanna', 48, 'Male', '9000000001', s.sport_id, 22 FROM sport s
WHERE s.sport_name = 'Football' AND NOT EXISTS (SELECT 1 FROM coach WHERE phone = '9000000001');
INSERT INTO coach (name, age, gender, phone, sport_id, experience)
SELECT 'Riya Mehta', 39, 'Female', '9000000002', s.sport_id, 16 FROM sport s
WHERE s.sport_name = 'Archery' AND NOT EXISTS (SELECT 1 FROM coach WHERE phone = '9000000002');
INSERT INTO coach (name, age, gender, phone, sport_id, experience)
SELECT 'Neha Rao', 36, 'Female', '9000000003', s.sport_id, 14 FROM sport s
WHERE s.sport_name = 'Volleyball' AND NOT EXISTS (SELECT 1 FROM coach WHERE phone = '9000000003');
INSERT INTO coach (name, age, gender, phone, sport_id, experience)
SELECT 'Arjun Menon', 41, 'Male', '9000000004', s.sport_id, 18 FROM sport s
WHERE s.sport_name = 'Athletics' AND NOT EXISTS (SELECT 1 FROM coach WHERE phone = '9000000004');
INSERT INTO coach (name, age, gender, phone, sport_id, experience)
SELECT 'Aditya Patil', 34, 'Male', '9000000005', s.sport_id, 11 FROM sport s
WHERE s.sport_name = 'Cycling' AND NOT EXISTS (SELECT 1 FROM coach WHERE phone = '9000000005');
INSERT INTO coach (name, age, gender, phone, sport_id, experience)
SELECT 'Ananya Shah', 31, 'Female', '9000000006', s.sport_id, 9 FROM sport s
WHERE s.sport_name = 'Table Tennis' AND NOT EXISTS (SELECT 1 FROM coach WHERE phone = '9000000006');
INSERT INTO coach (name, age, gender, phone, sport_id, experience)
SELECT 'Devika Nair', 37, 'Female', '9000000007', s.sport_id, 13 FROM sport s
WHERE s.sport_name = 'Squash' AND NOT EXISTS (SELECT 1 FROM coach WHERE phone = '9000000007');
INSERT INTO coach (name, age, gender, phone, sport_id, experience)
SELECT 'Meera Nair', 33, 'Female', '9000000008', s.sport_id, 10 FROM sport s
WHERE s.sport_name = 'Basketball' AND NOT EXISTS (SELECT 1 FROM coach WHERE phone = '9000000008');
INSERT INTO coach (name, age, gender, phone, sport_id, experience)
SELECT 'Arjun Desai', 45, 'Male', '9000000009', s.sport_id, 20 FROM sport s
WHERE s.sport_name = 'Tennis' AND NOT EXISTS (SELECT 1 FROM coach WHERE phone = '9000000009');
INSERT INTO coach (name, age, gender, phone, sport_id, experience)
SELECT 'Kabir Shah', 38, 'Male', '9000000010', s.sport_id, 15 FROM sport s
WHERE s.sport_name = 'Swimming' AND NOT EXISTS (SELECT 1 FROM coach WHERE phone = '9000000010');
INSERT INTO coach (name, age, gender, phone, sport_id, experience)
SELECT 'Naina Kapoor', 29, 'Female', '9000000011', s.sport_id, 8 FROM sport s
WHERE s.sport_name = 'Badminton' AND NOT EXISTS (SELECT 1 FROM coach WHERE phone = '9000000011');
INSERT INTO coach (name, age, gender, phone, sport_id, experience)
SELECT 'Sameer Ali', 43, 'Male', '9000000012', s.sport_id, 19 FROM sport s
WHERE s.sport_name = 'Cricket' AND NOT EXISTS (SELECT 1 FROM coach WHERE phone = '9000000012');

INSERT INTO facility (facility_name, location, capacity, sport_id, opening_time, closing_time)
SELECT 'North Pitch', 'North Grounds', 22, s.sport_id, '05:30:00', '23:00:00' FROM sport s
WHERE s.sport_name = 'Football' AND NOT EXISTS (SELECT 1 FROM facility WHERE facility_name = 'North Pitch' AND sport_id = s.sport_id);
INSERT INTO facility (facility_name, location, capacity, sport_id, opening_time, closing_time)
SELECT 'Hoop Arena', 'East Wing', 20, s.sport_id, '06:00:00', '22:30:00' FROM sport s
WHERE s.sport_name = 'Basketball' AND NOT EXISTS (SELECT 1 FROM facility WHERE facility_name = 'Hoop Arena' AND sport_id = s.sport_id);
INSERT INTO facility (facility_name, location, capacity, sport_id, opening_time, closing_time)
SELECT 'Centre Court', 'Racquet Centre', 8, s.sport_id, '06:00:00', '22:00:00' FROM sport s
WHERE s.sport_name = 'Tennis' AND NOT EXISTS (SELECT 1 FROM facility WHERE facility_name = 'Centre Court' AND sport_id = s.sport_id);
INSERT INTO facility (facility_name, location, capacity, sport_id, opening_time, closing_time)
SELECT 'Olympic Pool', 'Aquatics Centre', 40, s.sport_id, '05:30:00', '22:00:00' FROM sport s
WHERE s.sport_name = 'Swimming' AND NOT EXISTS (SELECT 1 FROM facility WHERE facility_name = 'Olympic Pool' AND sport_id = s.sport_id);
INSERT INTO facility (facility_name, location, capacity, sport_id, opening_time, closing_time)
SELECT 'Blue Track', 'North Grounds', 60, s.sport_id, '05:00:00', '22:00:00' FROM sport s
WHERE s.sport_name = 'Athletics' AND NOT EXISTS (SELECT 1 FROM facility WHERE facility_name = 'Blue Track' AND sport_id = s.sport_id);
INSERT INTO facility (facility_name, location, capacity, sport_id, opening_time, closing_time)
SELECT 'Archery Range', 'West Lawn', 16, s.sport_id, '06:30:00', '19:00:00' FROM sport s
WHERE s.sport_name = 'Archery' AND NOT EXISTS (SELECT 1 FROM facility WHERE facility_name = 'Archery Range' AND sport_id = s.sport_id);
INSERT INTO facility (facility_name, location, capacity, sport_id, opening_time, closing_time)
SELECT 'Net Hall', 'Indoor Arena', 24, s.sport_id, '06:00:00', '23:00:00' FROM sport s
WHERE s.sport_name = 'Volleyball' AND NOT EXISTS (SELECT 1 FROM facility WHERE facility_name = 'Net Hall' AND sport_id = s.sport_id);
INSERT INTO facility (facility_name, location, capacity, sport_id, opening_time, closing_time)
SELECT 'Criterium Loop', 'South Circuit', 50, s.sport_id, '05:00:00', '21:00:00' FROM sport s
WHERE s.sport_name = 'Cycling' AND NOT EXISTS (SELECT 1 FROM facility WHERE facility_name = 'Criterium Loop' AND sport_id = s.sport_id);
INSERT INTO facility (facility_name, location, capacity, sport_id, opening_time, closing_time)
SELECT 'TT Hall', 'Indoor Arena', 18, s.sport_id, '07:00:00', '22:30:00' FROM sport s
WHERE s.sport_name = 'Table Tennis' AND NOT EXISTS (SELECT 1 FROM facility WHERE facility_name = 'TT Hall' AND sport_id = s.sport_id);
INSERT INTO facility (facility_name, location, capacity, sport_id, opening_time, closing_time)
SELECT 'Squash Court 1', 'Racquet Centre', 6, s.sport_id, '06:00:00', '22:00:00' FROM sport s
WHERE s.sport_name = 'Squash' AND NOT EXISTS (SELECT 1 FROM facility WHERE facility_name = 'Squash Court 1' AND sport_id = s.sport_id);
INSERT INTO facility (facility_name, location, capacity, sport_id, opening_time, closing_time)
SELECT 'Badminton Hall', 'Indoor Arena', 24, s.sport_id, '06:00:00', '23:00:00' FROM sport s
WHERE s.sport_name = 'Badminton' AND NOT EXISTS (SELECT 1 FROM facility WHERE facility_name = 'Badminton Hall' AND sport_id = s.sport_id);
INSERT INTO facility (facility_name, location, capacity, sport_id, opening_time, closing_time)
SELECT 'Cricket Nets', 'South Grounds', 30, s.sport_id, '06:00:00', '20:00:00' FROM sport s
WHERE s.sport_name = 'Cricket' AND NOT EXISTS (SELECT 1 FROM facility WHERE facility_name = 'Cricket Nets' AND sport_id = s.sport_id);

INSERT INTO equipment (equipment_name, sport_id, quantity, price, equipment_condition, purchase_date)
SELECT 'Match Balls', s.sport_id, 28, 1800.00, 'Good', DATE_SUB(CURDATE(), INTERVAL 180 DAY) FROM sport s
WHERE s.sport_name = 'Football' AND NOT EXISTS (SELECT 1 FROM equipment WHERE equipment_name = 'Match Balls' AND sport_id = s.sport_id);
INSERT INTO equipment (equipment_name, sport_id, quantity, price, equipment_condition, purchase_date)
SELECT 'Training Bibs', s.sport_id, 60, 450.00, 'Good', DATE_SUB(CURDATE(), INTERVAL 120 DAY) FROM sport s
WHERE s.sport_name = 'Football' AND NOT EXISTS (SELECT 1 FROM equipment WHERE equipment_name = 'Training Bibs' AND sport_id = s.sport_id);
INSERT INTO equipment (equipment_name, sport_id, quantity, price, equipment_condition, purchase_date)
SELECT 'Composite Bats', s.sport_id, 14, 6400.00, 'Excellent', DATE_SUB(CURDATE(), INTERVAL 90 DAY) FROM sport s
WHERE s.sport_name = 'Cricket' AND NOT EXISTS (SELECT 1 FROM equipment WHERE equipment_name = 'Composite Bats' AND sport_id = s.sport_id);
INSERT INTO equipment (equipment_name, sport_id, quantity, price, equipment_condition, purchase_date)
SELECT 'Recurve Bows', s.sport_id, 10, 12500.00, 'Good', DATE_SUB(CURDATE(), INTERVAL 240 DAY) FROM sport s
WHERE s.sport_name = 'Archery' AND NOT EXISTS (SELECT 1 FROM equipment WHERE equipment_name = 'Recurve Bows' AND sport_id = s.sport_id);
INSERT INTO equipment (equipment_name, sport_id, quantity, price, equipment_condition, purchase_date)
SELECT 'Tennis Racquets', s.sport_id, 22, 5200.00, 'Good', DATE_SUB(CURDATE(), INTERVAL 150 DAY) FROM sport s
WHERE s.sport_name = 'Tennis' AND NOT EXISTS (SELECT 1 FROM equipment WHERE equipment_name = 'Tennis Racquets' AND sport_id = s.sport_id);
INSERT INTO equipment (equipment_name, sport_id, quantity, price, equipment_condition, purchase_date)
SELECT 'Squash Racquets', s.sport_id, 16, 3800.00, 'Fair', DATE_SUB(CURDATE(), INTERVAL 210 DAY) FROM sport s
WHERE s.sport_name = 'Squash' AND NOT EXISTS (SELECT 1 FROM equipment WHERE equipment_name = 'Squash Racquets' AND sport_id = s.sport_id);
INSERT INTO equipment (equipment_name, sport_id, quantity, price, equipment_condition, purchase_date)
SELECT 'Table Tennis Bats', s.sport_id, 24, 2200.00, 'Good', DATE_SUB(CURDATE(), INTERVAL 60 DAY) FROM sport s
WHERE s.sport_name = 'Table Tennis' AND NOT EXISTS (SELECT 1 FROM equipment WHERE equipment_name = 'Table Tennis Bats' AND sport_id = s.sport_id);
INSERT INTO equipment (equipment_name, sport_id, quantity, price, equipment_condition, purchase_date)
SELECT 'Volleyballs', s.sport_id, 18, 2100.00, 'Good', DATE_SUB(CURDATE(), INTERVAL 100 DAY) FROM sport s
WHERE s.sport_name = 'Volleyball' AND NOT EXISTS (SELECT 1 FROM equipment WHERE equipment_name = 'Volleyballs' AND sport_id = s.sport_id);
INSERT INTO equipment (equipment_name, sport_id, quantity, price, equipment_condition, purchase_date)
SELECT 'Kickboards', s.sport_id, 32, 650.00, 'Fair', DATE_SUB(CURDATE(), INTERVAL 300 DAY) FROM sport s
WHERE s.sport_name = 'Swimming' AND NOT EXISTS (SELECT 1 FROM equipment WHERE equipment_name = 'Kickboards' AND sport_id = s.sport_id);
INSERT INTO equipment (equipment_name, sport_id, quantity, price, equipment_condition, purchase_date)
SELECT 'Timing Gates', s.sport_id, 6, 18500.00, 'Excellent', DATE_SUB(CURDATE(), INTERVAL 45 DAY) FROM sport s
WHERE s.sport_name = 'Athletics' AND NOT EXISTS (SELECT 1 FROM equipment WHERE equipment_name = 'Timing Gates' AND sport_id = s.sport_id);

SET @monday = DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY);

INSERT INTO tournament (tournament_name, sport_id, venue, start_date, end_date, entry_fee)
SELECT 'Monsoon Cup', s.sport_id, 'North Pitch', DATE_ADD(@monday, INTERVAL 12 DAY), DATE_ADD(@monday, INTERVAL 14 DAY), 15.00 FROM sport s
WHERE s.sport_name = 'Football' AND NOT EXISTS (SELECT 1 FROM tournament WHERE tournament_name = 'Monsoon Cup' AND sport_id = s.sport_id);
INSERT INTO tournament (tournament_name, sport_id, venue, start_date, end_date, entry_fee)
SELECT 'Baseline Open', s.sport_id, 'Centre Court', DATE_ADD(@monday, INTERVAL 25 DAY), DATE_ADD(@monday, INTERVAL 27 DAY), 12.00 FROM sport s
WHERE s.sport_name = 'Tennis' AND NOT EXISTS (SELECT 1 FROM tournament WHERE tournament_name = 'Baseline Open' AND sport_id = s.sport_id);
INSERT INTO tournament (tournament_name, sport_id, venue, start_date, end_date, entry_fee)
SELECT 'Hoop Fest 3x3', s.sport_id, 'Hoop Arena', DATE_ADD(@monday, INTERVAL 7 DAY), DATE_ADD(@monday, INTERVAL 8 DAY), 10.00 FROM sport s
WHERE s.sport_name = 'Basketball' AND NOT EXISTS (SELECT 1 FROM tournament WHERE tournament_name = 'Hoop Fest 3x3' AND sport_id = s.sport_id);
INSERT INTO tournament (tournament_name, sport_id, venue, start_date, end_date, entry_fee)
SELECT 'Aqua Sprint Meet', s.sport_id, 'Olympic Pool', DATE_SUB(@monday, INTERVAL 20 DAY), DATE_SUB(@monday, INTERVAL 19 DAY), 8.00 FROM sport s
WHERE s.sport_name = 'Swimming' AND NOT EXISTS (SELECT 1 FROM tournament WHERE tournament_name = 'Aqua Sprint Meet' AND sport_id = s.sport_id);

COMMIT;

-- Verify imported catalogue totals.
SELECT 'sports' AS record_type, COUNT(*) AS total FROM sport
UNION ALL SELECT 'coaches', COUNT(*) FROM coach
UNION ALL SELECT 'facilities', COUNT(*) FROM facility
UNION ALL SELECT 'equipment', COUNT(*) FROM equipment
UNION ALL SELECT 'tournaments', COUNT(*) FROM tournament;
