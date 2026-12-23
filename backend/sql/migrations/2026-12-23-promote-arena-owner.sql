-- Promote the existing Arena Pro account to owner access.
UPDATE users
SET role = 'owner'
WHERE email = 'admin@admin.com';
