import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../contexts/ToastContext';
import { useState } from 'react';
import styles from './Layout.module.css';

const navItems = {
  client: [
    { pg: 'c-dash', icon: 'fa-house', label: 'Início', path: '/dashboard' },
    { pg: 'c-book', icon: 'fa-calendar-plus', label: 'Agendar', path: '/book' },
    { pg: 'c-appts', icon: 'fa-calendar-check', label: 'Meus Horários', path: '/appointments' },
    { pg: 'c-settings', icon: 'fa-gear', label: 'Configurações', path: '/settings' },
  ],
  barber: [
    { pg: 'b-dash', icon: 'fa-house', label: 'Início', path: '/barber' },
    { pg: 'b-settings', icon: 'fa-gear', label: 'Configurações', path: '/settings' },
  ],
  admin: [
    { pg: 'a-dash', icon: 'fa-chart-line', label: 'Painel', path: '/admin' },
    { pg: 'a-appts', icon: 'fa-calendar-days', label: 'Agendamentos', path: '/admin/appointments' },
    { pg: 'a-barb', icon: 'fa-scissors', label: 'Barbeiros', path: '/admin/barbers' },
    { pg: 'a-spec', icon: 'fa-star', label: 'Especialidades', path: '/admin/specialties' },
    { pg: 'a-settings', icon: 'fa-gear', label: 'Configurações', path: '/settings' },
  ]
};

export default function Layout() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAdmin = user?.role === 'ADMIN';
  const isBarber = user?.role === 'BARBER';
  const navList = isAdmin ? navItems.admin : isBarber ? navItems.barber : navItems.client;

  function handleNav(path: string) {
    setSidebarOpen(false);
    navigate(path);
  }

  async function handleLogout() {
    await signOut().catch(() => {});
    toast('Você saiu.', 'info');
    navigate('/login');
  }

  const initials = user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '??';

  return (
    <div className={styles.layout}>
      <div 
        className={`${styles.overlay} ${sidebarOpen ? styles.overlayOpen : ''}`} 
        onClick={() => setSidebarOpen(false)} 
      />

      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sideTop}>
          <div className={styles.sideLogo} onClick={() => handleNav(isAdmin ? '/admin' : isBarber ? '/barber' : '/dashboard')}>
            <img src="/clickbeard_logo.png" alt="CB" />
            <div className={styles.sideLogoText}>
              CLICK<span>BEARD</span>
            </div>
          </div>
        </div>

        <nav className={styles.sideNav}>
          <div className={styles.sideLabel}>{isAdmin ? 'Painel' : isBarber ? 'Painel' : 'Menu'}</div>
          {navList.map(item => {
            const isActive = location.pathname === item.path;
            return (
              <button 
                key={item.pg} 
                onClick={() => handleNav(item.path)}
                className={`${styles.navLink} ${isActive ? styles.navLinkOn : ''}`}
                style={{ border: 'none', background: isActive ? '' : 'transparent', width: '100%', textAlign: 'left', fontFamily: 'inherit' }}
              >
                <i className={`fa-solid ${item.icon}`}></i>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className={styles.sideBottom}>
          <div className={styles.sideUser}>
            <div className={styles.sideUserAv}>{initials}</div>
            <div className={styles.sideUserInfo}>
              <div className={styles.sideUserName}>{user?.name}</div>
              <div className={styles.sideUserRole}>{isAdmin ? 'Administrador' : isBarber ? 'Barbeiro' : 'Cliente'}</div>
            </div>
          </div>
          
          <div className={styles.sideActions}>
            <button aria-label="Alternar Tema" onClick={toggleTheme} className={`${styles.sideActionBtn} ${styles.themeBtn}`}>
              <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
            </button>
            <button aria-label="Sair" onClick={handleLogout} className={`${styles.sideActionBtn} ${styles.logoutBtn}`}>
              <i className="fa-solid fa-right-from-bracket"></i>
            </button>
          </div>
        </div>
      </aside>

      <div className={styles.appBody}>
        <header className={styles.topbar}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button 
              aria-label="Menu"
              onClick={() => setSidebarOpen(true)}
              style={{ width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: '1px solid var(--border-color)', borderRadius: 6, color: 'var(--text-secondary)', cursor: 'pointer' }}
            >
              <i className="fa-solid fa-bars"></i>
            </button>
            <div className={styles.topbarBrand}>
              CLICK<span>BEARD</span>
            </div>
          </div>
        </header>

        <main className={styles.content}>
          <div className={styles.contentInner}>
            <Outlet />
          </div>
        </main>
      </div>

      <nav className={styles.bottomNav}>
        <div className={styles.bottomNavInner}>
          {navList.map(item => {
            const isActive = location.pathname === item.path;
            return (
              <a 
                key={item.pg} 
                href="#" 
                onClick={(e) => { e.preventDefault(); handleNav(item.path); }}
                className={`${styles.bottomNavItem} ${isActive ? styles.bottomNavItemOn : ''}`}
              >
                <i className={`fa-solid ${item.icon}`}></i>
                <span>{item.label}</span>
              </a>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
