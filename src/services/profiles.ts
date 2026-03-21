import { supabase } from "../lib/supabase";

export async function getMyProfile() {
  const { data: authData, error: userError } = await supabase.auth.getUser();

  if (userError || !authData.user) {
    return { data: null, error: userError };
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", authData.user.id)
    .single();

  return { data, error };
}