// API endpoints for backend communication
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000';
const API_BASE_URL = `${API_BASE}/api/auth/user`;

export const apiClient = {
  // Sign in user
  signIn: async (email: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to sign in');
    }

    return response.json();
  },

  // Register new user with generated username
  signUp: async (userData: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
    role?: string;
    college?: string;
    company?: string;
    institution?: string;
    captchaToken?: string | null;
  }) => {
    // Generate username from first name + last name + last 3 digits of phone
    const last3Digits = userData.phone.slice(-3);
    const username = `${userData.firstName}${userData.lastName}${last3Digits}`.toLowerCase();
    
    console.log('Registering user with generated username:', username);

    const payload: any = {
      username,
      email: userData.email,
      password: userData.password,
    };

    // Attach optional profile fields when available
    if (userData.role) payload.role = userData.role;
    if (userData.firstName || userData.lastName) payload.fullName = `${userData.firstName || ''} ${userData.lastName || ''}`.trim();
    if (userData.phone) payload.phone = userData.phone.replace(/\D/g, '');
    if (userData.college) payload.collegeName = userData.college;
    if (userData.company) payload.companyName = userData.company;
    if (userData.institution) payload.institutionName = userData.institution;
  if ((userData as any).captchaToken) payload.captchaToken = (userData as any).captchaToken;

    const response = await fetch(`${API_BASE_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to register');
    }

    return response.json();
  },
};