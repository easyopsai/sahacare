# Introduction

This document outlines the complete fullstack architecture for **SahaCare**, including backend systems, frontend implementation, and their integration. It serves as the single source of truth for AI-driven development, ensuring consistency across the entire technology stack.

This unified approach combines what would traditionally be separate backend and frontend architecture documents, streamlining the development process for modern fullstack applications where these concerns are increasingly intertwined.

## Starter Template or Existing Project

Based on your PRD review, this is a **greenfield project** with specific requirements for Niger's telecom infrastructure. No starter templates are mentioned, but given the USSD-first requirements and monorepo preference, I recommend considering:

1. **Custom USSD-Focused Stack**: Node.js/Express backend with optimized React dashboard
2. **Nx Monorepo Template**: For managing multiple services (USSD gateway, clinic dashboard, payment integration, SMS service)

**Decision**: Custom architecture optimized for Niger's infrastructure constraints - N/A for standard fullstack starters.

## Change Log
| Date | Version | Description | Author |
|------|---------|-------------|---------|
| 2025-08-23 | 1.0 | Initial architecture document creation | Winston (Architect) |
