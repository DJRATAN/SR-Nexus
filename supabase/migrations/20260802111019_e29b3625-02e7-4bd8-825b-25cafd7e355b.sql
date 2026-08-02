ALTER TABLE public.emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cards ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.emails TO authenticated;
GRANT ALL ON public.emails TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cards TO authenticated;
GRANT ALL ON public.cards TO service_role;
REVOKE ALL ON public.emails FROM anon;
REVOKE ALL ON public.cards FROM anon;

DROP POLICY IF EXISTS "Enable read access for all users" ON public.links;
DROP POLICY IF EXISTS "Enable write access for authenticated users" ON public.links;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.categories;
DROP POLICY IF EXISTS "Enable write access for authenticated users" ON public.categories;

ALTER TABLE public.links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.links TO authenticated;
GRANT ALL ON public.links TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT ALL ON public.categories TO service_role;
REVOKE ALL ON public.links FROM anon;
REVOKE ALL ON public.categories FROM anon;

CREATE POLICY links_select_auth ON public.links FOR SELECT TO authenticated USING (true);
CREATE POLICY links_admin_insert ON public.links FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY links_admin_update ON public.links FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY links_admin_delete ON public.links FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY categories_select_auth ON public.categories FOR SELECT TO authenticated USING (true);
CREATE POLICY categories_admin_insert ON public.categories FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY categories_admin_update ON public.categories FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY categories_admin_delete ON public.categories FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));