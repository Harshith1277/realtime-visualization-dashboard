# 🧪 Step-by-Step Testing Guide

## Prerequisites Check

### Step 1: Verify Node.js Installation

Open PowerShell/Terminal and run:

```bash
node --version
npm --version
```

**Expected Output:**

- Node.js version: `v18.x.x` or higher
- npm version: `9.x.x` or higher

**If Node.js is not installed:**

1. Download from: https://nodejs.org/
2. Install the LTS version
3. Restart your terminal
4. Verify installation again

---

## Installation Steps

### Step 2: Navigate to Project Directory

```bash
cd D:\Desktop\Frontend-Project
```

### Step 3: Install Dependencies

```bash
npm install
```

**Expected Output:**

- Should see packages being installed
- Should complete without errors
- Creates `node_modules/` folder

**If you see errors:**

- Try: `npm install --legacy-peer-deps`
- Or: `npm cache clean --force` then `npm install`

### Step 4: Verify Installation

```bash
npm list next react react-dom
```

**Expected Output:**

- Should show installed versions of Next.js, React, and React-DOM

---

## Running the Development Server

### Step 5: Start Development Server

```bash
npm run dev
```

**Expected Output:**

```
▲ Next.js 14.x.x
- Local:        http://localhost:3000
- ready started server on 0.0.0.0:3000
```

**Keep this terminal window open!**

### Step 6: Open Browser

1. Open your browser (Chrome/Edge recommended)
2. Navigate to: `http://localhost:3000`
3. You should be automatically redirected to `/dashboard`

---

## Functionality Testing Checklist

## ✅ Test 1: Initial Page Load

### What to Check:

- [ ] Dashboard page loads without errors
- [ ] Header shows "Performance Dashboard" title
- [ ] Three control buttons are visible:
  - [ ] "▶ Start Stream" button
  - [ ] "📊 Load 1K Points" button
  - [ ] "🚀 Stress Test (10K Points)" button
- [ ] Performance Monitor panel shows metrics
- [ ] Filter Panel is visible on the left
- [ ] Time Range Selector is visible

**Expected Result:** Page loads successfully with all UI elements visible.

---

## ✅ Test 2: Performance Monitor

### What to Check:

- [ ] FPS counter shows a value (should be 60 or close)
- [ ] Memory usage shows a value in MB
- [ ] Render Time shows milliseconds
- [ ] Data Processing time shows milliseconds
- [ ] Frames counter shows a number

**Expected Result:** All metrics are displaying and updating.

---

## ✅ Test 3: Load Initial Data (1K Points)

### Steps:

1. Click the **"📊 Load 1K Points"** button
2. Wait 1-2 seconds

### What to Check:

- [ ] Charts start rendering data
- [ ] Line Chart shows a line graph
- [ ] Bar Chart shows bars
- [ ] Scatter Plot shows dots
- [ ] Heatmap shows colored cells
- [ ] Data Table shows rows of data
- [ ] Time Range Selector shows:
  - [ ] Start time
  - [ ] End time
  - [ ] Data Points count (should be ~1000)

**Expected Result:** All charts render with 1,000 data points.

---

## ✅ Test 4: Real-time Data Streaming

### Steps:

1. Click **"▶ Start Stream"** button
2. Button should change to **"⏸ Stop Stream"**
3. Watch the charts for 10-15 seconds

### What to Check:

- [ ] Charts update smoothly (no freezing)
- [ ] New data points appear in real-time
- [ ] FPS stays around 55-60
- [ ] Memory usage stays relatively stable
- [ ] Data Points count increases
- [ ] Performance metrics update

**Expected Result:** Smooth real-time updates at ~60fps.

---

## ✅ Test 5: Stop Streaming

### Steps:

1. Click **"⏸ Stop Stream"** button
2. Button should change back to **"▶ Start Stream"**

### What to Check:

- [ ] Charts stop updating
- [ ] Data points count stops increasing
- [ ] No errors in browser console

**Expected Result:** Streaming stops cleanly.

---

## ✅ Test 6: Stress Test (10K Points)

### Steps:

1. Click **"🚀 Stress Test (10K Points)"** button
2. Wait 3-5 seconds for data to load
3. Click **"▶ Start Stream"** to add real-time updates

### What to Check:

- [ ] All charts render with 10,000+ points
- [ ] FPS maintains 55-60fps (check Performance Monitor)
- [ ] No UI freezing or lag
- [ ] Memory usage is reasonable (< 100MB)
- [ ] Charts are still interactive
- [ ] Data Table scrolls smoothly (virtual scrolling)

**Expected Result:** Dashboard handles 10K+ points smoothly at 60fps.

---

## ✅ Test 7: Data Filtering

### Steps:

1. In the Filter Panel (left sidebar):
2. Check/uncheck category checkboxes (temperature, humidity, etc.)
3. Click **"Apply Filters"** button

### What to Check:

- [ ] Charts update to show only filtered data
- [ ] Data Table shows only filtered rows
- [ ] Filtering happens quickly (< 100ms)
- [ ] No performance degradation

**Expected Result:** Filters work correctly and quickly.

---

