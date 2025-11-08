# 🚀 Quick Start Guide

## ✅ Prerequisites Verified

- ✅ Node.js v22.14.0 installed
- ✅ npm 10.9.2 installed
- ✅ Dependencies installed (336 packages)

## Step-by-Step Testing

### Step 1: Start the Development Server

Open PowerShell in the project directory and run:

```bash
npm run dev
```

**Expected Output:**

```
▲ Next.js 14.x.x
- Local:        http://localhost:3000
✓ Ready in 2.5s
```

**Keep this terminal window open!**

---

### Step 2: Open the Dashboard

1. Open your browser (Chrome/Edge recommended)
2. Go to: **http://localhost:3000**
3. You'll be automatically redirected to `/dashboard`

---

### Step 3: Quick Functionality Test

#### Test A: Load Data

1. Click **"📊 Load 1K Points"** button
2. ✅ Verify: Charts should render with data

#### Test B: Start Streaming

1. Click **"▶ Start Stream"** button
2. ✅ Verify: Charts update in real-time
3. ✅ Verify: FPS shows ~60 in Performance Monitor

#### Test C: Stress Test

1. Click **"🚀 Stress Test (10K Points)"** button
2. Wait 3-5 seconds
3. ✅ Verify: All charts render smoothly
4. ✅ Verify: FPS stays above 55

#### Test D: Filters

1. In Filter Panel, check a category
2. Click **"Apply Filters"**
3. ✅ Verify: Charts update with filtered data

#### Test E: Aggregation

1. In Time Range Selector, click **"5 minutes"**
2. ✅ Verify: Data points decrease (aggregated)

---

## 🎯 Success Indicators

✅ **Everything works if:**

- Dashboard loads without errors
- Charts render data
- Real-time streaming works smoothly
- FPS stays at 55-60
- Filters work correctly
- 10K points render smoothly

---

## 📋 Full Testing Checklist

For comprehensive testing, see **TESTING_GUIDE.md**

---

## 🛑 To Stop the Server

Press `Ctrl + C` in the terminal where `npm run dev` is running.

---

## 🔧 If Something Doesn't Work

1. Check browser console (F12) for errors
2. Check terminal for error messages
3. Verify server is running on port 3000
4. Try refreshing the page (Ctrl + F5)

---

**Ready to test! Run `npm run dev` now! 🚀**
