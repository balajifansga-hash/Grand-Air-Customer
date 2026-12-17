import { CustomerProfile, ScannedUnitCertificate, EmailRecord } from '../types';

const getApiBase = (): string => {
  const env = (import.meta as any).env;
  if (env && env.VITE_API_URL) {
    const customUrl = String(env.VITE_API_URL).trim();
    return customUrl.replace(/\/$/, '') + (customUrl.endsWith('/api') ? '' : '/api');
  }
  if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    return 'http://localhost:5000/api';
  }
  return 'https://grand-air-backend.onrender.com/api';
};

const API_BASE = getApiBase();
const STORAGE_PROFILE_KEY = 'grand_air_customer_profile';
const STORAGE_REGISTERED_UNITS = 'grand_air_customer_registered_units';
const STORAGE_EMAILS_KEY = 'grand_air_customer_emails';

export const FALLBACK_MANUFACTURED_UNITS = [
  {
    serialNumber: 'GA-CF-202611-B04-0012',
    productName: 'Grand Air Active Air Ceiling Fan (1200mm / 48")',
    modelNumber: 'Active Air 1200mm',
    batchNumber: 'GA-B20261109-004',
    verificationCode: '8K92-M4P7',
    status: 'manufactured'
  },
  {
    serialNumber: 'GA-CF-202611-B01-0001',
    productName: 'Grand Air Active Air Ceiling Fan (1200mm / 48")',
    modelNumber: 'Active Air 1200mm',
    batchNumber: 'GA-B20261109-001',
    verificationCode: '7T4X-9L2R',
    status: 'manufactured'
  },
  {
    serialNumber: 'GA-CF-202611-B01-0002',
    productName: 'Grand Air Active Air Ceiling Fan (1200mm / 48")',
    modelNumber: 'Active Air 1200mm',
    batchNumber: 'GA-B20261109-001',
    verificationCode: '9H3W-1B8C',
    status: 'manufactured'
  },
  {
    serialNumber: 'GA-CF-202611-B01-0003',
    productName: 'Grand Air Active Air Ceiling Fan (1200mm / 48")',
    modelNumber: 'Active Air 1200mm',
    batchNumber: 'GA-B20261109-001',
    verificationCode: '5K2P-7N9A',
    status: 'manufactured'
  }
];

