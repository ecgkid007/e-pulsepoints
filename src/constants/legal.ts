/**
 * Legal and Contact Constants for ECG Kid
 * 
 * These URLs and contact details are used throughout the app
 * for legal compliance and user support.
 */

export const LEGAL_URLS = {
  /**
   * Main legal documents landing page
   */
  main: 'https://ecgkid-pulsepoint.web.app/',
  
  /**
   * Privacy Policy (GDPR + CCPA compliant)
   * Required for Google Play Store submission
   */
  privacyPolicy: 'https://ecgkid-pulsepoint.web.app/privacy-policy.html',
  
  /**
   * Terms of Service
   * Includes medical disclaimer, user conduct, liability limitations
   */
  termsOfService: 'https://ecgkid-pulsepoint.web.app/terms-of-service.html',
  
  /**
   * Medical Disclaimer
   * Critical warnings about educational use only
   */
  medicalDisclaimer: 'https://ecgkid-pulsepoint.web.app/medical-disclaimer.html',
} as const;

export const CONTACT_INFO = {
  /**
   * Primary support email for user issues and questions
   */
  supportEmail: 'support@ecgkid.com',
  
  /**
   * General inquiries and business contact
   */
  generalEmail: 'epulsepoints@gmail.com',
  
  /**
   * Business address for legal purposes
   */
  address: {
    organization: 'E-Pulsepoints Team',
    line1: 'Chinchwad, Pune',
    line2: 'Maharashtra, India 411033',
    country: 'India',
  },
  
  /**
   * Formatted address string
   */
  addressString: 'Chinchwad, Pune, Maharashtra, India 411033',
  
  /**
   * Expected response time for support requests
   */
  responseTime: '3-5 business days',
} as const;

export const LEGAL_METADATA = {
  /**
   * Legal jurisdiction
   */
  jurisdiction: 'Maharashtra, India',
  
  /**
   * Governing law
   */
  governingLaw: 'Laws of Maharashtra, India',
  
  /**
   * Company/Developer name
   */
  developer: 'E-Pulsepoints Team',
  
  /**
   * App package name
   */
  packageName: 'com.ecgkid.pulsepoints',
  
  /**
   * Minimum age requirement
   */
  minimumAge: 18,
  
  /**
   * Effective date of legal documents
   */
  effectiveDate: 'October 21, 2025',
} as const;

/**
 * Helper function to open legal document in external browser
 */
export const openLegalDocument = (type: keyof typeof LEGAL_URLS) => {
  const url = LEGAL_URLS[type];
  if (typeof window !== 'undefined') {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
};

/**
 * Helper function to compose support email
 */
export const composeSupportEmail = (subject?: string) => {
  const mailtoUrl = `mailto:${CONTACT_INFO.supportEmail}${
    subject ? `?subject=${encodeURIComponent(subject)}` : ''
  }`;
  if (typeof window !== 'undefined') {
    window.location.href = mailtoUrl;
  }
};

/**
 * Helper function to get formatted contact info for display
 */
export const getFormattedContactInfo = () => {
  return {
    support: CONTACT_INFO.supportEmail,
    general: CONTACT_INFO.generalEmail,
    address: `${CONTACT_INFO.address.organization}\n${CONTACT_INFO.address.line1}\n${CONTACT_INFO.address.line2}`,
  };
};
