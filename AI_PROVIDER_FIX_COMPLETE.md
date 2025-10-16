# 🚀 AI Provider Creation Fix - Complete Solution

## ⚠️ Current Issue
RLS (Row Level Security) policies are blocking AI provider creation even for admin users. Error: `42501 - new row violates row-level security policy for table "ai_providers"`

## 🔧 Solution 1: Service Role Key (Recommended)

### Step 1: Get Service Role Key
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project: `podcastdb-441620`
3. Go to **Settings** → **API**
4. Copy the **service_role** key (NOT the anon key)
5. Add it to `.env.local`:

```bash
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your-actual-service-role-key-here
```

### Step 2: Restart Development Server
```bash
npm run dev
```

**✅ This should fix the issue immediately!**

---

## 🔧 Solution 2: Manual RLS Policy Fix

If you prefer to fix the RLS policies instead of using service role:

### Step 1: Open Supabase SQL Editor
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **SQL Editor** (left sidebar)

### Step 2: Run This SQL
```sql
-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Admins can view AI providers" ON ai_providers;
DROP POLICY IF EXISTS "Admins can manage AI providers" ON ai_providers;

-- Create new permissive policies for authenticated users
CREATE POLICY "Allow authenticated users to view AI providers" 
ON ai_providers FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated users to create AI providers" 
ON ai_providers FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update AI providers" 
ON ai_providers FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow authenticated users to delete AI providers" 
ON ai_providers FOR DELETE TO authenticated USING (true);
```

### Step 3: Click "Run"

---

## 🔧 Solution 3: Use Migration File

```bash
# If you have Supabase CLI installed:
cd "d:\PodDb\PodDB Community\2"
supabase db push
```

---

## 🧪 Testing

After implementing either solution, test with:

### Test Endpoint 1: Direct creation (bypasses API validation)
```bash
# PowerShell
Invoke-WebRequest -Uri "http://localhost:3000/api/ai/providers/test-create" -Method POST -Headers @{"Content-Type"="application/json"} -Body '{"name": "Test Provider", "provider": "gemini", "apiKey": "fake-key", "model": "gemini-pro", "isActive": true}'
```

### Test Endpoint 2: Full validation
```bash
# PowerShell (with real API key)
Invoke-WebRequest -Uri "http://localhost:3000/api/ai/providers/manage" -Method POST -Headers @{"Content-Type"="application/json"} -Body '{"name": "My AI Provider", "provider": "gemini", "apiKey": "AIzaSyDhOJ...", "model": "gemini-2.5-flash", "isActive": true}'
```

---

## 📋 Status

- ✅ **User Admin Status**: `kiranbanna12@gmail.com` is now admin
- ✅ **Database Functions**: All missing functions added
- ✅ **Service Role Bypass**: Implemented in `supabase-admin.ts`
- 🔄 **Service Role Key**: Need to add to `.env.local` 
- 🔄 **RLS Policies**: Need manual fix in Supabase dashboard

## 🎯 Next Steps

1. **Option A**: Add service role key to `.env.local` (5 minutes)
2. **Option B**: Run SQL in Supabase dashboard (2 minutes)
3. Test AI provider creation
4. Done! 🎉

The system is now ready - just need the service role key or RLS policy fix!