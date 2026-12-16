-- Recognise the original demo script by the exact account details, run code and animal fields.
UPDATE animals a SET name = CASE a.breed WHEN 'Holstein' THEN 'Bella' ELSE 'Bruno' END
WHERE a.description = 'Fictief dier voor de lokale FarmMatch-demonstratie.'
  AND a.age = 3 AND a.weight = 720 AND a.health = 'Goed' AND a.vaccinated
  AND a.purpose = 'Fokkerij' AND a.milk_yield IS NULL AND a.father IS NULL AND a.mother IS NULL
  AND EXISTS (
    SELECT 1 FROM accounts u
    WHERE u.id = a.owner_id AND u.region = 'Vlaams-Brabant'
      AND u.farm_name = 'Hoeve ' || u.name || ' ' || SUBSTRING(u.email, 8, 8)
      AND (
        (REGEXP_LIKE(u.email, '^demo-a-[0-9a-f]{8}@example[.]test$')
          AND u.name = 'Demo A' AND u.location = 'Bertem'
          AND a.name = 'Bruno ' || SUBSTRING(u.email, 8, 8)
          AND a.breed = 'Belgisch witblauw' AND a.sex = 'Mannelijk' AND a.photo = 'belgian-blue')
        OR
        (REGEXP_LIKE(u.email, '^demo-b-[0-9a-f]{8}@example[.]test$')
          AND u.name = 'Demo B' AND u.location = 'Leuven'
          AND a.name = 'Bella ' || SUBSTRING(u.email, 8, 8)
          AND a.breed = 'Holstein' AND a.sex = 'Vrouwelijk' AND a.photo = 'holstein')
      )
  )
  AND NOT EXISTS (
    SELECT 1 FROM animals other
    WHERE other.owner_id = a.owner_id AND other.name = a.name AND other.id <> a.id
  );
