import { useState, useEffect } from 'react';
import { listAppointments } from '../services/appointments';
import type { Appointment } from '../services/appointments';
import { listBarbers } from '../services/barbers';
import type { Barber } from '../services/barbers';

const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

function formatDate(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export default function AdminDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);

  useEffect(() => {
    listAppointments().then(setAppointments).catch(() => {});
    listBarbers().then(setBarbers).catch(() => {});
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const todayAppts = appointments.filter(a => a.date === today && a.status === 'CONFIRMED');
  const futureAppts = appointments.filter(a => a.date > today && a.status === 'CONFIRMED');
  const clients = new Set(appointments.map(a => a.clientId)).size;
  const occ = barbers.length > 0 ? Math.round(todayAppts.length / (barbers.length * 20) * 100) : 0;

  const tdSorted = [...todayAppts].sort((a, b) => a.time.localeCompare(b.time));
  const upSorted = [...futureAppts].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 5);

  return (
    <div className="page active" style={{ animation: 'fadeUp .35s ease' }}>
      <div className="hero" style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'var(--bg-surface)', border: '1px solid var(--border-color)',
        borderRadius: 10, padding: '28px 32px', marginBottom: 24,
        position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '.72rem', fontWeight: 700, letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 4 }}>
            Painel Administrativo
          </div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.7rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
            Olá, Admin
          </h1>
          <p style={{ fontSize: '.85rem', color: 'var(--text-muted)', maxWidth: 420 }}>
            Acompanhe agendamentos, gerencie barbeiros e especialidades.
          </p>
        </div>
      </div>

      <div className="stats-row" style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12, marginBottom: 24
      }}>
        <div className="stat" style={{
          padding: 18, background: 'var(--bg-surface)', border: '1px solid var(--border-color)',
          borderRadius: 8, position: 'relative', overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: 'var(--gold)' }}></div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, lineHeight: 1.2 }}>{todayAppts.length}</div>
          <div style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginTop: 2 }}>Agendamentos hoje</div>
        </div>
        <div className="stat" style={{
          padding: 18, background: 'var(--bg-surface)', border: '1px solid var(--border-color)',
          borderRadius: 8, position: 'relative', overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: 'var(--sky)' }}></div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, lineHeight: 1.2 }}>{clients}</div>
          <div style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginTop: 2 }}>Clientes atendidos</div>
        </div>
        <div className="stat" style={{
          padding: 18, background: 'var(--bg-surface)', border: '1px solid var(--border-color)',
          borderRadius: 8, position: 'relative', overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: 'var(--emerald)' }}></div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, lineHeight: 1.2 }}>{barbers.length}</div>
          <div style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginTop: 2 }}>Barbeiros ativos</div>
        </div>
        <div className="stat" style={{
          padding: 18, background: 'var(--bg-surface)', border: '1px solid var(--border-color)',
          borderRadius: 8, position: 'relative', overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: 'var(--rust)' }}></div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, lineHeight: 1.2 }}>{occ}%</div>
          <div style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginTop: 2 }}>Ocupação</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 16 }}>
        <div className="card" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: 20 }}>
          <div className="card-head" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: '.95rem', fontWeight: 600 }}>Agendamentos de Hoje</div>
              <div style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>{today}</div>
            </div>
          </div>
          {tdSorted.length > 0 ? tdSorted.map(a => (
            <div key={a.id} className="appt-mini" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--divider-color)' }}>
              <div className="appt-time-box" style={{
                width: 48, height: 48, borderRadius: 6, background: 'rgba(201,168,76,.06)',
                border: '1px solid rgba(201,168,76,.12)', display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                <div style={{ fontSize: '.95rem', fontWeight: 700, color: 'var(--gold)', lineHeight: 1 }}>{a.time}</div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{a.client?.name || 'Cliente'}</div>
                <div style={{ fontSize: '.75rem', color: 'var(--text-muted)' }}>
                  {a.specialty.name} · {a.barber.name}
                </div>
              </div>
            </div>
          )) : (
            <p style={{ fontSize: '.82rem', color: 'var(--text-muted)', padding: '12px 0' }}>Nenhum agendamento hoje.</p>
          )}
        </div>
        <div className="card" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, padding: 20 }}>
          <div className="card-head" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: '.95rem', fontWeight: 600 }}>Próximos</div>
              <div style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>Agendamentos futuros</div>
            </div>
          </div>
          {upSorted.length > 0 ? upSorted.map(a => (
            <div key={a.id} className="appt-mini" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--divider-color)' }}>
              <div className="appt-time-box" style={{
                width: 'auto', padding: '6px 10px', borderRadius: 6,
                background: 'rgba(201,168,76,.06)', border: '1px solid rgba(201,168,76,.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                <div style={{ fontSize: '.75rem', fontWeight: 700, color: 'var(--gold)', lineHeight: 1 }}>{formatDate(a.date)}</div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{a.client?.name || 'Cliente'}</div>
                <div style={{ fontSize: '.75rem', color: 'var(--text-muted)' }}>
                  {a.time} · {a.specialty.name}
                </div>
              </div>
            </div>
          )) : (
            <p style={{ fontSize: '.82rem', color: 'var(--text-muted)', padding: '12px 0' }}>Nenhum futuro.</p>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .appt-mini:last-child { border-bottom: none !important; }
        @media(max-width:900px) {
          .grid-2 { grid-template-columns: 1fr !important; }
          .stats-row { grid-template-columns: 1fr 1fr !important; }
        }
        @media(max-width:480px) {
          .stats-row { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
