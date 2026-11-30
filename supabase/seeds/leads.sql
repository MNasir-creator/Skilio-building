-- Sample leads for local development and previews: fictional businesses on
-- reserved .example addresses, marked is_sample so the UI labels them "Sample".
insert into public.lead_listings (business_name, industry, city, country, summary, website, contact_name, contact_email,
                                  contact_phone, source, lawful_basis, basis_details, checked_on, expires_on, review, is_sample)
select v.* from (values
  ('Harbour Bakery Co (Sample)', 'Food and drink', 'Lisbon', 'Portugal',
   'Fictional bakery chain looking for a sales dashboard.', 'https://harbour-bakery.example', 'Sample contact',
   'hello@harbour-bakery.example', null::text, 'Sample data written for testing (fictional business)', 'consent'::public.lead_basis,
   'Fictional record: no real person or business.', current_date, current_date + 365, 'approved'::public.lead_review, true),
  ('Northwind Clinics (Sample)', 'Healthcare', 'Manchester', 'United Kingdom',
   'Fictional clinic group wanting appointment no-show analysis.', 'https://northwind-clinics.example', 'Sample contact',
   'data@northwind-clinics.example', null::text, 'Sample data written for testing (fictional business)', 'consent'::public.lead_basis,
   'Fictional record: no real person or business.', current_date, current_date + 365, 'approved'::public.lead_review, true),
  ('Lakeside Logistics (Sample)', 'Logistics', 'Lahore', 'Pakistan',
   'Fictional delivery firm needing route and delay reports.', 'https://lakeside-logistics.example', 'Sample contact',
   'ops@lakeside-logistics.example', null::text, 'Sample data written for testing (fictional business)', 'consent'::public.lead_basis,
   'Fictional record: no real person or business.', current_date, current_date + 365, 'approved'::public.lead_review, true)
) as v (business_name, industry, city, country, summary, website, contact_name, contact_email, contact_phone, source,
        lawful_basis, basis_details, checked_on, expires_on, review, is_sample)
where not exists (select 1 from public.lead_listings l where l.business_name = v.business_name);
