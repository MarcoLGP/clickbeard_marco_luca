import { useState, useEffect } from 'react';
import { useToast } from '../contexts/ToastContext';
import { useConfirm } from '../contexts/ConfirmContext';
import { listSpecialties, createSpecialty, updateSpecialty, deleteSpecialty } from '../services/specialties';
import type { Specialty } from '../services/specialties';
import { listBarbers } from '../services/barbers';
import type { Barber } from '../services/barbers';
import styles from './AdminSpecialties.module.css';
import sharedStyles from '../styles/shared.module.css';

export default function AdminSpecialties() {
  const { toast } = useToast();
  const { confirm } = useConfirm();
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingSpecialty, setEditingSpecialty] = useState<Specialty | null>(null);

  useEffect(() => {
    Promise.all([
      listSpecialties().then(setSpecialties).catch(() => {}),
      listBarbers().then(setBarbers).catch(() => {})
    ]).finally(() => setLoading(false));
  }, []);

  function resetForm() {
    setName('');
    setEditingSpecialty(null);
  }

  function openEdit(spec: Specialty) {
    setEditingSpecialty(spec);
    setName(spec.name);
    setShowModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name) { toast('Digite o nome da especialidade.', 'warn'); return; }
    setSubmitting(true);
    try {
      if (editingSpecialty) {
        const updated = await updateSpecialty(editingSpecialty.id, name);
        setSpecialties(prev => prev.map(s => s.id === updated.id ? updated : s));
        toast(`Especialidade "${name}" atualizada!`);
      } else {
        const spec = await createSpecialty(name);
        setSpecialties(prev => [...prev, spec]);
        toast(`Especialidade "${name}" adicionada!`);
      }
      setShowModal(false);
      resetForm();
    } catch (err: any) {
      toast(err?.response?.data?.message || 'Erro ao salvar.', 'err');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number, name: string) {
    const isConfirmed = await confirm({
      title: 'Remover Especialidade',
      message: `Deseja realmente remover "${name}"? Os agendamentos futuros serão cancelados automaticamente.`,
      type: 'danger',
      confirmText: 'Remover'
    });

    if (!isConfirmed) return;

    try {
      await deleteSpecialty(id);
      setSpecialties(prev => prev.filter(s => s.id !== id));
      toast(`${name} removida.`);
    } catch (err: any) {
      toast(err?.response?.data?.message || 'Erro ao excluir.', 'err');
    }
  }

  function barberCount(specId: number) {
    return barbers.filter(b => b.specialties.some(s => s.id === specId)).length;
  }

  return (
    <main className={styles.page}>
      <div className={styles.secHead}>
        <div className={styles.secRow}>
          <div>
            <div className={styles.secTitle}>Especialidades</div>
            <div className={styles.secSub}>Serviços oferecidos</div>
          </div>
          <button className={`${sharedStyles.btn} ${sharedStyles.btnGold} ${sharedStyles.btnSm}`} onClick={() => setShowModal(true)}>
            <i className="fa-solid fa-plus"></i> Nova Especialidade
          </button>
        </div>
      </div>

      <div className={styles.tblWrap}>
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
             <div key={i} className={styles.specItem}>
                <div className={styles.specLeft}>
                   <div className={styles.skeleton} style={{ width: 36, height: 36, borderRadius: 8 }} />
                   <div>
                      <div className={styles.skeleton} style={{ width: 120, height: 14, marginBottom: 4 }} />
                      <div className={styles.skeleton} style={{ width: 80, height: 10 }} />
                   </div>
                </div>
                <div className={styles.skeleton} style={{ width: 28, height: 28, borderRadius: 6 }} />
             </div>
          ))
        ) : specialties.length === 0 ? (
          <div className={styles.emptyState}>
            <i className="fa-solid fa-star" style={{ fontSize: '2.4rem', color: 'var(--smoke)', marginBottom: 12, display: 'block' }}></i>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Nenhuma especialidade</h3>
            <p style={{ fontSize: '.82rem' }}>Adicione serviços para oferecer.</p>
          </div>
        ) : specialties.map(s => {
          const bc = barberCount(s.id);
          return (
            <div key={s.id} className={styles.specItem}>
              <div className={styles.specLeft}>
                <div className={styles.specIcon}>
                  <i className="fa-solid fa-cut"></i>
                </div>
                <div>
                  <div className={styles.specName}>{s.name}</div>
                  <div className={styles.specCount}>{bc} barbeiro(s)</div>
                </div>
              </div>
              <div className={styles.specActions}>
                <button aria-label="Editar Especialidade" className={`${sharedStyles.btn} ${sharedStyles.btnOutline} ${styles.editBtn}`} onClick={() => openEdit(s)}>
                  <i className="fa-solid fa-pen"></i>
                </button>
                <button aria-label="Remover Especialidade" className={`${sharedStyles.btn} ${sharedStyles.btnOutline} ${styles.delBtn}`} onClick={() => handleDelete(s.id, s.name)}>
                  <i className="fa-solid fa-trash"></i>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className={styles.overlay} onClick={() => { setShowModal(false); resetForm(); }}>
          <div className={styles.modal} onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="modalTitle">
            <div className={styles.modalHead}>
              <div id="modalTitle" className={styles.modalTitle}>{editingSpecialty ? 'Editar Especialidade' : 'Nova Especialidade'}</div>
              <button aria-label="Fechar Modal" className={styles.modalX} onClick={() => { setShowModal(false); resetForm(); }}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className={styles.modalBody}>
                <div className={sharedStyles.field}>
                  <label>Nome</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Ex: Corte Degradê" required />
                </div>
              </div>
              <div className={styles.modalFoot}>
                <button type="button" className={`${sharedStyles.btn} ${sharedStyles.btnOutline} ${sharedStyles.btnSm}`} onClick={() => { setShowModal(false); resetForm(); }}>Cancelar</button>
                <button type="submit" className={`${sharedStyles.btn} ${sharedStyles.btnGold} ${sharedStyles.btnSm}`} disabled={submitting}>
                  {submitting ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className={`fa-solid ${editingSpecialty ? 'fa-floppy-disk' : 'fa-plus'}`}></i>}
                  {editingSpecialty ? 'Salvar' : 'Adicionar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
