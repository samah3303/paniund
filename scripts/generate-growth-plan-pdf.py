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
    margin: 10mm 12mm 10mm 12mm;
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
    line-height: 1.4;
    font-size: 9.5pt;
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
    padding: 18px 22px;
    border-radius: 10px;
    margin-bottom: 14px;
    border-left: 8px solid #FFDA1A;
    box-shadow: 0 4px 12px rgba(0, 51, 153, 0.15);
  }

  .badge-row {
    display: flex;
    gap: 8px;
    margin-bottom: 8px;
  }

  .badge {
    background: rgba(255, 255, 255, 0.15);
    color: #FFDA1A;
    font-size: 8pt;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 20px;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }

  .badge-light {
    background: #FFDA1A;
    color: #002266;
  }

  h1.title {
    margin: 0 0 5px 0;
    font-size: 19pt;
    font-weight: 800;
    letter-spacing: -0.5px;
    color: #ffffff;
  }

  .subtitle {
    font-size: 10.5pt;
    color: #E2E8F0;
    margin-bottom: 10px;
    font-weight: 400;
  }

  .meta-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    background: rgba(0, 0, 0, 0.2);
    padding: 7px 10px;
    border-radius: 6px;
  }

  .meta-item {
    font-size: 7.5pt;
  }

  .meta-item strong {
    color: #FFDA1A;
    display: block;
    margin-bottom: 1px;
  }

  /* Key Metrics Cards */
  .metrics-strip {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-bottom: 14px;
  }

  .metric-card {
    background: #F8FAFC;
    border: 1px solid #E2E8F0;
    border-top: 4px solid #003399;
    padding: 8px 10px;
    border-radius: 8px;
    text-align: center;
  }

  .metric-card.accent {
    border-top-color: #FFDA1A;
    background: #FFFDF0;
  }

  .metric-card.green {
    border-top-color: #059669;
    background: #F0FDF4;
  }

  .metric-value {
    font-size: 15pt;
    font-weight: 800;
    color: #003399;
    line-height: 1.1;
    margin-bottom: 2px;
  }

  .metric-card.green .metric-value {
    color: #059669;
  }

  .metric-label {
    font-size: 7.5pt;
    color: #475569;
    font-weight: 600;
    text-transform: uppercase;
  }

  /* Section Styling */
  h2.section-title {
    font-size: 12.5pt;
    font-weight: 800;
    color: #003399;
    border-bottom: 2px solid #E2E8F0;
    padding-bottom: 4px;
    margin: 12px 0 8px 0;
    display: flex;
    align-items: center;
    gap: 8px;
    page-break-after: avoid;
  }

  h3.subsection-title {
    font-size: 10pt;
    font-weight: 700;
    color: #0F172A;
    margin: 10px 0 5px 0;
    page-break-after: avoid;
  }

  p {
    margin: 0 0 7px 0;
    color: #334155;
    font-size: 9pt;
  }

  /* Cards & Callouts */
  .callout {
    background: #F1F5F9;
    border-left: 4px solid #003399;
    padding: 7px 10px;
    border-radius: 0 6px 6px 0;
    margin-bottom: 10px;
    font-size: 8.5pt;
  }

  .callout-highlight {
    background: #FFFBEB;
    border-left-color: #D4A800;
  }

  .callout-green {
    background: #ECFDF5;
    border-left-color: #059669;
  }

  /* Tables */
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0 12px 0;
    font-size: 7.5pt;
    page-break-inside: avoid;
  }

  th {
    background: #003399;
    color: #ffffff;
    font-weight: 700;
    text-align: left;
    padding: 5px 7px;
    border: 1px solid #003399;
  }

  td {
    padding: 4px 7px;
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
    padding: 2px 5px;
    border-radius: 4px;
    display: inline-block;
  }

  .tag-red {
    background: #FDE8E8;
    color: #9B1C1C;
    padding: 2px 5px;
    border-radius: 4px;
    display: inline-block;
  }

  .tag-yellow {
    background: #FEF08A;
    color: #854D0E;
    padding: 2px 5px;
    border-radius: 4px;
    display: inline-block;
  }

  /* Infographic Containers */
  .infographic-box {
    background: #F8FAFC;
    border: 1px solid #CBD5E1;
    border-radius: 8px;
    padding: 10px;
    margin: 8px 0 12px 0;
    page-break-inside: avoid;
  }

  .infographic-header {
    font-size: 8.5pt;
    font-weight: 800;
    color: #003399;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 6px;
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
    gap: 8px;
    margin: 8px 0 12px 0;
    page-break-inside: avoid;
  }

  .pricing-card {
    border: 1px solid #CBD5E1;
    border-radius: 8px;
    padding: 9px;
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
    padding-bottom: 5px;
    margin-bottom: 5px;
    text-align: center;
  }

  .pricing-tier-name {
    font-size: 8pt;
    font-weight: 800;
    color: #003399;
  }

  .pricing-price {
    font-size: 12pt;
    font-weight: 800;
    color: #0F172A;
    margin: 2px 0;
  }

  .pricing-price span {
    font-size: 7pt;
    font-weight: 500;
    color: #64748B;
  }

  .pricing-features {
    list-style: none;
    padding: 0;
    margin: 0;
    font-size: 7pt;
    color: #475569;
    flex-grow: 1;
  }

  .pricing-features li {
    margin-bottom: 2px;
    padding-left: 11px;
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
    padding-top: 5px;
    margin-top: 10px;
    display: flex;
    justify-content: space-between;
    font-size: 7pt;
    color: #94A3B8;
  }
