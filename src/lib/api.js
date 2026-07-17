// src/lib/api.js
// Clean API service layer — swap this file's internals when moving to any other backend.
import { supabase } from "./supabase";

// ─── AUTH ──────────────────────────────────────────────────

export async function signUpBloodBank({ email, password, bankName, address, license, contactPerson, phone }) {
  // 1. Create auth user
  const { data: authData, error: authError } = await supabase.auth.signUp({ email, password });
  if (authError) throw authError;

  const userId = authData.user?.id;

  // 2. Insert blood bank row linked to the auth user
  const { error: dbError } = await supabase.from("blood_banks").insert([{
    id:             `bb_${Date.now()}`,
    user_id:        userId,
    name:           bankName,
    location:       address,
    address:        address,
    lat:            0.0,
    lng:            0.0,
    license_no:     license,
    contact_person: contactPerson,
    phone:          phone,
    email:          email,
  }]);
  if (dbError) throw dbError;

  return authData;
}

export async function signInBloodBank({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
  });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function getBloodBankByEmail(email) {
  const { data, error } = await supabase
    .from("blood_banks")
    .select("*")
    .eq("email", email)
    .single();
  if (error) throw error;
  return data;
}

// ─── BLOOD BANKS ───────────────────────────────────────────

export async function getBloodBanks() {
  const { data, error } = await supabase.from("blood_banks").select("*");
  if (error) throw error;
  return data;
}

export async function getBloodBankById(id) {
  const { data, error } = await supabase
    .from("blood_banks")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

export async function registerBloodBank(bankData) {
  const { data, error } = await supabase
    .from("blood_banks")
    .insert([bankData])
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ─── REQUESTS ──────────────────────────────────────────────

export async function getRequests(bloodBankId) {
  const { data, error } = await supabase
    .from("requests")
    .select("*")
    .eq("blood_bank_id", bloodBankId)
    .order("timestamp", { ascending: false });
  if (error) throw error;
  return data;
}

export async function getRequestById(id) {
  const { data, error } = await supabase
    .from("requests")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

export async function updateRequestStatus(id, status) {
  const { data, error } = await supabase
    .from("requests")
    .update({ status })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ─── STOCK ─────────────────────────────────────────────────

// Returns stock row with keys normalised to match the UI's "A+", "B-" etc.
export async function getStock(bloodBankId) {
  const { data, error } = await supabase
    .from("stock")
    .select("*")
    .eq("blood_bank_id", bloodBankId)
    .maybeSingle(); // Use maybeSingle to not error on 0 rows
  if (error) throw error;

  // If no stock row exists for this bank yet, return an empty/0 state
  if (!data) {
    return {
      blood_bank_id: bloodBankId,
      "A+": 0, "A-": 0, "B+": 0, "B-": 0,
      "AB+": 0, "AB-": 0, "O+": 0, "O-": 0,
    };
  }

  // Map DB column names → blood-type keys used in the UI
  return {
    blood_bank_id: data.blood_bank_id,
    "A+":  data.a_pos,
    "A-":  data.a_neg,
    "B+":  data.b_pos,
    "B-":  data.b_neg,
    "AB+": data.ab_pos,
    "AB-": data.ab_neg,
    "O+":  data.o_pos,
    "O-":  data.o_neg,
  };
}

export async function updateStock(bloodBankId, stockMap) {
  // stockMap: { "A+": 9, "A-": 2, ... }
  const dbRow = {
    blood_bank_id: bloodBankId,
    a_pos:  stockMap["A+"],
    a_neg:  stockMap["A-"],
    b_pos:  stockMap["B+"],
    b_neg:  stockMap["B-"],
    ab_pos: stockMap["AB+"],
    ab_neg: stockMap["AB-"],
    o_pos:  stockMap["O+"],
    o_neg:  stockMap["O-"],
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("stock")
    .upsert(dbRow) // Use upsert so it creates the row if it doesn't exist
    .select()
    .single();
  if (error) throw error;
  return data;
}
