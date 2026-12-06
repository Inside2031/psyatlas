/* PsyAtlas — account server (Supabase). Both values are public by design: the project address and its
   publishable ("anon") key. Data is protected by row-level security in the database, not by hiding these.
   Leave empty to switch accounts off (the site then works only with local progress). */
window.PSY = window.PSY || {};
PSY.CLOUD = {
  url: "https://qfkelcezntgpjimjdtox.supabase.co",
  key: "sb_publishable_3WzUAgA7_YyKUWMfJfPXCw_c0dVsYwM"   // publishable key (public)
};
