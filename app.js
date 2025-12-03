// app.js - Main application logic for EcoTask
// This file should be in the frontend/ folder

// Initialize Supabase (assumes Supabase CDN is loaded in HTML)
const supabase = window.supabase.createClient(
  'https://ytqjivoqfiscazmkyuuz.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0cWppdm9xZmlzY2F6bWt5dXV6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyNTQ2OTksImV4cCI6MjA3OTgzMDY5OX0.6BiecmFhE8m30y097NnlXfzewD79Fy_uEq0mAztavLc'
);

export const PD = {
  user: null,

  // ========== SESSION & AUTH ==========
  async initCommon() {
    await this.checkSession();
    supabase.auth.onAuthStateChange((event, session) => {
      console.log('Auth state changed:', event, session);
      if (!session && !this.isPublicPage()) {
        window.location.href = 'login.html';
      }
    });
  },

  isPublicPage() {
    const publicPages = ['login.html', 'signup.html', 'index.html', ''];
    return publicPages.some(page => window.location.href.includes(page)) || 
           window.location.pathname === '/';
  },

  async checkSession() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      if (!this.isPublicPage()) {
        window.location.href = 'login.html';
      }
    } else {
      this.user = session.user;
    }
  },

  async getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    this.user = user;
    return user;
  },

  async logoutUser() {
    await supabase.auth.signOut();
    window.location.href = 'login.html';
  },

  // ========== TASK METHODS ==========
  async fetchTasks() {
    if (!this.user) await this.getCurrentUser();
    return await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', this.user.id)
      .order('created_at', { ascending: false });
  },

  async createTask(task) {
    if (!this.user) await this.getCurrentUser();
    return await supabase
      .from('tasks')
      .insert([{ ...task, user_id: this.user.id }])
      .select();
  },

  async updateTask(taskId, updates) {
    return await supabase
      .from('tasks')
      .update(updates)
      .eq('id', taskId)
      .select();
  },

  async deleteTask(taskId) {
    return await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId);
  },

  // ========== NOTIFICATION METHODS ==========
  async fetchNotifications() {
    if (!this.user) await this.getCurrentUser();
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', this.user.id)
      .order('created_at', { ascending: false });
    return data || [];
  },

  async pushNotification(title, text) {
    if (!this.user) await this.getCurrentUser();
    return await supabase
      .from('notifications')
      .insert([{
        user_id: this.user.id,
        title,
        text
      }]);
  },

  // ========== AI METHODS ==========
  async createSmartTask(prompt) {
    try {
      const res = await fetch('/api/ai/smart-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });
      const data = await res.json();
      return data.tasks || [];
    } catch (e) {
      console.error('Smart task error:', e);
      return [];
    }
  },

  async callChatAPI(messages, model = 'gpt-4o-mini') {
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, model })
      });
      return await res.json();
    } catch (e) {
      console.error('Chat API error:', e);
      return { text: 'Sorry, I encountered an error. Please try again.' };
    }
  },

  // ========== UI METHODS ==========
  showToast(message) {
    // Simple toast using alert - you can replace with a better toast library
    alert(message);
  },

  async getDayStreak() {
    if (!this.user) await this.getCurrentUser();
    const { data } = await supabase
      .from('tasks')
      .select('created_at')
      .eq('user_id', this.user.id)
      .order('created_at', { ascending: false })
      .limit(30);

    if (!data || data.length === 0) return 0;

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let task of data) {
      const taskDate = new Date(task.created_at);
      taskDate.setHours(0, 0, 0, 0);
      const diffDays = Math.floor((today - taskDate) / (1000 * 60 * 60 * 24));
      
      if (diffDays === streak) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  }
};

// Make PD available globally
window.PD = PD;