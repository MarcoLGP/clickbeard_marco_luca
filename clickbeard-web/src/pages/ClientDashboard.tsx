import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { listAppointments } from '../services/appointments';
import type { Appointment } from '../services/appointments';
import { listBarbers } from '../services/barbers';
import type { Barber } from '../services/barbers';
import styles from './ClientDashboard.module.css';
import sharedStyles from '../styles/shared.module.css';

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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      listAppointments().then(setAppointments).catch(() => {}),
      listBarbers().then(setBarbers).catch(() => {})
    ]).finally(() => setLoading(false));
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const nowTime = new Date().toTimeString().slice(0, 5);
  const activeAppts = appointments.filter(a => a.status === 'CONFIRMED' && (a.date > today || (a.date === today && a.time >= nowTime)))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const nextAppt = activeAppts[0];
  const upcomingCount = activeAppts.length - 1;

  const firstName = user?.name?.split(' ')[0] || '';

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.heroBg} />
        <div className={styles.heroContent}>
          <div className={styles.heroWelcome}>Bem-vindo de volta</div>
          <h1 className={styles.heroName}>{firstName}</h1>
          <p className={styles.heroDesc}>
            Agende seu próximo horário com os melhores barbeiros da região.
          </p>
        </div>
        <div className={styles.heroAction}>
          <button className={`${sharedStyles.btn} ${sharedStyles.btnGold}`} onClick={() => navigate('/book')}>
            <i className="fa-solid fa-calendar-plus"></i> Agendar Agora
          </button>
        </div>
      </div>

      <div className={styles.actionGrid}>
        <div className={styles.actionCard} onClick={() => navigate('/book')}>
          <div className={`${styles.actionIcon} ${styles.actionIconBook}`}>
            <i className="fa-solid fa-calendar-plus"></i>
          </div>
          <div>
            <div className={styles.actionTitle}>Novo Agendamento</div>
            <div className={styles.actionDesc}>Escolha barbeiro e horário</div>
          </div>
        </div>
        <div className={styles.actionCard} onClick={() => navigate('/appointments')}>
          <div className={`${styles.actionIcon} ${styles.actionIconAppts}`}>
            <i className="fa-solid fa-calendar-check"></i>
          </div>
          <div>
            <div className={styles.actionTitle}>Meus Horários</div>
            <div className={styles.actionDesc}>Veja seus agendamentos</div>
          </div>
        </div>
        <div className={`${styles.actionCard} ${styles.static}`}>
          <div className={`${styles.actionIcon} ${styles.actionIconHours}`}>
            <i className="fa-solid fa-clock"></i>
          </div>
          <div>
            <div className={styles.actionTitle}>Funcionamento</div>
            <div className={styles.actionDesc}>Seg—Sáb, 8h — 18h</div>
          </div>
        </div>
      </div>

      <div className={styles.contentGrid}>
        <div className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <div className={styles.cardTitle}>Próximo Agendamento</div>
              <div className={styles.cardSub}>Seu horário mais próximo</div>
            </div>
          </div>
          {loading ? (
            <div className={styles.apptMini}>
              <div className={styles.skeleton} style={{ width: 48, height: 48, borderRadius: 6 }} />
              <div className={styles.apptInfo}>
                <div className={styles.skeleton} style={{ width: 120, height: 16, marginBottom: 8 }} />
                <div className={styles.skeleton} style={{ width: 80, height: 12 }} />
              </div>
            </div>
          ) : nextAppt ? (
            <>
              <div className={styles.apptMini}>
                <div className={styles.apptTimeBox}>
                  <div className={styles.apptTime}>{nextAppt.time}</div>
                  <div className={styles.apptDate}>{formatDate(nextAppt.date)}</div>
                </div>
                <div className={styles.apptInfo}>
                  <div className={styles.apptSpec}>{nextAppt.specialty.name}</div>
                  <div className={styles.apptBarber}>
                    <i className="fa-solid fa-scissors" style={{ marginRight: 3 }}></i> {nextAppt.barber.name}
                  </div>
                </div>
                <span className={`${sharedStyles.tag} ${sharedStyles.tagOk}`}>Confirmado</span>
              </div>
              {upcomingCount > 0 && (
                <p className={styles.apptFuture}>
                  + {upcomingCount} agendamento(s) futuro(s)
                </p>
              )}
            </>
          ) : (
            <div className={styles.emptyState}>
              <i className={`fa-regular fa-calendar ${styles.emptyIcon}`}></i>
              <h3 className={styles.emptyTitle}>Sem agendamentos</h3>
              <p className={styles.emptyDesc}>Agende seu próximo horário!</p>
            </div>
          )}
        </div>

        <div className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <div className={styles.cardTitle}>Nossos Barbeiros</div>
              <div className={styles.cardSub}>Equipe especializada</div>
            </div>
          </div>
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={styles.barberMini}>
                <div className={styles.skeleton} style={{ width: 36, height: 36, borderRadius: '50%' }} />
                <div>
                  <div className={styles.skeleton} style={{ width: 100, height: 14, marginBottom: 4 }} />
                  <div className={styles.skeleton} style={{ width: 60, height: 10 }} />
                </div>
              </div>
            ))
          ) : barbers.slice(0, 4).map(b => {
            const initials = b.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
            return (
              <div key={b.id} className={styles.barberMini}>
                <div className={styles.barberAvatar}>{initials}</div>
                <div>
                  <div className={styles.barberName}>{b.name}</div>
                  <div className={styles.barberSpec}>{b.specialties.map(s => s.name).join(', ')}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
