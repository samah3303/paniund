import os
import subprocess

html_content = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>paniund — Master Growth, Acquisition & Market Domination Blueprint</title>
<style>
  @page {
    size: A4;
    margin: 14mm 14mm 14mm 14mm;
    @bottom-right {
      content: counter(page);
    }
  }

  *, *:before, *:after {
    box-sizing: border-box;
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    color: #111827;
    background: #ffffff;
    line-height: 1.5;
    font-size: 11pt;
    margin: 0;
    padding: 0;
  }

  /* Color Palette */
  :root {
    --navy: #003399;
    --navy-dark: #002266;
    --yellow: #FFDA1A;
    --yellow-light: #FFF8D6;
    --yellow-dark: #D4A800;
    --slate-50: #F8FAFC;
    --slate-100: #F1F5F9;
    --slate-200: #E2E8F0;
    --slate-700: #334155;
    --slate-900: #0F172A;
    --emerald: #059669;
    --emerald-light: #ECFDF5;
  }

  /* Cover & Header */
  .cover-header {
    background: linear-gradient(135deg, #002266 0%, #003399 100%);
    color: #ffffff;
    padding: 24px 28px;
    border-radius: 12px;
    margin-bottom: 24px;
    border-left: 8px solid #FFDA1A;
    box-shadow: 0 4px 12px rgba(0, 51, 153, 0.15);
  }

  .badge-row {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
  }

  .badge {
    background: rgba(255, 255, 255, 0.15);
    color: #FFDA1A;
    font-size: 9pt;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 20px;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }

  .badge-light {
    background: #FFDA1A;
    color: #002266;
  }

  h1.title {
    margin: 0 0 8px 0;
    font-size: 22pt;
    font-weight: 800;
    letter-spacing: -0.5px;
    color: #ffffff;
  }

  .subtitle {
    font-size: 12pt;
    color: #E2E8F0;
    margin-bottom: 14px;
    font-weight: 400;
  }

  .meta-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
    background: rgba(0, 0, 0, 0.2);
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 8.5pt;
  }

  .meta-item strong {
    color: #FFDA1A;
    display: block;
    margin-bottom: 2px;
  }

  /* Key Metrics Cards */
  .metrics-strip {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
    margin-bottom: 24px;
  }

  .metric-card {
    background: #F8FAFC;
    border: 1px solid #E2E8F0;
    border-top: 4px solid #003399;
    padding: 12px 14px;
    border-radius: 8px;
    text-align: center;
  }

  .metric-card.accent {
    border-top-color: #FFDA1A;
    background: #FFFDF0;
  }

  .metric-value {
    font-size: 18pt;
    font-weight: 800;
    color: #003399;
    line-height: 1.1;
    margin-bottom: 4px;
  }

  .metric-label {
    font-size: 8.5pt;
    color: #475569;
    font-weight: 600;
    text-transform: uppercase;
  }

  /* Section Styling */
  h2.section-title {
    font-size: 14pt;
    font-weight: 800;
    color: #003399;
    border-bottom: 2px solid #E2E8F0;
    padding-bottom: 6px;
    margin: 20px 0 12px 0;
    display: flex;
    align-items: center;
    gap: 8px;
    page-break-after: avoid;
  }

  h3.subsection-title {
    font-size: 11.5pt;
    font-weight: 700;
    color: #0F172A;
    margin: 14px 0 8px 0;
    page-break-after: avoid;
  }

  p {
    margin: 0 0 10px 0;
    color: #334155;
  }

  /* Cards & Callouts */
  .callout {
    background: #F1F5F9;
    border-left: 4px solid #003399;
    padding: 10px 14px;
    border-radius: 0 8px 8px 0;
    margin-bottom: 14px;
    font-size: 10pt;
  }

  .callout-highlight {
    background: #FFFBEB;
    border-left-color: #D4A800;
  }

  /* Tables */
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 12px 0 18px 0;
    font-size: 9pt;
    page-break-inside: avoid;
  }

  th {
    background: #003399;
    color: #ffffff;
    font-weight: 700;
    text-align: left;
    padding: 8px 10px;
    border: 1px solid #003399;
  }

  td {
    padding: 7px 10px;
    border: 1px solid #E2E8F0;
    color: #334155;
  }

  tr:nth-child(even) td {
    background: #F8FAFC;
  }

  .tag-green {
    background: #DEF7EC;
    color: #03543F;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 4px;
    display: inline-block;
  }

  .tag-red {
    background: #FDE8E8;
    color: #9B1C1C;
    padding: 2px 6px;
    border-radius: 4px;
    display: inline-block;
  }

  .tag-yellow {
    background: #FEF08A;
    color: #854D0E;
    padding: 2px 6px;
    border-radius: 4px;
    display: inline-block;
  }

  /* Infographic Containers */
  .infographic-box {
    background: #F8FAFC;
    border: 1px solid #CBD5E1;
    border-radius: 8px;
    padding: 14px;
    margin: 14px 0 18px 0;
    page-break-inside: avoid;
  }

  .infographic-header {
    font-size: 10pt;
    font-weight: 800;
    color: #003399;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  svg {
    width: 100%;
    height: auto;
    display: block;
  }

  /* Pricing Cards Grid */
  .pricing-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    margin: 12px 0 18px 0;
    page-break-inside: avoid;
  }

  .pricing-card {
    border: 1px solid #CBD5E1;
    border-radius: 8px;
    padding: 12px;
    background: #ffffff;
    display: flex;
    flex-direction: column;
  }

  .pricing-card.featured {
    border: 2px solid #003399;
    background: #FFFDF5;
    position: relative;
  }

  .pricing-card-header {
    border-bottom: 1px solid #E2E8F0;
    padding-bottom: 8px;
    margin-bottom: 8px;
    text-align: center;
  }

  .pricing-tier-name {
    font-size: 9.5pt;
    font-weight: 800;
    color: #003399;
  }

  .pricing-price {
    font-size: 15pt;
    font-weight: 800;
    color: #0F172A;
    margin: 4px 0;
  }

  .pricing-price span {
    font-size: 8pt;
    font-weight: 500;
    color: #64748B;
  }

  .pricing-features {
    list-style: none;
    padding: 0;
    margin: 0;
    font-size: 8pt;
    color: #475569;
    flex-grow: 1;
  }

  .pricing-features li {
    margin-bottom: 4px;
    padding-left: 14px;
    position: relative;
  }

  .pricing-features li::before {
    content: "✓";
    color: #003399;
    font-weight: 800;
    position: absolute;
    left: 0;
  }

  /* Page Break Utilities */
  .page-break {
    page-break-after: always;
    break-after: page;
  }

  .keep-together {
    page-break-inside: avoid;
    break-inside: avoid;
  }

  /* Footer */
  .doc-footer {
    border-top: 1px solid #E2E8F0;
    padding-top: 8px;
    margin-top: 20px;
    display: flex;
    justify-content: space-between;
    font-size: 8pt;
    color: #94A3B8;
  }
