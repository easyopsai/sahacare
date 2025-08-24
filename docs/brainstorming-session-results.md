# Brainstorming Session Results

**Session Date:** 2025-08-23
**Facilitator:** Business Analyst Mary
**Participant:** SahaCare Team

## Executive Summary

**Topic:** Creating an appointment-scheduling MVP for Niamey, Niger that is USSD/SMS-first, Hausa + French, and integrates Airtel Money/Moov Money for deposits

**Session Goals:** Progressive ideation flow from broad market exploration → focused implementation challenges → user experience deep dive → synthesis with risk mitigation

**Techniques Used:** What If Scenarios, Five Whys, Role Playing, Assumption Reversal

**Total Ideas Generated:** 50+ strategic concepts, technical solutions, and UX improvements

### Key Themes Identified:
- Market transformation potential if mobile money adoption increases
- Technical architecture must prioritize latency over freshness for USSD success
- Frontline user empathy reveals critical UX gaps in current digital health approaches
- Equity and harm prevention must be designed in, not bolted on

## Technique Sessions

### What If Scenarios - 25 minutes
**Description:** Exploring market opportunities through provocative hypotheticals

**Ideas Generated:**
1. Payments-led transformation from appointment wedge to full care platform
2. Default pre-pay/pre-auth vs optional deposits
3. Bundles & passes for family care (pediatrics, antenatal)
4. Diaspora pay-links for cross-border family care support
5. Corporate employer health credit wallets
6. NGO voucher campaigns with real-time impact tracking
7. Dynamic deposit scoring based on patient reliability
8. Care credit scores for reduced deposits (privacy-safe)
9. Telco co-branding for zero-rated USSD/SMS
10. Regional expansion template for francophone West Africa

**Insights Discovered:**
- Mobile money adoption >80% transforms business model from SaaS to payments-first
- Network effects through clinic standardization and cross-payer vouchers
- Risk management becomes core competency (fraud, deposits, refunds)

**Notable Connections:**
- Diaspora patterns + NGO sponsorship = sustainable funding model
- Wallet-native identity + family profiles = simplified multi-user booking

### Five Whys - 20 minutes  
**Description:** Deep drilling into USSD technical failures and root causes

**Ideas Generated:**
1. Explicit per-step latency SLOs (p99 ≤ 2.0s)
2. Precomputed SlotSnapshot architecture with versioned Redis caching
3. Atomic holds system for preventing double-booking
4. Out-of-band payments to remove from USSD hot path
5. Edge region hosting in West Africa
6. Performance-first CI/CD gates
7. SIM-farm probes for real-world monitoring
8. Graceful degradation to SMS handoff
9. "Cache or Die" development policy
10. Architecture Decision Records for latency-critical decisions

**Insights Discovered:**
- Undefined freshness contracts lead to real-time queries by default
- MVP time pressure + web developer bias = telecom performance disasters  
- SLOs must be in PRDs, not afterthoughts
- Team incentives need to align with performance metrics

**Notable Connections:**
- Technical discipline + business constraints = sustainable architecture
- Observability-first culture prevents performance regression

### Role Playing (Clinic Receptionist) - 15 minutes
**Description:** Channeling 15-year paper book veteran Aïssa's honest experience

**Ideas Generated:**
1. Big green "ARRIVED" button with visual blink confirmation
2. UNDO (10s) for critical actions like WhatsApp
3. Week glance view with colored blocks for spatial memory
4. Forgiving search with typo tolerance and partial phone matching
5. Language flag on patient rows to prevent SMS language mismatches
6. Doctor note bubble for preserving institutional memory
7. Panic Mode: one-press print of roster + queue tokens
8. Human-readable offline status ("4 changes saved; will sync when internet returns")
9. Quick-add patient without leaving day view
10. Print token button for patient diplomacy during outages

**Insights Discovered:**
- Resistance isn't to digital—it's to feeling blind
- Paper backup isn't failure—it's necessary safety net
- Muscle memory and spatial cognition need design consideration
- Staff absorb patient anger when tech fails; give them tools

**Notable Connections:**
- Tactile feedback + familiar patterns = adoption success
- Change management = training for situations, not software

### Assumption Reversal - 15 minutes
**Description:** Challenging core assumption that digital booking improves access/efficiency

**Ideas Generated:**
1. Hybrid-by-default with explicit paper backup SOPs
2. Privacy-safe messaging for stigmatized services
3. Zero-language friction with persistent language flags
4. Equity dashboards breaking outcomes by phone type, language, payment method
5. Harm indicators with stop conditions (false no-shows >3%, refund delays >48h)
6. First no-show forgiveness before penalties
7. Voucher/waiver pathways for vulnerable patients
8. Pre-auth holds instead of upfront charges
9. Clinic-level deposit caps and exemptions
10. Transparent refund SLAs with automatic clinic-cancel refunds

**Insights Discovered:**
- Digital systems can create new barriers while solving old ones
- Algorithmic bias emerges from early adopter optimization
- Vendor lock-in risk requires sustainable pricing from day one
- Trust erosion from one incident destroys years of community building

**Notable Connections:**
- Equity measurement + harm monitoring = responsible innovation
- Paper as feature + digital as enhancement = inclusive design

## Idea Categorization

### Immediate Opportunities
*Ideas ready to implement now*

