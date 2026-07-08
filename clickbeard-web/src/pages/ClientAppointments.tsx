import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../contexts/ToastContext';
import { listAppointments, cancelAppointment } from '../services/appointments';
import type { Appointment } from '../services/appointments';

const MONTHS = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

function formatDate(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

function nowTime() {
  const n = new Date();
  return `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`;
}

function canCancel(a: Appointment): boolean {
  const [y, m, d] = a.date.split('-').map(Number);
  const [h, mi] = a.time.split(':').map(Number);
  const apptDate = new Date(y, m - 1, d, h, mi);
  return apptDate.getTime() - new Date().getTime() > 7200000;
}

export default function ClientAppointments() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [cancelId, setCancelId] = useState<number | null>(null);

  useEffect(() => {
    listAppointments().then(setAppointments).catch(() => {});
  }, []);

  const today = new Date().toISOString().split('T')[0];

  const sorted = [...appointments].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

  async function doCancel() {
    if (!cancelId) return;
    try {
      await cancelAppointment(cancelId);
      setAppointments(prev => prev.map(a => a.id === cancelId ? { ...a, status: 'CANCELLED' } : a));
      toast('Agendamento cancelado.', 'warn');
    } catch (err: any) {
      toast(err?.response?.data?.message || 'Erro ao cancelar.', 'err');
    }
    setCancelId(null);
  }

  return (
    <div className="page active" style={{ animation: 'fadeUp .35s ease' }}>
      <div className="sec-head" style={{ marginBottom: 24 }}>
        <div className="sec-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              Meus Horários
            </div>
            <div style={{ fontSize: '.85rem', color: 'var(--text-muted)', marginTop: 2 }}>
              Visualize e gerencie seus agendamentos
            </div>
          </div>
          <button className="btn btn-gold btn-sm" onClick={() => navigate('/book')}>
            <i className="fa-solid fa-plus"></i> Novo
          </button>
        </div>
      </div>

      <div className="appt-list" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {sorted.length === 0 ? (
          <div className="empty" style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
            <i className="fa-regular fa-calendar" style={{ fontSize: '2.4rem', color: 'var(--smoke)', marginBottom: 12, display: 'block' }}></i>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Sem agendamentos</h3>
            <p style={{ fontSize: '.82rem' }}>Nenhum agendamento encontrado.</p>
          </div>
        ) : sorted.map(a => {
          const [, m, d] = a.date.split('-').map(Number);
          const past = a.date < today || (a.date === today && a.time < nowTime());
          const canC = a.status === 'CONFIRMED' && canCancel(a);
          return (
            <div key={a.id} className="appt-row" style={{
              display: 'flex', alignItems: 'center', gap: 16, padding: '18px 20px',
              background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8,
              opacity: a.status === 'CANCELLED' ? 0.6 : 1
            }}>
              <div className="appt-date-block" style={{
                width: 54, height: 54, borderRadius: 8, background: 'rgba(201,168,76,.06)',
                border: '1px solid rgba(201,168,76,.12)', display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--gold)', lineHeight: 1 }}>{d}</div>
                <div style={{ fontSize: '.6rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginTop: 1 }}>
                  {MONTHS[m - 1]}
                </div>
              </div>
              <div className="appt-info" style={{ flex: 1, minWidth: 0 }}>
                <div className="appt-info-top" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                  <span style={{ fontSize: '.92rem', fontWeight: 600 }}>{a.specialty.name}</span>
                  <span className={`tag ${a.status === 'CONFIRMED' ? (past ? 'tag-gold' : 'tag-ok') : 'tag-cancel'}`}>
                    {a.status === 'CONFIRMED' ? (past ? 'Realizado' : 'Confirmado') : 'Cancelado'}
                  </span>
                </div>
                <div className="appt-det" style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>
                  <i className="fa-solid fa-scissors" style={{ marginRight: 3 }}></i> {a.barber.name}
                  &nbsp; <i className="fa-regular fa-clock" style={{ marginRight: 3 }}></i> {a.time}
                  — {formatDate(a.date)}
                </div>
              </div>
              <div className="appt-end" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                {canC && (
                  <button className="btn btn-red btn-sm" onClick={() => setCancelId(a.id)}
                    style={{ padding: '6px 12px', fontSize: '.75rem' }}>
                    <i className="fa-solid fa-xmark"></i> Cancelar
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Cancel Modal */}
      <div className={`overlay${cancelId ? ' open' : ''}`}
        style={{ display: cancelId ? 'flex' : 'none' }}>
        <div className="modal" style={{ maxWidth: 380, textAlign: 'center' }}>
          <div style={{
            width: 50, height: 50, borderRadius: '50%', margin: '0 auto 14px',
            background: 'rgba(196,92,58,.1)', color: 'var(--rust)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem'
          }}><i className="fa-solid fa-triangle-exclamation"></i></div>
          <div style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: 6 }}>Cancelar agendamento?</div>
          <p style={{ fontSize: '.85rem', color: 'var(--text-muted)', marginBottom: 20 }}>
            O horário ficará disponível para outros clientes.
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
            <button className="btn btn-outline btn-sm" onClick={() => setCancelId(null)}>Manter</button>
            <button className="btn btn-red btn-sm" onClick={doCancel}>
              <i className="fa-solid fa-xmark"></i> Cancelar
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .appt-row:hover { border-color: var(--smoke) !important; }
      `}</style>
    </div>
  );
}
