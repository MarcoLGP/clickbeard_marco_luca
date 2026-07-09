import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../contexts/ToastContext';
import { useConfirm } from '../contexts/ConfirmContext';
import { listAppointments, cancelAppointment } from '../services/appointments';
import type { Appointment } from '../services/appointments';
import styles from './ClientAppointments.module.css';
import sharedStyles from '../styles/shared.module.css';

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
  const { confirm } = useConfirm();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listAppointments()
      .then(setAppointments)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const sorted = [...appointments].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

  async function handleCancel(id: number) {
    const isConfirmed = await confirm({
      title: 'Cancelar agendamento?',
      message: 'O horário ficará disponível para outros clientes.',
      type: 'danger',
      cancelText: 'Voltar',
      confirmText: 'Cancelar'
    });

    if (!isConfirmed) return;

    try {
      await cancelAppointment(id);
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'CANCELLED' } : a));
      toast('Agendamento cancelado.', 'warn');
    } catch (err: any) {
      toast(err?.response?.data?.message || 'Erro ao cancelar.', 'err');
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.secHead}>
        <div className={styles.secRow}>
          <div>
            <div className={styles.secTitle}>Meus Horários</div>
            <div className={styles.secDesc}>Visualize e gerencie seus agendamentos</div>
          </div>
          <button className={`${sharedStyles.btn} ${sharedStyles.btnGold} ${sharedStyles.btnSm}`} onClick={() => navigate('/book')}>
            <i className="fa-solid fa-plus"></i> Novo
          </button>
        </div>
      </div>

      <div className={styles.apptList}>
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={styles.apptRow}>
              <div className={styles.skeleton} style={{ width: 54, height: 54, borderRadius: 8 }} />
              <div className={styles.apptInfo}>
                <div className={styles.skeleton} style={{ width: 120, height: 16, marginBottom: 8 }} />
                <div className={styles.skeleton} style={{ width: 180, height: 12 }} />
              </div>
            </div>
          ))
        ) : sorted.length === 0 ? (
          <div className={styles.emptyState}>
            <i className={`fa-regular fa-calendar ${styles.emptyIcon}`}></i>
            <h3 className={styles.emptyTitle}>Sem agendamentos</h3>
            <p className={styles.emptyDesc}>Nenhum agendamento encontrado.</p>
          </div>
        ) : sorted.map(a => {
          const [, m, d] = a.date.split('-').map(Number);
          const past = a.date < today || (a.date === today && a.time < nowTime());
          const canC = a.status === 'CONFIRMED' && canCancel(a);
          return (
            <div key={a.id} className={`${styles.apptRow} ${a.status === 'CANCELLED' ? styles.apptRowCancelled : ''}`}>
              <div className={styles.apptDateBlock}>
                <div className={styles.apptDateDay}>{d}</div>
                <div className={styles.apptDateMonth}>{MONTHS[m - 1]}</div>
              </div>
              <div className={styles.apptInfo}>
                <div className={styles.apptInfoTop}>
                  <span className={styles.apptSpecName}>{a.specialty.name}</span>
                  <span className={`${sharedStyles.tag} ${a.status === 'CONFIRMED' ? (past ? sharedStyles.tagGold : sharedStyles.tagOk) : sharedStyles.tagCancel}`}>
                    {a.status === 'CONFIRMED' ? (past ? 'Realizado' : 'Confirmado') : 'Cancelado'}
                  </span>
                </div>
                <div className={styles.apptDet}>
                  <i className="fa-solid fa-scissors"></i> {a.barber.name}
                  &nbsp; <i className="fa-regular fa-clock" style={{ marginLeft: 6 }}></i> {a.time}
                  &nbsp; — {formatDate(a.date)}
                </div>
              </div>
              <div className={styles.apptEnd}>
                {canC && (
                  <button className={`${sharedStyles.btn} ${sharedStyles.btnRed} ${sharedStyles.btnSm}`} onClick={() => handleCancel(a.id)} style={{ padding: '6px 12px', fontSize: '.75rem' }}>
                    <i className="fa-solid fa-xmark"></i> Cancelar
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
