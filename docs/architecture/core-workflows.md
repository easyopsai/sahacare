# Core Workflows

The following sequence diagrams illustrate SahaCare's critical user journeys, showing component interactions including external APIs and error handling paths.

## **USSD Appointment Booking Workflow**

```mermaid
sequenceDiagram
    participant P as Patient
    participant NT as Niger Telecom USSD
    participant CD as Communication Domain
    participant AD as Appointment Domain  
    participant PD as Payment Domain
    participant AM as Airtel Money API
    participant SMS as SMS Gateway

    P->>NT: Dial *99# for appointment
    NT->>CD: Initialize USSD session
    CD->>CD: Check language preference (Hausa/French)
    CD->>P: "Sannu! Zaɓi harshen ku: 1-Hausa 2-Faransanci"
    
    P->>CD: Select "1" (Hausa)
    CD->>AD: Get available clinics
    AD->>CD: Return clinic list
    CD->>P: Display clinics in Hausa
    
    P->>CD: Select clinic
    CD->>AD: Get available services and slots
    AD->>AD: Query SlotSnapshot cache
    AD->>CD: Return available slots
    CD->>P: Show appointment times
    
    P->>CD: Select date/time
    CD->>AD: Create pending appointment
    AD->>CD: Appointment created with deposit amount
    
    CD->>P: "Deposit: 2,000 CFA. Zaɓi hanyar biyan kuɗi:"
    P->>CD: Select Airtel Money
    
    CD->>PD: Request pre-authorization
    PD->>AM: Create pre-auth hold
    AM->>PD: Pre-auth successful
    PD->>AD: Update appointment status to confirmed
    
    AD->>CD: Generate SMS confirmation
    CD->>SMS: Send Hausa confirmation message
    SMS->>P: "Appointment confirmed for..."
    
    CD->>P: "An tabbatar da alƙawarin ku!"
    NT->>P: End USSD session

    Note over P,SMS: Error handling for network timeouts<br/>and payment failures included
```

## **Clinic Dashboard Patient Arrival Workflow**

```mermaid
sequenceDiagram
    participant CS as Clinic Staff
    participant CI as Clinic Interface
    participant AD as Appointment Domain
    participant PD as Payment Domain
    participant AM as Airtel Money API
    participant AUD as Audit Domain

    CS->>CI: Open clinic dashboard
    CI->>AD: Get today's appointments
    AD->>CI: Return appointment list with patient info
    
    CS->>CI: Patient arrives - click "ARRIVED" button
    CI->>AD: Update appointment status to "arrived"
    AD->>AD: Log status change with timestamp
    
    AD->>PD: Trigger payment capture
    PD->>AM: Capture pre-authorized payment
    AM->>PD: Payment captured successfully
    
    PD->>AD: Confirm payment completion
    AD->>AUD: Log payment capture event
    AUD->>AUD: Create compliance audit record
    
    AD->>CI: Update UI - show payment captured
    CI->>CS: Display "PAYMENT CAPTURED" confirmation
    
    Note over CS,AUD: 10-second UNDO functionality<br/>available for accidental clicks

    alt Payment Capture Fails
        AM->>PD: Payment failed
        PD->>AD: Mark payment as failed
        AD->>CI: Show payment failure warning
        CI->>CS: Display retry options
    end
```

## **Mobile Money Payment Dispute Resolution Workflow**

```mermaid
sequenceDiagram
    participant P as Patient
    participant CS as Clinic Staff  
    participant PD as Payment Domain
    participant CBN as Central Bank Niger API
    participant AM as Airtel Money API
    participant AUD as Audit Domain

    P->>CS: Reports payment issue
    CS->>PD: Initiate payment dispute
    PD->>CBN: Submit dispute to regulatory authority
    CBN->>PD: Dispute case created
    
    PD->>AUD: Log dispute initiation
    AUD->>AUD: Create regulatory audit trail
    
    CBN->>AM: Request transaction investigation
    AM->>CBN: Provide transaction details
    
    CBN->>PD: Dispute resolution (5-7 business days)
    
    alt Dispute Approved
        PD->>AM: Process refund
        AM->>PD: Refund completed
        PD->>AUD: Log refund completion
    else Dispute Denied
        PD->>AUD: Log dispute denial
        PD->>CS: Notify clinic of denial
    end
    
    Note over P,AUD: Full regulatory compliance<br/>with Niger financial authority
```

## **Emergency Offline Mode Workflow**

```mermaid
sequenceDiagram
    participant CS as Clinic Staff
    participant CI as Clinic Interface
    participant LS as Local Storage
    participant PR as Local Printer
    participant AD as Appointment Domain

    Note over CS,AD: Power outage occurs during clinic hours
    
    CS->>CI: Clinic dashboard detects offline mode
    CI->>LS: Switch to cached appointment data
    LS->>CI: Return locally stored appointments
    
    CS->>CI: Click "EMERGENCY PRINT" button
    CI->>PR: Send today's appointment roster
    PR->>CS: Print physical backup roster
    
    CS->>CI: Patient arrives - log in offline mode
    CI->>LS: Store arrival status locally
    LS->>LS: Queue status update for sync
    
    Note over CS,LS: Continue clinic operations<br/>with paper backup support
    
    CS->>CI: Power restored - reconnect online
    CI->>AD: Sync offline status changes
    AD->>CI: Confirm all updates applied
    
    CI->>CS: Display "SYNC COMPLETE" - back online
    
    Note over CS,AD: Seamless offline-to-online<br/>transition with no data loss
```

**Workflow Design Principles:**
- **Cultural sensitivity** with Hausa language examples and prayer time considerations
- **Error handling** at every external API integration point
- **Offline resilience** for Niger's power infrastructure challenges
- **Regulatory compliance** embedded in payment and audit workflows
- **Performance optimization** with caching and minimal roundtrips for USSD
- **Healthcare safety** with medical context and emergency procedures

**Detailed Rationale**: These core workflows demonstrate how SahaCare's architecture handles Niger's unique combination of USSD-first interactions, mobile money payments, cultural considerations, and infrastructure challenges. Each workflow includes comprehensive error handling and fallback mechanisms essential for reliable healthcare service delivery in Niger's variable network and power conditions.
