-- Demo catalogue data for the Matchday Sports Club API (MySQL).
-- Safe to re-run: each row is inserted only if its natural key is absent.
-- Adds catalog records, demo members, and the sessions/enrollments needed to link
-- some members to sports. Does not add payments or tournament registrations.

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

-- Fictional demo members copied from frontend/src/mocks/seed.ts.
-- Member records keep their full fields for staff/admin views; the public API
-- must expose only the approved name and enrolled-sport summary.
INSERT INTO member (name, age, gender, phone, email, address)
SELECT 'Aarav Mehta', 27, 'Male', '9876500001', 'member@matchday.club', '14 Marine Drive, Mumbai'
WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'member@matchday.club' OR phone = '9876500001');
INSERT INTO member (name, age, gender, phone, email, address)
SELECT 'Diya Sharma', 24, 'Female', '9876500002', 'diya.sharma@example.com', '22 Bandra West, Mumbai'
WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'diya.sharma@example.com' OR phone = '9876500002');
INSERT INTO member (name, age, gender, phone, email, address)
SELECT 'Kabir Singh', 31, 'Male', '9876500003', 'kabir.singh@example.com', '8 Andheri East, Mumbai'
WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'kabir.singh@example.com' OR phone = '9876500003');
INSERT INTO member (name, age, gender, phone, email, address)
SELECT 'Ananya Rao', 22, 'Female', '9876500004', 'ananya.rao@example.com', '17 Powai, Mumbai'
WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'ananya.rao@example.com' OR phone = '9876500004');
INSERT INTO member (name, age, gender, phone, email, address)
SELECT 'Rohan Gupta', 29, 'Male', '9876500005', 'rohan.gupta@example.com', '5 Dadar West, Mumbai'
WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'rohan.gupta@example.com' OR phone = '9876500005');
INSERT INTO member (name, age, gender, phone, email, address)
SELECT 'Ishaan Verma', 19, 'Male', '9876500006', 'ishaan.verma@example.com', '31 Juhu, Mumbai'
WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'ishaan.verma@example.com' OR phone = '9876500006');
INSERT INTO member (name, age, gender, phone, email, address)
SELECT 'Meera Joshi', 26, 'Female', '9876500007', 'meera.joshi@example.com', '9 Lower Parel, Mumbai'
WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'meera.joshi@example.com' OR phone = '9876500007');
INSERT INTO member (name, age, gender, phone, email, address)
SELECT 'Aditya Nair', 35, 'Male', '9876500008', 'aditya.nair@example.com', '12 Colaba, Mumbai'
WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'aditya.nair@example.com' OR phone = '9876500008');
INSERT INTO member (name, age, gender, phone, email, address)
SELECT 'Saanvi Patel', 21, 'Female', '9876500009', 'saanvi.patel@example.com', '27 Worli, Mumbai'
WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'saanvi.patel@example.com' OR phone = '9876500009');
INSERT INTO member (name, age, gender, phone, email, address)
SELECT 'Vivaan Shah', 17, 'Male', '9876500010', 'vivaan.shah@example.com', '3 Santacruz, Mumbai'
WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'vivaan.shah@example.com' OR phone = '9876500010');
INSERT INTO member (name, age, gender, phone, email, address)
SELECT 'Zara Khan', 28, 'Female', '9876500011', 'zara.khan@example.com', '19 Malad West, Mumbai'
WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'zara.khan@example.com' OR phone = '9876500011');
INSERT INTO member (name, age, gender, phone, email, address)
SELECT 'Reyansh Bose', 33, 'Male', '9876500012', 'reyansh.bose@example.com', '6 Chembur, Mumbai'
WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'reyansh.bose@example.com' OR phone = '9876500012');
INSERT INTO member (name, age, gender, phone, email, address)
SELECT 'Aisha Menon', 24, 'Female', '9876500013', 'aisha.menon@example.com', '11 Khar, Mumbai'
WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'aisha.menon@example.com' OR phone = '9876500013');
INSERT INTO member (name, age, gender, phone, email, address)
SELECT 'Dev Malhotra', 30, 'Male', '9876500014', 'dev.malhotra@example.com', '25 Thane West, Mumbai'
WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'dev.malhotra@example.com' OR phone = '9876500014');
INSERT INTO member (name, age, gender, phone, email, address)
SELECT 'Kiara Desai', 20, 'Female', '9876500015', 'kiara.desai@example.com', '2 Vile Parle, Mumbai'
WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'kiara.desai@example.com' OR phone = '9876500015');
INSERT INTO member (name, age, gender, phone, email, address)
SELECT 'Arnav Kulkarni', 27, 'Male', '9876500016', 'arnav.kulkarni@example.com', '18 Goregaon, Mumbai'
WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'arnav.kulkarni@example.com' OR phone = '9876500016');
INSERT INTO member (name, age, gender, phone, email, address)
SELECT 'Nisha Iyer', 38, 'Female', '9876500017', 'nisha.iyer@example.com', '4 Matunga, Mumbai'
WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'nisha.iyer@example.com' OR phone = '9876500017');
INSERT INTO member (name, age, gender, phone, email, address)
SELECT 'Arjun Reddy', 25, 'Male', '9876500018', 'arjun.reddy@example.com', '29 BKC, Mumbai'
WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'arjun.reddy@example.com' OR phone = '9876500018');

