/**
 * Shared User Models for OttoAI Platform
 * These types are generated from the OpenAPI specification
 * and shared across all repositories to ensure consistency.
 */

export interface User {
  id: string;
  email: string;
  username?: string;
  name?: string;
  phone_number?: string;
  role: UserRole;
  company_id: string;
  created_at: Date;
  updated_at: Date;
  last_login?: Date;
  is_active: boolean;
}

export enum UserRole {
  SALES_REP = 'sales_rep',
  SALES_MANAGER = 'sales_manager',
  ADMIN = 'admin',
  SUPER_ADMIN = 'super_admin'
}

export interface SalesRep extends User {
  role: UserRole.SALES_REP;
  manager_id?: string;
  active_geofences: string[];
  expo_push_token?: string;
  performance_metrics?: SalesRepMetrics;
}

export interface SalesManager extends User {
  role: UserRole.SALES_MANAGER;
  expo_push_token?: string;
  team_metrics?: ManagerMetrics;
}

export interface SalesRepMetrics {
  calls_handled: number;
  appointments_scheduled: number;
  appointments_completed: number;
  sales_closed: number;
  revenue_generated: number;
  average_call_duration: number;
  customer_satisfaction_score?: number;
  last_updated: Date;
}

export interface ManagerMetrics {
  team_size: number;
  total_calls_handled: number;
  total_appointments_scheduled: number;
  total_appointments_completed: number;
  total_sales_closed: number;
  total_revenue_generated: number;
  team_average_call_duration: number;
  team_customer_satisfaction_score?: number;
  last_updated: Date;
}

export interface UserProfile {
  user: User;
  permissions: Permission[];
  preferences: UserPreferences;
  consent_status: ConsentStatus;
}

export interface Permission {
  resource: string;
  action: string;
  scope: PermissionScope;
}

export enum PermissionScope {
  OWN = 'own',
  COMPANY = 'company',
  ALL = 'all'
}

export interface UserPreferences {
  notifications: NotificationPreferences;
  display: DisplayPreferences;
  privacy: PrivacyPreferences;
}

export interface NotificationPreferences {
  email_notifications: boolean;
  push_notifications: boolean;
  sms_notifications: boolean;
  call_notifications: boolean;
  appointment_reminders: boolean;
  sales_updates: boolean;
  system_alerts: boolean;
}

export interface DisplayPreferences {
  theme: 'light' | 'dark' | 'auto';
  timezone: string;
  date_format: string;
  currency: string;
  language: string;
}

export interface PrivacyPreferences {
  data_sharing: boolean;
  analytics_tracking: boolean;
  location_tracking: boolean;
  call_recording: boolean;
  performance_tracking: boolean;
}

export interface ConsentStatus {
  marketing_communications: boolean;
  data_processing: boolean;
  call_recording: boolean;
  location_tracking: boolean;
  performance_analytics: boolean;
  third_party_sharing: boolean;
  consent_timestamp: Date;
  consent_version: string;
  withdrawal_timestamp?: Date;
}

export interface UserSession {
  user_id: string;
  session_id: string;
  ip_address: string;
  user_agent: string;
  login_timestamp: Date;
  last_activity: Date;
  expires_at: Date;
  is_active: boolean;
}

export interface UserActivity {
  user_id: string;
  activity_type: UserActivityType;
  resource_type?: string;
  resource_id?: string;
  action: string;
  timestamp: Date;
  ip_address: string;
  user_agent: string;
  metadata?: Record<string, any>;
}

export enum UserActivityType {
  LOGIN = 'login',
  LOGOUT = 'logout',
  DATA_ACCESS = 'data_access',
  DATA_MODIFICATION = 'data_modification',
  COMMUNICATION = 'communication',
  SYSTEM_ACTION = 'system_action',
  ERROR = 'error'
}

// Type guards for runtime type checking
export function isSalesRep(user: User): user is SalesRep {
  return user.role === UserRole.SALES_REP;
}

export function isSalesManager(user: User): user is SalesManager {
  return user.role === UserRole.SALES_MANAGER;
}

export function isAdmin(user: User): boolean {
  return user.role === UserRole.ADMIN || user.role === UserRole.SUPER_ADMIN;
}

export function hasPermission(user: User, resource: string, action: string): boolean {
  // This would be implemented based on your permission system
  // For now, return true for basic functionality
  return user.is_active;
}

export function canAccessCompanyData(user: User, companyId: string): boolean {
  return user.company_id === companyId || isAdmin(user);
}

export function canAccessUserData(user: User, targetUserId: string): boolean {
  return user.id === targetUserId || isAdmin(user);
}

// Validation functions
export function validateUser(user: any): user is User {
  return (
    typeof user === 'object' &&
    typeof user.id === 'string' &&
    typeof user.email === 'string' &&
    typeof user.role === 'string' &&
    Object.values(UserRole).includes(user.role as UserRole) &&
    typeof user.company_id === 'string' &&
    typeof user.is_active === 'boolean'
  );
}

export function validateSalesRep(salesRep: any): salesRep is SalesRep {
  return (
    validateUser(salesRep) &&
    salesRep.role === UserRole.SALES_REP &&
    Array.isArray(salesRep.active_geofences)
  );
}

export function validateSalesManager(manager: any): manager is SalesManager {
  return (
    validateUser(manager) &&
    manager.role === UserRole.SALES_MANAGER
  );
}
