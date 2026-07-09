import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { listAppointments, cancelAppointment } from '../services/appointments';
import { getMyBarberProfile, updateMySpecialties } from '../services/barberMe';
import { listSpecialties } from '../services/specialties';
import { useToast } from '../contexts/ToastContext';
import type { Appointment } from '../services/appointments';
import type { BarberProfile } from '../services/barberMe';
import type { Specialty } from '../services/specialties';
import styles from './BarberDashboard.module.css';
import sharedStyles from '../styles/shared.module.css';

function formatDate(dateStr: string) {
  const [, m, d] = dateStr.split('-').map(Number);
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  return `${d} ${months[m - 1]}`;
}

export default function BarberDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<BarberProfile | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [allSpecialties, setAllSpecialties] = useState<Specialty[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'appts' | 'specialties'>('appts');

  useEffect(() => {
    Promise.all([
      getMyBarberProfile().then(p => { setProfile(p); setSelectedIds(p.specialties.map(s => s.id)); }).catch(() => {}),
      listAppointments().then(setAppointments).catch(() => {}),
      listSpecialties().then(setAllSpecialties).catch(() => {})
    ]).finally(() => setLoading(false));
  }, []);

  const activeAppts = appointments.filter(a => a.status === 'CONFIRMED')
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  const today = new Date().toISOString().split('T')[0];
  const nowTime = new Date().toTimeString().slice(0, 5);
  const nextAppts = activeAppts.filter(a => a.date > today || (a.date === today && a.time >= nowTime));

  async function handleCancel(id: number) {
    try {
      await cancelAppointment(id);
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'CANCELLED' as const } : a));
      toast('Agendamento cancelado', 'info');
    } catch {
      toast('Erro ao cancelar agendamento', 'err');
    }
  }

  function toggleSpecialty(id: number) {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  async function handleSaveSpecialties() {
    setSaving(true);
    try {
      const updated = await updateMySpecialties(selectedIds);
      setProfile(updated);
      toast('Especialidades atualizadas', 'ok');
    } catch {
      toast('Erro ao salvar especialidades', 'err');
    } finally {
      setSaving(false);
    }
  }

  const firstName = user?.name?.split(' ')[0] || '';

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.skeleton} style={{ width: '60%', height: 32, marginBottom: 24 }} />
        <div className={styles.skeleton} style={{ width: '100%', height: 200 }} />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <h1 className={styles.heroTitle}>Olá, {firstName}</h1>
        <p className={styles.heroDesc}>{profile?.name} — {nextAppts.length} agendamento(s) pendente(s)</p>
      </div>

      <div className={styles.tabs}>
        <button className={`${styles.tab} ${tab === 'appts' ? styles.tabOn : ''}`} onClick={() => setTab('appts')}>
          <i className="fa-solid fa-calendar-check"></i> Agendamentos
        </button>
        <button className={`${styles.tab} ${tab === 'specialties' ? styles.tabOn : ''}`} onClick={() => setTab('specialties')}>
          <i className="fa-solid fa-star"></i> Especialidades
        </button>
      </div>

      {tab === 'appts' && (
        <div className={styles.apptList}>
          {activeAppts.length === 0 ? (
            <div className={styles.emptyState}>
              <i className={`fa-regular fa-calendar ${styles.emptyIcon}`}></i>
              <h3>Nenhum agendamento</h3>
              <p>Seus agendamentos aparecerão aqui.</p>
            </div>
          ) : activeAppts.map(a => (
            <div key={a.id} className={styles.apptCard}>
              <div className={styles.apptTimeBox}>
                <div className={styles.apptTime}>{a.time}</div>
                <div className={styles.apptDate}>{formatDate(a.date)}</div>
              </div>
              <div className={styles.apptInfo}>
                <div className={styles.apptSpec}>{a.specialty.name}</div>
                <div className={styles.apptClient}>
                  <i className="fa-solid fa-user" style={{ marginRight: 4 }}></i>
                  {a.client?.name || 'Cliente'}
                </div>
              </div>
              <span className={`${sharedStyles.tag} ${sharedStyles.tagOk}`}>Confirmado</span>
              {a.status === 'CONFIRMED' && (
                <button className={styles.cancelBtn} onClick={() => handleCancel(a.id)} title="Cancelar">
                  <i className="fa-solid fa-xmark"></i>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'specialties' && (
        <div className={styles.specSection}>
          <p className={styles.specDesc}>Selecione as especialidades que você oferece:</p>
          <div className={styles.specGrid}>
            {allSpecialties.map(s => (
              <button
                key={s.id}
                className={`${styles.specChip} ${selectedIds.includes(s.id) ? styles.specChipOn : ''}`}
                onClick={() => toggleSpecialty(s.id)}
              >
                <i className={`fa-solid ${selectedIds.includes(s.id) ? 'fa-check-circle' : 'fa-circle'}`}></i>
                {s.name}
              </button>
            ))}
          </div>
          <button
            className={`${sharedStyles.btn} ${sharedStyles.btnGold}`}
            onClick={handleSaveSpecialties}
            disabled={saving}
          >
            {saving ? 'Salvando...' : 'Salvar Especialidades'}
          </button>
        </div>
      )}
    </div>
  );
}
