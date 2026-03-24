# Phase 5: End-to-End Integration

## Goal
Wire all services together for full data flow: scenario → simulation → real-time visualization → chat → reports.

## Changes
1. Add agent persistence: when geoenginee creates agents, webhook stores them in DB
2. Add LLM concurrency/retry in geoenginee llm_service
3. Add event backfill endpoint improvements
4. Verify full data flow wiring
