import { useState, useEffect } from 'react';
import { listAppointments } from '../services/appointments';
import type { Appointment } from '../services/appointments';
import styles from './AdminAppointments.module.css';
import sharedStyles from '../styles/shared.module.css';

const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const MONTHS_FULL = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const DAYS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

function formatDate(dateStr: string) {
  const [, m, d] = dateStr.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

function formatDateFull(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return `${DAYS[dt.getDay()]}, ${d} de ${MONTHS_FULL[m - 1]} de ${y}`;
}

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filter, setFilter] = useState<'today' | 'future' | 'all'>('today');
  const [detailId, setDetailId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listAppointments()
      .then(setAppointments)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const today = new Date().toISOString().split('T')[0];

  let filtered = [...appointments];
  if (filter === 'today') filtered = filtered.filter(a => a.date === today);
  else if (filter === 'future') filtered = filtered.filter(a => a.date > today);
  filtered.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  const detail = detailId ? appointments.find(a => a.id === detailId) : null;

  const tabs = [
    { key: 'today' as const, label: 'Hoje' },
    { key: 'future' as const, label: 'Futuros' },
    { key: 'all' as const, label: 'Todos' },
  ];

  return (
    <main className={styles.page}>
      <div className={styles.secHead}>
        <div className={styles.secRow}>
          <div>
            <div className={styles.secTitle}>Agendamentos</div>
            <div className={styles.secSub}>Todos os agendamentos da barbearia</div>
          </div>
          <div className={styles.tabs}>
            {tabs.map(t => (
              <button key={t.key} onClick={() => setFilter(t.key)}
                className={`${styles.tabBtn} ${filter === t.key ? styles.tabBtnOn : ''}`}>{t.label}</button>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.tblWrap}>
        <table>
          <thead>
            <tr>
              {['Horário', 'Cliente', 'Barbeiro', 'Serviço', 'Status', ''].map(h => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
               Array.from({ length: 5 }).map((_, i) => (
                 <tr key={i}>
                   <td><div className={styles.skeleton} style={{ width: 80, height: 16 }} /></td>
                   <td><div className={styles.skeleton} style={{ width: 120, height: 16 }} /></td>
                   <td><div className={styles.skeleton} style={{ width: 100, height: 16 }} /></td>
                   <td><div className={styles.skeleton} style={{ width: 100, height: 16 }} /></td>
                   <td><div className={styles.skeleton} style={{ width: 80, height: 24, borderRadius: 12 }} /></td>
                   <td><div className={styles.skeleton} style={{ width: 30, height: 30, borderRadius: 6 }} /></td>
                 </tr>
               ))
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className={styles.emptyState}>Nenhum agendamento.</td></tr>
            ) : filtered.map(a => (
              <tr key={a.id}>
                <td className={styles.tdW}>{a.date === today ? a.time : `${formatDate(a.date)} ${a.time}`}</td>
                <td className={styles.tdW}>{a.client?.name || '—'}</td>
                <td>{a.barber.name}</td>
                <td>{a.specialty.name}</td>
                <td>
                  <span className={`${sharedStyles.tag} ${a.status === 'CONFIRMED' ? sharedStyles.tagOk : sharedStyles.tagCancel}`}>
                    {a.status === 'CONFIRMED' ? 'Confirmado' : 'Cancelado'}
                  </span>
                </td>
                <td>
                  <button aria-label="Ver detalhes" className={`${sharedStyles.btn} ${sharedStyles.btnOutline}`} style={{ width: 30, height: 30, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.75rem' }} onClick={() => setDetailId(a.id)}>
                    <i className="fa-solid fa-eye"></i>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {detailId && detail && (
        <div className={styles.overlay} onClick={() => setDetailId(null)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="modalTitle">
            <div className={styles.modalHead}>
              <div id="modalTitle" className={styles.modalTitle}>Detalhes do Agendamento</div>
              <button aria-label="Fechar Modal" className={styles.modalX} onClick={() => setDetailId(null)}><i className="fa-solid fa-xmark"></i></button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.bkRow}>
                <span className={styles.bkLbl}><i className="fa-regular fa-user"></i> Cliente</span>
                <span className={styles.bkVal}>{detail.client?.name || '—'}</span>
              </div>
              <div className={styles.bkRow}>
                <span className={styles.bkLbl}><i className="fa-regular fa-envelope"></i> E-mail</span>
                <span className={styles.bkVal}>{detail.client?.email || '—'}</span>
              </div>
              <div className={styles.bkRow}>
                <span className={styles.bkLbl}><i className="fa-solid fa-scissors"></i> Barbeiro</span>
                <span className={styles.bkVal}>{detail.barber.name}</span>
              </div>
              <div className={styles.bkRow}>
                <span className={styles.bkLbl}><i className="fa-solid fa-star"></i> Serviço</span>
                <span className={styles.bkVal}>{detail.specialty.name}</span>
              </div>
              <div className={styles.bkRow}>
                <span className={styles.bkLbl}><i className="fa-regular fa-calendar"></i> Data</span>
                <span className={styles.bkVal}>{formatDateFull(detail.date)}</span>
              </div>
              <div className={styles.bkRow}>
                <span className={styles.bkLbl}><i className="fa-regular fa-clock"></i> Horário</span>
                <span className={styles.bkVal}>{detail.time}</span>
              </div>
              <div className={styles.bkRow}>
                <span className={styles.bkLbl}><i className="fa-solid fa-circle"></i> Status</span>
                <span className={`${sharedStyles.tag} ${detail.status === 'CONFIRMED' ? sharedStyles.tagOk : sharedStyles.tagCancel}`} style={{ fontSize: '.78rem' }}>
                  {detail.status === 'CONFIRMED' ? 'Confirmado' : 'Cancelado'}
                </span>
              </div>
            </div>
            <div className={styles.modalFoot}>
              <button className={`${sharedStyles.btn} ${sharedStyles.btnOutline} ${sharedStyles.btnSm}`} onClick={() => setDetailId(null)}>Fechar</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
