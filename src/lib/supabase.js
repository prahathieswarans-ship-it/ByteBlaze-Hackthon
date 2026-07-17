// src/lib/supabase.js
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://egsakuycvyruhtbopikd.supabase.co";
const SUPABASE_KEY = "sb_publishable_u4tq-_-ScNP3pRIemFq6ZA_xyVGpgIx";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
