USE maziwahub;
-- Task 2b: show the result of SELECT on each table
SELECT * FROM farmers;
SELECT * FROM centres;
SELECT * FROM deliveries;

-- Task 2b: prove the CHECK rule works (this must FAIL with a "check constraint" error)
INSERT INTO deliveries (delivery_date, farmer_id, centre_id, litres) VALUES ('2026-10-03', 12, 1, -5);
INSERT INTO deliveries (delivery_date, farmer_id, centre_id, litres) VALUES ('2026-10-03', 12, 1, 0);

-- Task 2c REPORT 1: each farmer's total litres and total amount for October 2026
SELECT f.farmer_no,
       f.name,
       SUM(d.litres)                      AS total_litres,
       SUM(d.litres * c.rate_per_litre)   AS total_amount
FROM deliveries d
JOIN farmers f ON f.farmer_id = d.farmer_id
JOIN centres c ON c.centre_id = d.centre_id
WHERE d.delivery_date >= '2026-10-01' AND d.delivery_date < '2026-11-01'
GROUP BY f.farmer_id, f.farmer_no, f.name
ORDER BY f.farmer_no;

-- Task 2c REPORT 2: number of deliveries received at each collection centre
SELECT c.name AS centre,
       COUNT(d.delivery_id) AS number_of_deliveries
FROM centres c
LEFT JOIN deliveries d ON d.centre_id = c.centre_id
GROUP BY c.centre_id, c.name
ORDER BY c.name;
