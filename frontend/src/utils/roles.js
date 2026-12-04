export const ROLE_HOME = { user: '/client', gestionnaire: '/manager', admin: '/admin' };
export const ROLE_LABEL = { user: 'Client', gestionnaire: 'Manager', admin: 'Administrateur' };
export const homeFor = (role) => ROLE_HOME[role] || '/login';
