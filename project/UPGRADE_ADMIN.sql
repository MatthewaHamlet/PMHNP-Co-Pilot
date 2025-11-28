-- Run this after creating admin@pmhnpcopilot.com account
-- This will upgrade that account to admin role

UPDATE profiles
SET role = 'admin'
WHERE email = 'admin@pmhnpcopilot.com';