-- Insert the ten training sessions referenced by the mock enrollment data.
-- The dates follow the current week, matching the mock seed's Monday-based dates.
INSERT INTO training_session (sport_id, coach_id, facility_id, session_date, session_time, duration)
SELECT s.sport_id, c.coach_id, f.facility_id, DATE_ADD(@monday, INTERVAL 0 DAY), '06:00:00', 90
FROM sport s JOIN coach c ON c.phone = '9000000001'
JOIN facility f ON f.facility_name = 'North Pitch' AND f.sport_id = s.sport_id
WHERE s.sport_name = 'Football'
AND NOT EXISTS (SELECT 1 FROM training_session x WHERE x.sport_id = s.sport_id AND x.coach_id = c.coach_id AND x.facility_id = f.facility_id AND x.session_date = DATE_ADD(@monday, INTERVAL 0 DAY) AND x.session_time = '06:00:00' AND x.duration = 90);
INSERT INTO training_session (sport_id, coach_id, facility_id, session_date, session_time, duration)
SELECT s.sport_id, c.coach_id, f.facility_id, DATE_ADD(@monday, INTERVAL 0 DAY), '07:30:00', 45
FROM sport s JOIN coach c ON c.phone = '9000000010'
JOIN facility f ON f.facility_name = 'Olympic Pool' AND f.sport_id = s.sport_id
WHERE s.sport_name = 'Swimming'
AND NOT EXISTS (SELECT 1 FROM training_session x WHERE x.sport_id = s.sport_id AND x.coach_id = c.coach_id AND x.facility_id = f.facility_id AND x.session_date = DATE_ADD(@monday, INTERVAL 0 DAY) AND x.session_time = '07:30:00' AND x.duration = 45);
INSERT INTO training_session (sport_id, coach_id, facility_id, session_date, session_time, duration)
SELECT s.sport_id, c.coach_id, f.facility_id, DATE_ADD(@monday, INTERVAL 1 DAY), '06:30:00', 60
FROM sport s JOIN coach c ON c.phone = '9000000004'
JOIN facility f ON f.facility_name = 'Blue Track' AND f.sport_id = s.sport_id
WHERE s.sport_name = 'Athletics'
AND NOT EXISTS (SELECT 1 FROM training_session x WHERE x.sport_id = s.sport_id AND x.coach_id = c.coach_id AND x.facility_id = f.facility_id AND x.session_date = DATE_ADD(@monday, INTERVAL 1 DAY) AND x.session_time = '06:30:00' AND x.duration = 60);
INSERT INTO training_session (sport_id, coach_id, facility_id, session_date, session_time, duration)
SELECT s.sport_id, c.coach_id, f.facility_id, DATE_ADD(@monday, INTERVAL 1 DAY), '08:00:00', 60
FROM sport s JOIN coach c ON c.phone = '9000000009'
JOIN facility f ON f.facility_name = 'Centre Court' AND f.sport_id = s.sport_id
WHERE s.sport_name = 'Tennis'
AND NOT EXISTS (SELECT 1 FROM training_session x WHERE x.sport_id = s.sport_id AND x.coach_id = c.coach_id AND x.facility_id = f.facility_id AND x.session_date = DATE_ADD(@monday, INTERVAL 1 DAY) AND x.session_time = '08:00:00' AND x.duration = 60);
INSERT INTO training_session (sport_id, coach_id, facility_id, session_date, session_time, duration)
SELECT s.sport_id, c.coach_id, f.facility_id, DATE_ADD(@monday, INTERVAL 2 DAY), '06:00:00', 90
FROM sport s JOIN coach c ON c.phone = '9000000005'
JOIN facility f ON f.facility_name = 'Criterium Loop' AND f.sport_id = s.sport_id
WHERE s.sport_name = 'Cycling'
AND NOT EXISTS (SELECT 1 FROM training_session x WHERE x.sport_id = s.sport_id AND x.coach_id = c.coach_id AND x.facility_id = f.facility_id AND x.session_date = DATE_ADD(@monday, INTERVAL 2 DAY) AND x.session_time = '06:00:00' AND x.duration = 90);
INSERT INTO training_session (sport_id, coach_id, facility_id, session_date, session_time, duration)
SELECT s.sport_id, c.coach_id, f.facility_id, DATE_ADD(@monday, INTERVAL 3 DAY), '06:30:00', 45
FROM sport s JOIN coach c ON c.phone = '9000000011'
JOIN facility f ON f.facility_name = 'Badminton Hall' AND f.sport_id = s.sport_id
WHERE s.sport_name = 'Badminton'
AND NOT EXISTS (SELECT 1 FROM training_session x WHERE x.sport_id = s.sport_id AND x.coach_id = c.coach_id AND x.facility_id = f.facility_id AND x.session_date = DATE_ADD(@monday, INTERVAL 3 DAY) AND x.session_time = '06:30:00' AND x.duration = 45);
INSERT INTO training_session (sport_id, coach_id, facility_id, session_date, session_time, duration)
SELECT s.sport_id, c.coach_id, f.facility_id, DATE_ADD(@monday, INTERVAL 3 DAY), '17:00:00', 120
FROM sport s JOIN coach c ON c.phone = '9000000012'
JOIN facility f ON f.facility_name = 'Cricket Nets' AND f.sport_id = s.sport_id
WHERE s.sport_name = 'Cricket'
AND NOT EXISTS (SELECT 1 FROM training_session x WHERE x.sport_id = s.sport_id AND x.coach_id = c.coach_id AND x.facility_id = f.facility_id AND x.session_date = DATE_ADD(@monday, INTERVAL 3 DAY) AND x.session_time = '17:00:00' AND x.duration = 120);
INSERT INTO training_session (sport_id, coach_id, facility_id, session_date, session_time, duration)
SELECT s.sport_id, c.coach_id, f.facility_id, DATE_ADD(@monday, INTERVAL 5 DAY), '09:30:00', 60
FROM sport s JOIN coach c ON c.phone = '9000000002'
JOIN facility f ON f.facility_name = 'Archery Range' AND f.sport_id = s.sport_id
WHERE s.sport_name = 'Archery'
AND NOT EXISTS (SELECT 1 FROM training_session x WHERE x.sport_id = s.sport_id AND x.coach_id = c.coach_id AND x.facility_id = f.facility_id AND x.session_date = DATE_ADD(@monday, INTERVAL 5 DAY) AND x.session_time = '09:30:00' AND x.duration = 60);
INSERT INTO training_session (sport_id, coach_id, facility_id, session_date, session_time, duration)
SELECT s.sport_id, c.coach_id, f.facility_id, DATE_ADD(@monday, INTERVAL 6 DAY), '10:30:00', 45
FROM sport s JOIN coach c ON c.phone = '9000000010'
JOIN facility f ON f.facility_name = 'Olympic Pool' AND f.sport_id = s.sport_id
WHERE s.sport_name = 'Swimming'
AND NOT EXISTS (SELECT 1 FROM training_session x WHERE x.sport_id = s.sport_id AND x.coach_id = c.coach_id AND x.facility_id = f.facility_id AND x.session_date = DATE_ADD(@monday, INTERVAL 6 DAY) AND x.session_time = '10:30:00' AND x.duration = 45);
INSERT INTO training_session (sport_id, coach_id, facility_id, session_date, session_time, duration)
SELECT s.sport_id, c.coach_id, f.facility_id, DATE_ADD(@monday, INTERVAL 7 DAY), '17:30:00', 60
FROM sport s JOIN coach c ON c.phone = '9000000003'
JOIN facility f ON f.facility_name = 'Net Hall' AND f.sport_id = s.sport_id
WHERE s.sport_name = 'Volleyball'
AND NOT EXISTS (SELECT 1 FROM training_session x WHERE x.sport_id = s.sport_id AND x.coach_id = c.coach_id AND x.facility_id = f.facility_id AND x.session_date = DATE_ADD(@monday, INTERVAL 7 DAY) AND x.session_time = '17:30:00' AND x.duration = 60);