## ✅ Test 8: Value Range Filtering

### Steps:

1. In Filter Panel, enter values:
   - Min value: `25`
   - Max value: `35`
2. Click **"Apply Filters"**

### What to Check:

- [ ] Charts show only data within range
- [ ] Data Table shows filtered results
- [ ] Filtering is fast

**Expected Result:** Value range filtering works correctly.

---

## ✅ Test 9: Clear Filters

### Steps:

1. Click **"Clear"** button in Filter Panel

### What to Check:

- [ ] All filters reset
- [ ] All data is visible again
- [ ] Charts show full dataset

**Expected Result:** Filters clear successfully.

---

## ✅ Test 10: Time Aggregation

### Steps:

1. In Time Range Selector panel:
2. Click **"1 minute"** aggregation button
3. Watch charts update

### What to Check:

- [ ] Charts show aggregated data (fewer points)
- [ ] Data points count decreases
- [ ] Charts still render smoothly
- [ ] Aggregation is accurate

**Expected Result:** Time aggregation works correctly.

### Test Other Aggregations:

- [ ] Click **"5 minutes"** - should aggregate more
- [ ] Click **"1 hour"** - should aggregate even more
- [ ] Click **"None"** - should show raw data

---

## ✅ Test 11: Virtual Scrolling (Data Table)

### Steps:

1. Load 10K points (Stress Test)
2. Scroll in the Data Table

### What to Check:

- [ ] Table scrolls smoothly
- [ ] Only visible rows are rendered (check in DevTools)
- [ ] Footer shows correct range (e.g., "Showing 1-20 of 10,000 items")
- [ ] Scrolling is fast even with 10K+ rows

**Expected Result:** Virtual scrolling works efficiently.

---

## ✅ Test 12: Responsive Design

### Steps:

1. Resize browser window
2. Make it narrower (tablet size)
3. Make it even narrower (mobile size)

### What to Check:

- [ ] Layout adapts to screen size
- [ ] Charts resize appropriately
- [ ] Sidebar stacks on mobile
- [ ] All controls remain accessible
- [ ] No horizontal scrolling

**Expected Result:** Dashboard is responsive.

---

## ✅ Test 13: Performance Under Load

### Steps:

1. Load 10K points
2. Start streaming
3. Let it run for 2-3 minutes
4. Monitor Performance Monitor panel

### What to Check:

- [ ] FPS stays above 50fps
- [ ] Memory usage doesn't grow indefinitely
- [ ] No memory leaks (memory should stabilize)
- [ ] Render time stays < 20ms
- [ ] Dashboard remains responsive

**Expected Result:** No performance degradation over time.

---

## ✅ Test 14: Browser Console Check

### Steps:

1. Open Browser DevTools (F12)
2. Go to Console tab
3. Check for errors

### What to Check:

- [ ] No red error messages
- [ ] No warnings about memory
- [ ] No React warnings
- [ ] No TypeScript errors

**Expected Result:** Clean console with no errors.

---

## ✅ Test 15: API Endpoint Test

### Steps:

1. Open new browser tab
2. Navigate to: `http://localhost:3000/api/data?count=100`

### What to Check:

- [ ] Returns JSON response
- [ ] Response has `success: true`
- [ ] Response has `data` array with 100 items
- [ ] Each item has `timestamp`, `value`, `category`

**Expected Result:** API endpoint works correctly.

---

## Performance Benchmarks

### Expected Performance Metrics:

| Metric                  | Target           | How to Verify                      |
| ----------------------- | ---------------- | ---------------------------------- |
| **FPS**                 | 55-60fps         | Check Performance Monitor panel    |
| **Memory**              | < 100MB          | Check Performance Monitor panel    |
| **Render Time**         | < 16ms           | Check Performance Monitor panel    |
| **Interaction Latency** | < 100ms          | Click buttons, check response time |
| **10K Points**          | Smooth rendering | Load stress test, verify no lag    |

---

## Troubleshooting

### Issue: "npm install" fails

**Solution:**

```bash
npm cache clean --force
npm install --legacy-peer-deps
```

### Issue: "Port 3000 already in use"

**Solution:**

```bash
# Kill process on port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or use different port
npm run dev -- -p 3001
```

### Issue: Charts not rendering

**Check:**

1. Browser console for errors
2. Network tab for failed requests
3. Verify canvas is supported (modern browser)

### Issue: Low FPS

**Check:**

1. Close other browser tabs
2. Disable browser extensions
3. Check hardware acceleration is enabled
4. Try different browser (Chrome recommended)

### Issue: TypeScript errors

**Solution:**

```bash
npm run build
# Check for specific errors
```

---

## Success Criteria

✅ **All tests pass** if:

- Dashboard loads without errors
- All charts render correctly
- Real-time streaming works smoothly
- 10K points render at 60fps
- Filters and aggregations work
- Virtual scrolling is smooth
- No memory leaks over time
- Responsive design works

---

## Next Steps After Testing

1. **If all tests pass:** Project is ready for deployment
2. **If issues found:** Check browser console and fix errors
3. **For production build:** Run `npm run build` and test with `npm start`

---

**Happy Testing! 🚀**