</style>
</head>
<body>

  <!-- ================= PAGE 1 ================= -->
  <div class="cover-header">
    <div class="badge-row">
      <span class="badge badge-light">CONFIDENTIAL & STRATEGIC</span>
      <span class="badge">PANIUND.COM</span>
      <span class="badge">90-DAY GROWTH BLUEPRINT</span>
    </div>
    <h1 class="title">🏛️ Master Growth, Acquisition & Market Domination Blueprint</h1>
    <div class="subtitle">Autonomous Career & ATS Workspace — Scaling to 10,000 Active Job Seekers</div>
    <div class="meta-grid">
      <div class="meta-item"><strong>COORDINATION TEAM</strong>Strategic Swarm (`growth_lead`, `monetization_pm`)</div>
      <div class="meta-item"><strong>CORE MISSION</strong>Invert 75% ATS Rejection Rate</div>
      <div class="meta-item"><strong>TARGET TIMELINE</strong>90 Days (Q4 2026 - Q1 2027)</div>
      <div class="meta-item"><strong>DESIGN AESTHETIC</strong>Nordic Yellow Engine (&lt;100ms)</div>
    </div>
  </div>

  <!-- Key Metrics Strip -->
  <div class="metrics-strip">
    <div class="metric-card">
      <div class="metric-value">75%+</div>
      <div class="metric-label">Resumes Filtered by ATS</div>
    </div>
    <div class="metric-card accent">
      <div class="metric-value">10,000</div>
      <div class="metric-label">Target Job Seekers</div>
    </div>
    <div class="metric-card">
      <div class="metric-value">90.9%</div>
      <div class="metric-label">Net Profit Margin</div>
    </div>
    <div class="metric-card accent">
      <div class="metric-value">&lt; 100ms</div>
      <div class="metric-label">UI Processing Latency</div>
    </div>
  </div>

  <h2 class="section-title">🧭 1. Executive Summary & Market Problem</h2>
  <p>The modern job search is structurally asymmetric. Over <strong>75% of candidate resumes are filtered out</strong> by enterprise Applicant Tracking Systems (ATS) like Workday, Taleo, Greenhouse, and Lever before human hiring managers ever see them. Candidates face black-box algorithms while blindly submitting hundreds of applications.</p>

  <!-- INFOGRAPHIC 1: ARCHITECTURE FUNNEL SVG -->
  <div class="infographic-box">
    <div class="infographic-header">
      <span>INFOGRAPHIC 1.1: END-TO-END STRATEGIC SYSTEM ARCHITECTURE</span>
      <span style="font-weight: 500; font-size: 8pt; color: #64748B;">paniund Core Engine</span>
    </div>
    <svg viewBox="0 0 760 210" xmlns="http://www.w3.org/2000/svg">
      <!-- Background Panels -->
      <rect x="5" y="10" width="235" height="190" rx="8" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.5" />
      <rect x="260" y="10" width="240" height="190" rx="8" fill="#EFF6FF" stroke="#93C5FD" stroke-width="1.5" />
      <rect x="520" y="10" width="235" height="190" rx="8" fill="#FFFDF0" stroke="#FDE047" stroke-width="1.5" />

      <!-- Headers -->
      <rect x="5" y="10" width="235" height="32" rx="8" fill="#334155" />
      <rect x="5" y="34" width="235" height="8" fill="#334155" />
      <text x="122" y="31" fill="#FFFFFF" font-size="10" font-weight="700" text-anchor="middle">1. TOP-OF-FUNNEL INFLOW</text>

      <rect x="260" y="10" width="240" height="32" rx="8" fill="#003399" />
      <rect x="260" y="34" width="240" height="8" fill="#003399" />
      <text x="380" y="31" fill="#FFFFFF" font-size="10" font-weight="700" text-anchor="middle">2. PANIUND CORE ENGINE</text>

      <rect x="520" y="10" width="235" height="32" rx="8" fill="#D4A800" />
      <rect x="520" y="34" width="235" height="8" fill="#D4A800" />
      <text x="637" y="31" fill="#0F172A" font-size="10" font-weight="800" text-anchor="middle">3. MONETIZE &amp; RETAIN</text>

      <!-- Step 1 Items -->
      <rect x="18" y="52" width="208" height="28" rx="5" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="28" y="70" font-size="9" fill="#1E293B" font-weight="600">🌐 Programmatic SEO (500+ Pages)</text>

      <rect x="18" y="86" width="208" height="28" rx="5" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="28" y="104" font-size="9" fill="#1E293B" font-weight="600">🔥 Viral Social (Roast / Reels / LI)</text>

      <rect x="18" y="120" width="208" height="28" rx="5" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="28" y="138" font-size="9" fill="#1E293B" font-weight="600">🎯 Free Resume Roast Micro-Tool</text>

      <rect x="18" y="154" width="208" height="28" rx="5" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="28" y="172" font-size="9" fill="#1E293B" font-weight="600">🧩 Chrome Web Store Clipper</text>

      <!-- Step 2 Items -->
      <rect x="275" y="52" width="210" height="28" rx="5" fill="#FFFFFF" stroke="#BFDBFE" />
      <text x="285" y="70" font-size="9" fill="#003399" font-weight="700">⚡ Tier-4 Parsing (unpdf + PDF.js)</text>

      <rect x="275" y="86" width="210" height="28" rx="5" fill="#FFFFFF" stroke="#BFDBFE" />
      <text x="285" y="104" font-size="9" fill="#003399" font-weight="700">📊 Dimensional Gap Audit (0-100)</text>

      <rect x="275" y="120" width="210" height="28" rx="5" fill="#FFFFFF" stroke="#BFDBFE" />
      <text x="285" y="138" font-size="9" fill="#003399" font-weight="700">🌍 GCC &amp; Global Portal Parsing</text>

      <rect x="275" y="154" width="210" height="28" rx="5" fill="#FFFFFF" stroke="#BFDBFE" />
      <text x="285" y="172" font-size="9" fill="#003399" font-weight="700">🤖 24/7 n8n Radar &amp; Email Mover</text>

      <!-- Step 3 Items -->
      <rect x="535" y="52" width="205" height="28" rx="5" fill="#FFFFFF" stroke="#FEF08A" />
      <text x="545" y="70" font-size="9" fill="#854D0E" font-weight="700">🎁 Free Forever Explorer Hook</text>

      <rect x="535" y="86" width="205" height="28" rx="5" fill="#FFFFFF" stroke="#FEF08A" />
      <text x="545" y="104" font-size="9" fill="#854D0E" font-weight="700">⚡ 7-Day ($7) / 28-Day ($19) Passes</text>

      <rect x="535" y="120" width="205" height="28" rx="5" fill="#FFFFFF" stroke="#FEF08A" />
      <text x="545" y="138" font-size="9" fill="#854D0E" font-weight="700">⏰ Daily n8n Habit Alerts</text>

      <rect x="535" y="154" width="205" height="28" rx="5" fill="#FFFFFF" stroke="#FEF08A" />
      <text x="545" y="172" font-size="9" fill="#854D0E" font-weight="700">🔄 "Hired!" Peer Gift Flywheel</text>

      <!-- Connectors / Arrows -->
      <path d="M 240 105 L 260 105" stroke="#003399" stroke-width="2.5" marker-end="url(#arrow)" />
      <path d="M 500 105 L 520 105" stroke="#003399" stroke-width="2.5" marker-end="url(#arrow)" />
      
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#003399" />
        </marker>
      </defs>
    </svg>
  </div>

  <h2 class="section-title">🛡️ 2. Core USP & Competitive Moat Matrix</h2>
  <p>Competitors either force users into predatory $50+/quarter paywalls (Jobscan) or deploy dangerous spam bots that cause LinkedIn account bans (LazyApply). <strong>paniund</strong> creates an unassailable quad-pillar moat:</p>

  <table>
    <thead>
      <tr>
        <th style="width: 32%;">Capability / Feature Dimension</th>
        <th style="width: 17%; background: #002266; color: #FFDA1A;">paniund</th>
        <th style="width: 13%;">Jobscan</th>
        <th style="width: 13%;">Teal</th>
        <th style="width: 12%;">Rezi</th>
        <th style="width: 13%;">LazyApply</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Parsing Engine (`unpdf` + CMap kerning)</strong></td>
        <td><span class="tag-green">Tier-4 Resilient</span></td>
        <td><span class="tag-red">Legacy</span></td>
        <td><span class="tag-yellow">Basic Regex</span></td>
        <td><span class="tag-yellow">Builder only</span></td>
        <td><span class="tag-red">None</span></td>
      </tr>
      <tr>
        <td><strong>Multi-Column &amp; Kerning PDF Safety</strong></td>
        <td><span class="tag-green">100% Intact</span></td>
        <td><span class="tag-red">Garbled Text</span></td>
        <td><span class="tag-red">Drops Columns</span></td>
        <td><span class="tag-yellow">Partial</span></td>
        <td><span class="tag-red">N/A</span></td>
      </tr>
      <tr>
        <td><strong>GCC Hubs (Bayt.com &amp; NaukriGulf)</strong></td>
        <td><span class="tag-green">Native 1-Click</span></td>
        <td><span class="tag-red">Unsupported</span></td>
        <td><span class="tag-red">Unsupported</span></td>
        <td><span class="tag-red">Unsupported</span></td>
        <td><span class="tag-red">Unsupported</span></td>
      </tr>
      <tr>
        <td><strong>24/7 Autonomous Background Radar (n8n)</strong></td>
        <td><span class="tag-green">Native Cloud</span></td>
        <td><span class="tag-red">None</span></td>
        <td><span class="tag-red">None</span></td>
        <td><span class="tag-red">None</span></td>
        <td><span class="tag-red">None</span></td>
      </tr>
      <tr>
        <td><strong>Recruiter Email Auto-Pipeline Mover</strong></td>
        <td><span class="tag-green">Included</span></td>
        <td><span class="tag-red">None</span></td>
        <td><span class="tag-red">None</span></td>
        <td><span class="tag-red">None</span></td>
        <td><span class="tag-red">None</span></td>
      </tr>
      <tr>
        <td><strong>Telegram Instant Notification Push</strong></td>
        <td><span class="tag-green">Included</span></td>
        <td><span class="tag-red">None</span></td>
        <td><span class="tag-red">None</span></td>
        <td><span class="tag-red">None</span></td>
        <td><span class="tag-red">None</span></td>
      </tr>
      <tr>
        <td><strong>Pricing Model</strong></td>
        <td><span class="tag-green">$7 Sprint Pass</span></td>
        <td><span class="tag-red">$50-$90 / Qtr</span></td>
        <td><span class="tag-red">$29-$36 / Mo</span></td>
        <td><span class="tag-yellow">$29 / Mo</span></td>
        <td><span class="tag-red">$99-$250</span></td>
      </tr>
      <tr>
        <td><strong>Account Safety &amp; Anti-Ban Guarantee</strong></td>
        <td><span class="tag-green">100% Safe</span></td>
        <td><span class="tag-green">Safe</span></td>
        <td><span class="tag-green">Safe</span></td>
        <td><span class="tag-green">Safe</span></td>
        <td><span class="tag-red">High Ban Risk</span></td>
      </tr>
    </tbody>
  </table>

  <!-- Page Break to Page 2 -->
  <div class="page-break"></div>

  <!-- ================= PAGE 2 ================= -->
  <h2 class="section-title">📱 3. Viral Social Media Content Engine</h2>
  <p>To acquire the first 10,000 job seekers at zero paid ad spend, <strong>paniund</strong> executes a unified organic content flywheel centered around genuine ATS education and hilarious yet brutal resume audits.</p>

  <!-- INFOGRAPHIC 2: CONTENT FLYWHEEL SVG -->
  <div class="infographic-box">
    <div class="infographic-header">
      <span>INFOGRAPHIC 3.1: THE MULTI-PLATFORM CONTENT REPURPOSING FLYWHEEL</span>
      <span style="font-weight: 500; font-size: 8pt; color: #64748B;">1 Ingestion -> 5 Viral Assets</span>
    </div>
    <svg viewBox="0 0 760 180" xmlns="http://www.w3.org/2000/svg">
      <!-- Center Hub -->
      <circle cx="160" cy="90" r="65" fill="#003399" stroke="#FFDA1A" stroke-width="4" />
      <text x="160" y="80" fill="#FFFFFF" font-size="10" font-weight="700" text-anchor="middle">1 ANONYMIZED</text>
      <text x="160" y="94" fill="#FFDA1A" font-size="11" font-weight="800" text-anchor="middle">RESUME AUDIT</text>
      <text x="160" y="108" fill="#E2E8F0" font-size="8.5" text-anchor="middle">Community Request</text>

      <!-- Radiating Branches -->
      <!-- Branch 1: YouTube -->
      <path d="M 225 65 L 340 30" stroke="#003399" stroke-width="2" />
      <rect x="340" y="14" width="390" height="28" rx="6" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="350" y="32" font-size="9" font-weight="700" fill="#EF4444">▶ YouTube (Longform 8-10m)</text>
      <text x="520" y="32" font-size="8.5" fill="#64748B">In-depth ATS parse demo &amp; line-by-line rewrite</text>

      <!-- Branch 2: TikTok & Shorts -->
      <path d="M 225 80 L 340 68" stroke="#003399" stroke-width="2" />
      <rect x="340" y="52" width="390" height="28" rx="6" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="350" y="70" font-size="9" font-weight="700" fill="#0F172A">⚡ TikTok &amp; IG Reels (30s)</text>
      <text x="500" y="70" font-size="8.5" fill="#64748B">"Roasting Bad Resumes Until You Get Hired" (Humor + Proof)</text>

      <!-- Branch 3: LinkedIn Carousel -->
      <path d="M 225 95 L 340 106" stroke="#003399" stroke-width="2" />
      <rect x="340" y="90" width="390" height="28" rx="6" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="350" y="108" font-size="9" font-weight="700" fill="#0A66C2">💼 LinkedIn PDF Carousel (6 Slides)</text>
      <text x="535" y="108" font-size="8.5" fill="#64748B">Why a Senior Dev scored 34/100 on Workday</text>

      <!-- Branch 4: X / Twitter & Reddit -->
      <path d="M 225 110 L 340 144" stroke="#003399" stroke-width="2" />
      <rect x="340" y="128" width="390" height="28" rx="6" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="350" y="146" font-size="9" font-weight="700" fill="#0284C7">🧵 X Thread &amp; r/resumes Teardown</text>
      <text x="530" y="146" font-size="8.5" fill="#64748B">Build-in-public stats &amp; high-utility feedback</text>
    </svg>
  </div>

  <h3 class="subsection-title">Viral Content Series Formats</h3>
  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
    <div style="background: #F8FAFC; border: 1px solid #E2E8F0; padding: 10px; border-radius: 6px;">
      <strong style="color: #003399; font-size: 9.5pt;">Series A: "Roasting Bad Resumes" (TikTok/Shorts)</strong>
      <p style="font-size: 8.5pt; margin-top: 4px; margin-bottom: 0;"><strong>The Hook:</strong> <em>"Bro put 'Hardworking coffee enthusiast' under summary... Workday sent this straight to the furnace in 0.4s."</em><br>
      <strong>Transformation:</strong> Show paniund 1-click upgrade converting duties into quantifiable business metrics ($1.4M saved, 38% latency drop).</p>
    </div>
    <div style="background: #F8FAFC; border: 1px solid #E2E8F0; padding: 10px; border-radius: 6px;">
      <strong style="color: #003399; font-size: 9.5pt;">Series B: "ATS Teardowns" (LinkedIn / IG)</strong>
      <p style="font-size: 8.5pt; margin-top: 4px; margin-bottom: 0;"><strong>Visual:</strong> Low score proof (34/100) -> Slide 2-4 reveals 3 hidden killers (tables merging columns, missing Llama/PyTorch tokens) -> Slide 5: The clean 94/100 version with actionable checklist.</p>
    </div>
  </div>

  <h2 class="section-title">💰 4. Pricing Strategy &amp; Hyper-Efficient Unit Economics</h2>
  <p>Job seekers operate in acute financial stress. Standard open-ended SaaS subscriptions trigger heavy cart drop-off. <strong>paniund introduces transparent Sprint Passes:</strong></p>

  <!-- Pricing Cards Grid -->
  <div class="pricing-grid">
    <div class="pricing-card">
      <div class="pricing-card-header">
        <div class="pricing-tier-name">FREE EXPLORER</div>
        <div class="pricing-price">$0 <span>/ forever</span></div>
      </div>
      <ul class="pricing-features">
        <li>3 Full ATS Audits / Month</li>
        <li>Unlimited Jobs Clipped in CRM</li>
        <li>6-Stage Drag &amp; Drop Kanban</li>
        <li>Baseline Parser Compatibility</li>
      </ul>
    </div>

    <div class="pricing-card">
      <div class="pricing-card-header">
        <div class="pricing-tier-name">7-DAY SPRINT PASS</div>
        <div class="pricing-price">$7 <span>/ one-time</span></div>
      </div>
      <ul class="pricing-features">
        <li>Unlimited ATS Scans (7 Days)</li>
        <li>15 Tailored AI Cover Letters</li>
        <li>30 AI Bullet Rewrites</li>
        <li>7 Days Recruiter Email Sync</li>
        <li><strong>No recurring billing trap</strong></li>
      </ul>
    </div>

    <div class="pricing-card featured">
      <div style="background: #003399; color: #FFDA1A; font-size: 7pt; font-weight: 800; text-align: center; border-radius: 3px; padding: 2px; margin-bottom: 6px;">MOST POPULAR</div>
      <div class="pricing-card-header">
        <div class="pricing-tier-name">28-DAY JOB HUNT PASS</div>
        <div class="pricing-price">$19 <span>/ month or pass</span></div>
      </div>
      <ul class="pricing-features">
        <li>Unlimited Audits &amp; Gap Analysis</li>
        <li>60 Tailored AI Cover Letters</li>
        <li>150 AI Metric Bullet Rewrites</li>
        <li>Full 24/7 n8n Automation Engine</li>
        <li>Telegram Morning Job Radar</li>
        <li><strong>1-Click Pause Guarantee</strong></li>
      </ul>
    </div>

    <div class="pricing-card">
      <div class="pricing-card-header">
        <div class="pricing-tier-name">PRO QUARTERLY</div>
        <div class="pricing-price">$45 <span>/ 3 months</span></div>
      </div>
      <ul class="pricing-features">
        <li>$15/mo Effective Rate</li>
        <li>All 28-Day Pro Features</li>
        <li>Priority DeepSeek Model Routing</li>
        <li>Executive Career Pivot Review</li>
        <li>VIP Founder Telegram Support</li>
      </ul>
    </div>
  </div>

  <!-- INFOGRAPHIC 3: UNIT ECONOMICS WATERFALL SVG -->
  <div class="infographic-box">
    <div class="infographic-header">
      <span>INFOGRAPHIC 4.1: UNIT ECONOMICS ON $19 PASS (90.9% NET PROFIT)</span>
      <span style="font-weight: 500; font-size: 8pt; color: #059669; font-weight: 700;">$17.28 Net Margin / User</span>
    </div>
    <svg viewBox="0 0 760 120" xmlns="http://www.w3.org/2000/svg">
      <!-- Full Revenue Bar -->
      <rect x="10" y="25" width="740" height="30" rx="5" fill="#E2E8F0" />
      <!-- Profit Segment -->
      <rect x="10" y="25" width="672" height="30" rx="5" fill="#003399" />
      <rect x="682" y="25" width="68" height="30" rx="0" fill="#EF4444" />

      <!-- Labels on Bar -->
      <text x="340" y="44" fill="#FFFFFF" font-size="11" font-weight="800" text-anchor="middle">NET PROFIT MARGIN: 90.9% ($17.28 Profit)</text>
      <text x="716" y="44" fill="#FFFFFF" font-size="8.5" font-weight="700" text-anchor="middle">COGS $1.72</text>

      <!-- Cost Breakdown Markers -->
      <text x="10" y="75" font-size="8" fill="#475569">📄 15 Scans (unpdf client): $0.12</text>
      <text x="180" y="75" font-size="8" fill="#475569">✍️ 60 Cover Letters (DeepSeek): $0.48</text>
      <text x="365" y="75" font-size="8" fill="#475569">🎯 150 AI Bullets: $0.18</text>
      <text x="480" y="75" font-size="8" fill="#475569">🗄️ Neon DB: $0.08</text>
      <text x="580" y="75" font-size="8" fill="#475569">💳 Stripe Fee: $0.85</text>

      <!-- Key Callout -->
      <rect x="10" y="90" width="740" height="22" rx="4" fill="#ECFDF5" stroke="#A7F3D0" />
      <text x="380" y="105" fill="#065F46" font-size="8.5" font-weight="700" text-anchor="middle">💡 Client-side document parsing + DeepSeek low token inference unlocks an unbeatable 90.9% software margin.</text>
    </svg>
  </div>

  <!-- Page Break to Page 3 -->
  <div class="page-break"></div>

  <!-- ================= PAGE 3 ================= -->
  <h2 class="section-title">🔄 5. Solving Terminal Churn: The "Hired!" Alumni Flywheel</h2>
  <p>In standard job apps, landing an offer kills customer lifetime value. <strong>paniund inverts this</strong> into an organic, virally compounding customer acquisition channel ($K \approx 0.4$ loop):</p>

  <!-- INFOGRAPHIC 4: ALUMNI FLYWHEEL SVG -->
  <div class="infographic-box">
    <div class="infographic-header">
      <span>INFOGRAPHIC 5.1: THE "HIRED!" ALUMNI RETENTION &amp; REFERRAL FLYWHEEL</span>
      <span style="font-weight: 500; font-size: 8pt; color: #64748B;">From Churn to Compounding Growth</span>
    </div>
    <svg viewBox="0 0 760 160" xmlns="http://www.w3.org/2000/svg">
      <!-- Step 1 -->
      <rect x="10" y="20" width="130" height="120" rx="6" fill="#F8FAFC" stroke="#003399" stroke-width="1.5" />
      <circle cx="75" cy="48" r="16" fill="#003399" />
      <text x="75" y="53" fill="#FFFFFF" font-size="12" font-weight="800" text-anchor="middle">1</text>
      <text x="75" y="80" font-size="9" font-weight="700" fill="#003399" text-anchor="middle">OFFER LANDED</text>
      <text x="75" y="96" font-size="7.5" fill="#475569" text-anchor="middle">User moves card to</text>
      <text x="75" y="108" font-size="7.5" fill="#475569" text-anchor="middle">'Offer' column</text>
      <text x="75" y="126" font-size="8" fill="#059669" font-weight="700" text-anchor="middle">🎉 Confetti Burst</text>

      <!-- Arrow 1-2 -->
      <path d="M 140 80 L 160 80" stroke="#003399" stroke-width="2" marker-end="url(#arrow)" />

      <!-- Step 2 -->
      <rect x="160" y="20" width="175" height="120" rx="6" fill="#F8FAFC" stroke="#CBD5E1" />
      <circle cx="247" cy="48" r="16" fill="#334155" />
      <text x="247" y="53" fill="#FFFFFF" font-size="12" font-weight="800" text-anchor="middle">2</text>
      <text x="247" y="80" font-size="9" font-weight="700" fill="#0F172A" text-anchor="middle">LINKEDIN CELEBRATION</text>
      <text x="247" y="96" font-size="7.5" fill="#475569" text-anchor="middle">1-Click pre-written post</text>
      <text x="247" y="108" font-size="7.5" fill="#475569" text-anchor="middle">sharing success story</text>
      <text x="247" y="126" font-size="8" fill="#0284C7" font-weight="700" text-anchor="middle">📢 Network Inflow</text>

      <!-- Arrow 2-3 -->
      <path d="M 335 80 L 355 80" stroke="#003399" stroke-width="2" marker-end="url(#arrow)" />

      <!-- Step 3 -->
      <rect x="355" y="20" width="180" height="120" rx="6" fill="#FFFBEB" stroke="#D4A800" stroke-width="1.5" />
      <circle cx="445" cy="48" r="16" fill="#D4A800" />
      <text x="445" y="53" fill="#0F172A" font-size="12" font-weight="800" text-anchor="middle">3</text>
      <text x="445" y="80" font-size="9" font-weight="700" fill="#854D0E" text-anchor="middle">PEER GIFT LOOP</text>
      <text x="445" y="96" font-size="7.5" fill="#713F12" text-anchor="middle">Candidate gifts 1 free</text>
      <text x="445" y="108" font-size="7.5" fill="#713F12" text-anchor="middle">month Pro to a friend</text>
      <text x="445" y="126" font-size="8" fill="#B45309" font-weight="800" text-anchor="middle">🎁 Viral K = 0.4</text>

      <!-- Arrow 3-4 -->
      <path d="M 535 80 L 555 80" stroke="#003399" stroke-width="2" marker-end="url(#arrow)" />

      <!-- Step 4 -->
      <rect x="555" y="20" width="195" height="120" rx="6" fill="#ECFDF5" stroke="#059669" stroke-width="1.5" />
      <circle cx="652" cy="48" r="16" fill="#059669" />
      <text x="652" y="53" fill="#FFFFFF" font-size="12" font-weight="800" text-anchor="middle">4</text>
      <text x="652" y="80" font-size="9" font-weight="700" fill="#065F46" text-anchor="middle">CAREER CAPITAL MODE</text>
      <text x="652" y="96" font-size="7.5" fill="#047857" text-anchor="middle">Passive $3.99/mo or $29/yr</text>
      <text x="652" y="108" font-size="7.5" fill="#047857" text-anchor="middle">Salary benchmarks &amp; promos</text>
      <text x="652" y="126" font-size="8" fill="#059669" font-weight="800" text-anchor="middle">🌱 High LTV Retention</text>
    </svg>
  </div>

  <h2 class="section-title">🗺️ 6. Phased Geographic Expansion Roadmap</h2>
  <p>Rather than burning budget competing head-to-head against incumbents in Silicon Valley first, <strong>paniund expands through high-converting expat &amp; tech corridors:</strong></p>

  <!-- INFOGRAPHIC 5: GEO EXPANSION TIMELINE SVG -->
  <div class="infographic-box">
    <div class="infographic-header">
      <span>INFOGRAPHIC 6.1: FOUR-STAGE REGIONAL ROLLOUT TIMELINE</span>
      <span style="font-weight: 500; font-size: 8pt; color: #64748B;">GCC -> India -> North America -> Global</span>
    </div>
    <svg viewBox="0 0 760 140" xmlns="http://www.w3.org/2000/svg">
      <!-- Horizontal Base Axis -->
      <line x1="30" y1="70" x2="730" y2="70" stroke="#CBD5E1" stroke-width="4" stroke-linecap="round" />

      <!-- Phase 1 -->
      <circle cx="70" cy="70" r="14" fill="#003399" />
      <text x="70" y="75" fill="#FFFFFF" font-size="9" font-weight="800" text-anchor="middle">P1</text>
      <rect x="15" y="10" width="110" height="42" rx="5" fill="#F1F5F9" stroke="#93C5FD" />
      <text x="70" y="26" font-size="8" font-weight="700" fill="#003399" text-anchor="middle">PHASE 1: GCC BEACH</text>
      <text x="70" y="40" font-size="7" fill="#475569" text-anchor="middle">UAE, KSA (Bayt / NaukriGulf)</text>
      <text x="70" y="98" font-size="7.5" font-weight="600" fill="#64748B" text-anchor="middle">Weeks 1 - 4</text>

      <!-- Phase 2 -->
      <circle cx="270" cy="70" r="14" fill="#003399" />
      <text x="270" y="75" fill="#FFFFFF" font-size="9" font-weight="800" text-anchor="middle">P2</text>
      <rect x="210" y="10" width="120" height="42" rx="5" fill="#F1F5F9" stroke="#93C5FD" />
      <text x="270" y="26" font-size="8" font-weight="700" fill="#003399" text-anchor="middle">PHASE 2: INDIA TECH</text>
      <text x="270" y="40" font-size="7" fill="#475569" text-anchor="middle">Bengaluru, Hyd (₹499 PPP)</text>
      <text x="270" y="98" font-size="7.5" font-weight="600" fill="#64748B" text-anchor="middle">Weeks 5 - 8</text>

      <!-- Phase 3 -->
      <circle cx="490" cy="70" r="14" fill="#003399" />
      <text x="490" y="75" fill="#FFFFFF" font-size="9" font-weight="800" text-anchor="middle">P3</text>
      <rect x="425" y="10" width="130" height="42" rx="5" fill="#F1F5F9" stroke="#93C5FD" />
      <text x="490" y="26" font-size="8" font-weight="700" fill="#003399" text-anchor="middle">PHASE 3: US / UK / CAN</text>
      <text x="490" y="40" font-size="7" fill="#475569" text-anchor="middle">Workday/Greenhouse Tech</text>
      <text x="490" y="98" font-size="7.5" font-weight="600" fill="#64748B" text-anchor="middle">Weeks 9 - 14</text>

      <!-- Phase 4 -->
      <circle cx="690" cy="70" r="14" fill="#059669" />
      <text x="690" y="75" fill="#FFFFFF" font-size="9" font-weight="800" text-anchor="middle">P4</text>
      <rect x="630" y="10" width="120" height="42" rx="5" fill="#ECFDF5" stroke="#A7F3D0" />
      <text x="690" y="26" font-size="8" font-weight="700" fill="#065F46" text-anchor="middle">PHASE 4: GLOBAL OPEN</text>
      <text x="690" y="40" font-size="7" fill="#047857" text-anchor="middle">Multilingual + Autonomous</text>
      <text x="690" y="98" font-size="7.5" font-weight="600" fill="#059669" text-anchor="middle">Weeks 15+</text>
    </svg>
  </div>

  <h2 class="section-title">📅 7. 90-Day Execution Timeline &amp; Key KPIs</h2>
  <table>
    <thead>
      <tr>
        <th>Milestone Timeline</th>
        <th>Target Active Users</th>
        <th>Target Paid Conversions</th>
        <th>Projected MRR</th>
        <th>Core Product Deliverables</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Day 30 (Foundation)</strong></td>
        <td>500 Candidates</td>
        <td>35 Sprint Passes</td>
        <td>$500+</td>
        <td>Closed beta (200 users), n8n cloud runner, viral `paniund.com/roast` micro-tool.</td>
      </tr>
      <tr>
        <td><strong>Day 60 (Expansion)</strong></td>
        <td>3,000 Candidates</td>
        <td>180 Sprint Passes</td>
        <td>$2,200+</td>
        <td>Programmatic SEO (500 pages), India Razorpay PPP (₹499 INR), Bayt &amp; Naukri extension.</td>
      </tr>
      <tr>
        <td><strong>Day 90 (Domination)</strong></td>
        <td>10,000 Candidates</td>
        <td>550+ Sprint Passes</td>
        <td>$5,000+</td>
        <td>Product Hunt &amp; Chrome Store featured, AI Interview STAR simulator, Alumni gift loops.</td>
      </tr>
    </tbody>
  </table>

  <!-- Footer -->
  <div class="doc-footer">
    <span>paniund — Autonomous Career Command Center</span>
    <span>Generated November 2026</span>
    <span>https://paniund.com</span>
  </div>

