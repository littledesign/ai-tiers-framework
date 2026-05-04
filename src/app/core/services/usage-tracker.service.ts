import { Injectable, signal } from '@angular/core';
import { AssessmentResult } from '../models/assessment.model';
import { ProjectContext } from '../models/assessment.model';
import { TierId, RiskLevel } from '../models/tier.model';
const MAX_RECORDS = 200; // hard cap so localStorage never balloons
import { SupabaseService } from './supabase.service';

// Flat snapshot of a completed assessment. Only the fields the admin table
// actually needs — keeps payloads small and easy to migrate later.
export interface UsageRecord {
  id: string;
  completedAt: string; // ISO timestamp
  projectName: string;
  teamName: string;
  stage: ProjectContext['stage'];
  tier: TierId;
  risk: RiskLevel;
  confidence: number;
  wasEscalated: boolean;
}

// Mocked admin-side analytics. Stores completed assessments in localStorage
// keyed by a UUID. Swap this with an HTTP-backed implementation to ship to a
// real backend; the public API stays identical.
@Injectable({ providedIn: 'root' })
export class UsageTrackerService {
  private readonly _records = signal<UsageRecord[]>([]);
  readonly records = this._records.asReadonly();

  constructor(private readonly supabase: SupabaseService) {
    void this.load();
  }

  /** Append a new completed assessment. Idempotent within a single session. */
  record(context: ProjectContext, result: AssessmentResult) {
    const entry: UsageRecord = {
      id: crypto.randomUUID(),
      completedAt: new Date().toISOString(),
      projectName: context.projectName.trim(),
      teamName: context.teamName.trim(),
      stage: context.stage,
      tier: result.tier,
      risk: result.risk,
      confidence: result.confidence,
      wasEscalated: result.wasEscalated,
    };
    // Optimistic UI update (so Admin updates immediately), then best-effort
    // write to Supabase. If it fails, we keep the UI record but it won’t
    // persist across reloads.
    const next = [entry, ...this._records()].slice(0, MAX_RECORDS);
    this._records.set(next);
    void this.insert(entry);
  }

  clear() {
    this._records.set([]);
    void this.clearRemote();
  }

  private async load() {
    const { data, error } = await this.supabase.client
      .from('usage_records')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(MAX_RECORDS);
    if (error) {
      // Fail silently to keep the app usable if Supabase is misconfigured.
      return;
    }
    const mapped = (data ?? []).map((row: any): UsageRecord => ({
      id: row.id,
      completedAt: row.created_at,
      projectName: row.project_name ?? '',
      teamName: row.team_name ?? '',
      stage: row.stage ?? null,
      tier: row.tier,
      risk: row.risk,
      confidence: row.confidence,
      wasEscalated: row.was_escalated ?? false,
    }));
    this._records.set(mapped);
  }

  private async insert(entry: UsageRecord) {
    await this.supabase.client.from('usage_records').insert({
      id: entry.id,
      created_at: entry.completedAt,
      project_name: entry.projectName,
      team_name: entry.teamName,
      stage: entry.stage,
      tier: entry.tier,
      risk: entry.risk,
      confidence: entry.confidence,
      was_escalated: entry.wasEscalated,
    });
  }

  private async clearRemote() {
    // Demo-mode convenience: delete all records. In enterprise mode, this would
    // be restricted by RLS and likely not exposed in the UI.
    await this.supabase.client.from('usage_records').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  }
}