</style>
</head>
<body>

  <!-- ================= PAGE 1: COVER & SYSTEM ARCHITECTURE ================= -->
  <div class="cover-header">
    <div class="badge-row">
      <span class="badge badge-light">CONFIDENTIAL &amp; STRATEGIC</span>
      <span class="badge">PANIUND.COM</span>
      <span class="badge">PRE-SEED INVESTMENT BLUEPRINT</span>
    </div>
    <h1 class="title">🏛️ Master Growth, Acquisition &amp; Market Domination Blueprint</h1>
    <div class="subtitle">Autonomous Career Command Center &amp; ATS Workspace — Scaling to 10,000+ Active Job Seekers</div>
    <div class="meta-grid">
      <div class="meta-item"><strong>COORDINATION TEAM</strong>Strategic Swarm (`finance`, `growth`, `monetization`)</div>
      <div class="meta-item"><strong>CORE MISSION</strong>Invert 75% ATS Rejection Rate</div>
      <div class="meta-item"><strong>ROUND TARGET</strong>$200k Pre-Seed (12-Mo Runway)</div>
      <div class="meta-item"><strong>UNIT ECONOMICS</strong>LTV/CAC 4.72x · 90.9% Margin</div>
    </div>
  </div>

  <!-- Key Metrics Strip -->
  <div class="metrics-strip">
    <div class="metric-card">
      <div class="metric-value">75%+</div>
      <div class="metric-label">Resumes Filtered by ATS</div>
    </div>
    <div class="metric-card accent">
      <div class="metric-value">10,000+</div>
      <div class="metric-label">Active Candidates (M9)</div>
    </div>
    <div class="metric-card green">
      <div class="metric-value">90.9%</div>
      <div class="metric-label">Gross Software Margin</div>
    </div>
    <div class="metric-card accent">
      <div class="metric-value">Month 8</div>
      <div class="metric-label">Cashflow Break-Even</div>
    </div>
  </div>

  <h2 class="section-title">🧭 1. Executive Summary &amp; Market Problem</h2>
  <p>The modern job search is structurally asymmetric. Over <strong>75% of candidate resumes are filtered out</strong> by enterprise Applicant Tracking Systems (ATS) like Workday, Taleo, Greenhouse, and Lever before human hiring managers ever see them. Candidates face black-box algorithms while blindly submitting hundreds of applications into corporate black holes.</p>

  <!-- INFOGRAPHIC 1: ARCHITECTURE FUNNEL SVG -->
  <div class="infographic-box">
    <div class="infographic-header">
      <span>INFOGRAPHIC 1.1: END-TO-END STRATEGIC SYSTEM ARCHITECTURE</span>
      <span style="font-weight: 500; font-size: 7.5pt; color: #64748B;">paniund Core Engine</span>
    </div>
    <svg viewBox="0 0 760 210" xmlns="http://www.w3.org/2000/svg">
      <rect x="5" y="10" width="235" height="190" rx="8" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.5" />
      <rect x="260" y="10" width="240" height="190" rx="8" fill="#EFF6FF" stroke="#93C5FD" stroke-width="1.5" />
      <rect x="520" y="10" width="235" height="190" rx="8" fill="#FFFDF0" stroke="#FDE047" stroke-width="1.5" />

      <rect x="5" y="10" width="235" height="32" rx="8" fill="#334155" />
      <rect x="5" y="34" width="235" height="8" fill="#334155" />
      <text x="122" y="31" fill="#FFFFFF" font-size="10" font-weight="700" text-anchor="middle">1. TOP-OF-FUNNEL INFLOW</text>

      <rect x="260" y="10" width="240" height="32" rx="8" fill="#003399" />
      <rect x="260" y="34" width="240" height="8" fill="#003399" />
      <text x="380" y="31" fill="#FFFFFF" font-size="10" font-weight="700" text-anchor="middle">2. PANIUND CORE ENGINE</text>

      <rect x="520" y="10" width="235" height="32" rx="8" fill="#D4A800" />
      <rect x="520" y="34" width="235" height="8" fill="#D4A800" />
      <text x="637" y="31" fill="#0F172A" font-size="10" font-weight="800" text-anchor="middle">3. MONETIZE &amp; RETAIN</text>

      <rect x="18" y="52" width="208" height="28" rx="5" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="28" y="70" font-size="9" fill="#1E293B" font-weight="600">🌐 Programmatic SEO (500+ Pages)</text>

      <rect x="18" y="86" width="208" height="28" rx="5" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="28" y="104" font-size="9" fill="#1E293B" font-weight="600">🔥 Viral Social (Roast / Reels / LI)</text>

      <rect x="18" y="120" width="208" height="28" rx="5" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="28" y="138" font-size="9" fill="#1E293B" font-weight="600">🎯 Free Resume Roast Micro-Tool</text>

      <rect x="18" y="154" width="208" height="28" rx="5" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="28" y="172" font-size="9" fill="#1E293B" font-weight="600">🧩 Chrome Web Store Clipper</text>

      <rect x="275" y="52" width="210" height="28" rx="5" fill="#FFFFFF" stroke="#BFDBFE" />
      <text x="285" y="70" font-size="9" fill="#003399" font-weight="700">⚡ Tier-4 Parsing (unpdf + PDF.js)</text>

      <rect x="275" y="86" width="210" height="28" rx="5" fill="#FFFFFF" stroke="#BFDBFE" />
      <text x="285" y="104" font-size="9" fill="#003399" font-weight="700">📊 Dimensional Gap Audit (0-100)</text>

      <rect x="275" y="120" width="210" height="28" rx="5" fill="#FFFFFF" stroke="#BFDBFE" />
      <text x="285" y="138" font-size="9" fill="#003399" font-weight="700">🌍 GCC &amp; Global Portal Parsing</text>

      <rect x="275" y="154" width="210" height="28" rx="5" fill="#FFFFFF" stroke="#BFDBFE" />
      <text x="285" y="172" font-size="9" fill="#003399" font-weight="700">🤖 24/7 n8n Radar &amp; Email Mover</text>

      <rect x="535" y="52" width="205" height="28" rx="5" fill="#FFFFFF" stroke="#FEF08A" />
      <text x="545" y="70" font-size="9" fill="#854D0E" font-weight="700">🎁 Free Forever Explorer Hook</text>

      <rect x="535" y="86" width="205" height="28" rx="5" fill="#FFFFFF" stroke="#FEF08A" />
      <text x="545" y="104" font-size="9" fill="#854D0E" font-weight="700">⚡ 7-Day ($7) / 28-Day ($19) Passes</text>

      <rect x="535" y="120" width="205" height="28" rx="5" fill="#FFFFFF" stroke="#FEF08A" />
      <text x="545" y="138" font-size="9" fill="#854D0E" font-weight="700">⏰ Daily n8n Habit Alerts</text>

      <rect x="535" y="154" width="205" height="28" rx="5" fill="#FFFFFF" stroke="#FEF08A" />
      <text x="545" y="172" font-size="9" fill="#854D0E" font-weight="700">🔄 "Hired!" Peer Gift Flywheel</text>

      <path d="M 240 105 L 260 105" stroke="#003399" stroke-width="2.5" marker-end="url(#arrow)" />
      <path d="M 500 105 L 520 105" stroke="#003399" stroke-width="2.5" marker-end="url(#arrow)" />
      
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#003399" />
        </marker>
      </defs>
    </svg>
  </div>

  <!-- Page Break to Page 2 -->
  <div class="page-break"></div>

  <!-- ================= PAGE 2: CORE USP & COMPETITIVE MATRIX ================= -->
  <h2 class="section-title">🛡️ 2. Core USP &amp; Competitive Moat Matrix</h2>
  <p>Competitors either force users into predatory $50+/quarter paywalls (Jobscan) or deploy dangerous spam bots that cause LinkedIn account bans (LazyApply). <strong>paniund</strong> creates an unassailable quad-pillar defensibility moat:</p>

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

  <!-- Moat Highlights Grid -->
  <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 10px;">
    <div style="background: #F8FAFC; border: 1px solid #CBD5E1; border-top: 3px solid #003399; padding: 8px; border-radius: 6px;">
      <strong style="color: #003399; font-size: 8pt; display: block; margin-bottom: 2px;">1. Tier-4 unpdf Parsing Cascade</strong>
      <p style="font-size: 7pt; margin: 0; color: #475569;">Extracts raw text, glyph kerning arrays, and coordinate bounding boxes directly in browser. 99.2% fidelity across multi-column tech resumes where competitors fail.</p>
    </div>
    <div style="background: #F8FAFC; border: 1px solid #CBD5E1; border-top: 3px solid #D4A800; padding: 8px; border-radius: 6px;">
      <strong style="color: #854D0E; font-size: 8pt; display: block; margin-bottom: 2px;">2. 24/7 Autonomous Radar (n8n)</strong>
      <p style="font-size: 7pt; margin: 0; color: #475569;">Eliminates candidate search fatigue. Runs background cron matching, parses incoming recruiter interview invitations, and advances CRM cards hands-free.</p>
    </div>
    <div style="background: #F8FAFC; border: 1px solid #CBD5E1; border-top: 3px solid #059669; padding: 8px; border-radius: 6px;">
      <strong style="color: #065F46; font-size: 8pt; display: block; margin-bottom: 2px;">3. Regional Beachhead Moat</strong>
      <p style="font-size: 7pt; margin: 0; color: #475569;">Deeply integrated into high-salary expat hubs (Bayt.com &amp; NaukriGulf in Dubai/Riyadh) and Indian tech corridors, completely bypassing saturated US-only competition.</p>
    </div>
  </div>

  <!-- Page Break to Page 3 -->
  <div class="page-break"></div>

  <!-- ================= PAGE 3: VIRAL SOCIAL CONTENT ENGINE ================= -->
  <h2 class="section-title">📱 3. Viral Social Media Content Engine</h2>
  <p>To acquire the first 10,000 job seekers at zero paid ad spend, <strong>paniund</strong> executes a unified organic content flywheel centered around genuine ATS education and hilarious yet brutal resume audits.</p>

  <!-- INFOGRAPHIC 2: CONTENT FLYWHEEL SVG -->
  <div class="infographic-box">
    <div class="infographic-header">
      <span>INFOGRAPHIC 3.1: THE MULTI-PLATFORM CONTENT REPURPOSING FLYWHEEL</span>
      <span style="font-weight: 500; font-size: 7.5pt; color: #64748B;">1 Ingestion -&gt; 5 Viral Assets</span>
    </div>
    <svg viewBox="0 0 760 170" xmlns="http://www.w3.org/2000/svg">
      <circle cx="160" cy="85" r="60" fill="#003399" stroke="#FFDA1A" stroke-width="4" />
      <text x="160" y="75" fill="#FFFFFF" font-size="9.5" font-weight="700" text-anchor="middle">1 ANONYMIZED</text>
      <text x="160" y="89" fill="#FFDA1A" font-size="10.5" font-weight="800" text-anchor="middle">RESUME AUDIT</text>
      <text x="160" y="103" fill="#E2E8F0" font-size="8" text-anchor="middle">Community Request</text>

      <path d="M 220 60 L 340 26" stroke="#003399" stroke-width="2" />
      <rect x="340" y="10" width="390" height="26" rx="5" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="350" y="27" font-size="8.5" font-weight="700" fill="#EF4444">▶ YouTube (Longform 8-10m)</text>
      <text x="515" y="27" font-size="8" fill="#64748B">In-depth ATS parse demo &amp; line-by-line rewrite</text>

      <path d="M 220 75 L 340 64" stroke="#003399" stroke-width="2" />
      <rect x="340" y="48" width="390" height="26" rx="5" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="350" y="65" font-size="8.5" font-weight="700" fill="#0F172A">⚡ TikTok &amp; IG Reels (30s)</text>
      <text x="495" y="65" font-size="8" fill="#64748B">"Roasting Bad Resumes Until You Get Hired" (Humor + Proof)</text>

      <path d="M 220 95 L 340 102" stroke="#003399" stroke-width="2" />
      <rect x="340" y="86" width="390" height="26" rx="5" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="350" y="103" font-size="8.5" font-weight="700" fill="#0A66C2">💼 LinkedIn PDF Carousel (6 Slides)</text>
      <text x="530" y="103" font-size="8" fill="#64748B">Why a Senior Dev scored 34/100 on Workday</text>

      <path d="M 220 110 L 340 140" stroke="#003399" stroke-width="2" />
      <rect x="340" y="124" width="390" height="26" rx="5" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="350" y="141" font-size="8.5" font-weight="700" fill="#0284C7">🧵 X Thread &amp; r/resumes Teardown</text>
      <text x="525" y="141" font-size="8" fill="#64748B">Build-in-public stats &amp; high-utility feedback</text>
    </svg>
  </div>

  <h3 class="subsection-title">Viral Content Series Formats</h3>
  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px;">
    <div style="background: #F8FAFC; border: 1px solid #E2E8F0; padding: 8px; border-radius: 6px;">
      <strong style="color: #003399; font-size: 8pt;">Series A: "Roasting Bad Resumes" (TikTok/Shorts)</strong>
      <p style="font-size: 7pt; margin-top: 2px; margin-bottom: 0;"><strong>The Hook:</strong> <em>"Bro put 'Hardworking coffee enthusiast' under summary... Workday sent this straight to the furnace in 0.4s."</em><br>
      <strong>Transformation:</strong> Show paniund 1-click upgrade converting duties into quantifiable business metrics ($1.4M saved, 38% latency drop).</p>
    </div>
    <div style="background: #F8FAFC; border: 1px solid #E2E8F0; padding: 8px; border-radius: 6px;">
      <strong style="color: #003399; font-size: 8pt;">Series B: "ATS Teardowns" (LinkedIn / IG)</strong>
      <p style="font-size: 7pt; margin-top: 2px; margin-bottom: 0;"><strong>Visual:</strong> Low score proof (34/100) -&gt; Slide 2-4 reveals 3 hidden killers (tables merging columns, missing Llama/PyTorch tokens) -&gt; Slide 5: The clean 94/100 version with actionable checklist.</p>
    </div>
  </div>

  <h3 class="subsection-title">Weekly Multi-Channel Distribution Cadence</h3>
  <table>
    <thead>
      <tr>
        <th style="width: 18%;">Channel</th>
        <th style="width: 14%;">Frequency</th>
        <th style="width: 38%;">Primary Content Format</th>
        <th style="width: 30%;">Call-To-Action (Conversion Hook)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>TikTok / Reels</strong></td>
        <td>5x / Week</td>
        <td>Resume Roast Short (&lt; 45s) with live parser breakdown</td>
        <td>"Get roasted free at paniund.com/roast"</td>
      </tr>
      <tr>
        <td><strong>LinkedIn</strong></td>
        <td>3x / Week</td>
        <td>PDF Carousels: "How Workday Parses 2-Column Resumes"</td>
        <td>"Download the 98/100 ATS template"</td>
      </tr>
      <tr>
        <td><strong>YouTube Shorts</strong></td>
        <td>5x / Week</td>
        <td>Side-by-side: "Before vs After paniund AI bullet rewrite"</td>
        <td>Link in bio for 7-Day Sprint Pass</td>
      </tr>
      <tr>
        <td><strong>Reddit (r/resumes)</strong></td>
        <td>3x / Week</td>
        <td>Value-first manual audits with detailed parsing diagnostic</td>
        <td>Karma authority building &amp; organic DM inflow</td>
      </tr>
    </tbody>
  </table>

  <!-- Page Break to Page 4 -->
  <div class="page-break"></div>

  <!-- ================= PAGE 4: MONETIZATION & UNIT ECONOMICS ================= -->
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
      <div style="background: #003399; color: #FFDA1A; font-size: 6.5pt; font-weight: 800; text-align: center; border-radius: 3px; padding: 2px; margin-bottom: 5px;">MOST POPULAR</div>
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
      <span style="font-weight: 700; font-size: 7.5pt; color: #059669;">$17.28 Net Margin / User</span>
    </div>
    <svg viewBox="0 0 760 115" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="22" width="740" height="28" rx="5" fill="#E2E8F0" />
      <rect x="10" y="22" width="672" height="28" rx="5" fill="#003399" />
      <rect x="682" y="22" width="68" height="28" rx="0" fill="#EF4444" />

      <text x="340" y="40" fill="#FFFFFF" font-size="10" font-weight="800" text-anchor="middle">NET PROFIT MARGIN: 90.9% ($17.28 Profit)</text>
      <text x="716" y="40" fill="#FFFFFF" font-size="8" font-weight="700" text-anchor="middle">COGS $1.72</text>

      <text x="10" y="70" font-size="7.5" fill="#475569">📄 15 Scans (unpdf client): $0.12</text>
      <text x="175" y="70" font-size="7.5" fill="#475569">✍️ 60 Cover Letters (DeepSeek): $0.48</text>
      <text x="360" y="70" font-size="7.5" fill="#475569">🎯 150 AI Bullets: $0.18</text>
      <text x="475" y="70" font-size="7.5" fill="#475569">🗄️ Neon DB: $0.08</text>
      <text x="580" y="70" font-size="7.5" fill="#475569">💳 Stripe Fee: $0.85</text>

      <rect x="10" y="85" width="740" height="20" rx="4" fill="#ECFDF5" stroke="#A7F3D0" />
      <text x="380" y="99" fill="#065F46" font-size="8" font-weight="700" text-anchor="middle">💡 Client-side document parsing + DeepSeek low token inference unlocks an unbeatable 90.9% software margin.</text>
    </svg>
  </div>

  <!-- Purchasing Power Parity (PPP) Callout -->
  <div class="callout callout-highlight" style="margin-top: 8px;">
    <strong style="color: #854D0E;">🌍 Global Purchasing Power Parity (PPP) Strategy:</strong>
    <span style="font-size: 7.5pt; color: #713F12;">
      In India and Southeast Asia, full $19 passes face payment friction. paniund activates localized pricing via Razorpay (₹499 INR / $5.99) with anti-VPN fraud checks. Because marginal LLM inference COGS are only $0.91, paniund sustains an extraordinary <strong>84.8% gross margin</strong> in high-volume emerging tech markets.
    </span>
  </div>

  <!-- Page Break to Page 5 -->
  <div class="page-break"></div>

  <!-- ================= PAGE 5: RETENTION, EXPANSION & 90-DAY ROADMAP ================= -->
  <h2 class="section-title">🔄 5. Solving Terminal Churn: The "Hired!" Alumni Flywheel</h2>
  <p>In standard job apps, landing an offer kills customer lifetime value. <strong>paniund inverts this</strong> into an organic, virally compounding customer acquisition channel ($K \approx 0.4$ loop):</p>

  <!-- INFOGRAPHIC 4: ALUMNI FLYWHEEL SVG -->
  <div class="infographic-box">
    <div class="infographic-header">
      <span>INFOGRAPHIC 5.1: THE "HIRED!" ALUMNI RETENTION &amp; REFERRAL FLYWHEEL</span>
      <span style="font-weight: 500; font-size: 7.5pt; color: #64748B;">From Churn to Compounding Growth</span>
    </div>
    <svg viewBox="0 0 760 145" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="12" width="130" height="120" rx="6" fill="#F8FAFC" stroke="#003399" stroke-width="1.5" />
      <circle cx="75" cy="40" r="14" fill="#003399" />
      <text x="75" y="45" fill="#FFFFFF" font-size="10.5" font-weight="800" text-anchor="middle">1</text>
      <text x="75" y="70" font-size="8" font-weight="700" fill="#003399" text-anchor="middle">OFFER LANDED</text>
      <text x="75" y="86" font-size="7" fill="#475569" text-anchor="middle">User moves card to</text>
      <text x="75" y="98" font-size="7" fill="#475569" text-anchor="middle">'Offer' column</text>
      <text x="75" y="116" font-size="7.5" fill="#059669" font-weight="700" text-anchor="middle">🎉 Confetti Burst</text>

      <path d="M 140 72 L 160 72" stroke="#003399" stroke-width="2" marker-end="url(#arrow)" />

      <rect x="160" y="12" width="175" height="120" rx="6" fill="#F8FAFC" stroke="#003399" stroke-width="1.5" />
      <circle cx="247" cy="40" r="14" fill="#003399" />
      <text x="247" y="45" fill="#FFFFFF" font-size="10.5" font-weight="800" text-anchor="middle">2</text>
      <text x="247" y="70" font-size="8" font-weight="700" fill="#003399" text-anchor="middle">"HIRED!" GRAPHIC</text>
      <text x="247" y="86" font-size="7" fill="#475569" text-anchor="middle">1-click viral image</text>
      <text x="247" y="98" font-size="7" fill="#475569" text-anchor="middle">sharing success story</text>
      <text x="247" y="116" font-size="7.5" fill="#0284C7" font-weight="700" text-anchor="middle">📢 Network Inflow</text>

      <path d="M 335 72 L 355 72" stroke="#003399" stroke-width="2" marker-end="url(#arrow)" />

      <rect x="355" y="12" width="180" height="120" rx="6" fill="#FFFBEB" stroke="#D4A800" stroke-width="1.5" />
      <circle cx="445" cy="40" r="14" fill="#D4A800" />
      <text x="445" y="45" fill="#0F172A" font-size="10.5" font-weight="800" text-anchor="middle">3</text>
      <text x="445" y="70" font-size="8" font-weight="700" fill="#854D0E" text-anchor="middle">PEER GIFT LOOP</text>
      <text x="445" y="86" font-size="7" fill="#713F12" text-anchor="middle">Candidate gifts 1 free</text>
      <text x="445" y="98" font-size="7" fill="#713F12" text-anchor="middle">month Pro to a friend</text>
      <text x="445" y="116" font-size="7.5" fill="#B45309" font-weight="800" text-anchor="middle">🎁 Viral K = 0.4</text>

      <path d="M 535 72 L 555 72" stroke="#003399" stroke-width="2" marker-end="url(#arrow)" />

      <rect x="555" y="12" width="195" height="120" rx="6" fill="#ECFDF5" stroke="#059669" stroke-width="1.5" />
      <circle cx="652" cy="40" r="14" fill="#059669" />
      <text x="652" y="45" fill="#FFFFFF" font-size="10.5" font-weight="800" text-anchor="middle">4</text>
      <text x="652" y="70" font-size="8" font-weight="700" fill="#065F46" text-anchor="middle">CAREER CAPITAL MODE</text>
      <text x="652" y="86" font-size="7" fill="#047857" text-anchor="middle">Passive $3.99/mo or $29/yr</text>
      <text x="652" y="98" font-size="7" fill="#047857" text-anchor="middle">Salary benchmarks &amp; promos</text>
      <text x="652" y="116" font-size="7.5" fill="#059669" font-weight="800" text-anchor="middle">🌱 High LTV Retention</text>
    </svg>
  </div>

  <h2 class="section-title">🗺️ 6. Phased Geographic Expansion Roadmap</h2>
  <p>Rather than burning budget competing head-to-head in Silicon Valley first, <strong>paniund expands through high-converting expat &amp; tech corridors:</strong></p>

  <!-- INFOGRAPHIC 5: GEO EXPANSION TIMELINE SVG -->
  <div class="infographic-box">
    <div class="infographic-header">
      <span>INFOGRAPHIC 6.1: FOUR-STAGE REGIONAL ROLLOUT TIMELINE</span>
      <span style="font-weight: 500; font-size: 7.5pt; color: #64748B;">GCC -&gt; India -&gt; North America -&gt; Global</span>
    </div>
    <svg viewBox="0 0 760 130" xmlns="http://www.w3.org/2000/svg">
      <line x1="30" y1="65" x2="730" y2="65" stroke="#CBD5E1" stroke-width="4" stroke-linecap="round" />

      <circle cx="70" cy="65" r="13" fill="#003399" />
      <text x="70" y="70" fill="#FFFFFF" font-size="8" font-weight="800" text-anchor="middle">P1</text>
      <rect x="15" y="8" width="110" height="38" rx="5" fill="#F1F5F9" stroke="#93C5FD" />
      <text x="70" y="23" font-size="7.5" font-weight="700" fill="#003399" text-anchor="middle">PHASE 1: GCC BEACH</text>
      <text x="70" y="35" font-size="6.5" fill="#475569" text-anchor="middle">UAE, KSA (Bayt / NaukriGulf)</text>
      <text x="70" y="92" font-size="7" font-weight="600" fill="#64748B" text-anchor="middle">Weeks 1 - 4</text>

      <circle cx="270" cy="65" r="13" fill="#003399" />
      <text x="270" y="70" fill="#FFFFFF" font-size="8" font-weight="800" text-anchor="middle">P2</text>
      <rect x="210" y="8" width="120" height="38" rx="5" fill="#F1F5F9" stroke="#93C5FD" />
      <text x="270" y="23" font-size="7.5" font-weight="700" fill="#003399" text-anchor="middle">PHASE 2: INDIA TECH</text>
      <text x="270" y="35" font-size="6.5" fill="#475569" text-anchor="middle">Bengaluru, Hyd (₹499 PPP)</text>
      <text x="270" y="92" font-size="7" font-weight="600" fill="#64748B" text-anchor="middle">Weeks 5 - 8</text>

      <circle cx="490" cy="65" r="13" fill="#003399" />
      <text x="490" y="70" fill="#FFFFFF" font-size="8" font-weight="800" text-anchor="middle">P3</text>
      <rect x="425" y="8" width="130" height="38" rx="5" fill="#F1F5F9" stroke="#93C5FD" />
      <text x="490" y="23" font-size="7.5" font-weight="700" fill="#003399" text-anchor="middle">PHASE 3: US / UK / CAN</text>
      <text x="490" y="35" font-size="6.5" fill="#475569" text-anchor="middle">Workday/Greenhouse Tech</text>
      <text x="490" y="92" font-size="7" font-weight="600" fill="#64748B" text-anchor="middle">Weeks 9 - 14</text>

      <circle cx="690" cy="65" r="13" fill="#059669" />
      <text x="690" y="70" fill="#FFFFFF" font-size="8" font-weight="800" text-anchor="middle">P4</text>
      <rect x="630" y="8" width="120" height="38" rx="5" fill="#ECFDF5" stroke="#A7F3D0" />
      <text x="690" y="23" font-size="7.5" font-weight="700" fill="#065F46" text-anchor="middle">PHASE 4: GLOBAL OPEN</text>
      <text x="690" y="35" font-size="6.5" fill="#047857" text-anchor="middle">Multilingual + Autonomous</text>
      <text x="690" y="92" font-size="7" font-weight="600" fill="#059669" text-anchor="middle">Weeks 15+</text>
    </svg>
  </div>

  <h2 class="section-title">📅 7. 90-Day Execution Timeline &amp; Key KPIs</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 20%;">Milestone Timeline</th>
        <th style="width: 18%;">Target Active Users</th>
        <th style="width: 18%;">Target Paid Passes</th>
        <th style="width: 14%;">Projected MRR</th>
        <th style="width: 30%;">Core Product Deliverables</th>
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

  <!-- Page Break to Page 6 -->
  <div class="page-break"></div>

  <!-- ================= PAGE 6: INVESTMENT REQUIREMENTS & CAPITAL ALLOCATION ================= -->
  <h2 class="section-title">🏛️ 8. Investment Requirements &amp; Capital Allocation ($200k Pre-Seed)</h2>
  
  <!-- Round Highlights Strip -->
  <div class="metrics-strip">
    <div class="metric-card">
      <div class="metric-value">$200,000</div>
      <div class="metric-label">Target Pre-Seed Raise</div>
    </div>
    <div class="metric-card accent">
      <div class="metric-value">12 Months</div>
      <div class="metric-label">Runway to Sustained Profit</div>
    </div>
    <div class="metric-card green">
      <div class="metric-value">4.72x</div>
      <div class="metric-label">Blended LTV / CAC</div>
    </div>
    <div class="metric-card accent">
      <div class="metric-value">Month 8</div>
      <div class="metric-label">Cashflow Break-Even ($18.9k MRR)</div>
    </div>
  </div>

  <div class="callout callout-highlight" style="margin-bottom: 8px;">
    <strong>Round Strategic Thesis:</strong> paniund is raising a <strong>$200,000 USD Pre-Seed round</strong> (Post-Money SAFE or Equity) to capitalize on the structural breakdown of enterprise ATS systems. The round funds 12 months of high-velocity growth, targeting 10,000+ active candidates, cashflow break-even at Month 8, and $42,600+ MRR by Month 12, preserving over $150,000 of liquid cash reserves.
  </div>

  <!-- INFOGRAPHIC 8.1: CAPITAL ALLOCATION BREAKDOWN SVG -->
  <div class="infographic-box">
    <div class="infographic-header">
      <span>INFOGRAPHIC 8.1: CAPITAL ALLOCATION BREAKDOWN ($200,000 PRE-SEED)</span>
      <span style="font-weight: 500; font-size: 7.5pt; color: #003399;">12-Month Runway Allocation</span>
    </div>
    <svg viewBox="0 0 760 185" xmlns="http://www.w3.org/2000/svg">
      <!-- Donut Chart Left (cx=120, cy=92, r=58, stroke-width=28) -->
      <!-- Circumference C = 2 * PI * 58 = 364.42 -->
      <!-- 
        Segment 1 (Eng 35%): len = 127.55, offset = 0
        Segment 2 (Growth 30%): len = 109.33, offset = -127.55
        Segment 3 (Regional 20%): len = 72.88, offset = -236.88
        Segment 4 (Ops 15%): len = 54.66, offset = -309.76
      -->
      <g transform="rotate(-90 120 92)">
        <circle cx="120" cy="92" r="58" fill="none" stroke="#F1F5F9" stroke-width="28" />
        <circle cx="120" cy="92" r="58" fill="none" stroke="#003399" stroke-width="28"
                stroke-dasharray="127.55 364.42" stroke-dashoffset="0" />
        <circle cx="120" cy="92" r="58" fill="none" stroke="#D4A800" stroke-width="28"
                stroke-dasharray="109.33 364.42" stroke-dashoffset="-127.55" />
        <circle cx="120" cy="92" r="58" fill="none" stroke="#059669" stroke-width="28"
                stroke-dasharray="72.88 364.42" stroke-dashoffset="-236.88" />
        <circle cx="120" cy="92" r="58" fill="none" stroke="#475569" stroke-width="28"
                stroke-dasharray="54.66 364.42" stroke-dashoffset="-309.76" />
      </g>
      <!-- Donut Hole Content -->
      <circle cx="120" cy="92" r="43" fill="#FFFFFF" />
      <text x="120" y="86" fill="#002266" font-size="14" font-weight="800" text-anchor="middle">$200,000</text>
      <text x="120" y="97" fill="#64748B" font-size="6.5" font-weight="700" letter-spacing="1" text-anchor="middle">PRE-SEED</text>
      <text x="120" y="108" fill="#059669" font-size="6" font-weight="700" text-anchor="middle">12-MO RUNWAY</text>

      <!-- Right Side: 4 Allocation Category Panels -->
      <!-- Panel 1: Product Engineering (35%) -->
      <rect x="245" y="6" width="505" height="39" rx="5" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1" />
      <rect x="245" y="6" width="5" height="39" rx="2.5" fill="#003399" />
      <text x="258" y="20" font-size="8.5" font-weight="800" fill="#003399">PRODUCT ENGINEERING &amp; DUAL-ENGINE LLM INFRA</text>
      <text x="740" y="20" font-size="9" font-weight="800" fill="#003399" text-anchor="end">$70,000 · 35%</text>
      <rect x="258" y="24" width="477" height="4" rx="2" fill="#E2E8F0" />
      <rect x="258" y="24" width="167" height="4" rx="2" fill="#003399" />
      <text x="258" y="38" font-size="6.5" fill="#475569">Dual Claude 3.5 + DeepSeek router · unpdf kerning parser hardening · Chrome MV3 clipper · n8n cloud cluster</text>

      <!-- Panel 2: Growth & Creators (30%) -->
      <rect x="245" y="50" width="505" height="39" rx="5" fill="#FFFDF0" stroke="#FDE047" stroke-width="1" />
      <rect x="245" y="50" width="5" height="39" rx="2.5" fill="#D4A800" />
      <text x="258" y="64" font-size="8.5" font-weight="800" fill="#854D0E">GROWTH, CREATOR PARTNERSHIPS &amp; SEO FLYWHEEL</text>
      <text x="740" y="64" font-size="9" font-weight="800" fill="#B45309" text-anchor="end">$60,000 · 30%</text>
      <rect x="258" y="68" width="477" height="4" rx="2" fill="#FEF08A" />
      <rect x="258" y="68" width="143" height="4" rx="2" fill="#D4A800" />
      <text x="258" y="82" font-size="6.5" fill="#713F12">30+ TikTok/Reels/LI resume roast sponsorships · 500+ programmatic SEO ATS pages · /roast virality</text>

      <!-- Panel 3: Regional Expansion (20%) -->
      <rect x="245" y="94" width="505" height="39" rx="5" fill="#F0FDF4" stroke="#86EFAC" stroke-width="1" />
      <rect x="245" y="94" width="5" height="39" rx="2.5" fill="#059669" />
      <text x="258" y="108" font-size="8.5" font-weight="800" fill="#065F46">REGIONAL EXPANSION &amp; GTM CORRIDORS (GCC &amp; INDIA)</text>
      <text x="740" y="108" font-size="9" font-weight="800" fill="#059669" text-anchor="end">$40,000 · 20%</text>
      <rect x="258" y="112" width="477" height="4" rx="2" fill="#DCFCE7" />
      <rect x="258" y="112" width="95" height="4" rx="2" fill="#059669" />
      <text x="258" y="126" font-size="6.5" fill="#047857">Bayt.com &amp; NaukriGulf native integrations · India campus bootcamps · Localized ₹499 Razorpay pricing</text>

      <!-- Panel 4: Operations & Legal (15%) -->
      <rect x="245" y="138" width="505" height="39" rx="5" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1" />
      <rect x="245" y="138" width="5" height="39" rx="2.5" fill="#475569" />
      <text x="258" y="152" font-size="8.5" font-weight="800" fill="#334155">OPERATIONS, LEGAL, SOC2 COMPLIANCE &amp; BUFFER</text>
      <text x="740" y="152" font-size="9" font-weight="800" fill="#334155" text-anchor="end">$30,000 · 15%</text>
      <rect x="258" y="156" width="477" height="4" rx="2" fill="#E2E8F0" />
      <rect x="258" y="156" width="71" height="4" rx="2" fill="#475569" />
      <text x="258" y="170" font-size="6.5" fill="#475569">US Delaware C-Corp · GDPR/CCPA privacy compliance · SOC2 preparation · 15% liquid runway cushion</text>
    </svg>
  </div>

  <h3 class="subsection-title">8.2 Detailed Use of Funds &amp; Strategic Deliverables</h3>
  <table>
    <thead>
      <tr>
        <th style="width: 28%;">Allocation Category</th>
        <th style="width: 12%;">Budget</th>
        <th style="width: 10%;">% Share</th>
        <th style="width: 50%;">Strategic Focus &amp; Core Deliverables</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Product Engineering &amp; LLM Infra</strong></td>
        <td>$70,000</td>
        <td>35%</td>
        <td>• Hybrid Dual-Engine Router (Claude 3.5 Sonnet for executive rewrite + DeepSeek V3 for fast keyword tokens).<br>• Hardened Tier-4 `unpdf` kerning parsing cascade (99.2% accuracy across multi-column resumes).<br>• Chrome MV3 Extension updates for Bayt, NaukriGulf, Greenhouse, and Lever 1-click parsing.<br>• Distributed n8n cloud micro-clusters for 24/7 background job matching and recruiter email sync.</td>
      </tr>
      <tr>
        <td><strong>Growth, Creators &amp; SEO Flywheel</strong></td>
        <td>$60,000</td>
        <td>30%</td>
        <td>• 30+ Tech creator &amp; career coach sponsorships (TikTok/Reels/LinkedIn resume roast flywheel).<br>• 500+ Programmatic SEO role &amp; company ATS diagnostic pages (`/ats-score/[role]`).<br>• Scaled micro-tool infrastructure for viral `paniund.com/roast` sharing cards with social badges.<br>• Chrome Web Store App Store Optimization (ASO) for ATS keywords.</td>
      </tr>
      <tr>
        <td><strong>Regional Expansion (GCC &amp; India)</strong></td>
        <td>$40,000</td>
        <td>20%</td>
        <td>• Native Gulf job board integration (Bayt.com &amp; NaukriGulf 1-click clipping) in Dubai, Riyadh, Doha.<br>• India tech corridor partnerships (100xDevs, Scaler, campus career cells) with ₹499 Razorpay pricing.<br>• Corporate pilot bridges connecting high-scoring candidate pools with tech hiring managers.</td>
      </tr>
      <tr>
        <td><strong>Operations, Legal &amp; Buffer</strong></td>
        <td>$30,000</td>
        <td>15%</td>
        <td>• US Delaware C-Corp corporate structuring, cross-border tax compliance, IP assignment.<br>• GDPR &amp; CCPA candidate data protection, SOC2 readiness audit, zero-data-retention AI pipelines.<br>• 15% liquid working capital cushion against cloud spikes or accelerated hiring opportunities.</td>
      </tr>
    </tbody>
  </table>

  <!-- Page Break to Page 7 -->
  <div class="page-break"></div>

  <!-- ================= PAGE 7: FINANCIAL MODEL & INVESTOR ROI ================= -->
  <h2 class="section-title">📊 9. 12-Month Pro-Forma Financial Model &amp; Investor ROI</h2>
  
  <p><strong>paniund achieves operational cashflow break-even at Month 8</strong> ($18,910 gross revenue vs $17,020 total operating costs), generating positive cumulative cashflow and ending Year 1 with <strong>$151,000 cash preserved</strong> (75.5% of raised capital intact).</p>

  <!-- INFOGRAPHIC 8.2: 12-MONTH RUNWAY & MILESTONES -->
  <div class="infographic-box">
    <div class="infographic-header">
      <span>INFOGRAPHIC 9.1: 12-MONTH RUNWAY, CASH PROFILE &amp; FUNDED MILESTONES</span>
      <span style="font-weight: 700; font-size: 7.5pt; color: #D4A800;">⭐ Cashflow Break-Even at Month 8 ($18.9k MRR)</span>
    </div>
    <svg viewBox="0 0 760 148" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="8" width="740" height="135" rx="7" fill="#F8FAFC" stroke="#E2E8F0" />

      <!-- Q1 (Months 1-3) -->
      <rect x="18" y="16" width="172" height="84" rx="5" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2" />
      <rect x="18" y="16" width="172" height="19" rx="5" fill="#003399" />
      <rect x="18" y="30" width="172" height="5" fill="#003399" />
      <text x="104" y="29" fill="#FFFFFF" font-size="8" font-weight="800" text-anchor="middle">M1–M3: FOUNDATION</text>
      <text x="25" y="47" font-size="7" font-weight="700" fill="#003399">🎯 Dual Claude+DeepSeek Live</text>
      <text x="25" y="58" font-size="6.5" fill="#475569">• 200 Closed Beta (2.5x callback)</text>
      <text x="25" y="69" font-size="6.5" fill="#475569">• 250 Programmatic SEO Pages</text>
      <text x="25" y="81" font-size="7" font-weight="700" fill="#059669">📈 $1.5k MRR · 1.2k Users</text>
      <text x="25" y="93" font-size="6.5" fill="#64748B">Cash: $155k ($15k/mo burn)</text>

      <!-- Q2 (Months 4-6) -->
      <rect x="198" y="16" width="172" height="84" rx="5" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2" />
      <rect x="198" y="16" width="172" height="19" rx="5" fill="#003399" />
      <rect x="198" y="30" width="172" height="5" fill="#003399" />
      <text x="284" y="29" fill="#FFFFFF" font-size="8" font-weight="800" text-anchor="middle">M4–M6: REGIONAL SCALE</text>
      <text x="205" y="47" font-size="7" font-weight="700" fill="#003399">🌍 GCC &amp; India Corridors</text>
      <text x="205" y="58" font-size="6.5" fill="#475569">• Bayt &amp; NaukriGulf Clipper</text>
      <text x="205" y="69" font-size="6.5" fill="#475569">• ₹499 Razorpay PPP Activation</text>
      <text x="205" y="81" font-size="7" font-weight="700" fill="#059669">📈 $9.8k MRR · 6.2k Users</text>
      <text x="205" y="93" font-size="6.5" fill="#64748B">Cash: $119k (Burn narrowing)</text>

      <!-- Q3 (Months 7-9) BREAK-EVEN! -->
      <rect x="378" y="16" width="178" height="84" rx="5" fill="#FFFDF0" stroke="#FDE047" stroke-width="2" />
      <rect x="378" y="16" width="178" height="19" rx="5" fill="#D4A800" />
      <rect x="378" y="30" width="178" height="5" fill="#D4A800" />
      <text x="467" y="29" fill="#0F172A" font-size="8" font-weight="800" text-anchor="middle">M7–M9: BREAK-EVEN &amp; 10K</text>
      <text x="385" y="47" font-size="7" font-weight="800" fill="#B45309">⭐ Month 8: Break-Even ($18.9k)</text>
      <text x="385" y="58" font-size="6.5" fill="#713F12">• Cross 10,000 Active Candidates</text>
      <text x="385" y="69" font-size="6.5" fill="#713F12">• 500+ SEO pages indexed</text>
      <text x="385" y="81" font-size="7" font-weight="800" fill="#059669">🚀 Net Cashflow Positive</text>
      <text x="385" y="93" font-size="6.5" fill="#854D0E">Cash Low: $112k (Rebounding!)</text>

      <!-- Q4 (Months 10-12) -->
      <rect x="564" y="16" width="174" height="84" rx="5" fill="#FFFFFF" stroke="#86EFAC" stroke-width="1.5" />
      <rect x="564" y="16" width="174" height="19" rx="5" fill="#059669" />
      <rect x="564" y="30" width="174" height="5" fill="#059669" />
      <text x="651" y="29" fill="#FFFFFF" font-size="8" font-weight="800" text-anchor="middle">M10–M12: EXPANSION</text>
      <text x="571" y="47" font-size="7" font-weight="700" fill="#065F46">🏆 Category Leadership</text>
      <text x="571" y="58" font-size="6.5" fill="#475569">• 28,000 Registered Candidates</text>
      <text x="571" y="69" font-size="6.5" fill="#475569">• Enterprise Talent Bridges</text>
      <text x="571" y="81" font-size="7" font-weight="700" fill="#059669">📈 $42.6k MRR ($512k Run-rate)</text>
      <text x="571" y="93" font-size="7" font-weight="700" fill="#003399">💰 $151k Cash Preserved</text>

      <!-- Cash Runway Trajectory Ribbon -->
      <rect x="18" y="108" width="720" height="25" rx="4" fill="#EFF6FF" stroke="#BFDBFE" />
      <text x="26" y="124" font-size="7.5" font-weight="800" fill="#003399">CASH PROFILE:</text>
      <text x="110" y="124" font-size="7" fill="#334155">M0: <strong>$200k</strong> (Raise)</text>
      <path d="M 170 121 L 195 121" stroke="#93C5FD" stroke-width="1.5" marker-end="url(#arrow-sm)" />
      <text x="205" y="124" font-size="7" fill="#334155">M4: <strong>$141k</strong></text>
      <path d="M 255 121 L 280 121" stroke="#93C5FD" stroke-width="1.5" marker-end="url(#arrow-sm)" />
      <text x="290" y="124" font-size="7" fill="#D4A800" font-weight="700">M8 Trough: <strong>$112k (B/E)</strong></text>
      <path d="M 385 121 L 410 121" stroke="#93C5FD" stroke-width="1.5" marker-end="url(#arrow-sm)" />
      <text x="420" y="124" font-size="7" fill="#059669" font-weight="700">M10: <strong>$123k</strong></text>
      <path d="M 475 121 L 500 121" stroke="#059669" stroke-width="1.5" marker-end="url(#arrow-green)" />
      <text x="510" y="124" font-size="7" fill="#059669" font-weight="800">M12 Year-End: <strong>$151,000 Cash Intact (75.5% Preserved!)</strong></text>

      <defs>
        <marker id="arrow-sm" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#93C5FD" />
        </marker>
        <marker id="arrow-green" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#059669" />
        </marker>
      </defs>
    </svg>
  </div>

  <h3 class="subsection-title">9.2 12-Month Pro-Forma Financial Trajectory</h3>
  <table>
    <thead>
      <tr>
        <th style="width: 22%;">Metric</th>
        <th style="width: 9%;">Month 2</th>
        <th style="width: 9%;">Month 4</th>
        <th style="width: 9%;">Month 6</th>
        <th style="width: 13%; background: #D4A800; color: #0F172A;">Month 8 (B/E)</th>
        <th style="width: 10%;">Month 10</th>
        <th style="width: 10%;">Month 12</th>
        <th style="width: 9%;">Total Y1</th>
        <th style="width: 9%;">Run-Rate</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Registered Users</strong></td>
        <td>800</td>
        <td>2,500</td>
        <td>6,200</td>
        <td style="background: #FFFDF0; font-weight: 700;">11,500</td>
        <td>18,000</td>
        <td>28,000</td>
        <td>28,000</td>
        <td>—</td>
      </tr>
      <tr>
        <td><strong>Active Candidates</strong></td>
        <td>450</td>
        <td>1,400</td>
        <td>3,800</td>
        <td style="background: #FFFDF0; font-weight: 700;">7,200</td>
        <td>11,500</td>
        <td>18,500</td>
        <td>18,500</td>
        <td>—</td>
      </tr>
      <tr>
        <td><strong>Paid Pass Customers</strong></td>
        <td>65</td>
        <td>240</td>
        <td>650</td>
        <td style="background: #FFFDF0; font-weight: 700;">1,220</td>
        <td>1,850</td>
        <td>2,650</td>
        <td>10,200</td>
        <td>—</td>
      </tr>
      <tr>
        <td><strong>Blended ARPU</strong></td>
        <td>$14.20</td>
        <td>$14.80</td>
        <td>$15.10</td>
        <td style="background: #FFFDF0; font-weight: 700;">$15.50</td>
        <td>$15.80</td>
        <td>$16.10</td>
        <td>$15.40</td>
        <td>—</td>
      </tr>
      <tr>
        <td><strong>Gross Revenue</strong></td>
        <td>$923</td>
        <td>$3,552</td>
        <td>$9,815</td>
        <td style="background: #FFFDF0; font-weight: 800; color: #059669;">$18,910</td>
        <td>$29,230</td>
        <td>$42,665</td>
        <td>$188,400</td>
        <td>$512k</td>
      </tr>
      <tr>
        <td><strong>COGS (Hosting + LLM)</strong></td>
        <td>$95</td>
        <td>$355</td>
        <td>$980</td>
        <td style="background: #FFFDF0;">$1,890</td>
        <td>$2,920</td>
        <td>$4,260</td>
        <td>$18,840</td>
        <td>$51k</td>
      </tr>
      <tr>
        <td><strong>Gross Margin (%)</strong></td>
        <td>89.7%</td>
        <td>90.0%</td>
        <td>90.0%</td>
        <td style="background: #FFFDF0; font-weight: 700; color: #059669;">90.0%</td>
        <td>90.0%</td>
        <td>90.0%</td>
        <td>90.0%</td>
        <td>90.0%</td>
      </tr>
      <tr>
        <td><strong>Operating Expenses</strong></td>
        <td>$15,800</td>
        <td>$16,400</td>
        <td>$16,900</td>
        <td style="background: #FFFDF0;">$17,020</td>
        <td>$18,200</td>
        <td>$21,500</td>
        <td>$218,000</td>
        <td>—</td>
      </tr>
      <tr>
        <td><strong>Net Monthly Cashflow</strong></td>
        <td>-$14,972</td>
        <td>-$13,203</td>
        <td>-$8,065</td>
        <td style="background: #FFFDF0; font-weight: 800; color: #003399;">+$0 (B/E)</td>
        <td style="color: #059669; font-weight: 700;">+$8,110</td>
        <td style="color: #059669; font-weight: 700;">+$16,905</td>
        <td>-$48,440</td>
        <td style="color: #059669; font-weight: 700;">+$202k/yr</td>
      </tr>
      <tr>
        <td><strong>Ending Cash Reserves</strong></td>
        <td>$169k</td>
        <td>$141k</td>
        <td>$119k</td>
        <td style="background: #FFFDF0; font-weight: 800; color: #B45309;">$112k (Low)</td>
        <td>$123k</td>
        <td style="font-weight: 800; color: #059669;">$151k</td>
        <td style="font-weight: 800; color: #059669;">$151,000</td>
        <td>Robust</td>
      </tr>
    </tbody>
  </table>

  <h3 class="subsection-title">9.3 Investor ROI, Unit Economics Engine &amp; Defensibility</h3>
  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Metric / Financial Engine</th>
        <th style="width: 18%;">paniund Model</th>
        <th style="width: 17%;">SaaS Benchmark</th>
        <th style="width: 40%;">Strategic Driver &amp; Moat</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Customer Acquisition Cost (CAC)</strong></td>
        <td><span class="tag-green">$8.85 (Blended)</span></td>
        <td>$25.00 – $45.00</td>
        <td>45% organic inflow via Programmatic SEO &amp; Chrome Web Store compresses paid creator CAC.</td>
      </tr>
      <tr>
        <td><strong>Customer Lifetime Value (LTV)</strong></td>
        <td><span class="tag-green">$41.80</span></td>
        <td>$20.00 – $30.00</td>
        <td>Initial pass ($16.50) + 42% repeat/upgrade ($18.10) + post-hire Career Capital retention ($7.20).</td>
      </tr>
      <tr>
        <td><strong>LTV / CAC Ratio</strong></td>
        <td><span class="tag-green">4.72x Multiple</span></td>
        <td>&gt; 3.0x Healthy</td>
        <td>Exceeds top-quartile venture target (&gt;4.5x), proving hyper-efficient capital deployment.</td>
      </tr>
      <tr>
        <td><strong>Cash Payback Period</strong></td>
        <td><span class="tag-green">&lt; 1.2 Months</span></td>
        <td>6 – 12 Months</td>
        <td>Upfront Sprint &amp; Monthly passes eliminate cash lag, generating immediate operational liquidity.</td>
      </tr>
      <tr>
        <td><strong>Gross Software Margin</strong></td>
        <td><span class="tag-green">90.9%</span></td>
        <td>70% – 75%</td>
        <td>Client-side `unpdf` zero-cost parsing + low-token DeepSeek routing insulate against AI inflation.</td>
      </tr>
    </tbody>
  </table>

  <!-- Strategic Liquidity & Exit Horizons -->
  <div class="callout callout-green" style="margin-top: 8px;">
    <strong style="color: #065F46;">🏆 Strategic Defensibility &amp; Liquidity Horizons:</strong>
    <span style="font-size: 7.5pt; color: #047857;">
      With cashflow break-even at Month 8 and $151,000 in cash preserved, paniund maintains total capital optionality: scale profitably as a high-margin cash cow, raise Series A from strength, or execute strategic HR-tech acquisition (Indeed / Recruit Holdings, LinkedIn, Workday) within a 3–5 year horizon.
    </span>
  </div>

  <!-- Document Footer -->
  <div class="doc-footer">
    <span>paniund — Autonomous Career Command Center</span>
    <span>Confidential Pre-Seed Growth Blueprint · November 2026</span>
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

chrome_exe = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
cmd_artifact = [
    chrome_exe,
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    f"--print-to-pdf={pdf_artifact_path}",
    html_file_path
]

print("Compiling Artifact PDF with Chrome...")
result_artifact = subprocess.run(cmd_artifact, capture_output=True, text=True)
print("Artifact PDF compiled. Exists:", os.path.exists(pdf_artifact_path))

cmd_workspace = [
    chrome_exe,
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    f"--print-to-pdf={pdf_workspace_path}",
    html_file_path
]

print("Compiling Workspace PDF with Chrome...")
result_workspace = subprocess.run(cmd_workspace, capture_output=True, text=True)
print("Workspace PDF compiled. Exists:", os.path.exists(pdf_workspace_path))
