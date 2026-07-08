import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../contexts/ToastContext';
import { useState } from 'react';

const navItems = {
  client: [
    { pg: 'c-dash', icon: 'fa-house', label: 'Início', path: '/dashboard' },
    { pg: 'c-book', icon: 'fa-calendar-plus', label: 'Agendar', path: '/book' },
    { pg: 'c-appts', icon: 'fa-calendar-check', label: 'Meus Horários', path: '/appointments' },
  ],
  admin: [
    { pg: 'a-dash', icon: 'fa-chart-line', label: 'Dashboard', path: '/admin' },
    { pg: 'a-appts', icon: 'fa-calendar-days', label: 'Agendamentos', path: '/admin/appointments' },
    { pg: 'a-barb', icon: 'fa-scissors', label: 'Barbeiros', path: '/admin/barbers' },
    { pg: 'a-spec', icon: 'fa-star', label: 'Especialidades', path: '/admin/specialties' },
  ]
};

const titles: Record<string, [string, string]> = {
  'c-dash': ['Início', 'Visão geral'],
  'c-book': ['Agendar', 'Novo agendamento'],
  'c-appts': ['Meus Horários', 'Agendamentos'],
  'a-dash': ['Dashboard', 'Visão geral'],
  'a-appts': ['Agendamentos', 'Todos'],
  'a-barb': ['Barbeiros', 'Equipe'],
  'a-spec': ['Especialidades', 'Serviços'],
};

export default function Layout() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAdmin = user?.role === 'ADMIN';
  const navList = isAdmin ? navItems.admin : navItems.client;

  const currentPg = navList.find(n => location.pathname === n.path)?.pg || navList[0]?.pg;
  const titleInfo = titles[currentPg] || ['', ''];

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
    <>
      <div className={`side-overlay${sidebarOpen ? ' open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        style={{ display: sidebarOpen ? 'block' : 'none', position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 25 }} />
      <aside className="sidebar" style={{
        width: 'var(--sidebar-w)', minWidth: 'var(--sidebar-w)', height: '100vh',
        background: 'var(--bg-surface)', borderRight: '1px solid var(--border-color)',
        display: 'flex', flexDirection: 'column', overflowY: 'auto', zIndex: 30,
        transition: 'left .3s ease',
        ...(sidebarOpen ? { left: 0 } : {})
      }}>
        <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src="/clickbeard_logo.png" alt="CB" style={{ width: 36, height: 36, objectFit: 'contain' }} />
            <div style={{ fontSize: '.85rem', fontWeight: 700, letterSpacing: '1.5px', color: 'var(--text-primary)' }}>
              CLICK<span style={{ color: 'var(--gold)' }}>BEARD</span>
            </div>
          </div>
        </div>
        <nav style={{ flex: 1, padding: '16px 10px' }}>
          <div style={{ fontSize: '.65rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)', padding: '0 12px', marginBottom: 6 }}>
            {isAdmin ? 'Painel' : 'Menu'}
          </div>
          {navList.map(item => (
            <div key={item.pg} onClick={() => handleNav(item.path)}
              style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
                borderRadius: 6, fontSize: '.85rem', fontWeight: location.pathname === item.path ? 600 : 500,
                color: location.pathname === item.path ? 'var(--gold)' : 'var(--text-secondary)',
                background: location.pathname === item.path ? 'rgba(201,168,76,.08)' : 'transparent',
                cursor: 'pointer', transition: 'all .15s', marginBottom: 2
              }}>
              <i className={`fa-solid ${item.icon}`} style={{ width: 18, textAlign: 'center', fontSize: '.85rem' }}></i>
              {item.label}
            </div>
          ))}
        </nav>
        <div style={{ padding: '14px 16px', borderTop: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%', background: 'var(--gold)', color: 'var(--noir)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.72rem', fontWeight: 700, flexShrink: 0
            }}>{initials}</div>
            <div>
              <div style={{ fontSize: '.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>{user?.name}</div>
              <div style={{ fontSize: '.7rem', color: 'var(--text-muted)' }}>{isAdmin ? 'Administrador' : 'Cliente'}</div>
            </div>
          </div>
          <div onClick={handleLogout} style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', marginTop: 8,
            borderRadius: 5, fontSize: '.8rem', color: 'var(--rust)', cursor: 'pointer', transition: '.15s'
          }}>
            <i className="fa-solid fa-right-from-bracket"></i> Sair
          </div>
        </div>
      </aside>
      <div className="app-body" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        <div className="topbar" style={{
          height: 56, minHeight: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 28px', borderBottom: '1px solid rgba(255,255,255,.05)', background: 'var(--bg-main)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button onClick={() => setSidebarOpen(true)}
              style={{ display: 'none', width: 34, height: 34, alignItems: 'center', justifyContent: 'center',
                border: '1px solid var(--border-color)', background: 'transparent', borderRadius: 6,
                color: 'var(--text-secondary)', fontSize: '.85rem', cursor: 'pointer' }}
              className="mobile-toggle">
              <i className="fa-solid fa-bars"></i>
            </button>
            <div>
              <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{titleInfo[0]}</div>
              <div style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>{titleInfo[1]}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button onClick={toggleTheme}
              style={{
                width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '1px solid var(--border-color)', background: 'transparent', borderRadius: 6,
                color: 'var(--text-secondary)', fontSize: '.85rem', cursor: 'pointer', transition: '.15s'
              }}>
              <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
            </button>
          </div>
        </div>
        <div className="content" style={{ flex: 1, overflowY: 'auto', padding: 28 }}>
          <Outlet />
        </div>
      </div>

      <style>{`
        @media(max-width:900px) {
          .mobile-toggle { display: flex !important; }
          .sidebar { position: fixed; left: calc(-1 * var(--sidebar-w) - 20px); box-shadow: 4px 0 24px rgba(0,0,0,.4); }
          .sidebar.open { left: 0; }
          .side-overlay.open { display: block !important; }
          .content { padding: 20px 16px !important; }
          .topbar { padding: 0 16px !important; }
        }
      `}</style>
    </>
  );
}
