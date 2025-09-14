// Simple session management for anonymous users
export class SessionManager {
  private static instance: SessionManager;
  private sessionId: string;

  private constructor() {
    this.sessionId = this.generateSecureSessionId();
    this.setupSessionContext();
  }

  public static getInstance(): SessionManager {
    if (!SessionManager.instance) {
      SessionManager.instance = new SessionManager();
    }
    return SessionManager.instance;
  }

  private generateSecureSessionId(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  private setupSessionContext() {
    try {
      localStorage.setItem('anonymous_session_id', this.sessionId);
    } catch (error) {
      console.warn('Could not set session in localStorage:', error);
    }
  }

  public getSessionId(): string {
    return this.sessionId;
  }

  public refreshSession(): void {
    this.sessionId = this.generateSecureSessionId();
    this.setupSessionContext();
  }

  public clearSession(): void {
    try {
      localStorage.removeItem('anonymous_session_id');
    } catch (error) {
      console.warn('Could not clear session:', error);
    }
  }
}

// Input validation utilities
export const validateUserInput = {
  message: (input: string): { isValid: boolean; error?: string } => {
    if (!input || typeof input !== 'string') {
      return { isValid: false, error: 'Message is required' };
    }
    
    if (input.length > 2000) {
      return { isValid: false, error: 'Message too long (max 2000 characters)' };
    }
    
    if (input.trim().length === 0) {
      return { isValid: false, error: 'Message cannot be empty' };
    }
    
    return { isValid: true };
  },

  moodScore: (score: any): { isValid: boolean; error?: string } => {
    if (typeof score !== 'number') {
      return { isValid: false, error: 'Mood score must be a number' };
    }
    
    if (score < 1 || score > 10) {
      return { isValid: false, error: 'Mood score must be between 1 and 10' };
    }
    
    return { isValid: true };
  },

  notes: (notes: string): { isValid: boolean; error?: string } => {
    if (notes && notes.length > 1000) {
      return { isValid: false, error: 'Notes too long (max 1000 characters)' };
    }
    
    return { isValid: true };
  }
};

// XSS prevention utilities
export const sanitizeInput = {
  text: (input: string): string => {
    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .replace(/data:text\/html/gi, '')
      .trim();
  },

  html: (input: string): string => {
    return input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  }
};