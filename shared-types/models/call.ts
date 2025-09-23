/**
 * Shared Call Models for OttoAI Platform
 * These types are generated from the OpenAPI specification
 * and shared across all repositories to ensure consistency.
 */

export interface Call {
  call_id: string;
  missed_call: boolean;
  address?: string;
  name?: string;
  quote_date?: Date;
  booked: boolean;
  phone_number: string;
  transcript?: string;
  homeowner_followup_transcript?: string;
  in_person_transcript?: string;
  mobile_transcript?: string;
  mobile_calls_count: number;
  mobile_texts_count: number;
  assigned_rep_id?: string;
  bought: boolean;
  price_if_bought?: number;
  company_id: string;
  reason_for_lost_sale?: string;
  reason_not_bought_homeowner?: string;
  bland_call_id?: string;
  homeowner_followup_call_id?: string;
  transcript_discrepancies?: string;
  problem?: string;
  still_deciding: boolean;
  reason_for_deciding?: string;
  cancelled: boolean;
  reason_for_cancellation?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CallDetails extends Call {
  assigned_rep?: SalesRep;
  company: Company;
  transcript_analysis?: TranscriptAnalysis;
  scheduled_calls?: ScheduledCall[];
  communication_logs?: CommunicationLog[];
}

export interface SalesRep {
  user_id: string;
  company_id: string;
  manager_id?: string;
  active_geofences: string[];
  expo_push_token?: string;
  user: User;
}

export interface User {
  id: string;
  email: string;
  username?: string;
  name?: string;
  phone_number?: string;
  role: string;
  company_id: string;
  is_active: boolean;
}

export interface Company {
  id: string;
  name: string;
  address?: string;
  phone_number?: string;
  callrail_api_key?: string;
  callrail_account_id?: string;
}

export interface TranscriptAnalysis {
  analysis_id: string;
  call_id: string;
  greeting: string;
  customer_decision: string;
  quoted_price?: number;
  company_mentions: string[];
  farewell: string;
  rep_greeting_quote?: string;
  rep_greeting_timestamp?: Date;
  rep_introduction_quote?: string;
  rep_introduction_timestamp?: Date;
  company_mention_quote?: string;
  company_mention_timestamp?: Date;
  company_mention_count: number;
  price_quote?: string;
  price_quote_timestamp?: Date;
  price_amount?: number;
  payment_discussion_quote?: string;
  payment_discussion_timestamp?: Date;
  discount_mention_quote?: string;
  discount_mention_timestamp?: Date;
  customer_decision_quote?: string;
  customer_decision_timestamp?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface ScheduledCall {
  id: string;
  call_id: string;
  company_id: string;
  scheduled_time: Date;
  call_type: CallType;
  status: CallStatus;
  is_completed: boolean;
  bland_call_id?: string;
  created_at: Date;
  updated_at: Date;
}

export enum CallType {
  FOLLOW_UP = 'follow_up',
  APPOINTMENT_REMINDER = 'appointment_reminder',
  QUOTE_FOLLOW_UP = 'quote_follow_up',
  CUSTOMER_SATISFACTION = 'customer_satisfaction',
  SURVEY = 'survey'
}

export enum CallStatus {
  SCHEDULED = 'scheduled',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

export interface CommunicationLog {
  id: string;
  call_id: string;
  communication_type: CommunicationType;
  direction: CommunicationDirection;
  timestamp: Date;
  content?: string;
  duration?: number;
  status: CommunicationStatus;
  metadata?: Record<string, any>;
}

export enum CommunicationType {
  PHONE_CALL = 'phone_call',
  SMS = 'sms',
  EMAIL = 'email',
  VOICE_MESSAGE = 'voice_message'
}

export enum CommunicationDirection {
  INBOUND = 'inbound',
  OUTBOUND = 'outbound'
}

export enum CommunicationStatus {
  SUCCESS = 'success',
  FAILED = 'failed',
  PENDING = 'pending',
  CANCELLED = 'cancelled'
}

export interface CallMetrics {
  total_calls: number;
  missed_calls: number;
  booked_calls: number;
  converted_calls: number;
  average_call_duration: number;
  conversion_rate: number;
  booking_rate: number;
  revenue_generated: number;
  top_reasons_for_loss: Array<{
    reason: string;
    count: number;
    percentage: number;
  }>;
}

export interface CallFilter {
  company_id?: string;
  assigned_rep_id?: string;
  date_from?: Date;
  date_to?: Date;
  status?: CallStatus;
  call_type?: CallType;
  missed_call?: boolean;
  booked?: boolean;
  bought?: boolean;
  still_deciding?: boolean;
  cancelled?: boolean;
}

export interface CallSearchParams {
  query?: string;
  phone_number?: string;
  name?: string;
  address?: string;
  limit?: number;
  offset?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

// Type guards for runtime type checking
export function isCall(obj: any): obj is Call {
  return (
    typeof obj === 'object' &&
    typeof obj.call_id === 'string' &&
    typeof obj.phone_number === 'string' &&
    typeof obj.company_id === 'string' &&
    typeof obj.booked === 'boolean' &&
    typeof obj.bought === 'boolean' &&
    typeof obj.still_deciding === 'boolean' &&
    typeof obj.cancelled === 'boolean'
  );
}

export function isCallDetails(obj: any): obj is CallDetails {
  return (
    isCall(obj) &&
    typeof obj.assigned_rep === 'object' &&
    typeof obj.company === 'object'
  );
}

export function isScheduledCall(obj: any): obj is ScheduledCall {
  return (
    typeof obj === 'object' &&
    typeof obj.id === 'string' &&
    typeof obj.call_id === 'string' &&
    typeof obj.company_id === 'string' &&
    obj.scheduled_time instanceof Date &&
    typeof obj.call_type === 'string' &&
    typeof obj.status === 'string' &&
    typeof obj.is_completed === 'boolean'
  );
}

export function isTranscriptAnalysis(obj: any): obj is TranscriptAnalysis {
  return (
    typeof obj === 'object' &&
    typeof obj.analysis_id === 'string' &&
    typeof obj.call_id === 'string' &&
    typeof obj.greeting === 'string' &&
    typeof obj.customer_decision === 'string' &&
    Array.isArray(obj.company_mentions) &&
    typeof obj.farewell === 'string'
  );
}

// Validation functions
export function validateCall(call: any): call is Call {
  if (!isCall(call)) return false;
  
  // Additional validation
  if (call.phone_number && !/^\+?[\d\s\-\(\)]+$/.test(call.phone_number)) {
    return false;
  }
  
  if (call.price_if_bought !== undefined && call.price_if_bought < 0) {
    return false;
  }
  
  return true;
}

export function validateScheduledCall(scheduledCall: any): scheduledCall is ScheduledCall {
  if (!isScheduledCall(scheduledCall)) return false;
  
  // Additional validation
  if (scheduledCall.scheduled_time <= new Date()) {
    return false;
  }
  
  if (!Object.values(CallType).includes(scheduledCall.call_type as CallType)) {
    return false;
  }
  
  if (!Object.values(CallStatus).includes(scheduledCall.status as CallStatus)) {
    return false;
  }
  
  return true;
}

// Utility functions
export function calculateCallDuration(startTime: Date, endTime: Date): number {
  return Math.max(0, endTime.getTime() - startTime.getTime()) / 1000; // seconds
}

export function formatCallDuration(durationSeconds: number): string {
  const hours = Math.floor(durationSeconds / 3600);
  const minutes = Math.floor((durationSeconds % 3600) / 60);
  const seconds = Math.floor(durationSeconds % 60);
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  } else {
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }
}

export function getCallStatusColor(status: CallStatus): string {
  switch (status) {
    case CallStatus.SCHEDULED:
      return 'blue';
    case CallStatus.IN_PROGRESS:
      return 'yellow';
    case CallStatus.COMPLETED:
      return 'green';
    case CallStatus.FAILED:
      return 'red';
    case CallStatus.CANCELLED:
      return 'gray';
    default:
      return 'gray';
  }
}

export function getCallTypeIcon(callType: CallType): string {
  switch (callType) {
    case CallType.FOLLOW_UP:
      return 'phone';
    case CallType.APPOINTMENT_REMINDER:
      return 'calendar';
    case CallType.QUOTE_FOLLOW_UP:
      return 'dollar-sign';
    case CallType.CUSTOMER_SATISFACTION:
      return 'star';
    case CallType.SURVEY:
      return 'clipboard';
    default:
      return 'phone';
  }
}