export const CustomerApiService = {
  // Local profile persistence
  getSavedProfile(): CustomerProfile | null {
    try {
      const data = localStorage.getItem(STORAGE_PROFILE_KEY);
      if (!data || data === 'undefined' || data === 'null') return null;
      const parsed = JSON.parse(data);
      if (!parsed || typeof parsed !== 'object') return null;
      
      // Ensure safe fallback values so no undefined errors occur
      return {
        name: String(parsed.name || '').trim(),
        phone: String(parsed.phone || '').trim(),
        address: String(parsed.address || parsed.city || 'Registered Home Address').trim(),
        city: String(parsed.city || '').trim(),
        email: String(parsed.email || '').trim(),
        upiId: parsed.upiId ? String(parsed.upiId).trim() : undefined,
        registeredAt: parsed.registeredAt || new Date().toISOString()
      };
    } catch {
      return null;
    }
  },

  saveProfile(profile: CustomerProfile): void {
    try {
      const safeProfile: CustomerProfile = {
        name: String(profile.name || '').trim(),
        phone: String(profile.phone || '').trim(),
        address: String(profile.address || '').trim(),
        city: String(profile.city || '').trim(),
        email: String(profile.email || '').trim().toLowerCase(),
        upiId: profile.upiId ? String(profile.upiId).trim() : undefined,
        registeredAt: profile.registeredAt || new Date().toISOString()
      };
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(safeProfile));
    } catch (e) {
      console.warn('Profile save warning:', e);
    }
  },

  clearProfile(): void {
    try {
      localStorage.removeItem(STORAGE_PROFILE_KEY);
      localStorage.removeItem(STORAGE_REGISTERED_UNITS);
    } catch {}
  },

  // Saved appliances strictly scoped to customer's unique phone or email
  getRegisteredAppliances(identifier?: any): ScannedUnitCertificate[] {
    if (!identifier) {
      const savedProfile = this.getSavedProfile();
      identifier = savedProfile?.phone || savedProfile?.email;
    }
    if (!identifier) return [];

    const cleanId = String(identifier).trim().toLowerCase();
    const key = `${STORAGE_REGISTERED_UNITS}_${cleanId}`;
    try {
      const data = localStorage.getItem(key);
      if (!data) return [];
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveRegisteredAppliance(cert: ScannedUnitCertificate, identifier?: any): void {
    if (!identifier) {
      const savedProfile = this.getSavedProfile();
      identifier = cert.warrantyRegistration?.customerPhone || savedProfile?.phone || cert.warrantyRegistration?.customerEmail || savedProfile?.email;
    }
    if (!identifier) return;

    const cleanId = String(identifier).trim().toLowerCase();
    const key = `${STORAGE_REGISTERED_UNITS}_${cleanId}`;
    const list = this.getRegisteredAppliances(cleanId);
    const updated = [cert, ...list.filter(item => item.serialNumber !== cert.serialNumber)];
    try {
      localStorage.setItem(key, JSON.stringify(updated));
    } catch (e) {
      console.warn('saveRegisteredAppliance warning:', e);
    }
  },

  // Query registered fans from backend database with local fallback
  async fetchCustomerRegisteredAppliances(identifier: any): Promise<ScannedUnitCertificate[]> {
    if (!identifier) return [];
    try {
      const cleanId = encodeURIComponent(String(identifier).trim().toLowerCase());
      const res = await fetch(`${API_BASE}/units/customer/${cleanId}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          const key = `${STORAGE_REGISTERED_UNITS}_${String(identifier).trim().toLowerCase()}`;
          localStorage.setItem(key, JSON.stringify(json.data));
          return json.data;
        }
      }
    } catch (e) {
      console.warn('Could not query customer units from backend:', e);
    }
    return this.getRegisteredAppliances(identifier);
  },

  // Verify Serial Number from scanned QR code (backend-authoritative, zero fake fallback)
  async verifySerialNumber(serialNumber: string): Promise<{
    success: boolean;
    genuine: boolean;
    certificate?: ScannedUnitCertificate;
    message?: string;
  }> {
    const raw = String(serialNumber || '').trim();
    const match = raw.match(/GA-[A-Z0-9]{2,4}-\d{6}-B\d{2,4}-\d{3,5}/i);
    const cleanSerial = match ? match[0].toUpperCase() : raw.toUpperCase();

    try {
      const res = await fetch(`${API_BASE}/verify/${encodeURIComponent(cleanSerial)}`, {
        signal: AbortSignal.timeout(25000)
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data && data.success && data.genuine && data.certificate) {
        const cert = data.certificate;
        const wr = cert.warrantyRegistration;
        if (cert.isWarrantyRegistered || (wr && (wr.customerName || wr.customerPhone || wr.registeredAt))) {
          return {
            success: false,
            genuine: false,
            message: `This serial number (${cleanSerial}) is already registered for warranty! Each fan can only be registered once.`
          };
        }
        return data;
      }

      return {
        success: false,
        genuine: false,
        message: data?.message || `Serial number "${cleanSerial}" is not registered in Grand Air official records.`
      };
    } catch {
      return {
        success: false,
        genuine: false,
        message: 'Unable to reach Grand Air verification server. Please check your internet connection and try again.'
      };
    }
  },

  // Register Customer Warranty (backend-authoritative, never activates locally on failure)
  async registerCustomerWarranty(serialNumber: string, profile: CustomerProfile): Promise<{
    success: boolean;
    message: string;
    data?: any;
  }> {
    const raw = String(serialNumber || '').trim();
    const match = raw.match(/GA-[A-Z0-9]{2,4}-\d{6}-B\d{2,4}-\d{3,5}/i);
    const cleanSerial = match ? match[0].toUpperCase() : raw.toUpperCase();

    try {
      const res = await fetch(`${API_BASE}/units/${encodeURIComponent(cleanSerial)}/register-warranty`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: profile.name,
          customerPhone: profile.phone,
          customerEmail: profile.email || '',
          customerAddress: profile.address || '',
          customerCity: profile.city || profile.address || '',
          dealerName: 'Grand Air Box Packaging QR Scan'
        }),
        signal: AbortSignal.timeout(25000)
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success) {
        return json;
      }
      return {
        success: false,
        message: json?.message || `Unable to register warranty for ${cleanSerial}. Please try again.`
      };
    } catch {
      return {
        success: false,
        message: 'Unable to reach Grand Air server. Warranty was not activated — please retry when online.'
      };
    }
  },

  // Fetch local cached email notifications if any (never calls admin-only /api/emails)
  async getEmailLogs(): Promise<EmailRecord[]> {
    try {
      const localEmails = JSON.parse(localStorage.getItem(STORAGE_EMAILS_KEY) || '[]');
      return Array.isArray(localEmails) ? localEmails : [];
    } catch {
      return [];
    }
  }
};
