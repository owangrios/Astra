import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.SUPABASE_URL || "https://ytqjivoqfiscazmkyuuz.supabase.co",
  process.env.SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0cWppdm9xZmlzY2F6bWt5dXV6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyNTQ2OTksImV4cCI6MjA3OTgzMDY5OX0.6BiecmFhE8m30y097NnlXfzewD79Fy_uEq0mAztavLc"
);

export const authHelpers = {
  async signUp(email, password, metadata) {
    return await supabase.auth.signUp({
      email,
      password,
      options: { data: metadata },
    });
  },
  async signIn(email, password) {
    return await supabase.auth.signInWithPassword({ email, password });
  },
  async signOut() {
    return await supabase.auth.signOut();
  },
  async getSession() {
    const { data: { session } } = await supabase.auth.getSession();
    return session;
  },
  async getUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  },
  onAuthStateChange(cb) {
    return supabase.auth.onAuthStateChange(cb);
  },
};

export const dbHelpers = {
  async getTasks(userId) {
    return await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
  },
  async createTask(task) {
    return await supabase.from("tasks").insert([task]).select();
  },
  async updateTask(taskId, updates) {
    return await supabase
      .from("tasks")
      .update(updates)
      .eq("id", taskId)
      .select();
  },
  async deleteTask(taskId) {
    return await supabase.from("tasks").delete().eq("id", taskId);
  },
};