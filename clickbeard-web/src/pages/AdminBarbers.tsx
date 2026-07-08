import { useState, useEffect } from 'react';
import { useToast } from '../contexts/ToastContext';
import { useConfirm } from '../contexts/ConfirmContext';
import { listBarbers, createBarber, deleteBarber } from '../services/barbers';
import type { Barber } from '../services/barbers';
import { listSpecialties } from '../services/specialties';
import type { Specialty } from '../services/specialties';
import styles from './AdminBarbers.module.css';
import sharedStyles from '../styles/shared.module.css';

export default function AdminBarbers() {
  const { toast } = useToast();
  const { confirm } = useConfirm();
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [hiredAt, setHiredAt] = useState('');
  const [selectedSpecs, setSelectedSpecs] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      listBarbers().then(setBarbers).catch(() => {}),
      listSpecialties().then(setSpecialties).catch(() => {})
    ]).finally(() => setLoading(false));
  }, []);

  function toggleSpec(id: number) {
    setSelectedSpecs(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !age || !hiredAt) { toast('Preencha todos os campos.', 'warn'); return; }
    if (selectedSpecs.length === 0) { toast('Selecione ao menos uma especialidade.', 'warn'); return; }
    setSubmitting(true);
    try {
      const barber = await createBarber({
        name,
        age: Number(age),
        hiredAt,
        specialtyIds: selectedSpecs
      });
      setBarbers(prev => [...prev, barber]);
      toast(`Barbeiro ${name} adicionado!`);
      setShowModal(false);
      setName('');
      setAge('');
      setHiredAt('');
      setSelectedSpecs([]);
    } catch (err: any) {
      toast(err?.response?.data?.message || 'Erro ao adicionar.', 'err');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number, name: string) {
    const isConfirmed = await confirm({
      title: 'Excluir Barbeiro',
      message: `Deseja realmente excluir ${name}?`,
      type: 'danger',
      confirmText: 'Excluir'
    });

    if (!isConfirmed) return;

    try {
      await deleteBarber(id);
      setBarbers(prev => prev.filter(b => b.id !== id));
      toast(`${name} removido.`);
    } catch (err: any) {
      toast(err?.response?.data?.message || 'Erro ao excluir.', 'err');
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.secHead}>
        <div className={styles.secRow}>
          <div>
            <div className={styles.secTitle}>Barbeiros</div>
            <div className={styles.secSub}>Equipe da barbearia</div>
          </div>
          <button className={`${sharedStyles.btn} ${sharedStyles.btnGold} ${sharedStyles.btnSm}`} onClick={() => setShowModal(true)}>
            <i className="fa-solid fa-plus"></i> Novo Barbeiro
          </button>
        </div>
      </div>

      <div className={styles.grid}>
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
             <div key={i} className={styles.card}>
                <div className={styles.cardTop}>
                   <div className={styles.skeleton} style={{ width: 44, height: 44, borderRadius: '50%' }} />
                   <div>
                      <div className={styles.skeleton} style={{ width: 100, height: 16, marginBottom: 6 }} />
                      <div className={styles.skeleton} style={{ width: 140, height: 12 }} />
                   </div>
                </div>
                <div className={styles.skeleton} style={{ width: '100%', height: 24, borderRadius: 12, marginBottom: 12 }} />
                <div className={styles.skeleton} style={{ width: 80, height: 14 }} />
             </div>
          ))
        ) : barbers.map(b => {
          const initials = b.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
          const apptCount = b._count?.appointments || 0;
          return (
            <div key={b.id} className={styles.card}>
              <div className={styles.cardTop}>
                <div className={styles.avatar}>{initials}</div>
                <div>
                  <div className={styles.name}>{b.name}</div>
                  <div className={styles.info}>
                    {b.age} anos · Desde {new Date(b.hiredAt).getFullYear()}
                  </div>
                </div>
              </div>
              <div className={styles.tags}>
                {b.specialties.map(sp => (
                  <span key={sp.id} className={`${sharedStyles.tag} ${sharedStyles.tagGold}`}>{sp.name}</span>
                ))}
              </div>
              <div className={styles.foot}>
                <span className={styles.count}>{apptCount} agendamento(s)</span>
                <button className={`${sharedStyles.btn} ${sharedStyles.btnOutline} ${styles.delBtn}`} onClick={() => handleDelete(b.id, b.name)}>
                  <i className="fa-solid fa-trash"></i>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className={styles.overlay} onClick={() => setShowModal(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <div className={styles.modalTitle}>Novo Barbeiro</div>
              <button className={styles.modalX} onClick={() => setShowModal(false)}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className={styles.modalBody}>
                <div className={sharedStyles.field}>
                  <label>Nome</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Nome do barbeiro" required />
                </div>
                <div className={sharedStyles.field}>
                  <label>Idade</label>
                  <input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="Ex: 28" required min="18" max="70" />
                </div>
                <div className={sharedStyles.field}>
                  <label>Contratação</label>
                  <input type="date" value={hiredAt} onChange={e => setHiredAt(e.target.value)} required />
                </div>
                <div className={sharedStyles.field}>
                  <label>Especialidades</label>
                  <div className={styles.specGrid}>
                    {specialties.map(s => {
                      const isOn = selectedSpecs.includes(s.id);
                      return (
                        <div key={s.id} onClick={() => toggleSpec(s.id)} className={`${styles.specItem} ${isOn ? styles.specItemOn : styles.specItemOff}`}>
                          <div className={`${styles.chk} ${isOn ? styles.chkOn : styles.chkOff}`}><i className="fa-solid fa-check"></i></div>
                          <span>{s.name}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className={styles.modalFoot}>
                <button type="button" className={`${sharedStyles.btn} ${sharedStyles.btnOutline} ${sharedStyles.btnSm}`} onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" className={`${sharedStyles.btn} ${sharedStyles.btnGold} ${sharedStyles.btnSm}`} disabled={submitting}>
                  {submitting ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-plus"></i>}
                  Adicionar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