1. **USSD Latency SLOs & Architecture**
   - Description: Pre-compute SlotSnapshot with Redis caching, explicit p99 ≤ 2.0s budget
   - Why immediate: Core technical blocker preventing scale
   - Resources needed: 2 sprints, Redis setup, performance monitoring

2. **Big Button UX Improvements**
   - Description: Large ARRIVED/NO-SHOW buttons, UNDO (10s), visual confirmation
   - Why immediate: Addresses frontline user friction with minimal code change
   - Resources needed: 1 sprint, user testing with clinic staff

3. **Panic Mode & Offline Graceful**
   - Description: One-press print roster + tokens, human-readable offline status
   - Why immediate: Critical for change management and staff confidence
   - Resources needed: Print integration, offline messaging improvements

### Future Innovations
*Ideas requiring development/research*

1. **Payments-Led Platform Evolution**
   - Description: Full pre-pay/bundles/corporate portal when mobile money hits 80%
   - Development needed: Payment orchestration, refund engine, multi-rail routing
   - Timeline estimate: 6-12 months depending on mobile money adoption

2. **Regional Expansion Toolkit**
   - Description: Localization framework for Mali, Burkina Faso, Senegal
   - Development needed: Multi-language infrastructure, per-country compliance
   - Timeline estimate: 9-18 months with NGO partnership

3. **Diaspora Cross-Border Payments**
   - Description: USD/EUR → XOF voucher delivery for family care
   - Development needed: Cross-border payment rails, regulatory clearance
   - Timeline estimate: 12-18 months regulatory path

### Moonshots  
*Ambitious, transformative concepts*

1. **National Queue Index**
   - Description: Public dashboard showing de-identified wait times by facility type
   - Transformative potential: Transparency drives system-wide improvement
   - Challenges to overcome: MoH partnership, standardized data collection

2. **Care Credit Scoring (Privacy-Safe)**
   - Description: Reliability-based deposit reduction with opt-in consent
   - Transformative potential: Rewards good behavior, reduces barriers
   - Challenges to overcome: Privacy framework, algorithmic fairness auditing

3. **Zero-Rated Health Communications**
   - Description: Telco partnership for free SMS/USSD for healthcare access
   - Transformative potential: Eliminates cost barrier for entire population
   - Challenges to overcome: Telco economics, regulatory approval

### Insights & Learnings

- **Technical architecture determines user experience**: Latency kills adoption faster than missing features
- **Frontline empathy reveals real requirements**: Staff need tactile certainty and graceful failure modes
- **Equity requires proactive design**: Measure harm indicators, not just success metrics
- **Paper is a feature in transition environments**: Hybrid operation is strength, not weakness
- **Performance culture prevents technical debt**: SLOs in PRDs + CI gates + aligned incentives
- **Trust is fragile at scale**: One privacy incident or mass outage destroys community confidence
- **Payment transformation multiplies value**: Mobile money adoption unlocks platform economics

## Action Planning

### Top 3 Priority Ideas

#### #1 Priority: USSD Performance Architecture
- **Rationale:** Blocking factor for scale; directly impacts user completion rates
- **Next steps:** Implement SlotSnapshot caching, Redis versioning, latency monitoring
- **Resources needed:** 2 senior engineers, 2 sprints, Redis infrastructure
- **Timeline:** 2-4 weeks

#### #2 Priority: Frontline UX Improvements  
- **Rationale:** Addresses daily friction for receptionist adoption
- **Next steps:** Big buttons, UNDO functionality, week glance view, panic mode
- **Resources needed:** 1 frontend engineer, clinic user testing
- **Timeline:** 3-4 weeks

#### #3 Priority: Equity & Harm Prevention Framework
- **Rationale:** Essential for responsible deployment in vulnerable populations
- **Next steps:** Privacy-safe messaging, voucher system, harm indicators dashboard
- **Resources needed:** Product policy work, measurement infrastructure
- **Timeline:** 4-6 weeks

## Reflection & Follow-up

### What Worked Well
- Progressive technique flow from broad to specific
- Role playing revealed authentic user voice and specific UX needs
- Assumption reversal uncovered critical failure modes often ignored
- Quantitative grounding (performance budgets, SLOs) balanced creative ideation

### Areas for Further Exploration
- **Clinic change management playbooks:** How to train for situations vs software
- **NGO partnership structures:** Balancing impact measurement with business sustainability  
- **Regional regulatory landscape:** Data protection and payment compliance across ECOWAS
- **Community trust building:** Strategies for transparency and incident communication

### Recommended Follow-up Techniques
- **Morphological Analysis:** Systematic exploration of technical architecture combinations
- **SCAMPER Method:** Applied to specific features like waitlist automation and reminder timing
- **Six Thinking Hats:** For strategic decision-making on pricing tiers and expansion timing

### Questions That Emerged
- How do we measure "dignity preservation" in digital health transitions?
- What's the optimal step-down subsidy curve for sustainable business model transition?
- How can we design algorithmic systems that adapt to local cultural contexts?
- What early indicators predict successful clinic digital transformation?

### Next Session Planning
- **Suggested topics:** Technical architecture deep dive, Go-to-market strategy for NGO pilot, Regulatory compliance framework
- **Recommended timeframe:** 2-3 weeks after initial architecture implementation
- **Preparation needed:** Technical architecture decisions documented, initial clinic feedback gathered

---

*Session facilitated using the BMAD-METHOD™ brainstorming framework*