</body>
</html>
"""

html_file_path = "c:\\Users\\afsal\\Desktop\\work\\ats-resume-optimizer\\scripts\\paniund-master-growth-plan.html"
pdf_artifact_path = "C:\\Users\\afsal\\.gemini\\antigravity\\brain\\a9b9f472-ae1f-41dc-b1e2-97aa29705418\\paniund-master-growth-plan.pdf"
pdf_workspace_path = "c:\\Users\\afsal\\Desktop\\work\\ats-resume-optimizer\\paniund-master-growth-plan.pdf"

with open(html_file_path, "w", encoding="utf-8") as f:
    f.write(html_content)

print(f"HTML written to {html_file_path}")

chrome_exe = "C:\\Program Files\\Google\Chrome\\Application\\chrome.exe"
cmd = [
    chrome_exe,
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    f"--print-to-pdf={pdf_artifact_path}",
    html_file_path
]

print("Compiling PDF with Chrome...")
result = subprocess.run(cmd, capture_output=True, text=True)
print("Artifact PDF compiled. Exists:", os.path.exists(pdf_artifact_path))

# Also copy/compile to workspace path for user's direct access
cmd_workspace = [
    chrome_exe,
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    f"--print-to-pdf={pdf_workspace_path}",
    html_file_path
]
subprocess.run(cmd_workspace, capture_output=True, text=True)
print("Workspace PDF compiled. Exists:", os.path.exists(pdf_workspace_path))
