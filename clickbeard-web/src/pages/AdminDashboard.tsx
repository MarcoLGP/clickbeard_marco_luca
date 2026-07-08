import { useState, useEffect } from 'react';
import { listAppointments } from '../services/appointments';
import type { Appointment } from '../services/appointments';
import { listBarbers } from '../services/barbers';
import type { Barber } from '../services/barbers';
import styles from './AdminDashboard.module.css';

const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

function formatDate(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export default function AdminDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      listAppointments().then(setAppointments).catch(() => {}),
      listBarbers().then(setBarbers).catch(() => {})
    ]).finally(() => setLoading(false));
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const todayAppts = appointments.filter(a => a.date === today && a.status === 'CONFIRMED');
  const futureAppts = appointments.filter(a => a.date > today && a.status === 'CONFIRMED');
  const clients = new Set(appointments.map(a => a.clientId)).size;
  const occ = barbers.length > 0 ? Math.round(todayAppts.length / (barbers.length * 20) * 100) : 0;

  const tdSorted = [...todayAppts].sort((a, b) => a.time.localeCompare(b.time));
  const upSorted = [...futureAppts].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 5);

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.heroSub}>Painel Administrativo</div>
          <h1 className={styles.heroTitle}>Olá, Admin</h1>
          <p className={styles.heroDesc}>
            Acompanhe agendamentos, gerencie barbeiros e especialidades.
          </p>
        </div>
      </div>

      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <div className={`${styles.statLine} ${styles.statLineGold}`}></div>
          {loading ? (
             <div className={styles.skeleton} style={{ width: 60, height: 32, marginBottom: 8 }} />
          ) : (
             <div className={styles.statVal}>{todayAppts.length}</div>
          )}
          <div className={styles.statLabel}>Agendamentos hoje</div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statLine} ${styles.statLineSky}`}></div>
          {loading ? (
             <div className={styles.skeleton} style={{ width: 60, height: 32, marginBottom: 8 }} />
          ) : (
             <div className={styles.statVal}>{clients}</div>
          )}
          <div className={styles.statLabel}>Clientes atendidos</div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statLine} ${styles.statLineEmerald}`}></div>
          {loading ? (
             <div className={styles.skeleton} style={{ width: 60, height: 32, marginBottom: 8 }} />
          ) : (
             <div className={styles.statVal}>{barbers.length}</div>
          )}
          <div className={styles.statLabel}>Barbeiros ativos</div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statLine} ${styles.statLineRust}`}></div>
          {loading ? (
             <div className={styles.skeleton} style={{ width: 60, height: 32, marginBottom: 8 }} />
          ) : (
             <div className={styles.statVal}>{occ}%</div>
          )}
          <div className={styles.statLabel}>Ocupação</div>
        </div>
      </div>

      <div className={styles.gridCols}>
        <div className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <div className={styles.cardTitle}>Agendamentos de Hoje</div>
              <div className={styles.cardSub}>{today}</div>
            </div>
          </div>
          {loading ? (
             Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className={styles.apptMini}>
                  <div className={styles.skeleton} style={{ width: 48, height: 48, borderRadius: 6 }} />
                  <div className={styles.apptInfo}>
                    <div className={styles.skeleton} style={{ width: 100, height: 14, marginBottom: 6 }} />
                    <div className={styles.skeleton} style={{ width: 150, height: 12 }} />
                  </div>
                </div>
             ))
          ) : tdSorted.length > 0 ? tdSorted.map(a => (
            <div key={a.id} className={styles.apptMini}>
              <div className={`${styles.apptTimeBox} ${styles.apptTimeBoxFixed}`}>
                <div className={styles.apptTimeVal}>{a.time}</div>
              </div>
              <div className={styles.apptInfo}>
                <div className={styles.apptClient}>{a.client?.name || 'Cliente'}</div>
                <div className={styles.apptDet}>
                  {a.specialty.name} · {a.barber.name}
                </div>
              </div>
            </div>
          )) : (
            <p className={styles.emptyState}>Nenhum agendamento hoje.</p>
          )}
        </div>

        <div className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <div className={styles.cardTitle}>Próximos</div>
              <div className={styles.cardSub}>Agendamentos futuros</div>
            </div>
          </div>
          {loading ? (
             Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className={styles.apptMini}>
                  <div className={styles.skeleton} style={{ width: 70, height: 32, borderRadius: 6 }} />
                  <div className={styles.apptInfo}>
                    <div className={styles.skeleton} style={{ width: 100, height: 14, marginBottom: 6 }} />
                    <div className={styles.skeleton} style={{ width: 120, height: 12 }} />
                  </div>
                </div>
             ))
          ) : upSorted.length > 0 ? upSorted.map(a => (
            <div key={a.id} className={styles.apptMini}>
              <div className={`${styles.apptTimeBox} ${styles.apptTimeBoxAuto}`}>
                <div className={styles.apptTimeValSm}>{formatDate(a.date)}</div>
              </div>
              <div className={styles.apptInfo}>
                <div className={styles.apptClient}>{a.client?.name || 'Cliente'}</div>
                <div className={styles.apptDet}>
                  {a.time} · {a.specialty.name}
                </div>
              </div>
            </div>
          )) : (
            <p className={styles.emptyState}>Nenhum futuro.</p>
          )}
        </div>
      </div>
    </div>
  );
}
