import { getDatabase } from '../database';
import {
  generateUuidV4,
  nowIsoUtc,
  type MenstrualBaselineRow,
  type SQLiteAdapter,
} from '../types';
import { enqueueSyncAndAudit } from './outboxHelper';

export interface SaveMenstrualBaselineInput {
  studentId: string;
  menarcheStarted: boolean;
  periodDurationDays: number | null;
  periodDurationIsDefault: boolean;
  cycleLengthDays: number | null;
  cycleLengthIsDefault: boolean;
  lmpDate: string | null;
  lmpUnknown: boolean;
  flow?: string | null;
  irregularPeriods?: boolean;
  menstrualSymptoms?: string[];
  actorId?: string | null;
}

export const menstrualRepo = {
  /**
   * Atomically persists a student's menstrual baseline record, enqueues a
   * `pending` sync_outbox entry, and writes an audit_logs entry.
   * Preserves NULL lmp_date when lmpUnknown is true or menarcheStarted is false.
   */
  async saveBaseline(
    input: SaveMenstrualBaselineInput,
    dbOverride?: SQLiteAdapter,
  ): Promise<MenstrualBaselineRow> {
    const db = dbOverride ?? (await getDatabase());
    const id = generateUuidV4();
    const updatedAt = nowIsoUtc();

    const sanitizedLmpDate =
      !input.menarcheStarted || input.lmpUnknown ? null : input.lmpDate;
    const sanitizedLmpUnknown = !input.menarcheStarted || input.lmpUnknown;
    const periodDays = input.menarcheStarted ? input.periodDurationDays : null;
    const cycleDays = input.menarcheStarted ? input.cycleLengthDays : null;
    const symptomsJson = JSON.stringify(input.menstrualSymptoms ?? []);

    const record: MenstrualBaselineRow = {
      id,
      student_id: input.studentId,
      menarche_started: input.menarcheStarted ? 1 : 0,
      period_duration_days: periodDays,
      period_duration_is_default: input.periodDurationIsDefault ? 1 : 0,
      cycle_length_days: cycleDays,
      cycle_length_is_default: input.cycleLengthIsDefault ? 1 : 0,
      lmp_date: sanitizedLmpDate,
      lmp_unknown: sanitizedLmpUnknown ? 1 : 0,
      flow: input.flow ?? null,
      irregular_periods: input.irregularPeriods ? 1 : 0,
      menstrual_symptoms_json: symptomsJson,
      updated_at: updatedAt,
      sync_status: 'pending',
    };

    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `INSERT INTO menstrual_baselines (
          id, student_id, menarche_started, period_duration_days, period_duration_is_default,
          cycle_length_days, cycle_length_is_default, lmp_date, lmp_unknown,
          flow, irregular_periods, menstrual_symptoms_json, updated_at, sync_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
        record.id,
        record.student_id,
        record.menarche_started,
        record.period_duration_days,
        record.period_duration_is_default,
        record.cycle_length_days,
        record.cycle_length_is_default,
        record.lmp_date,
        record.lmp_unknown,
        record.flow,
        record.irregular_periods,
        record.menstrual_symptoms_json,
        record.updated_at,
      );

      await enqueueSyncAndAudit(db, {
        entityType: 'menstrual_baselines',
        entityId: record.id,
        operation: 'insert',
        payload: record,
        auditAction: 'menstrual_baseline_saved',
        actorId: input.actorId,
      });
    });

    return record;
  },

  async getLatestBaselineForStudent(
    studentId: string,
    dbOverride?: SQLiteAdapter,
  ): Promise<MenstrualBaselineRow | null> {
    const db = dbOverride ?? (await getDatabase());
    return db.getFirstAsync<MenstrualBaselineRow>(
      `SELECT * FROM menstrual_baselines
       WHERE student_id = ?
       ORDER BY updated_at DESC
       LIMIT 1`,
      studentId,
    );
  },
};