-- Attach each seeded enrollment by stable member email and session natural key.
INSERT INTO session_enrollment (member_id, session_id, enrollment_date, status, fee, payment_status)
SELECT m.member_id, ts.session_id, DATE_ADD(@monday, INTERVAL -3 DAY), 'confirmed', 120.00, 'paid'
FROM member m JOIN sport s ON s.sport_name = 'Football'
JOIN coach c ON c.phone = '9000000001'
JOIN facility f ON f.facility_name = 'North Pitch' AND f.sport_id = s.sport_id
JOIN training_session ts ON ts.sport_id = s.sport_id AND ts.coach_id = c.coach_id AND ts.facility_id = f.facility_id AND ts.session_date = DATE_ADD(@monday, INTERVAL 0 DAY) AND ts.session_time = '06:00:00' AND ts.duration = 90
WHERE m.email = 'member@matchday.club' AND m.phone = '9876500001' AND NOT EXISTS (SELECT 1 FROM session_enrollment e WHERE e.member_id = m.member_id AND e.session_id = ts.session_id);
INSERT INTO session_enrollment (member_id, session_id, enrollment_date, status, fee, payment_status)
SELECT m.member_id, ts.session_id, DATE_ADD(@monday, INTERVAL -2 DAY), 'confirmed', 50.00, 'paid'
FROM member m JOIN sport s ON s.sport_name = 'Swimming'
JOIN coach c ON c.phone = '9000000010'
JOIN facility f ON f.facility_name = 'Olympic Pool' AND f.sport_id = s.sport_id
JOIN training_session ts ON ts.sport_id = s.sport_id AND ts.coach_id = c.coach_id AND ts.facility_id = f.facility_id AND ts.session_date = DATE_ADD(@monday, INTERVAL 0 DAY) AND ts.session_time = '07:30:00' AND ts.duration = 45
WHERE m.email = 'diya.sharma@example.com' AND m.phone = '9876500002' AND NOT EXISTS (SELECT 1 FROM session_enrollment e WHERE e.member_id = m.member_id AND e.session_id = ts.session_id);
INSERT INTO session_enrollment (member_id, session_id, enrollment_date, status, fee, payment_status)
SELECT m.member_id, ts.session_id, DATE_ADD(@monday, INTERVAL -1 DAY), 'confirmed', 40.00, 'paid'
FROM member m JOIN sport s ON s.sport_name = 'Athletics'
JOIN coach c ON c.phone = '9000000004'
JOIN facility f ON f.facility_name = 'Blue Track' AND f.sport_id = s.sport_id
JOIN training_session ts ON ts.sport_id = s.sport_id AND ts.coach_id = c.coach_id AND ts.facility_id = f.facility_id AND ts.session_date = DATE_ADD(@monday, INTERVAL 1 DAY) AND ts.session_time = '06:30:00' AND ts.duration = 60
WHERE m.email = 'kabir.singh@example.com' AND m.phone = '9876500003' AND NOT EXISTS (SELECT 1 FROM session_enrollment e WHERE e.member_id = m.member_id AND e.session_id = ts.session_id);
INSERT INTO session_enrollment (member_id, session_id, enrollment_date, status, fee, payment_status)
SELECT m.member_id, ts.session_id, DATE_ADD(@monday, INTERVAL 0 DAY), 'reserved', 60.00, 'pending'
FROM member m JOIN sport s ON s.sport_name = 'Tennis'
JOIN coach c ON c.phone = '9000000009'
JOIN facility f ON f.facility_name = 'Centre Court' AND f.sport_id = s.sport_id
JOIN training_session ts ON ts.sport_id = s.sport_id AND ts.coach_id = c.coach_id AND ts.facility_id = f.facility_id AND ts.session_date = DATE_ADD(@monday, INTERVAL 1 DAY) AND ts.session_time = '08:00:00' AND ts.duration = 60
WHERE m.email = 'ananya.rao@example.com' AND m.phone = '9876500004' AND NOT EXISTS (SELECT 1 FROM session_enrollment e WHERE e.member_id = m.member_id AND e.session_id = ts.session_id);
INSERT INTO session_enrollment (member_id, session_id, enrollment_date, status, fee, payment_status)
SELECT m.member_id, ts.session_id, DATE_ADD(@monday, INTERVAL 1 DAY), 'confirmed', 45.00, 'paid'
FROM member m JOIN sport s ON s.sport_name = 'Cycling'
JOIN coach c ON c.phone = '9000000005'
JOIN facility f ON f.facility_name = 'Criterium Loop' AND f.sport_id = s.sport_id
JOIN training_session ts ON ts.sport_id = s.sport_id AND ts.coach_id = c.coach_id AND ts.facility_id = f.facility_id AND ts.session_date = DATE_ADD(@monday, INTERVAL 2 DAY) AND ts.session_time = '06:00:00' AND ts.duration = 90
WHERE m.email = 'rohan.gupta@example.com' AND m.phone = '9876500005' AND NOT EXISTS (SELECT 1 FROM session_enrollment e WHERE e.member_id = m.member_id AND e.session_id = ts.session_id);
INSERT INTO session_enrollment (member_id, session_id, enrollment_date, status, fee, payment_status)
SELECT m.member_id, ts.session_id, DATE_ADD(@monday, INTERVAL 2 DAY), 'confirmed', 45.00, 'paid'
FROM member m JOIN sport s ON s.sport_name = 'Badminton'
JOIN coach c ON c.phone = '9000000011'
JOIN facility f ON f.facility_name = 'Badminton Hall' AND f.sport_id = s.sport_id
JOIN training_session ts ON ts.sport_id = s.sport_id AND ts.coach_id = c.coach_id AND ts.facility_id = f.facility_id AND ts.session_date = DATE_ADD(@monday, INTERVAL 3 DAY) AND ts.session_time = '06:30:00' AND ts.duration = 45
WHERE m.email = 'ishaan.verma@example.com' AND m.phone = '9876500006' AND NOT EXISTS (SELECT 1 FROM session_enrollment e WHERE e.member_id = m.member_id AND e.session_id = ts.session_id);
INSERT INTO session_enrollment (member_id, session_id, enrollment_date, status, fee, payment_status)
SELECT m.member_id, ts.session_id, DATE_ADD(@monday, INTERVAL 3 DAY), 'reserved', 100.00, 'pending'
FROM member m JOIN sport s ON s.sport_name = 'Cricket'
JOIN coach c ON c.phone = '9000000012'
JOIN facility f ON f.facility_name = 'Cricket Nets' AND f.sport_id = s.sport_id
JOIN training_session ts ON ts.sport_id = s.sport_id AND ts.coach_id = c.coach_id AND ts.facility_id = f.facility_id AND ts.session_date = DATE_ADD(@monday, INTERVAL 3 DAY) AND ts.session_time = '17:00:00' AND ts.duration = 120
WHERE m.email = 'meera.joshi@example.com' AND m.phone = '9876500007' AND NOT EXISTS (SELECT 1 FROM session_enrollment e WHERE e.member_id = m.member_id AND e.session_id = ts.session_id);
INSERT INTO session_enrollment (member_id, session_id, enrollment_date, status, fee, payment_status)
SELECT m.member_id, ts.session_id, DATE_ADD(@monday, INTERVAL 4 DAY), 'confirmed', 70.00, 'paid'
FROM member m JOIN sport s ON s.sport_name = 'Archery'
JOIN coach c ON c.phone = '9000000002'
JOIN facility f ON f.facility_name = 'Archery Range' AND f.sport_id = s.sport_id
JOIN training_session ts ON ts.sport_id = s.sport_id AND ts.coach_id = c.coach_id AND ts.facility_id = f.facility_id AND ts.session_date = DATE_ADD(@monday, INTERVAL 5 DAY) AND ts.session_time = '09:30:00' AND ts.duration = 60
WHERE m.email = 'aditya.nair@example.com' AND m.phone = '9876500008' AND NOT EXISTS (SELECT 1 FROM session_enrollment e WHERE e.member_id = m.member_id AND e.session_id = ts.session_id);
INSERT INTO session_enrollment (member_id, session_id, enrollment_date, status, fee, payment_status)
SELECT m.member_id, ts.session_id, DATE_ADD(@monday, INTERVAL 5 DAY), 'confirmed', 50.00, 'paid'
FROM member m JOIN sport s ON s.sport_name = 'Swimming'
JOIN coach c ON c.phone = '9000000010'
JOIN facility f ON f.facility_name = 'Olympic Pool' AND f.sport_id = s.sport_id
JOIN training_session ts ON ts.sport_id = s.sport_id AND ts.coach_id = c.coach_id AND ts.facility_id = f.facility_id AND ts.session_date = DATE_ADD(@monday, INTERVAL 6 DAY) AND ts.session_time = '10:30:00' AND ts.duration = 45
WHERE m.email = 'saanvi.patel@example.com' AND m.phone = '9876500009' AND NOT EXISTS (SELECT 1 FROM session_enrollment e WHERE e.member_id = m.member_id AND e.session_id = ts.session_id);
INSERT INTO session_enrollment (member_id, session_id, enrollment_date, status, fee, payment_status)
SELECT m.member_id, ts.session_id, DATE_ADD(@monday, INTERVAL 6 DAY), 'reserved', 75.00, 'pending'
FROM member m JOIN sport s ON s.sport_name = 'Volleyball'
JOIN coach c ON c.phone = '9000000003'
JOIN facility f ON f.facility_name = 'Net Hall' AND f.sport_id = s.sport_id
JOIN training_session ts ON ts.sport_id = s.sport_id AND ts.coach_id = c.coach_id AND ts.facility_id = f.facility_id AND ts.session_date = DATE_ADD(@monday, INTERVAL 7 DAY) AND ts.session_time = '17:30:00' AND ts.duration = 60
WHERE m.email = 'vivaan.shah@example.com' AND m.phone = '9876500010' AND NOT EXISTS (SELECT 1 FROM session_enrollment e WHERE e.member_id = m.member_id AND e.session_id = ts.session_id);

COMMIT;

-- Verify imported catalogue totals.
SELECT 'sports' AS record_type, COUNT(*) AS total FROM sport
UNION ALL SELECT 'coaches', COUNT(*) FROM coach
UNION ALL SELECT 'facilities', COUNT(*) FROM facility
UNION ALL SELECT 'equipment', COUNT(*) FROM equipment
UNION ALL SELECT 'tournaments', COUNT(*) FROM tournament
UNION ALL SELECT 'members', COUNT(*) FROM member
UNION ALL SELECT 'training_sessions', COUNT(*) FROM training_session
UNION ALL SELECT 'session_enrollments', COUNT(*) FROM session_enrollment;
