UPDATE projects
SET name = CASE id
      WHEN 'cotton' THEN 'Vanilla'
      WHEN 'sesame-seeds' THEN 'Arabica Coffee'
      WHEN 'matooke' THEN 'Saffron & Cardamom'
      WHEN 'french-green-beans' THEN 'Organic Dried Fruits'
      WHEN 'tobacco-leaves' THEN 'Macadamia Nuts'
      WHEN 'birds-eye-chili' THEN 'Cocoa Beans'
    END,
    image_key = CASE id
      WHEN 'cotton' THEN 'vanilla'
      WHEN 'sesame-seeds' THEN 'arabica-coffee'
      WHEN 'matooke' THEN 'saffron-cardamom'
      WHEN 'french-green-beans' THEN 'organic-dried-fruits'
      WHEN 'tobacco-leaves' THEN 'macadamia-nuts'
      WHEN 'birds-eye-chili' THEN 'cocoa-beans'
    END,
    updated_at = now()
WHERE id IN (
  'cotton',
  'sesame-seeds',
  'matooke',
  'french-green-beans',
  'tobacco-leaves',
  'birds-eye-chili'
);
