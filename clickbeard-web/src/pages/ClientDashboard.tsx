import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { listAppointments } from '../services/appointments';
import type { Appointment } from '../services/appointments';
import { listBarbers } from '../services/barbers';
import type { Barber } from '../services/barbers';

function formatDate(dateStr: string) {
  const [, m, d] = dateStr.split('-').map(Number);
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  return `${d} ${months[m - 1]}`;
}

export default function ClientDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);

  useEffect(() => {
    listAppointments().then(setAppointments).catch(() => {});
    listBarbers().then(setBarbers).catch(() => {});
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const nowTime = new Date().toTimeString().slice(0, 5);
  const activeAppts = appointments.filter(a => a.status === 'CONFIRMED' && (a.date > today || (a.date === today && a.time >= nowTime)))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const nextAppt = activeAppts[0];
  const upcomingCount = activeAppts.length - 1;

  const firstName = user?.name?.split(' ')[0] || '';

  return (
    <div className="page active" style={{ animation: 'fadeUp .35s ease' }}>
      <div className="hero" style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'var(--bg-surface)', border: '1px solid var(--border-color)',
        borderRadius: 10, padding: '28px 32px', marginBottom: 24,
        position: 'relative', overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute', top: -30, right: -30, width: 120, height: 120,
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(201,168,76,.1) 0%, transparent 70%)'
        }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '.72rem', fontWeight: 700, letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 4 }}>
            Bem-vindo de volta
          </div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.7rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
            {firstName}
          </h1>
          <p style={{ fontSize: '.85rem', color: 'var(--text-muted)', maxWidth: 420 }}>
            Agende seu próximo horário com os melhores barbeiros da região.
          </p>
        </div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <button className="btn btn-gold" onClick={() => navigate('/book')}>
            <i className="fa-solid fa-calendar-plus"></i> Agendar Agora
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
        <div className="action-card" onClick={() => navigate('/book')} style={{
          display: 'flex', alignItems: 'center', gap: 12, padding: 16,
          background: 'var(--bg-surface)', border: '1px solid var(--border-color)',
          borderRadius: 8, cursor: 'pointer', transition: 'all .2s'
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: 8, display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '1rem', flexShrink: 0,
            background: 'rgba(201,168,76,.1)', color: 'var(--gold)'
          }}><i className="fa-solid fa-calendar-plus"></i></div>
          <div>
            <div style={{ fontSize: '.85rem', fontWeight: 600 }}>Novo Agendamento</div>
            <div style={{ fontSize: '.72rem', color: 'var(--text-muted)', marginTop: 1 }}>Escolha barbeiro e horário</div>
          </div>
        </div>
        <div className="action-card" onClick={() => navigate('/appointments')} style={{
          display: 'flex', alignItems: 'center', gap: 12, padding: 16,
          background: 'var(--bg-surface)', border: '1px solid var(--border-color)',
          borderRadius: 8, cursor: 'pointer', transition: 'all .2s'
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: 8, display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '1rem', flexShrink: 0,
            background: 'rgba(74,144,217,.1)', color: 'var(--sky)'
          }}><i className="fa-solid fa-calendar-check"></i></div>
          <div>
            <div style={{ fontSize: '.85rem', fontWeight: 600 }}>Meus Horários</div>
            <div style={{ fontSize: '.72rem', color: 'var(--text-muted)', marginTop: 1 }}>Veja seus agendamentos</div>
          </div>
        </div>
        <div className="action-card" style={{
          display: 'flex', alignItems: 'center', gap: 12, padding: 16,
          background: 'var(--bg-surface)', border: '1px solid var(--border-color)',
          borderRadius: 8, cursor: 'default'
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: 8, display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '1rem', flexShrink: 0,
            background: 'rgba(45,155,110,.1)', color: 'var(--emerald)'
          }}><i className="fa-solid fa-clock"></i></div>
          <div>
            <div style={{ fontSize: '.85rem', fontWeight: 600 }}>Funcionamento</div>
            <div style={{ fontSize: '.72rem', color: 'var(--text-muted)', marginTop: 1 }}>Seg—Sáb, 8h — 18h</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 16 }}>
        <div className="card" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: 20 }}>
          <div className="card-head" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: '.95rem', fontWeight: 600 }}>Próximo Agendamento</div>
              <div style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>Seu horário mais próximo</div>
            </div>
          </div>
          {nextAppt ? (
            <>
              <div className="appt-mini" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0' }}>
                <div className="appt-time-box" style={{
                  width: 48, height: 48, borderRadius: 6, background: 'rgba(201,168,76,.06)',
                  border: '1px solid rgba(201,168,76,.12)', display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                  <div style={{ fontSize: '.95rem', fontWeight: 700, color: 'var(--gold)', lineHeight: 1 }}>{nextAppt.time}</div>
                  <div style={{ fontSize: '.6rem', color: 'var(--text-muted)' }}>{formatDate(nextAppt.date)}</div>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{nextAppt.specialty.name}</div>
                  <div style={{ fontSize: '.75rem', color: 'var(--text-muted)' }}>
                    <i className="fa-solid fa-scissors" style={{ marginRight: 3 }}></i> {nextAppt.barber.name}
                  </div>
                </div>
                <span className="tag tag-ok">Confirmado</span>
              </div>
              {upcomingCount > 0 && (
                <p style={{ fontSize: '.78rem', color: 'var(--text-muted)', padding: '8px 12px 0' }}>
                  + {upcomingCount} agendamento(s) futuro(s)
                </p>
              )}
            </>
          ) : (
            <div className="empty" style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)' }}>
              <i className="fa-regular fa-calendar" style={{ fontSize: '2rem', color: 'var(--smoke)', marginBottom: 8, display: 'block' }}></i>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Sem agendamentos</h3>
              <p style={{ fontSize: '.82rem' }}>Agende seu próximo horário!</p>
            </div>
          )}
        </div>
        <div className="card" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: 20 }}>
          <div className="card-head" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: '.95rem', fontWeight: 600 }}>Nossos Barbeiros</div>
              <div style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>Equipe especializada</div>
            </div>
          </div>
          {barbers.slice(0, 4).map(b => {
            const initials = b.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
            return (
              <div key={b.id} className="barber-mini" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--divider-color)' }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, var(--caramel), var(--honey))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.7rem', fontWeight: 700, color: 'var(--noir)', flexShrink: 0
                }}>{initials}</div>
                <div>
                  <div style={{ fontSize: '.85rem', fontWeight: 500, color: 'var(--text-primary)' }}>{b.name}</div>
                  <div style={{ fontSize: '.72rem', color: 'var(--text-muted)' }}>{b.specialties.map(s => s.name).join(', ')}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .action-card:hover { border-color: var(--gold) !important; transform: translateY(-2px); }
        .barber-mini:last-child { border-bottom: none !important; }
        @media(max-width:900px) {
          .hero { flex-direction: column !important; text-align: center !important; gap: 16px !important; }
          .hero-right { width: 100%; }
          .hero-right .btn { width: 100%; }
          .action-grid > div { grid-template-columns: 1fr !important; }
          .grid-2 { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
