import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { AdminRole } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { AdminLogin } from '../../pages/admin/AdminLogin';

interface ProtectedRouteProps {
  allowedRoles?: AdminRole[];
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles = ['admin_total', 'deposito', 'editor_catalogo'],
  children,
}) => {
  const { authenticated, loading, hasRole } = useAuth();

  if (loading) {
    return (
      <div style={{ minHeight: '50vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}>
        Verificando permisos RBAC...
      </div>
    );
  }

  if (!authenticated) {
    return <AdminLogin />;
  }

  if (!hasRole(allowedRoles)) {
    return (
      <div className="adm-card adm-card-pad" style={{ maxWidth: 520, margin: '40px auto', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
        <ShieldAlert size={32} color="#DC2626" />
        <h2 style={{ fontSize: 16, fontWeight: 700 }}>Acceso Restringido por Rol (RBAC)</h2>
        <p style={{ fontSize: 12.5, color: 'var(--adm-muted)' }}>
          Tu cuenta actual no tiene permisos para ver o modificar este módulo. Solicitá acceso al SuperAdmin.
        </p>
      </div>
    );
  }

  return <>{children}</>;
};
